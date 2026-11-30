import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import mongoose from 'mongoose';
import { UPLOAD_DIR } from '../config/paths.js';
import { ApiError } from './http.js';

/**
 * Media storage = MongoDB GridFS (bucket "media" → collections media.files + media.chunks).
 * Everything lives in the same Atlas database — no other cloud account needed, and nothing is lost
 * when a free host wipes its disk. Multer writes a temporary file, which is streamed into GridFS
 * and then deleted. Stored `filename` values look like "gfs:<ObjectId>"; files are served by
 * GET /api/media/:id (see controllers/mediaController.js).
 */
const GFS = 'gfs:';
let bucket = null;
let bucketDb = null;

export function mediaBucket() {
  const db = mongoose.connection.db;
  if (!db) throw new ApiError(503, 'Database not connected');
  if (!bucket || bucketDb !== db) {
    bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });
    bucketDb = db;
  }
  return bucket;
}

/** Stream one multer temp file into MongoDB and return { url, filename } for the Property document. */
export async function storeFile(file, kind) {
  try {
    const upload = mediaBucket().openUploadStream(file.originalname || file.filename, {
      metadata: { contentType: file.mimetype, kind },
    });
    await pipeline(createReadStream(file.path), upload);
    const id = String(upload.id);
    return { url: `/api/media/${id}`, filename: `${GFS}${id}` };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(500, `Could not save the ${kind}: ${err.message}`);
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

/** Store several files; if any fails, remove the ones that already succeeded. */
export async function storeFiles(files, kind) {
  const results = await Promise.allSettled(files.map((f) => storeFile(f, kind)));
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) {
    await removeUploadedFiles(results.filter((r) => r.status === 'fulfilled').map((r) => r.value.filename));
    throw failed.reason;
  }
  return results.map((r) => r.value);
}

/** Delete stored media by filename: "gfs:<id>" → GridFS, anything else → local (temp / legacy) file. Never throws. */
export async function removeUploadedFiles(filenames = []) {
  await Promise.all(
    filenames.filter(Boolean).map(async (name) => {
      if (name.startsWith(GFS)) {
        const id = name.slice(GFS.length);
        if (!mongoose.isValidObjectId(id)) return;
        try {
          await mediaBucket().delete(new mongoose.Types.ObjectId(id));
        } catch {
          /* already gone */
        }
        return;
      }
      await fs.unlink(path.join(UPLOAD_DIR, path.basename(name))).catch(() => {});
    })
  );
}

/** All multer files attached to a request (images + video). */
export function filesFromReq(req) {
  const f = req.files || {};
  return [...(f.images || []), ...(f.video || [])];
}

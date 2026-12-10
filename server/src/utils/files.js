import fs from 'fs/promises';
import { createReadStream } from 'fs';
import crypto from 'crypto';
import path from 'path';
import { pipeline } from 'stream/promises';
import mongoose from 'mongoose';
import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { UPLOAD_DIR } from '../config/paths.js';
import { ApiError } from './http.js';

/**
 * Where photos and videos are stored:
 *  - AWS S3, when S3_BUCKET is set (recommended in production). Files are public objects under
 *    "media/" and the browser loads them straight from S3 (or S3_PUBLIC_URL, e.g. CloudFront).
 *    Stored `filename` values look like "s3:<key>".
 *  - Otherwise MongoDB GridFS (bucket "media" → collections media.files + media.chunks) in the same
 *    database, served by GET /api/media/:id. Stored `filename` values look like "gfs:<ObjectId>".
 * Either way multer first writes a temporary file, which is uploaded and then deleted. Listings keep
 * working when the storage changes, because every file remembers where it lives.
 */
const GFS = 'gfs:';
const S3 = 's3:';
export const S3_PREFIX = 'media/';
const EXTENSIONS = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov', 'video/x-matroska': '.mkv', 'video/3gpp': '.3gp',
};

let bucket = null;
let bucketDb = null;
let s3 = null;

export function mediaBucket() {
  const db = mongoose.connection.db;
  if (!db) throw new ApiError(503, 'Database not connected');
  if (!bucket || bucketDb !== db) {
    bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'media' });
    bucketDb = db;
  }
  return bucket;
}

/** S3 settings from the environment, or null when media is stored in MongoDB. */
export function s3Settings() {
  const bucketName = process.env.S3_BUCKET?.trim();
  if (!bucketName) return null;
  const region = process.env.AWS_REGION?.trim();
  if (!region) throw new Error('AWS_REGION is not set: use the S3 bucket\'s region, e.g. ap-southeast-2 (Sydney) or ap-south-1 (Mumbai)');
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined; // only for S3-compatible services / tests
  const publicUrl = (process.env.S3_PUBLIC_URL?.trim() || `https://${bucketName}.s3.${region}.amazonaws.com`).replace(/\/+$/, '');
  return { bucket: bucketName, region, endpoint, publicUrl };
}

export const mediaStore = () => (s3Settings() ? 's3' : 'mongodb');

function s3Client() {
  if (!s3) {
    const { region, endpoint } = s3Settings();
    s3 = new S3Client({
      region,
      endpoint,
      forcePathStyle: Boolean(endpoint),
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }
  return s3;
}

async function readAll(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

/** Store a stream in the current media storage and return { url, filename } for the Property document. */
export async function storeStream({ stream, name, contentType, kind }) {
  const cfg = s3Settings();
  if (cfg) {
    const ext = EXTENSIONS[contentType] || path.extname(name || '').toLowerCase();
    const key = `${S3_PREFIX}${kind}s/${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    // Files are small (photos ≤ 10 MB, video ≤ MAX_VIDEO_MB). Sending a buffer instead of a stream
    // lets the AWS SDK retry automatically when S3 has a brief error.
    const body = await readAll(stream);
    await s3Client().send(
      new PutObjectCommand({
        Bucket: cfg.bucket,
        Key: key,
        Body: body,
        ContentLength: body.length,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );
    return { url: `${cfg.publicUrl}/${key}`, filename: `${S3}${key}` };
  }
  const upload = mediaBucket().openUploadStream(name || kind, { metadata: { contentType, kind } });
  await pipeline(stream, upload);
  const id = String(upload.id);
  return { url: `/api/media/${id}`, filename: `${GFS}${id}` };
}

/** Upload one multer temp file and return { url, filename }. The temp file is always deleted. */
export async function storeFile(file, kind) {
  try {
    return await storeStream({
      stream: createReadStream(file.path),
      name: file.originalname || file.filename,
      contentType: file.mimetype,
      kind,
    });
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

/**
 * Delete stored media by filename: "s3:<key>" → S3, "gfs:<id>" → GridFS, anything else → local
 * (temp / legacy) file. Never throws.
 */
export async function removeUploadedFiles(filenames = []) {
  await Promise.all(
    filenames.filter(Boolean).map(async (name) => {
      if (name.startsWith(S3)) {
        const cfg = s3Settings();
        const key = name.slice(S3.length);
        if (!cfg || !key.startsWith(S3_PREFIX)) return;
        try {
          await s3Client().send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: key }));
        } catch (err) {
          console.error(`Could not delete ${key} from S3: ${err.message}`);
        }
        return;
      }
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

/** Number and total size of media files in S3 (null when S3 isn't used or can't be listed). */
export async function s3Usage(maxPages = 20) {
  const cfg = s3Settings();
  if (!cfg) return null;
  let files = 0;
  let bytes = 0;
  let token;
  let pages = 0;
  try {
    do {
      const r = await s3Client().send(
        new ListObjectsV2Command({ Bucket: cfg.bucket, Prefix: S3_PREFIX, ContinuationToken: token })
      );
      for (const o of r.Contents || []) {
        files += 1;
        bytes += o.Size || 0;
      }
      token = r.IsTruncated ? r.NextContinuationToken : undefined;
      pages += 1;
    } while (token && pages < maxPages);
    return { files, bytes, partial: Boolean(token) };
  } catch (err) {
    console.error(`Could not read S3 usage: ${err.message}`);
    return null;
  }
}

/** All multer files attached to a request (images + video). */
export function filesFromReq(req) {
  const f = req.files || {};
  return [...(f.images || []), ...(f.video || [])];
}

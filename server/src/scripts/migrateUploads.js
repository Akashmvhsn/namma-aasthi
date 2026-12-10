/**
 * Move listing photos/videos into the current media storage and update the listings.
 *
 *  - S3_BUCKET set   → files saved on this computer (server/uploads) AND files in MongoDB GridFS are
 *                      copied to AWS S3. After a listing is updated, its old GridFS copies are deleted
 *                      to free database space.
 *  - S3_BUCKET unset → files saved on this computer are copied into MongoDB GridFS.
 *
 *   npm run migrate-uploads -- --dry-run        report only, change nothing
 *   npm run migrate-uploads                     move the files and update the listings
 *   npm run migrate-uploads -- --drop-missing   also remove photo/video entries whose file no longer exists
 *
 * Run it with server/.env pointing at the live database (and the S3 settings, for S3). For files in
 * server/uploads, run it on the computer that has them. Files in server/uploads are never deleted.
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { UPLOAD_DIR } from '../config/paths.js';
import Property from '../models/Property.js';
import { mediaBucket, mediaStore, removeUploadedFiles, storeStream } from '../utils/files.js';

const DRY_RUN = process.argv.includes('--dry-run');
const DROP_MISSING = process.argv.includes('--drop-missing');
const TARGET = mediaStore(); // 's3' | 'mongodb'
const TARGET_LABEL = TARGET === 's3' ? 'AWS S3' : 'MongoDB';
const CONTENT_TYPES = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.mkv': 'video/x-matroska', '.3gp': 'video/3gpp',
};

const isLocal = (m) => Boolean(m?.filename) && !m.filename.startsWith('gfs:') && !m.filename.startsWith('s3:');
const isGridFS = (m) => Boolean(m?.filename) && m.filename.startsWith('gfs:');
const needsMove = (m) => isLocal(m) || (TARGET === 's3' && isGridFS(m));

/** Where to read a file from: { stream(), name, contentType }, or null when it's missing. */
async function source(media) {
  if (isGridFS(media)) {
    const id = media.filename.slice(4);
    if (!mongoose.isValidObjectId(id)) return null;
    const _id = new mongoose.Types.ObjectId(id);
    const [doc] = await mediaBucket().find({ _id }).toArray();
    if (!doc) return null;
    return {
      stream: () => mediaBucket().openDownloadStream(_id),
      name: doc.filename,
      contentType: doc.metadata?.contentType || 'application/octet-stream',
    };
  }
  const name = path.basename(media.filename);
  const file = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return null;
  return {
    stream: () => fs.createReadStream(file),
    name,
    contentType: CONTENT_TYPES[path.extname(name).toLowerCase()] || 'application/octet-stream',
  };
}

/** Returns the new { url, filename } (or the old one in a dry run), or null when the file is missing. */
async function move(media, kind) {
  const src = await source(media);
  if (!src) return null;
  if (DRY_RUN) return media;
  return storeStream({ stream: src.stream(), name: src.name, contentType: src.contentType, kind });
}

async function run() {
  await connectDB();
  console.log(`${DRY_RUN ? '[dry run] ' : ''}Moving photos/videos to ${TARGET_LABEL} (local folder: ${UPLOAD_DIR})`);
  const totals = { listings: 0, moved: 0, missing: 0 };

  const listings = await Property.find({}).select('title images video').lean();
  for (const p of listings) {
    if (![...(p.images || []), p.video].some(needsMove)) continue;
    totals.listings += 1;
    const report = { moved: 0, missing: [] };
    const replaced = []; // old GridFS copies to delete once the listing points at the new files
    const created = []; // new copies, removed again if updating the listing fails

    const handle = async (media, kind) => {
      if (!needsMove(media)) return media;
      const stored = await move(media, kind);
      if (stored) {
        report.moved += 1;
        if (!DRY_RUN) {
          created.push(stored.filename);
          if (isGridFS(media)) replaced.push(media.filename);
        }
        return stored;
      }
      report.missing.push(media.filename);
      return DROP_MISSING ? null : media;
    };

    try {
      const images = [];
      for (const img of p.images || []) {
        const next = await handle(img, 'image');
        if (next) images.push(next);
      }
      const video = p.video ? await handle(p.video, 'video') : null;

      if (!DRY_RUN) {
        const update = { $set: { images } };
        if (video) update.$set.video = video;
        else if (p.video) update.$unset = { video: 1 };
        await Property.updateOne({ _id: p._id }, update);
        await removeUploadedFiles(replaced);
      }
    } catch (err) {
      await removeUploadedFiles(created);
      throw new Error(`"${p.title}" (${p._id}): ${err.message}. Nothing was changed for this listing.`);
    }

    totals.moved += report.moved;
    totals.missing += report.missing.length;
    const missing = report.missing.length
      ? `, ${report.missing.length} file(s) not found${DROP_MISSING ? ' (removed from listing)' : ''}: ${report.missing.join(', ')}`
      : '';
    console.log(`  • ${p.title} (${p._id}): ${report.moved} ${DRY_RUN ? 'to move' : 'moved'}${missing}`);
  }

  if (!totals.listings) console.log(`✔ Nothing to do: every listing already uses ${TARGET_LABEL}.`);
  else {
    console.log(
      `${DRY_RUN ? '[dry run] ' : '✔ '}${totals.listings} listing(s), ${totals.moved} file(s) ${DRY_RUN ? 'to move' : `moved to ${TARGET_LABEL}`}` +
        (totals.missing ? `, ${totals.missing} missing${DROP_MISSING ? ' and removed' : ' (run with --drop-missing to remove them)'}` : '')
    );
  }
}

run()
  .catch((err) => {
    console.error(`✖ ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

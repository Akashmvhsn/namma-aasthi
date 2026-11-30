import mongoose from 'mongoose';
import { ApiError, asyncHandler } from '../utils/http.js';
import { mediaBucket } from '../utils/files.js';

/**
 * GET /api/media/:id — stream a photo/video from MongoDB GridFS.
 * Supports HTTP Range requests (needed for video seeking, and by Safari to play video at all)
 * and long-lived caching (ids never change, so the content is immutable).
 */
export const serveMedia = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'File not found');
  const _id = new mongoose.Types.ObjectId(id);
  const bucket = mediaBucket();
  const [file] = await bucket.find({ _id }).limit(1).toArray();
  if (!file) throw new ApiError(404, 'File not found');

  const size = file.length;
  const etag = `"${file._id}"`;
  res.set({
    'Content-Type': file.metadata?.contentType || file.contentType || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag,
  });
  if (req.headers['if-none-match'] === etag) return res.status(304).end();

  let start = 0;
  let end = size - 1;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2]) && size > 0) {
    if (range[1]) {
      start = Number(range[1]);
      end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    } else {
      start = Math.max(size - Number(range[2]), 0); // suffix range: last N bytes
    }
    if (start > end || start >= size) {
      res.set('Content-Range', `bytes */${size}`);
      return res.status(416).end();
    }
    res.status(206).set({ 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) });
  } else {
    res.set('Content-Length', String(size));
  }

  if (req.method === 'HEAD' || size === 0) return res.end();
  const stream = bucket.openDownloadStream(_id, { start, end: end + 1 }); // GridFS end is exclusive
  stream.on('error', () => res.destroy());
  req.on('close', () => stream.destroy());
  stream.pipe(res);
  return undefined;
});

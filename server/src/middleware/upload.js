import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { UPLOAD_DIR } from '../config/paths.js';
import { MAX_IMAGES, MAX_VIDEO_MB } from '../data/constants.js';
import { ApiError } from '../utils/http.js';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska', 'video/3gpp'];

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 6);
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (file.fieldname === 'images' && IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
  if (file.fieldname === 'video' && VIDEO_TYPES.includes(file.mimetype)) return cb(null, true);
  const what = file.fieldname === 'video' ? 'Video must be MP4, WebM or MOV' : 'Images must be JPG, PNG or WebP';
  cb(new ApiError(400, what));
};

// Per-file size limit = the largest allowed (video). Image size is re-checked in the controller.
export const propertyUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_VIDEO_MB * 1024 * 1024, files: MAX_IMAGES + 1 },
}).fields([
  { name: 'images', maxCount: MAX_IMAGES },
  { name: 'video', maxCount: 1 },
]);

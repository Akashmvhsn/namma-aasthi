import multer from 'multer';
import { ApiError } from '../utils/http.js';
import { filesFromReq, removeUploadedFiles } from '../utils/files.js';
import { MAX_IMAGES, MAX_VIDEO_MB } from '../data/constants.js';

export const notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

const multerMessage = (err) => {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return `File too large. Video can be at most ${MAX_VIDEO_MB} MB`;
    case 'LIMIT_UNEXPECTED_FILE':
      return err.field === 'video'
        ? 'Only one video is allowed per property'
        : `You can upload a maximum of ${MAX_IMAGES} images`;
    case 'LIMIT_FILE_COUNT':
      return `Too many files. Max ${MAX_IMAGES} images and 1 video`;
    default:
      return err.message;
  }
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = async (err, req, res, _next) => {
  // Clean up any files multer already saved for a failed request
  const uploaded = filesFromReq(req);
  if (uploaded.length) await removeUploadedFiles(uploaded.map((f) => f.filename));

  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  if (err instanceof multer.MulterError) {
    status = 400;
    message = multerMessage(err);
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0]?.message || 'Invalid data';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message = field === 'phone'
      ? 'This mobile number is already registered'
      : field === 'email'
        ? 'This email is already registered'
        : 'Already exists';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status >= 500) {
    console.error(err);
    // Don't reveal server internals (config, stack details) to visitors in production; the log has them.
    if (process.env.NODE_ENV === 'production') message = 'Something went wrong. Please try again.';
  }

  res.status(status).json({
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(err.apiCode ? { code: err.apiCode } : {}),
  });
};

export class ApiError extends Error {
  /** `code`: optional machine-readable reason, so the website can react to it (e.g. POST_LIMIT). */
  constructor(status, message, details, code) {
    super(message);
    this.status = status;
    this.details = details;
    this.apiCode = code;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

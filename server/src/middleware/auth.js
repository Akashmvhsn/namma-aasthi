import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { can } from '../utils/permissions.js';

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set (server/.env locally, or the host environment settings)');
  return process.env.JWT_SECRET;
};

export const signToken = (userId) =>
  jwt.sign({ id: String(userId) }, secret(), { expiresIn: process.env.JWT_EXPIRES_IN || '30d' });

export const verifyToken = (token) => jwt.verify(token, secret());

export const BLOCKED_MESSAGE = 'Your account has been blocked by the admin. Please contact support.';

/** Logins from before the last password reset no longer work (iat is in seconds). */
export const issuedBeforeReset = (decoded, user) =>
  Boolean(user?.passwordChangedAt) && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000);

const readToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

/** Requires a logged-in, non-blocked user. The user (and role) is re-read from the DB on every request. */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, 'Please login to continue');
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Session expired. Please login again');
  }
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'Account not found. Please login again');
  if (user.blocked) throw new ApiError(401, BLOCKED_MESSAGE);
  if (issuedBeforeReset(decoded, user)) throw new ApiError(401, 'Your password was changed. Please login again');
  req.user = user;
  next();
});

/** Must run after `protect`. Only accounts whose role in the database is "admin" pass. */
export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== 'admin') return next(new ApiError(403, 'Admin access only · ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ'));
  next();
};

/** Must run after `requireAdmin`. The super admin has given this admin the access (utils/permissions.js). */
export const requirePermission = (permission) => (req, _res, next) => {
  if (!can(req.user, permission)) return next(new ApiError(403, 'You don’t have access to this. Ask the super admin.', undefined, 'NO_ACCESS'));
  next();
};

/** Attaches req.user if a valid token is present, otherwise continues as a guest. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);
      if (user && !user.blocked && !issuedBeforeReset(decoded, user)) req.user = user;
    } catch {
      /* guest */
    }
  }
  next();
});

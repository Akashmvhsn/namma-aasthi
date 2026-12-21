import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect, optionalAuth, requireAdmin, requirePermission as may } from '../middleware/auth.js';
import { propertyUpload } from '../middleware/upload.js';
import * as auth from '../controllers/authController.js';
import * as props from '../controllers/propertyController.js';
import * as users from '../controllers/userController.js';
import * as chat from '../controllers/chatController.js';
import { getFeatureFlags, getLocations, getStats } from '../controllers/metaController.js';
import * as admin from '../controllers/adminController.js';
import { serveMedia } from '../controllers/mediaController.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

// Forgot password: at most 10 code requests / tries per 15 minutes from one address (each code also allows 5 tries)
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

// Auth
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.post('/auth/forgot-password', resetLimiter, auth.forgotPassword);
router.post('/auth/reset-password', resetLimiter, auth.resetPassword);
router.get('/auth/me', protect, auth.me);
router.put('/auth/me', protect, auth.updateMe);

// Photos & videos (stored in MongoDB GridFS) — public, like the listings they belong to
router.get('/media/:id', serveMedia);

// Meta
router.get('/meta/locations', getLocations);
router.get('/meta/stats', getStats);
router.get('/meta/features', getFeatureFlags);

// Properties — browsing is public, posting/contact needs login
router.get('/properties', props.listProperties);
router.get('/properties/mine', protect, props.myProperties);
router.get('/properties/quota', protect, props.getQuota);
router.get('/properties/:id', optionalAuth, props.getProperty);
router.get('/properties/:id/similar', props.similarProperties);
router.get('/properties/:id/contact', protect, props.getContact);
router.post('/properties', protect, propertyUpload, props.createProperty);
router.put('/properties/:id', protect, propertyUpload, props.updateProperty);
router.patch('/properties/:id/status', protect, props.updateStatus);
router.delete('/properties/:id', protect, props.deleteProperty);

// Users
router.get('/users/favorites', protect, users.getFavorites);
router.post('/users/favorites/:propertyId', protect, users.toggleFavorite);
router.get('/users/:id/profile', users.publicProfile);

// Chat
router.get('/chat/unread', protect, chat.unreadCount);
router.get('/chat/conversations', protect, chat.listConversations);
router.post('/chat/conversations', protect, chat.startConversation);
router.get('/chat/conversations/:id', protect, chat.getConversation);
router.get('/chat/conversations/:id/messages', protect, chat.getMessages);
router.post('/chat/conversations/:id/messages', protect, chat.postMessage);
router.post('/chat/conversations/:id/read', protect, chat.readConversation);

// Admin — separate login; every other admin route needs a logged-in user whose DB role is "admin"
router.post('/admin/login', authLimiter, auth.adminLogin);
const adminOnly = Router();
adminOnly.use(protect, requireAdmin);
// may(…): the access the super admin gave this admin (the super admin has all of it)
adminOnly.get('/stats', may('overview'), admin.stats);
adminOnly.get('/properties', may('listings.view'), admin.listProperties);
adminOnly.patch('/properties/:id', may('listings.hide'), admin.moderateProperty);
adminOnly.delete('/properties/:id', may('listings.delete'), admin.deleteProperty);
adminOnly.get('/users', may('users.view'), admin.listUsers);
adminOnly.patch('/users/:id', may('users.block'), admin.updateUser);
adminOnly.post('/users/:id/reset-code', may('users.reset'), admin.resetCode);
adminOnly.delete('/users/:id', may('users.delete'), admin.deleteUser);
adminOnly.get('/features', may('features'), admin.featureSettings);
adminOnly.patch('/features', may('features'), admin.changeFeatures);
adminOnly.patch('/logo', may('logo'), admin.changeLogo);
router.use('/admin', adminOnly);

export default router;

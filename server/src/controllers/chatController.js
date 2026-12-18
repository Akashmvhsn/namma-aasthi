import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { assertFeature } from '../services/features.js';
import { getConversationForUser, markRead, sendMessage } from '../services/chatService.js';

const PROPERTY_FIELDS = 'title images price listingType status location category bhk area owner';
const USER_FIELDS = 'name avatar lastSeen';

const shape = (c, userId) => {
  const isBuyer = String(c.buyer?._id || c.buyer) === String(userId);
  return {
    ...c,
    role: isBuyer ? 'buyer' : 'seller',
    otherUser: isBuyer ? c.seller : c.buyer,
    unreadCount: isBuyer ? c.buyerUnread : c.sellerUnread,
  };
};

const populated = (query) =>
  query.populate('property', PROPERTY_FIELDS).populate('buyer', USER_FIELDS).populate('seller', USER_FIELDS).lean();

/** POST /api/chat/conversations { propertyId } — get or create the buyer↔seller thread for a property */
export const startConversation = asyncHandler(async (req, res) => {
  await assertFeature('chat', 'Chat is turned off on Namma Aasthi right now.');
  const { propertyId } = req.body;
  if (!mongoose.isValidObjectId(propertyId)) throw new ApiError(400, 'Invalid property');
  const property = await Property.findById(propertyId).select('owner status adminHidden ownerBlocked');
  if (!property || property.adminHidden || property.ownerBlocked) throw new ApiError(404, 'Property not found');
  if (property.owner.equals(req.user._id)) throw new ApiError(400, 'This is your own ad');

  if (await User.exists({ _id: property.owner, role: 'admin' })) {
    throw new ApiError(403, 'Chat is not available for this ad. Please call the number shown on it.');
  }

  const key = { property: property._id, buyer: req.user._id };
  let convo = await Conversation.findOne(key);
  if (!convo) {
    if (property.status !== 'active') throw new ApiError(400, 'This property is no longer available');
    try {
      convo = await Conversation.create({
        ...key,
        seller: property.owner,
        participants: [req.user._id, property.owner],
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
      convo = await Conversation.findOne(key);
    }
  }
  const full = await populated(Conversation.findById(convo._id));
  res.status(201).json({ conversation: shape(full, req.user._id) });
});

/** GET /api/chat/conversations */
export const listConversations = asyncHandler(async (req, res) => {
  const convos = await populated(Conversation.find({ participants: req.user._id }).sort({ updatedAt: -1 }).limit(200));
  const items = convos
    .map((c) => shape(c, req.user._id))
    // sellers only see a thread once the buyer actually wrote something
    .filter((c) => c.role === 'buyer' || c.lastMessage?.text);
  res.json({ items });
});

/** GET /api/chat/conversations/:id */
export const getConversation = asyncHandler(async (req, res) => {
  const convo = await getConversationForUser(req.params.id, req.user._id);
  const full = await populated(Conversation.findById(convo._id));
  res.json({ conversation: shape(full, req.user._id) });
});

/** GET /api/chat/conversations/:id/messages?before=<ISO date>&limit=50 */
export const getMessages = asyncHandler(async (req, res) => {
  const convo = await getConversationForUser(req.params.id, req.user._id);
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  const filter = { conversation: convo._id };
  if (req.query.before) {
    const before = new Date(req.query.before);
    if (!Number.isNaN(before.getTime())) filter.createdAt = { $lt: before };
  }
  const docs = await Message.find(filter).sort({ createdAt: -1 }).limit(limit + 1).lean();
  const hasMore = docs.length > limit;
  res.json({ messages: docs.slice(0, limit).reverse(), hasMore });
});

/** POST /api/chat/conversations/:id/messages { text } — REST fallback when the socket is down */
export const postMessage = asyncHandler(async (req, res) => {
  const message = await sendMessage({
    conversationId: req.params.id,
    senderId: req.user._id,
    senderName: req.user.name,
    text: req.body.text,
  });
  res.status(201).json({ message });
});

/** POST /api/chat/conversations/:id/read */
export const readConversation = asyncHandler(async (req, res) => {
  const result = await markRead({ conversationId: req.params.id, userId: req.user._id });
  res.json(result);
});

/** GET /api/chat/unread — total unread messages for the badge */
export const unreadCount = asyncHandler(async (req, res) => {
  const convos = await Conversation.find({ participants: req.user._id }).select('buyer buyerUnread sellerUnread').lean();
  const count = convos.reduce(
    (sum, c) => sum + ((String(c.buyer) === String(req.user._id) ? c.buyerUnread : c.sellerUnread) || 0),
    0
  );
  res.json({ count });
});

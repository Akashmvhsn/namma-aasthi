import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { ApiError } from '../utils/http.js';
import { assertFeature } from './features.js';

let io = null;
export const setIO = (instance) => { io = instance; };
export const emitToUser = (userId, event, payload) => {
  if (io && userId) io.to(`user:${String(userId)}`).emit(event, payload);
};
/** Force-close every open socket of a user (used when an admin blocks or deletes the account). */
export const disconnectUser = (userId) => {
  if (io && userId) io.in(`user:${String(userId)}`).disconnectSockets(true);
};

export async function getConversationForUser(conversationId, userId) {
  if (!mongoose.isValidObjectId(conversationId)) throw new ApiError(400, 'Invalid conversation');
  const convo = await Conversation.findById(conversationId);
  if (!convo) throw new ApiError(404, 'Conversation not found');
  if (!convo.participants.some((p) => p.equals(userId))) throw new ApiError(403, 'Not your conversation');
  return convo;
}

const otherParticipant = (convo, userId) => convo.participants.find((p) => !p.equals(userId));

export async function sendMessage({ conversationId, senderId, senderName, text }) {
  // covers both the REST fallback and the socket
  await assertFeature('chat', 'Chat is turned off on Namma Aasthi right now.');
  const clean = String(text ?? '').trim().slice(0, 2000);
  if (!clean) throw new ApiError(400, 'Message cannot be empty');

  const convo = await getConversationForUser(conversationId, senderId);
  const message = await Message.create({ conversation: convo._id, sender: senderId, text: clean });
  const otherId = otherParticipant(convo, senderId);
  const unreadField = convo.buyer.equals(otherId) ? 'buyerUnread' : 'sellerUnread';

  await Conversation.updateOne(
    { _id: convo._id },
    {
      $set: { lastMessage: { text: clean, sender: senderId, createdAt: message.createdAt } },
      $inc: { [unreadField]: 1 },
    }
  );

  const payload = { conversationId: String(convo._id), message: message.toJSON(), senderName };
  emitToUser(senderId, 'message:new', payload);
  emitToUser(otherId, 'message:new', payload);
  return message;
}

export async function markRead({ conversationId, userId }) {
  const convo = await getConversationForUser(conversationId, userId);
  const field = convo.buyer.equals(userId) ? 'buyerUnread' : 'sellerUnread';
  const readAt = new Date();
  const result = await Message.updateMany(
    { conversation: convo._id, sender: { $ne: userId }, readAt: null },
    { $set: { readAt } }
  );
  await Conversation.updateOne({ _id: convo._id }, { $set: { [field]: 0 } }, { timestamps: false });
  if (result.modifiedCount > 0) {
    emitToUser(otherParticipant(convo, userId), 'messages:read', { conversationId: String(convo._id), readAt });
  }
  return { readAt, updated: result.modifiedCount };
}

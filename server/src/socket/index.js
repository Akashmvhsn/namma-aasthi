import Conversation from '../models/Conversation.js';
import User from '../models/User.js';
import { issuedBeforeReset, verifyToken } from '../middleware/auth.js';
import { markRead, sendMessage, setIO } from '../services/chatService.js';

const online = new Map(); // userId -> number of open sockets
const participantsCache = new Map(); // conversationId -> [userId, userId]

async function participantsOf(conversationId) {
  if (participantsCache.has(conversationId)) return participantsCache.get(conversationId);
  const c = await Conversation.findById(conversationId).select('participants').lean();
  const ids = c ? c.participants.map(String) : [];
  if (participantsCache.size > 5000) participantsCache.clear();
  participantsCache.set(conversationId, ids);
  return ids;
}

export function initSocket(io) {
  setIO(io);

  io.use(async (socket, next) => {
    try {
      const { token } = socket.handshake.auth || {};
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('name blocked passwordChangedAt');
      if (!user || user.blocked || issuedBeforeReset(decoded, user)) return next(new Error('unauthorized'));
      socket.userId = String(user._id);
      socket.userName = user.name;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket;
    socket.join(`user:${userId}`);
    online.set(userId, (online.get(userId) || 0) + 1);
    if (online.get(userId) === 1) io.emit('presence', { userId, online: true });

    socket.on('presence:query', (ids, ack) => {
      if (typeof ack !== 'function' || !Array.isArray(ids)) return;
      ack(ids.filter((id) => online.has(String(id))));
    });

    socket.on('message:send', async ({ conversationId, text } = {}, ack) => {
      try {
        const message = await sendMessage({ conversationId, senderId: userId, senderName: socket.userName, text });
        if (typeof ack === 'function') ack({ ok: true, message: message.toJSON() });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      }
    });

    socket.on('conversation:read', async ({ conversationId } = {}) => {
      try {
        await markRead({ conversationId, userId });
      } catch {
        /* ignore */
      }
    });

    socket.on('typing', async ({ conversationId, isTyping } = {}) => {
      try {
        const ids = await participantsOf(String(conversationId));
        if (!ids.includes(userId)) return;
        ids.filter((id) => id !== userId).forEach((id) =>
          io.to(`user:${id}`).emit('typing', { conversationId, userId, isTyping: Boolean(isTyping) })
        );
      } catch {
        /* ignore */
      }
    });

    socket.on('disconnect', () => {
      const left = (online.get(userId) || 1) - 1;
      if (left <= 0) {
        online.delete(userId);
        io.emit('presence', { userId, online: false });
        User.updateOne({ _id: userId }, { $set: { lastSeen: new Date() } }, { timestamps: false }).catch(() => {});
      } else {
        online.set(userId, left);
      }
    });
  });
}

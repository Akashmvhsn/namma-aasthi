import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api, { SOCKET_URL } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [unread, setUnread] = useState(0);
  const [online, setOnline] = useState(() => new Set());
  const activeConversation = useRef(null);
  const userIdRef = useRef(null);
  userIdRef.current = user?._id;
  // `navigate` changes identity on every route change; keep it in a ref so the socket
  // is NOT torn down and reconnected each time the user moves between pages.
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const refreshUnread = useCallback(() => {
    api.get('/chat/unread').then((r) => setUnread(r.data.count)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      setUnread(0);
      return undefined;
    }
    const s = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => {
      setConnected(true);
      refreshUnread();
    });
    s.on('disconnect', () => setConnected(false));

    s.on('message:new', ({ conversationId, message, senderName }) => {
      if (String(message.sender) === String(userIdRef.current)) return;
      if (activeConversation.current === conversationId) return;
      setUnread((n) => n + 1);
      toast(
        (t) => (
          <button
            type="button"
            className="toast-msg"
            onClick={() => {
              toast.dismiss(t.id);
              navigateRef.current(`/chat/${conversationId}`);
            }}
          >
            <strong>💬 {senderName || 'New message'}</strong>
            <span>{message.text.length > 80 ? `${message.text.slice(0, 80)}…` : message.text}</span>
          </button>
        ),
        { duration: 5000 }
      );
    });

    s.on('presence', ({ userId, online: isOnline }) => {
      setOnline((prev) => {
        const next = new Set(prev);
        if (isOnline) next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    return () => {
      s.removeAllListeners();
      s.disconnect();
      setConnected(false);
    };
  }, [token, refreshUnread]);

  const queryPresence = useCallback(
    (ids) => {
      if (!socket || !ids?.length) return;
      socket.emit('presence:query', ids.map(String), (onlineIds = []) => {
        setOnline((prev) => {
          const next = new Set(prev);
          ids.forEach((id) => next.delete(String(id)));
          onlineIds.forEach((id) => next.add(String(id)));
          return next;
        });
      });
    },
    [socket]
  );

  const setActiveConversation = useCallback((id) => {
    activeConversation.current = id || null;
  }, []);

  const value = useMemo(
    () => ({ socket, connected, unread, setUnread, refreshUnread, online, queryPresence, setActiveConversation }),
    [socket, connected, unread, refreshUnread, online, queryPresence, setActiveConversation]
  );
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);

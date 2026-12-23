import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaCheck, FaCheckDouble, FaPaperPlane } from 'react-icons/fa';
import api, { errMsg, mediaUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { Avatar, EmptyState, FeatureOff, Loader } from '../components/Common.jsx';
import { LogoMark } from '../components/SiteLogo.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import PaymentNotice from '../components/PaymentNotice.jsx';
import { PlaceholderArt } from '../components/PropertyCard.jsx';
import { formatDay, formatPrice, formatTime, priceSuffix, timeAgo } from '../utils/format.js';

// Sent as "Kannada (English)", or English only when the site is switched to English.
const BUYER_QUICK = [
  ['ನಮಸ್ಕಾರ! ಈ ಆಸ್ತಿ ಇನ್ನೂ ಲಭ್ಯವಿದೆಯೇ?', 'Hello! Is it still available?'],
  ['ಅಂತಿಮ ಬೆಲೆ ಎಷ್ಟು?', 'What is your final price?'],
  ['ನಾನು ಆಸ್ತಿ ನೋಡಲು ಬರಬಹುದೇ?', 'Can I come for a visit?'],
  ['ದಾಖಲೆಗಳು (ಖಾತಾ / ಪಹಣಿ) ಸರಿಯಾಗಿವೆಯೇ?', 'Are the documents (Khata / Pahani) clear?'],
];
const SELLER_QUICK = [
  ['ನಮಸ್ಕಾರ! ಹೌದು, ಲಭ್ಯವಿದೆ.', 'Hello! Yes, it is available.'],
  ['ನೀವು ಯಾವಾಗ ನೋಡಲು ಬರುತ್ತೀರಿ?', 'When would you like to visit?'],
  ['ದಯವಿಟ್ಟು ನನಗೆ ಕರೆ ಮಾಡಿ.', 'Please call me.'],
  ['ಬೆಲೆ ಸ್ವಲ್ಪ ಚೌಕಾಸಿ ಮಾಡಬಹುದು.', 'Price is slightly negotiable.'],
];

export default function Chat() {
  const { on, logo } = useFeatures();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, connected, online, queryPresence, setActiveConversation, refreshUnread } = useSocket();
  const { isEn, tr } = useLang();
  const myId = String(user._id);

  const [convos, setConvos] = useState(null);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);

  const listRef = useRef(null);
  const keepScroll = useRef(null);
  const typingTimer = useRef(null);
  const typingSent = useRef(false);
  const typingClear = useRef(null);
  const activeId = useRef(conversationId);
  activeId.current = conversationId;
  const convosRef = useRef(convos);
  convosRef.current = convos;

  const loadConvos = useCallback(() => {
    api
      .get('/chat/conversations')
      .then((r) => setConvos(r.data.items))
      .catch((err) => {
        toast.error(errMsg(err));
        setConvos([]);
      });
  }, []);

  useEffect(() => { loadConvos(); }, [loadConvos]);

  const otherIds = (convos || []).map((c) => c.otherUser?._id).filter(Boolean).join(',');
  useEffect(() => {
    if (otherIds && connected) queryPresence(otherIds.split(','));
  }, [otherIds, connected, queryPresence]);

  const bumpConversation = useCallback((cid, message) => {
    setConvos((list) => {
      if (!list) return list;
      const idx = list.findIndex((c) => c._id === cid);
      if (idx === -1) return list;
      const mine = String(message.sender) === myId;
      const c = {
        ...list[idx],
        lastMessage: { text: message.text, sender: message.sender, createdAt: message.createdAt },
        unreadCount: cid === activeId.current || mine ? 0 : (list[idx].unreadCount || 0) + 1,
      };
      return [c, ...list.filter((_, i) => i !== idx)];
    });
  }, [myId]);

  // Open a conversation
  useEffect(() => {
    setActiveConversation(conversationId);
    setTyping(false);
    if (!conversationId) {
      setActive(null);
      setMessages([]);
      return () => setActiveConversation(null);
    }
    let alive = true;
    setLoadingMsgs(true);
    setMessages([]);
    Promise.all([
      api.get(`/chat/conversations/${conversationId}`),
      api.get(`/chat/conversations/${conversationId}/messages`),
    ])
      .then(([c, m]) => {
        if (!alive) return null;
        setActive(c.data.conversation);
        setMessages(m.data.messages);
        setHasMore(m.data.hasMore);
        return api.post(`/chat/conversations/${conversationId}/read`);
      })
      .then(() => {
        if (!alive) return;
        refreshUnread();
        setConvos((list) => list?.map((c) => (c._id === conversationId ? { ...c, unreadCount: 0 } : c)));
      })
      .catch((err) => {
        if (!alive) return;
        toast.error(errMsg(err));
        navigate('/chat', { replace: true });
      })
      .finally(() => alive && setLoadingMsgs(false));
    return () => {
      alive = false;
      setActiveConversation(null);
    };
  }, [conversationId, navigate, refreshUnread, setActiveConversation]);

  // Real-time events
  useEffect(() => {
    if (!socket) return undefined;
    const onNew = ({ conversationId: cid, message }) => {
      if (cid === activeId.current) {
        setMessages((list) => (list.some((m) => m._id === message._id) ? list : [...list, message]));
        if (String(message.sender) !== myId) {
          socket.emit('conversation:read', { conversationId: cid });
          setTyping(false);
        }
      }
      if (convosRef.current?.some((c) => c._id === cid)) bumpConversation(cid, message);
      else loadConvos();
    };
    const onRead = ({ conversationId: cid, readAt }) => {
      if (cid !== activeId.current) return;
      setMessages((list) => list.map((m) => (String(m.sender) === myId && !m.readAt ? { ...m, readAt } : m)));
    };
    const onTyping = ({ conversationId: cid, isTyping }) => {
      if (cid !== activeId.current) return;
      setTyping(isTyping);
      clearTimeout(typingClear.current);
      if (isTyping) typingClear.current = setTimeout(() => setTyping(false), 4000);
    };
    socket.on('message:new', onNew);
    socket.on('messages:read', onRead);
    socket.on('typing', onTyping);
    return () => {
      socket.off('message:new', onNew);
      socket.off('messages:read', onRead);
      socket.off('typing', onTyping);
    };
  }, [socket, myId, loadConvos, bumpConversation]);

  // Keep scrolled to the newest message (or preserve position when loading older ones)
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (keepScroll.current != null) {
      el.scrollTop = el.scrollHeight - keepScroll.current;
      keepScroll.current = null;
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, typing]);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimer.current);
    if (typingSent.current && socket) socket.emit('typing', { conversationId: activeId.current, isTyping: false });
    typingSent.current = false;
  }, [socket]);

  const onInput = (value) => {
    setText(value);
    if (!socket || !conversationId) return;
    if (!typingSent.current) {
      socket.emit('typing', { conversationId, isTyping: true });
      typingSent.current = true;
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, 1500);
  };

  const send = async (preset) => {
    const body = (preset ?? text).trim();
    if (!body || !conversationId || sending) return;
    setSending(true);
    stopTyping();
    try {
      let message;
      if (socket?.connected) {
        const res = await new Promise((resolve) => {
          socket.timeout(10000).emit('message:send', { conversationId, text: body }, (err, ack) =>
            resolve(err ? { ok: false, error: 'Message timed out. Please retry.' } : ack)
          );
        });
        if (!res?.ok) throw new Error(res?.error || 'Could not send');
        message = res.message;
      } else {
        message = (await api.post(`/chat/conversations/${conversationId}/messages`, { text: body })).data.message;
      }
      setMessages((list) => (list.some((m) => m._id === message._id) ? list : [...list, message]));
      bumpConversation(conversationId, message);
      if (preset === undefined) setText('');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const loadOlder = async () => {
    const first = messages[0];
    if (!first) return;
    try {
      const { data } = await api.get(`/chat/conversations/${conversationId}/messages`, { params: { before: first.createdAt } });
      keepScroll.current = listRef.current?.scrollHeight ?? null;
      setMessages((list) => [...data.messages, ...list]);
      setHasMore(data.hasMore);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const other = active?.otherUser;
  const otherOnline = other && online.has(String(other._id));
  const quick = (active?.role === 'seller' ? SELLER_QUICK : BUYER_QUICK).map(([kn, en]) => (isEn ? en : `${kn} (${en})`));
  const prop = active?.property;

  if (!on('chat')) return <FeatureOff title="Chat is turned off for now" kn="ಚಾಟ್ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ" />;

  return (
    <div className={`container chat ${conversationId ? 'chat--open' : ''}`}>
      <aside className="chat-list">
        <div className="chat-list-head">
          <h2>Messages <small className="kn">ಸಂದೇಶಗಳು</small></h2>
          <span className={`conn ${connected ? 'on' : ''}`} title={connected ? 'Connected' : 'Reconnecting…'}>
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>
        {convos === null ? (
          <Loader />
        ) : convos.length === 0 ? (
          <EmptyState icon="💬" title="No conversations yet" kn="ಇನ್ನೂ ಯಾವುದೇ ಸಂಭಾಷಣೆ ಇಲ್ಲ">
            <p className="muted">Open any property and tap “Chat with seller”.</p>
            <Link to="/properties" className="btn btn-primary btn-sm">Find properties</Link>
          </EmptyState>
        ) : (
          <ul className="chat-items">
            {convos.map((c) => {
              const img = c.property?.images?.[0]?.url;
              const isOn = online.has(String(c.otherUser?._id));
              return (
                <li key={c._id}>
                  <Link to={`/chat/${c._id}`} className={`chat-item ${c._id === conversationId ? 'on' : ''} ${c.unreadCount ? 'unread' : ''}`}>
                    <span className="chat-thumb">
                      {img ? <img src={mediaUrl(img)} alt="" /> : <PlaceholderArt category={c.property?.category} />}
                      <span className="chat-thumb-avatar"><Avatar user={c.otherUser} size={24} /></span>
                      {isOn && <span className="online-dot" />}
                    </span>
                    <span className="chat-item-body">
                      <span className="chat-item-top">
                        <strong>{c.otherUser?.name || 'User'}</strong>
                        <small>{c.lastMessage?.createdAt ? timeAgo(c.lastMessage.createdAt) : ''}</small>
                      </span>
                      <span className="chat-item-prop">
                        <em className={`role role-${c.role}`}>{c.role === 'buyer' ? 'Buying' : 'Selling'}</em> {c.property?.title || 'Ad removed'}
                      </span>
                      <span className="chat-item-last">
                        {c.lastMessage?.text
                          ? `${String(c.lastMessage.sender) === myId ? 'You: ' : ''}${c.lastMessage.text}`
                          : <i className="muted">Say {tr('hello', 'ನಮಸ್ಕಾರ')} 🙏</i>}
                      </span>
                    </span>
                    {c.unreadCount > 0 && <span className="count-badge">{c.unreadCount}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      <section className="chat-pane">
        {!conversationId ? (
          <div className="chat-empty">
            <LogoMark logo={logo} width={90} waving />
            <h3>Select a conversation <small className="kn">ಸಂಭಾಷಣೆ ಆಯ್ಕೆಮಾಡಿ</small></h3>
            <QuoteBanner variant="card" />
          </div>
        ) : loadingMsgs && !active ? (
          <Loader />
        ) : active ? (
          <>
            <header className="chat-head">
              <button type="button" className="btn btn-ghost btn-icon chat-back" onClick={() => navigate('/chat')} aria-label="Back">
                <FaArrowLeft />
              </button>
              <Avatar user={other} size={40} />
              <div className="chat-head-who">
                <strong>{other?.name}</strong>
                <small className={otherOnline ? 'text-green' : 'muted'}>
                  {typing ? tr('typing…', 'typing… ಟೈಪ್ ಮಾಡುತ್ತಿದ್ದಾರೆ') : otherOnline ? '● Online' : other?.lastSeen ? `Last seen ${timeAgo(other.lastSeen)}` : 'Offline'}
                </small>
              </div>
              {prop ? (
                <Link to={`/property/${prop._id}`} className="chat-prop">
                  {prop.images?.[0]?.url ? <img src={mediaUrl(prop.images[0].url)} alt="" /> : <span className="chat-prop-ph"><PlaceholderArt category={prop.category} /></span>}
                  <span>
                    <b>{formatPrice(prop.price)}{priceSuffix(prop.listingType)}</b>
                    <small>{prop.title}</small>
                    {prop.status !== 'active' && <em className="badge badge-sold">{prop.status === 'sold' ? 'SOLD' : 'Inactive'}</em>}
                  </span>
                </Link>
              ) : (
                <span className="chat-prop muted">This ad was removed</span>
              )}
            </header>

            <div className="chat-messages" ref={listRef}>
              <PaymentNotice variant="chat" />
              {hasMore && (
                <button type="button" className="btn btn-ghost btn-sm load-older" onClick={loadOlder}>Load earlier messages</button>
              )}
              {messages.length === 0 && !loadingMsgs && (
                <div className="chat-hint">
                  <p>{tr('Hello 🙏 Start the conversation', <span className="kn">ನಮಸ್ಕಾರ 🙏 ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ</span>)}</p>
                  <p className="muted">Start the conversation — pick a quick message below or type your own.</p>
                </div>
              )}
              {messages.map((m, i) => {
                const mine = String(m.sender) === myId;
                const newDay = i === 0 || new Date(m.createdAt).toDateString() !== new Date(messages[i - 1].createdAt).toDateString();
                return (
                  <Fragment key={m._id}>
                    {newDay && <div className="day-sep"><span>{formatDay(m.createdAt)}</span></div>}
                    <div className={`bubble ${mine ? 'mine' : 'theirs'}`}>
                      <p>{m.text}</p>
                      <span className="bubble-meta">
                        {formatTime(m.createdAt)}
                        {mine && (m.readAt ? <FaCheckDouble className="read" title="Seen" /> : <FaCheck title="Sent" />)}
                      </span>
                    </div>
                  </Fragment>
                );
              })}
              {typing && (
                <div className="bubble theirs typing-bubble" aria-label="typing">
                  <span /><span /><span />
                </div>
              )}
            </div>

            <div className="quick-replies">
              {quick.map((q) => (
                <button type="button" key={q} className="chip" onClick={() => send(q)} disabled={sending}>{q}</button>
              ))}
            </div>
            <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <textarea
                rows={1}
                value={text}
                maxLength={2000}
                onChange={(e) => onInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder={tr('Type a message…', 'Type a message…  ಸಂದೇಶ ಬರೆಯಿರಿ')}
                aria-label="Message"
              />
              <button type="submit" className="btn btn-primary btn-icon send-btn" disabled={!text.trim() || sending} aria-label="Send">
                <FaPaperPlane />
              </button>
            </form>
          </>
        ) : null}
      </section>
    </div>
  );
}

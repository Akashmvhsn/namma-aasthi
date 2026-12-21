import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaSearch, FaPlus, FaComments, FaHeart, FaListUl, FaUserCircle, FaSignOutAlt, FaHome, FaThLarge, FaUserShield, FaLanguage, FaEnvelope,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useCanPost, useFeatures } from '../context/FeaturesContext.jsx';
import { FlagStripe } from './KarnatakaFlag.jsx';
import { Brand } from './SiteLogo.jsx';
import { Avatar } from './Common.jsx';
import { PINCODE_RX } from '../utils/areas.js';

/** "ಕ → En": switch the whole site between bilingual (Kannada + English) and English only. */
export function LangToggle() {
  const { isEn, toggle, setLang } = useLang();
  const { on } = useFeatures();
  const allowed = on('langToggle');
  // switched off by the admin: everyone gets the bilingual site, including those who had chosen English
  useEffect(() => {
    if (!allowed && isEn) setLang('kn');
  }, [allowed, isEn, setLang]);
  if (!allowed) return null;
  // Every word is in its own element, so switching never removes a bare text node: that is what
  // crashed React ("removeChild … not a child") when a browser translator had rewritten the text.
  const ka = <span key="ka" className="lang-ka kn kn-keep">ಕ</span>;
  const en = <span key="en" className="lang-en">En</span>;
  const [from, to] = isEn ? [en, ka] : [ka, en];
  return (
    <button
      type="button"
      translate="no"
      className={`lang-toggle ${isEn ? 'is-en' : ''}`}
      onClick={toggle}
      aria-label={isEn ? 'Show Kannada · ಕನ್ನಡ ತೋರಿಸಿ' : 'Translate to English'}
      title={isEn ? 'ಕನ್ನಡ ತೋರಿಸಿ · Show Kannada' : 'Translate Kannada to English'}
    >
      <FaLanguage aria-hidden="true" className="lang-icon" />
      {from}
      <span className="lang-arrow" aria-hidden="true">→</span>
      {to}
    </button>
  );
}

function UserMenu({ user, onLogout }) {
  const { tr } = useLang();
  const { on } = useFeatures();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Avatar user={user} size={34} />
        <span className="user-menu-name">{user.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="dropdown">
          <div className="dropdown-head">
            <strong>{tr('Hello', 'ನಮಸ್ಕಾರ')}, {user.name.split(' ')[0]}!</strong>
            <span className="muted">{user.phone ? `+91 ${user.phone}` : user.email}</span>
            {!user.email && <Link to="/profile#email" className="dropdown-email"><FaEnvelope /> Add your email <small className="kn">ಇಮೇಲ್ ಸೇರಿಸಿ</small></Link>}
          </div>
          {user.role === 'admin' && (
            <Link to="/admin" className="dropdown-admin"><FaUserShield /> Admin panel <small className="kn">ನಿರ್ವಾಹಕ</small></Link>
          )}
          <Link to="/my-ads"><FaListUl /> My Ads <small className="kn">ನನ್ನ ಜಾಹೀರಾತುಗಳು</small></Link>
          {on('favourites') && <Link to="/favorites"><FaHeart /> Favourites <small className="kn">ಮೆಚ್ಚಿನವು</small></Link>}
          {on('chat') && <Link to="/chat"><FaComments /> Messages <small className="kn">ಸಂದೇಶಗಳು</small></Link>}
          <Link to="/profile"><FaUserCircle /> Profile <small className="kn">ನನ್ನ ಖಾತೆ</small></Link>
          <button type="button" onClick={onLogout}><FaSignOutAlt /> Logout <small className="kn">ನಿರ್ಗಮಿಸಿ</small></button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread } = useSocket();
  const { bi, tr } = useLang();
  const { on, logo } = useFeatures();
  const canPost = useCanPost();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    const text = q.trim();
    if (PINCODE_RX.test(text) && !on('pincodeSearch')) {
      toast(bi('Please search by district, city or area name', 'ಜಿಲ್ಲೆ, ನಗರ ಅಥವಾ ಪ್ರದೇಶದ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ'));
      return;
    }
    navigate(!text ? '/properties' : `/properties?${PINCODE_RX.test(text) ? 'pincode' : 'q'}=${encodeURIComponent(text)}`);
  };

  return (
    <header className="navbar">
      <FlagStripe />
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="Namma Aasthi home">
          <Brand logo={logo} waving />
        </Link>

        <form className="nav-search" onSubmit={onSearch} role="search">
          <FaSearch aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={on('pincodeSearch') ? tr('Search area, pincode, district…', 'Search area, pincode, district…  ಹುಡುಕಿ') : tr('Search area, city, district…', 'Search area, city, district…  ಹುಡುಕಿ')}
            aria-label="Search properties"
          />
        </form>

        <nav className="nav-links">
          <LangToggle />
          <NavLink to="/properties" className="nav-link">
            <FaThLarge /> <span>Properties <small className="kn">ಆಸ್ತಿಗಳು</small></span>
          </NavLink>
          {user && on('chat') && (
            <NavLink to="/chat" className="nav-link nav-chat">
              <FaComments /> <span>Chats <small className="kn">ಸಂದೇಶ</small></span>
              {unread > 0 && <span className="count-badge">{unread > 99 ? '99+' : unread}</span>}
            </NavLink>
          )}
          {user ? (
            <UserMenu
              user={user}
              onLogout={() => {
                logout();
                navigate('/');
              }}
            />
          ) : (
            <Link to="/login" className="btn btn-ghost">
              Login <small className="kn">ಲಾಗಿನ್</small>
            </Link>
          )}
          {canPost && (
            <Link to="/post" className="btn btn-primary btn-sell">
              <FaPlus /> <span>Post Property <small className="kn">ಆಸ್ತಿ ಸೇರಿಸಿ</small></span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { user } = useAuth();
  const { unread } = useSocket();
  const { isEn, tr } = useLang();
  const { on } = useFeatures();
  const canPost = useCanPost();
  return (
    <nav className={`mobile-nav ${isEn ? 'mobile-nav--en' : ''}`} aria-label="Mobile navigation">
      <NavLink to="/" end><FaHome /><span>{tr('Home', 'ಮುಖಪುಟ')}</span></NavLink>
      <NavLink to="/properties"><FaSearch /><span>{tr('Search', 'ಹುಡುಕಿ')}</span></NavLink>
      {canPost && <NavLink to="/post" className="mobile-sell"><span className="mobile-sell-btn"><FaPlus /></span><span>{tr('Post', 'ಸೇರಿಸಿ')}</span></NavLink>}
      {on('chat') && (
        <NavLink to="/chat" className="mobile-chat">
          <FaComments /><span>{tr('Chats', 'ಸಂದೇಶ')}</span>
          {unread > 0 && <span className="count-badge">{unread > 99 ? '99+' : unread}</span>}
        </NavLink>
      )}
      <NavLink to={user ? '/my-ads' : '/login'}><FaUserCircle /><span>{user ? tr('My ads', 'ನನ್ನದು') : tr('Login', 'ಲಾಗಿನ್')}</span></NavLink>
    </nav>
  );
}

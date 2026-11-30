import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FaSearch, FaPlus, FaComments, FaHeart, FaListUl, FaUserCircle, FaSignOutAlt, FaHome, FaThLarge, FaUserShield,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import KarnatakaFlag, { FlagStripe } from './KarnatakaFlag.jsx';
import { Avatar } from './Common.jsx';

function UserMenu({ user, onLogout }) {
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
            <strong>ನಮಸ್ಕಾರ, {user.name.split(' ')[0]}!</strong>
            <span className="muted">{user.phone ? `+91 ${user.phone}` : user.email}</span>
          </div>
          {user.role === 'admin' && (
            <Link to="/admin" className="dropdown-admin"><FaUserShield /> Admin panel <small className="kn">ನಿರ್ವಾಹಕ</small></Link>
          )}
          <Link to="/my-ads"><FaListUl /> My Ads <small className="kn">ನನ್ನ ಜಾಹೀರಾತುಗಳು</small></Link>
          <Link to="/favorites"><FaHeart /> Favourites <small className="kn">ಮೆಚ್ಚಿನವು</small></Link>
          <Link to="/chat"><FaComments /> Messages <small className="kn">ಸಂದೇಶಗಳು</small></Link>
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
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const onSearch = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/properties?q=${encodeURIComponent(q.trim())}` : '/properties');
  };

  return (
    <header className="navbar">
      <FlagStripe />
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="Namma Aasthi home">
          <KarnatakaFlag width={40} waving />
          <span className="brand-text">
            <span className="brand-kn kn">ನಮ್ಮ ಆಸ್ತಿ</span>
            <span className="brand-en">Namma Aasthi</span>
          </span>
        </Link>

        <form className="nav-search" onSubmit={onSearch} role="search">
          <FaSearch aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search locality, taluk, district…  ಹುಡುಕಿ"
            aria-label="Search properties"
          />
        </form>

        <nav className="nav-links">
          <NavLink to="/properties" className="nav-link">
            <FaThLarge /> <span>Properties <small className="kn">ಆಸ್ತಿಗಳು</small></span>
          </NavLink>
          {user && (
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
          <Link to="/post" className="btn btn-primary btn-sell">
            <FaPlus /> <span>Post Property <small className="kn">ಆಸ್ತಿ ಸೇರಿಸಿ</small></span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { user } = useAuth();
  const { unread } = useSocket();
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <NavLink to="/" end><FaHome /><span>ಮುಖಪುಟ</span></NavLink>
      <NavLink to="/properties"><FaSearch /><span>ಹುಡುಕಿ</span></NavLink>
      <NavLink to="/post" className="mobile-sell"><span className="mobile-sell-btn"><FaPlus /></span><span>ಸೇರಿಸಿ</span></NavLink>
      <NavLink to="/chat" className="mobile-chat">
        <FaComments /><span>ಸಂದೇಶ</span>
        {unread > 0 && <span className="count-badge">{unread > 99 ? '99+' : unread}</span>}
      </NavLink>
      <NavLink to={user ? '/my-ads' : '/login'}><FaUserCircle /><span>{user ? 'ನನ್ನದು' : 'ಲಾಗಿನ್'}</span></NavLink>
    </nav>
  );
}

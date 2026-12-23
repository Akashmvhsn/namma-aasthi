import { useId } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';
import { mediaUrl } from '../api/client.js';
import { useLang } from '../context/LangContext.jsx';

/** "District" with the Kannada word beneath/next to it */
export const Bi = ({ en, kn, className = '' }) => (
  <span className={`bi ${className}`}>
    {en} {kn && <small className="kn">{kn}</small>}
  </span>
);

export function Loader({ label, full = false }) {
  const { tr } = useLang();
  return (
    <div className={`loader ${full ? 'loader--full' : ''}`} role="status">
      <span className="loader-flag" aria-hidden="true"><span /><span /></span>
      <span className="kn kn-keep">{label || tr('Loading…', 'ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ… Loading')}</span>
    </div>
  );
}

/** Shown instead of a page whose feature the admin has switched off (Admin → Features). */
export function FeatureOff({ title, kn, children }) {
  return (
    <div className="container section">
      <EmptyState icon="⏸️" title={title} kn={kn}>
        <p className="muted">The Namma Aasthi team has turned this off for now. Please check again later.</p>
        {children ?? <Link to="/" className="btn btn-primary">Go to the home page</Link>}
      </EmptyState>
    </div>
  );
}

export function EmptyState({ icon = '🏡', title, kn, children }) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {kn && <p className="kn muted">{kn}</p>}
      {children}
    </div>
  );
}

export function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (user?.avatar) {
    return <img className="avatar" src={mediaUrl(user.avatar)} alt="" style={style} referrerPolicy="no-referrer" />;
  }
  return (
    <span className="avatar avatar--text" style={style} aria-hidden="true">
      {initials(user?.name)}
    </span>
  );
}

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader full />;
  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  return <Outlet />;
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const nums = [];
  const from = Math.max(1, page - 2);
  const to = Math.min(pages, page + 2);
  for (let n = from; n <= to; n += 1) nums.push(n);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Prev
      </button>
      {from > 1 && <span className="muted">…</span>}
      {nums.map((n) => (
        <button
          type="button"
          key={n}
          className={`btn btn-sm ${n === page ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
        >
          {n}
        </button>
      ))}
      {to < pages && <span className="muted">…</span>}
      <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next →
      </button>
    </nav>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  const titleId = useId();
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-head">
          <h3 id={titleId}>{title}</h3>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

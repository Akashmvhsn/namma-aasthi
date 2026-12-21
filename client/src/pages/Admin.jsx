import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaChartBar, FaListUl, FaUsers, FaSignOutAlt, FaExternalLinkAlt, FaSearch, FaEyeSlash, FaEye, FaTrash,
  FaUserShield, FaUserSlash, FaUserCheck, FaLock, FaEnvelope, FaArrowUp, FaShieldAlt, FaKey, FaToggleOn, FaUserCog, FaCrown, FaSlidersH,
} from 'react-icons/fa';
import api, { errMsg, mediaUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { FEATURE_GROUPS, FEATURE_LIST } from '../data/features.js';
import { useLocations } from '../hooks/useLocations.js';
import { FlagStripe } from '../components/KarnatakaFlag.jsx';
import { LogoMark } from '../components/SiteLogo.jsx';
import LogoPicker from '../components/LogoPicker.jsx';
import Admins, { AccessModal } from '../components/AdminAccess.jsx';
import { Avatar, EmptyState, Loader, Modal, Pagination } from '../components/Common.jsx';
import { PlaceholderArt, ListingBadge } from '../components/PropertyCard.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { CATEGORY_MAP, LISTING_MAP } from '../data/constants.js';
import { formatPrice, priceSuffix, timeAgo } from '../utils/format.js';

const compact = (n) =>
  n >= 10000 ? new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : Number(n || 0).toLocaleString('en-IN');

/* ------------------------------------------------------------------ guards */

export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader full />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role !== 'admin') return <AccessDenied />;
  return children;
}

function AccessDenied() {
  return (
    <div className="admin-denied">
      <FlagStripe />
      <div className="admin-denied-card">
        <FaShieldAlt className="admin-denied-icon" />
        <h1>Access denied <small className="kn">ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ</small></h1>
        <p className="muted">This area is only for Namma Aasthi administrators. Your account does not have admin access.</p>
        <div className="admin-denied-actions">
          <Link to="/" className="btn btn-primary">Go to home · ಮುಖಪುಟ</Link>
          <Link to="/admin/login" className="btn btn-outline">Login as admin</Link>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ login */

export function AdminLogin() {
  const { user, adminLogin } = useAuth();
  const { logo } = useFeatures();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [busy, setBusy] = useState(false);

  if (user?.role === 'admin') return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await adminLogin(form.identifier.trim(), form.password);
      toast.success(`ನಮಸ್ಕಾರ, ${u.name.split(' ')[0]} — welcome to the admin panel`);
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <FlagStripe />
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-login-brand">
          <LogoMark logo={logo} width={46} />
          <div>
            <strong className="kn">ನಮ್ಮ ಆಸ್ತಿ</strong>
            <span>Admin panel · <span className="kn">ನಿರ್ವಾಹಕ ಫಲಕ</span></span>
          </div>
        </div>
        <h1>Admin login <small className="kn">ನಿರ್ವಾಹಕ ಲಾಗಿನ್</small></h1>
        <p className="muted">Only accounts with admin access can sign in here.</p>
        {user && user.role !== 'admin' && (
          <p className="admin-login-note">You are signed in as <b>{user.phone ? `+91 ${user.phone}` : user.email}</b>, which is not an admin account.</p>
        )}
        <div className="input-icon">
          <FaEnvelope aria-hidden="true" />
          <input className="input" placeholder="Admin mobile number or email" autoComplete="username" required aria-label="Admin mobile number or email"
            value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} />
        </div>
        <div className="input-icon">
          <FaLock aria-hidden="true" />
          <input className="input" type="password" placeholder="Password" autoComplete="current-password" required aria-label="Password"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? 'Checking…' : 'Login to admin panel'}
        </button>
        <Link to="/" className="admin-login-back">← Back to Namma Aasthi</Link>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ panel */

// needs: any of these permissions opens the tab (data/adminAccess.js)
const TABS = [
  { id: 'overview', en: 'Overview', kn: 'ಅವಲೋಕನ', icon: FaChartBar, needs: ['overview'] },
  { id: 'listings', en: 'Listings', kn: 'ಜಾಹೀರಾತುಗಳು', icon: FaListUl, needs: ['listings.view'] },
  { id: 'users', en: 'Users', kn: 'ಬಳಕೆದಾರರು', icon: FaUsers, needs: ['users.view'] },
  { id: 'admins', en: 'Admins', kn: 'ನಿರ್ವಾಹಕರು', icon: FaUserCog, superOnly: true },
  { id: 'features', en: 'Features', kn: 'ಸೌಲಭ್ಯಗಳು', icon: FaToggleOn, needs: ['features', 'logo'] },
];

/** Making a password reset code for someone, and the window that shows it once. */
function useResetCode() {
  const [given, setGiven] = useState(null); // { user, code, hours }

  /** onDone(expires) runs after the code is made */
  const giveResetCode = async (u, onDone) => {
    const adminNote = u.role === 'admin' ? '\n\nThis is an ADMIN account: the code lets whoever has it into the admin panel.' : '';
    if (!window.confirm(`Password reset code for ${u.name}\n\nFirst call them on ${u.phone ? `+91 ${u.phone}` : 'their registered number'} and check it's really them.${adminNote}\n\nMake the code now?`)) return;
    try {
      const { data: r } = await api.post(`/admin/users/${u._id}/reset-code`);
      onDone?.(r.expires);
      setGiven({ user: u, code: r.code, hours: r.hours });
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const codeModal = (
    <Modal open={Boolean(given)} onClose={() => setGiven(null)} title="Password reset code">
      {given && (
        <>
          <p>Read this code to <b>{given.user.name}</b> on the call to <b>{given.user.phone ? `+91 ${given.user.phone}` : given.user.email}</b>:</p>
          <p className="reset-code">{given.code}</p>
          <p className="muted">
            It works once, for {given.hours} hours. They open Login → Forgot password → “I already have a code”, then enter their
            mobile number, this code and a new password. This window is the only place the code is shown.
          </p>
          <div className="modal-actions">
            <button type="button" className="btn btn-primary" onClick={() => setGiven(null)}>Done</button>
          </div>
        </>
      )}
    </Modal>
  );
  return { giveResetCode, codeModal };
}

export default function AdminPanel() {
  const { user, logout, can, isSuperAdmin, refreshUser } = useAuth();
  const { logo } = useFeatures();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { giveResetCode, codeModal } = useResetCode();
  const tabs = TABS.filter((t) => (t.superOnly ? isSuperAdmin : t.needs.some(can)));
  const canOpen = (id) => tabs.some((t) => t.id === id);
  const tab = canOpen(params.get('tab')) ? params.get('tab') : tabs[0]?.id;

  // Pick up access the super admin changed while this page was open
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && refreshUser();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refreshUser]);
  useEffect(() => { refreshUser(); }, [tab, refreshUser]);

  return (
    <div className="admin">
      <header className="admin-top">
        <FlagStripe />
        <div className="admin-top-inner">
          <Link to="/admin" className="admin-brand">
            <LogoMark logo={logo} width={34} />
            <span>
              <strong className="kn">ನಮ್ಮ ಆಸ್ತಿ</strong>
              <small>Admin · <span className="kn">ನಿರ್ವಾಹಕ ಫಲಕ</span></small>
            </span>
          </Link>
          <div className="admin-top-actions">
            <Link to="/" className="btn btn-sm admin-top-link" target="_blank" rel="noreferrer"><FaExternalLinkAlt /> <span>View site</span></Link>
            <span className="admin-me"><Avatar user={user} size={30} /> <span>{user.name}</span>{isSuperAdmin && <FaCrown className="admin-me-crown" title="Super admin" aria-label="Super admin" />}</span>
            <button type="button" className="btn btn-sm admin-top-link" onClick={() => { logout(); navigate('/admin/login'); }}>
              <FaSignOutAlt /> <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="admin-body">
        <nav className={`admin-nav ${tabs.length > 4 ? 'admin-nav--five' : ''}`} aria-label="Admin sections">
          {tabs.map(({ id, en, kn, icon: Icon }) => (
            <button key={id} type="button" className={tab === id ? 'on' : ''} onClick={() => setParams({ tab: id })} aria-current={tab === id ? 'page' : undefined}>
              <Icon /> <span>{en} <small className="kn">{kn}</small></span>
            </button>
          ))}
        </nav>
        <main className="admin-main">
          {!tab && <EmptyState icon="🔒" title="Nothing to show yet" kn="ಇನ್ನೂ ಪ್ರವೇಶ ನೀಡಿಲ್ಲ"><p className="muted">Ask the super admin to give you access.</p></EmptyState>}
          {tab === 'overview' && <Overview canOpen={canOpen} onOpen={(t, extra = {}) => setParams({ tab: t, ...extra })} />}
          {tab === 'listings' && <Listings />}
          {tab === 'users' && <Users me={user} giveResetCode={giveResetCode} />}
          {tab === 'admins' && <Admins me={user} onAdd={() => setParams({ tab: 'users' })} onResetCode={giveResetCode} />}
          {tab === 'features' && <Features />}
        </main>
      </div>
      {codeModal}
    </div>
  );
}

/* ------------------------------------------------------------------ overview */

const mb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
const FREE_TIER_BYTES = 512 * 1024 * 1024;
const count = (n) => n.toLocaleString('en-IN');

/** The "Photos & videos" tile: AWS S3 when configured (plus any older files still in MongoDB), else MongoDB. */
function mediaTile(st) {
  const inMongo = `${count(st.mediaFiles)} files, stored in MongoDB`;
  if (st.mediaStore !== 's3') return { display: mb(st.mediaBytes), note: inMongo };
  const older = st.mediaFiles ? ` · ${count(st.mediaFiles)} older files (${mb(st.mediaBytes)}) still in MongoDB` : '';
  if (!st.s3) return { display: 'AWS S3', note: `Size unavailable (allow s3:ListBucket)${older}` };
  return { display: mb(st.s3.bytes), note: `${count(st.s3.files)}${st.s3.partial ? '+' : ''} files in AWS S3${older}` };
}

function StatTile({ label, kn, value, display, note, delta, deltaLabel, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`stat-tile ${onClick ? 'clickable' : ''}`} onClick={onClick}>
      <span className="stat-label">{label} {kn && <small className="kn">{kn}</small>}</span>
      <span className="stat-value">{display ?? compact(value)}</span>
      {note && <span className="stat-delta">{note}</span>}
      {delta != null && (
        <span className={`stat-delta ${delta > 0 ? 'up' : ''}`}>
          {delta > 0 && <FaArrowUp aria-hidden="true" />} {delta > 0 ? `+${compact(delta)}` : '0'} {deltaLabel}
        </span>
      )}
    </Tag>
  );
}

/** Ranked horizontal bars: one hue, largest first, name · bar · value per row. */
function RankedBars({ title, kn, rows, labelFor, total }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="card admin-card">
      <h2 className="card-title">{title} <small className="kn">{kn}</small></h2>
      {rows.length === 0 ? (
        <p className="muted">No data yet.</p>
      ) : (
        <ol className="ranked">
          {rows.map((r) => {
            const { en, kn: k } = labelFor(r.key);
            const share = total ? Math.round((r.count / total) * 100) : null;
            return (
              <li key={r.key} title={`${en}: ${r.count.toLocaleString('en-IN')}${share != null ? ` (${share}%)` : ''}`}>
                <span className="ranked-name">{en} {k && <small className="kn">{k}</small>}</span>
                <span className="ranked-track"><span className="ranked-bar" style={{ width: `${(r.count / max) * 100}%` }} /></span>
                <span className="ranked-value">{r.count.toLocaleString('en-IN')}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Overview({ onOpen, canOpen }) {
  const { getDistrict } = useLocations();
  const { features, on } = useFeatures();
  const { can } = useAuth();
  const hidden = FEATURE_LIST.filter((f) => features[f.key] === false);
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data)).catch((err) => toast.error(errMsg(err)));
  }, []);

  if (!s) return <Loader />;
  const activeTotal = s.byCategory.reduce((n, r) => n + r.count, 0);
  const open = (tab, extra) => (canOpen(tab) ? () => onOpen(tab, extra) : undefined); // tiles without access are plain numbers

  return (
    <div className="admin-section">
      <div className="admin-head">
        <h1>Overview <small className="kn">ಅವಲೋಕನ</small></h1>
        <p className="muted">Live numbers from the marketplace. “This week” = last 7 days.</p>
      </div>

      <div className="kpi-row">
        <StatTile label="Users" kn="ಬಳಕೆದಾರರು" value={s.users.total} delta={s.users.newThisWeek} deltaLabel="this week" onClick={open('users')} />
        <StatTile label="Active listings" kn="ಸಕ್ರಿಯ" value={s.listings.active} delta={s.listings.newThisWeek} deltaLabel="new this week" onClick={open('listings', { status: 'active' })} />
        <StatTile label="Sold / rented" kn="ಮಾರಾಟವಾಗಿದೆ" value={s.listings.sold} onClick={open('listings', { status: 'sold' })} />
        <StatTile label="Hidden by moderation" kn="ಮರೆಮಾಡಲಾಗಿದೆ" value={s.listings.hidden} onClick={open('listings', { visibility: 'hidden' })} />
        <StatTile label="Conversations" kn="ಸಂಭಾಷಣೆಗಳು" value={s.chat.conversations} />
        <StatTile label="Messages" kn="ಸಂದೇಶಗಳು" value={s.chat.messages} delta={s.chat.messagesThisWeek} deltaLabel="this week" />
        <StatTile
          label="Photos & videos"
          kn="ಮಾಧ್ಯಮ ಸಂಗ್ರಹ"
          {...mediaTile(s.storage)}
        />
        {s.storage.dbBytes != null && (
          <StatTile
            label="Database size"
            kn="ಡೇಟಾಬೇಸ್"
            display={mb(s.storage.dbBytes)}
            note={`≈ ${Math.round((s.storage.dbBytes / FREE_TIER_BYTES) * 100)}% of the 512 MB Atlas free tier`}
          />
        )}
      </div>

      {s.users.resetRequests > 0 && can('users.reset') && (
        <button type="button" className="admin-alert" onClick={() => onOpen('users', { reset: 'asked' })}>
          <FaKey /> {s.users.resetRequests} user{s.users.resetRequests === 1 ? ' is' : 's are'} waiting for a password reset code. Call them and give them one →
        </button>
      )}

      {hidden.length > 0 && can('features') && (
        <button type="button" className="admin-alert admin-alert--soft" onClick={() => onOpen('features')}>
          <FaToggleOn /> Hidden from users: {hidden.map((f) => f.en).join(', ')}. Change in Features →
        </button>
      )}

      <p className="admin-sub muted">
        {s.users.admins} admin{s.users.admins === 1 ? '' : 's'} · {s.users.agents || 0} agent{s.users.agents === 1 ? '' : 's'} · {s.users.blocked} blocked user{s.users.blocked === 1 ? '' : 's'} · {s.listings.inactive} listings hidden by owners · {s.listings.total} listings in total
      </p>

      <div className="admin-grid">
        <RankedBars
          title="Top districts by active listings"
          kn="ಜಿಲ್ಲೆಗಳು"
          rows={s.byDistrict}
          total={activeTotal}
          labelFor={(k) => ({ en: k, kn: getDistrict(k)?.kn })}
        />
        <div>
          <RankedBars
            title="Active listings by category"
            kn="ವರ್ಗಗಳು"
            rows={s.byCategory}
            total={activeTotal}
            labelFor={(k) => ({ en: CATEGORY_MAP[k]?.en || k, kn: CATEGORY_MAP[k]?.kn })}
          />
          <RankedBars
            title="Active listings by type"
            kn="ಉದ್ದೇಶ"
            rows={[...s.byListingType].sort((a, b) => b.count - a.count)}
            total={activeTotal}
            labelFor={(k) => ({ en: LISTING_MAP[k]?.en || k, kn: LISTING_MAP[k]?.kn })}
          />
        </div>
      </div>
      {on('quotes') && <div className="card admin-card"><QuoteBanner variant="card" /></div>}
    </div>
  );
}

/* ------------------------------------------------------------------ listings */

function useAdminList(endpoint, params) {
  const [data, setData] = useState({ items: [], total: 0, pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(params);
  const reload = useCallback(() => {
    setLoading(true);
    return api
      .get(endpoint, { params: JSON.parse(key) })
      .then((r) => setData(r.data))
      .catch((err) => toast.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [endpoint, key]);
  useEffect(() => { reload(); }, [reload]);
  return { data, setData, loading, reload };
}

function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Listings() {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const { districts } = useLocations();
  const [qInput, setQInput] = useState(params.get('q') || '');
  const q = useDebounced(qInput);
  const status = params.get('status') || '';
  const visibility = params.get('visibility') || '';
  const district = params.get('district') || '';
  const page = Number(params.get('page')) || 1;

  const setFilter = (patch) => {
    const next = Object.fromEntries([...params.entries()]);
    Object.assign(next, patch);
    if (!('page' in patch)) delete next.page;
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams({ ...next, tab: 'listings' });
  };

  useEffect(() => {
    if ((params.get('q') || '') !== q) setFilter({ q });
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, setData, loading } = useAdminList('/admin/properties', { q, status, visibility, district, page, limit: 20 });

  const replace = (p) => setData((d) => ({ ...d, items: d.items.map((x) => (x._id === p._id ? p : x)) }));

  const hide = async (p) => {
    const note = window.prompt('Reason for hiding this ad (shown to the owner):', p.adminNote || 'Violates posting rules');
    if (note === null) return;
    try {
      const { data: r } = await api.patch(`/admin/properties/${p._id}`, { adminHidden: true, adminNote: note });
      replace(r.property);
      toast.success('Ad hidden from the public');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };
  const unhide = async (p) => {
    try {
      const { data: r } = await api.patch(`/admin/properties/${p._id}`, { adminHidden: false });
      replace(r.property);
      toast.success('Ad is visible again');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };
  const remove = async (p) => {
    if (!window.confirm(`Permanently delete “${p.title}” and its photos/video?`)) return;
    try {
      await api.delete(`/admin/properties/${p._id}`);
      setData((d) => ({ ...d, items: d.items.filter((x) => x._id !== p._id), total: d.total - 1 }));
      toast.success('Ad deleted');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="admin-section">
      <div className="admin-head">
        <h1>Listings <small className="kn">ಜಾಹೀರಾತುಗಳು</small></h1>
        <p className="muted">{data.total.toLocaleString('en-IN')} listings match. Hidden ads disappear from search and their pages return “not available”; owners see your note.</p>
      </div>
      <div className="admin-filters">
        <div className="admin-search">
          <FaSearch aria-hidden="true" />
          <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search title, locality, taluk, pincode, owner name / email" aria-label="Search listings" />
        </div>
        <select className="input input-sm" value={status} onChange={(e) => setFilter({ status: e.target.value })} aria-label="Status">
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="inactive">Hidden by owner</option>
        </select>
        <select className="input input-sm" value={visibility} onChange={(e) => setFilter({ visibility: e.target.value })} aria-label="Moderation">
          <option value="">Any moderation</option>
          <option value="hidden">Hidden by admin / blocked owner</option>
          <option value="visible">Not hidden</option>
        </select>
        <select className="input input-sm" value={district} onChange={(e) => setFilter({ district: e.target.value })} aria-label="District">
          <option value="">All districts</option>
          {districts.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
        </select>
      </div>

      {loading ? <Loader /> : data.items.length === 0 ? (
        <EmptyState icon="🗂️" title="No listings found" kn="ಯಾವುದೇ ಜಾಹೀರಾತು ಸಿಗಲಿಲ್ಲ" />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Listing</th><th>Owner</th><th>Location</th><th className="num">Price</th><th>Status</th><th>Posted</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {data.items.map((p) => {
                const isHidden = p.adminHidden || p.ownerBlocked;
                return (
                  <tr key={p._id} className={isHidden ? 'row-muted' : ''}>
                    <td>
                      <div className="cell-listing">
                        <span className="cell-thumb">{p.images?.[0]?.url ? <img src={mediaUrl(p.images[0].url)} alt="" /> : <PlaceholderArt category={p.category} />}</span>
                        <span>
                          <a href={`/property/${p._id}`} target="_blank" rel="noreferrer" className="cell-title">{p.title}</a>
                          <small className="muted">{CATEGORY_MAP[p.category]?.en} · <ListingBadge type={p.listingType} /></small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="cell-stack">
                        <b>{p.owner?.name || '—'}</b>
                        <small className="muted">{p.owner?.phone ? `+91 ${p.owner.phone}` : p.owner?.email}</small>
                        {p.owner?.blocked && <span className="badge badge-danger">Owner blocked</span>}
                      </span>
                    </td>
                    <td><span className="cell-stack"><span>{p.location?.taluk}</span><small className="muted">{p.location?.district}</small></span></td>
                    <td className="num">{formatPrice(p.price)}<small className="muted">{priceSuffix(p.listingType)}</small></td>
                    <td>
                      <span className="cell-stack">
                        <span className={`badge badge-status-${p.status}`}>{{ active: 'Active', sold: 'Sold', inactive: 'Hidden by owner' }[p.status]}</span>
                        {p.adminHidden && <span className="badge badge-danger" title={p.adminNote}>Hidden by admin</span>}
                      </span>
                    </td>
                    <td><small className="muted">{timeAgo(p.createdAt)}</small></td>
                    <td>
                      <div className="row-actions">
                        {can('listings.hide') && (p.adminHidden ? (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => unhide(p)}><FaEye /> Unhide</button>
                        ) : (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => hide(p)}><FaEyeSlash /> Hide</button>
                        ))}
                        {can('listings.delete') && (
                          <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => remove(p)} aria-label={`Delete ${p.title}`}><FaTrash /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={data.page} pages={data.pages} onChange={(n) => setFilter({ page: String(n) })} />
    </div>
  );
}

/* ------------------------------------------------------------------ users */

function Users({ me, giveResetCode }) {
  const { can, isSuperAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [qInput, setQInput] = useState(params.get('q') || '');
  const q = useDebounced(qInput);
  const role = params.get('role') || '';
  const blocked = params.get('blocked') || '';
  const reset = params.get('reset') || '';
  const page = Number(params.get('page')) || 1;
  const [access, setAccess] = useState(null); // whose admin access the super admin is choosing

  const setFilter = (patch) => {
    const next = Object.fromEntries([...params.entries()]);
    Object.assign(next, patch);
    if (!('page' in patch)) delete next.page;
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams({ ...next, tab: 'users' });
  };

  useEffect(() => {
    if ((params.get('q') || '') !== q) setFilter({ q });
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, setData, loading } = useAdminList('/admin/users', { q, role, blocked, reset, page, limit: 20 });

  const patch = async (u, body, okMsg) => {
    try {
      const { data: r } = await api.patch(`/admin/users/${u._id}`, body);
      update(u._id, r.user);
      toast.success(okMsg);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const block = (u) => {
    const reason = window.prompt(`Block ${u.name}? They will be logged out, cannot sign in, and all their ads will be hidden.\n\nReason (optional):`, '');
    if (reason === null) return;
    patch(u, { blocked: true, blockedReason: reason }, `${u.name} blocked`);
  };
  const update = (id, changes) => setData((d) => ({ ...d, items: d.items.map((x) => (x._id === id ? { ...x, ...changes } : x)) }));
  const resetButton = (u) => (
    <button type="button" className={`btn btn-sm ${u.resetRequestedAt && !u.resetCodeUntil ? 'btn-primary' : 'btn-outline'}`} onClick={() => giveResetCode(u, (expires) => update(u._id, { resetCodeUntil: expires }))}>
      <FaKey /> Reset code
    </button>
  );
  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} (${u.phone ? `+91 ${u.phone}` : u.email}) and ALL of their ${u.listings} ads? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      setData((d) => ({ ...d, items: d.items.filter((x) => x._id !== u._id), total: d.total - 1 }));
      toast.success('Account deleted');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="admin-section">
      <div className="admin-head">
        <h1>Users <small className="kn">ಬಳಕೆದಾರರು</small></h1>
        <p className="muted">{data.total.toLocaleString('en-IN')} {data.total === 1 ? 'account matches' : 'accounts match'}. Blocking logs the user out, stops sign-in and hides all their ads until unblocked.</p>
      </div>
      <div className="admin-filters">
        <div className="admin-search">
          <FaSearch aria-hidden="true" />
          <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search name, mobile or email" aria-label="Search users" />
        </div>
        <select className="input input-sm" value={role} onChange={(e) => setFilter({ role: e.target.value })} aria-label="Role">
          <option value="">Any role</option>
          <option value="user">Users (owners)</option>
          <option value="agent">Agents</option>
          <option value="admin">Admins</option>
        </select>
        <select className="input input-sm" value={blocked} onChange={(e) => setFilter({ blocked: e.target.value })} aria-label="Account status">
          <option value="">Any status</option>
          <option value="false">Active</option>
          <option value="true">Blocked</option>
        </select>
        <button type="button" className={`chip ${reset ? 'on' : ''}`} onClick={() => setFilter({ reset: reset ? '' : 'asked' })} aria-pressed={Boolean(reset)}>
          <FaKey /> Asked for a new password
        </button>
      </div>

      {loading ? <Loader /> : data.items.length === 0 ? (
        <EmptyState icon="👥" title="No users found" kn="ಯಾರೂ ಸಿಗಲಿಲ್ಲ" />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>User</th><th>Mobile / email</th><th>Joined</th><th className="num">Ads (active / all)</th><th>Role / status</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {data.items.map((u) => {
                const self = u._id === me._id;
                return (
                  <tr key={u._id} className={u.blocked ? 'row-muted' : ''}>
                    <td>
                      <div className="cell-listing">
                        <Avatar user={u} size={36} />
                        <span className="cell-stack">
                          <b>{u.name}{self && <em className="you"> (you)</em>}</b>
                          <small className="muted">{u.district || '—'}</small>
                        </span>
                      </div>
                    </td>
                    <td><span className="cell-stack"><span>{u.phone ? `+91 ${u.phone}` : 'No mobile'}</span><small className="muted">{u.email || (self ? <>No email · <Link to="/profile#email" className="link-btn">Add</Link></> : 'No email')}</small></span></td>
                    <td><small className="muted">{new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></td>
                    <td className="num">{u.activeListings}<small className="muted"> / {u.listings}</small></td>
                    <td>
                      <span className="cell-stack">
                        {u.superAdmin ? (
                          <span className="badge badge-super"><FaCrown /> Super admin</span>
                        ) : (
                          <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-soft'}`}>{u.role === 'admin' ? 'Admin' : u.accountType === 'agent' ? 'Agent' : 'User'}</span>
                        )}
                        {u.blocked && <span className="badge badge-danger" title={u.blockedReason}>Blocked</span>}
                        {u.resetCodeUntil ? (
                          <span className="badge badge-soft" title={`Unused code, works until ${new Date(u.resetCodeUntil).toLocaleString('en-IN')}`}>Reset code given</span>
                        ) : u.resetRequestedAt && (
                          <span className="badge badge-warn" title={`Asked ${new Date(u.resetRequestedAt).toLocaleString('en-IN')}`}>Needs reset code</span>
                        )}
                      </span>
                    </td>
                    <td>
                      {self ? (
                        u.resetRequestedAt ? (
                          <span className="self-note">You asked for a reset code. You're signed in, so <Link to="/profile">change your password in your profile</Link> instead.</span>
                        ) : <small className="muted">—</small>
                      ) : (
                        <div className="row-actions row-actions-wrap">
                          {u.role === 'admin' ? (
                            isSuperAdmin && !u.superAdmin ? (
                              <>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setAccess(u)}><FaSlidersH /> Access</button>
                                {resetButton(u)}
                                <button type="button" className="btn btn-outline btn-sm danger" onClick={() => window.confirm(`Remove admin access from ${u.name}?`) && patch(u, { role: 'user' }, 'Admin access removed')}>
                                  <FaUserShield /> Remove admin
                                </button>
                              </>
                            ) : <small className="muted">—</small>
                          ) : (
                            <>
                              {isSuperAdmin && (
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setAccess(u)} disabled={u.blocked}>
                                  <FaUserShield /> Make admin
                                </button>
                              )}
                              {can('users.reset') && !u.blocked && resetButton(u)}
                              {can('users.block') && (u.blocked ? (
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => patch(u, { blocked: false }, `${u.name} unblocked`)}><FaUserCheck /> Unblock</button>
                              ) : (
                                <button type="button" className="btn btn-outline btn-sm danger" onClick={() => block(u)}><FaUserSlash /> Block</button>
                              ))}
                              {can('users.delete') && (
                                <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => remove(u)} aria-label={`Delete ${u.name}`}><FaTrash /></button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={data.page} pages={data.pages} onChange={(n) => setFilter({ page: String(n) })} />

      {access && <AccessModal user={access} onClose={() => setAccess(null)} onSaved={(saved) => { update(saved._id, saved); setAccess(null); }} />}
    </div>
  );
}

/* ------------------------------------------------------------------ features */

/** On / off switches for parts of the site (saved on the server; the API also refuses the actions of a switched-off feature). */
function Features() {
  const { can } = useAuth();
  return can('features') ? <FeatureSwitches showLogo={can('logo')} /> : (
    <div>
      <div className="admin-head"><h1>Logo <small className="kn">ಲೋಗೋ</small></h1></div>
      <LogoPicker />
    </div>
  );
}

function FeatureSwitches({ showLogo }) {
  const { apply } = useFeatures();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState('');

  useEffect(() => {
    api.get('/admin/features').then((r) => setData(r.data)).catch((err) => toast.error(errMsg(err)));
  }, []);

  const flip = async (item) => {
    const next = !data.features[item.key];
    setSaving(item.key);
    setData((d) => ({ ...d, features: { ...d.features, [item.key]: next } }));
    try {
      const { data: r } = await api.patch('/admin/features', { [item.key]: next });
      setData(r);
      apply(r.features); // this browser sees the change straight away
      toast.success(`${item.en}: ${next ? 'shown to users' : 'hidden from users'}`, { id: 'feature-switch' });
    } catch (err) {
      setData((d) => ({ ...d, features: { ...d.features, [item.key]: !next } }));
      toast.error(errMsg(err), { id: 'feature-switch' });
    } finally {
      setSaving('');
    }
  };

  if (!data) return <Loader />;
  const f = data.features;
  const offCount = FEATURE_LIST.filter((x) => !f[x.key]).length;

  return (
    <div>
      <div className="admin-head">
        <h1>Features <small className="kn">ಸೌಲಭ್ಯಗಳು</small></h1>
        <p className="muted">
          Show or hide parts of the site for users. A change applies at once; visitors with the site already open get it when they
          next open or return to the page. {offCount ? `${offCount} hidden right now.` : 'Everything is shown right now.'}
        </p>
        {data.updatedAt && (
          <p className="help">Last changed {timeAgo(data.updatedAt)}{data.updatedBy ? ` by ${data.updatedBy.name}` : ''}.</p>
        )}
      </div>

      {!f.chat && !f.phone && (
        <p className="admin-warn" role="alert">⚠️ Chat and phone numbers are both off, so buyers have no way to contact sellers.</p>
      )}

      {showLogo && <LogoPicker />}

      {FEATURE_GROUPS.map((g) => (
        <section className="card admin-card feature-group" key={g.title}>
          <h2 className="card-title">{g.title} <small className="kn">{g.kn}</small></h2>
          <ul className="feature-list">
            {g.items.map((item) => (
              <li key={item.key} className={f[item.key] ? '' : 'is-off'}>
                <div className="feature-text">
                  <strong>{item.en} <small className="kn">{item.kn}</small></strong>
                  <span>{item.help}</span>
                </div>
                <button
                  type="button" role="switch" aria-checked={f[item.key]} aria-label={item.en}
                  className={`switch ${f[item.key] ? 'on' : ''}`} onClick={() => flip(item)} disabled={saving === item.key}
                >
                  <span className="switch-track"><span className="switch-knob" /></span>
                  <span className="switch-text">{f[item.key] ? 'On' : 'Off'}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEdit, FaEye, FaTrash, FaCheckCircle, FaUndo, FaPlus } from 'react-icons/fa';
import api, { errCode, errMsg, mediaUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useLocations } from '../hooks/useLocations.js';
import PropertyCard, { ListingBadge, PlaceholderArt } from '../components/PropertyCard.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { useCanPost, useFeatures } from '../context/FeaturesContext.jsx';
import { Avatar, EmptyState, FeatureOff, Loader, Modal } from '../components/Common.jsx';
import { AccountTypePicker, PostLimit, adsInUse, hasPostLimit } from '../components/AccountType.jsx';
import { SELLER_TYPES, USER_POST_LIMIT } from '../data/constants.js';
import { formatPrice, priceSuffix, propertySummary, timeAgo } from '../utils/format.js';

/* ---------------- My Ads ---------------- */
export function MyAds() {
  const canPost = useCanPost();
  const { user } = useAuth();
  const { bi } = useLang();
  const [limitOpen, setLimitOpen] = useState(false);
  const [items, setItems] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    api.get('/properties/mine').then((r) => setItems(r.data.items)).catch((e) => { toast.error(errMsg(e)); setItems([]); });
  }, []);

  const setStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/properties/${id}/status`, { status });
      setItems((list) => list.map((p) => (p._id === id ? { ...p, status: data.property.status } : p)));
      toast.success(status === 'sold' ? `${bi('Marked as sold', 'ಅಭಿನಂದನೆಗಳು!')} 🎉` : status === 'active' ? 'Ad is live again' : 'Ad hidden');
    } catch (err) {
      if (errCode(err) === 'POST_LIMIT') setLimitOpen(true);
      else toast.error(errMsg(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm(bi('Delete this ad permanently?', 'ಈ ಜಾಹೀರಾತನ್ನು ಅಳಿಸಬೇಕೆ?'))) return;
    try {
      await api.delete(`/properties/${id}`);
      setItems((list) => list.filter((p) => p._id !== id));
      toast.success('Ad deleted');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (!items) return <Loader full />;
  const shown = tab === 'all' ? items : items.filter((p) => p.status === tab);
  const count = (s) => items.filter((p) => p.status === s).length;
  const used = adsInUse(items);

  return (
    <div className="container section">
      <div className="section-head">
        <h1>My Ads <small className="kn">ನನ್ನ ಜಾಹೀರಾತುಗಳು</small></h1>
        {canPost && <Link to="/post" className="btn btn-primary"><FaPlus /> Post new</Link>}
      </div>
      {hasPostLimit(user) && (
        <div className="limit-note">
          <p>
            <b>{used} of {USER_POST_LIMIT}</b> ads used on your user account.{' '}
            {used >= USER_POST_LIMIT ? 'Mark one as sold or delete it to post another.' : 'Sold and deleted ads don’t count, hidden ads do.'}
          </p>
          <button type="button" className="link-btn" onClick={() => setLimitOpen(true)}>{bi('Need more? Become an agent', 'ಏಜೆಂಟ್ ಆಗಿ')}</button>
        </div>
      )}
      <Modal open={limitOpen} onClose={() => setLimitOpen(false)} title={bi('Agent account', 'ಏಜೆಂಟ್ ಖಾತೆ')}>
        <PostLimit full={used >= USER_POST_LIMIT} onSwitched={() => setLimitOpen(false)} onManage={() => setLimitOpen(false)} />
      </Modal>
      <div className="segmented" style={{ marginBottom: 16 }}>
        <button type="button" className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All ({items.length})</button>
        <button type="button" className={tab === 'active' ? 'on' : ''} onClick={() => setTab('active')}>Active ({count('active')})</button>
        <button type="button" className={tab === 'sold' ? 'on' : ''} onClick={() => setTab('sold')}>Sold ({count('sold')})</button>
        <button type="button" className={tab === 'inactive' ? 'on' : ''} onClick={() => setTab('inactive')}>Hidden ({count('inactive')})</button>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon="📢" title="No ads here yet" kn="ನಿಮ್ಮ ಮೊದಲ ಜಾಹೀರಾತು ಪ್ರಕಟಿಸಿ — ಶುಭವಾಗಲಿ!">
          {canPost && <Link to="/post" className="btn btn-primary">Post property</Link>}
        </EmptyState>
      ) : (
        <div className="ad-rows">
          {shown.map((p) => (
            <div className={`card ad-row status-${p.status}`} key={p._id}>
              <Link to={`/property/${p._id}`} className="ad-thumb">
                {p.images?.[0]?.url ? <img src={mediaUrl(p.images[0].url)} alt="" /> : <PlaceholderArt category={p.category} />}
              </Link>
              <div className="ad-info">
                <div className="ad-badges">
                  <ListingBadge type={p.listingType} />
                  <span className={`badge badge-status-${p.status}`}>
                    {{ active: bi('Active', 'ಸಕ್ರಿಯ'), sold: bi('Sold', 'ಮಾರಾಟವಾಗಿದೆ'), inactive: bi('Hidden', 'ಮರೆಮಾಡಲಾಗಿದೆ') }[p.status]}
                  </span>
                  {p.adminHidden && <span className="badge badge-danger">Hidden by admin</span>}
                </div>
                {p.adminHidden && (
                  <span className="admin-note">⚠️ Not visible to buyers. Reason: {p.adminNote || 'Under review'} — edit the ad or contact support.</span>
                )}
                <Link to={`/property/${p._id}`} className="ad-title">{p.title}</Link>
                <strong className="ad-price">{formatPrice(p.price)}{priceSuffix(p.listingType)}</strong>
                <span className="muted">{propertySummary(p)} · {p.location.taluk}, {p.location.district}</span>
                <span className="muted small"><FaEye /> {p.views} views · Posted {timeAgo(p.createdAt)}</span>
              </div>
              <div className="ad-actions">
                <Link to={`/property/${p._id}/edit`} className="btn btn-outline btn-sm"><FaEdit /> Edit</Link>
                {p.status === 'active' ? (
                  <>
                    <button type="button" className="btn btn-yellow btn-sm" onClick={() => setStatus(p._id, 'sold')}><FaCheckCircle /> Mark sold</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus(p._id, 'inactive')}>Hide</button>
                  </>
                ) : (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(p._id, 'active')}><FaUndo /> Re-activate</button>
                )}
                <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => remove(p._id)}><FaTrash /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Favourites ---------------- */
export function Favorites() {
  const { user } = useAuth();
  const { on } = useFeatures();
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get('/users/favorites').then((r) => setItems(r.data.items)).catch((e) => { toast.error(errMsg(e)); setItems([]); });
  }, []);
  if (!on('favourites')) return <FeatureOff title="Favourites are turned off for now" kn="ಮೆಚ್ಚಿನವು ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ" />;
  if (!items) return <Loader full />;
  const visible = items.filter((p) => user?.favorites?.some((f) => String(f) === String(p._id)));
  return (
    <div className="container section">
      <div className="section-head"><h1>Favourites <small className="kn">ಮೆಚ್ಚಿನ ಆಸ್ತಿಗಳು</small></h1></div>
      {visible.length === 0 ? (
        <EmptyState icon="❤️" title="No saved properties yet" kn="ಇಷ್ಟವಾದ ಆಸ್ತಿಗಳನ್ನು ❤️ ಒತ್ತಿ ಉಳಿಸಿ">
          <Link to="/properties" className="btn btn-primary">Browse properties</Link>
        </EmptyState>
      ) : (
        <div className="grid-cards">{visible.map((p, i) => <PropertyCard key={p._id} property={p} tone={i} />)}</div>
      )}
    </div>
  );
}

/* ---------------- Profile ---------------- */
/**
 * Add, change or remove the account's email. It asks for the password because reset codes go to the email:
 * whoever controls it controls the account. /profile#email opens straight here.
 */
function EmailCard() {
  const { user, updateProfile } = useAuth();
  const { bi, tr } = useLang();
  const { hash, key } = useLocation();
  const card = useRef(null);
  const input = useRef(null);
  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const next = email.trim().toLowerCase();
  const changed = next !== (user.email || '');

  useEffect(() => {
    if (hash !== '#email') return;
    card.current?.scrollIntoView({ block: 'start' });
    input.current?.focus({ preventScroll: true });
  }, [hash, key]);

  const save = async (e) => {
    e.preventDefault();
    if (!next && !window.confirm(tr('Remove your email? You will log in with your mobile number only.', 'ಇಮೇಲ್ ತೆಗೆಯಬೇಕೇ? ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯಿಂದ ಮಾತ್ರ ಲಾಗಿನ್ ಆಗಬಹುದು.'))) return;
    setBusy(true);
    try {
      const u = await updateProfile({ email: next, currentPassword: password });
      setEmail(u.email || '');
      setPassword('');
      toast.success(next ? bi('Email saved', 'ಇಮೇಲ್ ಉಳಿಸಲಾಗಿದೆ') : bi('Email removed', 'ಇಮೇಲ್ ತೆಗೆಯಲಾಗಿದೆ'));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card email-card" id="email" ref={card} onSubmit={save}>
      <h2 className="card-title">{user.email ? 'Email' : 'Add your email'} <small className="kn">{user.email ? 'ಇಮೇಲ್' : 'ಇಮೇಲ್ ಸೇರಿಸಿ'}</small></h2>
      <p className="help">
        Log in with it, and get a code by email if you forget your password.
        <span className="kn"> ಲಾಗಿನ್ ಆಗಲು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಮರೆತರೆ ಕೋಡ್ ಪಡೆಯಲು.</span>
      </p>
      <label className="field">
        <span className="field-label">Email address <small className="kn">ಇಮೇಲ್ ವಿಳಾಸ</small></span>
        <input ref={input} className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" autoComplete="email" maxLength={254} />
      </label>
      {changed && (
        <label className="field">
          <span className="field-label">Your password <b className="req">*</b> <small className="kn">ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್</small></span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          <span className="help">To check it’s you.</span>
        </label>
      )}
      <button type="submit" className="btn btn-primary" disabled={busy || !changed}>
        {!user.email ? bi('Add email', 'ಸೇರಿಸಿ') : next ? bi('Update email', 'ಬದಲಿಸಿ') : bi('Remove email', 'ತೆಗೆಯಿರಿ')}
      </button>
    </form>
  );
}

export function Profile() {
  const { on } = useFeatures();
  const { user, updateProfile } = useAuth();
  const { bi, tr } = useLang();
  const { districts } = useLocations();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', district: user.district || '', accountType: user.accountType || 'user' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('A valid 10-digit mobile number is required');
      return;
    }
    setBusy(true);
    try {
      await updateProfile(form);
      toast.success(bi('Profile saved', 'ಉಳಿಸಲಾಗಿದೆ'));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile(pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container section profile">
      <div className="card profile-head">
        <Avatar user={user} size={72} />
        <div>
          <h1>{tr('Hello', 'ನಮಸ್ಕಾರ')}, {user.name}!</h1>
          <p className="muted">{[user.phone && `+91 ${user.phone}`, user.email].filter(Boolean).join(' · ')} · Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
          <Link to={`/user/${user._id}`} className="link-btn">View my public profile →</Link>
        </div>
      </div>

      <div className="profile-grid">
        <form className="card" onSubmit={save}>
          <h2 className="card-title">Personal details <small className="kn">ವೈಯಕ್ತಿಕ ವಿವರ</small></h2>
          <label className="field">
            <span className="field-label">Name <small className="kn">ಹೆಸರು</small></span>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          </label>
          <label className="field">
            <span className="field-label">Mobile <b className="req">*</b> <small className="kn">ಮೊಬೈಲ್ (ಕಡ್ಡಾಯ)</small></span>
            <div className="input-row">
              <span className="input-prefix">+91</span>
              <input className="input" value={form.phone} inputMode="tel" maxLength={10} required onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} />
            </div>
            <span className="help">Used to log in. Shown only to logged-in buyers on your ads.</span>
          </label>
          <label className="field">
            <span className="field-label">Home district <small className="kn">ಜಿಲ್ಲೆ</small></span>
            <select className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
              <option value="">Select</option>
              {districts.map((d) => <option key={d.name} value={d.name}>{bi(d.name, d.kn)}</option>)}
            </select>
          </label>
          {user.role !== 'admin' && (on('agents') || user.accountType === 'agent') && (
            <div className="field">
              <span className="field-label">Account type <small className="kn">ಖಾತೆಯ ಪ್ರಕಾರ</small></span>
              <AccountTypePicker legend={false} value={form.accountType} onChange={(accountType) => setForm({ ...form, accountType })} />
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={busy}>{bi('Save', 'ಉಳಿಸಿ')}</button>
        </form>

        <div className="profile-side">
          <EmailCard />
          <form className="card" onSubmit={savePassword}>
            <h2 className="card-title">Change password <small className="kn">ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ</small></h2>
            <p className="help">One password works for both your mobile number and email login.</p>
            <label className="field">
              <span className="field-label">Current password</span>
              <input className="input" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required autoComplete="current-password" />
            </label>
            <label className="field">
              <span className="field-label">New password</span>
              <input className="input" type="password" minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required autoComplete="new-password" />
            </label>
            <button type="submit" className="btn btn-outline" disabled={busy}>Update password</button>
            {on('quotes') && <div style={{ marginTop: 20 }}><QuoteBanner variant="card" /></div>}
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Public seller profile ---------------- */
export function SellerProfile() {
  const { bi } = useLang();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get(`/users/${id}/profile`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);
  if (error) return <div className="container section"><EmptyState icon="🙁" title={error} /></div>;
  if (!data) return <Loader full />;
  return (
    <div className="container section">
      <div className="card profile-head">
        <Avatar user={data.user} size={72} />
        <div>
          <h1>{data.user.name}</h1>
          {SELLER_TYPES[data.user.type] && <span className="badge badge-soft">{bi(SELLER_TYPES[data.user.type].en, SELLER_TYPES[data.user.type].kn)}</span>}
          <p className="muted">
            Member since {new Date(data.user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            {data.user.district ? ` · ${data.user.district}` : ''} · {data.items.length} active ads
          </p>
        </div>
      </div>
      {data.items.length === 0 ? (
        <EmptyState title="No active ads" kn="ಸಕ್ರಿಯ ಜಾಹೀರಾತುಗಳಿಲ್ಲ" />
      ) : (
        <div className="grid-cards">{data.items.map((p, i) => <PropertyCard key={p._id} property={p} tone={i} />)}</div>
      )}
    </div>
  );
}

/* ---------------- 404 ---------------- */
export function NotFound() {
  const { bi } = useLang();
  return (
    <div className="container section">
      <EmptyState icon="🧭" title="Page not found" kn="ಕ್ಷಮಿಸಿ, ಈ ಪುಟ ಸಿಗಲಿಲ್ಲ">
        <Link to="/" className="btn btn-primary">{bi('Go home', 'ಮುಖಪುಟ')}</Link>
      </EmptyState>
    </div>
  );
}

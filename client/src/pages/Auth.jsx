import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaUser, FaPhoneAlt, FaEye, FaEyeSlash, FaIdCard } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errMsg } from '../api/client.js';
import { bi, useLang } from '../context/LangContext.jsx';
import { LogoMark } from '../components/SiteLogo.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { FeatureOff } from '../components/Common.jsx';
import { AccountTypePicker } from '../components/AccountType.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';

const safeRedirect = (r) => (r && r.startsWith('/') && !r.startsWith('//') ? r : '/');
const PHONE_RX = /^[6-9]\d{9}$/;
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function useAfterAuth() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const redirect = safeRedirect(params.get('redirect'));
  useEffect(() => {
    if (user) navigate(redirect, { replace: true });
  }, [user, redirect, navigate]);
  return redirect;
}

function AuthLayout({ title, kn, subtitle, children }) {
  useLang();
  const { logo } = useFeatures();
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-art">
          <LogoMark logo={logo} width={84} waving />
          <h2 className="kn kn-keep">ನಮ್ಮ ಆಸ್ತಿ</h2>
          <p>Karnataka’s own property marketplace</p>
          <QuoteBanner variant="auth" />
        </div>
        <div className="auth-form">
          <h1>{title} <small className="kn">{kn}</small></h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function PasswordInput({ value, onChange, placeholder, autoComplete }) {
  useLang();
  if (placeholder === undefined) placeholder = bi('Password', 'ಪಾಸ್‌ವರ್ಡ್');
  const [show, setShow] = useState(false);
  return (
    <div className="input-icon">
      <FaLock aria-hidden="true" />
      <input
        className="input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-label="Password"
        required
        minLength={6}
      />
      <button type="button" className="input-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <FaEyeSlash /> : <FaEye />}
      </button>
    </div>
  );
}

export function Login() {
  const { on } = useFeatures();
  const { login } = useAuth();
  const { tr } = useLang();
  const redirect = useAfterAuth();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.identifier.trim(), form.password);
      toast.success(`${tr('Welcome back', 'ಮರಳಿ ಸ್ವಾಗತ')}, ${u.name.split(' ')[0]}! 🙏`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" kn="ಮರಳಿ ಸ್ವಾಗತ!" subtitle="Login with your mobile number or email — same password for both.">
      <form onSubmit={submit} className="auth-fields">
        <div className="input-icon">
          <FaIdCard aria-hidden="true" />
          <input
            className="input"
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            placeholder={bi('Mobile number or email', 'ಮೊಬೈಲ್ / ಇಮೇಲ್')}
            aria-label="Mobile number or email"
            autoComplete="username"
            required
          />
        </div>
        <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        <Link className="auth-forgot" to={`/forgot-password?${new URLSearchParams({ ...(form.identifier.trim() ? { id: form.identifier.trim() } : {}), redirect })}`}>
          {bi('Forgot password?', 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?')}
        </Link>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? 'Logging in…' : bi('Login', 'ಲಾಗಿನ್')}
        </button>
      </form>
      <p className="help center">e.g. <b>98765 43210</b> or <b>you@gmail.com</b></p>
      <p className="auth-switch">
        {on('registration') && <>New to Namma Aasthi? <Link to={`/register?redirect=${encodeURIComponent(redirect)}`}>{bi('Create an account', 'ನೋಂದಾಯಿಸಿ')}</Link></>}
      </p>
    </AuthLayout>
  );
}

/**
 * Forgot password. Step 1: the mobile number or email. Accounts with an email get a 6-digit code by email;
 * the others are listed for the admin, who calls the registered mobile and gives them a code.
 * Step 2: the code + a new password, which also logs the user in.
 */
export function ForgotPassword() {
  const { resetPassword } = useAuth();
  const { tr } = useLang();
  const [params] = useSearchParams();
  const redirect = useAfterAuth();
  const [identifier, setIdentifier] = useState(params.get('id') || '');
  const [sent, setSent] = useState(null); // the server's answer, or { via: 'code' } for "I already have a code"
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds before another email can be asked for

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const ask = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) {
      toast.error('Enter your mobile number or email');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier: identifier.trim() });
      setSent(data);
      if (data.via === 'email') {
        setWait(60);
        toast.success(bi('Code sent to your email', 'ಇಮೇಲ್‌ಗೆ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ'));
      }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toast.error('Enter your mobile number or email');
      return;
    }
    if (code.length !== 6) {
      toast.error('Enter the 6-digit code');
      return;
    }
    setBusy(true);
    try {
      const u = await resetPassword({ identifier: identifier.trim(), code, password });
      toast.success(`${tr('Password changed', 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಗಿದೆ')}. Welcome back, ${u.name.split(' ')[0]}! 🙏`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const loginLink = `/login?redirect=${encodeURIComponent(redirect)}`;

  if (!sent) {
    return (
      <AuthLayout title="Forgot password?" kn="ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?" subtitle="Enter the mobile number or email you registered with. We'll help you set a new password.">
        <form onSubmit={ask} className="auth-fields">
          <div className="input-icon">
            <FaIdCard aria-hidden="true" />
            <input
              className="input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={bi('Mobile number or email', 'ಮೊಬೈಲ್ / ಇಮೇಲ್')}
              aria-label="Mobile number or email"
              autoComplete="username"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
            {busy ? 'Please wait…' : bi('Get a reset code', 'ಕೋಡ್ ಪಡೆಯಿರಿ')}
          </button>
        </form>
        <p className="help center">
          <button type="button" className="link-btn" onClick={() => setSent({ via: 'code' })}>
            {bi('I already have a code', 'ನನ್ನ ಬಳಿ ಕೋಡ್ ಇದೆ')}
          </button>
        </p>
        <p className="auth-switch">Remembered it? <Link to={loginLink}>{bi('Login', 'ಲಾಗಿನ್')}</Link></p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" kn="ಹೊಸ ಪಾಸ್‌ವರ್ಡ್" subtitle="Enter the 6-digit code and choose a new password.">
      {sent.via === 'email' && (
        <p className="auth-note">
          We emailed a 6-digit code to <b>{sent.to}</b>. It works for {sent.minutes || 15} minutes. Not there? Check the spam folder.
          <small className="kn">ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ 6 ಅಂಕಿಯ ಕೋಡ್ ಕಳುಹಿಸಿದ್ದೇವೆ.</small>
        </p>
      )}
      {sent.via === 'admin' && (
        <div className="auth-note">
          <p>
            {sent.hasEmail ? "We can't send email right now" : "Your account has no email, so we can't send you a code"}.
            We've asked the Namma Aasthi team to help: they'll call you on <b>+91 {sent.phone}</b> and give you a code.
          </p>
          <small className="kn">ನಮ್ಮ ತಂಡ ನಿಮ್ಮ ನೋಂದಾಯಿತ ಮೊಬೈಲ್‌ಗೆ ಕರೆ ಮಾಡಿ ಕೋಡ್ ನೀಡುತ್ತದೆ.</small>
          <p>Got the code? Enter it below, now or later on this page.</p>
        </div>
      )}
      <form onSubmit={save} className="auth-fields">
        {sent.via === 'code' ? (
          <div className="input-icon">
            <FaIdCard aria-hidden="true" />
            <input
              className="input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={bi('Mobile number or email', 'ಮೊಬೈಲ್ / ಇಮೇಲ್')}
              aria-label="Mobile number or email"
              autoComplete="username"
              required
            />
          </div>
        ) : (
          <p className="auth-who">
            {bi('Account', 'ಖಾತೆ')}: <b>{identifier.trim()}</b>{' '}
            <button type="button" className="link-btn" onClick={() => { setSent(null); setCode(''); }}>{bi('Change', 'ಬದಲಿಸಿ')}</button>
          </p>
        )}
        <label className="auth-label">
          <span>6-digit code <small className="kn">6 ಅಂಕಿಯ ಕೋಡ್</small></span>
          <input
            className="input code-input"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            aria-label="6-digit code"
            required
          />
        </label>
        <label className="auth-label">
          <span>New password <small className="kn">ಹೊಸ ಪಾಸ್‌ವರ್ಡ್</small></span>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? 'Please wait…' : bi('Save new password', 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಿ')}
        </button>
      </form>
      {sent.via === 'email' && (
        <p className="help center">
          Didn't get it?{' '}
          <button type="button" className="link-btn" onClick={ask} disabled={busy || wait > 0}>
            {wait > 0 ? `Send again in ${wait} s` : bi('Send again', 'ಮತ್ತೆ ಕಳುಹಿಸಿ')}
          </button>
        </p>
      )}
      {sent.via === 'admin' && !sent.hasEmail && (
        <p className="help center">Tip: add an email to your profile, and next time the code comes by email.</p>
      )}
      <p className="auth-switch">Remembered it? <Link to={loginLink}>{bi('Login', 'ಲಾಗಿನ್')}</Link></p>
    </AuthLayout>
  );
}

export function Register() {
  const { register } = useAuth();
  const { tr } = useLang();
  const { on } = useFeatures();
  const redirect = useAfterAuth();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', accountType: 'user' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!PHONE_RX.test(form.phone)) {
      toast.error('Enter a valid 10-digit mobile number (starts with 6-9)');
      return;
    }
    if (form.email.trim() && !EMAIL_RX.test(form.email.trim())) {
      toast.error('Enter a valid email, or leave it empty');
      return;
    }
    setBusy(true);
    try {
      const u = await register({ ...form, email: form.email.trim() || undefined });
      toast.success(`${tr('Welcome', 'ಸುಸ್ವಾಗತ')}, ${u.name.split(' ')[0]}! Account created 🎉`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (!on('registration')) {
    return (
      <FeatureOff title="New sign-ups are paused for now" kn="ಹೊಸ ನೋಂದಣಿ ಸದ್ಯಕ್ಕೆ ನಿಲ್ಲಿಸಲಾಗಿದೆ">
        <Link to="/login" className="btn btn-primary">{bi('Login', 'ಲಾಗಿನ್')}</Link>
      </FeatureOff>
    );
  }

  return (
    <AuthLayout title="Create your account" kn="ಖಾತೆ ತೆರೆಯಿರಿ" subtitle="It’s free. You can later login with your mobile number or your email using the same password.">
      <form onSubmit={submit} className="auth-fields">
        {on('agents') && <AccountTypePicker value={form.accountType} onChange={(accountType) => setForm((f) => ({ ...f, accountType }))} />}
        <div className="input-icon">
          <FaUser aria-hidden="true" />
          <input className="input" value={form.name} onChange={set('name')} placeholder={bi('Full name', 'ಹೆಸರು')} aria-label="Full name" autoComplete="name" required minLength={2} />
        </div>
        <label className="auth-label">
          <span>Mobile number <b className="req">*</b> <small className="kn">ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (ಕಡ್ಡಾಯ)</small></span>
          <div className="input-row">
            <span className="input-prefix">+91</span>
            <div className="input-icon" style={{ flex: 1 }}>
              <FaPhoneAlt aria-hidden="true" />
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                placeholder="98XXXXXXXX"
                inputMode="tel"
                autoComplete="tel-national"
                aria-label="Mobile number"
                required
              />
            </div>
          </div>
        </label>
        <label className="auth-label">
          <span>Email <small className="muted">(optional)</small> <small className="kn">ಇಮೇಲ್ (ಐಚ್ಛಿಕ)</small></span>
          <div className="input-icon">
            <FaEnvelope aria-hidden="true" />
            <input className="input" type="email" value={form.email} onChange={set('email')} placeholder="you@gmail.com" autoComplete="email" aria-label="Email (optional)" />
          </div>
        </label>
        <label className="auth-label">
          <span>Password <b className="req">*</b> <small className="kn">ಪಾಸ್‌ವರ್ಡ್</small></span>
          <PasswordInput value={form.password} onChange={set('password')} placeholder="At least 6 characters" autoComplete="new-password" />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? 'Creating account…' : bi('Create account', 'ನೋಂದಾಯಿಸಿ')}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`}>{bi('Login', 'ಲಾಗಿನ್')}</Link>
      </p>
    </AuthLayout>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaUser, FaPhoneAlt, FaEye, FaEyeSlash, FaIdCard } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';
import { bi, useLang } from '../context/LangContext.jsx';
import KarnatakaFlag from '../components/KarnatakaFlag.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { AccountTypePicker } from '../components/AccountType.jsx';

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
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-art">
          <KarnatakaFlag width={84} waving />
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
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? 'Logging in…' : bi('Login', 'ಲಾಗಿನ್')}
        </button>
      </form>
      <p className="help center">e.g. <b>98765 43210</b> or <b>you@gmail.com</b></p>
      <p className="auth-switch">
        New to Namma Aasthi? <Link to={`/register?redirect=${encodeURIComponent(redirect)}`}>{bi('Create an account', 'ನೋಂದಾಯಿಸಿ')}</Link>
      </p>
    </AuthLayout>
  );
}

export function Register() {
  const { register } = useAuth();
  const { tr } = useLang();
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

  return (
    <AuthLayout title="Create your account" kn="ಖಾತೆ ತೆರೆಯಿರಿ" subtitle="It’s free. You can later login with your mobile number or your email using the same password.">
      <form onSubmit={submit} className="auth-fields">
        <AccountTypePicker value={form.accountType} onChange={(accountType) => setForm((f) => ({ ...f, accountType }))} />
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

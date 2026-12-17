import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';
import { useLang } from '../context/LangContext.jsx';

/**
 * Mobile number is mandatory. New sign-ups always have one; this catches any older account
 * (or an admin created with only an email) and asks for the number before continuing.
 */
export default function PhoneRequiredModal() {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const { bi } = useLang();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  if (!user || user.phone || isAdmin) return null;

  const save = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit mobile number');
      return;
    }
    setBusy(true);
    try {
      await updateProfile({ phone });
      toast.success(bi('Mobile number saved', 'ಧನ್ಯವಾದಗಳು'));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={save} role="dialog" aria-modal="true" aria-label="Add your mobile number">
        <div className="modal-head"><h3>Add your mobile number <small className="kn">ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಸೇರಿಸಿ</small></h3></div>
        <div className="modal-body">
          <p className="muted">A mobile number is required on Namma Aasthi. You can also use it to log in with your password.</p>
          <div className="input-row">
            <span className="input-prefix">+91</span>
            <input className="input" value={phone} inputMode="tel" maxLength={10} autoFocus placeholder="98XXXXXXXX"
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} aria-label="Mobile number" />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={logout}>Logout</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>{bi('Save', 'ಉಳಿಸಿ')}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

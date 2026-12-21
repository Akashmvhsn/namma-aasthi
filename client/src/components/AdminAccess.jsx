import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaCrown, FaKey, FaSlidersH, FaUserPlus, FaUserSlash } from 'react-icons/fa';
import api, { errMsg } from '../api/client.js';
import { ACCESS_GROUPS, ACCESS_LIST, ALL_ACCESS, NEW_ADMIN_ACCESS, toggleAccess } from '../data/adminAccess.js';
import { Avatar, EmptyState, Loader, Modal } from './Common.jsx';

const contact = (u) => (u.phone ? `+91 ${u.phone}` : u.email);

/**
 * Super admin: choose what `user` may do. For a user who isn't an admin yet, saving makes them one.
 * onSaved gets the account as the server saved it.
 */
export function AccessModal({ user, onClose, onSaved }) {
  const adding = user.role !== 'admin';
  const [access, setAccess] = useState(() => (adding ? NEW_ADMIN_ACCESS : ALL_ACCESS.filter((k) => user.permissions?.includes(k))));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/users/${user._id}`, { ...(adding && { role: 'admin' }), permissions: access });
      toast.success(adding ? `${user.name} is now an admin` : `Access saved for ${user.name}`);
      onSaved(data.user);
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={adding ? `Make ${user.name} an admin` : `Access for ${user.name}`}>
      <p className="access-intro">
        {adding && <>They sign in to the admin panel with their own mobile number or email and password. </>}
        Choose what <b>{user.name}</b> ({contact(user)}) can do. Only you can add or remove admins.
      </p>
      <div className="access-all">
        <span>{access.length} of {ALL_ACCESS.length} on</span>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setAccess(ALL_ACCESS)}>All on</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setAccess([])}>All off</button>
      </div>
      {ACCESS_GROUPS.map((g) => (
        <section className="access-group" key={g.title}>
          <h4>{g.title} <small className="kn">{g.kn}</small></h4>
          <ul className="feature-list">
            {g.items.map((a) => {
              const isOn = access.includes(a.key);
              return (
                <li key={a.key} className={isOn ? '' : 'is-off'}>
                  <div className="feature-text">
                    <strong>{a.en} <small className="kn">{a.kn}</small></strong>
                    <span>{a.help}</span>
                  </div>
                  <button type="button" role="switch" aria-checked={isOn} aria-label={a.en} className={`switch ${isOn ? 'on' : ''}`} onClick={() => setAccess((l) => toggleAccess(l, a.key))}>
                    <span className="switch-track"><span className="switch-knob" /></span>
                    <span className="switch-text">{isOn ? 'On' : 'Off'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="modal-actions access-actions">
        {!access.length && <span className="help">Turn on at least one. To take everything away, use “Remove admin”.</span>}
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={busy || !access.length}>{busy ? 'Saving…' : adding ? 'Make admin' : 'Save access'}</button>
      </div>
    </Modal>
  );
}

/** Super admin → Admins: everyone with admin access and what each of them can do. */
export default function Admins({ me, onAdd, onResetCode }) {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    api
      .get('/admin/users', { params: { role: 'admin', limit: 100 } })
      .then((r) => setItems(r.data.items))
      .catch((err) => { toast.error(errMsg(err)); setItems([]); });
  }, []);
  useEffect(load, [load]);

  const removeAdmin = async (u) => {
    if (!window.confirm(`Remove admin access from ${u.name}? Their account and ads stay; they become a normal user.`)) return;
    try {
      await api.patch(`/admin/users/${u._id}`, { role: 'user' });
      setItems((list) => list.filter((x) => x._id !== u._id));
      toast.success(`${u.name} is no longer an admin`);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (!items) return <Loader />;
  const others = items.filter((u) => u._id !== me._id);

  return (
    <div className="admin-section">
      <div className="admin-head admins-head">
        <div>
          <h1>Admins <small className="kn">ನಿರ್ವಾಹಕರು</small></h1>
          <p className="muted">Choose what each admin can see and do. A change applies at once, even if they are signed in. Only you see this page.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAdd}><FaUserPlus /> Add an admin</button>
      </div>

      <article className="card admin-card admin-person admin-person--super">
        <Avatar user={me} size={46} />
        <div className="admin-person-main">
          <b>{me.name} <em className="you">(you)</em></b>
          <small className="muted">{[me.phone && `+91 ${me.phone}`, me.email].filter(Boolean).join(' · ')}{!me.email && <> · <Link to="/profile#email">Add email</Link></>}</small>
          <span className="admin-super-tag"><span className="badge badge-super"><FaCrown /> Super admin</span><small className="kn">ಮುಖ್ಯ ನಿರ್ವಾಹಕ</small></span>
          <p>Full access to everything, always. No other admin can change, block or remove you.</p>
        </div>
      </article>

      {others.length === 0 ? (
        <EmptyState icon="🛡️" title="No other admins" kn="ಬೇರೆ ನಿರ್ವಾಹಕರಿಲ್ಲ">
          <p className="muted">Press “Add an admin”, find the person in Users and choose “Make admin”.</p>
        </EmptyState>
      ) : others.map((u) => {
        const has = ACCESS_LIST.filter((a) => u.permissions?.includes(a.key));
        return (
          <article className="card admin-card admin-person" key={u._id}>
            <Avatar user={u} size={46} />
            <div className="admin-person-main">
              <b>{u.name}</b>
              <small className="muted">{[u.phone && `+91 ${u.phone}`, u.email || 'No email'].filter(Boolean).join(' · ')}</small>
              {u.superAdmin ? (
                <span className="badge badge-super"><FaCrown /> Super admin</span>
              ) : (
                <>
                  <span className="access-count">{has.length === ACCESS_LIST.length ? 'Can do everything except manage admins' : `Can do ${has.length} of ${ACCESS_LIST.length}:`}</span>
                  {has.length < ACCESS_LIST.length && <ul className="access-chips">{has.map((a) => <li key={a.key}>{a.en}</li>)}</ul>}
                </>
              )}
            </div>
            {!u.superAdmin && (
              <div className="admin-person-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(u)}><FaSlidersH /> Change access</button>
                <button type="button" className={`btn btn-sm ${u.resetRequestedAt && !u.resetCodeUntil ? 'btn-primary' : 'btn-outline'}`} onClick={() => onResetCode(u, load)}><FaKey /> Reset code</button>
                <button type="button" className="btn btn-outline btn-sm danger" onClick={() => removeAdmin(u)}><FaUserSlash /> Remove admin</button>
              </div>
            )}
          </article>
        );
      })}

      {editing && (
        <AccessModal
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setItems((list) => list.map((x) => (x._id === saved._id ? { ...x, ...saved } : x)));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

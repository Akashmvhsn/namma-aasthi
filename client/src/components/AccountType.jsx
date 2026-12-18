import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaUser, FaUserTie } from 'react-icons/fa';
import { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { USER_POST_LIMIT } from '../data/constants.js';

const TYPES = [
  { value: 'user', en: 'User', kn: 'ಬಳಕೆದಾರ', note: `My own property, up to ${USER_POST_LIMIT} ads`, icon: FaUser },
  { value: 'agent', en: 'Agent', kn: 'ಏಜೆಂಟ್', note: 'Many properties, no limit on ads', icon: FaUserTie },
];

/** True for accounts that can only have USER_POST_LIMIT available ads (not agents, not admins). */
export const hasPostLimit = (user) => user?.role !== 'admin' && user?.accountType !== 'agent';

/** Ads that take up a place: everything except sold ones (deleted ads are gone). */
export const adsInUse = (items) => items.filter((p) => p.status !== 'sold').length;

/** User / Agent choice, used at sign-up and in the profile. */
export function AccountTypePicker({ value, onChange, legend = true }) {
  return (
    <fieldset className="acct-pick">
      {legend && <legend>I am registering as <b className="req">*</b> <small className="kn">ಖಾತೆಯ ಪ್ರಕಾರ</small></legend>}
      {TYPES.map(({ value: v, en, kn, note, icon: Icon }) => (
        <label key={v} className={`acct-opt ${value === v ? 'on' : ''}`}>
          <input type="radio" name="accountType" value={v} checked={value === v} onChange={() => onChange(v)} />
          <Icon aria-hidden="true" />
          <strong>{en} <small className="kn">{kn}</small></strong>
          <span>{note}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Offers the agent account. `full`: the user already has all the available ads a user account can have. */
export function PostLimit({ full = true, onSwitched, onManage }) {
  const { updateProfile } = useAuth();
  const { bi } = useLang();
  const { on } = useFeatures();
  const agents = on('agents');
  const [busy, setBusy] = useState(false);

  const switchToAgent = async () => {
    setBusy(true);
    try {
      await updateProfile({ accountType: 'agent' });
      toast.success(bi('You now have an agent account. Post as many ads as you like.', 'ನಿಮ್ಮದು ಈಗ ಏಜೆಂಟ್ ಖಾತೆ'));
      onSwitched?.();
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="post-limit">
      <span className="post-limit-icon" aria-hidden="true"><FaUserTie /></span>
      {full ? (
        <h2>You already have {USER_POST_LIMIT} available ads <small className="kn">ನಿಮ್ಮ ೩ ಜಾಹೀರಾತುಗಳು ಈಗಾಗಲೇ ಲಭ್ಯವಿವೆ</small></h2>
      ) : (
        <h2>Post without a limit <small className="kn">ಮಿತಿಯಿಲ್ಲದೆ ಜಾಹೀರಾತು ನೀಡಿ</small></h2>
      )}
      {agents ? (
        <p>
          A user account can have {USER_POST_LIMIT} available ads at a time. Switch to an agent account to post without a limit
          {full ? ', or mark one ad as sold (or delete it) to make room.' : '. Buyers will see “Agent” on your ads.'}
        </p>
      ) : (
        <p>A user account can have {USER_POST_LIMIT} available ads at a time. Mark one ad as sold (or delete it) to make room.</p>
      )}
      <div className="post-limit-actions">
        {agents && (
          <button type="button" className="btn btn-primary" onClick={switchToAgent} disabled={busy}>
            <span>Switch to agent account<span className="kn kn-sep">ಏಜೆಂಟ್ ಖಾತೆ</span></span>
          </button>
        )}
        {full && <Link to="/my-ads" className="btn btn-outline" onClick={onManage}>{bi('Manage my ads', 'ನನ್ನ ಜಾಹೀರಾತುಗಳು')}</Link>}
      </div>
    </div>
  );
}

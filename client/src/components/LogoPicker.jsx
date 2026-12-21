import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaCheckCircle } from 'react-icons/fa';
import api, { errMsg } from '../api/client.js';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { LOGOS } from '../data/features.js';
import { FlagStripe } from './KarnatakaFlag.jsx';
import { Brand, LogoMark } from './SiteLogo.jsx';

/** Admin: the site's logos as tabs. Tapping one puts it on the site at once; the navbar is previewed below. */
export default function LogoPicker() {
  const { logo, applyLogo } = useFeatures();
  const [saving, setSaving] = useState(false);

  const choose = async (item) => {
    if (item.key === logo) return;
    const before = logo;
    setSaving(true);
    applyLogo(item.key);
    try {
      const { data } = await api.patch('/admin/logo', { logo: item.key });
      applyLogo(data.logo);
      toast.success(`Logo changed: ${item.en}`, { id: 'logo' });
    } catch (err) {
      applyLogo(before);
      toast.error(errMsg(err), { id: 'logo' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card admin-card">
      <h2 className="card-title">Logo <small className="kn">ಲೋಗೋ</small></h2>
      <p className="logo-help">The picture beside the site’s name: navbar, footer and this admin panel. Tap one to use it.</p>
      <div className="logo-tabs" role="group" aria-label="Logo">
        {LOGOS.map((l) => (
          <button type="button" key={l.key} className={`logo-tab ${l.key === logo ? 'on' : ''}`} aria-pressed={l.key === logo} disabled={saving} onClick={() => choose(l)}>
            <span className="logo-tab-art"><LogoMark logo={l.key} width={66} /></span>
            <strong>{l.en}</strong>
            <small className="kn">{l.kn}</small>
            <span className="logo-tab-used">{l.key === logo && <><FaCheckCircle /> In use</>}</span>
          </button>
        ))}
      </div>
      <div className="logo-preview">
        <span className="logo-preview-label">In the navbar</span>
        <div className="logo-preview-nav">
          <FlagStripe />
          <div className="brand"><Brand logo={logo} /></div>
        </div>
      </div>
    </section>
  );
}

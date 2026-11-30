import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaSearch, FaCrosshairs, FaBullhorn, FaComments, FaHandshake, FaTractor, FaArrowRight } from 'react-icons/fa';
import api from '../api/client.js';
import { useLocations } from '../hooks/useLocations.js';
import { getCurrentPosition } from '../utils/geo.js';
import { CATEGORIES, LISTING_TYPES } from '../data/constants.js';
import PropertyCard from '../components/PropertyCard.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import KarnatakaFlag from '../components/KarnatakaFlag.jsx';
import { EmptyState, Loader } from '../components/Common.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { districts, getDistrict } = useLocations();
  const [tab, setTab] = useState('sale');
  const [district, setDistrict] = useState('');
  const [taluk, setTaluk] = useState('');
  const [q, setQ] = useState('');
  const [latest, setLatest] = useState(null);
  const [farms, setFarms] = useState([]);
  const [stats, setStats] = useState({ total: 0, byDistrict: {}, byCategory: {} });
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api.get('/properties', { params: { limit: 8 } }).then((r) => setLatest(r.data.items)).catch(() => setLatest([]));
    api.get('/properties', { params: { limit: 4, category: 'agricultural', listingType: 'sale' } }).then((r) => setFarms(r.data.items)).catch(() => {});
    api.get('/meta/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ listingType: tab });
    if (district) p.set('district', district);
    if (taluk) p.set('taluk', taluk);
    if (q.trim()) p.set('q', q.trim());
    navigate(`/properties?${p}`);
  };

  const nearMe = async () => {
    setLocating(true);
    try {
      const pos = await getCurrentPosition();
      const p = new URLSearchParams({
        lat: pos.lat.toFixed(5), lng: pos.lng.toFixed(5), radius: '10', place: 'My location', sort: 'nearest', listingType: tab,
      });
      navigate(`/properties?${p}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLocating(false);
    }
  };

  const d = getDistrict(district);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-ribbon" aria-hidden="true"><span /><span /></div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-chip"><KarnatakaFlag width={22} /> <span className="kn">ನಮಸ್ಕಾರ!</span> Welcome to Karnataka’s property bazaar</span>
            <h1 className="kn">ನಿಮ್ಮ ಕನಸಿನ ಮನೆ, <span className="hl">ನಮ್ಮ ಕರುನಾಡಿನಲ್ಲಿ</span></h1>
            <p className="hero-sub">
              Buy, sell, rent &amp; lease homes, sites and farm land across all <b>31 districts</b> of Karnataka — directly
              from owners. Chat instantly, no brokers needed.
            </p>

            <form className="search-card" onSubmit={search}>
              <div className="search-tabs" role="tablist">
                {LISTING_TYPES.map((t) => (
                  <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} className={tab === t.value ? 'on' : ''} onClick={() => setTab(t.value)}>
                    {t.buyLabel} <small className="kn">{t.buyKn}</small>
                  </button>
                ))}
              </div>
              <div className="search-fields">
                <label>
                  <span>District <small className="kn">ಜಿಲ್ಲೆ</small></span>
                  <select className="input" value={district} onChange={(e) => { setDistrict(e.target.value); setTaluk(''); }}>
                    <option value="">All districts</option>
                    {districts.map((x) => <option key={x.name} value={x.name}>{x.name} · {x.kn}</option>)}
                  </select>
                </label>
                <label>
                  <span>Taluk <small className="kn">ತಾಲ್ಲೂಕು</small></span>
                  <select className="input" value={taluk} disabled={!d} onChange={(e) => setTaluk(e.target.value)}>
                    <option value="">{d ? 'All taluks' : 'Select district'}</option>
                    {d?.taluks.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label className="search-q">
                  <span>Locality / keyword <small className="kn">ಸ್ಥಳ</small></span>
                  <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Jayanagar, 30x40, coconut farm" />
                </label>
              </div>
              <div className="search-actions">
                <button type="button" className="btn btn-outline" onClick={nearMe} disabled={locating}>
                  <FaCrosshairs /> {locating ? 'Locating…' : 'Near me · ನನ್ನ ಹತ್ತಿರ'}
                </button>
                <button type="submit" className="btn btn-primary btn-lg">
                  <FaSearch /> Search · <span className="kn">ಹುಡುಕಿ</span>
                </button>
              </div>
            </form>
            <p className="hero-stats">
              <b>{stats.total.toLocaleString('en-IN')}</b> active listings · <b>31</b> districts · <b>{districts.reduce((n, x) => n + x.taluks.length, 0) || 239}</b> taluks
            </p>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-flag-pole">
              <span className="pole" />
              <KarnatakaFlag width={220} waving className="hero-flag" />
            </div>
            <div className="hero-quote-card">
              <QuoteBanner variant="card" start={1} interval={6000} />
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Browse by category <small className="kn">ವರ್ಗದ ಪ್ರಕಾರ ಹುಡುಕಿ</small></h2>
        </div>
        <div className="cat-grid">
          {CATEGORIES.map(({ value, en, kn, icon: Icon }) => (
            <Link key={value} to={`/properties?category=${value}`} className="cat-card">
              <span className="cat-icon"><Icon /></span>
              <strong>{en}</strong>
              <span className="kn">{kn}</span>
              {stats.byCategory?.[value] ? <em>{stats.byCategory[value]} ads</em> : null}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="farmer-band">
          <div className="farmer-copy">
            <span className="farmer-icon"><FaTractor /></span>
            <div>
              <h2 className="kn">ರೈತರಿಗೆ ವಿಶೇಷ — ನಿಮ್ಮ ಕೃಷಿ ಭೂಮಿಯನ್ನು ಉಚಿತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ</h2>
              <p>
                Farmers can list large agricultural land in <b>acres, guntas, cents or hectares</b> with water source,
                soil type, crops, RTC / Pahani and survey number — and talk to buyers directly.
              </p>
            </div>
          </div>
          <div className="farmer-actions">
            <Link to="/post?category=agricultural" className="btn btn-yellow btn-lg">Post farm land · <span className="kn">ಭೂಮಿ ಸೇರಿಸಿ</span></Link>
            <Link to="/properties?category=agricultural" className="btn btn-light">Browse farm land <FaArrowRight /></Link>
          </div>
        </div>
        {farms.length > 0 && (
          <div className="grid-cards" style={{ marginTop: 20 }}>
            {farms.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
        )}
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Fresh recommendations <small className="kn">ಹೊಸ ಜಾಹೀರಾತುಗಳು</small></h2>
          <Link to="/properties" className="link-more">View all <FaArrowRight /></Link>
        </div>
        {latest === null ? (
          <Loader />
        ) : latest.length ? (
          <div className="grid-cards">{latest.map((p) => <PropertyCard key={p._id} property={p} />)}</div>
        ) : (
          <EmptyState title="No properties yet — be the first to post!" kn="ಮೊದಲ ಜಾಹೀರಾತು ನಿಮ್ಮದಾಗಲಿ!">
            <Link to="/post" className="btn btn-primary">Post property</Link>
          </EmptyState>
        )}
      </section>

      <section className="quote-strip-wrap">
        <div className="container"><QuoteBanner variant="strip" /></div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Explore all 31 districts <small className="kn">ಜಿಲ್ಲೆಗಳ ಪ್ರಕಾರ</small></h2>
        </div>
        <div className="district-grid">
          {districts.map((x) => (
            <Link key={x.name} to={`/properties?district=${encodeURIComponent(x.name)}`} className="district-chip">
              <span className="kn">{x.kn}</span>
              <small>{x.name}</small>
              <em>{stats.byDistrict?.[x.name] || 0}</em>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="steps">
          {[
            { icon: FaBullhorn, kn: 'ಉಚಿತವಾಗಿ ಜಾಹೀರಾತು ನೀಡಿ', en: 'Post free', text: 'Add up to 10 photos and 1 video of your property in minutes.' },
            { icon: FaComments, kn: 'ನೇರವಾಗಿ ಮಾತನಾಡಿ', en: 'Chat directly', text: 'Buyers and sellers chat in real time — no middlemen.' },
            { icon: FaHandshake, kn: 'ವ್ಯವಹಾರ ಮುಗಿಸಿ', en: 'Close the deal', text: 'Verify Khata, RTC & EC documents, visit the property and finalise.' },
          ].map(({ icon: Icon, kn, en, text }, i) => (
            <div className="step" key={en}>
              <span className="step-num">{['೧', '೨', '೩'][i]}</span>
              <Icon className="step-icon" />
              <h3 className="kn">{kn}</h3>
              <strong>{en}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

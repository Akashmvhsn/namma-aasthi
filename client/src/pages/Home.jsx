import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaSearch, FaCrosshairs, FaBullhorn, FaComments, FaHandshake, FaTractor, FaArrowRight, FaChevronLeft, FaChevronRight,
  FaHeart, FaListUl, FaUserCircle, FaFileContract, FaVolumeUp,
} from 'react-icons/fa';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useCanPost, useFeatures } from '../context/FeaturesContext.jsx';
import { useLocations } from '../hooks/useLocations.js';
import { PHONE, useMediaQuery } from '../hooks/useMediaQuery.js';
import { getCurrentPosition } from '../utils/geo.js';
import { areaLabel, areaQuery } from '../utils/areas.js';
import { CATEGORIES, LISTING_TYPES } from '../data/constants.js';
import PropertyCard from '../components/PropertyCard.jsx';
import HotAreas from '../components/HotAreas.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { LogoMark } from '../components/SiteLogo.jsx';
import HeroSlider, { DESKTOP_MIN, heroImage } from '../components/HeroSlider.jsx';
import { Avatar, EmptyState, Loader } from '../components/Common.jsx';

/** A horizontally scrolling row of property cards with arrow buttons (like a shelf). */
function CardRow({ items }) {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = () => {
    const el = ref.current;
    if (el) setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [items]);

  const scroll = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <div className="card-row">
      <div className="card-row-track" ref={ref} onScroll={update}>
        {items.map((p, i) => <PropertyCard key={p._id} property={p} tone={i} />)}
      </div>
      {!edges.start && (
        <button type="button" className="row-arrow prev" onClick={() => scroll(-1)} aria-label="Scroll left"><FaChevronLeft /></button>
      )}
      {!edges.end && (
        <button type="button" className="row-arrow next" onClick={() => scroll(1)} aria-label="Scroll right"><FaChevronRight /></button>
      )}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isEn, bi, tr } = useLang();
  const { on, logo } = useFeatures();
  const canPost = useCanPost();
  const phone = useMediaQuery(PHONE);
  const perks = [on('favourites') && 'save favourites', on('chat') && 'chat with owners', canPost && 'post your property'].filter(Boolean);
  const guestPitch = perks.length
    ? `Login to ${perks.length > 1 ? `${perks.slice(0, -1).join(', ')} and ${perks.at(-1)}` : perks[0]}.`
    : 'Login to manage your account and ads.';
  const { districts, hotCities, hotAreas } = useLocations();
  const [tab, setTab] = useState('sale');
  const [district, setDistrict] = useState('');
  const [areaText, setAreaText] = useState(''); // pincode search on: the box takes an area's name or a pincode
  const [areaId, setAreaId] = useState(''); // pincode search off: a hot area of the chosen district (buy) or city (rent / lease)
  const [cityId, setCityId] = useState(''); // rent / lease: a hot city…
  const [taluk, setTaluk] = useState(''); // …or a district and its taluk
  const [latest, setLatest] = useState(null);
  const [farms, setFarms] = useState([]);
  const [stats, setStats] = useState({ total: 0, byCategory: {} });
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api.get('/properties', { params: { limit: 10 } }).then((r) => setLatest(r.data.items)).catch(() => setLatest([]));
    api.get('/meta/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  // farm ads below the farmers' banner: larger screens only
  useEffect(() => {
    if (phone) return;
    api.get('/properties', { params: { limit: 4, category: 'agricultural', listingType: 'sale' } }).then((r) => setFarms(r.data.items)).catch(() => {});
  }, [phone]);

  /*
   * Where to search, with pincode search off:
   *   Buy: district, then its hot areas, or its taluks when it has one hot area or none.
   *   Rent / lease: a hot city and one of its areas, OR a district and one of its taluks.
   * With pincode search on, a box takes an area's name or a pincode, next to the district.
   */
  const byPincode = on('pincodeSearch');
  const districtAreas = on('hotAreas') ? hotAreas.filter((a) => a.district === district) : [];
  const talukList = districts.find((x) => x.name === district)?.taluks || [];
  const cityMode = !byPincode && tab !== 'sale' && on('hotAreas') && hotCities.length > 0;
  const city = cityMode ? hotCities.find((c) => c.id === cityId) : null;
  const cityDistricts = city ? [...new Set(city.areas.map((a) => a.district))] : [];
  const showAreas = !byPincode && tab === 'sale' && districtAreas.length > 1;
  const showTaluk = !byPincode && Boolean(district) && !showAreas;

  const pickTab = (value) => {
    if ((value === 'sale') !== (tab === 'sale')) { setAreaId(''); setCityId(''); } // the area lists differ between buy and rent / lease
    setTab(value);
  };
  const pickDistrict = (value) => { setDistrict(value); setTaluk(''); setAreaId(''); setCityId(''); };
  const pickCity = (value) => { setCityId(value); setAreaId(''); setDistrict(''); setTaluk(''); };

  const search = (e) => {
    e.preventDefault();
    const typed = byPincode ? areaQuery(areaText, hotAreas, district) : {};
    const p = new URLSearchParams({ listingType: tab, ...typed });
    if (city) {
      // a whole city: its district when it has one (Bengaluru → Bengaluru Urban), else all its areas (More cities)
      if (areaId) p.set('area', areaId);
      else if (cityDistricts.length === 1) p.set('district', cityDistricts[0]);
      else p.set('area', city.areas.map((a) => a.id).join(','));
    } else {
      if (district && !typed.area && !typed.pincode) p.set('district', district); // a typed area or pincode already says where
      if (showAreas && areaId) p.set('area', areaId);
      if (showTaluk && taluk) p.set('taluk', taluk);
    }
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

  const favCount = user?.favorites?.length || 0;

  // The sections, put in a different order on phones (below)
  const recommendations = (
    <div className="recs-main">
      <div className="section-head">
        <div>
          <h2>Fresh recommendations <small className="kn">ಹೊಸ ಜಾಹೀರಾತುಗಳು</small></h2>
          <p className="section-sub">The newest ads from across Karnataka</p>
        </div>
        <Link to="/properties" className="link-more">View all <FaArrowRight /></Link>
      </div>
      {latest === null ? (
        <Loader />
      ) : latest.length ? (
        <CardRow items={latest} />
      ) : (
        <EmptyState title="No properties yet — be the first to post!" kn="ಮೊದಲ ಜಾಹೀರಾತು ನಿಮ್ಮದಾಗಲಿ!">
          {canPost && <Link to="/post" className="btn btn-primary">Post property</Link>}
        </EmptyState>
      )}
    </div>
  );

  const userCard = (
    <div className="side-card side-user">
      {user ? (
        <>
          <div className="side-user-head">
            <Avatar user={user} size={44} />
            <div>
              <strong>{tr('Hello', 'ನಮಸ್ಕಾರ')}, {user.name.split(' ')[0]}!</strong>
              <span className="muted small">Your shortcuts</span>
            </div>
          </div>
          <div className="side-links">
            <Link to="/my-ads"><FaListUl /> My ads</Link>
            {on('favourites') && <Link to="/favorites"><FaHeart /> Favourites {favCount > 0 && <em>{favCount}</em>}</Link>}
            {on('chat') && <Link to="/chat"><FaComments /> Messages</Link>}
          </div>
        </>
      ) : (
        <>
          <div className="side-user-head">
            <span className="side-guest-icon" aria-hidden="true"><FaUserCircle /></span>
            <div>
              <strong>Guest user</strong>
              <span className="muted small">{bi('Welcome', 'ಸುಸ್ವಾಗತ')}</span>
            </div>
          </div>
          <p className="small muted">{guestPitch}</p>
          <Link to="/login" className="btn btn-primary btn-block">{on('registration') ? 'Login / Register' : 'Login'}</Link>
        </>
      )}
    </div>
  );

  const postCard = canPost && (
    <div className="side-card side-promo">
      <LogoMark logo={logo} width={34} />
      <h3>Sell or rent faster at the right price!</h3>
      <p className="kn">ನಿಮ್ಮ ಆಸ್ತಿಯನ್ನು ಉಚಿತವಾಗಿ ಸೇರಿಸಿ</p>
      <Link to="/post" className="btn btn-primary btn-block">Post property, it’s FREE</Link>
    </div>
  );

  const hotSection = hotCities.length > 0 && on('hotAreas') && (
    <section className="container section">
      <div className="section-head">
        <div>
          <h2>Hot cities &amp; areas <small className="kn">ಜನಪ್ರಿಯ ಪ್ರದೇಶಗಳು</small></h2>
          <p className="section-sub">Tap a city to see its areas</p>
        </div>
      </div>
      <HotAreas onPick={(a) => navigate(`/properties?area=${a.id}`)} />
    </section>
  );

  const categorySection = (
    <section className="container section">
      <div className="section-head">
        <h2>Apartments, sites, farm land &amp; more <small className="kn">ವರ್ಗದ ಪ್ರಕಾರ ಹುಡುಕಿ</small></h2>
      </div>
      <div className="cat-grid">
        {CATEGORIES.map(({ value, en, kn, icon: Icon }) => (
          <Link key={value} to={`/properties?category=${value}`} className={`cat-card cat-${value}`}>
            <span className="cat-icon"><Icon /></span>
            <span className="cat-text">
              <strong>{en}</strong>
              <span className="kn">{kn}</span>
              {stats.byCategory?.[value] ? <em>{stats.byCategory[value]} ads</em> : null}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );

  // Link to the documents guide (/documents), for each kind of deal
  const docsSection = on('docGuide') && (
    <section className="container section">
      <div className="docs-band">
        <span className="docs-band-icon" aria-hidden="true"><FaFileContract /></span>
        <div className="docs-band-copy">
          <h2>Check the documents before you pay <small className="kn">ಹಣ ಕೊಡುವ ಮೊದಲು ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ</small></h2>
          <p>
            Khata, EC, RTC, sale deed, rent and bhogya agreements: what each one is, sample papers, and a note you can
            listen to <FaVolumeUp aria-hidden="true" /> in Kannada or English.
          </p>
        </div>
        <div className="docs-band-links">
          {LISTING_TYPES.map((t) => (
            <Link key={t.value} to={`/documents?for=${t.value}`} className="btn btn-light btn-sm">
              {bi(t.buyLabel, t.buyKn)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );

  const farmSection = (
    <section className="container section">
      <div className="farmer-band">
        <div className="farmer-copy">
          <span className="farmer-icon"><FaTractor /></span>
          <div>
            <h2>
              {tr(
                'Special for farmers — sell your farm land for free',
                <span className="kn">ರೈತರಿಗೆ ವಿಶೇಷ — ನಿಮ್ಮ ಕೃಷಿ ಭೂಮಿಯನ್ನು ಉಚಿತವಾಗಿ ಮಾರಾಟ ಮಾಡಿ</span>
              )}
            </h2>
            <p>
              Farmers can list large agricultural land in <b>acres, guntas, cents or hectares</b> with water source,
              soil type, crops, RTC / Pahani and survey number — and talk to buyers directly.
            </p>
          </div>
        </div>
        <div className="farmer-actions">
          {canPost && <Link to="/post?category=agricultural" className="btn btn-yellow btn-lg"><span>Post farm land<span className="kn kn-sep">ಭೂಮಿ ಸೇರಿಸಿ</span></span></Link>}
          <Link to="/properties?category=agricultural" className="btn btn-light">Browse farm land <FaArrowRight /></Link>
        </div>
      </div>
      {/* {!phone && farms.length > 0 && (
        <div className="grid-cards" style={{ marginTop: 20 }}>
          {farms.map((p, i) => <PropertyCard key={p._id} property={p} tone={i + 2} />)}
        </div>
      )} */}
    </section>
  );

  return (
    <div className="home">
      {/* Phones: Vidhana Soudha, then the photo slider, then the search card overlapping the slider.
          Desktop: Vidhana Soudha full width with the search card on its right, the slider below. */}
      <section className="hero">
        <div className="hero-vs">
          <picture>
            <source media={`(min-width: ${DESKTOP_MIN}px)`} srcSet={heroImage('vidhana-soudha-wide')} width="2000" height="830" />
            <img
              className="hero-vs-img"
              src={heroImage('vidhana-soudha')}
              alt="Vidhana Soudha, Bengaluru"
              width="1400"
              height="820"
              fetchpriority="high"
            />
          </picture>
          <div className="hero-copy">
            <span className="hero-chip">
              <LogoMark logo={logo} width={22} /> <span className="kn">ನಮಸ್ಕಾರ!</span> Welcome to Karnataka’s property bazaar
            </span>
            <h1>
              {isEn ? (
                <>Your dream home, <span className="hl">in our Karunadu</span></>
              ) : (
                <span className="kn kn-keep">ನಿಮ್ಮ ಕನಸಿನ ಮನೆ, <span className="hl">ನಮ್ಮ ಕರುನಾಡಿನಲ್ಲಿ</span></span>
              )}
            </h1>
            <p className="hero-sub">Karnataka’s own property market.</p>
          </div>
        </div>

        {on('heroSlider') && (
          <div className="hero-slider-wrap">
            <HeroSlider />
          </div>
        )}

        <div className="hero-search">
          <form className="search-card" onSubmit={search}>
            <div className="search-tabs" role="tablist">
              {LISTING_TYPES.map((t) => (
                <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} className={tab === t.value ? 'on' : ''} onClick={() => pickTab(t.value)}>
                  {t.buyLabel} <small className="kn">{t.buyKn}</small>
                </button>
              ))}
              {canPost && (
                <Link to="/post" className="search-post">
                  Post Property <span className="free-tag">FREE</span>
                </Link>
              )}
            </div>
            <div className="search-row">
              {byPincode && (
                <label className="search-area">
                  <span>Hot area or pincode <small className="kn">ಪ್ರದೇಶ / ಪಿನ್ ಕೋಡ್</small></span>
                  <input
                    className="input" value={areaText} onChange={(e) => setAreaText(e.target.value)} list="hot-area-list"
                    placeholder="e.g. Whitefield or 560066" autoComplete="off" enterKeyHint="search"
                  />
                  <datalist id="hot-area-list">
                    {hotAreas.map((a) => <option key={a.id} value={areaLabel(a)}>{`${a.pincode} · ${a.kn}`}</option>)}
                  </datalist>
                </label>
              )}
              {cityMode ? (
                <div className="search-either">
                  <div className="search-pair">
                    <label>
                      <span>Hot city <small className="kn">ನಗರ</small></span>
                      <select className="input" value={cityId} onChange={(e) => pickCity(e.target.value)}>
                        <option value="">{tr('Select', 'ಆಯ್ಕೆ ಮಾಡಿ')}</option>
                        {hotCities.map((c) => <option key={c.id} value={c.id}>{bi(c.name, c.kn)}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>Area <small className="kn">ಪ್ರದೇಶ</small></span>
                      <select className="input" value={areaId} disabled={!city} onChange={(e) => setAreaId(e.target.value)}>
                        <option value="">{tr('All areas', 'ಎಲ್ಲಾ')}</option>
                        {city?.areas.map((a) => (
                          <option key={a.id} value={a.id}>{bi(cityDistricts.length > 1 ? areaLabel(a) : a.name, a.kn)}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="search-or">{bi('OR', 'ಅಥವಾ')}</div>
                  <div className="search-pair">
                    <label>
                      <span>District <small className="kn">ಜಿಲ್ಲೆ</small></span>
                      <select className="input" value={district} onChange={(e) => pickDistrict(e.target.value)}>
                        <option value="">{tr('Select', 'ಆಯ್ಕೆ ಮಾಡಿ')}</option>
                        {districts.map((x) => <option key={x.name} value={x.name}>{bi(x.name, x.kn)}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>Taluk <small className="kn">ತಾಲ್ಲೂಕು</small></span>
                      <select className="input" value={taluk} disabled={!district} onChange={(e) => setTaluk(e.target.value)}>
                        <option value="">{tr('All taluks', 'ಎಲ್ಲಾ')}</option>
                        {talukList.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </label>
                  </div>
                </div>
              ) : (
                <>
                  <label className="search-district">
                    <span>District <small className="kn">ಜಿಲ್ಲೆ</small></span>
                    <select className="input" value={district} onChange={(e) => pickDistrict(e.target.value)}>
                      <option value="">All districts</option>
                      {districts.map((x) => <option key={x.name} value={x.name}>{bi(x.name, x.kn)}</option>)}
                    </select>
                  </label>
                  {showAreas && (
                    <label className="search-area">
                      <span>Hot area <small className="kn">ಜನಪ್ರಿಯ ಪ್ರದೇಶ</small></span>
                      <select className="input" value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                        <option value="">{bi(`All of ${district}`, 'ಎಲ್ಲಾ ಪ್ರದೇಶಗಳು')}</option>
                        {districtAreas.map((a) => <option key={a.id} value={a.id}>{bi(a.name, a.kn)}</option>)}
                      </select>
                    </label>
                  )}
                  {showTaluk && (
                    <label className="search-area">
                      <span>Taluk <small className="kn">ತಾಲ್ಲೂಕು</small></span>
                      <select className="input" value={taluk} onChange={(e) => setTaluk(e.target.value)}>
                        <option value="">{bi(`All taluks of ${district}`, 'ಎಲ್ಲಾ ತಾಲ್ಲೂಕುಗಳು')}</option>
                        {talukList.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </label>
                  )}
                </>
              )}
              <div className="search-actions">
                <button type="button" className="btn btn-outline" onClick={nearMe} disabled={locating}>
                  <FaCrosshairs /> {locating ? 'Locating…' : bi('Near me', 'ನನ್ನ ಹತ್ತಿರ')}
                </button>
                <button type="submit" className="btn btn-primary btn-lg">
                  <FaSearch /> <span>Search<span className="kn kn-sep">ಹುಡುಕಿ</span></span>
                </button>
              </div>
            </div>
          </form>
          <p className="hero-stats">
            <b>{stats.total.toLocaleString('en-IN')}</b> active listings · <b>31</b> districts · <b>{districts.reduce((n, x) => n + x.taluks.length, 0) || 239}</b> taluks
          </p>
        </div>
      </section>

      {phone ? (
        <>
          {categorySection}
          <section className="container section">{recommendations}</section>
          {hotSection}
          {postCard && <section className="container section">{postCard}</section>}
          {farmSection}
          {docsSection}
          {/* <section className="container section">{userCard}</section> */}
        </>
      ) : (
        <>
          <section className="container section home-recs">
            {recommendations}
            <aside className="recs-side">
              {/* {userCard} */}
              {postCard}
            </aside>
          </section>
          {hotSection}
          {categorySection}
          {farmSection}
          {docsSection}
        </>
      )}

      {on('quotes') && (
        <section className="quote-strip-wrap">
          <div className="container"><QuoteBanner variant="strip" /></div>
        </section>
      )}

      <section className="container section">
        <div className="steps">
          {[
            canPost && { icon: FaBullhorn, kn: 'ಉಚಿತವಾಗಿ ಜಾಹೀರಾತು ನೀಡಿ', en: 'Post free', text: `Add up to 10 photos${on('videos') ? ' and 1 video' : ''} of your property in minutes.` },
            on('chat') && { icon: FaComments, kn: 'ನೇರವಾಗಿ ಮಾತನಾಡಿ', en: 'Chat directly', text: 'Buyers and sellers talk to each other in real time.' },
            { icon: FaHandshake, kn: 'ವ್ಯವಹಾರ ಮುಗಿಸಿ', en: 'Close the deal', text: 'Verify Khata, RTC & EC documents, visit the property and finalise.' },
          ].filter(Boolean).map(({ icon: Icon, kn, en, text }, i) => (
            <div className="step" key={en}>
              <span className="step-num">{isEn ? i + 1 : ['೧', '೨', '೩'][i]}</span>
              <Icon className="step-icon" />
              {isEn ? <h3>{en}</h3> : <><h3 className="kn">{kn}</h3><strong>{en}</strong></>}
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

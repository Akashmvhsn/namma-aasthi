import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import {
  FaComments, FaPhoneAlt, FaHeart, FaRegHeart, FaShareAlt, FaWhatsapp, FaEye, FaMapMarkerAlt, FaEdit,
  FaTrash, FaCheckCircle, FaShieldAlt, FaRulerCombined, FaBath, FaCompass, FaCouch, FaCar, FaCalendarAlt,
  FaLayerGroup, FaTint, FaSeedling, FaRoad, FaBolt, FaFileAlt, FaHashtag, FaHome, FaExchangeAlt, FaBuilding,
} from 'react-icons/fa';
import api, { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { bi, useLang } from '../context/LangContext.jsx';
import { useRequireLogin } from '../hooks/useRequireLogin.js';
import { useFeatures } from '../context/FeaturesContext.jsx';
import EmiCalculator, { EmiHint } from '../components/EmiCalculator.jsx';
import Gallery from '../components/Gallery.jsx';
import PropertyCard, { ListingBadge } from '../components/PropertyCard.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import PaymentNotice from '../components/PaymentNotice.jsx';
import { pinIcon, TILE_ATTR, TILE_URL } from '../components/LocationPicker.jsx';
import { Avatar, EmptyState, Loader } from '../components/Common.jsx';
import {
  AMENITY_MAP, CATEGORY_MAP, FACING_MAP, FURNISHING_MAP, LEVEL_MAP, SELLER_TYPES, SOIL_MAP, WATER_MAP, FARM_CATEGORIES,
  canonicalCategory,
} from '../data/constants.js';
import {
  acreGunta, bhkLabel, formatArea, formatPrice, pricePerUnit, priceSuffix, timeAgo,
} from '../utils/format.js';

const Fact = ({ icon: Icon, label, kn, value }) =>
  value || value === 0 ? (
    <div className="fact">
      <Icon className="fact-icon" />
      <div>
        <span className="fact-label">{label} <small className="kn">{kn}</small></span>
        <strong>{value}</strong>
      </div>
    </div>
  ) : null;

const yesNo = (v) => (v === true ? bi('Yes', 'ಹೌದು') : v === false ? bi('No', 'ಇಲ್ಲ') : null);

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleFavorite, isFavorite } = useAuth();
  const { tr } = useLang();
  const { on } = useFeatures();
  const requireLogin = useRequireLogin();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [similar, setSimilar] = useState([]);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setP(null);
    setError('');
    setPhone('');
    api.get(`/properties/${id}`).then((r) => alive && setP(r.data.property)).catch((e) => alive && setError(errMsg(e)));
    api.get(`/properties/${id}/similar`).then((r) => alive && setSimilar(r.data.items)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="container section">
        <EmptyState icon="🏚️" title={error} kn="ಈ ಜಾಹೀರಾತು ಲಭ್ಯವಿಲ್ಲ">
          <Link to="/properties" className="btn btn-primary">Browse properties</Link>
        </EmptyState>
      </div>
    );
  }
  if (!p) return <Loader full />;

  const isOwner = p.isOwner || (user && String(user._id) === String(p.owner?._id));
  const fav = isFavorite(p._id);
  const [lng, lat] = p.geo?.coordinates || [];
  const cat = CATEGORY_MAP[p.category];
  const isFarm = FARM_CATEGORIES.includes(p.category);
  const shareUrl = window.location.href;
  const canChat = p.chatEnabled !== false && on('chat'); // off for ads posted by the admin: buyers call instead
  const canCall = p.hasPhone !== false && on('phone');
  const contactNote = canChat && canCall ? 'chat or call the seller' : canChat ? 'chat with the seller' : 'see the phone number';
  const sideActions = on('favourites') || on('share');
  const byAdmin = p.owner?.type === 'admin'; // the admin's ads don't say who posted them
  const seller = SELLER_TYPES[p.owner?.type];

  const startChat = async () => {
    if (!requireLogin('Login to chat with the seller')) return;
    setBusy(true);
    try {
      const { data } = await api.post('/chat/conversations', { propertyId: p._id });
      navigate(`/chat/${data.conversation._id}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const showPhone = async () => {
    if (!requireLogin('Login to see the seller’s phone number')) return;
    try {
      const { data } = await api.get(`/properties/${p._id}/contact`);
      setPhone(data.phone);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const onFav = async () => {
    if (!requireLogin('Login to save favourites')) return;
    try {
      const now = await toggleFavorite(p._id);
      toast.success(now ? bi('Saved', 'ಮೆಚ್ಚಿನವುಗಳಿಗೆ ಸೇರಿಸಲಾಗಿದೆ') : 'Removed from favourites');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const share = async () => {
    if (navigator.share) {
      navigator.share({ title: p.title, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(shareUrl);
      toast.success(bi('Link copied', 'ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ'));
    }
  };

  const setStatus = async (status) => {
    try {
      const { data } = await api.patch(`/properties/${p._id}/status`, { status });
      setP((x) => ({ ...x, status: data.property.status }));
      toast.success(status === 'sold' ? `${bi('Marked as sold', 'ಅಭಿನಂದನೆಗಳು!')} 🎉` : 'Ad is active again');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const remove = async () => {
    if (!window.confirm(bi('Delete this ad permanently?', 'ಈ ಜಾಹೀರಾತನ್ನು ಅಳಿಸಬೇಕೆ?'))) return;
    try {
      await api.delete(`/properties/${p._id}`);
      toast.success('Ad deleted');
      navigate('/my-ads');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const ageText = p.constructionStatus === 'under_construction'
    ? bi('Under construction', 'ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿ')
    : p.ageYears != null ? (p.ageYears < 1 ? bi('New', 'ಹೊಸದು') : `${p.ageYears} years`) : null;

  return (
    <div className="container detail">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to={`/properties?district=${encodeURIComponent(p.location.district)}`}>{p.location.district}</Link> /{' '}
        <Link to={`/properties?district=${encodeURIComponent(p.location.district)}&taluk=${encodeURIComponent(p.location.taluk)}`}>{p.location.taluk}</Link>
      </nav>

      {(p.adminHidden || p.ownerBlocked) && (
        <div className="moderation-banner" role="status">
          <strong>⚠️ This ad is hidden from buyers {p.ownerBlocked ? '(owner account blocked)' : 'by the admin'}.</strong>
          {p.adminNote && <span> Reason: {p.adminNote}</span>}
        </div>
      )}

      <div className="detail-grid">
        <div className="detail-main">
          <Gallery images={p.images} video={on('videos') ? p.video : null} title={p.title} category={p.category} />

          <div className="card detail-head">
            <div className="detail-badges">
              <ListingBadge type={p.listingType} />
              <span className="badge badge-soft"><span>{cat?.en}<span className="kn kn-sep">{cat?.kn}</span></span></span>
              {p.status === 'sold' && <span className="badge badge-sold">{bi('SOLD', 'ಮಾರಾಟವಾಗಿದೆ')}</span>}
            </div>
            <div className="detail-price">
              {formatPrice(p.price)}<small>{priceSuffix(p.listingType)}</small>
              {p.priceNegotiable && <span className="badge badge-soft">{bi('Negotiable', 'ಚೌಕಾಸಿ ಸಾಧ್ಯ')}</span>}
            </div>
            {pricePerUnit(p) && <p className="muted">{pricePerUnit(p)}</p>}
            {on('emi') && <EmiHint property={p} />}
            {p.listingType === 'rent' && p.deposit ? <p className="muted">Deposit: {formatPrice(p.deposit)}</p> : null}
            {p.listingType === 'lease' && <p className="muted">{tr('Lease amount, refundable at the end of the term', <span className="kn">ಭೋಗ್ಯದ ಮೊತ್ತ (Lease amount, refundable at end of term)</span>)}</p>}
            <h1>{p.title}</h1>
            <p className="detail-loc"><FaMapMarkerAlt /> {[p.location.locality, p.location.taluk, p.location.district].join(', ')}{p.location.pincode ? ` – ${p.location.pincode}` : ''}</p>
            <p className="detail-meta muted"><FaEye /> {p.views} views · Posted {timeAgo(p.createdAt)}</p>
          </div>

          <div className="card">
            <h2 className="card-title">Overview <small className="kn">ವಿವರಗಳು</small></h2>
            <div className="facts">
              <Fact icon={FaHome} label="Type" kn="ಪ್ರಕಾರ" value={[bhkLabel(p.bhk), cat?.en].filter(Boolean).join(' ')} />
              <Fact icon={FaBuilding} label="Floors" kn="ಅಂತಸ್ತು" value={LEVEL_MAP[p.levels] && bi(LEVEL_MAP[p.levels].en, LEVEL_MAP[p.levels].kn)} />
              <Fact icon={FaRulerCombined} label="Area" kn="ವಿಸ್ತೀರ್ಣ" value={`${formatArea(p.area)}${p.area?.unit !== 'sqft' ? ` (${p.areaSqft?.toLocaleString('en-IN')} sq.ft)` : ''}`} />
              {isFarm && p.areaSqft >= 1089 && <Fact icon={FaLayerGroup} label="Extent" kn="ಎಕರೆ-ಗುಂಟೆ" value={acreGunta(p.areaSqft)} />}
              <Fact icon={FaExchangeAlt} label="Dimensions" kn="ಅಳತೆ" value={p.dimensions?.length ? `${p.dimensions.length} × ${p.dimensions.breadth} ft` : null} />
              <Fact icon={FaCalendarAlt} label="Property age" kn="ವಯಸ್ಸು" value={ageText} />
              <Fact icon={FaCompass} label="Facing" kn="ದಿಕ್ಕು" value={p.facing ? bi(FACING_MAP[p.facing]?.en, FACING_MAP[p.facing]?.kn) : null} />
              <Fact icon={FaCouch} label="Furnishing" kn="ಪೀಠೋಪಕರಣ" value={FURNISHING_MAP[p.furnishing]?.en} />
              <Fact icon={FaBath} label="Bathrooms" kn="ಸ್ನಾನಗೃಹ" value={p.bathrooms} />
              <Fact icon={FaLayerGroup} label="Floor" kn="ಮಹಡಿ" value={p.floor} />
              <Fact icon={FaCar} label="Parking" kn="ವಾಹನ ನಿಲುಗಡೆ" value={p.category !== 'plot' && p.category !== 'agricultural' ? yesNo(p.parking) : null} />
            </div>
          </div>

          {isFarm && p.farm && (
            <div className="card card-farm">
              <h2 className="card-title">🌾 Farm land details <small className="kn">ಕೃಷಿ ಭೂಮಿ ವಿವರ</small></h2>
              <div className="facts">
                <Fact icon={FaTint} label="Water source" kn="ನೀರಿನ ಮೂಲ" value={p.farm.waterSource?.map((w) => WATER_MAP[w]?.en).join(', ')} />
                <Fact icon={FaSeedling} label="Soil" kn="ಮಣ್ಣು" value={SOIL_MAP[p.farm.soilType] && bi(SOIL_MAP[p.farm.soilType].en, SOIL_MAP[p.farm.soilType].kn)} />
                <Fact icon={FaSeedling} label="Crops grown" kn="ಬೆಳೆಗಳು" value={p.farm.crops} />
                <Fact icon={FaRoad} label="Road access" kn="ರಸ್ತೆ ಸಂಪರ್ಕ" value={yesNo(p.farm.roadAccess)} />
                <Fact icon={FaBolt} label="Electricity" kn="ವಿದ್ಯುತ್" value={yesNo(p.farm.electricity)} />
                <Fact icon={FaFileAlt} label="RTC / Pahani" kn="ಪಹಣಿ" value={p.farm.rtcAvailable ? bi('Available', 'ಲಭ್ಯ') : null} />
                <Fact icon={FaHashtag} label="Survey no." kn="ಸರ್ವೆ ನಂ." value={p.farm.surveyNumber} />
              </div>
            </div>
          )}

          {(p.description?.trim() || p.amenities?.length > 0) && (
            <div className="card">
              {p.description?.trim() && (
                <>
                  <h2 className="card-title">Description <small className="kn">ವಿವರಣೆ</small></h2>
                  <p className="description">{p.description}</p>
                </>
              )}
              {p.amenities?.length > 0 && (
                <>
                  <h3 className="card-sub">Amenities <small className="kn">ಸೌಲಭ್ಯಗಳು</small></h3>
                  <div className="chips">
                    {p.amenities.map((a) => <span key={a} className="chip static"><FaCheckCircle /> {AMENITY_MAP[a]?.en || a}</span>)}
                  </div>
                </>
              )}
            </div>
          )}

          {on('emi') && <EmiCalculator key={p._id} property={p} />}

          {lat != null && (
            <div className="card">
              <h2 className="card-title">Location <small className="kn">ಸ್ಥಳ</small></h2>
              {p.location.address && <p className="muted">{p.location.address}</p>}
              {p.geoApprox && (
                <p className="help">
                  Approximate area: {p.location.taluk} taluk. The exact spot isn’t pinned, so {canChat ? 'ask in chat' : 'call and ask'}.
                </p>
              )}
              {on('map') && <div className="detail-map">
                <MapContainer center={[lat, lng]} zoom={p.geoApprox ? 11 : 14} scrollWheelZoom={false} style={{ height: '100%' }}>
                  <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
                  {!p.geoApprox && <Marker position={[lat, lng]} icon={pinIcon} />}
                  <Circle
                    center={[lat, lng]}
                    radius={p.geoApprox ? 4000 : 300}
                    pathOptions={{ color: '#D7261E', weight: 1, fillColor: '#FFC72C', fillOpacity: 0.2 }}
                  />
                </MapContainer>
              </div>}
              <a className="btn btn-outline btn-sm" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`} target="_blank" rel="noreferrer">
                {bi('Get directions', 'ದಾರಿ ತೋರಿಸಿ')}
              </a>
            </div>
          )}
        </div>

        <aside className="detail-side">
          <div className="card seller-card">
            {isOwner ? (
              <>
                <h3>This is your ad <small className="kn">ನಿಮ್ಮ ಜಾಹೀರಾತು</small></h3>
                <p className="muted">{p.views} people viewed this ad.</p>
                <Link to={`/property/${p._id}/edit`} className="btn btn-primary btn-block"><FaEdit /> {bi('Edit ad', 'ತಿದ್ದು')}</Link>
                {p.status === 'sold' ? (
                  <button type="button" className="btn btn-outline btn-block" onClick={() => setStatus('active')}>Mark as available again</button>
                ) : (
                  <button type="button" className="btn btn-yellow btn-block" onClick={() => setStatus('sold')}><FaCheckCircle /> Mark as sold / rented</button>
                )}
                <button type="button" className="btn btn-ghost btn-block danger" onClick={remove}><FaTrash /> {bi('Delete ad', 'ಅಳಿಸಿ')}</button>
              </>
            ) : (
              <>
                {byAdmin ? (
                  <h3>Interested? <small className="kn">ಆಸಕ್ತಿ ಇದೆಯೇ?</small></h3>
                ) : (
                  <Link to={`/user/${p.owner?._id}`} className="seller">
                    <Avatar user={p.owner} size={52} />
                    <div>
                      <span className="muted">{seller ? bi(`Posted by ${seller.en.toLowerCase()}`, seller.kn) : 'Posted by'}</span>
                      <strong>{p.owner?.name}</strong>
                      <small className="muted">Member since {new Date(p.owner?.createdAt).getFullYear()}</small>
                    </div>
                  </Link>
                )}
                {canChat && (
                  <button type="button" className="btn btn-primary btn-block btn-lg" onClick={startChat} disabled={busy || p.status !== 'active'}>
                    <FaComments /> <span>Chat with seller<span className="kn kn-sep">ಚಾಟ್ ಮಾಡಿ</span></span>
                  </button>
                )}
                {canCall && (
                  phone ? (
                    <a className="btn btn-yellow btn-block btn-lg" href={`tel:+91${phone}`}><FaPhoneAlt /> +91 {phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</a>
                  ) : (
                    <button type="button" className={`btn btn-block ${canChat ? 'btn-outline' : 'btn-primary'}`} onClick={showPhone}>
                      <FaPhoneAlt /> <span>Show phone number<span className="kn kn-sep">ಸಂಖ್ಯೆ ತೋರಿಸಿ</span></span>
                    </button>
                  )
                )}
                {!user && (canChat || canCall) && <p className="help center">🔐 Login required to {contactNote}.</p>}
                {!canChat && !canCall && <p className="help center">Contacting sellers is turned off for now. <span className="kn">ಸಂಪರ್ಕ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ</span></p>}
                <PaymentNotice docs={{ for: p.listingType, type: canonicalCategory(p.category) }} />
              </>
            )}
            {sideActions && <div className="seller-actions">
              {on('favourites') && (
                <button type="button" className={`btn btn-ghost btn-sm ${fav ? 'fav-on' : ''}`} onClick={onFav}>
                  {fav ? <FaHeart /> : <FaRegHeart />} {fav ? 'Saved' : 'Save'}
                </button>
              )}
              {on('share') && <button type="button" className="btn btn-ghost btn-sm" onClick={share}><FaShareAlt /> Share</button>}
              {on('share') && <a className="btn btn-ghost btn-sm" href={`https://wa.me/?text=${encodeURIComponent(`${p.title} – ${formatPrice(p.price)}\n${shareUrl}`)}`} target="_blank" rel="noreferrer">
                <FaWhatsapp /> WhatsApp
              </a>}
            </div>}
          </div>

          <div className="card safety">
            <h3><FaShieldAlt /> Safety tips <small className="kn">ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು</small></h3>
            <ul>
              <li>{tr('See the property in person before paying any advance.', <span className="kn">ಮುಂಗಡ ಹಣ ಪಾವತಿಸುವ ಮೊದಲು ಆಸ್ತಿಯನ್ನು ಖುದ್ದಾಗಿ ನೋಡಿ.</span>)}</li>
              <li>Verify <b>Khata, RTC/Pahani, EC</b> and sale deed at the Sub-Registrar office / Bhoomi portal.</li>
              <li>Never pay a token amount before seeing original documents.</li>
              <li>Meet in a safe public place and bring a family member.</li>
            </ul>
          </div>

          {on('quotes') && <div className="card"><QuoteBanner variant="card" /></div>}
        </aside>
      </div>

      {on('similar') && similar.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Similar properties <small className="kn">ಇದೇ ರೀತಿಯ ಆಸ್ತಿಗಳು</small></h2></div>
          <div className="grid-cards">{similar.map((s, i) => <PropertyCard key={s._id} property={s} tone={i} />)}</div>
        </section>
      )}
    </div>
  );
}

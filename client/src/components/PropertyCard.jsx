import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaHeart, FaRegHeart, FaCamera, FaVideo, FaMapMarkerAlt } from 'react-icons/fa';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useRequireLogin } from '../hooks/useRequireLogin.js';
import { errMsg, mediaUrl } from '../api/client.js';
import { CATEGORY_MAP } from '../data/constants.js';
import { bi, useLang } from '../context/LangContext.jsx';
import {
  formatDistance, formatPrice, listingLabel, priceSuffix, propertySummary, timeAgo, acreGunta,
} from '../utils/format.js';

export function PlaceholderArt({ category }) {
  const { tr } = useLang();
  const c = CATEGORY_MAP[category] || CATEGORY_MAP.house;
  const Icon = c.icon;
  return (
    <div className="placeholder-art" aria-hidden="true">
      <Icon />
      <span className="kn kn-keep">{tr(c.en, c.kn)}</span>
    </div>
  );
}

export function ListingBadge({ type }) {
  const lt = listingLabel(type);
  return (
    <span className={`badge badge-${type}`}>
      <span>{lt.en}<span className="kn kn-sep">{lt.kn}</span></span>
    </span>
  );
}

/** Soft background colours cycled across cards so neighbouring ads look different. */
export const CARD_TONES = 6;
const toneFromId = (id = '') => [...String(id).slice(-6)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % CARD_TONES;

export default function PropertyCard({ property: p, tone }) {
  useLang(); // re-render the Kannada/English labels when the language changes
  const { isFavorite, toggleFavorite } = useAuth();
  const { on } = useFeatures();
  const requireLogin = useRequireLogin();
  const fav = isFavorite(p._id);
  const cover = p.images?.[0]?.url;
  const isFarm = ['agricultural', 'farmhouse'].includes(p.category) && p.areaSqft >= 10890;

  const onFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireLogin('Login to save favourites')) return;
    try {
      const now = await toggleFavorite(p._id);
      toast.success(now ? bi('Saved', 'ಮೆಚ್ಚಿನವುಗಳಿಗೆ ಸೇರಿಸಲಾಗಿದೆ') : 'Removed from favourites');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <Link to={`/property/${p._id}`} className={`pcard tone-${(tone ?? toneFromId(p._id)) % CARD_TONES}`}>
      <div className="pcard-media">
        {cover ? <img src={mediaUrl(cover)} alt={p.title} loading="lazy" /> : <PlaceholderArt category={p.category} />}
        <ListingBadge type={p.listingType} />
        {p.status === 'sold' && <span className="pcard-sold">SOLD<span className="kn kn-sep">ಮಾರಾಟವಾಗಿದೆ</span></span>}
        {on('favourites') && (
          <button
            type="button"
            className={`fav-btn ${fav ? 'on' : ''}`}
            onClick={onFav}
            aria-label={fav ? 'Remove from favourites' : 'Save to favourites'}
          >
            {fav ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
        <div className="pcard-media-meta">
          {p.images?.length > 1 && <span><FaCamera /> {p.images.length}</span>}
          {p.video?.url && on('videos') && <span><FaVideo /> Video</span>}
        </div>
      </div>
      <div className="pcard-body">
        <div className="pcard-price">
          {formatPrice(p.price)}
          <small>{priceSuffix(p.listingType)}</small>
          {p.priceNegotiable && <em className="pcard-neg">Negotiable</em>}
        </div>
        <h3 className="pcard-title">{p.title}</h3>
        <p className="pcard-summary">
          {propertySummary(p)}
          {isFarm && p.area?.unit !== 'acre' && <> · {acreGunta(p.areaSqft)}</>}
          {p.dimensions?.length ? <> · {p.dimensions.length}×{p.dimensions.breadth} ft</> : null}
        </p>
        <div className="pcard-foot">
          <span className="pcard-loc"><FaMapMarkerAlt /> {p.location?.locality}, {p.location?.taluk}</span>
          <span className="pcard-time">{p.distance != null ? formatDistance(p.distance) : timeAgo(p.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

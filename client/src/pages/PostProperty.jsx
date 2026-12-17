import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaCamera, FaVideo, FaTimes, FaMagic, FaStar, FaArrowRight } from 'react-icons/fa';
import api, { errCode, errMsg, mediaUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useLocations } from '../hooks/useLocations.js';
import LocationPicker from '../components/LocationPicker.jsx';
import HotAreas from '../components/HotAreas.jsx';
import { PostLimit, hasPostLimit } from '../components/AccountType.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { Loader, Modal } from '../components/Common.jsx';
import { geocode } from '../utils/geo.js';
import { compressImage, fileSizeMB } from '../utils/media.js';
import { acreGunta, formatPrice } from '../utils/format.js';
import { PINCODE_RX } from '../utils/areas.js';
import {
  AMENITIES, AREA_UNITS, AREA_UNIT_MAP, BHK_ALLOWED, BHK_MAP, BHK_REQUIRED, BHK_TYPES, CATEGORIES, CATEGORY_MAP,
  FACING, FARM_CATEGORIES, FURNISHING, LAND_CATEGORIES, LISTING_TYPES, MAX_IMAGES, MIN_IMAGES,
  MAX_IMAGE_MB, MAX_VIDEO_MB, SOIL_TYPES, USER_POST_LIMIT, WATER_SOURCES,
} from '../data/constants.js';

const KN_DIGITS = '೦೧೨೩೪೫೬೭೮೯';
const knNumber = (n) => String(n).split('').map((d) => KN_DIGITS[d]).join('');
const isOffered = (category) => CATEGORIES.some((c) => c.value === category);

const blankFarm = {
  waterSource: [], soilType: '', crops: '', roadAccess: false, electricity: false,
  surveyNumber: '', rtcAvailable: false,
};

const blankForm = (user, category) => ({
  listingType: 'sale',
  category: isOffered(category) ? category : '',
  bhk: '',
  title: '',
  description: '',
  price: '',
  priceNegotiable: false,
  deposit: '',
  areaValue: '',
  areaUnit: category === 'agricultural' ? 'acre' : 'sqft',
  dimLength: '',
  dimBreadth: '',
  constructionStatus: 'ready',
  ageYears: '',
  furnishing: '',
  facing: '',
  bathrooms: '',
  floor: '',
  parking: false,
  amenities: [],
  farm: { ...blankFarm },
  district: user?.district || '',
  taluk: '',
  locality: '',
  address: '',
  pincode: '',
  geo: null,
  contactPhone: user?.phone || '',
});

const pointOf = (p) => (p.geo?.coordinates ? { lat: p.geo.coordinates[1], lng: p.geo.coordinates[0] } : null);

const fromProperty = (p) => ({
  listingType: p.listingType,
  category: p.category,
  bhk: p.bhk || '',
  title: p.title,
  description: p.description || '',
  price: String(p.price ?? ''),
  priceNegotiable: Boolean(p.priceNegotiable),
  deposit: p.deposit != null ? String(p.deposit) : '',
  areaValue: String(p.area?.value ?? ''),
  areaUnit: p.area?.unit || 'sqft',
  dimLength: p.dimensions?.length ? String(p.dimensions.length) : '',
  dimBreadth: p.dimensions?.breadth ? String(p.dimensions.breadth) : '',
  constructionStatus: p.constructionStatus || 'ready',
  ageYears: p.ageYears != null ? String(p.ageYears) : '',
  furnishing: p.furnishing || '',
  facing: p.facing || '',
  bathrooms: p.bathrooms != null ? String(p.bathrooms) : '',
  floor: p.floor || '',
  parking: Boolean(p.parking),
  amenities: p.amenities || [],
  farm: { ...blankFarm, ...(p.farm || {}) },
  district: p.location?.district || '',
  taluk: p.location?.taluk || '',
  locality: p.location?.locality || '',
  address: p.location?.address || '',
  pincode: p.location?.pincode || '',
  geo: p.geoApprox ? null : pointOf(p), // an approximate point isn't shown as a pin
  contactPhone: '',
});

const Step = ({ id, n, title, kn, hint, children }) => (
  <section className="card form-step" id={`step-${id}`}>
    {title && (
      <h2 className="form-step-title">
        <span className="step-badge">{n}</span> {title} <small className="kn">{kn}</small>
      </h2>
    )}
    {children}
    {hint && <p className="step-hint">{hint}</p>}
  </section>
);

const Field = ({ label, kn, children, help, required }) => (
  <label className="field">
    <span className="field-label">{label}{required && <b className="req">*</b>} {kn && <small className="kn">{kn}</small>}</span>
    {children}
    {help && <span className="help">{help}</span>}
  </label>
);

export default function PostProperty() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isEn, bi, tr } = useLang();
  const { districts, getDistrict, hotAreas } = useLocations();

  const [form, setForm] = useState(() => blankForm(user, params.get('category')));
  const [loading, setLoading] = useState(isEdit);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]); // {id, file, preview}
  const [existingVideo, setExistingVideo] = useState(null);
  const [newVideo, setNewVideo] = useState(null); // {file, preview}
  const [removeVideo, setRemoveVideo] = useState(false);
  const [focus, setFocus] = useState(null);
  const [approxGeo, setApproxGeo] = useState(null); // taluk / district centre, used when no pin is dropped
  const [areaAuto, setAreaAuto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [passed, setPassed] = useState(() => new Set()); // optional sections the user moved past
  const [reached, setReached] = useState(() => new Set()); // sections already shown stay shown
  // User accounts: how many of their ads are available right now (agents and admins have no limit)
  const limited = !isEdit && hasPostLimit(user);
  const [quota, setQuota] = useState(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const imageInput = useRef(null);
  const videoInput = useRef(null);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/properties/${id}`)
      .then(({ data }) => {
        if (!data.property.isOwner) {
          toast.error('You can only edit your own ads');
          navigate(`/property/${id}`);
          return;
        }
        setForm(fromProperty(data.property));
        if (data.property.geoApprox) setApproxGeo(pointOf(data.property));
        setExistingImages(data.property.images || []);
        setExistingVideo(data.property.video?.url ? data.property.video : null);
        api
          .get(`/properties/${id}/contact`)
          .then((r) => setForm((f) => ({ ...f, contactPhone: r.data.phone || '' })))
          .catch(() => {});
      })
      .catch((err) => {
        toast.error(errMsg(err));
        navigate('/my-ads');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  useEffect(() => {
    if (!limited) return;
    api
      .get('/properties/quota')
      .then((r) => setQuota(r.data))
      .catch(() => setQuota({ canPost: true })); // the server checks again when the ad is posted
  }, [limited]);

  // free object URLs
  const previews = useRef([]);
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setFarm = (k, v) => setForm((f) => ({ ...f, farm: { ...f.farm, [k]: v } }));
  const toggleIn = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const isLand = LAND_CATEGORIES.includes(form.category);
  const isFarm = FARM_CATEGORIES.includes(form.category);
  const showBhk = BHK_ALLOWED.includes(form.category);
  const district = getDistrict(form.district);
  const totalImages = existingImages.length + newImages.length;
  // a listing being edited may still have a category that is no longer offered
  const categoryChoices = !form.category || isOffered(form.category) ? CATEGORIES : [...CATEGORIES, CATEGORY_MAP[form.category]];

  const priceLabel = { sale: 'Total price', rent: 'Monthly rent', lease: 'Lease (bhogya) amount' }[form.listingType];
  const priceKn = { sale: 'ಒಟ್ಟು ಬೆಲೆ', rent: 'ತಿಂಗಳ ಬಾಡಿಗೆ', lease: 'ಭೋಗ್ಯದ ಮೊತ್ತ' }[form.listingType];

  // ---- One section at a time: the next section appears once this one's required fields are filled.
  // Sections with only optional fields have a "Next" button instead.
  const flow = [
    { key: 'type', done: Boolean(form.category) && (!BHK_REQUIRED.includes(form.category) || Boolean(form.bhk)) },
    { key: 'price', done: Number(form.price) > 0 && Number(form.areaValue) > 0 && Boolean(form.dimLength) === Boolean(form.dimBreadth) },
    ...(form.category && !isLand ? [{ key: 'building', done: passed.has('building'), optional: true }] : []),
    ...(isFarm ? [{ key: 'farm', done: passed.has('farm'), optional: true }] : []),
    { key: 'about', done: form.title.trim().length >= 5 },
    { key: 'location', done: Boolean(form.district && form.taluk && form.locality.trim().length >= 2 && PINCODE_RX.test(form.pincode)) },
    { key: 'media', done: totalImages >= MIN_IMAGES },
    { key: 'contact', done: true },
  ];
  const firstOpen = flow.findIndex((s) => !s.done);
  const autoShown = flow.slice(0, firstOpen === -1 ? flow.length : firstOpen + 1).map((s) => s.key);
  const frontier = isEdit || firstOpen === -1 ? null : flow[firstOpen];
  const shown = (key) => isEdit || autoShown.includes(key) || reached.has(key);
  const autoKey = autoShown.join(',');
  useEffect(() => {
    setReached((prev) => (autoKey.split(',').every((k) => prev.has(k)) ? prev : new Set([...prev, ...autoKey.split(',')])));
  }, [autoKey]);

  const numbered = flow.filter((s) => s.key !== 'type' && shown(s.key)).map((s) => s.key);
  const stepNo = (key) => (isEn ? String(numbered.indexOf(key) + 1) : knNumber(numbered.indexOf(key) + 1));
  const hintFor = (key, text) => (frontier?.key === key && !frontier.optional ? text : null);

  const goNext = (key) => {
    setPassed((p) => new Set(p).add(key));
    const next = flow[flow.findIndex((s) => s.key === key) + 1]?.key;
    if (next) {
      requestAnimationFrame(() => document.getElementById(`step-${next}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };
  const nextButton = (step) =>
    !isEdit && !passed.has(step) ? (
      <div className="step-next">
        <button type="button" className="btn btn-primary" onClick={() => goNext(step)}>
          <span>Next<span className="kn kn-sep">ಮುಂದೆ</span></span> <FaArrowRight />
        </button>
      </div>
    ) : null;

  const onCategory = (value) => {
    setForm((f) => ({
      ...f,
      category: value,
      areaUnit: !f.areaValue ? (value === 'agricultural' ? 'acre' : 'sqft') : f.areaUnit,
      bhk: BHK_ALLOWED.includes(value) ? f.bhk : '',
    }));
  };

  // the hot area the location fields currently match, if any
  const hotArea = hotAreas.find((a) => a.district === form.district && a.name === form.locality && a.pincode === form.pincode);

  const onHotArea = (a) => {
    setForm((f) => ({ ...f, district: a.district, taluk: a.taluk, locality: a.name, pincode: a.pincode }));
    setApproxGeo({ lat: a.lat, lng: a.lng });
    setFocus({ lat: a.lat, lng: a.lng, zoom: 14 });
  };

  const onDistrict = (name) => {
    // a locality and pincode filled in from a hot area belong to the old district
    setForm((f) => ({ ...f, district: name, taluk: '', ...(hotArea ? { locality: '', pincode: '' } : {}) }));
    const d = getDistrict(name);
    setApproxGeo(d ? { lat: d.lat, lng: d.lng } : null);
    if (d) setFocus({ lat: d.lat, lng: d.lng, zoom: 11 });
  };

  const onTaluk = async (taluk) => {
    set('taluk', taluk);
    if (!taluk || !district) return;
    setApproxGeo({ lat: district.lat, lng: district.lng });
    try {
      const [r] = await geocode(`${taluk}, ${district.name}, Karnataka`, 1);
      if (r) {
        setApproxGeo({ lat: r.lat, lng: r.lng });
        setFocus({ lat: r.lat, lng: r.lng, zoom: 13 });
      }
    } catch {
      /* ignore: the district centre is used */
    }
  };

  const onDims = (k, v) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      const L = Number(next.dimLength);
      const B = Number(next.dimBreadth);
      if (L > 0 && B > 0 && (areaAuto || !f.areaValue) && next.areaUnit === 'sqft') {
        next.areaValue = String(L * B);
        setAreaAuto(true);
      }
      return next;
    });
  };

  const addImages = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const room = MAX_IMAGES - totalImages;
    if (room <= 0) return toast.error(`Maximum ${MAX_IMAGES} photos allowed`);
    if (files.length > room) toast(`Only ${room} more photo(s) allowed — extra photos skipped`);
    setProcessing(true);
    const accepted = [];
    for (const file of files.slice(0, room)) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        toast.error(`${file.name}: only JPG, PNG or WebP photos`);
        continue;
      }
      const small = await compressImage(file);
      if (fileSizeMB(small) > MAX_IMAGE_MB) {
        toast.error(`${file.name} is larger than ${MAX_IMAGE_MB} MB`);
        continue;
      }
      const preview = URL.createObjectURL(small);
      previews.current.push(preview);
      accepted.push({ id: `${Date.now()}-${Math.random()}`, file: small, preview });
    }
    setNewImages((list) => [...list, ...accepted].slice(0, MAX_IMAGES - existingImages.length));
    setProcessing(false);
  };

  const addVideo = (file) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) return toast.error('Please choose a video file (MP4 / MOV / WebM)');
    if (fileSizeMB(file) > MAX_VIDEO_MB) return toast.error(`Video must be under ${MAX_VIDEO_MB} MB`);
    const preview = URL.createObjectURL(file);
    previews.current.push(preview);
    setNewVideo({ file, preview });
  };

  const suggestTitle = () => {
    if (!form.category) return;
    const bhk = showBhk && form.bhk ? `${BHK_MAP[form.bhk].label} ` : '';
    const size = isLand && form.dimLength && form.dimBreadth
      ? `${form.dimLength}x${form.dimBreadth} `
      : form.category === 'agricultural' && form.areaValue
        ? `${form.areaValue} ${AREA_UNIT_MAP[form.areaUnit].en.toLowerCase()} `
        : '';
    const where = form.locality || form.taluk || form.district || 'Karnataka';
    const what = CATEGORY_MAP[form.category].en.split(' / ')[0].toLowerCase();
    set('title', `${size}${bhk}${what} for ${form.listingType} in ${where}`.replace(/\s+/g, ' ').trim());
  };

  const validate = () => {
    if (!form.category) return 'Choose the property type';
    if (showBhk && BHK_REQUIRED.includes(form.category) && !form.bhk) return 'Select BHK type (1RK, 1BHK, 2BHK…)';
    if (!(Number(form.areaValue) > 0)) return 'Enter the area / extent';
    if ((form.dimLength && !form.dimBreadth) || (!form.dimLength && form.dimBreadth)) return 'Enter both length and breadth';
    if (!(Number(form.price) > 0)) return `Enter the ${priceLabel.toLowerCase()}`;
    if (form.title.trim().length < 5) return 'Add a title (at least 5 characters)';
    if (!form.district) return 'Select the district';
    if (!form.taluk) return 'Select the taluk';
    if (form.locality.trim().length < 2) return 'Enter the locality / village';
    if (!form.pincode) return 'Enter the 6-digit pincode';
    if (!PINCODE_RX.test(form.pincode)) return 'Enter a valid Karnataka pincode (starts with 56 to 59)';
    if (user.role === 'admin' && !form.contactPhone && !user.phone) return 'Add a mobile number: buyers can only call for your ads';
    if (totalImages < MIN_IMAGES) return `Add at least ${MIN_IMAGES} photos`;
    if (totalImages > MAX_IMAGES) return `Maximum ${MAX_IMAGES} photos`;
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }
    const point = form.geo || approxGeo;
    const payload = {
      listingType: form.listingType,
      category: form.category,
      bhk: showBhk ? form.bhk || undefined : undefined,
      title: form.title,
      description: form.description,
      price: Number(form.price),
      priceNegotiable: form.priceNegotiable,
      deposit: form.listingType === 'rent' && form.deposit ? Number(form.deposit) : undefined,
      area: { value: Number(form.areaValue), unit: form.areaUnit },
      dimensions: form.dimLength && form.dimBreadth ? { length: Number(form.dimLength), breadth: Number(form.dimBreadth) } : undefined,
      constructionStatus: isLand ? undefined : form.constructionStatus,
      ageYears: isLand || form.ageYears === '' ? undefined : Number(form.ageYears),
      furnishing: isLand ? undefined : form.furnishing || undefined,
      facing: form.facing || undefined,
      bathrooms: isLand || form.bathrooms === '' ? undefined : Number(form.bathrooms),
      floor: isLand ? undefined : form.floor,
      parking: isLand ? false : form.parking,
      amenities: isLand ? [] : form.amenities,
      farm: isFarm ? form.farm : undefined,
      location: { district: form.district, taluk: form.taluk, locality: form.locality, address: form.address, pincode: form.pincode },
      geo: point ? { lat: point.lat, lng: point.lng } : undefined, // no pin: the server uses the district centre
      geoApprox: !form.geo,
      contactPhone: form.contactPhone || undefined,
      keepImages: existingImages.map((i) => i.filename || i.url),
      removeVideo,
    };

    const fd = new FormData();
    fd.append('data', JSON.stringify(payload));
    newImages.forEach((img) => fd.append('images', img.file));
    if (newVideo) fd.append('video', newVideo.file);

    setSaving(true);
    setProgress(0);
    try {
      const config = { onUploadProgress: (ev) => ev.total && setProgress(Math.round((ev.loaded * 100) / ev.total)) };
      const { data } = isEdit ? await api.put(`/properties/${id}`, fd, config) : await api.post('/properties', fd, config);
      toast.success(isEdit ? bi('Ad updated', 'ಬದಲಾವಣೆ ಉಳಿಸಲಾಗಿದೆ') : `${tr('Congratulations!', 'ಅಭಿನಂದನೆಗಳು!')} Your ad is live 🎉`, { duration: 4000 });
      navigate(`/property/${data.property._id}`);
    } catch (err) {
      if (errCode(err) === 'POST_LIMIT') setLimitOpen(true);
      else toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const areaHint = useMemo(() => {
    const v = Number(form.areaValue);
    if (!v) return '';
    const sqft = v * AREA_UNIT_MAP[form.areaUnit].factor;
    const parts = [`≈ ${Math.round(sqft).toLocaleString('en-IN')} sq.ft`];
    if (sqft >= 1089) parts.push(acreGunta(sqft));
    return parts.join(' · ');
  }, [form.areaValue, form.areaUnit]);

  if (loading || (limited && !quota)) return <Loader full />;

  if (limited && !quota.canPost) {
    return (
      <div className="container post">
        <div className="post-head">
          <h1>Post your property <small className="kn">ನಿಮ್ಮ ಆಸ್ತಿಯನ್ನು ಸೇರಿಸಿ</small></h1>
        </div>
        <div className="card"><PostLimit /></div>
      </div>
    );
  }

  return (
    <div className="container post">
      <div className="post-head">
        <h1>{isEdit ? 'Edit your ad' : 'Post your property'} <small className="kn">{isEdit ? 'ಜಾಹೀರಾತು ತಿದ್ದು' : 'ನಿಮ್ಮ ಆಸ್ತಿಯನ್ನು ಸೇರಿಸಿ'}</small></h1>
        <p className="muted">Free for everyone: home owners, farmers, builders and agents. Fields marked * are required.</p>
        {limited && quota.limit && (
          <p className="help">User account: {quota.used} of {USER_POST_LIMIT} ads used. Agents can post without a limit.</p>
        )}
        <QuoteBanner variant="strip" start={1} />
      </div>

      <form className="post-form" onSubmit={submit} noValidate>
        <Step id="type" hint={hintFor('type', form.category ? bi('Select the BHK type to continue', 'ಮುಂದುವರಿಸಲು BHK ಆಯ್ಕೆಮಾಡಿ') : bi('Choose the property type to continue', 'ಆಸ್ತಿಯ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ'))}>
          <div className="segmented segmented-lg">
            {LISTING_TYPES.map((t) => (
              <button type="button" key={t.value} className={form.listingType === t.value ? 'on' : ''} onClick={() => set('listingType', t.value)}>
                For {t.en} <small className="kn">{t.kn}</small>
              </button>
            ))}
          </div>
          <div className="cat-pick">
            {categoryChoices.map(({ value, en, kn, icon: Icon }) => (
              <button type="button" key={value} className={`cat-pick-item cat-${value} ${form.category === value ? 'on' : ''}`} onClick={() => onCategory(value)}>
                <Icon /> <span>{en}</span> <small className="kn">{kn}</small>
              </button>
            ))}
          </div>
          {showBhk && (
            <Field label="BHK / configuration" kn="ಮನೆ ಪ್ರಕಾರ" required={BHK_REQUIRED.includes(form.category)}>
              <div className="chips">
                {BHK_TYPES.map((b) => (
                  <button type="button" key={b.value} className={`chip ${form.bhk === b.value ? 'on' : ''}`} onClick={() => set('bhk', form.bhk === b.value ? '' : b.value)}>
                    {b.label}
                  </button>
                ))}
              </div>
            </Field>
          )}
        </Step>

        {shown('price') && (
          <Step id="price" n={stepNo('price')} title="Size & price" kn="ಅಳತೆ ಮತ್ತು ಬೆಲೆ" hint={hintFor('price', bi('Enter the area and price to continue', 'ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಬೆಲೆ ತುಂಬಿ'))}>
            <div className="form-grid">
              <Field label={isFarm ? 'Total land extent' : 'Area'} kn="ವಿಸ್ತೀರ್ಣ" required help={areaHint}>
                <div className="input-row">
                  <input className="input" type="number" min="0" step="any" value={form.areaValue}
                    onChange={(e) => { set('areaValue', e.target.value); setAreaAuto(false); }} placeholder={isFarm ? 'e.g. 5' : 'e.g. 1200'} />
                  <select className="input" value={form.areaUnit} onChange={(e) => set('areaUnit', e.target.value)} aria-label="Area unit">
                    {AREA_UNITS.map((u) => <option key={u.value} value={u.value}>{bi(u.en, u.kn)}</option>)}
                  </select>
                </div>
              </Field>
              {form.category !== 'agricultural' && (
                <Field label="Site dimensions (feet)" kn="ಉದ್ದ × ಅಗಲ" help="e.g. 30 × 40 site. Area is calculated automatically.">
                  <div className="input-row">
                    <input className="input" type="number" min="0" placeholder="Length" value={form.dimLength} onChange={(e) => onDims('dimLength', e.target.value)} />
                    <span className="muted">×</span>
                    <input className="input" type="number" min="0" placeholder="Breadth" value={form.dimBreadth} onChange={(e) => onDims('dimBreadth', e.target.value)} />
                  </div>
                </Field>
              )}
            </div>
            {isFarm && <p className="help farm-tip">🌾 Tip for farmers: 1 acre = 40 gunta = 100 cents = 43,560 sq.ft. You can enter 2.5 acre or 100 gunta — both work.</p>}

            <div className="form-grid">
              <Field label={`${priceLabel} (₹)`} kn={priceKn} required help={form.price ? `${formatPrice(form.price)}${form.listingType === 'rent' ? ' per month' : ''}` : ''}>
                <input className="input" type="number" min="1" inputMode="numeric" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="e.g. 4500000" />
              </Field>
              {form.listingType === 'rent' && (
                <Field label="Security deposit (₹)" kn="ಮುಂಗಡ ಠೇವಣಿ" help={form.deposit ? formatPrice(form.deposit) : ''}>
                  <input className="input" type="number" min="0" inputMode="numeric" value={form.deposit} onChange={(e) => set('deposit', e.target.value)} />
                </Field>
              )}
              <label className="check">
                <input type="checkbox" checked={form.priceNegotiable} onChange={(e) => set('priceNegotiable', e.target.checked)} />
                Price negotiable <small className="kn">ಚೌಕಾಸಿ ಸಾಧ್ಯ</small>
              </label>
            </div>
          </Step>
        )}

        {!isLand && form.category && shown('building') && (
          <Step id="building" n={stepNo('building')} title="Building details" kn="ಕಟ್ಟಡದ ವಿವರಗಳು">
            <div className="form-grid">
              <Field label="Construction status" kn="ಸ್ಥಿತಿ">
                <select className="input" value={form.constructionStatus} onChange={(e) => set('constructionStatus', e.target.value)}>
                  <option value="ready">{bi('Ready to move', 'ವಾಸಕ್ಕೆ ಸಿದ್ಧ')}</option>
                  <option value="under_construction">{bi('Under construction', 'ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿ')}</option>
                </select>
              </Field>
              {form.constructionStatus === 'ready' && (
                <Field label="Property age (years)" kn="ಕಟ್ಟಡದ ವಯಸ್ಸು" help="0 for a brand-new building">
                  <input className="input" type="number" min="0" max="200" value={form.ageYears} onChange={(e) => set('ageYears', e.target.value)} />
                </Field>
              )}
              <Field label="Furnishing" kn="ಪೀಠೋಪಕರಣ">
                <select className="input" value={form.furnishing} onChange={(e) => set('furnishing', e.target.value)}>
                  <option value="">Select</option>
                  {FURNISHING.map((f) => <option key={f.value} value={f.value}>{bi(f.en, f.kn)}</option>)}
                </select>
              </Field>
              <Field label="Bathrooms" kn="ಸ್ನಾನಗೃಹಗಳು">
                <input className="input" type="number" min="0" max="50" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
              </Field>
              <Field label="Floor" kn="ಮಹಡಿ" help="e.g. Ground, 2 of 5">
                <input className="input" value={form.floor} maxLength={30} onChange={(e) => set('floor', e.target.value)} />
              </Field>
              <label className="check">
                <input type="checkbox" checked={form.parking} onChange={(e) => set('parking', e.target.checked)} />
                Parking available <small className="kn">ವಾಹನ ನಿಲುಗಡೆ</small>
              </label>
            </div>
            <Field label="Amenities" kn="ಸೌಲಭ್ಯಗಳು">
              <div className="chips chips-sm">
                {AMENITIES.map((a) => (
                  <button type="button" key={a.value} className={`chip ${form.amenities.includes(a.value) ? 'on' : ''}`} onClick={() => set('amenities', toggleIn(form.amenities, a.value))}>
                    {a.en}
                  </button>
                ))}
              </div>
            </Field>
            {nextButton('building')}
          </Step>
        )}

        {isFarm && shown('farm') && (
          <Step id="farm" n={stepNo('farm')} title="Farm land details" kn="ಕೃಷಿ ಭೂಮಿಯ ವಿವರ">
            <Field label="Water source" kn="ನೀರಿನ ಮೂಲ">
              <div className="chips chips-sm">
                {WATER_SOURCES.map((w) => (
                  <button type="button" key={w.value} className={`chip ${form.farm.waterSource.includes(w.value) ? 'on' : ''}`} onClick={() => setFarm('waterSource', toggleIn(form.farm.waterSource, w.value))}>
                    {w.en} <small className="kn">{w.kn}</small>
                  </button>
                ))}
              </div>
            </Field>
            <div className="form-grid">
              <Field label="Soil type" kn="ಮಣ್ಣಿನ ಪ್ರಕಾರ">
                <select className="input" value={form.farm.soilType} onChange={(e) => setFarm('soilType', e.target.value)}>
                  <option value="">Select</option>
                  {SOIL_TYPES.map((s) => <option key={s.value} value={s.value}>{bi(s.en, s.kn)}</option>)}
                </select>
              </Field>
              <Field label="Crops grown" kn="ಬೆಳೆಗಳು" help="e.g. Coconut, arecanut, ragi">
                <input className="input" value={form.farm.crops} maxLength={200} onChange={(e) => setFarm('crops', e.target.value)} />
              </Field>
              <Field label="Survey number" kn="ಸರ್ವೆ ನಂಬರ್">
                <input className="input" value={form.farm.surveyNumber} maxLength={50} onChange={(e) => setFarm('surveyNumber', e.target.value)} placeholder="e.g. 123/2A" />
              </Field>
            </div>
            <div className="checks">
              <label className="check"><input type="checkbox" checked={form.farm.rtcAvailable} onChange={(e) => setFarm('rtcAvailable', e.target.checked)} /> RTC / Pahani available <small className="kn">ಪಹಣಿ ಲಭ್ಯ</small></label>
              <label className="check"><input type="checkbox" checked={form.farm.roadAccess} onChange={(e) => setFarm('roadAccess', e.target.checked)} /> Road access <small className="kn">ರಸ್ತೆ ಸಂಪರ್ಕ</small></label>
              <label className="check"><input type="checkbox" checked={form.farm.electricity} onChange={(e) => setFarm('electricity', e.target.checked)} /> Electricity / pump-set connection <small className="kn">ವಿದ್ಯುತ್</small></label>
            </div>
            {nextButton('farm')}
          </Step>
        )}

        {shown('about') && (
          <Step id="about" n={stepNo('about')} title="Title & description" kn="ಶೀರ್ಷಿಕೆ ಮತ್ತು ವಿವರಣೆ" hint={hintFor('about', bi('Add a title to continue', 'ಮುಂದುವರಿಸಲು ಶೀರ್ಷಿಕೆ ಸೇರಿಸಿ'))}>
            <Field label="Ad title" kn="ಶೀರ್ಷಿಕೆ" required>
              <div className="input-row">
                <input className="input" value={form.title} maxLength={120} onChange={(e) => set('title', e.target.value)} placeholder="e.g. 2 BHK flat for sale in Vijayanagar" />
                <button type="button" className="btn btn-outline btn-sm" onClick={suggestTitle} title="Suggest a title"><FaMagic /> Suggest</button>
              </div>
            </Field>
            <Field label="Description (optional)" kn="ವಿವರಣೆ (ಕನ್ನಡ ಅಥವಾ English)" help={`${form.description.length}/5000 — mention Khata type, approvals, water, nearby schools / bus stand…`}>
              <textarea className="input" rows={5} maxLength={5000} value={form.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
            <Field label="Facing" kn="ದಿಕ್ಕು">
              <div className="chips chips-sm">
                {FACING.map((f) => (
                  <button type="button" key={f.value} className={`chip ${form.facing === f.value ? 'on' : ''}`} onClick={() => set('facing', form.facing === f.value ? '' : f.value)}>
                    {f.en} <small className="kn">{f.kn}</small>
                  </button>
                ))}
              </div>
            </Field>
          </Step>
        )}

        {shown('location') && (
          <Step id="location" n={stepNo('location')} title="Location" kn="ಸ್ಥಳ" hint={hintFor('location', bi('Fill in the district, taluk, locality and pincode to continue', 'ಜಿಲ್ಲೆ, ತಾಲ್ಲೂಕು, ಊರು ಮತ್ತು ಪಿನ್ ಕೋಡ್ ತುಂಬಿ'))}>
            <div className="hot-pick">
              <span className="field-label">Hot cities &amp; areas <small className="kn">ಜನಪ್ರಿಯ ಪ್ರದೇಶಗಳು</small></span>
              <p className="help">Tap your area and everything below is filled in, pincode too. Not listed? Fill in the boxes yourself.</p>
              <HotAreas selected={hotArea ? [hotArea.id] : []} onPick={onHotArea} />
            </div>
            <div className="form-grid">
              <Field label="District" kn="ಜಿಲ್ಲೆ" required>
                <select className="input" value={form.district} onChange={(e) => onDistrict(e.target.value)}>
                  <option value="">Select district</option>
                  {districts.map((d) => <option key={d.name} value={d.name}>{bi(d.name, d.kn)}</option>)}
                </select>
              </Field>
              <Field label="Taluk" kn="ತಾಲ್ಲೂಕು" required>
                <select className="input" value={form.taluk} disabled={!district} onChange={(e) => onTaluk(e.target.value)}>
                  <option value="">{district ? 'Select taluk' : 'Select district first'}</option>
                  {district?.taluks.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Locality / village" kn="ಬಡಾವಣೆ / ಗ್ರಾಮ" required>
                <input className="input" value={form.locality} maxLength={100} onChange={(e) => set('locality', e.target.value)} placeholder="e.g. Kuvempunagar / Hosahalli village" />
              </Field>
              <Field
                label="Pincode" kn="ಪಿನ್ ಕೋಡ್" required
                help={form.pincode.length === 6 && !PINCODE_RX.test(form.pincode) ? 'Karnataka pincodes start with 56, 57, 58 or 59' : 'Buyers can search by pincode'}
              >
                <input className="input" value={form.pincode} maxLength={6} inputMode="numeric" placeholder="e.g. 570023" onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))} />
              </Field>
            </div>
            <Field label="Address / landmark" kn="ವಿಳಾಸ / ಹೆಗ್ಗುರುತು">
              <input className="input" value={form.address} maxLength={300} onChange={(e) => set('address', e.target.value)} placeholder="Near temple / bus stand / school" />
            </Field>
            <div className="field">
              <span className="field-label">Pin the exact location (optional) <small className="kn">ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ</small></span>
              <span className="help">
                Helps buyers searching “within 5 km of me”. If you skip it, the taluk area is shown instead.
                {form.geo && (
                  <>
                    {' '}
                    <button type="button" className="link-btn" onClick={() => set('geo', null)}>Remove pin</button>
                  </>
                )}
              </span>
              <LocationPicker value={form.geo} onChange={(g) => set('geo', { lat: g.lat, lng: g.lng })} focus={focus} height={300} />
            </div>
          </Step>
        )}

        {shown('media') && (
          <Step id="media" n={stepNo('media')} title="Photos & video" kn="ಫೋಟೋಗಳು ಮತ್ತು ವೀಡಿಯೊ" hint={hintFor('media', bi(`Add at least ${MIN_IMAGES} photos to continue`, `ಕನಿಷ್ಠ ${knNumber(MIN_IMAGES)} ಫೋಟೋ ಸೇರಿಸಿ`))}>
            <div className="media-head">
              <strong>
                Photos<b className="req">*</b>{' '}
                <span className={totalImages >= MAX_IMAGES ? 'text-red' : 'muted'}>{totalImages}/{MAX_IMAGES}</span>
              </strong>
              <span className="help">At least {MIN_IMAGES} photos. The first one is the cover. JPG / PNG / WebP, up to {MAX_IMAGE_MB} MB each.</span>
            </div>
            <div className="media-grid">
              {existingImages.map((img, i) => (
                <div className="media-item" key={img.url}>
                  <img src={mediaUrl(img.url)} alt="" />
                  {i === 0 && <span className="media-cover"><FaStar /> Cover</span>}
                  <button type="button" className="media-remove" onClick={() => setExistingImages((l) => l.filter((x) => x !== img))} aria-label="Remove photo"><FaTimes /></button>
                </div>
              ))}
              {newImages.map((img, i) => (
                <div className="media-item" key={img.id}>
                  <img src={img.preview} alt="" />
                  {existingImages.length === 0 && i === 0 && <span className="media-cover"><FaStar /> Cover</span>}
                  <button type="button" className="media-remove" onClick={() => setNewImages((l) => l.filter((x) => x.id !== img.id))} aria-label="Remove photo"><FaTimes /></button>
                </div>
              ))}
              {totalImages < MAX_IMAGES && (
                <button
                  type="button"
                  className="media-add"
                  onClick={() => imageInput.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); addImages(e.dataTransfer.files); }}
                  disabled={processing}
                >
                  <FaCamera />
                  <span>{processing ? 'Processing…' : 'Add photos'}</span>
                  <small className="kn">ಫೋಟೋ ಸೇರಿಸಿ</small>
                </button>
              )}
            </div>
            <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addImages(e.target.files); e.target.value = ''; }} />

            <div className="media-head" style={{ marginTop: 20 }}>
              <strong>Video <span className="muted">(optional, 1 max)</span></strong>
              <span className="help">A short walkthrough helps buyers a lot. MP4 / MOV / WebM, up to {MAX_VIDEO_MB} MB.</span>
            </div>
            {newVideo || (existingVideo && !removeVideo) ? (
              <div className="video-preview">
                <video src={newVideo ? newVideo.preview : mediaUrl(existingVideo.url)} controls preload="metadata" />
                <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => { if (newVideo) setNewVideo(null); else setRemoveVideo(true); }}>
                  <FaTimes /> Remove video
                </button>
              </div>
            ) : (
              <button type="button" className="media-add media-add-wide" onClick={() => videoInput.current?.click()}>
                <FaVideo /> <span>Add one video</span> <small className="kn">ವೀಡಿಯೊ ಸೇರಿಸಿ</small>
              </button>
            )}
            <input ref={videoInput} type="file" accept="video/mp4,video/quicktime,video/webm,video/*" hidden onChange={(e) => { addVideo(e.target.files?.[0]); e.target.value = ''; }} />
          </Step>
        )}

        {shown('contact') && (
          <>
            <Step id="contact" n={stepNo('contact')} title="Contact" kn="ಸಂಪರ್ಕ">
              <Field label="Mobile number shown to logged-in buyers" kn="ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" help={user.role === 'admin' ? 'Buyers call this number. In-app chat is off for ads posted by the admin.' : 'Only visible to logged-in users. Leave empty to use your profile number.'}>
                <div className="input-row">
                  <span className="input-prefix">+91</span>
                  <input className="input" value={form.contactPhone} maxLength={10} inputMode="tel" onChange={(e) => set('contactPhone', e.target.value.replace(/\D/g, ''))} placeholder="98XXXXXXXX" />
                </div>
              </Field>
            </Step>

            <div className="post-submit">
              {saving && (
                <div className="progress" aria-label="Upload progress">
                  <span style={{ width: `${progress}%` }} />
                  <em>{progress < 100 ? `Uploading ${progress}%` : 'Saving…'}</em>
                </div>
              )}
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={saving || processing}>
                {saving ? 'Please wait…' : isEdit ? bi('Save changes', 'ಉಳಿಸಿ') : bi('Post my ad', 'ಜಾಹೀರಾತು ಪ್ರಕಟಿಸಿ')}
              </button>
              <p className="help center">{tr('Your ad will be visible to everyone right away. Good luck!', <span className="kn">ನಿಮ್ಮ ಜಾಹೀರಾತು ತಕ್ಷಣ ಎಲ್ಲರಿಗೂ ಕಾಣಿಸುತ್ತದೆ. ಶುಭವಾಗಲಿ!</span>)}</p>
            </div>
          </>
        )}
      </form>

      <Modal open={limitOpen} onClose={() => setLimitOpen(false)} title={bi('Agent account', 'ಏಜೆಂಟ್ ಖಾತೆ')}>
        <PostLimit onSwitched={() => setLimitOpen(false)} />
      </Modal>
    </div>
  );
}

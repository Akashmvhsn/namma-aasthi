import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaCamera, FaVideo, FaTimes, FaMagic, FaStar } from 'react-icons/fa';
import api, { errMsg, mediaUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocations } from '../hooks/useLocations.js';
import LocationPicker from '../components/LocationPicker.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import { Loader } from '../components/Common.jsx';
import { geocode } from '../utils/geo.js';
import { compressImage, fileSizeMB } from '../utils/media.js';
import { acreGunta, formatPrice } from '../utils/format.js';
import {
  AMENITIES, AREA_UNITS, AREA_UNIT_MAP, BHK_ALLOWED, BHK_MAP, BHK_REQUIRED, BHK_TYPES, CATEGORIES, CATEGORY_MAP,
  FACING, FARM_CATEGORIES, FURNISHING, LAND_CATEGORIES, LAND_CONVERSION, LISTING_TYPES, MAX_IMAGES,
  MAX_IMAGE_MB, MAX_VIDEO_MB, SOIL_TYPES, WATER_SOURCES,
} from '../data/constants.js';

const blankFarm = {
  waterSource: [], soilType: '', crops: '', roadAccess: false, electricity: false,
  surveyNumber: '', rtcAvailable: false, landConversion: 'agricultural',
};

const blankForm = (user, category) => ({
  listingType: 'sale',
  category: CATEGORY_MAP[category] ? category : 'apartment',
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

const fromProperty = (p) => ({
  listingType: p.listingType,
  category: p.category,
  bhk: p.bhk || '',
  title: p.title,
  description: p.description,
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
  geo: p.geo?.coordinates ? { lat: p.geo.coordinates[1], lng: p.geo.coordinates[0] } : null,
  contactPhone: '',
});

const Step = ({ n, title, kn, children }) => (
  <section className="card form-step">
    <h2 className="form-step-title">
      <span className="step-badge">{n}</span> {title} <small className="kn">{kn}</small>
    </h2>
    {children}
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
  const { districts, getDistrict } = useLocations();

  const [form, setForm] = useState(() => blankForm(user, params.get('category')));
  const [loading, setLoading] = useState(isEdit);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]); // {id, file, preview}
  const [existingVideo, setExistingVideo] = useState(null);
  const [newVideo, setNewVideo] = useState(null); // {file, preview}
  const [removeVideo, setRemoveVideo] = useState(false);
  const [focus, setFocus] = useState(null);
  const [areaAuto, setAreaAuto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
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

  const priceLabel = { sale: 'Expected price', rent: 'Monthly rent', lease: 'Lease (bhogya) amount' }[form.listingType];
  const priceKn = { sale: 'ನಿರೀಕ್ಷಿತ ಬೆಲೆ', rent: 'ತಿಂಗಳ ಬಾಡಿಗೆ', lease: 'ಭೋಗ್ಯದ ಮೊತ್ತ' }[form.listingType];

  const onCategory = (value) => {
    setForm((f) => ({
      ...f,
      category: value,
      areaUnit: !f.areaValue ? (value === 'agricultural' ? 'acre' : 'sqft') : f.areaUnit,
      bhk: BHK_ALLOWED.includes(value) ? f.bhk : '',
    }));
  };

  const onDistrict = (name) => {
    setForm((f) => ({ ...f, district: name, taluk: '' }));
    const d = getDistrict(name);
    if (d) setFocus({ lat: d.lat, lng: d.lng, zoom: 11 });
  };

  const onTaluk = async (taluk) => {
    set('taluk', taluk);
    if (!taluk || !district) return;
    try {
      const [r] = await geocode(`${taluk}, ${district.name}, Karnataka`, 1);
      if (r) setFocus({ lat: r.lat, lng: r.lng, zoom: 13 });
    } catch {
      /* ignore */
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
    if (form.title.trim().length < 5) return 'Add a title (at least 5 characters)';
    if (showBhk && BHK_REQUIRED.includes(form.category) && !form.bhk) return 'Select BHK type (1RK, 1BHK, 2BHK…)';
    if (!(Number(form.price) > 0)) return `Enter the ${priceLabel.toLowerCase()}`;
    if (!(Number(form.areaValue) > 0)) return 'Enter the area / extent';
    if ((form.dimLength && !form.dimBreadth) || (!form.dimLength && form.dimBreadth)) return 'Enter both length and breadth';
    if (form.description.trim().length < 20) return 'Description should be at least 20 characters';
    if (!form.district) return 'Select the district';
    if (!form.taluk) return 'Select the taluk';
    if (form.locality.trim().length < 2) return 'Enter the locality / village';
    if (form.pincode && !/^5[6-9]\d{4}$/.test(form.pincode)) return 'Enter a valid Karnataka pincode';
    if (!form.geo) return 'Drop a pin on the map for the exact location';
    if (totalImages < 1) return 'Add at least one photo';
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
      geo: { lat: form.geo.lat, lng: form.geo.lng },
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
      toast.success(isEdit ? 'Ad updated · ಬದಲಾವಣೆ ಉಳಿಸಲಾಗಿದೆ' : 'ಅಭಿನಂದನೆಗಳು! Your ad is live 🎉', { duration: 4000 });
      navigate(`/property/${data.property._id}`);
    } catch (err) {
      toast.error(errMsg(err));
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

  if (loading) return <Loader full />;

  return (
    <div className="container post">
      <div className="post-head">
        <h1>{isEdit ? 'Edit your ad' : 'Post your property'} <small className="kn">{isEdit ? 'ಜಾಹೀರಾತು ತಿದ್ದು' : 'ನಿಮ್ಮ ಆಸ್ತಿಯನ್ನು ಸೇರಿಸಿ'}</small></h1>
        <p className="muted">Free for everyone — home owners, builders and farmers. Fields marked * are required.</p>
        <QuoteBanner variant="strip" start={1} />
      </div>

      <form className="post-form" onSubmit={submit} noValidate>
        <Step n="೧" title="What are you posting?" kn="ನೀವು ಏನು ನೀಡುತ್ತಿದ್ದೀರಿ?">
          <div className="segmented segmented-lg">
            {LISTING_TYPES.map((t) => (
              <button type="button" key={t.value} className={form.listingType === t.value ? 'on' : ''} onClick={() => set('listingType', t.value)}>
                For {t.en} <small className="kn">{t.kn}</small>
              </button>
            ))}
          </div>
          <div className="cat-pick">
            {CATEGORIES.map(({ value, en, kn, icon: Icon }) => (
              <button type="button" key={value} className={`cat-pick-item ${form.category === value ? 'on' : ''}`} onClick={() => onCategory(value)}>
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

        <Step n="೨" title="Price & size" kn="ಬೆಲೆ ಮತ್ತು ಅಳತೆ">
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

          <div className="form-grid">
            <Field label={isFarm ? 'Total land extent' : 'Area'} kn="ವಿಸ್ತೀರ್ಣ" required help={areaHint}>
              <div className="input-row">
                <input className="input" type="number" min="0" step="any" value={form.areaValue}
                  onChange={(e) => { set('areaValue', e.target.value); setAreaAuto(false); }} placeholder={isFarm ? 'e.g. 5' : 'e.g. 1200'} />
                <select className="input" value={form.areaUnit} onChange={(e) => set('areaUnit', e.target.value)} aria-label="Area unit">
                  {AREA_UNITS.map((u) => <option key={u.value} value={u.value}>{u.en} · {u.kn}</option>)}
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
          {isFarm && <p className="help">🌾 Tip for farmers: 1 acre = 40 gunta = 100 cents = 43,560 sq.ft. You can enter 2.5 acre or 100 gunta — both work.</p>}
        </Step>

        {!isLand && (
          <Step n="೩" title="Building details" kn="ಕಟ್ಟಡದ ವಿವರಗಳು">
            <div className="form-grid">
              <Field label="Construction status" kn="ಸ್ಥಿತಿ">
                <select className="input" value={form.constructionStatus} onChange={(e) => set('constructionStatus', e.target.value)}>
                  <option value="ready">Ready to move · ವಾಸಕ್ಕೆ ಸಿದ್ಧ</option>
                  <option value="under_construction">Under construction · ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿ</option>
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
                  {FURNISHING.map((f) => <option key={f.value} value={f.value}>{f.en} · {f.kn}</option>)}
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
          </Step>
        )}

        {isFarm && (
          <Step n="🌾" title="Farm land details" kn="ಕೃಷಿ ಭೂಮಿಯ ವಿವರ">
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
                  {SOIL_TYPES.map((s) => <option key={s.value} value={s.value}>{s.en} · {s.kn}</option>)}
                </select>
              </Field>
              <Field label="Crops grown" kn="ಬೆಳೆಗಳು" help="e.g. Coconut, arecanut, ragi">
                <input className="input" value={form.farm.crops} maxLength={200} onChange={(e) => setFarm('crops', e.target.value)} />
              </Field>
              <Field label="Survey number" kn="ಸರ್ವೆ ನಂಬರ್">
                <input className="input" value={form.farm.surveyNumber} maxLength={50} onChange={(e) => setFarm('surveyNumber', e.target.value)} placeholder="e.g. 123/2A" />
              </Field>
              <Field label="Land status" kn="ಭೂ ಪರಿವರ್ತನೆ">
                <select className="input" value={form.farm.landConversion} onChange={(e) => setFarm('landConversion', e.target.value)}>
                  {LAND_CONVERSION.map((l) => <option key={l.value} value={l.value}>{l.en} · {l.kn}</option>)}
                </select>
              </Field>
            </div>
            <div className="checks">
              <label className="check"><input type="checkbox" checked={form.farm.rtcAvailable} onChange={(e) => setFarm('rtcAvailable', e.target.checked)} /> RTC / Pahani available <small className="kn">ಪಹಣಿ ಲಭ್ಯ</small></label>
              <label className="check"><input type="checkbox" checked={form.farm.roadAccess} onChange={(e) => setFarm('roadAccess', e.target.checked)} /> Road access <small className="kn">ರಸ್ತೆ ಸಂಪರ್ಕ</small></label>
              <label className="check"><input type="checkbox" checked={form.farm.electricity} onChange={(e) => setFarm('electricity', e.target.checked)} /> Electricity / pump-set connection <small className="kn">ವಿದ್ಯುತ್</small></label>
            </div>
          </Step>
        )}

        <Step n={isLand ? '೩' : '೪'} title="Title & description" kn="ಶೀರ್ಷಿಕೆ ಮತ್ತು ವಿವರಣೆ">
          <Field label="Ad title" kn="ಶೀರ್ಷಿಕೆ" required>
            <div className="input-row">
              <input className="input" value={form.title} maxLength={120} onChange={(e) => set('title', e.target.value)} placeholder="e.g. 2 BHK flat for sale in Vijayanagar" />
              <button type="button" className="btn btn-outline btn-sm" onClick={suggestTitle} title="Suggest a title"><FaMagic /> Suggest</button>
            </div>
          </Field>
          <Field label="Description" kn="ವಿವರಣೆ (ಕನ್ನಡ ಅಥವಾ English)" required help={`${form.description.length}/5000 — mention Khata type, approvals, water, nearby schools / bus stand…`}>
            <textarea className="input" rows={6} maxLength={5000} value={form.description} onChange={(e) => set('description', e.target.value)} />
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

        <Step n={isLand ? '೪' : '೫'} title="Location" kn="ಸ್ಥಳ">
          <div className="form-grid">
            <Field label="District" kn="ಜಿಲ್ಲೆ" required>
              <select className="input" value={form.district} onChange={(e) => onDistrict(e.target.value)}>
                <option value="">Select district</option>
                {districts.map((d) => <option key={d.name} value={d.name}>{d.name} · {d.kn}</option>)}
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
            <Field label="Pincode" kn="ಪಿನ್ ಕೋಡ್">
              <input className="input" value={form.pincode} maxLength={6} inputMode="numeric" onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))} />
            </Field>
          </div>
          <Field label="Address / landmark" kn="ವಿಳಾಸ / ಹೆಗ್ಗುರುತು">
            <input className="input" value={form.address} maxLength={300} onChange={(e) => set('address', e.target.value)} placeholder="Near temple / bus stand / school" />
          </Field>
          <div className="field">
            <span className="field-label">Pin the exact location on the map<b className="req">*</b> <small className="kn">ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ</small></span>
            <span className="help">Buyers use this for radius search (e.g. “within 5 km of me”).</span>
            <LocationPicker value={form.geo} onChange={(g) => set('geo', { lat: g.lat, lng: g.lng })} focus={focus} height={320} />
          </div>
        </Step>

        <Step n={isLand ? '೫' : '೬'} title="Photos & video" kn="ಫೋಟೋಗಳು ಮತ್ತು ವೀಡಿಯೊ">
          <div className="media-head">
            <strong>Photos <span className={totalImages >= MAX_IMAGES ? 'text-red' : 'muted'}>{totalImages}/{MAX_IMAGES}</span></strong>
            <span className="help">First photo is the cover. JPG / PNG / WebP, up to {MAX_IMAGE_MB} MB each.</span>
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

        <Step n={isLand ? '೬' : '೭'} title="Contact" kn="ಸಂಪರ್ಕ">
          <Field label="Mobile number shown to logged-in buyers" kn="ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" help={isEdit ? 'Leave empty to keep your profile number.' : 'Only visible to logged-in users. Leave empty to use chat only.'}>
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
            {saving ? 'Please wait…' : isEdit ? 'Save changes · ಉಳಿಸಿ' : 'Post my ad · ಜಾಹೀರಾತು ಪ್ರಕಟಿಸಿ'}
          </button>
          <p className="help center kn">ನಿಮ್ಮ ಜಾಹೀರಾತು ತಕ್ಷಣ ಎಲ್ಲರಿಗೂ ಕಾಣಿಸುತ್ತದೆ. ಶುಭವಾಗಲಿ!</p>
        </div>
      </form>
    </div>
  );
}

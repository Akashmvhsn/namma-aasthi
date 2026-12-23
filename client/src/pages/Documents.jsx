import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FaFileContract, FaVolumeUp, FaPause, FaPlay, FaStop, FaExternalLinkAlt, FaExclamationTriangle, FaRegFileAlt,
  FaMapMarkerAlt, FaShieldAlt, FaGlobe, FaChevronDown,
} from 'react-icons/fa';
import { useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { FeatureOff, Modal } from '../components/Common.jsx';
import DocPaper, { Mark } from '../components/DocPaper.jsx';
import PaymentNotice from '../components/PaymentNotice.jsx';
import { hasVoice, useSpeech } from '../hooks/useSpeech.js';
import { CATEGORIES, canonicalCategory } from '../data/constants.js';
import { GUIDE_TABS, NOTES, OFFICIAL_SITES, RED_FLAGS, documentsFor } from '../data/documents.js';
import { SAMPLES } from '../data/docSamples.js';

/*
 * /documents?for=sale|rent|lease&type=<category>: what to check before paying for a property in Karnataka,
 * with sample papers and a long note that can be read aloud in Kannada or English.
 */

const CHECKS_KEY = 'na_doc_checks';
const readChecks = () => {
  try {
    return JSON.parse(localStorage.getItem(CHECKS_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const SHOWN_PARAS = 3; // the note opens with this many paragraphs
const T = {
  listen: { kn: 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ', en: 'Listen in English' },
  where: { kn: 'ಎಲ್ಲಿ ಸಿಗುತ್ತದೆ', en: 'Where to get it' },
  check: { kn: 'ಏನು ಪರಿಶೀಲಿಸಬೇಕು', en: 'What to check' },
  when: { kn: 'ಯಾವಾಗ ಬೇಕು', en: 'When it applies' },
};

const fromParams = (params) => {
  const type = canonicalCategory(params.get('type'));
  return {
    tab: GUIDE_TABS.some((t) => t.value === params.get('for')) ? params.get('for') : 'sale',
    type: CATEGORIES.some((c) => c.value === type) ? type : '',
  };
};

export default function Documents() {
  const { on } = useFeatures();
  if (!on('docGuide')) return <FeatureOff title="Documents to check" kn="ದಾಖಲೆ ಮಾರ್ಗದರ್ಶಿ" />;
  return <Guide />;
}

/** What a document card says, as text for the reader */
function cardSpeech(d, lang) {
  const t = (x) => x[lang];
  const parts = [`${t(d)}.`, t(d.why)];
  if (d.when) parts.push(`${T.when[lang]}: ${t(d.when)}`);
  parts.push(`${T.where[lang]}: ${t(d.where)}`, `${T.check[lang]}: ${d.check.map(t).join(' ')}`);
  return parts.map((text) => ({ text, lang }));
}

function ListenButton({ id, parts, lang, small }) {
  const speech = useSpeech();
  if (!speech.supported) return null;
  const mine = speech.id === id && speech.status !== 'idle';
  const noVoice = lang === 'kn' && hasVoice('kn') === false;
  return (
    <button
      type="button"
      className={`btn ${small ? 'btn-sm' : ''} btn-outline docs-listen ${mine ? 'on' : ''}`}
      onClick={() => (mine ? speech.stop() : speech.speak(id, parts))}
      aria-pressed={mine}
      disabled={noVoice && !mine}
      title={noVoice ? 'No Kannada voice on this device · ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ' : undefined}
    >
      {mine ? <FaStop /> : <FaVolumeUp />} {mine ? (lang === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop') : lang === 'kn' ? 'ಕೇಳಿ' : 'Listen'}
    </button>
  );
}

function NoVoiceHelp({ onEnglish }) {
  return (
    <div className="docs-voice-help" role="note">
      <p>
        <b>This phone or computer has no Kannada voice.</b> On Android: Settings → Text-to-speech → Speech services by Google → install Kannada.
        On a computer, open this page in Microsoft Edge.
      </p>
      <p className="kn">ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ. ಆಂಡ್ರಾಯ್ಡ್‌ನಲ್ಲಿ: ಸೆಟ್ಟಿಂಗ್ಸ್ → ಟೆಕ್ಸ್ಟ್-ಟು-ಸ್ಪೀಚ್ → ಗೂಗಲ್ ಸ್ಪೀಚ್ ಸರ್ವಿಸಸ್ → ಕನ್ನಡ ಸೇರಿಸಿ. ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ ಈ ಪುಟವನ್ನು ಮೈಕ್ರೋಸಾಫ್ಟ್ ಎಡ್ಜ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ.</p>
      <button type="button" className="link-btn" onClick={onEnglish}>Listen in English instead →</button>
    </div>
  );
}

function Note({ tab, lang, setLang }) {
  const speech = useSpeech();
  const [open, setOpen] = useState(false);
  const [slow, setSlow] = useState(false);
  const paras = NOTES[tab][lang];
  const id = `note-${tab}-${lang}`;
  const mine = speech.id === id;
  const playing = mine && speech.status === 'playing';
  const paused = mine && speech.status === 'paused';
  const voice = hasVoice(lang);
  const shown = open || (mine && speech.part >= SHOWN_PARAS) ? paras : paras.slice(0, SHOWN_PARAS);
  const parts = paras.map((text) => ({ text, lang }));

  useEffect(() => setOpen(false), [tab]);

  const play = () => speech.speak(id, parts, { speed: slow ? 0.8 : 1 });
  // A change of speed while reading starts again from the current paragraph (earlier ones are left empty)
  const changeSpeed = (next) => {
    setSlow(next);
    if (playing) {
      const from = speech.part;
      speech.speak(id, parts.map((p, i) => (i < from ? { ...p, text: '' } : p)), { speed: next ? 0.8 : 1 });
    }
  };

  return (
    <section className="card docs-note" aria-labelledby="docs-note-title">
      <div className="docs-note-head">
        <h2 id="docs-note-title">
          {lang === 'kn' ? 'ಓದಿ ಅಥವಾ ಕೇಳಿ' : 'Read or listen'} <small className="kn">{lang === 'kn' ? 'Read or listen' : 'ಓದಿ ಅಥವಾ ಕೇಳಿ'}</small>
        </h2>
        <div className="segmented segmented-sm" role="group" aria-label="Language of the note">
          <button type="button" className={lang === 'kn' ? 'on' : ''} aria-pressed={lang === 'kn'} onClick={() => setLang('kn')}><span lang="kn">ಕನ್ನಡ</span></button>
          <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
        </div>
      </div>

      {speech.supported ? (
        <div className="docs-player">
          {!mine || speech.status === 'idle' ? (
            <button type="button" className="btn btn-primary" onClick={play} disabled={voice === false && lang === 'kn'}>
              <FaVolumeUp /> {T.listen[lang]}
            </button>
          ) : (
            <>
              {playing ? (
                <button type="button" className="btn btn-primary" onClick={speech.pause}><FaPause /> {lang === 'kn' ? 'ವಿರಾಮ' : 'Pause'}</button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={speech.resume}><FaPlay /> {lang === 'kn' ? 'ಮುಂದುವರಿಸಿ' : 'Resume'}</button>
              )}
              <button type="button" className="btn btn-outline" onClick={speech.stop}><FaStop /> {lang === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</button>
            </>
          )}
          <label className="docs-slow">
            <input type="checkbox" checked={slow} onChange={(e) => changeSpeed(e.target.checked)} />
            {lang === 'kn' ? 'ನಿಧಾನವಾಗಿ' : 'Slower'}
          </label>
          {(playing || paused) && <span className="docs-playing" aria-live="polite">{lang === 'kn' ? `ಭಾಗ ${speech.part + 1} / ${paras.length}` : `Part ${speech.part + 1} of ${paras.length}`}</span>}
        </div>
      ) : (
        <p className="help">Your browser can’t read text aloud. <span className="kn">ನಿಮ್ಮ ಬ್ರೌಸರ್ ಓದಿ ಹೇಳಲಾರದು.</span></p>
      )}
      {lang === 'kn' && voice === false && <NoVoiceHelp onEnglish={() => setLang('en')} />}
      {mine && speech.error && (
        <p className="docs-voice-error" role="alert">
          {lang === 'kn' ? 'ಈ ಸಾಧನದಲ್ಲಿ ಓದಿ ಹೇಳಲು ಆಗಲಿಲ್ಲ.' : 'This device could not read it aloud.'} ({speech.error})
        </p>
      )}

      <div className={`docs-note-text ${lang === 'kn' ? 'docs-kn' : ''}`} lang={lang}>
        {shown.map((p, i) => (
          <p key={i} className={mine && speech.status !== 'idle' && speech.part === i ? 'is-reading' : ''}>{p}</p>
        ))}
      </div>
      {paras.length > SHOWN_PARAS && (
        <button type="button" className="link-btn docs-more" onClick={() => setOpen((o) => !o)} aria-expanded={shown.length === paras.length}>
          {shown.length === paras.length
            ? (lang === 'kn' ? 'ಕಡಿಮೆ ತೋರಿಸಿ ↑' : 'Show less ↑')
            : (lang === 'kn' ? `ಪೂರ್ಣ ಟಿಪ್ಪಣಿ ಓದಿ (${paras.length - SHOWN_PARAS} ಇನ್ನಷ್ಟು) ↓` : `Read the full note (${paras.length - SHOWN_PARAS} more) ↓`)}
        </button>
      )}
    </section>
  );
}

/** One document: title, why it matters, and (folded) where to get it and what to check */
function DocCard({ d, n, lang, done, onToggle, open, onOpen, onSample }) {
  const speech = useSpeech();
  const reading = speech.id === `doc-${d.id}` && speech.status !== 'idle';
  const show = open || reading; // details open while the card is read aloud
  const detailsId = `doc-details-${d.id}`;
  return (
    <li className={`doc-card ${done ? 'is-done' : ''} ${reading ? 'is-reading' : ''}`}>
      <div className="doc-card-top">
        <label className="doc-tick" title="Tick when checked">
          <input type="checkbox" checked={done} onChange={onToggle} aria-label={`Checked: ${d.en}`} />
          <span className="doc-num" aria-hidden="true">{n}</span>
        </label>
        <div className="doc-card-title">
          <h3>{d.en} <small className="kn">{d.kn}</small></h3>
          <span className={`badge ${d.must ? 'badge-must' : 'badge-soft'}`}>{d.must ? 'Must check' : 'If it applies'} <span className="kn">{d.must ? 'ಕಡ್ಡಾಯ' : 'ಅಗತ್ಯವಿದ್ದರೆ'}</span></span>
        </div>
      </div>
      {d.when && <p className="doc-when"><b>When:</b> {d.when.en} <span className="kn">{d.when.kn}</span></p>}
      <p className="doc-why">{d.why.en} <span className="kn docs-kn-line">{d.why.kn}</span></p>
      <div id={detailsId} className="doc-details" hidden={!show}>
      <p className="doc-where"><FaMapMarkerAlt aria-hidden="true" /> <span>{d.where.en} <span className="kn docs-kn-line">{d.where.kn}</span></span></p>
      {d.sites && (
        <div className="doc-sites">
          {d.sites.map((k) => (
            <a key={k} href={OFFICIAL_SITES[k].url} target="_blank" rel="noopener noreferrer" className="chip">
              {OFFICIAL_SITES[k].name} <FaExternalLinkAlt aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
      <h4 className="doc-check-title">What to check <small className="kn">ಏನು ಪರಿಶೀಲಿಸಬೇಕು</small></h4>
      <ul className="doc-check">
        {d.check.map((c) => <li key={c.en}>{c.en} <span className="kn docs-kn-line">{c.kn}</span></li>)}
      </ul>
      </div>
      <div className="doc-actions">
        <button type="button" className={`btn btn-sm btn-ghost doc-more ${show ? 'on' : ''}`} aria-expanded={show} aria-controls={detailsId} onClick={onOpen}>
          {show ? 'Hide details' : `What to check (${d.check.length})`} <span className="kn">{show ? 'ಮುಚ್ಚಿ' : 'ವಿವರ'}</span> <FaChevronDown aria-hidden="true" />
        </button>
        {d.sample && (
          <button type="button" className="btn btn-sm btn-yellow" onClick={() => onSample(d.sample)}>
            <FaRegFileAlt /> See a sample <span className="kn">ಮಾದರಿ ನೋಡಿ</span>
          </button>
        )}
        <ListenButton id={`doc-${d.id}`} parts={cardSpeech(d, lang)} lang={lang} small />
      </div>
    </li>
  );
}

function SampleModal({ id, lang, onClose }) {
  const s = SAMPLES[id];
  const speech = useSpeech();
  const close = () => {
    if (speech.id === `sample-${id}`) speech.stop();
    onClose();
  };
  return (
    <Modal open onClose={close} wide title={<>Sample: {s.en} <small className="kn">ಮಾದರಿ: {s.kn}</small></>}>
      <p className="docs-sample-warn">
        <FaExclamationTriangle aria-hidden="true" />
        <span>
          Made-up names and numbers, to show where to look. Real papers differ by office and year.
          <span className="kn docs-kn-line">ಎಲ್ಲಿ ನೋಡಬೇಕು ಎಂದು ತೋರಿಸಲು ಕಾಲ್ಪನಿಕ ಹೆಸರು ಮತ್ತು ಸಂಖ್ಯೆಗಳು. ನಿಜವಾದ ದಾಖಲೆಗಳು ಕಚೇರಿ, ವರ್ಷಕ್ಕೆ ತಕ್ಕಂತೆ ಬೇರೆಯಾಗಿರುತ್ತವೆ.</span>
        </span>
      </p>
      <DocPaper sample={s} />
      <div className="doc-marks-head">
        <h4>What to check <small className="kn">ಏನು ಪರಿಶೀಲಿಸಬೇಕು</small></h4>
        <ListenButton id={`sample-${id}`} lang={lang} small parts={s.marks.map((m, i) => ({ text: `${i + 1}. ${m[lang]}`, lang }))} />
      </div>
      <ol className="doc-marks">
        {s.marks.map((m, i) => (
          <li key={i}><Mark n={i + 1} /><span>{m.en} <span className="kn docs-kn-line">{m.kn}</span></span></li>
        ))}
      </ol>
    </Modal>
  );
}

function Guide() {
  const [params] = useSearchParams();
  const { isEn, bi } = useLang();
  const speech = useSpeech();
  const initial = fromParams(params);
  const [tab, setTab] = useState(initial.tab);
  const [type, setType] = useState(initial.type);
  const [lang, setLang] = useState(isEn ? 'en' : 'kn'); // the note's language, and what "Listen" reads in
  const [checks, setChecks] = useState(readChecks);
  const [sample, setSample] = useState(null);
  const [opened, setOpened] = useState({}); // cards showing their details

  // A link to this page with other choices (e.g. from the footer while already here)
  const key = params.toString();
  useEffect(() => {
    const f = fromParams(new URLSearchParams(key));
    setTab(f.tab);
    setType(f.type);
  }, [key]);
  useEffect(() => setLang(isEn ? 'en' : 'kn'), [isEn]);
  useEffect(() => speech.stop, []); // eslint-disable-line react-hooks/exhaustive-deps -- stop reading when leaving
  useEffect(() => { speech.stop(); }, [tab, type, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const docs = useMemo(() => documentsFor(tab, type), [tab, type]);
  const samples = [...new Set(docs.map((d) => d.sample).filter(Boolean))];
  const done = docs.filter((d) => checks[d.id]).length;
  const allOpen = docs.every((d) => opened[d.id]);
  const openAll = () => setOpened(allOpen ? {} : Object.fromEntries(docs.map((d) => [d.id, true])));

  const toggle = (id) => setChecks((c) => {
    const next = { ...c, [id]: !c[id] };
    if (!next[id]) delete next[id];
    try { localStorage.setItem(CHECKS_KEY, JSON.stringify(next)); } catch { /* private mode */ }
    return next;
  });
  const clearTicks = () => setChecks((c) => {
    const next = { ...c };
    docs.forEach((d) => delete next[d.id]);
    try { localStorage.setItem(CHECKS_KEY, JSON.stringify(next)); } catch { /* private mode */ }
    return next;
  });

  return (
    <div className="docs">
      <section className="docs-hero">
        <div className="container docs-hero-inner">
          <span className="docs-hero-icon" aria-hidden="true"><FaFileContract /></span>
          <div>
            <h1>Check these documents before you pay <small className="kn">ಹಣ ಕೊಡುವ ಮೊದಲು ಈ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ</small></h1>
            <p>
              For buying, renting and bhogya in Karnataka. See a sample of each paper with what to look at, tick them off as you go,
              and listen to the full note in Kannada or English.
            </p>
            <p className="kn">ಕರ್ನಾಟಕದಲ್ಲಿ ಆಸ್ತಿ ಖರೀದಿ, ಬಾಡಿಗೆ ಮತ್ತು ಭೋಗ್ಯಕ್ಕೆ. ಪ್ರತಿ ದಾಖಲೆಯ ಮಾದರಿ ನೋಡಿ, ಪರಿಶೀಲಿಸಿದಂತೆ ಗುರುತು ಹಾಕಿ, ಪೂರ್ಣ ಟಿಪ್ಪಣಿಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಕೇಳಿ.</p>
          </div>
        </div>
      </section>

      <div className="container docs-body">
        <div className="docs-pick">
          <div className="segmented segmented-lg docs-tabs" role="tablist" aria-label="What are you doing?">
            {GUIDE_TABS.map((t) => (
              <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} className={tab === t.value ? 'on' : ''} onClick={() => setTab(t.value)}>
                {t.en} <small className="kn">{t.kn}</small>
              </button>
            ))}
          </div>
          <div className="chips docs-types" role="group" aria-label="Kind of property">
            <button type="button" className={`chip ${!type ? 'on' : ''}`} aria-pressed={!type} onClick={() => setType('')}>{bi('All kinds', 'ಎಲ್ಲಾ')}</button>
            {CATEGORIES.map(({ value, en, kn, icon: Icon }) => (
              <button key={value} type="button" className={`chip ${type === value ? 'on' : ''}`} aria-pressed={type === value} onClick={() => setType(value)}>
                <Icon aria-hidden="true" /> {bi(en, kn)}
              </button>
            ))}
          </div>
        </div>

        <div className="docs-grid">
          <div className="docs-main">
            <Note tab={tab} lang={lang} setLang={setLang} />

            <section className="docs-list-wrap" aria-labelledby="docs-list-title">
              <div className="docs-list-head">
                <h2 id="docs-list-title">{docs.length} documents to check <small className="kn">ಪರಿಶೀಲಿಸಬೇಕಾದ {docs.length} ದಾಖಲೆಗಳು</small></h2>
                <div className="docs-progress">
                  <span>{done} of {docs.length} checked <span className="kn">· {done}/{docs.length} ಆಗಿದೆ</span></span>
                  <span className="docs-progress-bar" aria-hidden="true"><span style={{ width: `${docs.length ? (done / docs.length) * 100 : 0}%` }} /></span>
                  {done > 0 && <button type="button" className="link-btn" onClick={clearTicks}>Clear ticks</button>}
                  <button type="button" className="link-btn" onClick={openAll}>{allOpen ? 'Hide all details' : 'Show all details'}</button>
                </div>
              </div>
              <ol className="docs-list">
                {docs.map((d, i) => (
                  <DocCard
                    key={d.id} d={d} n={i + 1} lang={lang} done={Boolean(checks[d.id])} onToggle={() => toggle(d.id)}
                    open={Boolean(opened[d.id])} onOpen={() => setOpened((o) => ({ ...o, [d.id]: !o[d.id] }))} onSample={setSample}
                  />
                ))}
              </ol>
            </section>

            {samples.length > 0 && (
              <section className="docs-gallery-wrap" aria-labelledby="docs-gallery-title">
                <h2 id="docs-gallery-title">Sample papers <small className="kn">ಮಾದರಿ ದಾಖಲೆಗಳು</small></h2>
                <p className="muted">Tap a paper to see it full size, with what to check on it.</p>
                <div className="docs-gallery">
                  {samples.map((id) => (
                    <button key={id} type="button" className="docs-thumb" onClick={() => setSample(id)}>
                      <span className="docs-thumb-paper"><DocPaper sample={SAMPLES[id]} mini /></span>
                      <span className="docs-thumb-name">{SAMPLES[id].en} <small className="kn">{SAMPLES[id].kn}</small></span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="docs-side">
            <section className="card docs-flags">
              <h2><FaExclamationTriangle aria-hidden="true" /> Warning signs <small className="kn">ಎಚ್ಚರಿಕೆಯ ಸೂಚನೆಗಳು</small></h2>
              <ul>
                {RED_FLAGS.map((f) => <li key={f.en}>{f.en} <span className="kn docs-kn-line">{f.kn}</span></li>)}
              </ul>
              <ListenButton id={`flags-${lang}`} lang={lang} small parts={RED_FLAGS.map((f) => ({ text: f[lang], lang }))} />
            </section>

            <section className="card docs-sites">
              <h2><FaGlobe aria-hidden="true" /> Official websites <small className="kn">ಸರ್ಕಾರಿ ಜಾಲತಾಣಗಳು</small></h2>
              <ul>
                {Object.entries(OFFICIAL_SITES).map(([k, s]) => (
                  <li key={k}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name} <FaExternalLinkAlt aria-hidden="true" /></a>
                    <span>{s.en} <span className="kn docs-kn-line">{s.knUse}</span></span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card docs-legal">
              <h2><FaShieldAlt aria-hidden="true" /> Before you pay <small className="kn">ಹಣ ಕೊಡುವ ಮೊದಲು</small></h2>
              <p>
                This page is general information from Karnataka’s rules, not legal advice. Rules and fees change. Get the papers checked
                by a property lawyer, and confirm with the government office.
              </p>
              <p className="kn">ಈ ಪುಟ ಕರ್ನಾಟಕದ ನಿಯಮಗಳ ಸಾಮಾನ್ಯ ಮಾಹಿತಿ, ಕಾನೂನು ಸಲಹೆಯಲ್ಲ. ನಿಯಮ ಮತ್ತು ಶುಲ್ಕಗಳು ಬದಲಾಗುತ್ತವೆ. ದಾಖಲೆಗಳನ್ನು ಆಸ್ತಿ ವಕೀಲರಿಂದ ಪರಿಶೀಲಿಸಿ, ಸರ್ಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.</p>
              <PaymentNotice />
            </section>
          </aside>
        </div>
      </div>

      {sample && <SampleModal id={sample} lang={lang} onClose={() => setSample(null)} />}
    </div>
  );
}

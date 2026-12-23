import { useSyncExternalStore } from 'react';

/*
 * Reads text aloud with the browser's own voices (Web Speech API): free and offline-capable.
 * One reader for the whole site, so starting one text stops the other.
 *
 * Kannada needs a Kannada voice on the device: Android (Google speech services) and Microsoft Edge have one;
 * many computers and iPhones don't. `hasVoice('kn')` says whether this device has one.
 * Text is read a sentence at a time: Chrome stops long texts part-way, and pausing restarts the sentence.
 */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

// status: idle | playing | paused. id: what is being read. part: the paragraph being read. error: why it stopped.
let state = { id: null, part: -1, status: 'idle', error: '', voicesReady: false };
let voices = [];
let queue = [];
let pos = 0;
let rate = 1;
let run = 0; // each start, pause or stop bumps this, so callbacks from an older utterance are ignored
let current = null; // keeps the utterance alive: Chrome forgets the callbacks of a collected one
const listeners = new Set();

const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

function loadVoices() {
  const list = synth.getVoices();
  if (!list.length) return;
  voices = list;
  set({ voicesReady: true });
}
if (synth) {
  loadVoices();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
  else synth.onvoiceschanged = loadVoices;
}

const tag = (v) => v.lang.toLowerCase().replace('_', '-');

function pickVoice(lang) {
  if (lang === 'kn') return voices.find((v) => tag(v).startsWith('kn')) || null;
  return voices.find((v) => tag(v) === 'en-in') || voices.find((v) => tag(v) === 'en-gb') || voices.find((v) => tag(v).startsWith('en')) || null;
}

/** true / false once the device's voices are known; null before that (some browsers list them late) */
export function hasVoice(lang) {
  if (!synth) return false;
  if (!state.voicesReady) return null;
  return Boolean(pickVoice(lang));
}

/** Sentences of up to ~220 characters, splitting longer ones at commas */
function sentences(text) {
  const parts = text.match(/[^.!?।]+[.!?।]*/g) || [text];
  return parts.flatMap((s) => {
    const t = s.trim();
    if (t.length <= 220) return t ? [t] : [];
    const out = [];
    let line = '';
    const pieces = t.split(/,\s+/).map((p, i, all) => (i < all.length - 1 ? `${p},` : p)); // no look-behind: older iPhones can't parse it
    for (const piece of pieces) {
      if (line && (line + ' ' + piece).length > 220) {
        out.push(line);
        line = piece;
      } else line = line ? `${line} ${piece}` : piece;
    }
    if (line) out.push(line);
    return out;
  });
}

function next(r) {
  if (r !== run) return;
  if (pos >= queue.length) {
    set({ id: null, part: -1, status: 'idle' });
    return;
  }
  const item = queue[pos];
  const u = new SpeechSynthesisUtterance(item.text);
  const voice = pickVoice(item.lang);
  if (voice) u.voice = voice;
  u.lang = voice?.lang || (item.lang === 'kn' ? 'kn-IN' : 'en-IN');
  u.rate = rate;
  u.onend = () => {
    if (r !== run) return;
    pos += 1;
    next(r);
  };
  u.onerror = (e) => {
    if (r !== run || e.error === 'interrupted' || e.error === 'canceled') return;
    run += 1;
    set({ status: 'idle', part: -1, error: e.error || 'failed' });
  };
  current = u;
  set({ part: item.part });
  synth.speak(u);
}

// Chrome can drop a speak() that comes right after cancel()
const start = (r) => setTimeout(() => next(r), 80);

/**
 * Read `parts` aloud: [{ text, lang: 'kn' | 'en' }], one per paragraph (state.part says which is being read).
 * `id` names what is being read, so a page can show which button is playing.
 */
export function speak(id, parts, { speed = 1 } = {}) {
  if (!synth) return;
  run += 1;
  synth.cancel();
  queue = parts.flatMap((p, i) => sentences(p.text).map((text) => ({ text, lang: p.lang, part: i })));
  pos = 0;
  rate = speed;
  set({ id, part: queue[0]?.part ?? -1, status: 'playing', error: '' });
  start(run);
}

export function pause() {
  if (!synth || state.status !== 'playing') return;
  run += 1;
  synth.cancel(); // pause() is unreliable on Android; the sentence starts again on resume
  set({ status: 'paused' });
}

export function resume() {
  if (!synth || state.status !== 'paused') return;
  run += 1;
  set({ status: 'playing' });
  start(run);
}

export function stop() {
  if (!synth) return;
  run += 1;
  synth.cancel();
  queue = [];
  pos = 0;
  if (state.status !== 'idle' || state.error) set({ id: null, part: -1, status: 'idle', error: '' });
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** { supported, id, part, status, error } plus speak / pause / resume / stop */
export function useSpeech() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { supported: Boolean(synth), ...s, speak, pause, resume, stop };
}

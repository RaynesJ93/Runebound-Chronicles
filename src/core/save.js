// Local saving.
//
// - Three save slots, one per character (v0.71.0). Slot 1 uses the original
//   storage keys, so saves from before save slots are simply slot 1.
// - Each slot keeps two rotating copies, so a crash mid-save can never destroy the only copy.
// - Every save has a version number and a checksum.
// - Older saves are upgraded step by step through `migrations`, then merged
//   over the current defaults so new fields always exist.
// - Export/import as a text code, because iPhone Home Screen apps keep their
//   storage separate from Safari.

import { defaultState } from './state.js';
import { sanitize } from './sanitize.js';
import { levelForXp } from '../skills/skills.js';

export const SAVE_VERSION = 3;

export const SLOT_COUNT = 3;
const keysFor = (n) => (n === 1
  ? { copies: ['rbc.save.0', 'rbc.save.1'], last: 'rbc.save.last' }
  : { copies: [`rbc.slot${n}.save.0`, `rbc.slot${n}.save.1`], last: `rbc.slot${n}.save.last` });

// The slot the game is playing in (picked on the title screen).
let activeSlot = 1;
export const getSlot = () => activeSlot;
export function setSlot(n) {
  activeSlot = Math.min(SLOT_COUNT, Math.max(1, n | 0 || 1));
}
const CODE_PREFIX = 'RBC1:';

// migrations[n] turns a version-n save into a version-(n+1) save.
const migrations = {
  // v1 -> v2: the 3D camera distance and shadow toggle were replaced by
  // pixel-art zoom steps when the game switched to 2D.
  1: (d) => {
    const s = d.settings || {};
    delete s.zoom;
    delete s.shadows;
    s.zoomStep = 0;
    d.settings = s;
    return d;
  },
  // v2 -> v3: Route 1 was rebuilt as the much bigger Thornwood (v0.18), so old
  // positions there no longer match the map. Anyone standing in it, and any
  // gravestone left there, moves to the south road, by Brambleford.
  2: (d) => {
    if (d.player?.area === 'route1') Object.assign(d.player, { x: 55, y: 93, facing: Math.PI });
    if (d.grave?.area === 'route1') Object.assign(d.grave, { x: 57, y: 91 });
    return d;
  },
};

function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

function safeGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeSet(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}

function safeRemove(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

export function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') {
    const out = { ...base };
    if (over && typeof over === 'object' && !Array.isArray(over)) {
      for (const k of Object.keys(over)) out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
    }
    return out;
  }
  return over === undefined || (over !== null && typeof over !== typeof base && base !== null) ? base : over;
}

// Save times always go up, even for two saves in the same millisecond, so
// loading can always tell which slot is newer.
let lastSavedAt = 0;

function makeEnvelope(state) {
  const data = JSON.stringify(state);
  lastSavedAt = Math.max(Date.now(), lastSavedAt + 1);
  return { version: SAVE_VERSION, savedAt: lastSavedAt, sum: fnv(data), data };
}

function parseEnvelope(raw) {
  if (!raw) return null;
  try {
    const env = JSON.parse(raw);
    if (!env || typeof env.data !== 'string' || fnv(env.data) !== env.sum) return null;
    return { version: env.version | 0, savedAt: +env.savedAt || 0, data: JSON.parse(env.data) };
  } catch {
    return null;
  }
}

export function migrate(version, data) {
  let v = version;
  let d = data;
  if (v > SAVE_VERSION) throw new Error('This save comes from a newer version of the game.');
  while (v < SAVE_VERSION) {
    const step = migrations[v];
    if (!step) throw new Error(`No upgrade path from save version ${v}.`);
    d = step(d);
    v++;
  }
  return sanitize(deepMerge(defaultState(), d));
}

function newestEnvelopes(n) {
  return keysFor(n).copies
    .map((k) => parseEnvelope(safeGet(k)))
    .filter(Boolean)
    .sort((a, b) => b.savedAt - a.savedAt);
}

export function loadGame(n = activeSlot) {
  const candidates = newestEnvelopes(n);
  if (candidates.length) lastSavedAt = Math.max(lastSavedAt, candidates[0].savedAt);
  for (const c of candidates) {
    try {
      return { state: migrate(c.version, c.data), loaded: true };
    } catch (err) {
      console.warn('[save] skipping unreadable save:', err);
    }
  }
  return { state: defaultState(), loaded: false };
}

export function saveGame(state, n = activeSlot) {
  const keys = keysFor(n);
  const env = makeEnvelope(state);
  const last = parseInt(safeGet(keys.last) ?? '-1', 10);
  const copy = Number.isFinite(last) ? (last + 1) % keys.copies.length : 0;
  if (!safeSet(keys.copies[copy], JSON.stringify(env))) return false;
  safeSet(keys.last, String(copy));
  return true;
}

export function wipeSave(n = activeSlot) {
  const keys = keysFor(n);
  for (const k of keys.copies) safeRemove(k);
  safeRemove(keys.last);
}

// What the title screen shows for a slot, or null when it's empty.
export function slotInfo(n) {
  const { state, loaded } = loadGame(n);
  if (!loaded) return null;
  const total = Object.values(state.skills).reduce((t, s) => t + levelForXp(s.xp), 0);
  return { name: state.player.name, look: state.player.look, total, playTimeSec: state.stats.playTimeSec, area: state.player.area };
}

function toBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function exportSave(state) {
  return CODE_PREFIX + toBase64(JSON.stringify(makeEnvelope(state)));
}

export function importSave(code) {
  const text = String(code || '').replace(/\s+/g, '');
  if (!text.startsWith(CODE_PREFIX)) throw new Error("That doesn't look like an Emberscale save code.");
  let env;
  try { env = parseEnvelope(fromBase64(text.slice(CODE_PREFIX.length))); } catch { env = null; }
  if (!env) throw new Error('That save code is damaged or incomplete.');
  return migrate(env.version, env.data);
}

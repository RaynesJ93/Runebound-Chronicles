// Repairs a loaded save so a damaged or very old one can never crash the game.
//
// Runs after migrations and the merge over defaults. It only fixes things that
// are actually broken: unknown items are dropped, numbers that aren't numbers
// go back to their defaults, settings with unknown values are reset.

import { ITEMS, maxStack } from '../../data/items.js';

// Bank notes were removed in v0.17: notes become the real item.
const LEGACY_NOTES = { runeEssenceNoted: 'runeEssence' };
const unNote = (s) => (s && typeof s === 'object' && LEGACY_NOTES[s.id] ? { ...s, id: LEGACY_NOTES[s.id] } : s);
import { AREAS, START_AREA } from '../../data/areas/index.js';
import { achievementById, TASK_TIERS, holdable, HOLD_MAX, RING_CHARGES } from '../../data/tasks.js';
import { SPELLS } from '../../data/spells.js';
import { HEROES, TUNICS, HAIRS, cleanName } from '../../data/heroes.js';
import { SLOTS } from '../items/equipment.js';
import { SKILLS } from '../skills/skills.js';
import { defaultState } from './state.js';
import { STAR_SITES, DUST_PER_SIZE } from '../../data/stars.js';
import { taskById, MAX_BLOCKS } from '../../data/slayer.js';

const INV_SIZE = 28;

const num = (v, fallback, min = -Infinity, max = Infinity) =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback);

// { id, qty } with a known item and a positive whole quantity, or null.
// keepQty: the bank stacks everything, so it may hold 5 of a non-stacking item.
function cleanStack(s, keepQty = false) {
  if (!s || typeof s !== 'object' || !ITEMS[s.id]) return null;
  const qty = Math.floor(num(s.qty, 1, 0, 2147483647));
  if (qty <= 0) return null;
  return { id: s.id, qty: ITEMS[s.id].stackable || keepQty ? qty : 1 };
}

const ENUMS = {
  dpad: ['auto', 'on', 'off'],
  attackStyle: ['accurate', 'aggressive', 'defensive', 'controlled'],
  rangedStyle: ['accurate', 'rapid', 'longrange'],
  spell: SPELLS.map((s) => s.id), // every combat spell (v0.51.0 added 14)
  itemTap: ['use', 'menu'],
  textSpeed: ['normal', 'fast', 'instant'],
};

export function sanitize(state) {
  const def = defaultState();

  // Where you are
  const p = state.player;
  if (!AREAS[p.area]) { p.area = START_AREA; p.x = def.player.x; p.y = def.player.y; }
  p.x = Math.round(num(p.x, def.player.x, 0, 999));
  p.y = Math.round(num(p.y, def.player.y, 0, 999));
  p.facing = num(p.facing, 0);
  p.hp = Math.round(num(p.hp, def.player.hp, 0, 99));
  p.name = cleanName(p.name);
  if (!p.look || typeof p.look !== 'object') p.look = { ...def.player.look };
  if (!HEROES.some((h) => h.id === p.look.hero)) p.look.hero = def.player.look.hero;
  if (!TUNICS.some((t) => t.id === p.look.tunic)) p.look.tunic = def.player.look.tunic;
  if (!HAIRS.some((t) => t.id === p.look.hair)) p.look.hair = def.player.look.hair;
  state.run.on = true; // always run (the run button was removed in v0.35.1)
  state.run.energy = num(state.run.energy, 100, 0, 100);

  // Settings
  const s = state.settings;
  for (const [k, ok] of Object.entries(ENUMS)) if (!ok.includes(s[k])) s[k] = def.settings[k];
  for (const k of ['autoRetaliate', 'xpDrops', 'batterySaver']) if (typeof s[k] !== 'boolean') s[k] = def.settings[k];
  s.zoomStep = Math.round(num(s.zoomStep, 0, -2, 3));

  // Skills
  for (const sk of SKILLS) {
    const xp = state.skills[sk.id]?.xp;
    state.skills[sk.id] = { xp: num(xp, def.skills[sk.id].xp, 0, 200_000_000) };
  }
  for (const [k, v] of Object.entries(state.boosts || {})) if (!SKILLS.some((x) => x.id === k) || !(num(v, 0) > 0)) delete state.boosts[k];

  // Items
  const inv = (Array.isArray(state.inventory) ? state.inventory : []).map(unNote);
  state.inventory = Array.from({ length: INV_SIZE }, (_, i) => cleanStack(inv[i], true));
  const eq = {};
  for (const slot of SLOTS) {
    const it = cleanStack(state.equipment?.[slot]);
    eq[slot] = it && ITEMS[it.id].equip?.slot === slot ? it : null;
  }
  state.equipment = eq;
  state.bank = (Array.isArray(state.bank) ? state.bank : []).map(unNote).map((b) => cleanStack(b, true)).filter(Boolean);
  // merge bank entries of the same item (two notes stacks may have become one item)
  const merged = [];
  for (const b of state.bank) { const m = merged.find((x) => x.id === b.id); if (m) m.qty += b.qty; else merged.push(b); }
  state.bank = merged;
  // Part-filled stacks of the same item are topped up from later ones (so items
  // that only became stackable later, like willow logs in v0.51.6, merge on load).
  for (let i = 0; i < INV_SIZE; i++) {
    const s = state.inventory[i];
    if (!s) continue;
    const max = maxStack(s.id);
    if (max === 1) continue;
    for (let j = i + 1; j < INV_SIZE && s.qty < max; j++) {
      const t = state.inventory[j];
      if (!t || t.id !== s.id) continue;
      const move = Math.min(t.qty, max - s.qty);
      s.qty += move; t.qty -= move;
      if (t.qty <= 0) state.inventory[j] = null;
    }
  }
  // Stacks bigger than a slot allows are split over free slots; anything that
  // doesn't fit goes to the bank, so nothing is ever lost.
  for (let i = 0; i < INV_SIZE; i++) {
    const s = state.inventory[i];
    if (!s) continue;
    const max = maxStack(s.id);
    while (s.qty > max) {
      const extra = s.qty - max;
      const free = state.inventory.indexOf(null);
      if (free < 0) {
        s.qty = max;
        const m = state.bank.find((x) => x.id === s.id);
        if (m) m.qty += extra; else state.bank.push({ id: s.id, qty: extra });
        break;
      }
      const take = Math.min(extra, max);
      state.inventory[free] = { id: s.id, qty: take };
      s.qty -= take;
    }
  }

  // Gravestone
  const g = state.grave;
  if (g && (typeof g !== 'object' || !AREAS[g.area] || !Array.isArray(g.items))) state.grave = null;
  else if (g) {
    // Items that were worn remember their slot, so reclaiming puts them back on.
    g.items = g.items.map(unNote).map((it) => {
      const c = cleanStack(it, true);
      if (c && SLOTS.includes(it.slot)) c.slot = it.slot;
      return c;
    }).filter(Boolean);
    g.x = Math.round(num(g.x, 0));
    g.y = Math.round(num(g.y, 0));
    g.createdAt = num(g.createdAt, state.stats.playTimeSec);
    if (!g.items.length) state.grave = null;
  }

  // Stats
  state.stats.playTimeSec = num(state.stats.playTimeSec, 0, 0);
  for (const k of ['tilesWalked', 'deaths', 'kills']) state.stats[k] = Math.floor(num(state.stats[k], 0, 0));
  if (state.flags === null || typeof state.flags !== 'object') state.flags = def.flags;
  // The shooting star: only a real landing site, size 1-5 and some dust left.
  const st = state.star;
  const site = st && typeof st === 'object' && STAR_SITES.some((p) => p.area === st.area && p.x === st.x && p.y === st.y);
  state.star = site && [1, 2, 3, 4, 5].includes(st.size) && num(st.dust, 0) > 0
    ? { area: st.area, x: st.x, y: st.y, size: st.size, dust: Math.min(DUST_PER_SIZE, Math.ceil(st.dust)), landedAt: num(st.landedAt, 0) } : null;
  state.nextStarAt = num(state.nextStarAt, 0, 0);
  // Slayer: a real task with a sensible count, points and streak, known blocks.
  const sl = state.slayer && typeof state.slayer === 'object' ? state.slayer : def.slayer;
  const t = sl.task;
  state.slayer = {
    task: t && typeof t === 'object' && taskById(t.id) ? { id: t.id, total: Math.floor(num(t.total, 1, 1, 1000)), left: Math.floor(num(t.left, 0, 0, 1000)) } : null,
    streak: Math.floor(num(sl.streak, 0, 0)),
    points: Math.floor(num(sl.points, 0, 0, 1_000_000)),
    blocked: Array.isArray(sl.blocked) ? [...new Set(sl.blocked.filter((id) => taskById(id)))].slice(0, MAX_BLOCKS) : [],
    last: taskById(sl.last) ? sl.last : null,
  };
  // Achievements (v0.58.0): known task ids, tier bonuses, whole-number counters.
  const tk = state.tasks && typeof state.tasks === 'object' ? state.tasks : def.tasks;
  const counters = {};
  if (tk.c && typeof tk.c === 'object') for (const [k, v] of Object.entries(tk.c)) if (/^[a-z]+:[A-Za-z0-9]+$/.test(k)) counters[k] = Math.floor(num(v, 0, 0, 1e9));
  state.tasks = {
    done: Array.isArray(tk.done) ? [...new Set(tk.done.filter((id) => achievementById(id)))] : [],
    bonus: Array.isArray(tk.bonus) ? [...new Set(tk.bonus.filter((id) => TASK_TIERS.some((t) => t.id === id)))] : [],
    c: counters,
    unseen: !!tk.unseen,
    spent: Math.floor(num(tk.spent, 0, 0, 1e7)),
    bankAt: num(tk.bankAt, 0, 0),
    ring: tk.ring && typeof tk.ring === 'object' && typeof tk.ring.day === 'string' ? { day: tk.ring.day.slice(0, 10), used: Math.floor(num(tk.ring.used, 0, 0, RING_CHARGES)) } : null,
  };
  // The bag of holding (v0.59.0): only things it can hold, up to HOLD_MAX each.
  const hold = {};
  if (state.holding && typeof state.holding === 'object') for (const [id, n] of Object.entries(state.holding)) if (holdable(id) && ITEMS[id]) { const k = Math.floor(num(n, 0, 0, HOLD_MAX)); if (k) hold[id] = k; }
  state.holding = hold;
  // The spell pouch (v0.62.0): runes only, any number of each.
  const pouch = {};
  if (state.pouch && typeof state.pouch === 'object') for (const [id, n] of Object.entries(state.pouch)) if (/Rune$/.test(id) && ITEMS[id]?.stackable) { const k = Math.floor(num(n, 0, 0, 1e9)); if (k) pouch[id] = k; }
  state.pouch = pouch;

  return state;
}

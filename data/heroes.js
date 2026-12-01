// Character creation (v0.71.0): the heroes you can play as, and the tunic
// colours you can wear over them.
//
// A hero's walk sheet is `chars:<art>` (12 frames, like the villagers), and
// its fight frames are `anim:<art>:slash:down` and so on. The Wanderer is the
// original hero, so his art keys stay `chars:player` / `anim:player:*`. A
// hero without fight frames lunges with its walk frames instead.
//
// Tunics recolour the blue cloth of whichever hero you pick (every hero is
// painted in the same blue tunic so this works for all of them).

export const HEROES = [
  { id: 'wanderer', name: 'Wanderer', art: 'player' },
];

// hue: the new colour (degrees); sat / light: how much to scale saturation
// and lightness. The blue tunic has no recolour.
export const TUNICS = [
  { id: 'blue', name: 'Blue', swatch: '#3a5aa8' },
  { id: 'red', name: 'Red', swatch: '#a8343a', hue: 358, sat: 1.05, light: 1 },
  { id: 'green', name: 'Green', swatch: '#3c8a3e', hue: 125, sat: 0.9, light: 1 },
  { id: 'purple', name: 'Purple', swatch: '#7a44a8', hue: 280, sat: 0.8, light: 1 },
  { id: 'gold', name: 'Gold', swatch: '#b8952e', hue: 42, sat: 1, light: 1.15 },
  { id: 'teal', name: 'Teal', swatch: '#2e9a96', hue: 178, sat: 0.9, light: 1 },
  { id: 'charcoal', name: 'Charcoal', swatch: '#40434c', hue: 230, sat: 0.15, light: 0.6 },
];

// Hair colours (v0.71.1) recolour the painted chestnut hair the same way.
export const HAIRS = [
  { id: 'chestnut', name: 'Chestnut', swatch: '#b8683c' },
  { id: 'darkBrown', name: 'Dark brown', swatch: '#5e3a26', hue: 20, sat: 0.6, light: 0.62 },
  { id: 'black', name: 'Black', swatch: '#2a2730', hue: 250, sat: 0.25, light: 0.45 },
  { id: 'blonde', name: 'Blonde', swatch: '#e2c46a', hue: 45, sat: 0.9, light: 1.35 },
  { id: 'silver', name: 'Silver', swatch: '#d8d8e0', hue: 40, sat: 0.1, light: 1.6 },
  { id: 'crimson', name: 'Crimson', swatch: '#b8343a', hue: 358, sat: 1, light: 0.95 },
  { id: 'blue', name: 'Blue', swatch: '#3a6ab8', hue: 215, sat: 0.7, light: 1 },
  { id: 'pink', name: 'Pink', swatch: '#e08ab8', hue: 330, sat: 0.7, light: 1.25 },
  { id: 'green', name: 'Green', swatch: '#4e9a4a', hue: 115, sat: 0.6, light: 1 },
];

export const DEFAULT_LOOK = { hero: 'wanderer', tunic: 'blue', hair: 'chestnut' };
export const heroById = (id) => HEROES.find((h) => h.id === id) || HEROES[0];
export const tunicById = (id) => TUNICS.find((t) => t.id === id) || TUNICS[0];
export const hairById = (id) => HAIRS.find((t) => t.id === id) || HAIRS[0];

// A name typed on the creation screen, tidied up (letters, numbers, spaces,
// hyphens and apostrophes; up to 14 characters).
export function cleanName(raw) {
  return String(raw || '').replace(/[^\p{L}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
}

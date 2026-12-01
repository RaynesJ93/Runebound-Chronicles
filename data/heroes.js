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

export const DEFAULT_LOOK = { hero: 'wanderer', tunic: 'blue' };
export const heroById = (id) => HEROES.find((h) => h.id === id) || HEROES[0];
export const tunicById = (id) => TUNICS.find((t) => t.id === id) || TUNICS[0];

// A name typed on the creation screen, tidied up (letters, numbers, spaces,
// hyphens and apostrophes; up to 14 characters).
export function cleanName(raw) {
  return String(raw || '').replace(/[^\p{L}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
}

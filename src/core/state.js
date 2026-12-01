// The single game-state object. Everything that is saved lives here.
// When you add a field, give it a default here: older saves pick it up automatically.
// When you rename or restructure a field, bump SAVE_VERSION in save.js and add a migration.

import { defaultSkills } from '../skills/skills.js';
import { defaultEquipment } from '../items/equipment.js';

export function defaultState() {
  return {
    player: { area: 'brambleford', x: 16, y: 24, facing: 0, hp: 10, name: '', look: { hero: 'wanderer', tunic: 'blue', hair: 'chestnut' } }, // name and look: character creation (v0.71.0)
    run: { on: true, energy: 100 },
    settings: { dpad: 'auto', zoomStep: 0, autoRetaliate: true, attackStyle: 'accurate', rangedStyle: 'accurate', spell: 'windStrike',
      itemTap: 'use', textSpeed: 'normal', xpDrops: true, batterySaver: false },
    skills: defaultSkills(),
    inventory: Array(28).fill(null),
    equipment: defaultEquipment(),
    bank: [],
    boosts: {},
    grave: null,
    star: null, // the shooting star that's down right now (see data/stars.js)
    nextStarAt: 0, // play time (seconds) when the next star falls
    stats: { playTimeSec: 0, tilesWalked: 0, deaths: 0, kills: 0 },
    slayer: { task: null, streak: 0, points: 0, blocked: [], last: null }, // see data/slayer.js
    tasks: { done: [], bonus: [], c: {}, unseen: false, spent: 0, bankAt: 0, ring: null }, // achievements (data/tasks.js): done ids, tier bonuses paid, counters, task points spent, Banker's Bond and ring use
    holding: {}, // the bag of holding's contents (v0.59.0)
    pouch: {}, // the spell pouch's runes (v0.62.0)
    flags: { seenMoveHint: false },
    createdAt: Date.now(),
  };
}

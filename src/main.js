import { GAME_VERSION, BUILD_NAME } from './version.js';
import { Ticker } from './core/tick.js';
import { loadGame, saveGame, exportSave, importSave, wipeSave, setSlot, getSlot } from './core/save.js';
import { chooseSlot, leaveSlot, heroLook } from './ui/title.js';
import { setHero } from './render/art.js';
import { Area, adjacentTo } from './world/area.js';
import { findPath } from './world/pathfinding.js';
import { AREAS, START_AREA } from '../data/areas/index.js';
import { ACHIEVEMENTS, TASK_TIERS, pointsEarned, tierDone, PERKS, perkOn, LAMPS, HOLD_MAX, holdable, RING_SPOTS, RING_CHARGES, TOBIN_SPOT } from '../data/tasks.js';
import { NPCS, SLAYER_TIPS } from '../data/npcs.js';
import { Npc } from './entities/npc.js';
import { mulberry32 } from './core/rng.js';
import { createWorldView } from './render/world2d.js';
import { loadArt } from './render/art.js';
import { PlayerController } from './entities/player.js';
import { Input } from './input/input.js';
import { Hud } from './ui/hud.js';
import { Enemy } from './entities/enemy.js';
import { ENEMIES } from '../data/enemies.js';
import { Combat } from './combat/combat.js';
import { SkillBook, SKILL_NAME, MELEE_STYLES, RANGED_STYLES, SKILLS, XP_RATE } from './skills/skills.js';
import { SPELLS, UTILITY } from '../data/spells.js';
import { maxHit, effectiveLevel } from './combat/formulas.js';
import { Inventory } from './items/inventory.js';
import { Equipment, verb } from './items/equipment.js';
import { GroundItems } from './items/ground.js';
import { rollLoot } from './items/loot.js';
import { ITEMS, itemName, SETS } from '../data/items.js';
import { itemIcon } from './render/items.js';
import { iconUrl } from './render/icons.js';
import { Bank } from './items/bank.js';
import { Shop } from './items/shop.js';
import { SHOPS } from '../data/shops.js';
import { splitOnDeath, graveFee, reclaim, GRAVE_SECONDS, FREE_SECONDS } from './items/death.js';
import { TREES, AXES, SWING_TICKS } from '../data/woodcutting.js';
import { RECIPES, GROUP_OF, BONES } from '../data/fletching.js';
import { ROCKS, PICKAXES, MINE_TICKS, gemChance, rollGem, ETERNAL_CHANCE, SMELTS_TO } from '../data/mining.js';
import { STAR_SITES, DUST_PER_SIZE, FIRST_STAR, NEXT_STAR, STAR_LIFETIME, rollSize } from '../data/stars.js';
import { MAP_NAME } from '../data/mapLabels.js';
import { QUESTS, questStatus, questById, QUEST_HOOKS, QUEST_DROPS, QUEST_KILLS } from '../data/quests.js';
import { LODESTONES, lodestoneOpen } from '../data/lodestones.js';
import { TASKS, taskById, pickTask, pointsFor, SKIP_COST, BLOCK_COST, MAX_BLOCKS } from '../data/slayer.js';
import { SMELTING, SMITHING, saveBarChance } from '../data/smithing.js';
import { SPOTS, FISH_TICKS, spotLevel } from '../data/fishing.js';
import { COOKING } from '../data/cooking.js';
import { TANNING, SEWING, CRAFT_GROUP, LEATHERS, CUTTING, JEWELLERY, STUDDING, SPINNING, CLOTHS } from '../data/crafting.js';
import { ALTARS, runesPerEssence } from '../data/runecrafting.js';
import { mapPlace } from './ui/map.js';

// Uncut gem -> its cutting recipe.
const CUT_FROM = Object.fromEntries(CUTTING.map((r) => [Object.keys(r.uses)[0], r]));

const AUTOSAVE_TICKS = 50; // 30 seconds

function fail(message) {
  const el = document.getElementById('loading-text');
  if (el) el.textContent = message;
  document.getElementById('loading')?.classList.add('error');
}

function boot(create = null) {
  const canvas = document.getElementById('game');
  const { state, loaded } = loadGame();
  // A brand-new character from the title screen (v0.71.0).
  if (create && !loaded) Object.assign(state.player, { name: create.name, look: create.look });
  setHero(heroLook(state.player.look));

  // ---- World ---------------------------------------------------------------
  // Each area is built once, the first time you visit it, and kept.
  const hud = new Hud(document.getElementById('ui'));
  const input = new Input(canvas);
  input.bindDpad(hud.el.dpad);
  const worlds = new Map();
  const rng = mulberry32((Date.now() & 0xffffff) ^ 0x5bd1e995);

  function loadWorld(id) {
    state.tasks.c[`visit:${id}`] = 1; // achievements: places you've been (v0.58.0)
    if (worlds.has(id)) return worlds.get(id);
    const a = new Area(AREAS[id]());
    const v = createWorldView(canvas, a);
    const people = NPCS.filter((n) => n.area === id).map((d) => new Npc(d, a));
    // Spawns with `when(flags)` only appear once it's true (quest monsters).
    const live = new Set(a.spawns.filter((sp) => ENEMIES[sp.enemy] && (!sp.when || sp.when(state.flags))));
    const foes = [...live].map((sp) => new Enemy(ENEMIES[sp.enemy], sp, a));
    // Villagers block everyone; monsters block each other but not you.
    a.dynamicBlock = (x, y, who) => people.some((n) => n.occupies(x, y)) || (who !== 'player' && foes.some((e) => e.occupies(x, y)));
    // Tiles you can tap to look at something: props with text, and every
    // tile of a building (which shows its door text).
    const look = new Map();
    for (const p of a.props) if (p.interact) for (const t of p.tiles) look.set(a.idx(t.x, t.y), p);
    // Trees can be chopped: their trunk, and the canopy just above it.
    for (const p of a.props) {
      if ((p.type === 'ore' && ROCKS[p.variant]) || (p.type === 'fishingSpot' && SPOTS[p.variant]) || (p.type === 'altar' && ALTARS[p.variant])) { for (const t of p.tiles) look.set(a.idx(t.x, t.y), p); continue; }
      if (p.type !== 'tree' || !TREES[p.variant]) continue;
      for (const t of p.tiles) {
        look.set(a.idx(t.x, t.y), p);
        if (a.inBounds(t.x, t.y - 1) && !look.has(a.idx(t.x, t.y - 1)) && !a.isWalkable(t.x, t.y - 1)) look.set(a.idx(t.x, t.y - 1), p);
      }
    }
    for (const b of a.buildings) {
      // Tapping a building you can enter walks you in through its door.
      const door = b.enter ? { type: 'enter', tiles: b.doorTiles } : a.props.find((p) => p.type === 'door' && p.building === b.id);
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) look.set(a.idx(x, y), door);
    }
    const w = { id, area: a, view: v, npcs: people, enemies: foes, lookup: look, ground: new GroundItems(), live };
    worlds.set(id, w);
    return w;
  }

  let world = loadWorld(AREAS[state.player.area] ? state.player.area : START_AREA);
  let { area, view, npcs, enemies, lookup, ground } = world;
  if (!area.isWalkable(state.player.x, state.player.y)) Object.assign(state.player, area.spawn);
  state.player.area = area.id;
  const player = new PlayerController(area, state);
  let time = 0;
  let dying = false;

  // ---- Skills ----------------------------------------------------------------
  let levelUpAt = -99;
  let refreshSkills = () => {};
  const book = new SkillBook(state, {
    xp: (id, amount) => hud.xpDrop(id, amount),
    levelUp: (id, level, before) => {
      const name = SKILL_NAME[id];
      const oldCombat = combat.levelFrom(id, before);
      hud.levelUp(id, name, level);
      if (id === 'hitpoints') state.player.hp = Math.min(level, state.player.hp + (level - before));
      // combat level: its own banner, after the skill's level-up banner
      if (combat.level > oldCombat) { const cl = combat.level; setTimeout(() => hud.levelUp('attack', 'Combat level', cl), 3700); }
      levelUpAt = time;
      refreshSkills();
      refreshQuests();
      save();
    },
  });

  const inventory = new Inventory(state);
  const equipment = new Equipment(state, book, inventory);
  // Outfits like the prospector's give a little extra XP (and more for the full set).
  book.bonus = (skill) => {
    let b = 1;
    const sets = {};
    for (const slot of Object.keys(equipment.slots)) {
      const e = equipment.item(slot)?.equip;
      if (!e) continue;
      b += e.xpBonus?.[skill] || 0;
      if (e.set) sets[e.set] = (sets[e.set] || 0) + 1;
    }
    for (const [id, n] of Object.entries(sets)) if (SETS[id]?.skill === skill && n >= SETS[id].pieces) b += SETS[id].bonus;
    return b;
  };

  // ---- Combat ----------------------------------------------------------------
  const combat = new Combat({
    state, player, rng, skills: book, equipment, inventory,
    on: {
      message: (t) => hud.message(t),
      cantReach: () => hud.message("I can't reach that."),
      healed: () => hud.flashHeal(),
      inventoryChanged: () => refreshInventory(),
      // Arrows that didn't break land under the target, stacked per tile.
      arrowLanded: (id, x, y) => {
        const here = ground.at(x, y).find((g) => g.item === id && !g.rare);
        if (here) { here.qty++; here.expires = time + 120; } else ground.add(id, 1, x, y, time);
      },
      cast: (id) => taskCount(`cast:${id}`), // combat spells, for achievements
      runeSaver: () => perk('runeSaver') && rng() < 0.1,
      runeCount: (id) => runeCount(id),
      useRunes: (runes) => useRunes(runes),
      enemyDied: (e) => {
        state.stats.kills = (state.stats.kills || 0) + 1;
        taskCount(`kill:${e.def.id}`);
        slayerKill(e);
        if (e.summoned) return; // a boss's adds drop nothing
        // Story bosses set a flag when they fall (def.defeatFlag).
        if (e.def.defeatFlag && !state.flags[e.def.defeatFlag]) {
          state.flags[e.def.defeatFlag] = true;
          syncCaves();
          if (e.def.defeatText) hud.showDialog(e.def.defeatText);
          refreshQuests();
          save();
        }
        // Quest kills (data/quests.js, v0.70.0): defeating it moves a quest on.
        for (const qk of QUEST_KILLS) {
          if (qk.enemy !== e.def.id || !qk.when(state.flags)) continue;
          Object.assign(state.flags, qk.set);
          if (qk.say) hud.message(qk.say);
          refreshQuests();
          save();
        }
        // Quest items (data/quests.js): always dropped while you need one.
        for (const qd of QUEST_DROPS) {
          if (qd.enemy !== e.def.id || !qd.when(state.flags) || haveAnywhere(qd.item)) continue;
          ground.add(qd.item, 1, e.tile.x, e.tile.y, time, { rare: true });
          hud.message(qd.say);
        }
        for (const drop of rollLoot(e.def.loot, rng, perk('keenEye') ? 1.1 : 1)) {
          ground.add(drop.item, drop.qty, e.tile.x, e.tile.y, time, { rare: drop.rare || !!ITEMS[drop.item]?.rare, loot: true });
          if (drop.rare) hud.popCard({ kind: 'rare', title: 'Rare drop!', name: `${itemName(drop.item)}${drop.qty > 1 ? ` × ${drop.qty}` : ''}`, reward: `From the ${e.name.toLowerCase()}`, icon: itemIcon(drop.item).url });
        }
      },
      playerDied: () => die(),
      // A boss calls for help: its adds appear on free tiles around it.
      summon: (boss, id, n) => {
        const def = ENEMIES[id];
        if (!def) return;
        const spots = [];
        for (let r = 1; r <= 3 && spots.length < n; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const x = boss.tile.x + dx, y = boss.tile.y + dy;
          if (spots.length < n && Math.max(Math.abs(dx), Math.abs(dy)) === r && area.isFree(x, y) && !enemies.some((o) => o.occupies(x, y))
            && !(player.tile.x === x && player.tile.y === y)) spots.push({ x, y });
        }
        for (const sp of spots) {
          const add = new Enemy(def, sp, area);
          add.summoned = true;
          add.summonedBy = boss;
          add.state = 'fight';
          add.cooldown = 2;
          enemies.push(add);
        }
      },
      // Boss fight events: a chain snaps in phase 2; everything resets if the fight is abandoned.
      bossEvent: (boss, what) => {
        const pillars = area.props.filter((p) => p.pillar);
        if (what === 'phase2') { const p = pillars.find((q) => q.chain === 0); if (p) p.snapped = true; }
        if (what === 'reset') for (const p of pillars) { p.used = false; p.snapped = false; }
      },
    },
  });
  combat.setWorld(area, enemies);
  if (!(state.player.hp > 0) || state.player.hp > combat.maxHp) state.player.hp = combat.maxHp;

  // ---- Inventory -----------------------------------------------------------
  let refreshInventory = () => {};

  // ---- Saving --------------------------------------------------------------
  let lastSaved = loaded ? Date.now() : 0;
  let blockSaves = false;
  const save = () => {
    if (blockSaves) return false;
    const ok = saveGame(state);
    if (ok) lastSaved = Date.now();
    return ok;
  };
  const describeSave = () => {
    if (!lastSaved) return 'Your game saves automatically.';
    const secs = Math.round((Date.now() - lastSaved) / 1000);
    return `Saved automatically · last save ${secs < 5 ? 'just now' : secs < 90 ? `${secs} seconds ago` : `${Math.round(secs / 60)} minutes ago`}.`;
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
  window.addEventListener('pagehide', save);

  // ---- Settings ------------------------------------------------------------
  const coarse = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const DPAD_LABEL = { auto: 'Auto', on: 'On', off: 'Off' };
  const applySettings = () => {
    const s = state.settings;
    hud.setDpadVisible(s.dpad === 'on' || (s.dpad === 'auto' && coarse));
    hud.el.setDpad.textContent = DPAD_LABEL[s.dpad] || 'Auto';
    hud.el.setRetaliate.textContent = s.autoRetaliate === false ? 'Off' : 'On';
    s.zoomStep = view.setZoomStep(s.zoomStep || 0);
    hud.el.zoomVal.textContent = s.zoomStep > 0 ? `+${s.zoomStep}` : String(s.zoomStep);
    hud.el.setItemTap.textContent = s.itemTap === 'menu' ? 'Menu' : 'Use';
    hud.$('item-tap-sub').textContent = s.itemTap === 'menu' ? 'Always shows the options menu' : 'Eats, drinks, wields or wears it';
    hud.el.setTextSpeed.textContent = TEXT_LABEL[s.textSpeed] || 'Normal';
    hud.textSpeed = s.textSpeed;
    hud.el.setXpDrops.textContent = s.xpDrops === false ? 'Off' : 'On';
    hud.showXpDrops = s.xpDrops !== false;
    hud.el.setBattery.textContent = s.batterySaver ? 'On' : 'Off';
    const hold = coarse ? 'Long-press' : 'Right-click';
    hud.$('controls-help').textContent = `${hold} anything in the world or in your bag to see all its options (examine, walk here, drop…).`;
    hud.$('inv-help').textContent = s.itemTap === 'menu'
      ? `Tap an item for its options. Drag to rearrange.`
      : `Tap to eat, drink, wield or wear. ${hold} for more options (examine, drop…). Drag to rearrange.`;
  };
  const TEXT_LABEL = { normal: 'Normal', fast: 'Fast', instant: 'Instant' };
  const cycle = (key, order) => () => {
    state.settings[key] = order[(order.indexOf(state.settings[key]) + 1) % order.length];
    applySettings();
    save();
  };
  hud.el.setItemTap.addEventListener('click', cycle('itemTap', ['use', 'menu']));
  hud.el.setTextSpeed.addEventListener('click', cycle('textSpeed', ['normal', 'fast', 'instant']));
  hud.el.setXpDrops.addEventListener('click', cycle('xpDrops', [true, false]));
  hud.el.setBattery.addEventListener('click', cycle('batterySaver', [false, true]));
  const playTime = (secs) => {
    const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60);
    return h ? `${h} h ${m} min` : `${m} min`;
  };
  hud.el.version.textContent = `Emberscale Chronicles v${GAME_VERSION} · ${BUILD_NAME}`;
  hud.onSettingsOpen = () => {
    if (hud.el.screenInfo) hud.el.screenInfo.textContent = screenInfo();
    hud.el.saveStatus.textContent = describeSave();
    const st = state.stats;
    const rows = [
      ['Hero', `${state.player.name || 'Adventurer'} · slot ${getSlot()}`], ['Time played', playTime(st.playTimeSec)], ['Combat level', combat.level], ['Total level', book.total()],
      ['Monsters defeated', st.kills.toLocaleString('en-GB')], ['Deaths', st.deaths], ['Tiles walked', st.tilesWalked.toLocaleString('en-GB')],
    ];
    hud.$('adv-stats').innerHTML = rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
  };

  hud.el.setDpad.addEventListener('click', () => {
    const order = ['auto', 'on', 'off'];
    state.settings.dpad = order[(order.indexOf(state.settings.dpad) + 1) % order.length];
    applySettings();
  });
  const toggleRetaliate = () => {
    state.settings.autoRetaliate = state.settings.autoRetaliate === false;
    applySettings();
    refreshSkills();
  };
  hud.el.setRetaliate.addEventListener('click', toggleRetaliate);
  hud.$('set-retaliate2').addEventListener('click', toggleRetaliate);

  // Max hit for whatever you're fighting with right now.
  const currentMaxHit = () => {
    const lv = combat.skills;
    const b = equipment.bonuses();
    if (combat.mode === 'magic') return combat.spell.maxHit;
    if (combat.mode === 'ranged') return maxHit(effectiveLevel(lv.ranged, combat.rangedStyle.bonus.ranged || 0), b.rangedStr);
    return maxHit(effectiveLevel(lv.strength, combat.style.bonus.strength || 0), b.str);
  };

  // The choices in the Combat tab depend on your weapon: melee styles, bow styles or spells.
  const styleChoices = () => {
    const lv = combat.skills;
    if (combat.mode === 'magic') {
      const runes = (sp) => Object.entries(sp.runes).map(([id, n]) => `${n} ${ITEMS[id].name.replace(' rune', '')}`).join(', ');
      return {
        intro: 'Choose a spell. Every attack casts it, using its runes from your bag.',
        current: combat.spell.id,
        // icon: the spell's element rune (spells have no pictures of their own yet)
        list: SPELLS.map((sp) => ({ id: sp.id, name: sp.name, icon: { wind: 'airRune', water: 'waterRune', earth: 'earthRune', fire: 'fireRune' }[sp.colour] || 'magic', locked: lv.magic < sp.level, sub: `Magic ${sp.level} · max hit ${sp.maxHit} · ${runes(sp)}` })),
      };
    }
    if (combat.mode === 'ranged') {
      return {
        intro: 'Pick how you shoot. Arrows come from your ammo slot.',
        current: combat.rangedStyle.id,
        list: RANGED_STYLES.map((st) => ({ id: st.id, name: st.name, icon: st.id === 'accurate' ? 'ranged' : st.id, sub: `Trains ${st.trains}` })),
      };
    }
    return {
      intro: 'Pick how you fight. Each style gives a small bonus and decides which skill your XP goes to.',
      current: combat.style.id,
      list: MELEE_STYLES.map((st) => ({ id: st.id, name: st.name, icon: st.id, sub: `Trains ${st.trains}` })),
    };
  };

  // Skills panel: levels, progress, and the Combat tab with attack styles.
  refreshSkills = () => {
    if (!hud.skillsOpen) return;
    hud.renderSkills(book, combat.level, state.boosts);
    const w = equipment.weapon;
    const c = styleChoices();
    const reach = combat.mode === 'melee' ? 'melee' : `range ${combat.range} tiles`;
    hud.renderStyles(c.list, c.current, state.settings.autoRetaliate !== false,
      `Max hit: ${currentMaxHit()} · Combat level: ${combat.level} · ${w.name} (${reach}, ${(combat.speed * 0.6).toFixed(1)} s per attack).`, c.intro);
    const runes = (sp) => Object.entries(sp.runes).map(([id, n]) => `${n} ${ITEMS[id].name.replace(' rune', '').toLowerCase()}`).join(', ');
    hud.renderUtility(UTILITY.map((sp) => ({ id: sp.id, name: sp.name, icon: sp.teleport ? 'lawRune' : 'natureRune', locked: combat.skills.magic < sp.level,
      sub: `Magic ${sp.level} · ${runes(sp)}${sp.alch ? ` · ${Math.round(sp.alch * 100)}% of an item's value` : ''}` })));
  };

  // Spellbook spells (v0.51.0). Teleports go at once; transmuting waits for you
  // to tap an item in your bag (pendingAlch).
  let pendingAlch = null;
  const payRunes = (sp) => {
    if (combat.skills.magic < sp.level) { hud.message(`You need a Magic level of ${sp.level} to cast ${sp.name}.`); return false; }
    const missing = Object.entries(sp.runes).find(([id, n]) => runeCount(id) < n);
    if (missing) { hud.message(`You don't have enough ${ITEMS[missing[0]].name.toLowerCase()}s to cast ${sp.name}.`); return false; }
    return true;
  };
  hud.onCast = (id) => {
    const sp = UTILITY.find((x) => x.id === id);
    if (!sp || !payRunes(sp)) return;
    if (sp.teleport) {
      if (combat.target || enemies.some((e) => !e.dead && e.state === 'fight')) { hud.message("You can't teleport while you're fighting."); return; }
      useRunes(sp.runes);
      book.add('magic', sp.xp);
      hud.closeSkills();
      hud.message(`You cast ${sp.name}.`);
      travel({ to: sp.teleport.to, at: { x: sp.teleport.x, y: sp.teleport.y }, offset: 0, facing: Math.PI });
      return;
    }
    pendingAlch = { sp, at: Date.now() };
    hud.closeSkills();
    hud.openInventory();
    hud.message(`${sp.name}: tap the item to turn into coins.`);
  };
  const transmuting = (i) => {
    const sp = pendingAlch.sp;
    pendingAlch = null;
    const s = inventory.slots[i];
    if (!s) return;
    const def = ITEMS[s.id];
    if (s.id === 'coins') { hud.message("You can't turn coins into coins."); return; }
    if (!def.value) { hud.message(`The ${def.name.toLowerCase()} has no value. Alchemy can't touch it.`); return; }
    if (!payRunes(sp)) return;
    useRunes(sp.runes);
    const coins = Math.max(1, Math.floor(def.value * sp.alch));
    if (s.qty > 1) inventory.remove(s.id, 1); else inventory.removeSlot(i);
    inventory.add('coins', coins);
    book.add('magic', sp.xp);
    taskCount(`cast:${sp.id}`);
    hud.message(`The ${def.name.toLowerCase()} melts into ${coins} coins.`);
    refreshInventory();
    save();
  };
  hud.onSkillsOpen = () => refreshSkills();
  // Map: where you are, and the people and monsters around you right now.
  let mapRefreshAt = 0;
  const refreshMap = () => {
    const here = mapPlace(area.id, state.player.x, state.player.y);
    hud.mapStar = state.star;
    hud.mapFlags = state.flags;
    hud.setMapHere(here, here.id === area.id ? { npcs, enemies } : null);
  };
  hud.onMapOpen = () => refreshMap();
  // The Guide button glows until a new player first opens it.
  hud.setGuideSeen(!!state.flags.seenGuide);
  hud.onGuideOpen = () => { if (!state.flags.seenGuide) { state.flags.seenGuide = true; save(); } };
  // Quest journal. A quest you can start glows the button until you've opened the journal.
  const questCtx = () => ({ flags: state.flags, level: (sk) => book.level(sk), count: (id) => inventory.count(id), have: (id) => haveAnywhere(id),
    holdingPickaxe: () => PICKAXES.some((t) => hasItem(t.id)) });
  const refreshQuests = () => {
    syncCaves(); // doors, caves and lodestones the story has just opened or woken
    const c = questCtx();
    hud.setQuestsNew(QUESTS.some((q) => questStatus(q, c) === 'available' && !state.flags[`seenQuest_${q.id}`]));
    if (hud.questsOpen) hud.renderQuests(c);
  };
  hud.onQuestsOpen = () => {
    const c = questCtx();
    for (const q of QUESTS) if (questStatus(q, c) === 'available') state.flags[`seenQuest_${q.id}`] = true;
    hud.renderQuests(c);
    refreshQuests();
    save();
  };
  refreshQuests();
  // Inventory panel: tap for options, drag to rearrange.
  refreshInventory = () => {
    currentLook();
    if (!hud.invOpen) return;
    hud.renderInventory(inventory.slots);
    hud.renderEquipment(equipment.slots, equipment.bonuses(), equipment.weapon, currentMaxHit());
  };
  const wear = (i) => {
    const r = equipment.equipFromInventory(i);
    if (!r.ok) { hud.message(r.msg); return; }
    refreshInventory();
    refreshSkills();
    save();
  };
  // The slayer ring (Kesta's shop): check your task, or teleport to her camp or
  // the Slayer Caverns, as often as you like (not mid-fight). Worn or in the bag.
  const ringOptions = () => [
    { label: 'Check task', fn: () => hud.showDialog([taskText()], null, 'Slayer ring') },
    { label: "Teleport: Hunters' camp", fn: () => ringTeleport('route1', 31, 80, "Kesta's camp") },
    { label: 'Teleport: Slayer Caverns', fn: () => ringTeleport('slayerCave', 32, 41, 'the Slayer Caverns') },
  ];
  const ringTeleport = (to, x, y, name) => {
    if (combat.target || enemies.some((e) => !e.dead && e.state === 'fight')) { hud.message("You can't teleport while you're fighting."); return; }
    hud.message(`The gem in the ring flashes green, and you're pulled away to ${name}.`);
    travel({ to, at: { x, y }, offset: 0, facing: Math.PI });
  };
  hud.onGearTap = (slot, x, y) => {
    const s = equipment.slots[slot];
    if (!s) return;
    const def = ITEMS[s.id];
    hud.showMenu(x, y, describe({ item: s.id, qty: s.qty }), [
      ...(s.id === 'slayerRing' ? ringOptions() : []),
      { label: 'Remove', fn: () => {
        const r = equipment.unequip(slot);
        if (!r.ok && r.msg) hud.message(r.msg);
        refreshInventory();
        refreshSkills();
        save();
      } },
      { label: 'Examine', fn: () => hud.message(def.examine) },
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  hud.onInventoryOpen = () => refreshInventory();
  hud.onSlotSwap = (a, b) => { inventory.swap(a, b); refreshInventory(); save(); };
  // Tapping an item does its main thing (eat, drink, wield, wear), like OSRS
  // mobile. Items without one — or everything, if you prefer menus — show the menu.
  const quickUse = (i, x, y) => {
    const id = inventory.slots[i]?.id;
    const def = ITEMS[id];
    if (!def) return null;
    if (GROUP_OF[id]) return () => fletchMenu(GROUP_OF[id], x, y);
    if (id in CRAFT_GROUP) {
      const group = CRAFT_GROUP[id] || LEATHERS.find((l) => inventory.count(l)) || null;
      return () => sewMenu(group, x, y);
    }
    if (ITEMS[id]?.noted) return () => hud.message(`These are bank notes. Put them in a bank, or a supply chest (Copperdeep Mine or Whispering Vale), to turn them back into ${itemName(ITEMS[id].noted).toLowerCase()}.`);
    if (id === 'cowhide') return () => hud.message("Tan cowhides into leather at Hilda's tanning rack, by the cow field.");
    if (SPINNING.some((r) => r.uses[id])) return () => hud.message(`Spin ${itemName(id).toLowerCase()} into cloth at a spinning wheel: by Hilda's tanning rack, or in Lumenhaven's market (Crafting ${SPINNING.find((r) => r.uses[id]).level}).`);
    if (id === 'stalkerHide' || id === 'wyrmHide') return () => hud.message(`Tan ${itemName(id).toLowerCase()}s at Hilda's tanning rack, by the cow field (Crafting ${TANNING.find((r) => r.uses[id]).level}).`);
    if (/^raw/.test(id)) return () => hud.message('Cook this on a fire: the cooking pit by the pond, or the goblins\' campfire.');
    if (CUT_FROM[id] || id === 'chisel') return () => cutMenu(x, y);
    if (id === 'steelStuds') return () => studMenu(x, y);
    if (id === 'coalBag' || id === 'gemBag') return () => openBag(i);
    if (LAMPS[id]) return () => rubLamp(i, x, y);
    if (id === 'coinPouch') return () => openPouch(i);
    if (id === 'bagOfHolding') return () => holdingMenu(x, y);
    if (id === 'spellPouch') return () => pouchMenu(x, y);
    if (id === 'taskmasterRing') return () => taskRingMenu(x, y);
    if (id === 'taskMasterCape') return () => hud.showMenu(x, y, 'Task Master cape', [{ label: 'Wear', fn: () => wear(i) }, { label: 'Teleport to Tobin', fn: capeToTobin }, { label: 'Cancel', fn: () => {} }]);
    if (def.read) return () => readItem(id);
    if (id === 'slayerGem') return () => hud.showDialog([taskText()], null, 'Slayer gem');
    if (id === 'huntersScroll') return () => readScroll(i);
    if (id === 'slayerRing') return () => hud.showMenu(x, y, 'Slayer ring', [{ label: 'Wear', fn: () => wear(i) }, ...ringOptions(), { label: 'Cancel', fn: () => {} }]);
    if (/Mould$/.test(id)) return () => hud.message('Use a mould at a furnace, with a silver or gold bar, to cast jewellery.');
    if (id === 'silverBar' || id === 'goldBar') return () => hud.message('Cast it into rings and amulets at a furnace, with a ring or amulet mould.');
    if (id === 'knife') return () => fletchMenu(inventory.count('logs') ? 'logs' : inventory.count('oakLogs') ? 'oakLogs' : BONES.find((b) => inventory.count(b)) || null, x, y);
    if (def.food || def.potion) return () => eat(i);
    if (def.equip) return () => wear(i);
    return null;
  };
  hud.onSlotTap = (i, x, y) => {
    if (pendingAlch && Date.now() - pendingAlch.at < 30000) { transmuting(i); return; } // the next tap after casting transmuting
    pendingAlch = null;
    const use = state.settings.itemTap === 'menu' ? null : quickUse(i, x, y);
    if (use) use(); else hud.onSlotMenu(i, x, y);
  };
  hud.onSlotMenu = (i, x, y) => {
    const s = inventory.slots[i];
    if (!s) return;
    const def = ITEMS[s.id];
    const options = [];
    if (GROUP_OF[s.id]) options.push({ label: BONES.includes(s.id) ? 'Carve' : 'Fletch', fn: () => fletchMenu(GROUP_OF[s.id], x, y) });
    if (CRAFT_GROUP[s.id]) options.push({ label: 'Sew', fn: () => sewMenu(CRAFT_GROUP[s.id], x, y) });
    if (CUT_FROM[s.id] || s.id === 'chisel') options.push({ label: 'Cut', fn: () => cutMenu(x, y) });
    if (s.id === 'steelStuds') options.push({ label: 'Stud leather', fn: () => studMenu(x, y) });
    if (s.id === 'coalBag' || s.id === 'gemBag') options.push({ label: 'Open', fn: () => openBag(i) });
    if (LAMPS[s.id]) options.push({ label: 'Rub', fn: () => rubLamp(i, x, y) });
    if (s.id === 'coinPouch') options.push({ label: 'Open', fn: () => openPouch(i) });
    if (s.id === 'bagOfHolding') options.push({ label: 'Take out', fn: () => holdingMenu(x, y) });
    if (s.id === 'spellPouch') options.push({ label: 'Open', fn: () => pouchMenu(x, y) });
    if (s.id === 'taskmasterRing') options.push({ label: 'Teleport', fn: () => taskRingMenu(x, y) });
    if (s.id === 'taskMasterCape') options.push({ label: 'Teleport to Tobin', fn: capeToTobin });
    if (def.read) options.push({ label: 'Read', fn: () => readItem(s.id) });
    if (s.id === 'huntersScroll') options.push({ label: 'Read', fn: () => readScroll(i) });
    if (s.id === 'slayerGem') options.push({ label: 'Check task', fn: () => hud.showDialog([taskText()], null, 'Slayer gem') });
    if (s.id === 'slayerRing') options.push(...ringOptions());
    if (def.food) options.push({ label: 'Eat', fn: () => eat(i) });
    if (def.potion) options.push({ label: 'Drink', fn: () => eat(i) });
    if (def.equip) {
      const v = verb(s.id);
      options.push({ label: v === 'wield' ? 'Wield' : 'Wear', fn: () => wear(i) });
    }
    hud.showMenu(x, y, describe({ item: s.id, qty: s.qty }), [
      ...options,
      { label: 'Examine', fn: () => hud.message(`${def.examine}${def.stackable && s.qty > 1 ? ` (${s.qty.toLocaleString('en-GB')})` : ''}`) },
      { label: 'Drop', fn: () => {
        const it = inventory.removeSlot(i);
        if (!it) return;
        ground.add(it.id, it.qty, player.tile.x, player.tile.y, time, { mine: true });
        refreshInventory();
        save();
      } },
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  hud.onStylePick = (id) => {
    if (combat.mode === 'magic') {
      const sp = SPELLS.find((x) => x.id === id);
      if (combat.skills.magic < sp.level) { hud.message(`You need a Magic level of ${sp.level} to cast ${sp.name}.`); return; }
      state.settings.spell = id;
      hud.message(`Spell: ${sp.name}.`);
    } else if (combat.mode === 'ranged') {
      state.settings.rangedStyle = id;
      hud.message(`Ranged style: ${combat.rangedStyle.name} (trains ${combat.rangedStyle.trains}).`);
    } else {
      state.settings.attackStyle = id;
      hud.message(`Attack style: ${combat.style.name} (trains ${combat.style.trains}).`);
    }
    refreshSkills();
    refreshInventory();
  };
  const zoomBy = (d) => { state.settings.zoomStep = (state.settings.zoomStep || 0) + d; applySettings(); };
  hud.$('zoom-in').addEventListener('click', () => zoomBy(1));
  hud.$('zoom-out').addEventListener('click', () => zoomBy(-1));

  hud.$('save-now').addEventListener('click', () => {
    hud.toast(save() ? 'Game saved.' : "Couldn't save — storage may be full or blocked.");
    hud.el.saveStatus.textContent = describeSave();
  });
  hud.$('save-copy').addEventListener('click', async () => {
    const code = exportSave(state);
    try {
      await navigator.clipboard.writeText(code);
      hud.toast('Save code copied.');
    } catch {
      hud.el.importBox.classList.remove('hidden');
      hud.el.importText.value = code;
      hud.el.importText.select();
      hud.toast('Select the code and copy it.');
    }
  });
  hud.$('save-download').addEventListener('click', () => {
    const blob = new Blob([exportSave(state)], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `emberscale-save-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });
  hud.$('import-go').addEventListener('click', () => {
    try {
      const imported = importSave(hud.el.importText.value);
      blockSaves = true;
      saveGame(imported);
      hud.toast('Save loaded. Restarting…');
      setTimeout(() => location.reload(), 600);
    } catch (err) {
      hud.toast(err.message);
    }
  });
  // v0.71.0: save, then back to the title screen to pick another slot.
  hud.$('save-switch').addEventListener('click', () => {
    save();
    blockSaves = true;
    leaveSlot();
    location.reload();
  });
  const resetBtn = hud.$('save-reset');
  resetBtn.addEventListener('click', () => {
    if (resetBtn.dataset.armed !== '1') {
      resetBtn.dataset.armed = '1';
      resetBtn.textContent = 'Tap again to erase this slot';
      return;
    }
    blockSaves = true;
    wipeSave();
    leaveSlot(); // back to the title screen, to make a new character in this slot
    location.reload();
  });

  // ---- Movement and interaction -------------------------------------------
  // What you're busy doing: chopping a tree or fletching. Moving, fighting
  // or tapping somewhere else stops it.
  let activity = null;
  let skillLungeAt = -99;
  let lastStation = null; // the furnace, anvil or fire you last used
  const stopActivity = () => { if (activity) { activity = null; save(); } };
  let marker = null;
  let goal = null; // what we're walking towards, so we can re-plan if blocked
  let talkTarget = null; // villager waiting for us to arrive
  let transitioning = false;

  const releaseTalkTarget = () => {
    if (talkTarget && !hud.dialogOpen) talkTarget.busy = false;
    talkTarget = null;
  };

  const walkTo = (tx, ty) => {
    stopActivity();
    goal = { walk: { x: tx, y: ty } };
    const s = player.pathStart;
    const path = findPath(area, s.x, s.y, (x, y) => x === tx && y === ty, { x: tx, y: ty });
    player.setPath(path);
    marker = path && path.length ? path.at(-1) : null;
  };

  const interactWith = (prop) => {
    stopActivity();
    goal = { prop };
    const s = player.pathStart;
    const isGoal = prop.goal || adjacentTo(prop.tiles);
    const path = isGoal(s.x, s.y) ? [] : findPath(area, s.x, s.y, isGoal);
    if (!path) {
      hud.message("I can't reach that.");
      if (prop.npc) prop.npc.busy = false;
      return;
    }
    player.setPath(path, { prop, isGoal });
    marker = path.length ? path.at(-1) : null;
  };

  const talkTo = (npc) => {
    releaseTalkTarget();
    talkTarget = npc;
    npc.busy = true; // stand still while we walk over
    // Shopkeepers and bankers can be spoken to across their counter.
    const r = npc.def.talkRange || 1;
    const t = npc.standTile;
    const goal = r > 1 ? (x, y) => (x === t.x || y === t.y) && Math.abs(x - t.x) + Math.abs(y - t.y) <= r && (x !== t.x || y !== t.y) : null;
    interactWith({ npc, tiles: [t], goal });
  };

  // ---- Picking things up ----------------------------------------------------
  let pickup = null; // { x, y, entry } — entry null means "take everything here"

  const describe = (g) => `${itemName(g.item)}${g.qty > 1 ? ` × ${g.qty.toLocaleString('en-GB')}` : ''}`;

  const tryPickup = () => {
    if (!pickup || player.moving) return;
    const { x, y, entry } = pickup;
    if (player.tile.x !== x || player.tile.y !== y) {
      if (!player.path.length) pickup = null; // couldn't get there
      return;
    }
    pickup = null;
    const pile = entry ? (ground.has(entry) ? [entry] : []) : ground.at(x, y);
    if (!pile.length) { hud.message("Too late, it's gone!"); return; }
    for (const g of pile) {
      const got = inventory.add(g.item, g.qty);
      if (got > 0) hud.message(`You pick up: ${itemName(g.item)}${got > 1 ? ` × ${got.toLocaleString('en-GB')}` : ''}.`);
      // Bones from monsters count for the "Collect N bones" achievements (v0.71.8);
      // bones you dropped yourself don't. (Only bones: "craft"/"cut" tasks count what you make.)
      if (got > 0 && g.loot && BONES.includes(g.item)) taskCount(`get:${g.item}`, got);
      if (got === g.qty) ground.remove(g);
      else { g.qty -= got; hud.message("You don't have enough inventory space."); break; }
    }
    refreshInventory();
    save();
  };

  const goPickup = (x, y, entry) => {
    combat.stop();
    releaseTalkTarget();
    pickup = { x, y, entry };
    if (!player.moving && player.tile.x === x && player.tile.y === y) { tryPickup(); return; }
    walkTo(x, y);
  };

  // Someone stepped into our path: plan again around them.
  player.onBlocked = () => {
    if (combat.target) { combat.approach(); return; }
    if (!goal) return;
    if (goal.prop) interactWith(goal.prop.npc ? { npc: goal.prop.npc, tiles: [goal.prop.npc.standTile] } : goal.prop);
    else walkTo(goal.walk.x, goal.walk.y);
  };

  // NPCs may step onto a tile only if nobody (player or NPC) is there or heading there,
  // and never onto an exit.
  const tileFreeForNpc = (x, y, self) => {
    if (player.tile.x === x && player.tile.y === y) return false;
    if (player.moving && player.to.x === x && player.to.y === y) return false;
    if (area.exitAt.has(area.idx(x, y))) return false;
    return !npcs.some((n) => n !== self && n.occupies(x, y)) && !enemies.some((e) => e.occupies(x, y));
  };

  // You died: fade out, wake up in Brambleford at full health.
  // (Item loss and the gravestone arrive with the bank in Batch 8.)
  const die = () => {
    if (dying) return;
    dying = true;
    stopActivity();
    player.frozen = true;
    player.stop();
    combat.stop();
    releaseTalkTarget();
    marker = null;
    goal = null;
    hud.message('Oh dear, you are dead!');
    // Keep your 3 most valuable items; the rest go into a gravestone here.
    const { kept, lost } = splitOnDeath(inventory, equipment);
    const hadGrave = !!state.grave;
    if (lost.length) {
      state.grave = { area: area.id, x: player.tile.x, y: player.tile.y, items: lost, createdAt: state.stats.playTimeSec };
    }
    state.boosts = {};
    refreshInventory();
    setTimeout(() => hud.setFade(true), 900);
    setTimeout(() => {
      world = loadWorld(START_AREA);
      ({ area, view, npcs, enemies, lookup, ground } = world);
      combat.setWorld(area, enemies);
      syncStar();
      syncForge();
      syncCaves();
      view.resize();
      applySettings();
      const s = area.spawn;
      player.teleport(area, s.x, s.y, s.facing ?? 0);
      state.player.hp = combat.maxHp;
      state.stats.deaths = (state.stats.deaths || 0) + 1;
      player.frozen = false;
      dying = false;
      save();
      hud.setFade(false);
      hud.showArea(area.name);
      hud.message('You wake up at home, feeling a little dizzy.');
      if (kept.length) hud.message(`You kept: ${kept.join(', ')}.`);
      if (lost.length) hud.message('The rest of your things are in a gravestone where you fell. You have 15 minutes to get them back.');
      if (hadGrave && lost.length) hud.message('Your older gravestone has crumbled away.');
    }, 1300);
  };

  // Walk into another area: fade out, swap the map, fade in.
  const travel = (exit) => {
    stopActivity();
    transitioning = true;
    player.frozen = true;
    player.stop();
    releaseTalkTarget();
    combat.stop();
    marker = null;
    goal = null;
    hud.setFade(true);
    setTimeout(() => {
      world = loadWorld(exit.to);
      ({ area, view, npcs, enemies, lookup, ground } = world);
      combat.setWorld(area, enemies);
      syncStar();
      syncForge();
      syncCaves();
      view.resize();
      applySettings();
      player.teleport(area, exit.at.x + exit.offset, exit.at.y, exit.facing ?? player.facing);
      player.frozen = false;
      if (exit.to === 'route1') state.flags.visitedRoute1 = true;
      save();
      hud.setFade(false);
      hud.showArea(area.name);
      transitioning = false;
    }, 320);
  };

  const firstMove = () => {
    if (!state.flags.seenMoveHint) {
      state.flags.seenMoveHint = true;
      hud.hideHint();
    }
  };

  // What's at a tile: monsters and villagers also answer for the tile above
  // their feet, because they're drawn tall.
  const whatsAt = (t) => ({
    foe: enemies.find((e) => e.occupies(t.x, t.y)) || enemies.find((e) => e.occupies(t.x, t.y + 1)),
    npc: npcs.find((n) => n.occupies(t.x, t.y)) || npcs.find((n) => n.occupies(t.x, t.y + 1)),
    pile: ground.at(t.x, t.y),
    grave: state.grave && state.grave.area === area.id && state.grave.x === t.x && state.grave.y === t.y ? state.grave : null,
    prop: lookup.get(area.idx(t.x, t.y)),
  });

  const attackFoe = (foe) => {
    stopActivity();
    pickup = null;
    releaseTalkTarget();
    goal = null;
    marker = null;
    combat.attack(foe);
    firstMove();
  };
  const goToGrave = (t) => interactWith({ tiles: [{ x: t.x, y: t.y }], grave: true, goal: (x, y) => Math.abs(x - t.x) + Math.abs(y - t.y) <= 1 });
  const useProp = (prop) => {
    if (prop.pillar) combat.stop(); // walk over to the pillar instead of swinging at the boss
    if (prop.type === 'enter') walkTo(prop.tiles[0].x, prop.tiles[0].y);
    else interactWith(prop);
  };
  const walkHere = (t) => { pickup = null; combat.stop(); releaseTalkTarget(); walkTo(t.x, t.y); firstMove(); };
  const ready = () => !(hud.settingsOpen || transitioning || dying);

  input.onTap = (sx, sy) => {
    if (hud.menuOpen) { hud.closeMenu(); return; }
    if (hud.dialogOpen) { hud.advanceDialog(); return; }
    if (!ready()) return;
    const t = view.screenToTile(sx, sy);
    if (!area.inBounds(t.x, t.y)) return;
    const at = whatsAt(t);
    // Monsters: tap to attack.
    if (at.foe) { attackFoe(at.foe); return; }
    combat.stop();
    if (at.npc) { pickup = null; talkTo(at.npc); firstMove(); return; }
    // Loot on the ground: one item -> go and take it; a pile -> choose.
    if (at.pile.length) {
      firstMove();
      if (at.pile.length === 1) { goPickup(t.x, t.y, at.pile[0]); return; }
      hud.showMenu(sx, sy, 'Items here', [
        ...at.pile.slice(0, 8).map((g) => ({ label: `Take ${describe(g)}`, icon: itemIcon(g.item).url, fn: () => goPickup(t.x, t.y, g) })),
        { label: 'Take everything', fn: () => goPickup(t.x, t.y, null) },
        { label: 'Walk here', fn: () => walkHere(t) },
      ]);
      return;
    }
    pickup = null;
    releaseTalkTarget();
    if (at.grave) { goToGrave(t); return; }
    if (at.prop) useProp(at.prop);
    else walkTo(t.x, t.y);
    firstMove();
  };

  // Long-press (phone) or right-click (computer): every option for what's there.
  const PROP_NAME = { sign: 'sign', door: 'door', well: 'well', stall: 'stall', brokenCart: 'broken cart', lodestone: 'lodestone', runeDoor: 'rune door', grubnakStatue: 'stone Grubnak', brokenBarrel: 'barrel', toppledBarrel: 'barrel', smashedBarrel: 'broken barrel', counter: 'counter', bankBooth: 'bank booth', fallenTree: 'fallen tree', logPile: 'log pile', tent: 'tent', campfire: 'campfire', scarecrow: 'scarecrow', lamp: 'lamp' };
  input.onLongPress = (sx, sy) => {
    if (hud.dialogOpen || !ready()) return;
    const t = view.screenToTile(sx, sy);
    if (!area.inBounds(t.x, t.y)) return;
    const at = whatsAt(t);
    const opts = [];
    let title = null;
    if (at.foe && !at.foe.dead) {
      const f = at.foe;
      title = `${f.name} (level ${f.def.level})`;
      opts.push({ label: `Attack ${f.name}`, fn: () => attackFoe(f) });
      opts.push({ label: `Examine ${f.name}`, fn: () => hud.message(f.def.examine) });
    }
    if (at.npc) {
      const n = at.npc;
      title ||= n.name;
      opts.push({ label: `Talk to ${(n.def.short || n.name.split(' ')[0])}`, fn: () => { combat.stop(); pickup = null; talkTo(n); firstMove(); } });
      opts.push({ label: `Examine ${(n.def.short || n.name.split(' ')[0])}`, fn: () => hud.message(n.def.examine || `${n.name}.`) });
    }
    for (const g of at.pile.slice(0, 6)) {
      opts.push({ label: `Take ${describe(g)}`, icon: itemIcon(g.item).url, fn: () => { firstMove(); goPickup(t.x, t.y, g); } });
    }
    if (at.pile.length) opts.push({ label: `Examine ${itemName(at.pile[0].item)}`, fn: () => hud.message(ITEMS[at.pile[0].item].examine) });
    if (at.grave) {
      title ||= 'Your gravestone';
      opts.push({ label: 'Reclaim items', fn: () => { combat.stop(); goToGrave(t); } });
    }
    if (at.prop && !at.foe && !at.npc) {
      const p = at.prop;
      const tree = p.type === 'tree' ? TREES[p.variant] : null;
      if (tree) {
        title ||= p.depleted ? 'Tree stump' : tree.name;
        if (!p.depleted) opts.push({ label: `Chop down ${tree.name}`, fn: () => { combat.stop(); useProp(p); } });
        opts.push({ label: 'Examine', fn: () => hud.message(p.depleted ? 'A stump. The tree will grow back soon.' : `${tree.examine} (Woodcutting ${tree.level})`) });
      } else if (p.type === 'altar' && ALTARS[p.variant]) {
        const alt = ALTARS[p.variant];
        title ||= alt.name;
        opts.push({ label: 'Craft runes', fn: () => { combat.stop(); useProp(p); } });
        opts.push({ label: 'Examine', fn: () => hud.message(`${alt.examine} (Runecrafting ${alt.level})`) });
      } else if (p.type === 'fishingSpot' && SPOTS[p.variant]) {
        const spot = SPOTS[p.variant];
        title ||= `Fishing spot (${spot.verb.toLowerCase()})`;
        opts.push({ label: `${spot.verb} Fishing spot`, fn: () => { combat.stop(); useProp(p); } });
        opts.push({ label: 'Examine', fn: () => hud.message(spot.examine) });
      } else if (p.type === 'ore' && ROCKS[p.variant]) {
        const rock = ROCKS[p.variant];
        title ||= p.depleted ? 'Empty rock' : rock.name;
        if (!p.depleted) opts.push({ label: `Mine ${rock.name}`, fn: () => { combat.stop(); useProp(p); } });
        opts.push({ label: 'Examine', fn: () => hud.message(p.depleted ? 'There is no ore left in this rock right now.' : `${rock.examine} (Mining ${rock.level})`) });
      } else if (p.type === 'enter') {
        const b = area.buildings.find((x) => x.doorTiles === p.tiles);
        opts.push({ label: `Enter ${b?.label || 'building'}`, fn: () => { combat.stop(); useProp(p); } });
      } else if (p.action) {
        const ACTION_LABEL = { bank: 'Use bank booth', shop: 'Trade', smelt: 'Smelt ore', smith: 'Smith metal', cook: 'Cook food', tan: 'Tan hides', spin: 'Spin' };
        opts.push({ label: p.type === 'campChest' ? 'Open supply chest' : ACTION_LABEL[p.action] || 'Use', fn: () => { combat.stop(); useProp(p); } });
      } else if (p.interact) {
        opts.push({ label: `Look at ${p.name || PROP_NAME[p.type] || p.type || 'this'}`, fn: () => { combat.stop(); useProp(p); } });
      }
    }
    if (area.isWalkable(t.x, t.y)) opts.push({ label: 'Walk here', fn: () => walkHere(t) });
    opts.push({ label: 'Cancel', fn: () => {} });
    hud.showMenu(sx, sy, title, opts);
  };

  // There's no run button any more: you always run (it never tires you out).
  state.run.on = true;

  input.onKey = (e) => {
    if (e.code === 'Equal' || e.code === 'NumpadAdd') zoomBy(1);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoomBy(-1);
    else if (e.code === 'Escape') { if (hud.menuOpen) hud.closeMenu(); else if (hud.dialogOpen) hud.advanceDialog(); else if (hud.settingsOpen) { hud.closeSettings(); hud.closeSkills(); hud.closeInventory(); hud.closeMap(); hud.closeGuidePanel(); hud.closeQuests(); } }
    else if (e.code === 'KeyQ' && !hud.dialogOpen) { if (hud.questsOpen) hud.closeQuests(); else hud.openQuests(); }
    else if (e.code === 'KeyG' && !hud.dialogOpen) { if (hud.guideOpen) hud.closeGuidePanel(); else hud.openGuidePanel(); }
    else if (e.code === 'KeyM' && !hud.dialogOpen) { if (hud.mapOpen) hud.closeMap(); else hud.openMap(); }
    else if ((e.code === 'KeyI' || e.code === 'KeyB') && !hud.dialogOpen) { if (hud.invOpen) hud.closeInventory(); else hud.openInventory(); }
    else if (e.code === 'KeyK' && !hud.dialogOpen) { if (hud.skillsOpen) hud.closeSkills(); else hud.openSkills('skills'); }
    else if ((e.code === 'Space' || e.code === 'Enter') && hud.dialogOpen) { e.preventDefault(); hud.advanceDialog(); }
    else if (hud.dialogOpen && /^(Digit|Numpad)[1-9]$/.test(e.code)) hud.pickChoice(Number(e.code.slice(-1)) - 1);
  };

  // ---- Bank and shop ------------------------------------------------------------
  const bank = new Bank(state);
  const shops = Object.fromEntries(Object.entries(SHOPS).map(([id, d]) => [id, new Shop(d)]));
  let shop = shops.generalStore; // the one that's open

  // Slayer points aren't an item, so Kesta's shop takes them from a "wallet"
  // that looks like the bag for everything else.
  const pointsWallet = new Proxy(inventory, {
    get(inv, k) {
      if (k === 'count') return (id) => (id === 'slayerPoints' ? state.slayer.points : id === 'taskPoints' ? taskPointsLeft() : inv.count(id));
      if (k === 'remove') return (id, n) => { if (id === 'slayerPoints') state.slayer.points -= n; else if (id === 'taskPoints') state.tasks.spent += n; else inv.remove(id, n); };
      const v = inv[k];
      return typeof v === 'function' ? v.bind(inv) : v;
    },
  });
  // This shop's entry for an item in data/shops.js (for needs and hideFlag).
  const shopEntry = (id) => SHOPS[Object.keys(shops).find((k) => shops[k] === shop)]?.stock.find((x) => x.id === id);
  const refreshTrade = () => {
    if (!hud.tradeOpen) return;
    if (hud.tradeMode === 'bank') hud.renderTrade(bank.items, inventory.slots);
    else hud.renderTrade(shop.stock.filter((x) => (x.base > 0 || x.qty > 0) && !(shopEntry(x.id)?.hideFlag && state.flags[shopEntry(x.id).hideFlag]) && !(shopEntry(x.id)?.perk && perkOn(state.flags, PERKS[x.id]))).map((x) => ({ id: x.id, qty: shop.unlimited ? null : x.qty, price: shop.buyPrice(x.id), currency: itemName(shop.currency).toLowerCase() })), inventory.slots, (id) => shop.sellPrice(id));
  };
  const runAction = (name) => {
    combat.stop();
    if (name === 'smelt' || name === 'smith' || name === 'cook' || name === 'tan' || name === 'spin') { stationMenu(name); return; }
    if (name === 'bank') hud.openTrade('bank', lastStation?.type === 'campChest' ? lastStation.title || 'Supply chest' : 'Bank of Brambleford');
    else if (name === 'shop') { shop = shops.generalStore; hud.openTrade('shop', shop.name); }
    else if (name === 'faeShop') { shop = shops.faeShop; hud.openTrade('shop', shop.name, 'Fae wares, for friends of the court. Hold an item to see what it is.'); }
    else if (name === 'starShop') { shop = shops.starShop; hud.openTrade('shop', shop.name, 'Tap a reward to buy it with stardust; hold it to see what it is. Lyra doesn\'t buy anything.'); }
    else if (name === 'taskShop') { shop = shops.taskShop; hud.openTrade('shop', shop.name, `Tap a reward to buy it with task points. You have ${taskPointsLeft()}. Hold a reward (or right-click it) to see what it is.`); }
    else if (name === 'slayerShop') { shop = shops.slayerShop; hud.openTrade('shop', shop.name, `Tap a reward to buy it with slayer points, or hold it to see what it is. You have ${state.slayer.points}. The superior helmet is an upgrade: bring your slayer helmet in your bag.`); }
    refreshTrade();
  };
  hud.onTradeClose = () => { refreshInventory(); save(); };
  hud.onTradeRefresh = () => refreshTrade();
  hud.onTradeTake = (id) => {
    const q = hud.tradeQty;
    if (hud.tradeMode === 'bank') {
      const n = bank.withdraw(id, q, inventory);
      if (!n) hud.tradeStatus('Your bag is full.');
      else hud.tradeStatus(`Withdrew ${itemName(id)} × ${n}.`);
    } else {
      // Tobin's shop (v0.59.0): perks are set for good, capes need their tier done.
      const entry = shopEntry(id);
      if (entry?.needsTier && !(entry.needsTier === 'all' ? TASK_TIERS.every((t) => tierDone(state.tasks.done, t.id)) : tierDone(state.tasks.done, entry.needsTier))) {
        hud.tradeStatus(entry.needsTier === 'all' ? 'Tobin only gives that to someone who has finished every task.' : `Finish every ${entry.needsTier} task first.`);
        refreshTrade();
        return;
      }
      if (entry?.perk) {
        if (taskPointsLeft() < entry.price) hud.tradeStatus("You don't have enough task points.");
        else {
          state.tasks.spent += entry.price;
          state.flags[`perk_${PERKS[id]}`] = true;
          applyPerks();
          const what = ITEMS[id].examine.replace(/^Perk: /, '');
          hud.tradeStatus(`${itemName(id)} is yours, for good: ${what[0].toLowerCase()}${what.slice(1)}`);
          save();
        }
        refreshTrade();
        return;
      }
      // Part exchange (a stock entry's `needs`): the old item must be in your bag, and goes.
      const needs = shopEntry(id)?.needs;
      if (shopEntry(id)?.hideFlag && (state.flags[shopEntry(id).hideFlag] || inventory.count(id))) {
        hud.tradeStatus(state.flags[shopEntry(id).hideFlag] ? 'You already know what that teaches.' : 'You already have one. Read it first.');
        refreshTrade();
        return;
      }
      if (needs && !inventory.count(needs)) {
        hud.tradeStatus(`Kesta needs your ${itemName(needs).toLowerCase()} to upgrade. Have it in your bag (not worn).`);
        refreshTrade();
        return;
      }
      const r = shop.buy(id, needs ? 1 : q === Infinity ? 1000 : q, shop.currency === 'slayerPoints' || shop.currency === 'taskPoints' ? pointsWallet : inventory);
      if (needs && r.n) inventory.remove(needs, 1);
      const cur = itemName(shop.currency).toLowerCase();
      if (!r.n) hud.tradeStatus(r.why === 'coins' ? `You don't have enough ${cur}.` : r.why === 'space' ? 'Your bag is full.' : "That's out of stock.");
      else hud.tradeStatus(`Bought ${itemName(id)} × ${r.n} for ${r.cost} ${cur}.`);
    }
    refreshTrade();
  };
  // Long-press or right-click a shop or bank item (v0.60.3): what it is and what it costs.
  hud.onTradeInfo = (id, x, y) => {
    const def = ITEMS[id];
    if (!def) return;
    const withQty = (n, fn) => () => { const old = hud.tradeQty; hud.tradeQty = n; fn(); hud.tradeQty = old; };
    const info = `${def.name}<small class="menu-sub">${def.examine || ''}</small>`;
    if (hud.tradeMode === 'bank') {
      hud.showMenu(x, y, info, [
        { label: 'Withdraw 1', fn: withQty(1, () => hud.onTradeTake(id)) },
        { label: 'Withdraw 5', fn: withQty(5, () => hud.onTradeTake(id)) },
        { label: 'Withdraw all', fn: withQty(Infinity, () => hud.onTradeTake(id)) },
        { label: 'Cancel', fn: () => {} },
      ]);
      return;
    }
    const entry = shopEntry(id);
    const cur = itemName(shop.currency).toLowerCase();
    const price = shop.buyPrice(id);
    // one-offs (perks, capes, rings, bags, upgrades) only come in ones
    const single = entry?.perk || entry?.needsTier || entry?.needs || entry?.hideFlag || def.equip || ['bagOfHolding', 'taskmasterRing', 'spellPouch'].includes(id);
    const need = entry?.needsTier ? (entry.needsTier === 'all' ? 'Needs every task done.' : `Needs every ${entry.needsTier} task done.`) : entry?.perk ? 'A perk: yours for good, no bag slot.' : '';
    hud.showMenu(x, y, `${info}<small class="menu-price">${price.toLocaleString()} ${cur}${need ? ` · ${need}` : ''}</small>`, [
      { label: `Buy 1 (${price.toLocaleString()} ${cur})`, fn: withQty(1, () => hud.onTradeTake(id)) },
      ...(single ? [] : [{ label: 'Buy 5', fn: withQty(5, () => hud.onTradeTake(id)) }, { label: 'Buy 10', fn: withQty(10, () => hud.onTradeTake(id)) }]),
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  hud.onTradeGive = (i) => {
    const slot = inventory.slots[i];
    if (!slot) return;
    const q = hud.tradeQty;
    if (hud.tradeMode === 'bank') {
      const n = bank.deposit(inventory, i, q);
      const real = ITEMS[slot.id].noted;
      hud.tradeStatus(real ? `Deposited ${n} notes: they turn back into ${itemName(real).toLowerCase()} in the bank.` : `Deposited ${itemName(slot.id)} × ${n}.`);
    } else {
      if (shop.buyOnly) { hud.tradeStatus(`${shop.name.replace(/'s .*/, '')} doesn't buy anything. It's rewards only.`); return; }
      if (slot.id === 'coins') { hud.tradeStatus("You can't sell coins!"); return; }
      const r = shop.sell(i, q, inventory);
      hud.tradeStatus(`Sold ${itemName(slot.id)} × ${r.n} for ${r.earned} coins.`);
    }
    refreshTrade();
  };
  hud.onDepositBag = () => {
    // the bag of holding empties into the bank too
    const held = inventory.count('bagOfHolding') ? Object.entries(state.holding).filter(([, n]) => n > 0) : [];
    for (const [id, n] of held) bank.put(id, n);
    if (held.length) state.holding = {};
    bank.depositAll(inventory);
    hud.tradeStatus(held.length ? 'Deposited everything in your bag, and emptied your bag of holding.' : 'Deposited everything in your bag.');
    refreshTrade();
  };
  hud.onDepositGear = () => { bank.depositGear(equipment); hud.tradeStatus('Deposited everything you were wearing.'); refreshTrade(); };

  // ---- Food and potions -------------------------------------------------------
  let lastEatTick = -99;
  const eat = (i) => {
    const s = inventory.slots[i];
    const def = s && ITEMS[s.id];
    if (!def) return;
    if (ticker.count - lastEatTick < 3) return; // still chewing
    lastEatTick = ticker.count;
    if (def.food) {
      inventory.takeOne(i);
      const before = state.player.hp;
      state.player.hp = Math.min(combat.maxHp, state.player.hp + def.food.heal);
      hud.message(`You eat the ${def.name.toLowerCase()}.${state.player.hp > before ? ' It heals some health.' : ''}`);
      if (state.player.hp > before) hud.flashHeal();
    } else if (def.potion) {
      const sk = def.potion.boost;
      const boost = 3 + Math.floor(book.level(sk) * 0.1);
      state.boosts[sk] = Math.max(state.boosts[sk] || 0, boost);
      inventory.slots[i] = { id: def.potion.next, qty: 1 };
      hud.message(`You drink some of your ${def.name.replace(/ \(\d\)$/, '').toLowerCase()}. ${SKILL_NAME[sk]} +${boost}.`);
    }
    combat.cooldown += 3; // eating or drinking delays your next attack
    refreshInventory();
    refreshSkills();
    save();
  };

  // ---- Gravestone ------------------------------------------------------------------
  const graveMenu = () => {
    const g = state.grave;
    if (!g) return;
    const age = state.stats.playTimeSec - g.createdAt;
    const free = age < FREE_SECONDS;
    const fee = graveFee(g);
    const pos = view.tileToScreen(g.x, g.y);
    const take = () => {
      if (!free) {
        if (inventory.count('coins') < fee) { hud.message(`You need ${fee} coins to reclaim your items now.`); return; }
        inventory.remove('coins', fee);
      }
      const all = reclaim(g, inventory, equipment);
      if (all) { state.grave = null; hud.message('You reclaim your items. The gravestone crumbles away.'); }
      else hud.message('Your bag is full. Some items are still in the gravestone.');
      refreshInventory();
      save();
    };
    hud.showMenu(pos.x, pos.y, `Gravestone (${g.items.length} item${g.items.length === 1 ? '' : 's'})`, [
      { label: free ? 'Reclaim items (free)' : `Pay ${fee} coins to reclaim`, fn: take },
      { label: 'Look', fn: () => hud.message(`Your lost items: ${g.items.slice(0, 6).map((it) => itemName(it.id)).join(', ')}${g.items.length > 6 ? '…' : ''}.`) },
      { label: 'Cancel', fn: () => {} },
    ]);
  };

  // An NPC hands you items once (remembered by a story flag).
  const giveItems = (npc) => (spec) => {
    if (state.flags[spec.flag]) return true;
    const needed = spec.items.filter((it) => !ITEMS[it.item].stackable || !inventory.count(it.item)).length;
    if (inventory.freeSlots < needed) return false;
    for (const it of spec.items) inventory.add(it.item, it.qty);
    state.flags[spec.flag] = true;
    hud.message(`${npc.def.short || npc.name.split(' ')[0]} gives you: ${spec.items.map((it) => `${itemName(it.item)}${it.qty > 1 ? ` × ${it.qty}` : ''}`).join(', ')}.`);
    refreshInventory();
    save();
    return true;
  };

  player.onInteract = (prop) => {
    marker = null;
    goal = null;
    if (prop.npc) {
      const npc = prop.npc;
      npc.faceTowards(player.tile.x, player.tile.y);
      player.faceTowards(npc.standTile.x, npc.standTile.y);
      talkTarget = null;
      npc.busy = true;
      hud.startConversation({ name: npc.name, ...npc.def.talk }, {
        flags: state.flags, give: giveItems(npc), action: runAction, starNews, slayer: slayerCtx, taskPoints: () => taskPointsLeft(),
        level: (skill) => book.level(skill),
        count: (id) => inventory.count(id),
        have: (id) => haveAnywhere(id),
        take: (items) => {
          if (!items.every((it) => inventory.count(it.item) >= it.qty)) return false;
          for (const it of items) inventory.remove(it.item, it.qty);
          hud.message(`You hand over: ${items.map((it) => `${itemName(it.item)}${it.qty > 1 ? ` × ${it.qty}` : ''}`).join(', ')}.`);
          refreshInventory();
          return true;
        },
        reward: (r) => {
          for (const [skill, xp] of Object.entries(r.xp || {})) book.add(skill, xp);
          if (r.quest) hud.popCard({ kind: 'quest', title: 'Quest complete!', name: r.quest, reward: 'Your rewards are in the Quests panel' });
          syncForge();
          save();
        },
      }, () => {
        npc.busy = false;
        refreshQuests();
        syncSpawns(); // a quest monster the talk has just called up (v0.70.0: the Thornknight)
        save();
      });
      return;
    }
    if (prop.grave) { graveMenu(); return; }
    if (prop.pillar) { usePillar(prop); return; }
    if (prop.lodestone) { useLodestone(prop); return; }
    if (prop.hideShut && !prop.opened) return; // not there yet
    if (prop.hidden) return; // a quest prop that isn't there right now
    if (prop.type === 'tree' || prop.type === 'ore' || prop.type === 'fishingSpot') { startGather(prop); return; }
    if (prop.type === 'altar') { lastStation = null; startRunecraft(prop); return; }
    if (prop.action) { lastStation = prop; runAction(prop.action); return; }
    if (questHook(prop)) return;
    if (prop.interact) hud.showDialog(prop.interact);
  };
  // Story places react to quests (QUEST_HOOKS in data/quests.js).
  const questHook = (prop) => {
    const c = questCtx();
    const hook = QUEST_HOOKS.find((h) => h.area === area.id && h.type === prop.type && prop.tiles.some((t) => t.x === h.at.x && t.y === h.at.y) && h.when(state.flags, c));
    if (!hook) return false;
    if (hook.take && !hook.take.every((it) => inventory.count(it.item) >= it.qty)) return false;
    if (hook.give) {
      const needed = hook.give.filter((it) => !ITEMS[it.item].stackable || !inventory.count(it.item)).length;
      if (inventory.freeSlots < needed) { hud.showDialog(hook.full || ['Your bag is full.']); return true; }
    }
    hud.showDialog(typeof hook.say === 'function' ? hook.say(state.flags, c) : hook.say, () => {
      if (hook.take) { for (const it of hook.take) inventory.remove(it.item, it.qty); refreshInventory(); }
      if (hook.give) {
        for (const it of hook.give) inventory.add(it.item, it.qty);
        hud.message(`You get: ${hook.give.map((it) => itemName(it.item)).join(', ')}.`);
        refreshInventory();
      }
      if (hook.set) Object.assign(state.flags, hook.set);
      for (const [skill, xp] of Object.entries(hook.xp || {})) book.add(skill, xp);
      syncSpawns();
      syncCaves();
      refreshQuests();
      save();
    });
    return true;
  };
  // Quest monsters whose `when` has just come true appear straight away.
  const syncSpawns = () => {
    for (const w of worlds.values()) {
      for (const sp of w.area.spawns) {
        if (w.live.has(sp) || !ENEMIES[sp.enemy] || !sp.when || !sp.when(state.flags)) continue;
        w.live.add(sp);
        w.enemies.push(new Enemy(ENEMIES[sp.enemy], sp, w.area));
      }
    }
  };
  // Doors and cave mouths marked `openable` are drawn open once the story opens
  // them (their openFlag, or caveOpen).
  function syncCaves() { // (a function declaration, so refreshQuests can call it from the start)
    for (const w of worlds.values()) for (const p of w.area.props) {
      if (p.openable) p.opened = !!state.flags[p.openFlag || 'caveOpen'];
      if (p.showWhen) p.hidden = !p.showWhen(state.flags); // quest props that come and go (v0.70.0)
    }
  }
  // ---- Slayer (data/slayer.js) -------------------------------------------------------
  const sl = () => state.slayer;
  const taskText = () => {
    const t = sl().task, def = t && taskById(t.id);
    return def ? `${t.left} ${def.name} left to kill, out of ${t.total}.` : 'You have no slayer task. Ask Kesta at the Hunters\' camp for one.';
  };
  const onTask = (e) => !!sl().task && taskById(sl().task.id)?.monsters.includes(e.def.id);
  const slayerKill = (e) => {
    const t = sl().task;
    if (!t || !onTask(e) || t.left <= 0) return;
    t.left--;
    book.add('slayer', e.maxHp);
    if (t.left > 0) return; // the slayer counter (top left) shows what's left
    const st = (sl().streak += 1);
    const pts = pointsFor(st, !!state.flags.huntersScroll);
    sl().points += pts;
    sl().last = t.id;
    sl().task = null;
    taskCount('slayer:done');
    hud.slayerFinished = true;
    hud.message(`You've finished your slayer task! ${st} in a row: +${pts} slayer points (you have ${sl().points}). Go back to Kesta for another.`);
    save();
  };
  hud.onSlayerChip = () => hud.showDialog([taskText()], null, 'Slayer task');

  // ---- Tasks panel (v0.58.0): your Slayer task and the achievements ----
  // Counters for achievements: kills, items you gather or make (everything that
  // shows a "+1 item" pop-up), places visited, Slayer tasks finished.
  function taskCount(key, n = 1) {
    state.tasks.c[key] = (state.tasks.c[key] || 0) + n;
    checkTasks();
  }
  const dropPopup = hud.itemDrop.bind(hud);
  hud.itemDrop = (id, qty = 1) => { dropPopup(id, qty); taskCount(`get:${id}`, qty); };
  const taskCtx = () => ({
    count: (k) => state.tasks.c[k] || 0,
    level: (sk) => book.level(sk),
    get total() { return book.total(); },
    get combat() { return combat.level; },
    quest: (id) => state.flags[questById(id)?.flag] === 'done',
    wearing: (id) => Object.values(equipment.slots).some((s) => s?.id === id),
    have: (id) => haveAnywhere(id) || Object.values(equipment.slots).some((s) => s?.id === id),
    get best() { return Math.max(...SKILLS.map((sk) => book.level(sk.id))); },
  });
  const payCoins = (n) => {
    if (inventory.add('coins', n)) return 'coins';
    bank.put('coins', n);
    return 'coins (to your bank)';
  };
  function checkTasks() {
    const c = taskCtx(), T = state.tasks;
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (T.done.includes(a.id) || !a.check(c)) continue;
      T.done.push(a.id);
      const tier = TASK_TIERS.find((t) => t.id === a.tier);
      const where = payCoins(tier.coins);
      hud.taskDone(a.name, `+${tier.points} task points · +${tier.coins.toLocaleString()} ${where}`);
      changed = true;
    }
    for (const tier of TASK_TIERS) {
      if (T.bonus.includes(tier.id)) continue;
      if (!ACHIEVEMENTS.filter((a) => a.tier === tier.id).every((a) => T.done.includes(a.id))) continue;
      T.bonus.push(tier.id);
      hud.showDialog([`You've finished every ${tier.name.toLowerCase()} task! Bonus: ${tier.bonusPoints} task points and ${tier.bonus.toLocaleString()} ${payCoins(tier.bonus)}.`, `Tobin the Taskmaster, in Brambleford, will give you the ${tier.name.toLowerCase()} task cape for it.`], null, 'Tasks');
      changed = true;
    }
    if (changed) { T.unseen = true; hud.setTasksNew(true); refreshInventory(); save(); if (hud.tasksOpen) hud.onTasksOpen(); }
  }
  // Where each monster lives, from the area data (worked out once).
  let homes = null;
  const homesOf = (ids) => {
    if (!homes) {
      homes = new Map();
      for (const [id, build] of Object.entries(AREAS)) {
        const a = build();
        for (const sp of a.spawns || []) { if (!homes.has(sp.enemy)) homes.set(sp.enemy, new Map()); homes.get(sp.enemy).set(id, a.name); }
      }
    }
    const out = new Map();
    for (const e of ids) for (const [area, name] of homes.get(e) || []) out.set(area, name);
    return [...out].map(([area, name]) => ({ area, name }));
  };
  hud.onTasksOpen = () => {
    checkTasks();
    state.tasks.unseen = false;
    hud.setTasksNew(false);
    const t = sl().task, def = t && taskById(t.id);
    const c = taskCtx();
    const bondWait = Math.max(0, (state.tasks.bankAt || 0) + BOND_COOLDOWN - Date.now());
    hud.renderTasks({
      points: taskPointsLeft(),
      perks: Object.entries(PERKS).filter(([, f]) => perk(f)).map(([id]) => itemName(id)),
      bond: perk('bankersBond') ? (bondWait ? `ready in ${Math.ceil(bondWait / 60000)} min` : 'ready') : null,
      slayer: { task: !!def, left: t?.left, total: t?.total, name: def?.name, where: def ? homesOf(def.monsters) : [], tip: def ? SLAYER_TIPS[def.id] : '', streak: sl().streak, points: sl().points },
      tiers: TASK_TIERS.map((tier) => {
        const list = ACHIEVEMENTS.filter((a) => a.tier === tier.id);
        return { ...tier, total: list.length, done: list.filter((a) => state.tasks.done.includes(a.id)).length, claimedBonus: state.tasks.bonus.includes(tier.id),
          tasks: list.map((a) => ({ name: a.name, hint: a.hint, done: state.tasks.done.includes(a.id), progress: a.progress?.(c) })) };
      }),
    });
  };
  hud.setTasksNew(state.tasks.unseen);
  queueMicrotask(() => applyPerks()); // once everything below is set up

  // ---- Task points and Tobin's rewards (v0.59.0) ----
  function taskPointsLeft() { return Math.max(0, pointsEarned(state.tasks.done, state.tasks.bonus) - state.tasks.spent); }
  const perk = (id) => perkOn(state.flags, id);
  // Perks that change how things run all the time.
  function applyPerks() {
    player.speedMul = perk('lightFeet') ? 1.5 : 1;
  }
  const fightingNow = () => combat.target || enemies.some((e) => !e.dead && e.state === 'fight');
  // XP lamps: pick a skill, get (level x lamp) XP in it.
  const rubLamp = (i, x, y) => {
    const s = inventory.slots[i];
    if (!s || !LAMPS[s.id]) return;
    const k = LAMPS[s.id];
    hud.showMenu(x, y, `${itemName(s.id)}: pick a skill`, [
      ...SKILLS.map((sk) => ({ label: `${sk.name} (+${(book.level(sk.id) * k * XP_RATE).toLocaleString()} XP)`, icon: iconUrl(sk.id), fn: () => {
        if (inventory.slots[i]?.id !== s.id) return;
        inventory.remove(s.id, 1);
        book.add(sk.id, book.level(sk.id) * k); // the game's XP rate applies, as for all XP
        hud.message(`The lamp glows. You gain ${(book.level(sk.id) * k * XP_RATE).toLocaleString()} ${sk.name} XP.`);
        refreshInventory(); save();
      } })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  const openPouch = (i) => {
    if (inventory.slots[i]?.id !== 'coinPouch') return;
    inventory.removeSlot(i);
    const put = inventory.add('coins', 5000);
    if (put < 5000) bank.put('coins', 5000 - put);
    hud.message(put < 5000 ? 'You open the pouch: 5,000 coins (some went to your bank).' : 'You open the pouch: 5,000 coins!');
    refreshInventory(); save();
  };
  // The bag of holding: gathered logs, ores and raw fish go in first, up to HOLD_MAX each.
  const holding = () => state.holding;
  const stash = (id, n = 1) => {
    if (!inventory.count('bagOfHolding') || !holdable(id)) return 0;
    const room = HOLD_MAX - (holding()[id] || 0);
    const k = Math.max(0, Math.min(n, room));
    if (k) holding()[id] = (holding()[id] || 0) + k;
    return k;
  };
  const roomFor = (id) => inventory.room(id, 1) > 0 || (inventory.count('bagOfHolding') && holdable(id) && (holding()[id] || 0) < HOLD_MAX);
  // Gathered items: into the bag of holding if it has room, else the bag.
  const gain = (id, n = 1) => { const k = stash(id, n); return k + (n - k > 0 ? inventory.add(id, n - k) : 0); };
  const holdingMenu = (x, y) => {
    const inside = Object.entries(holding()).filter(([, n]) => n > 0);
    if (!inside.length) { hud.message("Your bag of holding is empty. Logs, ores and raw fish you gather go in it first, while it's in your bag."); return; }
    hud.showMenu(x, y, 'Bag of holding: take out', [
      ...inside.map(([id, n]) => ({ label: `${itemName(id)} (${n})`, icon: itemIcon(id).url, fn: () => {
        const got = inventory.add(id, holding()[id]);
        holding()[id] -= got;
        if (!holding()[id]) delete holding()[id];
        hud.message(got ? `You take out ${got} ${itemName(id).toLowerCase()}.` : 'Your bag is full.');
        refreshInventory(); save();
      } })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  // The spell pouch (v0.62.0): holds any number of runes. While it's in your
  // bag, spells use the runes in it (and in your bag), each cast has a 60%
  // chance to use no runes, and runes you craft go straight into it.
  const pouch = () => state.pouch;
  const isRune = (id) => /Rune$/.test(id) && !!ITEMS[id]?.stackable;
  const hasPouch = () => inventory.count('spellPouch') > 0;
  const runeCount = (id) => inventory.count(id) + (hasPouch() ? pouch()[id] || 0 : 0);
  const takeRunes = (runes) => {
    for (const [id, n] of Object.entries(runes)) {
      const fromPouch = hasPouch() ? Math.min(n, pouch()[id] || 0) : 0;
      if (fromPouch) { pouch()[id] -= fromPouch; if (!pouch()[id]) delete pouch()[id]; }
      if (n - fromPouch > 0) inventory.remove(id, n - fromPouch);
    }
    refreshInventory();
  };
  const useRunes = (runes) => {
    const saved = (hasPouch() && rng() < 0.6) || (perk('runeSaver') && rng() < 0.1);
    if (!saved) takeRunes(runes);
    return saved;
  };
  const pouchMenu = (x, y) => {
    const loose = inventory.slots.filter((s) => s && isRune(s.id));
    const inside = Object.entries(pouch()).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    hud.showMenu(x, y, inside.length ? 'Spell pouch' : 'Spell pouch (empty)', [
      ...(loose.length ? [{ label: 'Put your runes in', icon: itemIcon('spellPouch').url, fn: () => {
        let n = 0;
        for (const s of inventory.slots.filter((t) => t && isRune(t.id))) { pouch()[s.id] = (pouch()[s.id] || 0) + s.qty; n += s.qty; inventory.remove(s.id, s.qty); }
        hud.message(`You put ${n.toLocaleString()} runes in your spell pouch.`);
        refreshInventory(); save();
      } }] : []),
      ...inside.map(([id, n]) => ({ label: `Take out ${itemName(id).toLowerCase()}s (${n.toLocaleString()})`, icon: itemIcon(id).url, fn: () => {
        const got = inventory.add(id, pouch()[id]);
        pouch()[id] -= got;
        if (!pouch()[id]) delete pouch()[id];
        hud.message(got ? `You take out ${got.toLocaleString()} ${itemName(id).toLowerCase()}s.` : 'Your bag is full.');
        refreshInventory(); save();
      } })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  // The Taskmaster's ring: 3 teleports a day (resets each real day).
  const ringDay = () => new Date().toISOString().slice(0, 10);
  const ringLeft = () => (state.tasks.ring?.day === ringDay() ? RING_CHARGES - state.tasks.ring.used : RING_CHARGES);
  const taskRingMenu = (x, y) => {
    const left = ringLeft();
    hud.showMenu(x, y, `Taskmaster's ring (${left} of ${RING_CHARGES} left today)`, [
      ...RING_SPOTS.map((sp) => ({ label: `Teleport: ${sp.name}`, fn: () => {
        if (ringLeft() <= 0) { hud.message('The ring is out of charges. They come back tomorrow.'); return; }
        if (fightingNow()) { hud.message("You can't teleport while you're fighting."); return; }
        state.tasks.ring = { day: ringDay(), used: RING_CHARGES - ringLeft() + 1 };
        hud.message(`The ring hums, and you're pulled away to ${sp.name}. (${ringLeft()} left today)`);
        save();
        travel({ to: sp.to, at: { x: sp.x, y: sp.y }, offset: 0, facing: 0 });
      } })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };
  const capeToTobin = () => {
    if (fightingNow()) { hud.message("You can't teleport while you're fighting."); return; }
    hud.message('The cape billows, and you land beside Tobin.');
    travel({ to: TOBIN_SPOT.to, at: { x: TOBIN_SPOT.x, y: TOBIN_SPOT.y + 1 }, offset: 0, facing: Math.PI });
  };
  // The task and slayer shops, from anywhere, from the Tasks panel (v0.67.1)
  hud.onTasksShop = (name) => {
    if (fightingNow()) { hud.message("You can't shop while you're fighting."); return; }
    hud.el.tasks.classList.add('hidden');
    runAction(name);
  };
  // Banker's Bond: the bank from anywhere, once every 10 minutes (from the Tasks panel).
  const BOND_COOLDOWN = 10 * 60 * 1000;
  hud.onBondBank = () => {
    if (!perk('bankersBond')) return;
    const wait = (state.tasks.bankAt || 0) + BOND_COOLDOWN - Date.now();
    if (wait > 0) { hud.message(`Banker's Bond is ready again in ${Math.ceil(wait / 60000)} minute${wait > 60000 ? 's' : ''}.`); return; }
    if (fightingNow()) { hud.message("You can't bank while you're fighting."); return; }
    state.tasks.bankAt = Date.now();
    hud.el.tasks.classList.add('hidden');
    hud.openTrade('bank', "Bank (Banker's Bond)");
    refreshTrade();
  };

  // What Kesta's dialogue can do (her nodes in data/npcs.js).
  const slayerCtx = {
    get task() { const t = sl().task; return t && { ...t, name: taskById(t.id).name }; },
    get points() { return sl().points; },
    get streak() { return sl().streak; },
    get blocked() { return sl().blocked.map((id) => taskById(id)); },
    text: taskText,
    assign() {
      const t = pickTask({ combat: combat.level, slayer: book.level('slayer'), flags: state.flags, blocked: sl().blocked, last: sl().last });
      sl().task = t;
      if (!inventory.count('slayerGem') && !bank.count?.('slayerGem') && inventory.add('slayerGem', 1)) { hud.message('Kesta gives you a slayer gem. Tap it to check your task.'); refreshInventory(); }
      save();
      return t;
    },
    skip() { if (sl().points < SKIP_COST || !sl().task) return false; sl().points -= SKIP_COST; sl().last = sl().task.id; sl().task = null; save(); return true; },
    block() {
      if (sl().points < BLOCK_COST || !sl().task || sl().blocked.length >= MAX_BLOCKS) return false;
      sl().points -= BLOCK_COST; sl().blocked.push(sl().task.id); sl().last = sl().task.id; sl().task = null; save(); return true;
    },
    unblock(id) { sl().blocked = sl().blocked.filter((b) => b !== id); save(); },
  };
  // The slayer helmet: more accuracy and damage against monsters on your task.
  combat.on.taskBoost = (e) => (onTask(e) ? 1 + (ITEMS[state.equipment.head?.id]?.equip?.slayerBoost || 0) : 1);
  combat.on.slayerLevel = () => book.level('slayer');
  player.rooted = () => (combat.rootUntil || 0) > combat.now;

  // ---- Lodestones (data/lodestones.js) ---------------------------------------------
  // Dormant until The Sleeping Stones; then every stone whose area is open is
  // on the list from any awake stone.
  const useLodestone = (p) => {
    const f = state.flags;
    const here = LODESTONES.find((l) => l.id === p.lodestone);
    if (!f.lodeOn) {
      if (here.id === 'brambleford' && f.lodeQuest === 'started' && f.lodeVale) {
        hud.showDialog(['You lay your hand on the great rune. For a moment nothing happens.',
          'Then it flares blue, and you feel it: a hum, running away under your feet in every direction at once, to stones you cannot see.',
          'One by one, far away, they answer. The lodestones are awake.'], () => {
          Object.assign(f, { lodeOn: true, lodeQuest: 'done' });
          book.add('runecrafting', 300);
          book.add('magic', 200);
          hud.popCard({ kind: 'quest', title: 'Quest complete!', name: 'The Sleeping Stones', reward: 'Every lodestone is awake' });
          hud.message('Every lodestone is awake. Touch any of them to travel to the others.');
          syncCaves();
          refreshQuests();
          save();
        });
        return;
      }
      if (here.id === 'vale' && f.lodeVale) { hud.showDialog(['The Vale lodestone hums, but it is alone. Aldric said to wake the one in Brambleford\'s square.']); return; }
      hud.showDialog([...p.interact, f.lodeQuest ? 'It is dormant. Aldric knows how to wake these.' : "Its rune is dull and cold. The runekeepers in Whispering Vale might know what it's for."]);
      return;
    }
    const dests = LODESTONES.filter((l) => l.id !== here.id && lodestoneOpen(l, f));
    if (!dests.length) { hud.message('No other lodestones are open yet.'); return; }
    if (combat.target) { hud.message("You can't travel while you're fighting."); return; }
    const r = canvas.getBoundingClientRect();
    hud.showMenu(r.width / 2, r.height / 2, 'Travel by lodestone', [
      ...dests.map((l) => ({ label: l.name, icon: iconUrl('runecrafting'), fn: () => lodeTravel(l) })),
      { label: 'Stay here', fn: () => {} },
    ]);
  };
  const lodeTravel = (l) => {
    hud.message(`The rune blazes, and the world folds. You step out beside the ${l.name} lodestone.`);
    travel({ to: l.area, at: { x: l.x, y: l.y + 1 }, offset: 0, facing: 0 });
  };

  // Rune pillars in a boss's chamber: 10 mind runes tighten its chain.
  const PILLAR_RUNES = 10;
  const usePillar = (p) => {
    const boss = enemies.find((e) => e.def.mechanics && !e.dead && e.state === 'fight');
    if (p.snapped) { hud.showDialog(['The pillar is dark. Its chain has snapped.']); return; }
    if (!boss) { hud.showDialog(p.interact || ['A rune pillar.']); return; }
    if (p.used) { hud.message('This pillar has nothing left to give.'); return; }
    if (runeCount('mindRune') < PILLAR_RUNES) { hud.message(`You need ${PILLAR_RUNES} thought runes to feed the pillar.`); return; }
    takeRunes({ mindRune: PILLAR_RUNES });
    refreshInventory();
    p.used = true;
    p.flashAt = time;
    combat.pinBoss(boss, 5, 4);
    hud.message(`You press ${PILLAR_RUNES} thought runes into the pillar. Its chain blazes and pulls tight: ${boss.name} is pinned!`);
  };
  // Books and letters: tap to read, one page per dialogue box.
  const readItem = (id) => hud.showDialog(ITEMS[id].read, null, ITEMS[id].name);
  // The Hunter's scroll (Kesta's shop): read once for +50% slayer points per task, for good.
  const readScroll = (i) => {
    if (state.flags.huntersScroll) { hud.message("You already know Kesta's secrets. The scroll has nothing more to teach you."); return; }
    hud.showDialog(['You unroll the scroll and read Kesta\'s cramped notes: where each beast sleeps, how to track it, when to strike.',
      'You\'ll earn 50% more slayer points from every task from now on.'], () => {
      if (inventory.slots[i]?.id === 'huntersScroll') inventory.removeSlot(i); else inventory.remove('huntersScroll', 1);
      state.flags.huntersScroll = true;
      hud.message("The scroll crumbles to dust. +50% slayer points per task, for good.");
      refreshInventory();
      save();
    }, "Hunter's scroll");
  };
  player.onStep = (tile) => {
    if (!player.path.length) { marker = null; if (!player.interact) goal = null; }
    const exit = area.exitAt.get(area.idx(tile.x, tile.y));
    if (exit && !transitioning && (!exit.when || exit.when(state.flags))) travel(exit);
  };

  // ---- Ticks ----------------------------------------------------------------
  const ticker = new Ticker();
  // Achievements: levels, quests and gear change in lots of places, so look again every few ticks.
  ticker.on((n) => { if (n % 4 === 0) checkTasks(); });
  ticker.on((n) => {
    if (!dying) combat.tick(time);
    // Potion boosts wear off by 1 level a minute.
    if (n % 100 === 0) {
      for (const [sk, v] of Object.entries(state.boosts)) {
        if (v <= 0) continue;
        state.boosts[sk] = v - 1;
        if (v - 1 === 0) hud.message(`Your ${SKILL_NAME[sk]} boost has worn off.`);
      }
      refreshSkills();
    }
    if (n % 25 === 0) { for (const sh of Object.values(shops)) sh.restock(); refreshTrade(); }
    starTick();
    if (state.grave && state.stats.playTimeSec - state.grave.createdAt > GRAVE_SECONDS) {
      state.grave = null;
      hud.message('Your gravestone has crumbled. The items in it are gone.');
      save();
    }
    ground.prune(time);
    player.onTick();
    for (const npc of npcs) npc.onTick(rng, tileFreeForNpc);
    state.stats.playTimeSec += 0.6;
    if (n % AUTOSAVE_TICKS === 0) save();
  });

  // ---- Shooting stars ------------------------------------------------------------------
  // One star at a time, saved in state.star: { area, x, y, size, dust, landedAt }.
  // While it exists it blocks its tile and can be tapped and mined like a rock.
  const starObj = { type: 'ore', variant: 'star1', tiles: [{ x: 0, y: 0 }], x: 0, y: 0, star: true };
  const siteOf = (st) => STAR_SITES.find((p) => p.area === st.area && p.x === st.x && p.y === st.y);
  const syncStar = () => {
    const st = state.star;
    for (const w of worlds.values()) {
      const here = st && st.area === w.id;
      const idx = w.area.idx(starObj.x, starObj.y);
      if (w.lookup.get(idx) === starObj && (!here || st.x !== starObj.x || st.y !== starObj.y)) { w.lookup.delete(idx); w.area.blocked[idx] = 0; }
    }
    if (!st) return;
    Object.assign(starObj, { variant: `star${st.size}`, x: st.x, y: st.y, tiles: [{ x: st.x, y: st.y }] });
    const w = worlds.get(st.area);
    if (w) { const idx = w.area.idx(st.x, st.y); w.lookup.set(idx, starObj); w.area.blocked[idx] = 1; }
  };
  const between = ([lo, hi]) => lo + rng() * (hi - lo);
  const removeStar = (msg) => {
    if (activity?.prop === starObj) stopActivity();
    state.star = null;
    state.nextStarAt = state.stats.playTimeSec + between(NEXT_STAR);
    syncStar();
    if (msg) hud.message(msg);
    save();
  };
  const starTick = () => {
    const now = state.stats.playTimeSec;
    if (state.star) {
      if (now - state.star.landedAt > STAR_LIFETIME) removeStar(`The shooting star near ${siteOf(state.star)?.near || 'here'} has faded away.`);
      return;
    }
    if (!(state.nextStarAt > 0)) state.nextStarAt = now + between(FIRST_STAR);
    if (now < state.nextStarAt) return;
    const free = STAR_SITES.filter((p) => !(p.area === area.id && p.x === player.tile.x && p.y === player.tile.y));
    const site = free[Math.floor(rng() * free.length)];
    state.star = { area: site.area, x: site.x, y: site.y, size: rollSize(rng), dust: DUST_PER_SIZE, landedAt: now };
    syncStar();
    hud.message(`A shooting star has crashed in ${MAP_NAME[site.area] || site.area}, near ${site.near}!`);
    hud.toast?.('A shooting star has fallen!');
    save();
  };
  // Called after each stardust is mined: the star shrinks every DUST_PER_SIZE.
  const starMined = (a) => {
    const st = state.star;
    if (!st) { stopActivity(); return; }
    if (--st.dust > 0) return;
    if (st.size <= 1) { removeStar('The star crumbles away to nothing.'); return; }
    st.size--;
    st.dust = DUST_PER_SIZE;
    syncStar();
    a.d = ROCKS[starObj.variant];
    hud.message(`The star shrinks to size ${st.size}.`);
  };
  // What Lyra says about the current star.
  const starNews = () => {
    const st = state.star;
    if (!st) return null;
    const need = ROCKS[`star${st.size}`].level;
    return [`There's one down in ${MAP_NAME[st.area] || st.area}, near ${siteOf(st)?.near || 'somewhere'}. Size ${st.size}: you'll need Mining ${need} to work it.`];
  };

  // Coal and gem bags from Lyra: open one for a random handful.
  const openBag = (i) => {
    const s = inventory.slots[i];
    if (!s || (s.id !== 'coalBag' && s.id !== 'gemBag')) return;
    const got = {};
    if (s.id === 'coalBag') got.coal = 20 + Math.floor(rng() * 41);
    else for (let k = 3 + Math.floor(rng() * 8); k > 0; k--) { const gem = rollGem(rng); got[gem] = (got[gem] || 0) + 1; }
    inventory.remove(s.id, 1);
    let dropped = false;
    for (const [id, n] of Object.entries(got)) {
      const put = inventory.add(id, n);
      if (put < n) { ground.add(id, n - put, player.tile.x, player.tile.y, time); dropped = true; }
    }
    const what = Object.entries(got).map(([id, n]) => `${n} ${itemName(id).toLowerCase()}${n > 1 && !/s$/.test(itemName(id)) && id !== 'coal' ? 's' : ''}`).join(', ');
    hud.message(`You open the ${itemName(s.id).toLowerCase()}: ${what}.${dropped ? ' Some of it falls on the ground.' : ''}`);
    refreshInventory();
    save();
  };

  syncStar(); // a star saved in the last session

  // The Sunken Forge's great furnace: cold until The Cold Forge is done.
  const syncForge = () => {
    const lit = state.flags.forgeQuest === 'done';
    for (const w of worlds.values()) for (const p of w.area.props) {
      if (!p.greatFurnace) continue;
      p.cold = !lit;
      p.action = lit ? 'smelt' : undefined;
      p.interact = lit ? ['The great furnace roars with heat. Dorrin got it going again.'] : ["The dwarves' great furnace. It's stone cold.", 'Dorrin might know how to fire it up again.'];
      if (lit) for (const t of p.tiles) w.lookup.set(w.area.idx(t.x, t.y), p);
    }
  };
  syncForge();
  syncCaves();

  // ---- Gathering: woodcutting and mining --------------------------------------------
  // Trees and ore rocks work the same way: tap one, walk up, and swing away with
  // your best tool until something comes loose. Then it's a stump or an empty
  // rock for a while.
  const GATHER = {
    tree: { skill: 'woodcutting', defs: TREES, tools: AXES, ticks: SWING_TICKS, tool: 'axe', item: (d) => d.log,
      noTool: 'You need an axe to chop down this tree. Bram might lend you one.',
      levelMsg: (d) => `You need a Woodcutting level of ${d.level} to chop down this tree.`, gone: 'This tree has been chopped down. It will grow back soon.',
      fell: (d) => (d.deplete >= 1 ? 'The tree falls. It will grow back in a little while.' : 'The oak has no more good wood for now.') },
    ore: { skill: 'mining', defs: ROCKS, tools: PICKAXES, ticks: MINE_TICKS, tool: 'pickaxe', item: (d) => d.ore,
      noTool: 'You need a pickaxe to mine this rock. Dorrin might lend you one.',
      levelMsg: (d) => `You need a Mining level of ${d.level} to mine this rock.`, gone: 'There is no ore left in this rock right now.',
      fell: (d) => (d.lasts ? 'The rock is mined out for now.' : null) },
    // Fishing: each spot has its own tool (and bait), and several fish.
    fishingSpot: { skill: 'fishing', defs: SPOTS, ticks: FISH_TICKS, tool: 'fishing gear', perSpot: true,
      item: (d) => d.catches.at(-1).item, levelMsg: (d) => `You need a Fishing level of ${spotLevel(d)} to fish here.`,
      gone: '', fell: () => null },
  };
  // What a fishing attempt catches, if anything: the best fish you can, else lesser ones.
  const rollCatch = (d) => {
    const lvl = book.level('fishing');
    for (const c of d.catches) {
      if (lvl < c.level) continue;
      if (rng() < Math.min(0.85, c.chance + (lvl - c.level) * 0.01)) return c;
    }
    return null;
  };
  const levelOf = (g, d) => (g.perSpot ? spotLevel(d) : d.level);
  const hasItem = (id) => inventory.count(id) > 0 || state.equipment.weapon?.id === id;
  // In your bag, your bank or lying on the ground nearby (for quest items).
  const haveAnywhere = (id) => inventory.count(id) > 0 || bank.count(id) > 0 || ground.list.some((g) => g.item === id);
  // The eternal harpoon (v0.67.0): fishes at any spot, with no bait, from Fishing 50
  const eternalHarpoon = () => hasItem('eternalHarpoon') && book.level('fishing') >= 50;
  const bestTool = (g, d) => (g.perSpot ? (eternalHarpoon() ? { id: 'eternalHarpoon', bonus: 0 } : hasItem(d.tool) ? { id: d.tool, bonus: 0 } : null)
    : g.tools.find((t) => hasItem(t.id) && book.level(g.skill) >= t.level));
  const trunk = (prop) => prop.tiles[0];
  const fallen = new Set(); // stumps and empty rocks right now (any area)
  const fullBag = (g) => `Your inventory is too full to hold any more ${g.tool === 'axe' ? 'logs' : g.perSpot ? 'fish' : 'ore'}.`;

  const startGather = (prop) => {
    const g = GATHER[prop.type];
    const d = g?.defs[prop.variant];
    if (!d) return;
    if (prop.depleted) { hud.message(g.gone); return; }
    if (book.level(g.skill) < levelOf(g, d)) { hud.message(g.levelMsg(d)); return; }
    if (g.perSpot && !eternalHarpoon()) {
      if (!hasItem(d.tool)) { hud.message(`You need a ${d.toolName} to fish here. Old Finn or Pell can help.`); return; }
      if (d.bait && !inventory.count(d.bait)) { hud.message(`You need ${d.bait === 'feather' ? 'feathers' : 'fishing bait'} to fish here.`); return; }
    } else if (!bestTool(g)) {
      hud.message(g.tools.some((t) => hasItem(t.id)) ? `You need a higher ${SKILL_NAME[g.skill]} level to use your ${g.tool}.` : g.noTool);
      return;
    }
    if (!roomFor(g.item(d))) { hud.message(fullBag(g)); return; }
    combat.stop();
    player.faceTowards(trunk(prop).x, trunk(prop).y);
    activity = { kind: 'gather', prop, g, d, next: ticker.count + 2, since: time };
    // (no "You swing your pickaxe..." message: the animation shows it, v0.51.2)
  };

  const gatherStep = (a) => {
    const { g, d, prop } = a;
    a.next = ticker.count + g.ticks;
    const tool = bestTool(g, d);
    if (!tool || prop.depleted) { activity = null; return; }
    player.faceTowards(trunk(prop).x, trunk(prop).y);
    if (g.perSpot) { fishStep(a); return; }
    const chance = Math.min(0.9, d.chance + (book.level(g.skill) - d.level) * 0.012 + tool.bonus);
    if (rng() >= chance) return;
    let item = d.gems ? rollGem(rng) : g.item(d);
    // The eternal pickaxe: sometimes the ore comes out already smelted
    const smelted = tool.id === 'eternalPickaxe' && SMELTS_TO[item] && rng() < ETERNAL_CHANCE;
    if (smelted) item = SMELTS_TO[item];
    // The eternal axe (v0.67.0): sometimes the log comes out already carved into its shortbow
    const bow = tool.id === 'eternalAxe' && rng() < ETERNAL_CHANCE ? RECIPES.find((r) => r.group === item && /hortbow$/.test(r.id)) : null;
    if (bow) item = Object.keys(bow.gives)[0];
    if (!gain(item, 1)) { hud.message(fullBag(g)); stopActivity(); return; }
    hud.itemDrop(item, 1);
    // Bountiful Harvest (task perk): sometimes a second one
    if (perk('bountiful') && !prop.star && rng() < 0.1 && gain(item, 1)) hud.itemDrop(item, 1);
    book.add(g.skill, d.xp);
    if (smelted) book.add('smithing', SMELTING.find((r) => r.id === item)?.xp || 0);
    if (bow) book.add('fletching', bow.xp);
    if (prop.star) {
      // The full Delver's outfit (v0.71.7): a 20% chance of a bonus stardust (the star doesn't shrink for it)
      const delver = Object.keys(equipment.slots).filter((sl) => equipment.item(sl)?.equip?.set === 'prospector').length >= SETS.prospector.pieces;
      if (delver && rng() < 0.2 && gain(item, 1)) hud.itemDrop(item, 1);
      refreshInventory(); starMined(a); return;
    }
    // Mining sometimes turns up a gem too.
    if (g.skill === 'mining' && d.ore !== 'runeEssence' && !d.gems && rng() < gemChance(book.level('mining'))) {
      const gem = rollGem(rng);
      if (inventory.add(gem, 1)) hud.itemDrop(gem, 1);
    }
    refreshInventory();
    // Some rocks give several ores before they empty (a random number each refill).
    let empty;
    if (d.lasts) {
      const [lo, hi] = d.lasts;
      prop.left ??= lo + Math.floor(rng() * (hi - lo + 1));
      empty = --prop.left <= 0;
      if (empty) delete prop.left;
    } else empty = rng() < d.deplete;
    if (empty) {
      prop.depleted = true;
      const [lo, hi] = d.respawn;
      prop.growsAt = ticker.count + lo + Math.floor(rng() * (hi - lo + 1));
      fallen.add(prop);
      const msg = g.fell(d);
      if (msg) hud.message(msg);
      stopActivity();
    } else if (!roomFor(g.item(d))) {
      hud.message(fullBag(g));
      stopActivity();
    }
  };

  const fishStep = (a) => {
    const d = a.d;
    const eternal = eternalHarpoon();
    const bait = eternal ? null : d.bait;
    if (bait && !inventory.count(bait)) { hud.message(`You have run out of ${bait === 'feather' ? 'feathers' : 'bait'}.`); stopActivity(); return; }
    const c = rollCatch(d);
    if (!c) return;
    if (!roomFor(c.item)) { hud.message(fullBag(a.g)); stopActivity(); return; }
    if (bait) inventory.remove(bait, 1);
    // The eternal harpoon: sometimes the fish comes out already cooked
    const cooked = eternal && rng() < ETERNAL_CHANCE ? COOKING.find((r) => r.raw === c.item && Object.keys(r.uses).length === 1) : null;
    const item = cooked ? cooked.id : c.item;
    gain(item, 1);
    hud.itemDrop(item, 1);
    if (perk('bountiful') && rng() < 0.1 && gain(item, 1)) hud.itemDrop(item, 1);
    book.add('fishing', c.xp);
    if (cooked) book.add('cooking', cooked.xp);
    refreshInventory();
    // stop once none of the fish you can catch here would fit
    const lvl = book.level('fishing');
    if (!d.catches.some((x) => lvl >= x.level && roomFor(x.item))) { hud.message(fullBag(a.g)); stopActivity(); }
  };

  // ---- Runecrafting -----------------------------------------------------------------
  // Touch an altar: every piece of essence in your bag becomes runes at once.
  const startRunecraft = (prop) => {
    const alt = ALTARS[prop.variant];
    if (!alt) return;
    const lvl = book.level('runecrafting');
    if (lvl < alt.level) { hud.message(`You need a Runecrafting level of ${alt.level} to use the ${alt.name.toLowerCase()}.`); return; }
    if (!inventory.count('runeEssence')) {
      hud.message('You need rune essence to craft runes. Mine it in the quarry to the north-west, or take it from the golems.');
      return;
    }
    combat.stop();
    player.faceTowards(prop.tiles[0].x, prop.tiles[0].y);
    activity = { kind: 'runecraft', prop, alt, next: ticker.count + 2, since: time };
    // (no "You hold the essence up..." message: the runes pop up when they're made)
  };
  const runecraftStep = (a) => {
    const n = inventory.count('runeEssence');
    activity = null;
    if (!n) return;
    const per = runesPerEssence(a.alt, book.level('runecrafting'));
    inventory.remove('runeEssence', n);
    if (hasPouch()) pouch()[a.alt.rune] = (pouch()[a.alt.rune] || 0) + n * per; // straight into the spell pouch
    else inventory.add(a.alt.rune, n * per);
    const total = n * per;
    hud.itemDrop(a.alt.rune, total);
    book.add('runecrafting', a.alt.xp * n);
    refreshInventory();
    save();
  };

  // ---- Fletching -----------------------------------------------------------------
  const skillOf = (r) => r.skill || 'fletching';
  const amountLabel = (r) => {
    const [id, q] = Object.entries(r.gives)[0];
    return r.batch ? `${r.name} (up to ${r.batch})` : q > 1 ? `${r.name} × ${q}` : r.name;
  };
  // How many makes your bag allows (arrow steps join up to `batch` at once).
  const makeCount = (r) => {
    const k = Math.min(...Object.entries(r.uses).map(([id, q]) => Math.floor(inventory.count(id) / q)));
    return r.batch ? Math.min(r.batch, k) : Math.min(1, k);
  };

  const fletchMenu = (group, x, y) => {
    if (!group) { hud.message('Tap some logs to carve them with your knife.'); return; }
    const list = RECIPES.filter((r) => r.group === group);
    const carving = BONES.includes(group); // v0.61.0: bones are carved with Crafting
    if (list.some((r) => r.tool) && !inventory.count('knife')) { hud.message(`You need a knife to carve ${carving ? 'bones' : 'logs'}. Pell sells them.`); return; }
    hud.showMenu(x, y, carving ? `Carve ${itemName(group).toLowerCase()}` : 'Fletching', [
      ...list.map((r) => {
        const out = Object.keys(r.gives)[0];
        const locked = book.level(skillOf(r)) < r.level;
        return { label: `${amountLabel(r)}${locked ? ` — needs level ${r.level}` : ''}`, icon: itemIcon(out).url, fn: () => startMake(r) };
      }),
      { label: 'Cancel', fn: () => {} },
    ]);
  };

  // The furnace and the anvil. Tapping one opens a menu of what you can make.
  const stationMenu = (kind) => {
    const pos = view.tileToScreen(player.tile.x, player.tile.y);
    const option = (r, extra = '') => ({
      label: `${r.name}${extra}${book.level(skillOf(r)) < r.level ? ` — needs level ${r.level}` : ''}`,
      icon: itemIcon(Object.keys(r.gives)[0]).url,
      fn: () => startMake(r),
    });
    if (kind === 'tan') {
      const hides = [...new Set(TANNING.map((r) => Object.keys(r.uses)[0]))];
      const nHides = hides.reduce((n, h) => n + inventory.count(h), 0);
      if (!nHides) { hud.message('You need hides to tan. Cows drop cowhides; night stalkers and ember wyrms drop tougher hides.'); return; }
      const cl = book.level('crafting');
      hud.showMenu(pos.x, pos.y, `Tanning rack (${nHides} hides)`, [
        // cowhide makes leather or hard leather; other hides only show if you have them
        ...TANNING.filter((r) => Object.keys(r.uses)[0] === 'cowhide' || inventory.count(Object.keys(r.uses)[0])).map((r) => ({ label: `${r.name}${Object.keys(r.uses)[0] !== 'cowhide' ? ` (${inventory.count(Object.keys(r.uses)[0])} ${itemName(Object.keys(r.uses)[0]).toLowerCase()})` : ''}${cl < r.level ? ` — needs level ${r.level}` : ''}`, icon: itemIcon(r.id).url, fn: () => startMake(r) })),
        { label: 'Cancel', fn: () => {} },
      ]);
      return;
    }
    if (kind === 'spin') {
      // v0.69.0: strands into cloth for magic robes
      const have = SPINNING.filter((r) => inventory.count(Object.keys(r.uses)[0]));
      if (!have.length) { hud.message('You have nothing to spin. Silkmoths in Thornwood drop silk cocoons; air elementals, glimmerwisps, fae sentinels and hollow shades drop finer strands.'); return; }
      const cl = book.level('crafting');
      hud.showMenu(pos.x, pos.y, 'Spinning wheel', [
        ...have.map((r) => ({ label: `${r.name} (${inventory.count(Object.keys(r.uses)[0])} ${itemName(Object.keys(r.uses)[0]).toLowerCase()})${cl < r.level ? ` — needs level ${r.level}` : ''}`, icon: itemIcon(r.id).url, fn: () => startMake(r) })),
        { label: 'Cancel', fn: () => {} },
      ]);
      return;
    }
    if (kind === 'cook') {
      const have = COOKING.filter((r) => inventory.count(r.raw));
      if (!have.length) { hud.message('You have nothing to cook. Raw fish and chicken can be cooked here.'); return; }
      const cl = book.level('cooking');
      hud.showMenu(pos.x, pos.y, 'Cook', [
        ...have.map((r) => ({
          // one raw thing: how many you have; a recipe (pie, stew): what goes in
          label: `${r.name} (${Object.keys(r.uses).length > 1 ? Object.keys(r.uses).map((id) => itemName(id).toLowerCase()).join(' + ') : `${inventory.count(r.raw)} raw`})${cl < r.level ? ` — needs level ${r.level}` : ''}`,
          icon: itemIcon(r.id).url,
          fn: () => startMake(r),
        })),
        { label: 'Cancel', fn: () => {} },
      ]);
      return;
    }
    if (kind === 'smelt') {
      const smelt = () => hud.showMenu(pos.x, pos.y, 'Furnace', [...SMELTING.map((r) => option(r, ` (${Object.keys(r.uses).map((id) => itemName(id).toLowerCase()).join(' + ')})`)), { label: 'Cancel', fn: () => {} }]);
      const metals = ['silverBar', 'goldBar'].filter((id) => inventory.count(id));
      const moulds = ['ringMould', 'amuletMould'].filter((id) => inventory.count(id));
      if (!metals.length || !moulds.length) { smelt(); return; }
      // With a bar and a mould: cast jewellery, or smelt ore as usual.
      const cast = () => hud.showMenu(pos.x, pos.y, 'Cast jewellery', [
        ...JEWELLERY.filter((r) => metals.includes(r.metal) && moulds.includes(r.tool)).map((r) => {
          const gem = Object.keys(r.uses).find((id) => !/Bar$/.test(id));
          return option(r, gem && !inventory.count(gem) ? ` (needs ${itemName(gem).toLowerCase()})` : '');
        }),
        { label: 'Cancel', fn: () => {} },
      ]);
      hud.showMenu(pos.x, pos.y, 'Furnace', [
        { label: 'Cast jewellery', icon: itemIcon(moulds[0] === 'ringMould' ? `${metals[0].replace('Bar', '')}Ring` : `${metals[0].replace('Bar', '')}Amulet`).url, fn: () => setTimeout(cast, 0) },
        { label: 'Smelt ore', icon: itemIcon('bronzeBar').url, fn: () => setTimeout(smelt, 0) },
        { label: 'Cancel', fn: () => {} },
      ]);
      return;
    }
    if (!inventory.count('hammer')) { hud.message('You need a hammer to work the metal. Dorrin or Pell can help.'); return; }
    const bars = [...new Set(SMITHING.map((r) => r.bar))].filter((id) => inventory.count(id));
    if (!bars.length) { hud.message('You need some metal bars. Smelt ore at the furnace first.'); return; }
    const list = (bar) => {
      const rs = SMITHING.filter((r) => r.bar === bar);
      hud.showMenu(pos.x, pos.y, `Anvil — ${itemName(bar)}s`, [
        ...rs.map((r) => {
          const nBars = r.uses[bar];
          const q = Object.values(r.gives)[0];
          return option(r, `${q > 1 ? ` × ${q}` : ''} (${nBars} bar${nBars > 1 ? 's' : ''})`);
        }),
        { label: 'Cancel', fn: () => {} },
      ]);
    };
    if (bars.length === 1) { list(bars[0]); return; }
    hud.showMenu(pos.x, pos.y, 'Anvil', [...bars.map((bar) => ({ label: `Smith ${itemName(bar).toLowerCase()}s`, icon: itemIcon(bar).url, fn: () => setTimeout(() => list(bar), 0) })), { label: 'Cancel', fn: () => {} }]);
  };

  // Cutting gems: tap an uncut gem (or the chisel) and pick which to cut.
  const cutMenu = (x, y) => {
    if (!inventory.count('chisel')) { hud.message('You need a chisel to cut gems. Pell sells them.'); return; }
    const have = CUTTING.filter((r) => inventory.count(Object.keys(r.uses)[0]));
    if (!have.length) { hud.message('You have no uncut gems. You sometimes find them while mining.'); return; }
    const lvl = book.level('crafting');
    hud.showMenu(x, y, 'Cut gems', [
      ...have.map((r) => ({
        label: `${r.name} (${inventory.count(Object.keys(r.uses)[0])} uncut)${lvl < r.level ? ` — needs level ${r.level}` : ''}`,
        icon: itemIcon(r.id).url,
        fn: () => startMake(r),
      })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };

  // Studding: tap steel studs with a leather body or chaps in your bag.
  const studMenu = (x, y) => {
    const have = STUDDING.filter((r) => Object.keys(r.uses).every((id) => inventory.count(id)));
    if (!have.length) { hud.message('Tap the studs with a leather body or leather chaps in your bag.'); return; }
    const lvl = book.level('crafting');
    hud.showMenu(x, y, 'Stud leather', [
      ...have.map((r) => ({ label: `${r.name}${lvl < r.level ? ` — needs level ${r.level}` : ''}`, icon: itemIcon(r.id).url, fn: () => startMake(r) })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };

  // Sewing leather: tap leather (or the needle) and pick what to make.
  const sewMenu = (group, x, y) => {
    if (!group) { hud.message('You need some leather to sew. Tan hides at the tanning rack.'); return; }
    if (!inventory.count('needle')) { hud.message(`You need a needle to sew ${CLOTHS.includes(group) ? 'cloth' : 'leather'}. Hilda or Pell can help.`); return; }
    const lvl = book.level('crafting');
    const list = SEWING.filter((r) => r.group === group);
    hud.showMenu(x, y, `Sew ${itemName(group).toLowerCase()}`, [
      ...list.map((r) => ({
        label: `${r.name}${r.uses[group] > 1 ? ` (${r.uses[group]} ${CLOTHS.includes(group) ? 'cloth' : 'leather'})` : ''}${lvl < r.level ? ` — needs level ${r.level}` : ''}`,
        icon: itemIcon(r.id).url,
        fn: () => (inventory.count('thread') ? startMake(r) : hud.message('You need some thread. Pell sells it.')),
      })),
      { label: 'Cancel', fn: () => {} },
    ]);
  };

  const startMake = (r) => {
    if (book.level(skillOf(r)) < r.level) { hud.message(`You need ${/^[AEIOU]/.test(SKILL_NAME[skillOf(r)]) ? 'an' : 'a'} ${SKILL_NAME[skillOf(r)]} level of ${r.level} to make that.`); return; }
    if (r.tool && !inventory.count(r.tool)) { hud.message(`You need a ${itemName(r.tool).toLowerCase()} to do that.`); return; }
    if (makeCount(r) <= 0) {
      const need = Object.keys(r.uses).filter((id) => !inventory.count(id)).map((id) => itemName(id).toLowerCase());
      hud.message(`You need ${need.join(' and ') || 'more materials'} to make that.`);
      return;
    }
    combat.stop();
    player.stop();
    const station = r.station && lastStation ? lastStation : null;
    if (station) player.faceTowards(station.tiles[0].x, station.tiles[0].y);
    activity = { kind: 'make', recipe: r, next: ticker.count + 1, made: 0, since: time, station };
  };

  const makeStep = (a) => {
    const r = a.recipe;
    const k = makeCount(r);
    if (k <= 0 || (r.tool && !inventory.count(r.tool))) { stopActivity(); return; }
    // Will what we make fit, once the materials are used up? Try it on a copy.
    const trial = new Inventory({ inventory: inventory.slots.map((x) => x && { ...x }) });
    for (const [id, q] of Object.entries(r.uses)) trial.remove(id, q * k);
    const outs = Object.entries(r.success ? { ...r.gives, ...(r.failGives || {}) } : r.gives);
    if (outs.some(([id, q]) => trial.room(id, q * k) < q * k)) { hud.message("You don't have enough inventory space."); stopActivity(); return; }
    for (const [id, q] of Object.entries(r.uses)) inventory.remove(id, q * k);
    // Swift Hands (task perk): Smithing, Fletching, Crafting and Cooking 20% faster
    const fast = perk('swiftHands') && ['smithing', 'fletching', 'crafting', 'cooking'].includes(skillOf(r));
    const t = r.ticks * (fast ? 0.8 : 1) + (a.carry || 0);
    a.next = ticker.count + Math.max(1, Math.floor(t));
    a.carry = t - Math.max(1, Math.floor(t));
    // Some makes can fail (burnt food): the materials are used up anyway.
    if (r.success && rng() >= r.success(book.level(skillOf(r)))) {
      for (const [id, q] of Object.entries(r.failGives || {})) inventory.add(id, q * k);
      // a burn shows as "+1 Burnt fish"; a fail with nothing to show keeps its message
      const failOut = Object.entries(r.failGives || {})[0];
      if (failOut) hud.itemDrop(failOut[0], failOut[1] * k); else hud.message(r.fail || 'You fail.');
      refreshInventory();
      return;
    }
    for (const [id, q] of Object.entries(r.gives)) inventory.add(id, q * k);
    const [outId, outQ] = Object.entries(r.gives)[0];
    const n = outQ * k;
    // v0.51.2: what you made pops up ("+1 Steel bar"); special makes keep their line
    if (r.msg && k === 1) hud.message(r.msg);
    else hud.itemDrop(outId, n);
    book.add(skillOf(r), r.xp * k);
    // From Smithing 40, the anvil sometimes gives a bar back.
    if (r.station === 'anvil' && r.bar && rng() < saveBarChance(book.level('smithing'))) {
      inventory.add(r.bar, 1);
      hud.itemDrop(r.bar, 1); // a bar saved at the anvil
    }
    a.made++;
    refreshInventory();
  };

  ticker.on((n) => {
    // Stumps grow back into trees.
    for (const p of fallen) if (n >= p.growsAt) { p.depleted = false; fallen.delete(p); }
    const a = activity;
    if (!a) return;
    if (dying || transitioning || combat.target || player.moving) { activity = null; return; }
    if (n < a.next) return;
    if (a.kind === 'gather') gatherStep(a);
    else if (a.kind === 'runecraft') runecraftStep(a);
    else makeStep(a);
  });

  // What the renderer needs to animate the skill you're doing.
  const METAL_OF = { bronzeAxe: 'bronze', ironAxe: 'iron', steelAxe: 'steel', mithrilAxe: 'mithril', adamantAxe: 'adamant', runeAxe: 'rune', adamantPickaxe: 'adamant', runePickaxe: 'rune', bronzePickaxe: 'bronze', ironPickaxe: 'iron', steelPickaxe: 'steel', mithrilPickaxe: 'mithril' };
  const skillingView = () => {
    const a = activity;
    if (!a) return null;
    if (a.kind === 'runecraft') return { anim: 'runecraft', skill: 'runecrafting', target: { x: a.prop.tiles[0].x + 0.5, y: a.prop.tiles[0].y }, since: a.since, colour: a.alt.colour };
    if (a.kind === 'gather') {
      const t = a.prop.tiles[0];
      if (a.g.perSpot) return { anim: a.d.tool === 'smallNet' ? 'net' : 'rod', skill: 'fishing', target: t, since: a.since, fly: a.d.tool === 'flyFishingRod' };
      const tool = bestTool(a.g, a.d);
      return { anim: a.g.skill === 'woodcutting' ? 'chop' : 'mine', skill: a.g.skill, target: t, since: a.since, metal: METAL_OF[tool?.id] || 'bronze' };
    }
    const r = a.recipe;
    const t = a.station?.tiles[0] || null;
    const anim = r.station === 'fire' ? 'cook' : r.station === 'furnace' ? 'smelt' : r.station === 'anvil' ? 'smith'
      : r.station === 'tan' || r.station === 'spin' ? 'tan' : r.skill === 'crafting' ? 'sew' : 'fletch';
    return { anim, skill: r.skill || 'fletching', target: t, since: a.since, metal: r.bar ? r.bar.replace('Bar', '') : 'bronze' };
  };

  // ---- Frame loop -------------------------------------------------------------
  let zoomAcc = 0;
  let last = performance.now();
  // Your outfit only changes when your equipment does, so work it out then.
  let lookKey = '';
  let playerLook = null;
  const currentLook = () => {
    const key = JSON.stringify(equipment.slots);
    if (key !== lookKey) { lookKey = key; playerLook = equipment.look(); }
    return playerLook;
  };
  ticker.on(() => currentLook());

  const frame = (now) => {
    // Battery saver: draw every other screen refresh (about 30 a second).
    if (state.settings.batterySaver && now - last < 30) { requestAnimationFrame(frame); return; }
    const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
    last = now;
    time += dt;

    // Wheel and pinch: positive = zoom out. One whole step at a time.
    zoomAcc += input.consumeZoom();
    if (Math.abs(zoomAcc) >= 1) {
      zoomBy(zoomAcc > 0 ? -1 : 1);
      zoomAcc = 0;
    }

    const blocked = hud.dialogOpen || hud.settingsOpen || transitioning || dying;
    const dir = blocked ? null : input.heldDir();
    if (dir) { marker = null; goal = null; releaseTalkTarget(); combat.stop(); stopActivity(); firstMove(); }
    ticker.update(dt);
    if (dir) pickup = null;
    if (!transitioning) player.update(dt, dir);
    if (pickup) tryPickup();
    for (const npc of npcs) npc.update(dt);
    for (const e of enemies) e.update(dt);
    if (hud.mapOpen && time >= mapRefreshAt) { mapRefreshAt = time + 0.5; refreshMap(); }

    view.render(player, { skilling: skillingView(), skillLungeAt, time, steps: state.stats.tilesWalked, marker, characters: npcs, enemies, combat, levelUpAt, ground: ground.list, playerLook: playerLook || currentLook(), playerGear: equipment.slots,
      grave: state.grave && state.grave.area === area.id ? state.grave : null, star: state.star && state.star.area === area.id ? state.star : null });
    if (state.grave) {
      const left = Math.max(0, GRAVE_SECONDS - (state.stats.playTimeSec - state.grave.createdAt));
      const freeLeft = FREE_SECONDS - (state.stats.playTimeSec - state.grave.createdAt);
      const mm = Math.floor(left / 60), ss = String(Math.floor(left % 60)).padStart(2, '0');
      hud.setGraveTimer(`Gravestone ${mm}:${ss}${freeLeft > 0 ? ' · free to reclaim' : ''}`);
    } else hud.setGraveTimer(null);
    hud.setHp(state.player.hp, combat.maxHp);
    { const t = state.slayer?.task; hud.setSlayer(t && t.left > 0 ? { name: taskById(t.id).name, left: t.left, total: t.total } : null); }
    // A boss you're fighting keeps the bar, even while you deal with its adds.
    hud.setTarget(enemies.find((e) => e.def.mechanics && !e.dead && e.state === 'fight') || combat.target || enemies.find((e) => !e.dead && e.state === 'fight') || null, combat.level);
    requestAnimationFrame(frame);
  };

  // A home-screen app on an iPhone fills the whole screen, but its CSS
  // heights (even 100lvh) and innerHeight can stop short by the status bar's
  // height, leaving a strip at the bottom. There, size the game to the screen.
  const mq = (q) => window.matchMedia?.(q).matches;
  const homeApp = () => !!navigator.standalone || mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)');
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
  document.body.appendChild(probe);
  const safe = () => ({ top: probe.offsetHeight - (parseFloat(getComputedStyle(probe).paddingBottom) || 0), bottom: parseFloat(getComputedStyle(probe).paddingBottom) || 0 });
  const fitScreen = () => {
    if (!homeApp() || !window.screen) { canvas.style.width = ''; canvas.style.height = ''; return; }
    const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
    const wide = window.innerWidth > window.innerHeight;
    let h = Math.max(wide ? short : long, window.innerHeight);
    // If the screen size looks wrong too, add back the status bar's height.
    const t = safe().top;
    if (h < window.innerHeight + t - 1 && window.innerHeight + t <= (wide ? short : long) + 80) h = window.innerHeight + t;
    canvas.style.width = `${Math.max(wide ? long : short, window.innerWidth)}px`;
    canvas.style.height = `${h}px`;
  };
  // The screen readout under the version in Settings (to help fix layout bugs).
  const screenInfo = () => {
    const r = canvas.getBoundingClientRect(), sf = safe();
    return `Screen: ${homeApp() ? 'home-screen app' : 'browser'} · device ${screen.width}×${screen.height} · window ${window.innerWidth}×${window.innerHeight} · game ${Math.round(r.width)}×${Math.round(r.height)} · safe ${Math.round(sf.top)}/${Math.round(sf.bottom)}`;
  };
  const onResize = () => { fitScreen(); view.resize(); applySettings(); hud.el.screenInfo && (hud.el.screenInfo.textContent = screenInfo()); };
  onResize();
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 200));
  // iPhones sometimes report the wrong size just after launch; check again.
  for (const ms of [300, 1000, 2500]) setTimeout(onResize, ms);
  window.visualViewport?.addEventListener('resize', onResize);
  requestAnimationFrame(frame);

  document.getElementById('loading')?.classList.add('done');
  setTimeout(() => hud.showArea(area.name), 400);
  const who = state.player.name;
  setTimeout(() => hud.message(loaded ? `Welcome back${who ? `, ${who}` : ''}.` : `Welcome to Emberscale Chronicles${who ? `, ${who}` : ''}.`), 900);
  if (!state.flags.seenMoveHint) {
    hud.showHint(coarse ? 'Tap the ground to walk · tap people to talk' : 'Click to walk, or use WASD / arrow keys · click people to talk');
  }
  if (!loaded) save();

  // Handle for testing in the browser console.
  window.RBC = {
    state, player, save, hud, version: GAME_VERSION,
    get area() { return area; }, get view() { return view; }, get npcs() { return npcs; },
    get enemies() { return enemies; }, get ground() { return ground; }, get lookup() { return lookup; }, get activity() { return activity; }, combat, book, inventory, equipment, bank, shop, eat, ticker,
  };
}

const artLoaded = await loadArt(GAME_VERSION);
try {
  const pick = await chooseSlot();
  setSlot(pick.slot);
  boot(pick.create);
  if (!artLoaded) setTimeout(() => window.RBC?.hud?.message("The game's artwork couldn't download (weak signal?), so it's showing simple placeholder art. Reload the page to try again."), 1500);
} catch (err) {
  console.error(err);
  fail(`Something went wrong while loading: ${err.message}`);
}

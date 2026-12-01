// Every item in the game.
//
// stackable: many of them share one inventory slot (coins, runes, arrows)
// value: base price in coins (shops arrive in Batch 8)
// rare: shows a light beam when it drops
// equip: makes it wieldable / wearable —
//   slot:  head, cape, neck, ammo, weapon, body, shield, legs, hands, feet, ring
//   req:   levels needed, e.g. { attack: 5 }
//   type:  weapons only — stab, slash or crush (which defence the enemy uses)
//   speed: weapons only — ticks between attacks (1 tick = 0.6 s)
//   att / def: bonuses by type { stab, slash, crush, ranged, magic }
//   str:   melee strength bonus (raises max hit)
//   look:  how it shows on your character
//   style: weapons only — 'melee' (default), 'ranged' (needs ammo) or 'magic' (casts spells)
//   range: ranged/magic weapons — how many tiles away you can attack from
// food: { heal } — eat to restore hitpoints (takes 3 ticks, delays your next attack)
// potion: { boost, doses, next } — drink a dose to boost a combat skill; next = what's left
// tool:  { skill: level } — a tool for a gathering skill (works from the bag or worn)

export const ITEMS = {
  coins: { name: 'Coins', stackable: true, value: 1, examine: 'Lovely money!' },
  // Bones (v0.61.0): four kinds, carved into arrowtips and dart tips (Crafting)
  bones: { name: 'Bones', value: 1, examine: "Plain bones. Carve them with a knife into arrowtips or dart tips (Crafting 5)." },
  boneArrowtips: { name: 'Bone arrowtips', stackable: true, value: 2, examine: 'Carved from bones. Put them on headless arrows to make bone arrows.' },
  boneDartTip: { name: 'Bone dart tip', stackable: true, value: 2, examine: 'Carved from bones. Fletch it with a feather to make a dart.' },
  boneArrow: {
    name: 'Bone arrow', stackable: true, value: 3, examine: 'Arrows tipped with carved bones.',
    equip: { slot: 'ammo', req: {}, rangedStr: 9, ammo: 'arrow' },
  },
  boneDart: {
    name: 'Bone dart', stackable: true, value: 5, examine: 'A dart with a carved bone tip. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 5 }, rangedStr: 5, look: {} },
  },
  bigBones: { name: 'Big bones', value: 8, examine: "Big, heavy bones. Carve them with a knife into big bone arrowtips or dart tips (Crafting 25)." },
  bigBoneArrowtips: { name: 'Big bone arrowtips', stackable: true, value: 5, examine: 'Carved from big bones. Put them on headless arrows to make big bone arrows.' },
  bigBoneDartTip: { name: 'Big bone dart tip', stackable: true, value: 5, examine: 'Carved from big bones. Fletch it with a feather to make a dart.' },
  bigBoneArrow: {
    name: 'Big bone arrow', stackable: true, value: 8, examine: 'Arrows tipped with carved big bones.',
    equip: { slot: 'ammo', req: {}, rangedStr: 18, ammo: 'arrow' },
  },
  bigBoneDart: {
    name: 'Big bone dart', stackable: true, value: 14, examine: 'A dart with a carved big bone tip. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 10 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 10 }, rangedStr: 10, look: {} },
  },
  cursedBones: { name: 'Cursed bones', value: 25, examine: "Grey bones that feel cold to the touch. Carve them with a knife into cursed arrowtips or dart tips (Crafting 45)." },
  cursedBoneArrowtips: { name: 'Cursed bone arrowtips', stackable: true, value: 12, examine: 'Carved from cursed bones. Put them on headless arrows to make cursed bone arrows.' },
  cursedBoneDartTip: { name: 'Cursed bone dart tip', stackable: true, value: 12, examine: 'Carved from cursed bones. Fletch it with a feather to make a dart.' },
  cursedBoneArrow: {
    name: 'Cursed bone arrow', stackable: true, value: 20, examine: 'Arrows tipped with carved cursed bones.',
    equip: { slot: 'ammo', req: {}, rangedStr: 27, ammo: 'arrow' },
  },
  cursedBoneDart: {
    name: 'Cursed bone dart', stackable: true, value: 34, examine: 'A dart with a carved cursed bone tip. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 20 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 14 }, rangedStr: 14, look: {} },
  },
  wyrmBones: { name: 'Wyrm bones', value: 70, examine: "Hot, red bones from something with wings. Carve them with a knife into wyrm bone arrowtips or dart tips (Crafting 65)." },
  wyrmBoneArrowtips: { name: 'Wyrm bone arrowtips', stackable: true, value: 30, examine: 'Carved from wyrm bones. Put them on headless arrows to make wyrm bone arrows.' },
  wyrmBoneDartTip: { name: 'Wyrm bone dart tip', stackable: true, value: 30, examine: 'Carved from wyrm bones. Fletch it with a feather to make a dart.' },
  wyrmBoneArrow: {
    name: 'Wyrm bone arrow', stackable: true, value: 50, examine: 'Arrows tipped with carved wyrm bones.',
    equip: { slot: 'ammo', req: {}, rangedStr: 40, ammo: 'arrow' },
  },
  wyrmBoneDart: {
    name: 'Wyrm bone dart', stackable: true, value: 80, examine: 'A dart with a carved wyrm bone tip. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 30 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 18 }, rangedStr: 18, look: {} },
  },
  bread: { name: 'Bread', value: 12, examine: 'Nice crusty bread.', food: { heal: 4 } },
  cookedTrout: { name: 'Trout', value: 30, examine: 'Some nicely cooked trout.', food: { heal: 7 } },
  // ---- Fishing and Cooking -----------------------------------------------------------
  smallNet: { name: 'Small fishing net', value: 5, examine: 'For catching shrimps and anchovies in the shallows.' },
  fishingRod: { name: 'Fishing rod', value: 5, examine: 'Use it with fishing bait to catch sardines and herring.' },
  flyFishingRod: { name: 'Fly fishing rod', value: 5, examine: 'Use it with feathers to lure trout and salmon.' },
  fishingBait: { name: 'Fishing bait', stackable: true, value: 3, examine: 'Wriggly worms. Fish love them.' },
  rawShrimps: { name: 'Raw shrimps', value: 5, examine: 'I should cook these on a fire.' },
  rawAnchovies: { name: 'Raw anchovies', value: 15, examine: 'I should cook these on a fire.' },
  rawSardine: { name: 'Raw sardine', value: 10, examine: 'I should cook this on a fire.' },
  rawHerring: { name: 'Raw herring', value: 15, examine: 'I should cook this on a fire.' },
  rawTrout: { name: 'Raw trout', value: 20, examine: 'I should cook this on a fire.' },
  rawSalmon: { name: 'Raw salmon', value: 30, examine: 'I should cook this on a fire.' },
  rawBeef: { name: 'Raw beef', value: 4, examine: 'I should cook this on a fire.' },
  cookedMeat: { name: 'Cooked meat', value: 6, examine: 'A juicy slab of cooked beef.', food: { heal: 3 } },
  burntMeat: { name: 'Burnt meat', value: 1, examine: 'Charred right through.' },
  cowhide: { name: 'Cowhide', value: 10, examine: 'A thick hide. Crafters turn it into leather.' },
  rawChicken: { name: 'Raw chicken', value: 4, examine: 'I should cook this on a fire.' },
  shrimps: { name: 'Shrimps', value: 8, examine: 'Some nicely cooked shrimps.', food: { heal: 3 } },
  anchovies: { name: 'Anchovies', value: 20, examine: 'A handful of cooked anchovies. Salty.', food: { heal: 1 } },
  sardine: { name: 'Sardine', value: 14, examine: 'A cooked sardine.', food: { heal: 4 } },
  herring: { name: 'Herring', value: 20, examine: 'A tasty cooked herring.', food: { heal: 5 } },
  salmon: { name: 'Salmon', value: 45, examine: 'A beautifully cooked salmon.', food: { heal: 9 } },
  // v0.50.0: new fish and food (skill review batch 1)
  lobsterPot: { name: 'Lobster pot', value: 20, examine: 'A wicker cage for catching lobsters.' },
  eternalHarpoon: { name: 'Eternal harpoon', value: 0, examine: 'A harpoon with a barb of everburning ember. Fishes at any fishing spot with no bait, and each catch has a 30% chance to come out already cooked (with the Cooking XP). Needs Fishing 50.' },
  harpoon: { name: 'Harpoon', value: 45, examine: 'A barbed spear for big fish: swordfish and sharks.' },
  rawLobster: { name: 'Raw lobster', value: 60, examine: 'I should cook this on a fire.' },
  lobster: { name: 'Lobster', value: 90, examine: 'A cooked lobster. Delicious.', food: { heal: 12 } },
  rawSwordfish: { name: 'Raw swordfish', value: 90, examine: 'I should cook this on a fire.' },
  swordfish: { name: 'Swordfish', value: 130, examine: 'A thick swordfish steak.', food: { heal: 14 } },
  rawMonkfish: { name: 'Raw monkfish', value: 120, examine: 'An ugly fish. It tastes better than it looks, once cooked.' },
  monkfish: { name: 'Monkfish', value: 170, examine: 'Cooked monkfish. Ugly, but tasty.', food: { heal: 16 } },
  rawShark: { name: 'Raw shark', value: 200, examine: 'I should cook this on a fire. Carefully.' },
  shark: { name: 'Shark', value: 300, examine: 'A cooked shark steak. Very filling.', food: { heal: 20 } },
  rawCaveEel: { name: 'Raw cave eel', value: 260, examine: 'A pale, blind eel from the black pools of the Slayer Caverns.' },
  caveEel: { name: 'Cave eel', value: 380, examine: 'Cooked cave eel. Rich and strangely warming.', food: { heal: 22 } },
  huntersStew: { name: "Hunter's stew", value: 60, examine: "Beef and chicken, stewed the way Kesta likes it.", food: { heal: 11 } },
  burntPie: { name: 'Burnt pie', value: 1, examine: 'Charred black. Not edible.' },
  burntStew: { name: 'Burnt stew', value: 1, examine: 'A stuck, smoking mess.' },
  cookedChicken: { name: 'Cooked chicken', value: 6, examine: 'Mmm, roast chicken.', food: { heal: 3 } },
  burntFish: { name: 'Burnt fish', value: 1, examine: 'Oops. This is charcoal now.' },
  burntChicken: { name: 'Burnt chicken', value: 1, examine: 'Very, very well done.' },
  meatPie: { name: 'Meat pie', value: 22, examine: 'A hearty pie. Still warm.', food: { heal: 6 } },
  vial: { name: 'Vial', value: 1, examine: 'An empty glass vial.' },
  airRune: { name: 'Gale rune', stackable: true, value: 4, examine: 'One of the four basic elemental runes.' },
  waterRune: { name: 'Tide rune', stackable: true, value: 4, examine: 'One of the four basic elemental runes.' },
  mindRune: { name: 'Thought rune', stackable: true, value: 3, examine: 'Used for basic missile spells.' },
  // v0.51.0 (skill review batch 2)
  earthRune: { name: 'Stone rune', stackable: true, value: 4, examine: 'One of the four basic elemental runes.' },
  fireRune: { name: 'Ember rune', stackable: true, value: 4, examine: 'One of the four basic elemental runes. Warm to the touch.' },
  bodyRune: { name: 'Vigour rune', stackable: true, value: 8, examine: 'A rune of living flesh. Storm spells need it.' },
  cosmicRune: { name: 'Star rune', stackable: true, value: 20, examine: 'A rune holding a sliver of the night sky.' },
  chaosRune: { name: 'Rift rune', stackable: true, value: 30, examine: 'A rune that never quite holds still. Lance spells need it.' },
  natureRune: { name: 'Bloom rune', stackable: true, value: 60, examine: 'A rune of growing things. Transmuting needs it.' },
  lawRune: { name: 'Oath rune', stackable: true, value: 80, examine: 'A rune of order. Teleports need it.' },
  deathRune: { name: 'Grave rune', stackable: true, value: 120, examine: 'A cold, dark rune. Burst and storm spells need it.' },
  bronzeArrow: {
    name: 'Bronze arrow', stackable: true, value: 1, examine: 'Arrows with bronze heads. Wear them in your ammo slot to fire them from a bow.',
    equip: { slot: 'ammo', req: {}, rangedStr: 7, ammo: 'arrow' },
  },
  bronzeDagger: {
    name: 'Bronze dagger', value: 10, examine: 'Short and sharp. Quick to strike.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'stab', speed: 4, att: { stab: 4, slash: 2, crush: -4, magic: 1 }, def: { magic: 1 }, str: 3, look: { weapon: 'bronze', blade: 4 } },
  },
  ironDagger: {
    name: 'Iron dagger', value: 35, examine: 'A sturdy iron dagger.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'stab', speed: 4, att: { stab: 6, slash: 3, crush: -4, magic: 1 }, def: { magic: 1 }, str: 5, look: { weapon: 'iron', blade: 4 } },
  },
  bronzeSword: {
    name: 'Bronze sword', value: 26, examine: 'A razor-sharp sword. Well, sharp-ish.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'slash', speed: 4, att: { stab: 4, slash: 5, crush: -2 }, def: { slash: 2, stab: 1 }, str: 5, look: { weapon: 'bronze', blade: 7 } },
  },
  shortbow: {
    name: 'Shortbow', value: 50, examine: 'A short, quick bow made from yew. Fires arrows from your ammo slot.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', ammo: 'arrow', range: 7, type: 'ranged', speed: 4, att: { ranged: 8 }, look: { weaponKind: 'bow' } },
  },
  apprenticeStaff: {
    name: 'Apprentice staff', value: 40, examine: 'A plain wooden staff. It hums faintly with magic.',
    equip: { slot: 'weapon', req: { magic: 1 }, style: 'magic', range: 8, type: 'crush', speed: 5, att: { magic: 6, crush: 3 }, def: { magic: 4, crush: 2 }, str: 2, look: { weaponKind: 'staff' } },
  },
  longbow: {
    name: 'Longbow', value: 80, examine: 'A tall bow. Slow to draw, but it shoots a long way.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', ammo: 'arrow', range: 9, type: 'ranged', speed: 6, att: { ranged: 8 }, look: { weaponKind: 'bow' } },
  },
  oakShortbow: {
    name: 'Oak shortbow', value: 100, examine: 'A short bow made from oak. Quick and strong.',
    equip: { slot: 'weapon', req: { ranged: 5 }, style: 'ranged', ammo: 'arrow', range: 7, type: 'ranged', speed: 4, att: { ranged: 14 }, look: { weaponKind: 'bow' } },
  },
  oakLongbow: {
    name: 'Oak longbow', value: 160, examine: 'A tall oak bow with a long reach.',
    equip: { slot: 'weapon', req: { ranged: 5 }, style: 'ranged', ammo: 'arrow', range: 9, type: 'ranged', speed: 6, att: { ranged: 14 }, look: { weaponKind: 'bow' } },
  },
  // v0.50.0: bows from the new logs (shortbows quick, longbows long)
  ...Object.fromEntries([['willow', 'Willow', 20, 20, 200], ['maple', 'Maple', 30, 29, 400], ['yew', 'Yew', 40, 47, 1600], ['magic', 'Magic', 50, 69, 4000], ['elder', 'Elder', 60, 85, 9000]]
    .flatMap(([id, Name, req, acc, value]) => [
      [`${id}Shortbow`, { name: `${Name} shortbow`, value, examine: `A short ${Name.toLowerCase()} bow. Quick to draw.`,
        equip: { slot: 'weapon', req: { ranged: req }, style: 'ranged', ammo: 'arrow', range: 7, type: 'ranged', speed: 4, att: { ranged: acc }, look: { weaponKind: 'bow' } } }],
      [`${id}Longbow`, { name: `${Name} longbow`, value: Math.round(value * 1.6), examine: `A tall ${Name.toLowerCase()} bow with a long reach.`,
        equip: { slot: 'weapon', req: { ranged: req }, style: 'ranged', ammo: 'arrow', range: 9, type: 'ranged', speed: 6, att: { ranged: acc }, look: { weaponKind: 'bow' } } }],
    ])),
  // ---- Woodcutting and Fletching -------------------------------------------------------
  bronzeAxe: {
    name: 'Bronze axe', value: 16, tool: { woodcutting: 1 }, examine: 'A woodcutter\'s axe. Works from your bag or in your hand.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'slash', speed: 5, att: { stab: -2, slash: 4, crush: 2 }, str: 3, look: { weapon: 'bronze', blade: 5 } },
  },
  ironAxe: {
    name: 'Iron axe', value: 56, tool: { woodcutting: 5 }, examine: 'A sharper axe. Chops faster. Needs Woodcutting 5.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'slash', speed: 5, att: { stab: -2, slash: 6, crush: 3 }, str: 5, look: { weapon: 'iron', blade: 5 } },
  },
  // ---- Mining and Smithing -----------------------------------------------------------
  bronzePickaxe: {
    name: 'Bronze pickaxe', value: 16, tool: { mining: 1 }, examine: 'For mining ore. Works from your bag or in your hand.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'stab', speed: 5, att: { stab: 4, slash: -2, crush: 2 }, str: 3, look: { weapon: 'bronze', blade: 5 } },
  },
  ironPickaxe: {
    name: 'Iron pickaxe', value: 56, tool: { mining: 5 }, examine: 'A tougher pickaxe. Mines faster. Needs Mining 5.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'stab', speed: 5, att: { stab: 6, slash: -2, crush: 3 }, str: 5, look: { weapon: 'iron', blade: 5 } },
  },
  hammer: { name: 'Hammer', value: 1, examine: 'For smithing at an anvil.' },
  copperOre: { name: 'Copper ore', value: 5, examine: 'Smelt it with tin ore to make bronze.' },
  tinOre: { name: 'Tin ore', value: 5, examine: 'Smelt it with copper ore to make bronze.' },
  ironOre: { name: 'Iron ore', value: 17, examine: 'Smelt it into an iron bar.' },
  bronzeBar: { name: 'Bronze bar', value: 8, examine: 'Hammer it into shape at an anvil.' },
  ironBar: { name: 'Iron bar', value: 28, examine: 'Hammer it into shape at an anvil.' },
  ironArrowtips: { name: 'Iron arrowtips', stackable: true, value: 2, examine: 'Fix these onto headless arrows. Needs Fletching 15.' },
  coal: { name: 'Coal', value: 45, examine: 'A lump of coal. Smelt it with iron ore to make steel.' },
  silverOre: { name: 'Silver ore', value: 75, examine: 'Smelt it into a silver bar.' },
  goldOre: { name: 'Gold ore', value: 150, examine: 'Smelt it into a gold bar.' },
  silverBar: { name: 'Silver bar', value: 100, examine: 'Cast it into rings and amulets at a furnace, with a mould.' },
  goldBar: { name: 'Gold bar', value: 300, examine: 'Cast it into rings and amulets at a furnace, with a mould.' },
  chisel: { name: 'Chisel', value: 5, examine: 'For cutting gems. Tap an uncut gem to start.' },
  ringMould: { name: 'Ring mould', value: 5, examine: 'Cast rings in it at a furnace.' },
  amuletMould: { name: 'Amulet mould', value: 5, examine: 'Cast amulets in it at a furnace.' },
  uncutSapphire: { name: 'Uncut sapphire', value: 50, examine: 'A rough sapphire. Cut it with a chisel.' },
  sapphire: { name: 'Sapphire', value: 75, examine: 'A cut sapphire. Set it in a ring or amulet at a furnace.' },
  uncutEmerald: { name: 'Uncut emerald', value: 100, examine: 'A rough emerald. Cut it with a chisel.' },
  emerald: { name: 'Emerald', value: 150, examine: 'A cut emerald. Set it in a ring or amulet at a furnace.' },
  uncutRuby: { name: 'Uncut ruby', value: 250, examine: 'A rough ruby. Cut it with a chisel.' },
  ruby: { name: 'Ruby', value: 375, examine: 'A cut ruby. Set it in a ring or amulet at a furnace.' },
  uncutDiamond: { name: 'Uncut diamond', value: 800, examine: 'A rough diamond. Cut it with a chisel.' },
  diamond: { name: 'Diamond', value: 1200, examine: 'A cut diamond. Set it in a ring or amulet at a furnace.' },
  steelBar: { name: 'Steel bar', value: 60, examine: 'Hammer it into shape at an anvil. Tougher than iron.' },
  adamantiteOre: { name: 'Verdite ore', value: 400, examine: 'A heavy green-black ore. Smelt it with a lump of coal.' },
  adamantBar: { name: 'Verdite bar', value: 750, examine: 'Hammer it into shape at an anvil. Hard as anything.' },
  runiteOre: { name: 'Glyphite ore', value: 1200, examine: 'A rare blue ore that hums faintly. Smelt it with a lump of coal.' },
  runeBar: { name: 'Glyphite bar', value: 2250, examine: 'Hammer it into shape at an anvil. The finest metal there is.' },
  mithrilOre: { name: 'Azurite ore', value: 160, examine: 'A light, blue-tinged ore. Smelt it with a lump of coal.' },
  mithrilBar: { name: 'Azurite bar', value: 300, examine: 'Hammer it into shape at an anvil. Light and very strong.' },
  mithrilArrowtips: { name: 'Azurite arrowtips', stackable: true, value: 10, examine: 'Fix these onto headless arrows. Needs Fletching 45.' },
  mithrilArrow: {
    name: 'Azurite arrow', stackable: true, value: 14, examine: 'Arrows with azurite heads. They hit harder than steel.',
    equip: { slot: 'ammo', req: {}, rangedStr: 22, ammo: 'arrow' },
  },
  steelArrowtips: { name: 'Steel arrowtips', stackable: true, value: 4, examine: 'Fix these onto headless arrows. Needs Fletching 30.' },
  steelArrow: {
    name: 'Steel arrow', stackable: true, value: 6, examine: 'Arrows with steel heads. They hit harder than iron.',
    equip: { slot: 'ammo', req: {}, rangedStr: 16, ammo: 'arrow' },
  },
  ironArrow: {
    name: 'Iron arrow', stackable: true, value: 3, examine: 'Arrows with iron heads. They hit harder than bronze.',
    equip: { slot: 'ammo', req: {}, rangedStr: 10, ammo: 'arrow' },
  },
  ironSword: {
    name: 'Iron sword', value: 91, examine: 'A well-made iron sword.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'slash', speed: 4, att: { stab: 6, slash: 8, crush: -2 }, def: { slash: 2, stab: 1 }, str: 7, look: { weapon: 'iron', blade: 7 } },
  },
  ironMedHelm: {
    name: 'Iron med helm', value: 84, examine: 'A medium-sized iron helmet.',
    equip: { slot: 'head', req: { defence: 5 }, att: { magic: -1 }, def: { stab: 4, slash: 5, crush: 3, magic: -1, ranged: 4 }, look: { hat: 'helmet', hatColor: '#8a9098' } },
  },
  bronzeSqShield: {
    name: 'Bronze sq shield', value: 48, examine: 'A square bronze shield.',
    equip: { slot: 'shield', req: { defence: 1 }, att: { magic: -1 }, def: { stab: 5, slash: 7, crush: 6, ranged: 6, magic: -1 }, look: { shield: 'bronze' } },
  },
  ironSqShield: {
    name: 'Iron sq shield', value: 168, examine: 'A square iron shield.',
    equip: { slot: 'shield', req: { defence: 5 }, att: { magic: -1 }, def: { stab: 8, slash: 9, crush: 7, ranged: 8, magic: -1 }, look: { shield: 'iron' } },
  },
  bronzeChainbody: {
    name: 'Bronze chainbody', value: 60, examine: 'A shirt of bronze rings.',
    equip: { slot: 'body', req: { defence: 1 }, att: { magic: -3 }, def: { stab: 7, slash: 11, crush: 13, ranged: 9, magic: -1 }, look: { tunic: '#a8692e' } },
  },
  ironChainbody: {
    name: 'Iron chainbody', value: 210, examine: 'A shirt of iron rings.',
    equip: { slot: 'body', req: { defence: 5 }, att: { magic: -4 }, def: { stab: 11, slash: 16, crush: 18, ranged: 13, magic: -1 }, look: { tunic: '#7a828b' } },
  },
  // ---- Runecrafting ----------------------------------------------------------------
  runeEssence: { name: 'Rune essence', value: 4, examine: 'Pure magical essence. Take it to an altar to bind it into runes.' },
  // ---- Crafting --------------------------------------------------------------------
  leather: { name: 'Leather', value: 15, examine: 'Soft tanned leather. Sew it with a needle and thread.' },
  hardLeather: { name: 'Hard leather', value: 30, examine: 'Stiff, tough leather. Good for armour.' },
  needle: { name: 'Needle', value: 1, examine: 'For sewing leather. Tap your leather to start.' },
  thread: { name: 'Thread', stackable: true, value: 2, examine: 'Strong thread. Each leather item uses one.' },
  knife: { name: 'Knife', value: 6, examine: 'Sharp enough to carve wood. Tap your logs to fletch them.' },
  logs: { name: 'Logs', value: 4, examine: 'Freshly cut pine logs.' },
  oakLogs: { name: 'Oak logs', value: 20, examine: 'Heavy logs from an oak tree.' },
  willowLogs: { name: 'Willow logs', value: 40, examine: 'Supple logs from a willow tree.' },
  mapleLogs: { name: 'Maple logs', value: 80, examine: 'Logs from a maple tree, with a fine grain.' },
  yewLogs: { name: 'Yew logs', value: 320, examine: 'Dark, springy yew logs. Perfect for bows.' },
  magicLogs: { name: 'Magic logs', value: 1000, examine: 'Logs that glow faintly blue.' },
  elderLogs: { name: 'Elder logs', value: 2000, examine: 'Ancient logs, hard as iron and strangely light.' },
  arrowShaft: { name: 'Arrow shaft', stackable: true, value: 1, examine: 'A wooden shaft. Add feathers to make headless arrows.' },
  feather: { name: 'Feather', stackable: true, value: 2, examine: 'Used to fletch arrows.' },
  headlessArrow: { name: 'Headless arrow', stackable: true, value: 1, examine: 'Needs some arrowtips to be useful.' },
  bronzeArrowtips: { name: 'Bronze arrowtips', stackable: true, value: 1, examine: 'Fix these onto headless arrows.' },
  wolfPelt: { name: 'Wolf pelt', value: 15, examine: 'Thick grey fur. Crafters will want this one day.' },
  wolfCloak: {
    name: 'Wolf-pelt cloak', value: 400, rare: true, examine: "A cloak of alpha wolf fur. Its old owner won't be needing it.",
    equip: { slot: 'cape', req: { defence: 5 }, att: { stab: 2, slash: 2, crush: 2, ranged: 2 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 2 }, str: 2, look: {} },
  },
  woodenShield: {
    name: 'Wooden shield', value: 20, examine: 'A solid wooden shield.',
    equip: { slot: 'shield', req: { defence: 1 }, def: { stab: 4, slash: 5, crush: 3, ranged: 4 }, look: { shield: 'wood' } },
  },
  // Magic robes (v0.69.0): five tiers of cloth from monsters, spun at a spinning
  // wheel and sewn with a needle and thread (Crafting). data/crafting.js has the recipes.
  silkCocoon: { name: 'Silk cocoon', value: 3, examine: 'A soft cocoon from a silkmoth. Spin it into silk cloth at a spinning wheel.' },
  silkCloth: { name: 'Silk cloth', value: 8, examine: 'Woven silk cloth. Sew it into robes with a needle and thread.' },
  silkTop: {
    name: 'Silk robe top', value: 60, examine: 'Mage robes of silk. +5 Magic attack. Needs Magic 1.',
    equip: { slot: 'body', req: { magic: 1 }, att: { magic: 5 }, def: { stab: 2, slash: 2, crush: 2, ranged: 3, magic: 5 }, set: 'silk', look: { tunic: '#e8e0cc', pants: '#e8e0cc' } },
  },
  silkBottom: {
    name: 'Silk robe bottom', value: 48, examine: 'Mage robes of silk. +4 Magic attack. Needs Magic 1.',
    equip: { slot: 'legs', req: { magic: 1 }, att: { magic: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 4 }, set: 'silk', look: { tunic: '#e8e0cc', pants: '#e8e0cc' } },
  },
  silkHood: {
    name: 'Silk hood', value: 24, examine: 'Mage robes of silk. +2 Magic attack. Needs Magic 1.',
    equip: { slot: 'head', req: { magic: 1 }, att: { magic: 2 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 2 }, set: 'silk', look: { tunic: '#e8e0cc', pants: '#e8e0cc' } },
  },
  silkGloves: {
    name: 'Silk gloves', value: 12, examine: 'Mage robes of silk. +1 Magic attack. Needs Magic 1.',
    equip: { slot: 'hands', req: { magic: 1 }, att: { magic: 1 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, set: 'silk', look: { tunic: '#e8e0cc', pants: '#e8e0cc' } },
  },
  silkBoots: {
    name: 'Silk boots', value: 12, examine: 'Mage robes of silk. +1 Magic attack. Needs Magic 1.',
    equip: { slot: 'feet', req: { magic: 1 }, att: { magic: 1 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, set: 'silk', look: { tunic: '#e8e0cc', pants: '#e8e0cc' } },
  },
  windStrands: { name: 'Wind strands', value: 15, examine: 'Wisps of air, caught and knotted. Spin them into windweave cloth at a spinning wheel (Crafting 18).' },
  windweaveCloth: { name: 'Windweave cloth', value: 35, examine: 'Woven windweave cloth. Sew it into robes with a needle and thread.' },
  windweaveTop: {
    name: 'Windweave robe top', value: 96, examine: 'Mage robes of windweave. +8 Magic attack. Needs Magic 15.',
    equip: { slot: 'body', req: { magic: 15 }, att: { magic: 8 }, def: { stab: 3, slash: 3, crush: 3, ranged: 4, magic: 8 }, set: 'windweave', look: { tunic: '#9ccbe8', pants: '#9ccbe8' } },
  },
  windweaveBottom: {
    name: 'Windweave robe bottom', value: 72, examine: 'Mage robes of windweave. +6 Magic attack. Needs Magic 15.',
    equip: { slot: 'legs', req: { magic: 15 }, att: { magic: 6 }, def: { stab: 2, slash: 2, crush: 2, ranged: 3, magic: 6 }, set: 'windweave', look: { tunic: '#9ccbe8', pants: '#9ccbe8' } },
  },
  windweaveHood: {
    name: 'Windweave hood', value: 36, examine: 'Mage robes of windweave. +3 Magic attack. Needs Magic 15.',
    equip: { slot: 'head', req: { magic: 15 }, att: { magic: 3 }, def: { stab: 1, slash: 1, crush: 1, ranged: 2, magic: 3 }, set: 'windweave', look: { tunic: '#9ccbe8', pants: '#9ccbe8' } },
  },
  windweaveGloves: {
    name: 'Windweave gloves', value: 24, examine: 'Mage robes of windweave. +2 Magic attack. Needs Magic 15.',
    equip: { slot: 'hands', req: { magic: 15 }, att: { magic: 2 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 2 }, set: 'windweave', look: { tunic: '#9ccbe8', pants: '#9ccbe8' } },
  },
  windweaveBoots: {
    name: 'Windweave boots', value: 12, examine: 'Mage robes of windweave. +1 Magic attack. Needs Magic 15.',
    equip: { slot: 'feet', req: { magic: 15 }, att: { magic: 1 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, set: 'windweave', look: { tunic: '#9ccbe8', pants: '#9ccbe8' } },
  },
  glimmerStrands: { name: 'Glimmer strands', value: 30, examine: 'Threads of light shed by a glimmerwisp. Spin them into glimmerweave cloth at a spinning wheel (Crafting 33).' },
  glimmerweaveCloth: { name: 'Glimmerweave cloth', value: 70, examine: 'Woven glimmerweave cloth. Sew it into robes with a needle and thread.' },
  glimmerweaveTop: {
    name: 'Glimmerweave robe top', value: 132, examine: 'Mage robes of glimmerweave. +11 Magic attack. Needs Magic 30.',
    equip: { slot: 'body', req: { magic: 30 }, att: { magic: 11 }, def: { stab: 4, slash: 4, crush: 4, ranged: 6, magic: 11 }, set: 'glimmerweave', look: { tunic: '#e6c860', pants: '#e6c860' } },
  },
  glimmerweaveBottom: {
    name: 'Glimmerweave robe bottom', value: 96, examine: 'Mage robes of glimmerweave. +8 Magic attack. Needs Magic 30.',
    equip: { slot: 'legs', req: { magic: 30 }, att: { magic: 8 }, def: { stab: 3, slash: 3, crush: 3, ranged: 4, magic: 8 }, set: 'glimmerweave', look: { tunic: '#e6c860', pants: '#e6c860' } },
  },
  glimmerweaveHood: {
    name: 'Glimmerweave hood', value: 48, examine: 'Mage robes of glimmerweave. +4 Magic attack. Needs Magic 30.',
    equip: { slot: 'head', req: { magic: 30 }, att: { magic: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 4 }, set: 'glimmerweave', look: { tunic: '#e6c860', pants: '#e6c860' } },
  },
  glimmerweaveGloves: {
    name: 'Glimmerweave gloves', value: 36, examine: 'Mage robes of glimmerweave. +3 Magic attack. Needs Magic 30.',
    equip: { slot: 'hands', req: { magic: 30 }, att: { magic: 3 }, def: { stab: 1, slash: 1, crush: 1, ranged: 2, magic: 3 }, set: 'glimmerweave', look: { tunic: '#e6c860', pants: '#e6c860' } },
  },
  glimmerweaveBoots: {
    name: 'Glimmerweave boots', value: 24, examine: 'Mage robes of glimmerweave. +2 Magic attack. Needs Magic 30.',
    equip: { slot: 'feet', req: { magic: 30 }, att: { magic: 2 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 2 }, set: 'glimmerweave', look: { tunic: '#e6c860', pants: '#e6c860' } },
  },
  faeSilk: { name: 'Fae silk', value: 50, examine: 'Silk from the fae glades, cool and green. Spin it into faeweave cloth at a spinning wheel (Crafting 50).' },
  faeweaveCloth: { name: 'Faeweave cloth', value: 120, examine: 'Woven faeweave cloth. Sew it into robes with a needle and thread.' },
  faeweaveTop: {
    name: 'Faeweave robe top', value: 180, examine: 'Mage robes of faeweave. +15 Magic attack. Needs Magic 45.',
    equip: { slot: 'body', req: { magic: 45 }, att: { magic: 15 }, def: { stab: 5, slash: 5, crush: 5, ranged: 8, magic: 15 }, set: 'faeweave', look: { tunic: '#5aa86a', pants: '#5aa86a' } },
  },
  faeweaveBottom: {
    name: 'Faeweave robe bottom', value: 144, examine: 'Mage robes of faeweave. +12 Magic attack. Needs Magic 45.',
    equip: { slot: 'legs', req: { magic: 45 }, att: { magic: 12 }, def: { stab: 4, slash: 4, crush: 4, ranged: 6, magic: 12 }, set: 'faeweave', look: { tunic: '#5aa86a', pants: '#5aa86a' } },
  },
  faeweaveHood: {
    name: 'Faeweave hood', value: 72, examine: 'Mage robes of faeweave. +6 Magic attack. Needs Magic 45.',
    equip: { slot: 'head', req: { magic: 45 }, att: { magic: 6 }, def: { stab: 2, slash: 2, crush: 2, ranged: 3, magic: 6 }, set: 'faeweave', look: { tunic: '#5aa86a', pants: '#5aa86a' } },
  },
  faeweaveGloves: {
    name: 'Faeweave gloves', value: 36, examine: 'Mage robes of faeweave. +3 Magic attack. Needs Magic 45.',
    equip: { slot: 'hands', req: { magic: 45 }, att: { magic: 3 }, def: { stab: 1, slash: 1, crush: 1, ranged: 2, magic: 3 }, set: 'faeweave', look: { tunic: '#5aa86a', pants: '#5aa86a' } },
  },
  faeweaveBoots: {
    name: 'Faeweave boots', value: 36, examine: 'Mage robes of faeweave. +3 Magic attack. Needs Magic 45.',
    equip: { slot: 'feet', req: { magic: 45 }, att: { magic: 3 }, def: { stab: 1, slash: 1, crush: 1, ranged: 2, magic: 3 }, set: 'faeweave', look: { tunic: '#5aa86a', pants: '#5aa86a' } },
  },
  shadeSilk: { name: 'Shade silk', value: 80, examine: 'Silk spun from shadow. It is cold and weighs nothing. Spin it into shadeweave cloth at a spinning wheel (Crafting 70).' },
  shadeweaveCloth: { name: 'Shadeweave cloth', value: 200, examine: 'Woven shadeweave cloth. Sew it into robes with a needle and thread.' },
  shadeweaveTop: {
    name: 'Shadeweave robe top', value: 240, examine: 'Mage robes of shadeweave. +20 Magic attack. Needs Magic 60. Wear the whole set for 10% more magic damage.',
    equip: { slot: 'body', req: { magic: 60 }, att: { magic: 20 }, def: { stab: 7, slash: 7, crush: 7, ranged: 10, magic: 20 }, set: 'shadeweave', look: { tunic: '#3a2a5a', pants: '#3a2a5a' } },
  },
  shadeweaveBottom: {
    name: 'Shadeweave robe bottom', value: 192, examine: 'Mage robes of shadeweave. +16 Magic attack. Needs Magic 60. Wear the whole set for 10% more magic damage.',
    equip: { slot: 'legs', req: { magic: 60 }, att: { magic: 16 }, def: { stab: 6, slash: 6, crush: 6, ranged: 8, magic: 16 }, set: 'shadeweave', look: { tunic: '#3a2a5a', pants: '#3a2a5a' } },
  },
  shadeweaveHood: {
    name: 'Shadeweave hood', value: 96, examine: 'Mage robes of shadeweave. +8 Magic attack. Needs Magic 60. Wear the whole set for 10% more magic damage.',
    equip: { slot: 'head', req: { magic: 60 }, att: { magic: 8 }, def: { stab: 3, slash: 3, crush: 3, ranged: 4, magic: 8 }, set: 'shadeweave', look: { tunic: '#3a2a5a', pants: '#3a2a5a' } },
  },
  shadeweaveGloves: {
    name: 'Shadeweave gloves', value: 48, examine: 'Mage robes of shadeweave. +4 Magic attack. Needs Magic 60. Wear the whole set for 10% more magic damage.',
    equip: { slot: 'hands', req: { magic: 60 }, att: { magic: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 4 }, set: 'shadeweave', look: { tunic: '#3a2a5a', pants: '#3a2a5a' } },
  },
  shadeweaveBoots: {
    name: 'Shadeweave boots', value: 48, examine: 'Mage robes of shadeweave. +4 Magic attack. Needs Magic 60. Wear the whole set for 10% more magic damage.',
    equip: { slot: 'feet', req: { magic: 60 }, att: { magic: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 4 }, set: 'shadeweave', look: { tunic: '#3a2a5a', pants: '#3a2a5a' } },
  },
  // Quest rewards (v0.70.0)
  hildasCloak: {
    name: "Hilda's cowhide cloak", value: 0, examine: "Hilda's thanks for calming Old Bessie: a warm cloak of tanned cowhide, patched and sturdy.",
    equip: { slot: 'cape', req: {}, att: { ranged: 1 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 1 }, look: {} },
  },
  faeCirclet: {
    name: 'Fae circlet', value: 0, examine: "A circlet of silver leaves, given by the Fae Queen herself. +7 Magic attack. Needs Magic 45.",
    equip: { slot: 'head', req: { magic: 45 }, att: { magic: 7 }, def: { stab: 2, slash: 2, crush: 2, ranged: 3, magic: 7 }, look: {} },
  },
  leatherBody: {
    name: 'Leather body', value: 21, examine: 'Better than nothing. Good for archers.',
    equip: { slot: 'body', req: { defence: 1 }, def: { stab: 2, slash: 4, crush: 3, ranged: 3, magic: 1 }, att: { ranged: 2 }, look: { tunic: '#8a5a32' } },
  },
  leatherCowl: {
    name: 'Leather cowl', value: 24, examine: 'A leather hood. Popular with archers.',
    equip: { slot: 'head', req: { defence: 1 }, att: { ranged: 1 }, def: { stab: 1, slash: 2, crush: 2, ranged: 2, magic: 1 }, look: { hat: 'hood', hatColor: '#7a4a26' } },
  },
  leatherVambraces: {
    name: 'Leather vambraces', value: 18, examine: 'Leather arm guards. They steady your aim.',
    equip: { slot: 'hands', req: { ranged: 1 }, att: { ranged: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 1 } },
  },
  leatherChaps: {
    name: 'Leather chaps', value: 20, examine: 'Tough leather leggings.',
    equip: { slot: 'legs', req: { defence: 1 }, att: { ranged: 4 }, def: { stab: 2, slash: 2, crush: 2, ranged: 4, magic: 1 }, look: { pants: '#7a4a26' } },
  },
  hardLeatherBody: {
    name: 'Hard leather body', value: 170, examine: 'Boiled and hardened leather. Needs Defence 10.',
    equip: { slot: 'body', req: { defence: 10 }, att: { ranged: 8, magic: -6 }, def: { stab: 12, slash: 15, crush: 18, ranged: 20, magic: 6 }, look: { tunic: '#5e3b1f' } },
  },
  hardLeatherGloves: {
    name: 'Hard leather gloves', value: 40, examine: 'Stiff leather gloves. A sure grip on the bowstring.',
    equip: { slot: 'hands', req: {}, att: { ranged: 2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 1 } },
  },
  hardLeatherBoots: {
    name: 'Hard leather boots', value: 40, examine: 'Hardened leather boots with thick soles.',
    equip: { slot: 'feet', req: {}, att: { ranged: 1 }, def: { stab: 2, slash: 2, crush: 2, ranged: 1 } },
  },
  hardLeatherCowl: {
    name: 'Hard leather cowl', value: 60, examine: 'A hood of hardened leather. Needs Defence 5.',
    equip: { slot: 'head', req: { defence: 5 }, att: { ranged: 2, magic: -1 }, def: { stab: 3, slash: 4, crush: 4, ranged: 4, magic: 2 }, look: { hat: 'hood', hatColor: '#5e3b1f' } },
  },
  hardLeatherChaps: {
    name: 'Hard leather chaps', value: 90, examine: 'Hardened leather leggings. Needs Defence 5.',
    equip: { slot: 'legs', req: { defence: 5 }, att: { ranged: 6, magic: -2 }, def: { stab: 4, slash: 4, crush: 4, ranged: 6, magic: 2 }, look: { pants: '#5e3b1f' } },
  },
  leatherGloves: {
    name: 'Leather gloves', value: 6, examine: 'Keeps your hands warm and your grip firm.',
    equip: { slot: 'hands', req: {}, def: { stab: 1, slash: 1, crush: 1 }, att: { ranged: 1 } },
  },
  leatherBoots: {
    name: 'Leather boots', value: 6, examine: 'Comfortable leather boots.',
    equip: { slot: 'feet', req: {}, def: { stab: 1, slash: 1, crush: 1 } },
  },
  bronzeMedHelm: {
    name: 'Bronze med helm', value: 24, examine: 'A medium-sized bronze helmet.',
    equip: { slot: 'head', req: { defence: 1 }, att: { magic: -1 }, def: { stab: 3, slash: 4, crush: 2, magic: -1, ranged: 3 }, look: { hat: 'helmet', hatColor: '#b07a3a' } },
  },
  bronzeFullHelm: {
    name: 'Bronze full helm', value: 44, examine: 'A full-face bronze helmet.',
    equip: { slot: 'head', req: { defence: 1 }, att: { magic: -3, ranged: -1 }, def: { stab: 4, slash: 5, crush: 3, ranged: 4, magic: -1 }, look: { hat: 'helmet', hatColor: '#b07a3a' } },
  },
  bronzePlatebody: {
    name: 'Bronze platebody', value: 160, examine: 'Solid bronze plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 1 }, att: { magic: -15, ranged: -7 }, def: { stab: 15, slash: 14, crush: 9, ranged: 14, magic: -6 }, look: { tunic: '#b07a3a' } },
  },
  bronzePlatelegs: {
    name: 'Bronze platelegs', value: 80, examine: 'Leg armour of bronze plates.',
    equip: { slot: 'legs', req: { defence: 1 }, att: { magic: -10, ranged: -4 }, def: { stab: 8, slash: 7, crush: 6, ranged: 7, magic: -4 }, look: { pants: '#b07a3a' } },
  },
  bronzeKiteshield: {
    name: 'Bronze kiteshield', value: 68, examine: 'A large bronze shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 1 }, att: { magic: -8, ranged: -2 }, def: { stab: 6, slash: 8, crush: 7, ranged: 7, magic: -1 }, look: { shield: 'bronze' } },
  },
  bronzeScimitar: {
    name: 'Bronze scimitar', value: 32, examine: 'A curved bronze sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'slash', speed: 4, att: { stab: 1, slash: 7, crush: -2 }, def: { slash: 1 }, str: 6, look: { weapon: 'bronze', blade: 7 } },
  },
  bronzeLongsword: {
    name: 'Bronze longsword', value: 40, examine: 'A long bronze blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'slash', speed: 5, att: { stab: 4, slash: 8, crush: -2 }, def: { stab: 1, slash: 3 }, str: 8, look: { weapon: 'bronze', blade: 9 } },
  },
  bronzeMace: {
    name: 'Bronze mace', value: 18, examine: 'A flanged bronze mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'crush', speed: 4, att: { stab: 2, slash: -2, crush: 6 }, def: { crush: 1 }, str: 5, look: { weapon: 'bronze', blade: 5 } },
  },
  bronzeBattleaxe: {
    name: 'Bronze battleaxe', value: 52, examine: 'A heavy double-headed bronze axe.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'slash', speed: 6, att: { stab: -2, slash: 8, crush: 6 }, def: { slash: 1 }, str: 10, look: { weapon: 'bronze', blade: 6 } },
  },
  ironFullHelm: {
    name: 'Iron full helm', value: 154, examine: 'A full-face iron helmet.',
    equip: { slot: 'head', req: { defence: 5 }, att: { magic: -3, ranged: -1 }, def: { stab: 6, slash: 7, crush: 5, ranged: 6, magic: -1 }, look: { hat: 'helmet', hatColor: '#8a9098' } },
  },
  ironPlatebody: {
    name: 'Iron platebody', value: 560, examine: 'Solid iron plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 5 }, att: { magic: -15, ranged: -7 }, def: { stab: 21, slash: 20, crush: 12, ranged: 20, magic: -6 }, look: { tunic: '#8a9098' } },
  },
  ironPlatelegs: {
    name: 'Iron platelegs', value: 280, examine: 'Leg armour of iron plates.',
    equip: { slot: 'legs', req: { defence: 5 }, att: { magic: -10, ranged: -4 }, def: { stab: 11, slash: 10, crush: 9, ranged: 10, magic: -4 }, look: { pants: '#8a9098' } },
  },
  ironKiteshield: {
    name: 'Iron kiteshield', value: 238, examine: 'A large iron shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 5 }, att: { magic: -8, ranged: -2 }, def: { stab: 9, slash: 11, crush: 10, ranged: 10, magic: -1 }, look: { shield: 'iron' } },
  },
  ironScimitar: {
    name: 'Iron scimitar', value: 112, examine: 'A curved iron sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'slash', speed: 4, att: { stab: 2, slash: 10, crush: -2 }, def: { slash: 1 }, str: 9, look: { weapon: 'iron', blade: 7 } },
  },
  ironLongsword: {
    name: 'Iron longsword', value: 140, examine: 'A long iron blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'slash', speed: 5, att: { stab: 6, slash: 11, crush: -2 }, def: { stab: 1, slash: 3 }, str: 11, look: { weapon: 'iron', blade: 9 } },
  },
  ironMace: {
    name: 'Iron mace', value: 63, examine: 'A flanged iron mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'crush', speed: 4, att: { stab: 3, slash: -2, crush: 9 }, def: { crush: 1 }, str: 7, look: { weapon: 'iron', blade: 5 } },
  },
  ironBattleaxe: {
    name: 'Iron battleaxe', value: 182, examine: 'A heavy double-headed iron axe.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'slash', speed: 6, att: { stab: -2, slash: 11, crush: 8 }, def: { slash: 1 }, str: 14, look: { weapon: 'iron', blade: 6 } },
  },
  steelDagger: {
    name: 'Steel dagger', value: 125, examine: 'A sturdy steel dagger.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'stab', speed: 4, att: { stab: 9, slash: 4, crush: -4, magic: 1 }, def: { magic: 1 }, str: 7, look: { weapon: 'steel', blade: 4 } },
  },
  steelAxe: {
    name: 'Steel axe', value: 200, tool: { woodcutting: 10 }, examine: 'A steel axe. Chops faster still. Needs Woodcutting 10.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'slash', speed: 5, att: { stab: -2, slash: 9, crush: 4 }, str: 7, look: { weapon: 'steel', blade: 5 } },
  },
  steelPickaxe: {
    name: 'Steel pickaxe', value: 200, tool: { mining: 10 }, examine: 'A steel pickaxe. Mines faster still. Needs Mining 10.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'stab', speed: 5, att: { stab: 9, slash: -2, crush: 4 }, str: 7, look: { weapon: 'steel', blade: 5 } },
  },
  steelMace: {
    name: 'Steel mace', value: 225, examine: 'A flanged steel mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'crush', speed: 4, att: { stab: 4, slash: -2, crush: 13 }, def: { crush: 1 }, str: 10, look: { weapon: 'steel', blade: 5 } },
  },
  steelMedHelm: {
    name: 'Steel med helm', value: 300, examine: 'A medium-sized steel helmet.',
    equip: { slot: 'head', req: { defence: 10 }, att: { magic: -1 }, def: { stab: 6, slash: 7, crush: 4, magic: -1, ranged: 6 }, look: { hat: 'helmet', hatColor: '#aab2ba' } },
  },
  steelSword: {
    name: 'Steel sword', value: 325, examine: 'A well-made steel sword.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'slash', speed: 4, att: { stab: 9, slash: 12, crush: -2 }, def: { slash: 3, stab: 1 }, str: 10, look: { weapon: 'steel', blade: 7 } },
  },
  steelScimitar: {
    name: 'Steel scimitar', value: 400, examine: 'A curved steel sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'slash', speed: 4, att: { stab: 3, slash: 15, crush: -2 }, def: { slash: 1 }, str: 13, look: { weapon: 'steel', blade: 7 } },
  },
  steelLongsword: {
    name: 'Steel longsword', value: 500, examine: 'A long steel blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'slash', speed: 5, att: { stab: 9, slash: 16, crush: -2 }, def: { stab: 1, slash: 4 }, str: 16, look: { weapon: 'steel', blade: 9 } },
  },
  steelFullHelm: {
    name: 'Steel full helm', value: 550, examine: 'A full-face steel helmet.',
    equip: { slot: 'head', req: { defence: 10 }, att: { magic: -3, ranged: -1 }, def: { stab: 9, slash: 10, crush: 7, ranged: 9, magic: -1 }, look: { hat: 'helmet', hatColor: '#aab2ba' } },
  },
  steelSqShield: {
    name: 'Steel sq shield', value: 600, examine: 'A square steel shield.',
    equip: { slot: 'shield', req: { defence: 10 }, att: { magic: -1 }, def: { stab: 12, slash: 13, crush: 10, ranged: 12, magic: -1 }, look: { shield: 'steel' } },
  },
  steelBattleaxe: {
    name: 'Steel battleaxe', value: 650, examine: 'A heavy double-headed steel axe.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'slash', speed: 6, att: { stab: -2, slash: 16, crush: 12 }, def: { slash: 1 }, str: 20, look: { weapon: 'steel', blade: 6 } },
  },
  steelChainbody: {
    name: 'Steel chainbody', value: 750, examine: 'A shirt of steel rings.',
    equip: { slot: 'body', req: { defence: 10 }, att: { magic: -4 }, def: { stab: 16, slash: 23, crush: 26, ranged: 19, magic: -1 }, look: { tunic: '#9aa2aa' } },
  },
  steelKiteshield: {
    name: 'Steel kiteshield', value: 850, examine: 'A large steel shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 10 }, att: { magic: -8, ranged: -2 }, def: { stab: 13, slash: 16, crush: 15, ranged: 15, magic: -1 }, look: { shield: 'steel' } },
  },
  steelPlatelegs: {
    name: 'Steel platelegs', value: 1000, examine: 'Leg armour of steel plates.',
    equip: { slot: 'legs', req: { defence: 10 }, att: { magic: -10, ranged: -4 }, def: { stab: 16, slash: 15, crush: 13, ranged: 15, magic: -4 }, look: { pants: '#9aa2aa' } },
  },
  steelPlatebody: {
    name: 'Steel platebody', value: 2000, examine: 'Solid steel plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 10 }, att: { magic: -15, ranged: -7 }, def: { stab: 30, slash: 29, crush: 17, ranged: 29, magic: -6 }, look: { tunic: '#9aa2aa' } },
  },
  mithrilDagger: {
    name: 'Azurite dagger', value: 325, examine: 'A sturdy azurite dagger.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'stab', speed: 4, att: { stab: 12, slash: 5, crush: -4, magic: 1 }, def: { magic: 1 }, str: 9, look: { weapon: 'mithril', blade: 4 } },
  },
  mithrilAxe: {
    name: 'Azurite axe', value: 520, tool: { woodcutting: 20 }, examine: 'A light azurite axe. Chops fast. Needs Woodcutting 20.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'slash', speed: 5, att: { stab: -2, slash: 12, crush: 5 }, str: 9, look: { weapon: 'mithril', blade: 5 } },
  },
  mithrilPickaxe: {
    name: 'Azurite pickaxe', value: 520, tool: { mining: 20 }, examine: 'A light azurite pickaxe. Mines fast. Needs Mining 20.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'stab', speed: 5, att: { stab: 12, slash: -2, crush: 5 }, str: 9, look: { weapon: 'mithril', blade: 5 } },
  },
  mithrilMace: {
    name: 'Azurite mace', value: 585, examine: 'A flanged azurite mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'crush', speed: 4, att: { stab: 5, slash: -2, crush: 18 }, def: { crush: 1 }, str: 14, look: { weapon: 'mithril', blade: 5 } },
  },
  mithrilMedHelm: {
    name: 'Azurite med helm', value: 780, examine: 'A medium-sized azurite helmet.',
    equip: { slot: 'head', req: { defence: 20 }, att: { magic: -1 }, def: { stab: 8, slash: 9, crush: 5, magic: -1, ranged: 8 }, look: { hat: 'helmet', hatColor: '#4a5a9a' } },
  },
  mithrilSword: {
    name: 'Azurite sword', value: 845, examine: 'A well-made azurite sword.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'slash', speed: 4, att: { stab: 12, slash: 16, crush: -2 }, def: { slash: 4, stab: 1 }, str: 14, look: { weapon: 'mithril', blade: 7 } },
  },
  mithrilScimitar: {
    name: 'Azurite scimitar', value: 1040, examine: 'A curved azurite sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'slash', speed: 4, att: { stab: 4, slash: 20, crush: -2 }, def: { slash: 1 }, str: 18, look: { weapon: 'mithril', blade: 7 } },
  },
  mithrilLongsword: {
    name: 'Azurite longsword', value: 1300, examine: 'A long azurite blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'slash', speed: 5, att: { stab: 12, slash: 22, crush: -2 }, def: { stab: 1, slash: 5 }, str: 22, look: { weapon: 'mithril', blade: 9 } },
  },
  mithrilFullHelm: {
    name: 'Azurite full helm', value: 1430, examine: 'A full-face azurite helmet.',
    equip: { slot: 'head', req: { defence: 20 }, att: { magic: -3, ranged: -1 }, def: { stab: 12, slash: 14, crush: 9, ranged: 12, magic: -1 }, look: { hat: 'helmet', hatColor: '#4a5a9a' } },
  },
  mithrilSqShield: {
    name: 'Azurite sq shield', value: 1560, examine: 'A square azurite shield.',
    equip: { slot: 'shield', req: { defence: 20 }, att: { magic: -1 }, def: { stab: 16, slash: 18, crush: 14, ranged: 16, magic: -1 }, look: { shield: 'mithril' } },
  },
  mithrilBattleaxe: {
    name: 'Azurite battleaxe', value: 1690, examine: 'A heavy double-headed azurite axe.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'slash', speed: 6, att: { stab: -2, slash: 22, crush: 16 }, def: { slash: 1 }, str: 27, look: { weapon: 'mithril', blade: 6 } },
  },
  mithrilChainbody: {
    name: 'Azurite chainbody', value: 1950, examine: 'A shirt of azurite rings.',
    equip: { slot: 'body', req: { defence: 20 }, att: { magic: -4 }, def: { stab: 22, slash: 31, crush: 35, ranged: 26, magic: -1 }, look: { tunic: '#4a5a9a' } },
  },
  mithrilKiteshield: {
    name: 'Azurite kiteshield', value: 2210, examine: 'A large azurite shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 20 }, att: { magic: -8, ranged: -2 }, def: { stab: 18, slash: 22, crush: 20, ranged: 20, magic: -1 }, look: { shield: 'mithril' } },
  },
  mithrilPlatelegs: {
    name: 'Azurite platelegs', value: 2600, examine: 'Leg armour of azurite plates.',
    equip: { slot: 'legs', req: { defence: 20 }, att: { magic: -10, ranged: -4 }, def: { stab: 22, slash: 20, crush: 18, ranged: 20, magic: -4 }, look: { pants: '#4a5a9a' } },
  },
  mithrilPlatebody: {
    name: 'Azurite platebody', value: 5200, examine: 'Solid azurite plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 20 }, att: { magic: -15, ranged: -7 }, def: { stab: 41, slash: 39, crush: 23, ranged: 39, magic: -6 }, look: { tunic: '#4a5a9a' } },
  },
  bronzeBoots: {
    name: 'Bronze boots', value: 17, examine: 'Sturdy bronze boots.',
    equip: { slot: 'feet', req: { defence: 1 }, att: { magic: -2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 1, magic: -1 } },
  },
  bronzeGauntlets: {
    name: 'Bronze gauntlets', value: 14, examine: 'Armoured bronze gloves.',
    equip: { slot: 'hands', req: { defence: 1 }, att: { stab: 1, slash: 1, crush: 1, magic: -2 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1 } },
  },
  bronzeSpear: {
    name: 'Bronze spear', value: 23, examine: 'A long bronze-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'stab', speed: 5, att: { stab: 6, slash: 6, crush: 6 }, def: { stab: 1, slash: 1, crush: 1 }, str: 6, look: { weapon: 'bronze', blade: 8 } },
  },
  bronzeWarhammer: {
    name: 'Bronze warhammer', value: 57, examine: 'A heavy bronze warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 1 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 8 }, str: 10, look: { weapon: 'bronze', blade: 5 } },
  },
  bronze2hSword: {
    name: 'Bronze 2h sword', value: 69, examine: 'A huge bronze sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 1 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 10, crush: 8 }, str: 12, look: { weapon: 'bronze', blade: 10 } },
  },
  bronzeDart: {
    name: 'Bronze dart', stackable: true, value: 1, examine: 'A small bronze dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 4 }, rangedStr: 4, look: {} },
  },
  bronzeThrowingKnife: {
    name: 'Bronze throwing knife', stackable: true, value: 2, examine: 'A balanced bronze knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 5 }, rangedStr: 5, look: {} },
  },
  bronzeJavelin: {
    name: 'Bronze javelin', stackable: true, value: 3, examine: 'A bronze-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 1 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 6 }, rangedStr: 9, look: {} },
  },
  bronzeDartTip: { name: 'Bronze dart tip', stackable: true, value: 1, examine: 'Fletch it with a feather to make a dart.' },
  bronzeJavelinHeads: { name: 'Bronze javelin heads', stackable: true, value: 1, examine: 'Fletch them onto arrow shafts to make javelins.' },
  ironBoots: {
    name: 'Iron boots', value: 60, examine: 'Sturdy iron boots.',
    equip: { slot: 'feet', req: { defence: 5 }, att: { magic: -2 }, def: { stab: 3, slash: 3, crush: 3, ranged: 2, magic: -1 } },
  },
  ironGauntlets: {
    name: 'Iron gauntlets', value: 50, examine: 'Armoured iron gloves.',
    equip: { slot: 'hands', req: { defence: 5 }, att: { stab: 1, slash: 1, crush: 1, magic: -2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2 } },
  },
  ironSpear: {
    name: 'Iron spear', value: 80, examine: 'A long iron-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'stab', speed: 5, att: { stab: 9, slash: 9, crush: 9 }, def: { stab: 1, slash: 1, crush: 1 }, str: 9, look: { weapon: 'iron', blade: 8 } },
  },
  ironWarhammer: {
    name: 'Iron warhammer', value: 200, examine: 'A heavy iron warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 5 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 13 }, str: 16, look: { weapon: 'iron', blade: 5 } },
  },
  iron2hSword: {
    name: 'Iron 2h sword', value: 240, examine: 'A huge iron sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 5 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 16, crush: 12 }, str: 18, look: { weapon: 'iron', blade: 10 } },
  },
  ironDart: {
    name: 'Iron dart', stackable: true, value: 4, examine: 'A small iron dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 5 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 6 }, rangedStr: 6, look: {} },
  },
  ironThrowingKnife: {
    name: 'Iron throwing knife', stackable: true, value: 6, examine: 'A balanced iron knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 5 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 8 }, rangedStr: 8, look: {} },
  },
  ironJavelin: {
    name: 'Iron javelin', stackable: true, value: 9, examine: 'A iron-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 5 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 10 }, rangedStr: 14, look: {} },
  },
  ironDartTip: { name: 'Iron dart tip', stackable: true, value: 2, examine: 'Fletch it with a feather to make a dart.' },
  ironJavelinHeads: { name: 'Iron javelin heads', stackable: true, value: 4, examine: 'Fletch them onto arrow shafts to make javelins.' },
  steelBoots: {
    name: 'Steel boots', value: 210, examine: 'Sturdy steel boots.',
    equip: { slot: 'feet', req: { defence: 10 }, att: { magic: -2 }, def: { stab: 4, slash: 4, crush: 4, ranged: 3, magic: -1 } },
  },
  steelGauntlets: {
    name: 'Steel gauntlets', value: 175, examine: 'Armoured steel gloves.',
    equip: { slot: 'hands', req: { defence: 10 }, att: { stab: 1, slash: 1, crush: 1, magic: -2 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3 } },
  },
  steelSpear: {
    name: 'Steel spear', value: 280, examine: 'A long steel-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'stab', speed: 5, att: { stab: 13, slash: 13, crush: 13 }, def: { stab: 1, slash: 1, crush: 1 }, str: 13, look: { weapon: 'steel', blade: 8 } },
  },
  steelWarhammer: {
    name: 'Steel warhammer', value: 700, examine: 'A heavy steel warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 10 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 19 }, str: 23, look: { weapon: 'steel', blade: 5 } },
  },
  steel2hSword: {
    name: 'Steel 2h sword', value: 840, examine: 'A huge steel sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 10 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 23, crush: 17 }, str: 26, look: { weapon: 'steel', blade: 10 } },
  },
  steelDart: {
    name: 'Steel dart', stackable: true, value: 14, examine: 'A small steel dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 10 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 9 }, rangedStr: 9, look: {} },
  },
  steelThrowingKnife: {
    name: 'Steel throwing knife', stackable: true, value: 21, examine: 'A balanced steel knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 10 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 12 }, rangedStr: 12, look: {} },
  },
  steelJavelin: {
    name: 'Steel javelin', stackable: true, value: 32, examine: 'A steel-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 10 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 14 }, rangedStr: 20, look: {} },
  },
  steelDartTip: { name: 'Steel dart tip', stackable: true, value: 7, examine: 'Fletch it with a feather to make a dart.' },
  steelJavelinHeads: { name: 'Steel javelin heads', stackable: true, value: 14, examine: 'Fletch them onto arrow shafts to make javelins.' },
  mithrilBoots: {
    name: 'Azurite boots', value: 546, examine: 'Sturdy azurite boots.',
    equip: { slot: 'feet', req: { defence: 20 }, att: { magic: -2 }, def: { stab: 6, slash: 6, crush: 6, ranged: 4, magic: -1 } },
  },
  mithrilGauntlets: {
    name: 'Azurite gauntlets', value: 455, examine: 'Armoured azurite gloves.',
    equip: { slot: 'hands', req: { defence: 20 }, att: { stab: 2, slash: 2, crush: 2, magic: -2 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4 } },
  },
  mithrilSpear: {
    name: 'Azurite spear', value: 728, examine: 'A long azurite-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'stab', speed: 5, att: { stab: 18, slash: 18, crush: 18 }, def: { stab: 2, slash: 2, crush: 2 }, str: 18, look: { weapon: 'mithril', blade: 8 } },
  },
  mithrilWarhammer: {
    name: 'Azurite warhammer', value: 1820, examine: 'A heavy azurite warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 20 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 25 }, str: 31, look: { weapon: 'mithril', blade: 5 } },
  },
  mithril2hSword: {
    name: 'Azurite 2h sword', value: 2184, examine: 'A huge azurite sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 20 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 31, crush: 24 }, str: 35, look: { weapon: 'mithril', blade: 10 } },
  },
  mithrilDart: {
    name: 'Azurite dart', stackable: true, value: 36, examine: 'A small azurite dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 20 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 12 }, rangedStr: 12, look: {} },
  },
  mithrilThrowingKnife: {
    name: 'Azurite throwing knife', stackable: true, value: 55, examine: 'A balanced azurite knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 20 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 16 }, rangedStr: 16, look: {} },
  },
  mithrilJavelin: {
    name: 'Azurite javelin', stackable: true, value: 82, examine: 'An azurite-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 20 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 20 }, rangedStr: 27, look: {} },
  },
  mithrilDartTip: { name: 'Azurite dart tip', stackable: true, value: 18, examine: 'Fletch it with a feather to make a dart.' },
  mithrilJavelinHeads: { name: 'Azurite javelin heads', stackable: true, value: 36, examine: 'Fletch them onto arrow shafts to make javelins.' },
  steelStuds: { name: 'Steel studs', stackable: true, value: 12, examine: 'Tap them with a leather body or chaps in your bag to stud the leather.' },
  studdedBody: {
    name: 'Studded body', value: 850, examine: 'Leather armour reinforced with steel studs. Needs Ranged 15 and Defence 15.',
    equip: { slot: 'body', req: { ranged: 15, defence: 15 }, att: { ranged: 8, magic: -4 }, def: { stab: 18, slash: 25, crush: 22, ranged: 26, magic: 8 }, look: { tunic: '#6a4a2e' } },
  },
  studdedChaps: {
    name: 'Studded chaps', value: 750, examine: 'Leather chaps reinforced with steel studs. Needs Ranged 15 and Defence 15.',
    equip: { slot: 'legs', req: { ranged: 15, defence: 15 }, att: { ranged: 8, magic: -5 }, def: { stab: 7, slash: 7, crush: 7, ranged: 10, magic: 3 }, look: { pants: '#6a4a2e' } },
  },
  adamantArrowtips: {
    name: 'Verdite arrowtips', stackable: true, value: 25, examine: 'Fix these onto headless arrows. Needs Fletching 45.',
  },
  adamantArrow: {
    name: 'Verdite arrow', stackable: true, value: 35, examine: 'Arrows with verdite heads. They hit harder than azurite.',
    equip: { slot: 'ammo', req: {}, rangedStr: 31, ammo: 'arrow' },
  },
  adamantDagger: {
    name: 'Verdite dagger', value: 813, examine: 'A sturdy verdite dagger.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'stab', speed: 4, att: { stab: 16, slash: 7, crush: -4, magic: 1 }, def: { magic: 1 }, str: 12, look: { weapon: 'adamant', blade: 4 } },
  },
  adamantAxe: {
    name: 'Verdite axe', value: 1300, tool: { woodcutting: 30 }, examine: 'A verdite axe. Chops very fast. Needs Woodcutting 30.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'slash', speed: 5, att: { stab: -2, slash: 16, crush: 7 }, str: 12, look: { weapon: 'adamant', blade: 5 } },
  },
  adamantPickaxe: {
    name: 'Verdite pickaxe', value: 1300, tool: { mining: 30 }, examine: 'A verdite pickaxe. Mines very fast. Needs Mining 30.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'stab', speed: 5, att: { stab: 16, slash: -2, crush: 7 }, str: 12, look: { weapon: 'adamant', blade: 5 } },
  },
  adamantMace: {
    name: 'Verdite mace', value: 1463, examine: 'A flanged verdite mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'crush', speed: 4, att: { stab: 7, slash: -2, crush: 23 }, def: { crush: 1 }, str: 18, look: { weapon: 'adamant', blade: 5 } },
  },
  adamantMedHelm: {
    name: 'Verdite med helm', value: 1950, examine: 'A medium-sized verdite helmet.',
    equip: { slot: 'head', req: { defence: 30 }, att: { magic: -1 }, def: { stab: 10, slash: 12, crush: 7, magic: -1, ranged: 10 }, look: { hat: 'helmet', hatColor: '#3a6a40' } },
  },
  adamantSword: {
    name: 'Verdite sword', value: 2113, examine: 'A well-made verdite sword.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'slash', speed: 4, att: { stab: 16, slash: 21, crush: -2 }, def: { slash: 5, stab: 1 }, str: 18, look: { weapon: 'adamant', blade: 7 } },
  },
  adamantScimitar: {
    name: 'Verdite scimitar', value: 2600, examine: 'A curved verdite sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'slash', speed: 4, att: { stab: 5, slash: 26, crush: -2 }, def: { slash: 1 }, str: 23, look: { weapon: 'adamant', blade: 7 } },
  },
  adamantLongsword: {
    name: 'Verdite longsword', value: 3250, examine: 'A long verdite blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'slash', speed: 5, att: { stab: 16, slash: 29, crush: -2 }, def: { stab: 1, slash: 7 }, str: 29, look: { weapon: 'adamant', blade: 9 } },
  },
  adamantFullHelm: {
    name: 'Verdite full helm', value: 3575, examine: 'A full-face verdite helmet.',
    equip: { slot: 'head', req: { defence: 30 }, att: { magic: -3, ranged: -1 }, def: { stab: 16, slash: 18, crush: 12, ranged: 16, magic: -1 }, look: { hat: 'helmet', hatColor: '#3a6a40' } },
  },
  adamantSqShield: {
    name: 'Verdite sq shield', value: 3900, examine: 'A square verdite shield.',
    equip: { slot: 'shield', req: { defence: 30 }, att: { magic: -1 }, def: { stab: 21, slash: 23, crush: 18, ranged: 21, magic: -1 }, look: { shield: 'adamant' } },
  },
  adamantBattleaxe: {
    name: 'Verdite battleaxe', value: 4225, examine: 'A heavy double-headed verdite axe.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'slash', speed: 6, att: { stab: -2, slash: 29, crush: 21 }, def: { slash: 1 }, str: 35, look: { weapon: 'adamant', blade: 6 } },
  },
  adamantChainbody: {
    name: 'Verdite chainbody', value: 4875, examine: 'A shirt of verdite rings.',
    equip: { slot: 'body', req: { defence: 30 }, att: { magic: -4 }, def: { stab: 29, slash: 40, crush: 46, ranged: 34, magic: -1 }, look: { tunic: '#3a6a40' } },
  },
  adamantKiteshield: {
    name: 'Verdite kiteshield', value: 5525, examine: 'A large verdite shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 30 }, att: { magic: -8, ranged: -2 }, def: { stab: 23, slash: 29, crush: 26, ranged: 26, magic: -1 }, look: { shield: 'adamant' } },
  },
  adamantPlatelegs: {
    name: 'Verdite platelegs', value: 6500, examine: 'Leg armour of verdite plates.',
    equip: { slot: 'legs', req: { defence: 30 }, att: { magic: -10, ranged: -4 }, def: { stab: 29, slash: 26, crush: 23, ranged: 26, magic: -4 }, look: { pants: '#3a6a40' } },
  },
  adamantPlatebody: {
    name: 'Verdite platebody', value: 13000, examine: 'Solid verdite plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 30 }, att: { magic: -15, ranged: -7 }, def: { stab: 53, slash: 51, crush: 30, ranged: 51, magic: -6 }, look: { tunic: '#3a6a40' } },
  },
  adamantBoots: {
    name: 'Verdite boots', value: 1365, examine: 'Sturdy verdite boots.',
    equip: { slot: 'feet', req: { defence: 30 }, att: { magic: -2 }, def: { stab: 8, slash: 8, crush: 8, ranged: 5, magic: -1 } },
  },
  adamantGauntlets: {
    name: 'Verdite gauntlets', value: 1138, examine: 'Armoured verdite gloves.',
    equip: { slot: 'hands', req: { defence: 30 }, att: { stab: 3, slash: 3, crush: 3, magic: -2 }, def: { stab: 5, slash: 5, crush: 5, ranged: 5 } },
  },
  adamantSpear: {
    name: 'Verdite spear', value: 1820, examine: 'A long verdite-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'stab', speed: 5, att: { stab: 23, slash: 23, crush: 23 }, def: { stab: 3, slash: 3, crush: 3 }, str: 23, look: { weapon: 'adamant', blade: 8 } },
  },
  adamantWarhammer: {
    name: 'Verdite warhammer', value: 4550, examine: 'A heavy verdite warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 30 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 33 }, str: 40, look: { weapon: 'adamant', blade: 5 } },
  },
  adamant2hSword: {
    name: 'Verdite 2h sword', value: 5460, examine: 'A huge verdite sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 30 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 40, crush: 31 }, str: 46, look: { weapon: 'adamant', blade: 10 } },
  },
  adamantDart: {
    name: 'Verdite dart', stackable: true, value: 90, examine: 'A small verdite dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 30 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 16 }, rangedStr: 16, look: {  } },
  },
  adamantThrowingKnife: {
    name: 'Verdite throwing knife', stackable: true, value: 138, examine: 'A balanced verdite knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 30 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 21 }, rangedStr: 21, look: {  } },
  },
  adamantJavelin: {
    name: 'Verdite javelin', stackable: true, value: 205, examine: 'A verdite-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 30 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 26 }, rangedStr: 35, look: {  } },
  },
  adamantDartTip: {
    name: 'Verdite dart tip', stackable: true, value: 45, examine: 'Fletch it with a feather to make a dart.',
  },
  adamantJavelinHeads: {
    name: 'Verdite javelin heads', stackable: true, value: 90, examine: 'Fletch them onto arrow shafts to make javelins.',
  },
  runeArrowtips: {
    name: 'Glyphite arrowtips', stackable: true, value: 75, examine: 'Fix these onto headless arrows. Needs Fletching 45.',
  },
  runeArrow: {
    name: 'Glyphite arrow', stackable: true, value: 105, examine: 'Arrows with glyphite heads. They hit harder than verdite.',
    equip: { slot: 'ammo', req: {}, rangedStr: 49, ammo: 'arrow' },
  },
  runeDagger: {
    name: 'Glyphite dagger', value: 2438, examine: 'A sturdy glyphite dagger.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'stab', speed: 4, att: { stab: 20, slash: 8, crush: -4, magic: 2 }, def: { magic: 2 }, str: 15, look: { weapon: 'rune', blade: 4 } },
  },
  eternalAxe: {
    name: 'Eternal axe', value: 0, tool: { woodcutting: 50 }, examine: 'An axe with a head of everburning ember. Chops faster than glyphite, and each log has a 30% chance to come out already carved into its shortbow (with the Fletching XP). Needs Woodcutting 50.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 5, att: { stab: -2, slash: 22, crush: 10 }, str: 17, look: { weapon: 'rune', blade: 5 } },
  },
  runeAxe: {
    name: 'Glyphite axe', value: 3900, tool: { woodcutting: 40 }, examine: 'A glyphite axe. Chops very fast. Needs Woodcutting 40.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 5, att: { stab: -2, slash: 20, crush: 8 }, str: 15, look: { weapon: 'rune', blade: 5 } },
  },
  eternalPickaxe: {
    name: 'Eternal pickaxe', value: 0, tool: { mining: 50 }, examine: 'A pickaxe with a head of everburning ember. Mines faster than glyphite, and each ore has a 30% chance to come out already smelted into a bar (with the Smithing XP). Coal comes out as steel. Needs Mining 50.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'stab', speed: 5, att: { stab: 22, slash: -2, crush: 10 }, str: 17, look: { weapon: 'rune', blade: 5 } },
  },
  runePickaxe: {
    name: 'Glyphite pickaxe', value: 3900, tool: { mining: 40 }, examine: 'A glyphite pickaxe. Mines very fast. Needs Mining 40.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'stab', speed: 5, att: { stab: 20, slash: -2, crush: 8 }, str: 15, look: { weapon: 'rune', blade: 5 } },
  },
  runeMace: {
    name: 'Glyphite mace', value: 4388, examine: 'A flanged glyphite mace. Good against armour.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'crush', speed: 4, att: { stab: 8, slash: -2, crush: 30 }, def: { crush: 2 }, str: 23, look: { weapon: 'rune', blade: 5 } },
  },
  runeMedHelm: {
    name: 'Glyphite med helm', value: 5850, examine: 'A medium-sized glyphite helmet.',
    equip: { slot: 'head', req: { defence: 40 }, att: { magic: -1 }, def: { stab: 13, slash: 15, crush: 8, magic: -1, ranged: 13 }, look: { hat: 'helmet', hatColor: '#2a7a9a' } },
  },
  runeSword: {
    name: 'Glyphite sword', value: 6338, examine: 'A well-made glyphite sword.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 4, att: { stab: 20, slash: 26, crush: -2 }, def: { slash: 7, stab: 2 }, str: 23, look: { weapon: 'rune', blade: 7 } },
  },
  runeScimitar: {
    name: 'Glyphite scimitar', value: 7800, examine: 'A curved glyphite sword. Fast and slashing.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 4, att: { stab: 7, slash: 33, crush: -2 }, def: { slash: 2 }, str: 30, look: { weapon: 'rune', blade: 7 } },
  },
  runeLongsword: {
    name: 'Glyphite longsword', value: 9750, examine: 'A long glyphite blade. Slower, but hits harder.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 5, att: { stab: 20, slash: 36, crush: -2 }, def: { stab: 2, slash: 8 }, str: 36, look: { weapon: 'rune', blade: 9 } },
  },
  runeFullHelm: {
    name: 'Glyphite full helm', value: 10725, examine: 'A full-face glyphite helmet.',
    equip: { slot: 'head', req: { defence: 40 }, att: { magic: -3, ranged: -1 }, def: { stab: 20, slash: 23, crush: 15, ranged: 20, magic: -1 }, look: { hat: 'helmet', hatColor: '#2a7a9a' } },
  },
  runeSqShield: {
    name: 'Glyphite sq shield', value: 11700, examine: 'A square glyphite shield.',
    equip: { slot: 'shield', req: { defence: 40 }, att: { magic: -1 }, def: { stab: 26, slash: 30, crush: 23, ranged: 26, magic: -1 }, look: { shield: 'rune' } },
  },
  runeBattleaxe: {
    name: 'Glyphite battleaxe', value: 12675, examine: 'A heavy double-headed glyphite axe.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'slash', speed: 6, att: { stab: -2, slash: 36, crush: 26 }, def: { slash: 2 }, str: 45, look: { weapon: 'rune', blade: 6 } },
  },
  runeChainbody: {
    name: 'Glyphite chainbody', value: 14625, examine: 'A shirt of glyphite rings.',
    equip: { slot: 'body', req: { defence: 40 }, att: { magic: -4 }, def: { stab: 36, slash: 51, crush: 58, ranged: 43, magic: -1 }, look: { tunic: '#2a7a9a' } },
  },
  runeKiteshield: {
    name: 'Glyphite kiteshield', value: 16575, examine: 'A large glyphite shield, pointed at the bottom.',
    equip: { slot: 'shield', req: { defence: 40 }, att: { magic: -8, ranged: -2 }, def: { stab: 30, slash: 36, crush: 33, ranged: 33, magic: -1 }, look: { shield: 'rune' } },
  },
  runePlatelegs: {
    name: 'Glyphite platelegs', value: 19500, examine: 'Leg armour of glyphite plates.',
    equip: { slot: 'legs', req: { defence: 40 }, att: { magic: -10, ranged: -4 }, def: { stab: 36, slash: 33, crush: 30, ranged: 33, magic: -4 }, look: { pants: '#2a7a9a' } },
  },
  runePlatebody: {
    name: 'Glyphite platebody', value: 39000, examine: 'Solid glyphite plates. Heavy, but very tough.',
    equip: { slot: 'body', req: { defence: 40 }, att: { magic: -15, ranged: -7 }, def: { stab: 68, slash: 64, crush: 38, ranged: 64, magic: -6 }, look: { tunic: '#2a7a9a' } },
  },
  runeBoots: {
    name: 'Glyphite boots', value: 4095, examine: 'Sturdy glyphite boots.',
    equip: { slot: 'feet', req: { defence: 40 }, att: { magic: -2 }, def: { stab: 10, slash: 10, crush: 10, ranged: 7, magic: -1 } },
  },
  runeGauntlets: {
    name: 'Glyphite gauntlets', value: 3413, examine: 'Armoured glyphite gloves.',
    equip: { slot: 'hands', req: { defence: 40 }, att: { stab: 3, slash: 3, crush: 3, magic: -2 }, def: { stab: 7, slash: 7, crush: 7, ranged: 7 } },
  },
  runeSpear: {
    name: 'Glyphite spear', value: 5460, examine: 'A long glyphite-headed spear. Good at stabbing, slashing and smashing alike.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'stab', speed: 5, att: { stab: 30, slash: 30, crush: 30 }, def: { stab: 3, slash: 3, crush: 3 }, str: 30, look: { weapon: 'rune', blade: 8 } },
  },
  runeWarhammer: {
    name: 'Glyphite warhammer', value: 13650, examine: 'A heavy glyphite warhammer. Slow, but it hits like a falling rock.',
    equip: { slot: 'weapon', req: { attack: 40 }, type: 'crush', speed: 6, att: { stab: -4, slash: -4, crush: 41 }, str: 51, look: { weapon: 'rune', blade: 5 } },
  },
  rune2hSword: {
    name: 'Glyphite 2h sword', value: 16380, examine: 'A huge glyphite sword, wielded with both hands.',
    equip: { slot: 'weapon', req: { attack: 40 }, twoHanded: true, type: 'slash', speed: 7, att: { stab: -4, slash: 51, crush: 40 }, str: 58, look: { weapon: 'rune', blade: 10 } },
  },
  runeDart: {
    name: 'Glyphite dart', stackable: true, value: 270, examine: 'A small glyphite dart. Throw it from your weapon slot.',
    equip: { slot: 'weapon', req: { ranged: 40 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 20 }, rangedStr: 20, look: {  } },
  },
  runeThrowingKnife: {
    name: 'Glyphite throwing knife', stackable: true, value: 413, examine: 'A balanced glyphite knife, made for throwing.',
    equip: { slot: 'weapon', req: { ranged: 40 }, style: 'ranged', thrown: true, range: 4, type: 'ranged', speed: 3, att: { ranged: 26 }, rangedStr: 26, look: {  } },
  },
  runeJavelin: {
    name: 'Glyphite javelin', stackable: true, value: 615, examine: 'A glyphite-tipped javelin. Slow to throw, but it hits hard.',
    equip: { slot: 'weapon', req: { ranged: 40 }, style: 'ranged', thrown: true, range: 6, type: 'ranged', speed: 5, att: { ranged: 33 }, rangedStr: 45, look: {  } },
  },
  runeDartTip: {
    name: 'Glyphite dart tip', stackable: true, value: 135, examine: 'Fletch it with a feather to make a dart.',
  },
  runeJavelinHeads: {
    name: 'Glyphite javelin heads', stackable: true, value: 270, examine: 'Fletch them onto arrow shafts to make javelins.',
  },
  emberCore: { name: 'Ember core', value: 0, examine: 'A lump of rock from the Molten beast. It glows from within and never cools. Dorrin needs it.' },

  // ---- The Binding (main story) ---------------------------------------------------
  // read: pages shown when you tap the item (one dialogue box each).
  pellsStrongbox: { name: "Pell's strongbox", value: 0, examine: "A battered iron box with Pell's name scratched on the lid. Still locked, luckily." },
  runestoneBase: { name: 'Runestone base', value: 0, examine: 'The broad bottom of the shrine\'s runestone. Carved runes still glow along its broken edge.' },
  runestoneCrown: { name: 'Runestone crown', value: 0, examine: 'The pointed top of the runestone. The Goblin Chief wore it on a cord, like a trophy.' },
  runestoneHeart: { name: 'Runestone heart', value: 0, examine: 'The middle of the runestone, where the glow is brightest. It hums when you hold it.' },
  runestoneSetting: { name: 'Runestone setting', value: 0, examine: 'A heavy band of steel with silver inlay, made by Dorrin to hold the pieces of the runestone together.' },
  bindingStone: { name: 'Binding Stone', value: 0, examine: 'The runestone, made whole again by Aldric. Its runes glow steadily. It belongs in the shrine.' },
  holtsSword: {
    name: "Holt's sword", value: 0, rare: true, examine: 'Captain Edric Holt\'s blade. Tobin kept it sharp for forty years, waiting for someone to finish the job.',
    equip: { slot: 'weapon', req: { attack: 35 }, type: 'slash', speed: 4, att: { stab: 10, slash: 28, crush: 2 }, def: { slash: 2 }, str: 26, look: { weapon: 'steel', blade: 9 } },
  },
  runeboundCape: {
    name: "Binder's cape", value: 0, rare: true, examine: 'A deep blue cloak with a glowing rune. Worn by the one who bound Grubnak for ever.',
    equip: { slot: 'cape', req: { defence: 30 }, att: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 3 }, def: { stab: 5, slash: 5, crush: 5, ranged: 5, magic: 4 }, str: 3, look: {} },
  },
  // ---- Slayer (data/slayer.js) ---------------------------------------------------------
  // Unique drops from the slayer monsters (v0.47.0)
  bloodfangAmulet: {
    name: 'Bloodfang amulet', value: 6000, rare: true, examine: 'A bloodbat fang on a black cord. Still sharp, still thirsty.',
    equip: { slot: 'neck', req: {}, att: { stab: 5, slash: 5, crush: 5 }, str: 6 },
  },
  wraithstoneRing: {
    name: 'Wraithstone ring', value: 6000, rare: true, examine: 'A band of grey stone that glows faintly blue. A little of the wraith is still inside.',
    equip: { slot: 'ring', req: {}, att: { magic: 8 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 3 } },
  },
  emberScimitar: {
    name: 'Ember scimitar', value: 15000, rare: true, examine: 'A curved blade forged from an ember wyrm\'s scale. It never quite stops glowing.',
    equip: { slot: 'weapon', req: { attack: 50 }, type: 'slash', speed: 4, att: { stab: 9, slash: 42, crush: -2 }, def: { slash: 3 }, str: 38, look: { weapon: 'rune', blade: 7 } },
  },
  slayerPoints: { name: 'Slayer points', value: 0, examine: 'Points from finishing slayer tasks. Spend them with Kesta.' }, // a currency, never in your bag
  slayerGem: { name: 'Slayer gem', value: 0, examine: 'An enchanted gem from Kesta. Tap it to check your slayer task.' },
  slayerHelmet: {
    name: 'Slayer helmet', value: 0, examine: 'A blackened full helm with a hunter\'s red eye-slit. +15% accuracy and damage against monsters on your slayer task.',
    equip: { slot: 'head', req: { defence: 20 }, att: { magic: -3, ranged: -1 }, def: { stab: 7, slash: 8, crush: 6, ranged: 7, magic: -1 }, slayerBoost: 0.15, look: { hat: 'helmet', hatColor: '#2a2a30' } },
  },
  // Kesta's shop, v0.48.5
  superiorSlayerHelmet: {
    name: 'Superior slayer helmet', value: 0, examine: 'Kesta\'s best work: your slayer helmet, rebuilt in dark rune steel. +20% accuracy and damage against monsters on your slayer task.',
    equip: { slot: 'head', req: { defence: 60 }, att: { magic: -3, ranged: -1 }, def: { stab: 25, slash: 28, crush: 19, ranged: 25, magic: 1 }, str: 1, slayerBoost: 0.2, look: { hat: 'helmet', hatColor: '#1e2a3a' } },
  },
  // ---- Slayer gear (v0.49.0) ----
  crawlerShellBoots: {
    name: 'Crawler-shell boots', value: 6000, rare: true, examine: 'Boots plated with cave crawler shell. Light, and harder than verdite.',
    equip: { slot: 'feet', req: { defence: 30 }, att: { magic: -1 }, def: { stab: 9, slash: 9, crush: 9, ranged: 6 } },
  },
  bloodbatGloves: {
    name: 'Bloodbat gloves', value: 0, examine: 'Gloves of dark bat-leather, stitched by Kesta. They grip like claws.',
    equip: { slot: 'hands', req: { attack: 35 }, att: { stab: 6, slash: 6, crush: 6 }, def: { stab: 3, slash: 3, crush: 3 }, str: 3 },
  },
  wraithboneStaff: {
    name: 'Wraithbone staff', value: 12000, rare: true, examine: 'A staff of pale bone, carved from a stone wraith. Cold to hold, and it hums when you cast.',
    equip: { slot: 'weapon', req: { magic: 45 }, style: 'magic', range: 8, type: 'crush', speed: 5, att: { magic: 14, crush: 3 }, def: { magic: 5, crush: 2 }, str: 3, look: { weaponKind: 'staff' } },
  },
  wyrmscaleBoots: {
    name: 'Wyrmscale boots', value: 16000, rare: true, examine: 'Boots of ember wyrm scale. Still warm.',
    equip: { slot: 'feet', req: { defence: 60 }, def: { stab: 13, slash: 13, crush: 13, ranged: 10, magic: 2 }, str: 2 },
  },
  // v0.60.4: from Kesta's slayer shop. ammoSave: chance an arrow, bolt, dart,
  // knife or javelin isn't used up when you shoot (combat.js shoot()).
  rangersBackpack: {
    name: "Ranger's backpack", value: 0, examine: "Kesta's quiver-pack. +8 Ranged attack, and a 75% chance to save each arrow, bolt, dart or javelin you shoot. Needs Ranged 50.",
    equip: { slot: 'cape', req: { ranged: 50 }, att: { ranged: 8 }, def: { stab: 1, slash: 1, crush: 1, ranged: 4, magic: 1 }, rangedStr: 2, ammoSave: 0.75, look: {} },
  },
  huntersGauntlets: {
    name: "Hunter's gauntlets", value: 0, examine: "Kesta's own design: hard leather and steel, made for gripping a blade and finishing the hunt.",
    equip: { slot: 'hands', req: { attack: 60, defence: 60 }, att: { stab: 9, slash: 9, crush: 9 }, def: { stab: 8, slash: 8, crush: 8, ranged: 6 }, str: 7 },
  },
  vineWhip: {
    name: 'Vine whip', value: 40000, rare: true, examine: 'A living vine, cut from a vinegrasp horror. It still twitches, and it cracks faster than any blade.',
    equip: { slot: 'weapon', req: { attack: 70 }, type: 'slash', speed: 3, att: { stab: 12, slash: 62 }, str: 40, look: { weapon: 'rune', blade: 7 } },
  },
  huntersScroll: {
    name: "Hunter's scroll", value: 0, examine: "One of Kesta's hunting secrets, written in a hurried hand. Read it to earn 50% more slayer points from every task, for good.",
  },
  slayerRing: {
    name: 'Slayer ring', value: 0, examine: 'A dark green ring set with a sliver of slayer gem. It can take you to Kesta\'s camp or the Slayer Caverns, and tells you your task.',
    equip: { slot: 'ring', req: {}, def: { stab: 2, slash: 2, crush: 2 } },
  },
  runeKey: { name: 'Rune key', value: 0, examine: 'A slim stone key from Aldric, carved with the same runes as the door of Grubnak\'s chamber. It opens the door without breaking the binding.' },
  digmastersOrders: {
    name: "Digmaster's orders", value: 0, examine: 'A filthy scroll from the Goblin Digmaster. Tap it to read.',
    read: [
      'Scrawled in goblin letters, in something that might be blood:',
      'TO THE DIGMASTER. FROM THE CHIEF OF CHIEFS.',
      'DIG. DIG DAY AND DIG NIGHT. BREAK THE RUNES ON THE BIG DOOR.',
      'THE OLD ONE SPEAKS IN OUR DREAMS. HE SAYS: THE STONE ON THE HILL IS GONE. THE SLEEP IS THIN. HE IS NEARLY AWAKE.',
      'WHEN THE DOOR BREAKS, GRUBNAK WALKS AGAIN, AND THE VILLAGE OF BRAMBLEFORD BURNS LIKE BEFORE.',
      'NO RESTING. NO EATING THE PICKS. — THE CHIEF OF CHIEFS',
    ],
  },
  goblinToken: { name: 'Goblin token', value: 0, examine: 'A disc of carved bone on a leather cord. A crude crown is cut into it, above three slashes.' },
  holtsJournal: {
    name: "Holt's journal", value: 0, examine: 'A small leather journal from the old watchtower. Tap it to read.',
    read: [
      'Captain Edric Holt, of the Watch. Brambleford, in the year of the Goblin War.',
      'Day 40. Grubnak\'s horde holds the whole of Thornwood. We hold the crossroads, and nothing else. The men are tired. So am I.',
      'Day 41. Our arrows do nothing to him. Grubnak took a spear through the chest this morning and laughed. He is no ordinary goblin. The runekeepers say he cannot be killed. Only bound.',
      'Day 44. It is done. The runekeepers from the Vale bound him with their runes, deep under the stones of the old cave in the north-west, and sealed the mouth with boulders.',
      'The binding is held by a runestone they set in the stone shrine on the eastern hill. While the stone sits in the shrine, Grubnak sleeps. Tobin and I will keep watch over it.',
      'Day 45. The village will be told he is dead. Better they sleep easy. Better nobody goes looking for that cave.',
      'If you are reading this and I am gone: find Tobin. He says he will build himself a hut by the old cave in the north-west of Thornwood, and never leave it. Keep the stone safe. — E. H.',
    ],
  },
  smithsTunic: {
    name: "Forgemaster's apron", value: 0, examine: "Dorrin's old leather apron, scorched at the edges. +2% Smithing XP, and more for the full outfit.",
    equip: { slot: 'body', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { smithing: 0.02 }, set: 'smith', look: { tunic: '#3a2a1e' } },
  },
  smithsTrousers: {
    name: "Forgemaster's trousers", value: 0, examine: 'Heavy trousers that shrug off sparks. +1.5% Smithing XP, and more for the full outfit.',
    equip: { slot: 'legs', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { smithing: 0.015 }, set: 'smith', look: { pants: '#2a2622' } },
  },
  smithsGloves: {
    name: "Forgemaster's gloves", value: 0, examine: 'Thick gloves for handling hot metal. +1% Smithing XP, and more for the full outfit.',
    equip: { slot: 'hands', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { smithing: 0.01 }, set: 'smith' },
  },
  smithsBoots: {
    name: "Forgemaster's boots", value: 0, examine: 'Iron-capped boots, in case you drop the hammer. +0.5% Smithing XP, and more for the full outfit.',
    equip: { slot: 'feet', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { smithing: 0.005 }, set: 'smith' },
  },
  stardust: { name: 'Stardust', stackable: true, value: 0, examine: 'Glittering dust from a fallen star. Lyra the Stargazer trades it for rewards.' },
  coalBag: { name: 'Coal bag', stackable: true, value: 0, examine: 'A heavy sack from Lyra. Open it for a random 20 to 60 coal.' },
  gemBag: { name: 'Gem bag', stackable: true, value: 0, examine: 'A little pouch from Lyra. Open it for a handful of uncut gems.' },
  prospectorHelmet: {
    name: "Delver's helmet", value: 0, examine: 'A miner\'s hard hat with a lamp. +1% Mining XP, and more for the full outfit (which also finds 20% more stardust).',
    equip: { slot: 'head', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { mining: 0.01 }, set: 'prospector', look: { hat: 'helmet', hatColor: '#c8a030' } },
  },
  prospectorJacket: {
    name: "Delver's coat", value: 0, examine: 'A tough canvas coat. +2% Mining XP, and more for the full outfit (which also finds 20% more stardust).',
    equip: { slot: 'body', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { mining: 0.02 }, set: 'prospector', look: { tunic: '#8a6a3a' } },
  },
  prospectorLegs: {
    name: "Delver's trousers", value: 0, examine: 'Hard-wearing canvas trousers. +1.5% Mining XP, and more for the full outfit (which also finds 20% more stardust).',
    equip: { slot: 'legs', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { mining: 0.015 }, set: 'prospector', look: { pants: '#5a4a32' } },
  },
  prospectorBoots: {
    name: "Delver's boots", value: 0, examine: 'Steel-toed boots. +0.5% Mining XP, and more for the full outfit (which also finds 20% more stardust).',
    equip: { slot: 'feet', req: {}, def: { stab: 1, slash: 1, crush: 1 }, xpBonus: { mining: 0.005 }, set: 'prospector' },
  },
  silverRing: {
    name: 'Silver ring', value: 130, examine: 'A silver ring. Plain, but it helps a little.',
    equip: { slot: 'ring', req: {}, def: { stab: 1, slash: 1, crush: 1 } },
  },
  silverAmulet: {
    name: 'Silver amulet', value: 130, examine: 'A silver amulet. Plain, but it helps a little.',
    equip: { slot: 'neck', req: {}, def: { stab: 2, slash: 2, crush: 2 } },
  },
  silverSapphireRing: {
    name: 'Silver sapphire ring', value: 227, examine: 'A silver sapphire ring. The sapphire sharpens your magic.',
    equip: { slot: 'ring', req: {}, att: { magic: 2 }, def: { magic: 1 } },
  },
  silverSapphireAmulet: {
    name: 'Silver sapphire amulet', value: 227, examine: 'A silver sapphire amulet. The sapphire sharpens your magic.',
    equip: { slot: 'neck', req: {}, att: { magic: 4 }, def: { magic: 2 } },
  },
  silverEmeraldRing: {
    name: 'Silver emerald ring', value: 325, examine: 'A silver emerald ring. The emerald steadies your aim.',
    equip: { slot: 'ring', req: {}, att: { ranged: 2 }, def: { ranged: 1 } },
  },
  silverEmeraldAmulet: {
    name: 'Silver emerald amulet', value: 325, examine: 'A silver emerald amulet. The emerald steadies your aim.',
    equip: { slot: 'neck', req: {}, att: { ranged: 4 }, def: { ranged: 2 } },
  },
  silverRubyRing: {
    name: 'Silver ruby ring', value: 617, examine: 'A silver ruby ring. The ruby lends you strength.',
    equip: { slot: 'ring', req: {}, str: 1 },
  },
  silverRubyAmulet: {
    name: 'Silver ruby amulet', value: 617, examine: 'A silver ruby amulet. The ruby lends you strength.',
    equip: { slot: 'neck', req: {}, str: 2 },
  },
  silverDiamondRing: {
    name: 'Silver diamond ring', value: 1690, examine: 'A silver diamond ring. The diamond makes you better at everything.',
    equip: { slot: 'ring', req: {}, att: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, def: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, str: 1 },
  },
  silverDiamondAmulet: {
    name: 'Silver diamond amulet', value: 1690, examine: 'A silver diamond amulet. The diamond makes you better at everything.',
    equip: { slot: 'neck', req: {}, att: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, str: 1 },
  },
  goldRing: {
    name: 'Gold ring', value: 390, examine: 'A gold ring. Plain, but it helps a little.',
    equip: { slot: 'ring', req: {}, def: { stab: 2, slash: 2, crush: 2 } },
  },
  goldAmulet: {
    name: 'Gold amulet', value: 390, examine: 'A gold amulet. Plain, but it helps a little.',
    equip: { slot: 'neck', req: {}, def: { stab: 4, slash: 4, crush: 4 } },
  },
  goldSapphireRing: {
    name: 'Gold sapphire ring', value: 487, examine: 'A gold sapphire ring. The sapphire sharpens your magic.',
    equip: { slot: 'ring', req: {}, att: { magic: 4 }, def: { magic: 2 } },
  },
  goldSapphireAmulet: {
    name: 'Gold sapphire amulet', value: 487, examine: 'A gold sapphire amulet. The sapphire sharpens your magic.',
    equip: { slot: 'neck', req: {}, att: { magic: 8 }, def: { magic: 4 } },
  },
  goldEmeraldRing: {
    name: 'Gold emerald ring', value: 585, examine: 'A gold emerald ring. The emerald steadies your aim.',
    equip: { slot: 'ring', req: {}, att: { ranged: 4 }, def: { ranged: 2 } },
  },
  goldEmeraldAmulet: {
    name: 'Gold emerald amulet', value: 585, examine: 'A gold emerald amulet. The emerald steadies your aim.',
    equip: { slot: 'neck', req: {}, att: { ranged: 8 }, def: { ranged: 4 } },
  },
  goldRubyRing: {
    name: 'Gold ruby ring', value: 877, examine: 'A gold ruby ring. The ruby lends you strength.',
    equip: { slot: 'ring', req: {}, str: 2 },
  },
  goldRubyAmulet: {
    name: 'Gold ruby amulet', value: 877, examine: 'A gold ruby amulet. The ruby lends you strength.',
    equip: { slot: 'neck', req: {}, str: 4 },
  },
  goldDiamondRing: {
    name: 'Gold diamond ring', value: 1950, examine: 'A gold diamond ring. The diamond makes you better at everything.',
    equip: { slot: 'ring', req: {}, att: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, str: 1 },
  },
  goldDiamondAmulet: {
    name: 'Gold diamond amulet', value: 1950, examine: 'A gold diamond amulet. The diamond makes you better at everything.',
    equip: { slot: 'neck', req: {}, att: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, str: 2 },
  },
  goblinMail: {
    name: 'Goblin mail', value: 5, examine: 'Armour made to fit a goblin. It might fit you if you squeeze.',
    equip: { slot: 'body', req: { defence: 1 }, def: { stab: 2, slash: 2, crush: 2, ranged: 1 }, look: { tunic: '#6f7a52' } },
  },
  warCharm: {
    name: 'Goblin war-charm', value: 250, rare: true, examine: 'A tooth-and-bead charm. Goblins swear it brings luck in battle.',
    equip: { slot: 'neck', req: {}, att: { stab: 3, slash: 3, crush: 3 }, def: { stab: 1, slash: 1, crush: 1 }, str: 2 },
  },
  bessiesCowbell: {
    name: "Bessie's cowbell", value: 500, rare: true, examine: "Old Bessie's brass cowbell, dented from a hundred stomps. It still rings loud and clear.",
    equip: { slot: 'neck', req: {}, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 3 }, str: 1 },
  },
  // ---- Task points rewards (v0.59.0): Tobin the Taskmaster's shop ----
  taskPoints: { name: 'Task points', value: 0, examine: 'Points from achievement tasks. Spend them with Tobin the Taskmaster.' }, // a currency, never in your bag
  smallLamp: { name: 'Small XP lamp', value: 0, examine: 'Rub it and pick a skill for some XP in it: the higher your level, the more you get.' },
  mediumLamp: { name: 'Medium XP lamp', value: 0, examine: 'Rub it and pick a skill for a good chunk of XP in it: the higher your level, the more you get.' },
  largeLamp: { name: 'Large XP lamp', value: 0, examine: 'Rub it and pick a skill for a big pile of XP in it: the higher your level, the more you get.' },
  coinPouch: { name: 'Coin pouch', value: 0, examine: 'A fat little pouch. Open it for 5,000 coins.' },
  spellPouch: { name: 'Spell pouch', value: 0, examine: 'A pouch for runes, any number of each. While it is in your bag your spells use the runes in it, each cast has a 60% chance to use no runes at all, and runes you craft go straight in. Tap it to put runes in or take them out.' },
  bagOfHolding: { name: 'Bag of holding', value: 0, examine: 'Bigger on the inside. While it is in your bag, logs, ores and raw fish you gather go into it first: up to 100 of each. Tap it to take them out; deposit your bag at a bank to empty it.' },
  taskmasterRing: { name: "Taskmaster's ring", value: 0, examine: 'Tap it to teleport to Brambleford, Thornwood or Lumenhaven. 3 charges a day.' },
  easyTaskCape: {
    name: 'Easy task cape', value: 0, examine: 'For finishing every easy task. Green and proud.',
    equip: { slot: 'cape', req: {}, att: { stab: 1, slash: 1, crush: 1, ranged: 1, magic: 1 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, str: 1, look: {} },
  },
  mediumTaskCape: {
    name: 'Medium task cape', value: 0, examine: 'For finishing every medium task.',
    equip: { slot: 'cape', req: {}, att: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 3 }, str: 2, look: {} },
  },
  hardTaskCape: {
    name: 'Hard task cape', value: 0, examine: 'For finishing every hard task. Not many wear this.',
    equip: { slot: 'cape', req: {}, att: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 3 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, str: 3, look: {} },
  },
  taskMasterCape: {
    name: 'Task Master cape', value: 0, rare: true, examine: 'For finishing every task there is. Tap it in your bag to teleport to Tobin.',
    equip: { slot: 'cape', req: {}, att: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, def: { stab: 6, slash: 6, crush: 6, ranged: 6, magic: 6 }, str: 4, look: {} },
  },
  // Perks: bought once from Tobin, always on (never in your bag; data/tasks.js PERKS)
  perkLightFeet: { name: 'Light Feet', value: 0, examine: 'Perk: walk and run 50% faster. Skilling stays the same speed.' },
  perkBountiful: { name: 'Bountiful Harvest', value: 0, examine: 'Perk: a 10% chance of a second log, ore or fish.' },
  perkSwiftHands: { name: 'Swift Hands', value: 0, examine: 'Perk: Smithing, Fletching, Crafting and Cooking 20% faster.' },
  perkKeenEye: { name: 'Keen Eye', value: 0, examine: 'Perk: rare drops come 10% more often.' },
  perkBankersBond: { name: "Banker's Bond", value: 0, examine: 'Perk: open your bank from anywhere, once every 10 minutes (Tasks panel).' },
  perkRuneSaver: { name: 'Rune Saver', value: 0, examine: 'Perk: a 10% chance that a spell costs no runes.' },
  // ---- Skill review batch 3 (v0.52.0): dragonstone and two tiers of ranged hide armour ----
  uncutDragonstone: { name: 'Uncut dragonstone', value: 2500, examine: 'A rough violet gem, warm from a wyrm\'s hoard. Cut it with a chisel (Crafting 55).' },
  dragonstone: { name: 'Dragonstone', value: 3750, examine: 'A cut dragonstone. Set it in a ring or amulet at a furnace (Crafting 70+).' },
  silverDragonstoneRing: {
    name: 'Silver dragonstone ring', value: 4000, examine: 'A silver dragonstone ring. It makes you better at everything.',
    equip: { slot: 'ring', req: {}, att: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, def: { stab: 2, slash: 2, crush: 2, ranged: 2, magic: 2 }, str: 1 },
  },
  silverDragonstoneAmulet: {
    name: 'Silver dragonstone amulet', value: 4000, examine: 'A silver dragonstone amulet. It makes you better at everything.',
    equip: { slot: 'neck', req: {}, att: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, str: 2 },
  },
  goldDragonstoneRing: {
    name: 'Gold dragonstone ring', value: 4800, examine: 'A gold dragonstone ring. It makes you better at everything.',
    equip: { slot: 'ring', req: {}, att: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 4 }, str: 2 },
  },
  goldDragonstoneAmulet: {
    name: 'Gold dragonstone amulet', value: 4800, examine: 'A gold dragonstone amulet. It makes you better at everything.',
    equip: { slot: 'neck', req: {}, att: { stab: 8, slash: 8, crush: 8, ranged: 8, magic: 8 }, def: { stab: 8, slash: 8, crush: 8, ranged: 8, magic: 8 }, str: 4 },
  },
  stalkerHide: { name: 'Stalker hide', value: 40, examine: 'A dark hide that drinks the light. Tan it at the tanning rack (Crafting 38).' },
  stalkerLeather: { name: 'Stalker leather', value: 70, examine: 'Supple, shadow-dark leather. Sew it with a needle and thread.' },
  stalkerhideVambraces: {
    name: 'Stalkerhide vambraces', value: 300, examine: 'Dark leather arm guards. Needs Ranged 30.',
    equip: { slot: 'hands', req: { ranged: 30 }, att: { ranged: 6 }, def: { stab: 3, slash: 3, crush: 3, ranged: 3, magic: 1 } },
  },
  stalkerhideChaps: {
    name: 'Stalkerhide chaps', value: 600, examine: 'Leggings of shadow-dark leather. Needs Ranged 30.',
    equip: { slot: 'legs', req: { ranged: 30 }, att: { ranged: 8, magic: -4 }, def: { stab: 8, slash: 9, crush: 10, ranged: 12, magic: 5 }, look: { pants: '#2a1e40' } },
  },
  stalkerhideBody: {
    name: 'Stalkerhide body', value: 900, examine: 'A body of shadow-dark leather. Needs Ranged 30 and Defence 25.',
    equip: { slot: 'body', req: { ranged: 30, defence: 25 }, att: { ranged: 11, magic: -7 }, def: { stab: 22, slash: 28, crush: 28, ranged: 32, magic: 12 }, look: { tunic: '#2a1e40' } },
  },
  wyrmHide: { name: 'Wyrm hide', value: 120, examine: 'A scaled hide, still warm. Tan it at the tanning rack (Crafting 57).' },
  wyrmhideLeather: { name: 'Wyrmhide leather', value: 200, examine: 'Tough red scaled leather. Sew it with a needle and thread.' },
  wyrmhideVambraces: {
    name: 'Wyrmhide vambraces', value: 1000, examine: 'Scaled arm guards from an ember wyrm. Needs Ranged 50.',
    equip: { slot: 'hands', req: { ranged: 50 }, att: { ranged: 9 }, def: { stab: 4, slash: 4, crush: 4, ranged: 4, magic: 2 } },
  },
  wyrmhideChaps: {
    name: 'Wyrmhide chaps', value: 2000, examine: 'Scaled leggings from an ember wyrm. Needs Ranged 50.',
    equip: { slot: 'legs', req: { ranged: 50 }, att: { ranged: 10, magic: -6 }, def: { stab: 12, slash: 14, crush: 16, ranged: 18, magic: 8 }, look: { pants: '#6a160c' } },
  },
  wyrmhideBody: {
    name: 'Wyrmhide body', value: 3000, examine: 'A scaled body from an ember wyrm. Needs Ranged 50 and Defence 40.',
    equip: { slot: 'body', req: { ranged: 50, defence: 40 }, att: { ranged: 15, magic: -10 }, def: { stab: 30, slash: 34, crush: 36, ranged: 40, magic: 20 }, look: { tunic: '#6a160c' } },
  },
};

// Potions: 4, 3, 2 and 1 dose versions. Each dose boosts one skill by
// 3 + 10% of its level; the boost wears off by 1 level a minute.
for (const [skill, name, value] of [['attack', 'Attack', 60], ['strength', 'Strength', 75], ['defence', 'Defence', 60]]) {
  for (let d = 4; d >= 1; d--) {
    ITEMS[`${skill}Potion${d}`] = {
      name: `${name} potion (${d})`,
      value: Math.round((value * d) / 4),
      examine: `${d} dose${d > 1 ? 's' : ''} of ${name.toLowerCase()} potion.`,
      potion: { boost: skill, doses: d, next: d > 1 ? `${skill}Potion${d - 1}` : 'vial' },
    };
  }
}

// ---- Stacks ------------------------------------------------------------------
// How many fit in one bag slot:
// - skilling materials, food, hides, leather and bones: 20
// - arrows, runes and other small things that already stack: 999
// - coins: no limit
// - weapons, armour, tools and potions: 1 (they don't stack)
// The bank stacks everything without limit.
// (by name pattern, so new logs, ores and bars stack too: v0.51.6 fixed willow to elder logs)
const STACK_20 = /^(logs|[a-z]+Logs|[a-z]+Ore|coal|[a-z]+Bar|uncut[A-Z]\w*|sapphire|emerald|ruby|diamond|dragonstone|runeEssence|cowhide|wolfPelt|[a-z]+Hide|leather|hardLeather|[a-z]+Leather|raw[A-Z]\w*|burnt[A-Z]\w*|bones|[a-z]+Bones|silkCocoon|[a-z]+Strands|faeSilk|shadeSilk|[a-z]+Cloth)$/;
for (const [id, it] of Object.entries(ITEMS)) {
  if (STACK_20.test(id) || it.food) { it.stackable = true; it.stack = 20; }
  else if (it.stackable) it.stack = id === 'coins' ? Infinity : 999;
}

export const maxStack = (id) => (ITEMS[id]?.stackable ? ITEMS[id].stack ?? 999 : 1);

export const itemName = (id) => ITEMS[id]?.name ?? id;

// Outfits that give a little extra XP when every piece is worn.
export const SETS = {
  prospector: { pieces: 4, skill: 'mining', bonus: 0.01 },
  smith: { pieces: 4, skill: 'smithing', bonus: 0.01 },
};

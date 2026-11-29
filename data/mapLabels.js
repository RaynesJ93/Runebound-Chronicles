// Place names shown on the map (the map button, top right). Everything else
// on the map — skilling spots, the bank and shop, villagers, monsters and the
// ways out — is found from the area data, so only names need adding here.
//
// Tiles are (x, y) in the area's own grid. Keep labels short.

// The outdoor maps, in the order of the map's tabs.
export const MAP_AREAS = ['brambleford', 'route1', 'mine', 'depths', 'hollow', 'forge', 'vale', 'warrens', 'chamber', 'slayerCave', 'lumenhaven', 'rainforest'];

// Maps the story hasn't opened yet stay off the map until this flag is set.
export const MAP_HIDDEN = { warrens: 'caveOpen', chamber: 'chamberOpen' };

// Short names for the tabs and for "To ..." exit labels.
export const MAP_NAME = {
  brambleford: 'Brambleford',
  route1: 'Thornwood',
  mine: 'Copperdeep Mine',
  depths: 'Copperdeep Depths',
  hollow: 'Copperdeep Hollow',
  forge: 'The Sunken Forge',
  vale: 'Whispering Vale',
  warrens: 'Goblin Warrens',
  chamber: "Grubnak's chamber",
  slayerCave: 'Slayer Caverns',
  lumenhaven: 'Lumenhaven',
  rainforest: 'Greenmire Rainforest',
};

// Even shorter names for the map's tabs.
export const MAP_TAB = { brambleford: 'Brambleford', route1: 'Thornwood', mine: 'Mine', depths: 'Depths', hollow: 'Hollow', forge: 'Forge', vale: 'Vale', warrens: 'Warrens', chamber: 'Chamber', slayerCave: 'Slayer', lumenhaven: 'Lumenhaven', rainforest: 'Rainforest' };

// Rooms you walk into from another map. Inside them the map shows the
// outside, with you at the door.
export const INSIDE = { store: 'brambleford', bank: 'brambleford' };

export const LABELS = {
  brambleford: [
    { x: 22, y: 14, text: 'Village square' },
    { x: 16, y: 25, text: 'Your home' },
    { x: 7, y: 33, text: 'Fishing pond' },
    { x: 23, y: 34, text: "Wyn's farm" },
    { x: 50, y: 18, text: 'East End' },
    { x: 51, y: 31, text: 'Orchard' },
    { x: 51, y: 36, text: 'Cow field' },
    { x: 40, y: 49, text: 'River' },
    { x: 36, y: 41, text: 'Wrecked cart' },
  ],
  route1: [
    { x: 59, y: 45, text: 'Crossroads' },
    { x: 20, y: 38, text: 'Goblin camp' },
    { x: 88, y: 18, text: 'Wolf hills' },
    { x: 96, y: 3, text: "Alpha's den" },
    { x: 82, y: 56, text: 'Oak grove' },
    { x: 64, y: 70, text: "Bram's cabin" },
    { x: 14, y: 90, text: 'Lake' },
    { x: 22, y: 74, text: "Hunters' camp" },
    { x: 44, y: 25, text: 'Old watchtower' },
    { x: 34, y: 87, text: 'Old graveyard' },
    { x: 15, y: 21, text: "Hermit's hut" },
    { x: 93, y: 76, text: 'Old farmstead' },
    { x: 100, y: 37, text: 'Stone shrine' },
    { x: 76, y: 87, text: 'Fairy ring' },
    { x: 7, y: 5, text: 'Sealed cave' },
  ],
  mine: [
    { x: 7, y: 5, text: 'Copper and tin' },
    { x: 25, y: 3, text: 'Iron' },
    { x: 12, y: 17, text: 'Furnace and anvil' },
  ],
  depths: [
    { x: 8, y: 7, text: 'West coal' },
    { x: 20, y: 1, text: 'North coal' },
    { x: 32, y: 7, text: 'East coal' },
    { x: 20, y: 22, text: 'Landing' },
  ],
  hollow: [
    { x: 24, y: 7, text: 'The great hollow' },
    { x: 9, y: 3, text: 'North-west hollow' },
    { x: 36, y: 2, text: 'North-east hollow' },
    { x: 22, y: 23, text: 'Landing' },
  ],
  forge: [
    { x: 23, y: 7, text: 'The great forge' },
    { x: 9, y: 14, text: 'Verdite' },
    { x: 37, y: 15, text: 'Glyphite' },
    { x: 39, y: 1, text: "Molten beast's lair" },
    { x: 23, y: 26, text: 'Landing' },
  ],
  vale: [
    { x: 9, y: 2, text: 'Essence quarry' },
    { x: 28, y: 21, text: "Runekeepers' camp" },
    { x: 64, y: 6, text: 'Gale altar' },
    { x: 64, y: 47, text: 'Thought altar' },
    { x: 15, y: 44, text: 'Tide altar' },
  ],
  warrens: [
    { x: 22, y: 4, text: "Grubnak's door" },
    { x: 22, y: 14, text: 'The great dig' },
    { x: 9, y: 19, text: 'West den' },
    { x: 35, y: 16, text: 'East den' },
    { x: 22, y: 30, text: 'Landing' },
  ],
  rainforest: [
    { x: 12, y: 16, text: 'Stone altar' },
    { x: 52, y: 16, text: 'Ember altar' },
    { x: 32, y: 53, text: 'Vigour altar' },
    { x: 32, y: 7, text: 'From Brambleford' },
  ],
  lumenhaven: [
    { x: 36, y: 51, text: 'Fairy ring' },
    { x: 36, y: 31, text: 'Market' },
    { x: 57, y: 5, text: 'Star altar' },
    { x: 12, y: 27, text: 'Chaos temple' },
    { x: 14, y: 3, text: 'Nature glade' },
    { x: 61, y: 29, text: 'Crystal shrine' },
    { x: 36, y: 1, text: 'Shadow hollow' },
  ],
  slayerCave: [
    { x: 32, y: 34, text: 'Entrance hall' },
    { x: 15, y: 24, text: 'Crawling Pit (Slayer 10)' },
    { x: 13, y: 2, text: 'Roost (Slayer 25)' },
    { x: 38, y: 2, text: 'Wraith Gallery (Slayer 45)' },
    { x: 51, y: 18, text: "Wyrm's Hearth (Slayer 60)" },
    { x: 72, y: 5, text: 'Overgrowth (Slayer 70)' },
  ],
  chamber: [
    { x: 15, y: 3, text: "Grubnak's chamber" },
    { x: 15, y: 25, text: 'Way back' },
  ],
};

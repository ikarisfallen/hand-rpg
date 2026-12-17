// The equipment deck: square, double-sided cards held in the right hand, Etchinstone-style.
// Each side is split into a left and a right half, one level each; the right half is printed
// upside down. Side A: level 1 on the left, 2 on the right. Side B: level 4 on the left, 3 on
// the right. The upright left half is the current level; the cards are fanned in one row so it shows.
//   Up a level: turn it round (1→2), flip it over (2→3), turn it round (3→4).
//   Soaking damage: go down a level the same way, soaking that level's guard. A card soaking
//   at level 1 is lost for the rest of the game. All damage is soaked this way: no wounds.
//
// The order of the cards is the role each plays (left to right):
//   Main     does the work: its value for the chosen approach, and its initiative.
//   Match    if its approach is the one the Main boosts with, the Main scores its boosted value.
//   Boost    adds its boost to the approach, or to initiative.
//   Guard    held back from the attempt. Any card can soak damage, turning down a level, but
//            the Guard soaks 1 more than its guard value (printed in brackets).
// You keep the same four cards all game. Lose one and the roles fill from the left: with three
// cards there is no Guard, with two only Main and Match, with one only Main.

const GEAR_RULES = {
  startLevel: 2,
  hand: 4,               // equipment cards you carry, all game
  guardBonus: 1,         // the Guard card soaks this much more than its guard value
  upgradeCost: [0, 1, 2, 3], // upgrade points to go up from each level: 1→2 costs 1, 2→3 costs 2, 3→4 costs 3
};

const ROLES = ["Main", "Match", "Boost", "Guard"];

// Stats per level [1, 2, 3, 4]. names is what the item is called at each level, worn to wondrous.
//   appr   the card's approach: the one you use when it is the Main
//   with   the approach that boosts it: a Match card of that approach
//   value  what it scores as the Main
//   match  added to value when it is boosted, so the boosted value printed is value + match
//   boost  what it adds as the Boost
//   init   initiative as the Main
//   guard  damage it soaks when it guards, turning down a level
const GEAR_BASE = [
  { name: "Longsword", names: ["Notched Sword", "Longsword", "Tempered Blade", "Runed Greatsword"], icon: "🗡️", with: "Careful",
    appr: "Forceful", value: [1, 2, 3, 4], match: [1, 1, 2, 2], boost: [1, 1, 2, 2], init: [1, 1, 2, 2], guard: [1, 2, 2, 3] },
  { name: "Shortbow", names: ["Warped Bow", "Shortbow", "Yew Recurve", "Whisperwind Bow"], icon: "🏹", with: "Sneaky",
    appr: "Quick", value: [1, 2, 2, 3], match: [1, 2, 2, 3], boost: [1, 1, 1, 2], init: [2, 2, 3, 3], guard: [1, 1, 1, 2] },
  { name: "Storm Lantern", names: ["Cracked Lantern", "Storm Lantern", "Brass Lantern", "Ever-Burning Lamp"], icon: "🏮", with: "Sneaky",
    appr: "Careful", value: [1, 2, 2, 3], match: [1, 1, 2, 2], boost: [1, 2, 2, 3], init: [0, 1, 1, 1], guard: [1, 1, 1, 2] },
  { name: "Grapnel & Rope", names: ["Frayed Rope", "Grapnel & Rope", "Silk Line", "Spider-Thread Line"], icon: "🪝", with: "Quick",
    appr: "Careful", value: [1, 2, 2, 3], match: [1, 1, 2, 2], boost: [1, 1, 2, 2], init: [1, 1, 1, 2], guard: [1, 1, 2, 2] },
  { name: "Shadow Cloak", names: ["Tattered Cloak", "Shadow Cloak", "Night-Dyed Cloak", "Cloak of Dusk"], icon: "🧥", with: "Flashy",
    appr: "Sneaky", value: [1, 2, 3, 3], match: [1, 1, 2, 3], boost: [0, 1, 1, 2], init: [1, 2, 2, 3], guard: [1, 2, 2, 2] },
  { name: "Herald's Horn", names: ["Dented Horn", "Herald's Horn", "Silver Horn", "Horn of Kings"], icon: "📯", with: "Forceful",
    appr: "Flashy", value: [1, 2, 3, 4], match: [1, 1, 1, 2], boost: [1, 2, 2, 3], init: [0, 1, 1, 2], guard: [1, 1, 1, 1] },
  { name: "Old Almanac", names: ["Water-Stained Book", "Old Almanac", "Annotated Almanac", "Almanac of Stars"], icon: "📖", with: "Careful",
    appr: "Clever", value: [1, 2, 3, 4], match: [1, 1, 2, 2], boost: [1, 1, 2, 2], init: [0, 0, 1, 1], guard: [1, 1, 1, 1] },
  { name: "Oak Shield", names: ["Split Shield", "Oak Shield", "Iron-Bound Shield", "Warded Shield"], icon: "🛡️", with: "Flashy",
    appr: "Forceful", value: [1, 1, 2, 2], match: [1, 1, 1, 1], boost: [0, 1, 1, 1], init: [0, 0, 1, 1], guard: [2, 3, 4, 5] },
  { name: "Fire Oil", names: ["Cloudy Oil", "Fire Oil", "Refined Fire Oil", "Dragon's Breath"], icon: "🧪", with: "Forceful",
    appr: "Flashy", value: [1, 2, 2, 3], match: [1, 2, 2, 2], boost: [1, 1, 2, 2], init: [1, 1, 2, 2], guard: [1, 1, 1, 1] },
  { name: "Lockpicks", names: ["Bent Picks", "Lockpicks", "Master's Picks", "Ghost Key"], icon: "🔑", with: "Clever",
    appr: "Sneaky", value: [1, 1, 2, 3], match: [1, 1, 2, 2], boost: [1, 1, 1, 2], init: [1, 2, 2, 2], guard: [1, 1, 1, 1] },
];

// Each card set prints its own equipment (gear, spells, powers: anything you can bring to bear):
// { like, name, names, icon }, where like names the GEAR_BASE item whose numbers it shares, so
// every set plays with the same balance.
const GEAR_SETS = { original: GEAR_BASE };
function gearFor(keys) {
  return keys.flatMap((k) => (GEAR_SETS[k] || []).map((g) =>
    g.like ? { ...GEAR_BASE.find((b) => b.name === g.like), name: g.name, names: g.names, icon: g.icon, base: g.like, set: k }
      : { ...g, base: g.name, set: k }));
}

// Deal a hand: different base items only, so a mix of sets plays like one set; each comes from
// whichever of the sets in play happens to be drawn. rand() returns [0, 1).
function dealGear(gear, n, rand) {
  const pool = gear.slice(), hand = [];
  while (hand.length < n && pool.length) {
    const def = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    if (!hand.some((h) => h.base === def.base)) hand.push(def);
  }
  return hand;
}
let GEAR = gearFor(["original"]);

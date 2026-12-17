// Lord of the Rings card set: characters, places and things from Middle-earth, in situations of
// our own. Same shape as the Original set in cards.js. The numbers (difficulty, pace, damage)
// follow the Original set act for act, so the balance is the same.

CARD_SETS.lotr = {
  label: "Lord of the Rings",
  names: {
    // Allies and Enemies are [concept, name]. Objects and Places are just a name.
    ally: [
      ["Ranger of the North", "Aragorn"], ["Grey Wizard", "Gandalf"], ["Elf of Mirkwood", "Legolas"],
      ["Dwarf of Erebor", "Gimli"], ["Gardener", "Samwise"], ["Lady of Lórien", "Galadriel"],
      ["Master of Rivendell", "Elrond"], ["Shepherd of Trees", "Treebeard"], ["Master of the Wood", "Bombadil"],
      ["Shieldmaiden", "Éowyn"], ["Captain of Gondor", "Faramir"], ["King of Rohan", "Théoden"],
      ["Innkeeper of Bree", "Butterbur"], ["Hobbit of Buckland", "Merry"], ["Took of the Shire", "Pippin"],
      ["Lord of the Eagles", "Gwaihir"], ["Elf-lord", "Glorfindel"], ["Farmer", "Maggot"],
      ["Marshal of the Mark", "Éomer"], ["Evenstar", "Arwen"],
    ],
    enemy: [
      ["Dark Lord", "Sauron"], ["White Wizard", "Saruman"], ["Lord of the Nazgûl", "Witch-king"],
      ["Wretched Creature", "Gollum"], ["Great Spider", "Shelob"], ["Snake-Tongue", "Gríma"],
      ["Uruk-hai Captain", "Uglúk"], ["Orc Captain", "Gorbag"], ["Tower Captain", "Shagrat"],
      ["Herald of Barad-dûr", "The Mouth"], ["Demon of the Deep", "Durin's Bane"], ["Black Rider", "Khamûl"],
      ["Bree Ruffian", "Bill Ferny"], ["Chief of the Shire", "Lotho"], ["Angry Tree", "Old Man Willow"],
      ["Thing in the Lake", "The Watcher"], ["Lieutenant of Morgul", "Gothmog"], ["Orc Tracker", "Grishnákh"],
      ["Mad Steward", "Denethor"], ["Last Great Dragon", "Smaug"],
    ],
    object: [
      "The One Ring", "Sting", "The Phial of Galadriel", "Andúril", "A Mithril Coat",
      "A Palantír", "The Red Book", "The Horn of Gondor", "The Arkenstone", "The Elessar",
      "An Elven Cloak", "The Shards of Narsil", "The Evenstar", "The Keys of Orthanc", "Lembas Bread",
      "Thrór's Map", "The Sceptre of Annúminas", "A Morgul Blade", "A Coil of Elven Rope", "Sam's Box of Earth",
    ],
    place: [
      "The Shire", "Bree", "Weathertop", "Rivendell", "Moria",
      "Lothlórien", "Amon Hen", "Fangorn Forest", "Helm's Deep", "Edoras",
      "Isengard", "Minas Tirith", "Osgiliath", "The Dead Marshes", "Cirith Ungol",
      "Mount Doom", "The Black Gate", "The Pelennor", "The Paths of the Dead", "The Grey Havens",
    ],
  },

  situations: [
    // Act I: it begins.
    { difficulty: 5, pace: 2, damage: 1, act: 1, title: "The Birthday Party", text: "It begins at {place} with a party and a vanishing. {ally+} is gone, leaving only {object} and a hurried note. By morning, {enemy+} is asking questions at every door.", question: "How do you find {ally}?",
      escalations: ["Strange riders watch {place-}", "{object-} draws unwanted eyes"] },
    { difficulty: 5, pace: 1, damage: 1, act: 1, title: "Riders on the Road", text: "It starts on the road to {place+}, where a black rider sniffs at the hedges. {ally} carries {object+} and flinches at every hoofbeat. {enemy} is never far behind.", question: "How do you reach {place} unseen?",
      escalations: ["{ally-} is struck by a cold blade", "{enemy-} finds the scent again"] },
    { difficulty: 5, pace: 1, damage: 2, act: 1, title: "A Stranger at the Inn", text: "You first meet {ally+} in the common room at {place}, hood low, watching the door. They know {enemy} comes tonight, and that {object+} must be gone before midnight.", question: "How do you slip away?",
      escalations: ["{enemy-} breaks in at midnight", "{place-} is full of spies"] },
    { difficulty: 5, pace: 2, damage: 1, act: 1, title: "The Council", text: "Everyone at {place+} has an opinion about {object}. {ally+} says it must be destroyed; others want it for themselves. Outside, {enemy}'s crows are circling lower.", question: "Who carries it, and where?",
      escalations: ["{object-} tempts the council", "{enemy-}'s crows find the path"] },
    { difficulty: 6, pace: 3, damage: 2, act: 1, title: "Wolves in the Snow", text: "Word reaches you that {enemy+} has loosed wolves on the pass above {place}. {ally} must cross tonight with {object+}, and the snow is already falling harder.", question: "How do you get over the pass?",
      escalations: ["{ally-} is buried in a drift", "The pass at {place-} closes behind you"] },

    // Act II: it gets worse (sometimes with a twist).
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Long Dark", text: "It gets worse. The only way on is through {place+}, dark and endless. {ally+} remembers its halls in their glory. {enemy} remembers them too, and waits below with {object}.", question: "How do you get through the dark?",
      escalations: ["{enemy-} wakes in the deep", "{object-} falls down a well"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Company Quarrels", text: "Now the company quarrels at {place}. {ally} wants {object+} for their own people, just for a while. Meanwhile, {enemy+} closes in.", question: "How do you hold the company together?",
      escalations: ["{ally-} grabs for {object}", "Orcs pour into {place-}"] },
    { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Wizard's Voice", text: "{ally+} is invited to {place} for talks, which is worrying. {enemy}'s voice is sweet as honey, and they have promised {object+} to whoever listens long enough.", question: "How do you break the spell?",
      escalations: ["{enemy-}'s voice takes hold", "The doors of {place-} are sealed"] },
    { difficulty: 7, pace: 1, damage: 2, act: 2, title: "The Steward's Secret", text: "A twist: {ally} is not who they seem, and has kept {object} hidden at {place+} for years. Now {enemy+} knows, and the whole city is turning against them.", question: "Whose side are you on?",
      escalations: ["{ally-} is thrown in a cell", "{object-} is seized by the guard"] },
    { difficulty: 7, pace: 3, damage: 3, act: 2, title: "Hunted", text: "Now {enemy+} has set orcs on every road out of {place}, and they have your scent. {ally+} knows a path through the old trees, but only if you leave {object} behind.", question: "How do you escape the hunt?",
      escalations: ["Orc trackers reach {place-}", "{object-} is too heavy to carry"] },
    { difficulty: 7, pace: 3, damage: 3, act: 2, title: "Ambush at the Ford", text: "{ally} asks you to cross at {place} by night. It is an ambush laid by {enemy+}, baited with {object+}, glinting on the far bank. Someone told them you would come.", question: "How do you turn the ambush around?",
      escalations: ["The ford at {place-} floods behind you", "{ally-} was in on it"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Shadow Spreads", text: "Then a darkness spreads from {place+}, and the grass withers. {ally} believes {object+} can hold it back. {enemy} says it calls the darkness, and many believe them.", question: "How do you stop the darkness?",
      escalations: ["{ally-} falls into a dark sleep", "{enemy-} stirs up the villages"] },
    { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Offer", text: "At last {enemy+} makes an offer: {object}, freely given, if you hand over {ally+} at {place} tomorrow. They add, gently, that {ally} would do the same to you.", question: "What do you tell {enemy}?",
      escalations: ["{object-} slips away in the night", "{place-} is watched from every hill"] },
    { difficulty: 6, pace: 1, damage: 1, act: 2, title: "The False Ring", text: "A twist: {object+} is a copy, forged by {enemy} at {place} to lure the greedy. {ally+} has the true one, and every fool who wants it is on their trail.", question: "How do you expose the fake?",
      escalations: ["{enemy-} sends riders after it", "{place-} shuts its gates to strangers"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Golden Hall", text: "The stakes rise. {ally} is summoned to the great hall at {place+}, among lords and banners. {enemy} sits by the throne, whispering, with {object+} hidden in a sleeve.", question: "How do you unmask {enemy}?",
      escalations: ["{enemy-} poisons the king's ear", "{ally-} loses their temper"] },

    // Act III: the twist and the climax.
    { difficulty: 7, pace: 3, damage: 3, act: 3, title: "The Burning Hall", text: "It ends in fire: {place+} is burning. {ally+} is still inside, refusing to leave without {object}. On the hill, {enemy} watches the smoke and does nothing.", question: "How do you get {ally} out?",
      escalations: ["The roof falls on {object-}", "{enemy-} bars the gate"] },
    { difficulty: 6, pace: 2, damage: 2, act: 3, title: "Old Companions", text: "The last twist: {ally} and {enemy} travelled together once, long ago, and both still want {object+}. It all ends where it began, at {place+}.", question: "Whose side are you on?",
      escalations: ["{ally-} bargains without you", "{enemy-} draws a hidden blade"] },
    { difficulty: 7, pace: 3, damage: 3, act: 3, title: "The Last Stand", text: "It comes down to this: {enemy} rides out to face {ally+} before {place+}, and the victor takes {object}. They say no blade can harm {enemy}. They have not met {ally}.", question: "How do you help {ally} win?",
      escalations: ["{enemy-} draws first blood", "{object-} is trampled in the charge"] },
    { difficulty: 6, pace: 1, damage: 2, act: 3, title: "The Rightful Heir", text: "The final secret: {ally} is heir to the throne of {place}, and {object+} proves it. {enemy+} rules there now, with many swords and a council that will not yield.", question: "How do you win back {place}?",
      escalations: ["{ally-} is called a pretender", "The archives of {place-} burn"] },
    { difficulty: 7, pace: 2, damage: 3, act: 3, title: "The Siege", text: "The end comes with drums. {enemy+} has surrounded {place+}, and {ally} holds the walls with old men and boys. Without {object}, the gate falls by dawn.", question: "How do you break the siege?",
      escalations: ["{ally-} is struck by an arrow", "{object-} is lost on the road"] },
  ],
};

// Equipment here is gear, spells and skills alike: anything you can bring to bear.
GEAR_SETS.lotr = [
  { like: "Longsword", name: "Elven Blade", names: ["Broken Blade", "Elven Blade", "Reforged Blade", "Flame of the West"], icon: "🗡️" },
  { like: "Shortbow", name: "Woodland Bow", names: ["Cracked Bow", "Woodland Bow", "Bow of Lórien", "Galadhrim Bow"], icon: "🏹" },
  { like: "Storm Lantern", name: "Staff-light", names: ["Flicker", "Staff-light", "Blinding Flash", "White Light"], icon: "🪄" },
  { like: "Grapnel & Rope", name: "Elven Rope", names: ["Frayed Rope", "Hobbit Rope", "Elven Rope", "Rope of Lórien"], icon: "🪢" },
  { like: "Shadow Cloak", name: "Grey Cloak", names: ["Tattered Cloak", "Grey Cloak", "Elven Cloak", "Cloak of Lórien"], icon: "🧥" },
  { like: "Herald's Horn", name: "Elvish Song", names: ["Hummed Tune", "Elvish Song", "Song of Power", "Song of the Stars"], icon: "🎶" },
  { like: "Old Almanac", name: "Foresight", names: ["Odd Dream", "Foresight", "Far-Sight", "Mirror's Vision"], icon: "🔮" },
  { like: "Oak Shield", name: "Dwarf Mail", names: ["Rusty Mail", "Dwarf Mail", "Mithril Shirt", "Mithril Coat"], icon: "🛡️" },
  { like: "Fire Oil", name: "Wizard's Fire", names: ["Sputter", "Kindling Spell", "Wizard's Fire", "Flame of Anor"], icon: "🔥" },
  { like: "Lockpicks", name: "Hobbit Stealth", names: ["Clumsy Feet", "Hobbit Stealth", "Unseen Steps", "Burglar's Luck"], icon: "👣" },
];

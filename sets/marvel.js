// Marvel card set: heroes, villains, places and things from the comics, in situations of our own.
// Same shape as the Original set in cards.js. The numbers (difficulty, pace, damage) follow the
// Original set act for act, so the balance is the same.

CARD_SETS.marvel = {
  label: "Marvel",
  names: {
    // Allies and Enemies are [concept, name]. Objects and Places are just a name.
    ally: [
      ["Super-Soldier", "Captain America"], ["Armored Avenger", "Iron Man"], ["God of Thunder", "Thor"],
      ["Wall-Crawler", "Spider-Man"], ["Super-Spy", "Black Widow"], ["Sorcerer Supreme", "Doctor Strange"],
      ["King of Wakanda", "Black Panther"], ["Clawed Mutant", "Wolverine"], ["Weather Witch", "Storm"],
      ["Master Archer", "Hawkeye"], ["Cosmic Pilot", "Captain Marvel"], ["Gamma Giant", "Hulk"],
      ["Shrinking Thief", "Ant-Man"], ["Blind Lawyer", "Daredevil"], ["Space Outlaw", "Star-Lord"],
      ["Walking Tree", "Groot"], ["Telepath", "Professor X"], ["Teen Hero", "Ms. Marvel"],
      ["Card-Throwing Thief", "Gambit"], ["Spymaster", "Nick Fury"],
    ],
    enemy: [
      ["Mad Titan", "Thanos"], ["Master of Magnetism", "Magneto"], ["God of Mischief", "Loki"],
      ["Monarch of Latveria", "Doctor Doom"], ["Kingpin of Crime", "Wilson Fisk"], ["Head of Hydra", "Red Skull"],
      ["Masked Goblin", "Green Goblin"], ["Living Symbiote", "Venom"], ["Rogue Robot", "Ultron"],
      ["Time Conqueror", "Kang"], ["Devourer of Worlds", "Galactus"], ["Assassin for Hire", "Bullseye"],
      ["Dread Lord", "Dormammu"], ["Hydra Scientist", "Arnim Zola"], ["Queen of Hel", "Hela"],
      ["Master of Disguise", "Chameleon"], ["Brainwashed Assassin", "Winter Soldier"], ["Dark Elf", "Malekith"],
      ["Armored Mercenary", "Taskmaster"], ["Mutant Geneticist", "Mr. Sinister"],
    ],
    object: [
      "The Tesseract", "Mjolnir", "The Infinity Gauntlet", "The Star-Spangled Shield", "Super-Soldier Serum",
      "The Eye of Agamotto", "A Chunk of Vibranium", "An Arc Reactor", "Cerebro", "The Darkhold",
      "The Book of Vishanti", "Pym Particles", "The Ultimate Nullifier", "The Casket of Winters", "The Heart-Shaped Herb",
      "The M'Kraan Crystal", "The Orb", "The Aether", "The Mind Stone", "A S.H.I.E.L.D. Hard Drive",
    ],
    place: [
      "Avengers Tower", "The Baxter Building", "Wakanda", "Asgard", "The Sanctum Sanctorum",
      "Hell's Kitchen", "The X-Mansion", "Latveria", "The Helicarrier", "Knowhere",
      "Genosha", "The Raft", "Madripoor", "Sakaar", "Attilan",
      "The Savage Land", "Titan", "The Negative Zone", "Muir Island", "Times Square",
    ],
  },

  situations: [
    // Act I: it begins.
    { difficulty: 5, pace: 2, damage: 1, act: 1, title: "The Break-In", text: "It begins at {place}, the night {object} is stolen from a locked vault. {ally+} glimpsed the thief: {enemy+}, gone in a flash of green smoke. Nobody believes a word.", question: "How do you get it back?",
      escalations: ["{object-} goes up for auction", "Police seal off {place-}"] },
    { difficulty: 5, pace: 1, damage: 1, act: 1, title: "A Favor Owed", text: "You first meet {ally+} at {place}, nursing a black eye. They owe {enemy} a favor, it falls due tonight, and they swear {object+} would square it twice over.", question: "How do you settle the favor?",
      escalations: ["{enemy-} sends the goons early", "{place-} goes into lockdown"] },
    { difficulty: 5, pace: 1, damage: 2, act: 1, title: "Blackout", text: "It starts with a blackout across {place+}. {ally} is trapped in a stalled train under the streets, and only {object+} can restart the grid. {enemy} has it, three blocks ahead.", question: "How do you get the power back?",
      escalations: ["{ally-} is running out of air", "{enemy-} smashes {object}"] },
    { difficulty: 5, pace: 2, damage: 1, act: 1, title: "The New Hero", text: "Everyone at {place} is talking about {ally}, the new hero who swears to carry {object+} to safety by sunrise. {enemy+} has sworn, just as loudly, that they never will.", question: "How do you see them safely there?",
      escalations: ["The bridge to {place-} collapses", "{ally-} loses their nerve"] },
    { difficulty: 6, pace: 3, damage: 2, act: 1, title: "Smuggler's Run", text: "Word reaches you that {enemy+} is shipping {object} through {place+} tonight, packed in crates of fish. {ally} wants it stopped before it reaches the city.", question: "How do you stop the shipment?",
      escalations: ["{object-} is already on the move", "{ally-} is spotted on the docks"] },

    // Act II: it gets worse (sometimes with a twist).
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "Hostage", text: "It gets worse. {enemy} holds {ally} at {place+}, behind lasers and locked doors. The demand: {object+}, delivered at midnight, by you alone. The clock is already running.", question: "How do you get {ally} out?",
      escalations: ["{enemy-} raises the price", "{ally-} tries to escape alone"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "Wrong Hands", text: "Now {enemy+} is tearing {place} apart, floor by floor, hunting for {object}. Only {ally+} knows where it is hidden, and they keep glancing at the one room nobody has searched.", question: "How do you get there first?",
      escalations: ["{object-} is found and carried off", "{place-} is blown open"] },
    { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Gala", text: "{ally+} is guest of honor at a gala at {place} tonight, which makes everything harder. {enemy} has an invitation, and means to ruin the night with {object+}, hidden among the gifts.", question: "How do you save the night?",
      escalations: ["{enemy-} arrives early, all smiles", "A storm cuts power to {place-}"] },
    { difficulty: 7, pace: 1, damage: 2, act: 2, title: "Secret Identity", text: "A twist: {ally} has been hiding a secret identity, and {object} proves it. Now {enemy+} has the proof locked in {place+}, and the whole city will know by morning.", question: "How do you protect the secret?",
      escalations: ["{ally-} is unmasked on live TV", "{object-} is copied and leaked"] },
    { difficulty: 7, pace: 3, damage: 3, act: 2, title: "Most Wanted", text: "Now {enemy+} has framed you, and your face is on every screen in {place}. {ally+} knows a way out through the old subway tunnels, but wants {object} for it.", question: "How do you clear your name?",
      escalations: ["Bounty hunters reach {place-}", "The price doubles: {object-} won't cover it"] },
    { difficulty: 7, pace: 3, damage: 3, act: 2, title: "The Setup", text: "{ally} begs you to meet at {place} after dark, and won't say why. It is a setup by {enemy+}, and the bait is {object+}, left out in plain sight. Who told them you would come?", question: "How do you turn the trap around?",
      escalations: ["The doors of {place-} seal behind you", "{ally-} was in on it"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "Outbreak", text: "Then a strange virus spreads out from {place+}, block by block. {ally} believes {object+} holds the cure. {enemy} says it is the cause, and the crowds are listening.", question: "How do you stop the outbreak?",
      escalations: ["{ally-} catches the virus", "{enemy-} whips up a mob"] },
    { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Deal", text: "At last {enemy+} makes you an offer: {object}, no strings, if you turn on {ally+} at {place} tomorrow. They add, kindly, that {ally} would do the same to you.", question: "What do you tell {enemy}?",
      escalations: ["{object-} changes hands without you", "Drones watch every exit of {place-}"] },
    { difficulty: 6, pace: 1, damage: 1, act: 2, title: "The Copy", text: "A twist: {object+} is a fake, built by {enemy} at {place} to fool the world. {ally+} has the real one, and is hunted by everyone who paid for the copy.", question: "How do you expose the fake?",
      escalations: ["{enemy-} buys off the press", "{place-} is closed to outsiders"] },
    { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Summit", text: "The stakes rise. {ally} is invited to a summit at {place+}, with world leaders and cameras everywhere. {enemy} will be there too, smiling, with {object+} in a briefcase.", question: "How do you stop {enemy}?",
      escalations: ["{enemy-} takes the leaders hostage", "{ally-} loses their temper on camera"] },

    // Act III: the twist and the climax.
    { difficulty: 7, pace: 3, damage: 3, act: 3, title: "Towering Inferno", text: "It ends in fire: {place+} is burning. {ally+} is still inside, refusing to leave without {object}. Across the street, {enemy} watches, and does not call for help.", question: "How do you get {ally} out?",
      escalations: ["The floor gives way under {object-}", "{enemy-} blocks the exits"] },
    { difficulty: 6, pace: 2, damage: 2, act: 3, title: "Old Teammates", text: "The last twist: {ally} and {enemy} were teammates once, before the mission that went wrong, and both still want {object+}. It all ends where it started, at {place+}.", question: "Whose side are you on?",
      escalations: ["{ally-} cuts a deal without you", "{enemy-} powers up"] },
    { difficulty: 7, pace: 3, damage: 3, act: 3, title: "Showdown", text: "It comes down to this: {enemy} challenges {ally+} to a fight at {place+} at dawn, and the winner takes {object}. {ally} has never lost. Then again, neither has {enemy}.", question: "How do you help {ally} win?",
      escalations: ["{enemy-} lands the first blow", "{object-} vanishes in the chaos"] },
    { difficulty: 6, pace: 1, damage: 2, act: 3, title: "The Legacy", text: "The final secret: {ally} is heir to {place}, and {object+} proves it. {enemy+} rules there now, with an army of robots and a council that disagrees.", question: "How do you win back {place}?",
      escalations: ["{ally-} is branded an impostor", "The records of {place-} are wiped"] },
    { difficulty: 7, pace: 2, damage: 3, act: 3, title: "Invasion", text: "The end comes from the sky. {enemy+} has surrounded {place+}, and {ally} holds the line with whoever is left standing. Without {object}, the shields fail by dawn.", question: "How do you stop the invasion?",
      escalations: ["{ally-} goes down hard", "{object-} is captured in transit"] },
  ],
};

// Equipment here is gear, spells and superpowers alike: anything you can bring to bear.
GEAR_SETS.marvel = [
  { like: "Longsword", name: "Uru Hammer", names: ["Cracked Hammer", "Uru Hammer", "Storm Hammer", "Thunder Hammer"], icon: "🔨" },
  { like: "Shortbow", name: "Trick Bow", names: ["Bent Bow", "Trick Bow", "Hawk Bow", "Arrow-Storm Bow"], icon: "🏹" },
  { like: "Storm Lantern", name: "Spider-Sense", names: ["Tingle", "Spider-Sense", "Danger Sense", "Precog Flash"], icon: "🕷️" },
  { like: "Grapnel & Rope", name: "Web-Shooters", names: ["Clogged Webs", "Web-Shooters", "Impact Webbing", "Stark Web-Shooters"], icon: "🕸️" },
  { like: "Shadow Cloak", name: "Invisibility", names: ["Flicker", "Invisibility", "Force-Field Veil", "Total Vanish"], icon: "👻" },
  { like: "Herald's Horn", name: "Sonic Scream", names: ["Hoarse Cry", "Sonic Scream", "Banshee Wail", "Shattering Cry"], icon: "🔊" },
  { like: "Old Almanac", name: "Mystic Arts", names: ["Fizzling Spell", "Mystic Bolt", "Crimson Bands", "Seven Rings"], icon: "🔮" },
  { like: "Oak Shield", name: "Round Shield", names: ["Dented Shield", "Round Shield", "Star Shield", "Vibranium Shield"], icon: "🛡️" },
  { like: "Fire Oil", name: "Repulsor", names: ["Sparking Glove", "Repulsor", "Twin Repulsors", "Unibeam"], icon: "🧤" },
  { like: "Lockpicks", name: "Shrinking", names: ["Wobbly Shrink", "Shrinking", "Pym Shrink", "Quantum Shrink"], icon: "🐜" },
];

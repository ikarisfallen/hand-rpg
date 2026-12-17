// The card set. Each square card has two sides:
//   face: a situation, whose text names roles with {ally} {enemy} {object} {place}
//   back: four edges, one named element of each type, in an order that varies by card.
// Swap this file for another theme.

const TYPES = ["ally", "enemy", "object", "place"];

const TYPE_INFO = {
  ally:   { label: "Ally",   color: "#3d8a57" },
  enemy:  { label: "Enemy",  color: "#b3402f" },
  object: { label: "Object", color: "#b5832a" },
  place:  { label: "Place",  color: "#3a6da6" },
};

// 24x24 icons, drawn in currentColor. Shape differs per type, not only colour.
const ICONS = {
  ally:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20.5S3.5 15.6 3 10.2C2.7 7 4.8 4.8 7.4 4.8c2 0 3.6 1.2 4.6 2.9 1-1.7 2.6-2.9 4.6-2.9 2.6 0 4.7 2.2 4.4 5.4-.5 5.4-9 10.3-9 10.3z"/></svg>',
  enemy:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M4 4l11 11M13.2 17.6l4.4-4.4M15.6 15.6l3.6 3.6"/><path d="M20 4L9 15M10.8 17.6l-4.4-4.4M8.4 15.6l-3.6 3.6"/></g></svg>',
  object:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4h10l4 5.5L12 21 3 9.5z"/><path d="M3 9.5h18M9 4l3 5.5L15 4M12 9.5V21" stroke="rgba(0,0,0,.28)" stroke-width="1.2" fill="none"/></svg>',
  place:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M1.5 20L9 6.5l4.2 7.4 2.6-4.1L22.5 20z"/></svg>',
};

// The six approaches, as in card-rpg. They sit in the card's four corners. Whichever edge is
// up is flanked by two corners, one + and one −, the way a concept pairs with a trouble.
const APPROACHES = [
  { icon: "💪", label: "Forceful" },
  { icon: "🧠", label: "Clever" },
  { icon: "🐢", label: "Careful" },
  { icon: "📢", label: "Flashy" },
  { icon: "⚡", label: "Quick" },
  { icon: "🕶️", label: "Sneaky" },
];

const NAMES = {
  // Allies and Enemies are [concept, name]. Objects and Places are just a name.
  ally: [
    ["Ferrywoman", "Old Mara"], ["Wandering Monk", "Brother Tamsin"], ["Tinker", "Kett"],
    ["Lamplighter's Daughter", "Nell"], ["Sellsword Captain", "Ysolde"], ["Stablehand", "Pell"],
    ["Grieving Widow", "Agna Harrow"], ["Bellringer", "Ollo"], ["Blind Cartographer", "Master Ebb"],
    ["Healer", "Sister Wren"], ["Hedge-Wizard", "Fenwick"], ["Runaway Noble", "Juno Ashgrove"],
    ["Miller's Twins", "Hob & Hester"], ["Village Smith", "Dag"], ["Exiled Lady", "Corriane"],
    ["Courier", "Rook"], ["Fortune-Teller", "Grandmother Sable"], ["Minstrel", "Ivo"],
    ["River Smuggler", "Tilda Brightwater"], ["Hermit", "Old Cobb"],
  ],
  enemy: [
    ["Corrupt Reeve", "Aldous Grey"], ["Witch of the Briars", "Mother Thorn"], ["Bandit Chief", "Salt-Jack"],
    ["Greedy Baron", "Hesk"], ["Fanatic Bishop", "Orrin the Pale"], ["Ancient Wyrm", "Sorrow"],
    ["Toll-Knight", "Sir Gavvel"], ["Mad Scholar", "Magister Vane"], ["Grave-Robber", "Lark Hollow"],
    ["Coven Mother", "Ninefold Meg"], ["Pirate Captain", "Drave"], ["Hound-Master", "Ashen Tom"],
    ["Usurper", "Lord Mallory Crane"], ["Haunted Count", "Lucan Vey"], ["Doomsayer", "Absalom Rust"],
    ["Poisoner", "Silk-Eyed Jenny"], ["Hangman", "Gallows Pike"], ["Bridge Troll", "Old Gnash"],
    ["Tax Collector", "Ferrin of Vell"], ["Master Thief", "Quill"],
  ],
  object: [
    "The Drowned Bell", "A Cracked Moonstone", "The Ferry Ledger", "A Silver Bridle",
    "The Saint's Finger", "A Sealed Letter", "The Iron Crown of Ost", "A Jar of Starlight",
    "The Last Seed", "A Map Drawn in Blood", "The Glass Key", "A Wolf-Tooth Charm",
    "The Weather Clock", "A Keg of Black Powder", "The Brass Heart", "The Book of Names",
    "The Bridal Veil", "A Chest of Debts", "The Hunter's Horn", "A Lamp That Never Dims",
  ],
  place: [
    "The Sunken Abbey", "Gallows Ford", "The Salt Market", "Thornwick Mill",
    "The Old Lighthouse", "The Bone Orchard", "Kingsbridge Gate", "The Hollow Oak",
    "Mire Chapel", "The Ninth Mile Inn", "The Cliffs of Ost", "The Toll Bridge",
    "The Frozen Lake", "The Rookery", "The Ash Fields", "The Lantern Quarter",
    "The Duke's Cellars", "Hangman's Wood", "The Low Docks", "The Shrine of Rains",
  ],
};

// Act 1 sets the scene, act 2 raises the tension (sometimes with a twist), act 3 is the twist
// and climax. The same Ally, Enemy and Object run through a whole story; the Place changes.
// Each situation has a difficulty to beat, a pace (your initiative must match it or they act first), and two escalations: a complication, and the approach it costs (−).
// In each situation's text two elements are marked + ({type+}): the approach in each one's own +
// corner helps. Each escalation names one of the other two elements with a − ({type-}): once it
// fires, the approach in that element's − corner hurts.
const SITUATIONS = [
  { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Ransom", text: "It gets worse. {enemy} holds {ally} in the cellars of {place+}, where every stair is watched. The note asks for one thing: {object+}, brought at moonrise, by you alone. The ink is still wet.", question: "How do you get {ally} out?",
    escalations: ["{enemy-} raises the price", "{ally-} tries to escape alone"] },
  { difficulty: 5, pace: 2, damage: 1, act: 1, title: "Stolen in the Night", text: "It begins at {place}, the night {object} goes missing. {ally+} saw who took it: {enemy+}, slipping out the back as the bells rang midnight. Nobody else believes a word of it.", question: "How do you get it back?",
    escalations: ["{object-} is sold on to a stranger", "The watch seal off {place-}"] },
  { difficulty: 5, pace: 1, damage: 1, act: 1, title: "A Debt Called In", text: "You first meet {ally+} at {place}, drinking too fast. They owe {enemy} far more than they admit, the debt falls due tonight, and they swear {object+} would settle it twice over.", question: "How do you settle the debt?",
    escalations: ["{enemy-} comes to collect early", "The doors of {place-} are locked from outside"] },
  { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Wrong Hands", text: "Now {enemy+} is tearing {place} apart, plank by plank, hunting for {object}. Only {ally+} knows where it is hidden, and they keep glancing at the one corner nobody has searched.", question: "How do you get there first?",
    escalations: ["{object-} is dug up and carried off", "{place-} is set alight to flush it out"] },
  { difficulty: 5, pace: 1, damage: 2, act: 1, title: "Fog on the Road", text: "It starts on the road to {place+}, where the fog comes down thick as wool and {ally} falls ill with fever. Only {object+} can break it, and {enemy} has it, three hours behind.", question: "How do you get the cure?",
    escalations: ["{ally-} gets worse by the hour", "{enemy-} smashes {object}"] },
  { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Wedding", text: "{ally+} is to be married at {place} at noon, which makes everything harder. {enemy} has an invitation, and means to ruin the day with {object+}, hidden among the gifts.", question: "How do you save the day?",
    escalations: ["{enemy-} arrives early, all smiles", "Rain floods {place-}"] },
  { difficulty: 7, pace: 1, damage: 2, act: 2, title: "Buried Truth", text: "Then the truth comes out: {object} proves {enemy} is a fraud, and it lies buried beneath {place+}, where the old tunnels shift. {ally+} will dig all night, if you keep watch.", question: "How do you keep the dig secret?",
    escalations: ["The ground caves in on {object-}", "{enemy-} spots the lantern light"] },
  { difficulty: 7, pace: 3, damage: 3, act: 2, title: "A Price on Your Head", text: "Now {enemy+} has nailed your face to every post in {place}, with a reward that would tempt a saint. {ally+} knows a way out through the drains, but wants {object} for it.", question: "How do you get out alive?",
    escalations: ["Bounty hunters reach {place-}", "The fee doubles: {object-} won't cover it"] },
  { difficulty: 5, pace: 2, damage: 1, act: 1, title: "The Pilgrim", text: "Everyone at the crossroads knows the tale: {ally} has sworn to carry {object+} to {place} on foot before the year turns. {enemy+} has sworn, just as loudly, that they will never arrive.", question: "How do you see them safely there?",
    escalations: ["The road to {place-} is washed out", "{ally-} loses heart and turns back"] },
  { difficulty: 7, pace: 3, damage: 3, act: 3, title: "Fire at Night", text: "It ends in fire: {place+} is burning. {ally+} is still inside, refusing to leave without {object}. Across the road, {enemy} watches, and does not call for help.", question: "How do you get {ally} out?",
    escalations: ["The roof falls on {object-}", "{enemy-} blocks the door"] },
  { difficulty: 6, pace: 2, damage: 2, act: 3, title: "Old Partners", text: "The last twist: {ally} and {enemy} were partners once, before the job that went wrong, and both still want {object+}. It all ends where it started, at {place+}.", question: "Whose side are you on?",
    escalations: ["{ally-} cuts a deal without you", "{enemy-} draws a knife"] },
  { difficulty: 7, pace: 3, damage: 3, act: 2, title: "The Trap", text: "{ally} begs you to meet at {place} after dark, and won't say why. It is a trap laid by {enemy+}, and the bait is {object+}, left out in plain sight. Who told them you would come?", question: "How do you turn the trap around?",
    escalations: ["The doors of {place-} are barred behind you", "{ally-} was in on it"] },
  { difficulty: 6, pace: 3, damage: 2, act: 1, title: "Contraband", text: "Word reaches you that {enemy+} is moving {object} through {place+} tonight, under fish and false floors. {ally} wants it stopped before it reaches the city, and has already paid you half.", question: "How do you stop the shipment?",
    escalations: ["{object-} is already on the move", "{ally-} loses their nerve"] },
  { difficulty: 7, pace: 3, damage: 3, act: 3, title: "The Duel", text: "It comes down to this: {enemy} challenges {ally+} to a duel at {place+} at dawn, and the winner takes {object}. {ally} has never lost a duel. They have never fought one either.", question: "How do you help {ally} win?",
    escalations: ["{enemy-} draws first blood", "{object-} vanishes from the judges' table"] },
  { difficulty: 6, pace: 1, damage: 2, act: 3, title: "The Lost Heir", text: "The final secret: {ally} is the rightful heir to {place}, and {object+} proves it. {enemy+} holds the place now, with a great many guards and lawyers who disagree.", question: "How do you win back {place}?",
    escalations: ["{ally-} is declared an impostor", "The records at {place-} go up in flames"] },
  { difficulty: 6, pace: 2, damage: 2, act: 2, title: "Plague Season", text: "Then sickness spreads out from {place+}, house by house. {ally} believes {object+} is the cure. {enemy} says it is the cause, and is gathering people who believe the same.", question: "How do you stop the sickness?",
    escalations: ["{ally-} falls sick", "{enemy-} raises a mob"] },
  { difficulty: 6, pace: 2, damage: 1, act: 2, title: "The Bargain", text: "At last {enemy+} makes you an offer: {object}, freely and with a smile, if you betray {ally+} at {place} tomorrow. They add, kindly, that {ally} would do the same to you.", question: "What do you tell {enemy}?",
    escalations: ["{object-} changes hands without you", "{place-} is watched from every window"] },
  { difficulty: 7, pace: 2, damage: 3, act: 3, title: "Under Siege", text: "The end comes with drums. {enemy+} has surrounded {place+}, and {ally} holds the walls with cooks and stable hands. Without {object}, the gates fall by dawn.", question: "How do you break the siege?",
    escalations: ["{ally-} is struck by an arrow", "{object-} is captured on the road"] },
  { difficulty: 6, pace: 1, damage: 1, act: 2, title: "The Forgery", text: "A twist: {object+} is a forgery, sold by {enemy} at {place} to queues of buyers. {ally+} has the real one, and is hunted by everyone who paid good money for the fake.", question: "How do you expose the fake?",
    escalations: ["{enemy-} bribes the judges", "{place-} is shut to strangers"] },
  { difficulty: 6, pace: 2, damage: 2, act: 2, title: "The Feast", text: "The stakes rise. {ally} is invited to a feast at {place+}, with music, candles and two hundred guests. {enemy} will be there too, smiling, with {object+} tucked under their coat.", question: "How do you stop {enemy}?",
    escalations: ["{enemy-} poisons the wine", "{ally-} makes a scene"] },
];

// Card sets. Each set brings its own names, 20 situations (5 Act I, 10 Act II, 5 Act III) and
// equipment (equipment.js). Sets in sets/ add themselves here; pick one or more to play, and
// their cards are mixed together (buildCards).
const CARD_SETS = {
  original: { label: "Original", names: NAMES, situations: SITUATIONS },
};

// Build the printed cards of the chosen sets. Each card's back gets one name of each type from
// its own set; the order of the four edges (top, right, bottom, left) differs from card to card.
// Ids run on across the sets.
function buildCards(keys) {
  const perms = [];
  const permute = (rest, acc) => {
    if (!rest.length) return perms.push(acc);
    rest.forEach((t, i) => permute(rest.filter((_, j) => j !== i), acc.concat(t)));
  };
  permute(TYPES, []);

  const cards = [];
  for (const key of keys) {
    const set = CARD_SETS[key];
    // Printed cards stay the same between visits, so approaches come from a fixed seed per set.
    let s = 20261215 + [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 0) * (key === "original" ? 0 : 1);
    const rand = (k) => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * k);
    };
    // Four different approaches for the corners, in order top-left, top-right, bottom-right,
    // bottom-left. Read with an edge on top, its left corner is its + and its right corner its −.
    const corners = () => {
      const pool = APPROACHES.slice();
      return [0, 1, 2, 3].map(() => ({ ...pool.splice(rand(pool.length), 1)[0] }));
    };

    const n = set.situations.length;
    const pick = { ally: (i) => i, enemy: (i) => (i * 3 + 1) % n, object: (i) => (i * 7 + 2) % n, place: (i) => (i * 9 + 4) % n };
    set.situations.forEach((s, i) => cards.push({
      id: cards.length,
      set: key,
      number: i + 1,
      title: s.title,
      // Act I opens a story, Act II (one or more) complicates it, Act III ends it.
      act: s.act,
      difficulty: s.difficulty,
      pace: s.pace,
      // What each hit deals: losing the initiative takes one before the result, a failure one more.
      damage: s.damage,
      // Upgrade points paid by every attempt. With upgrades costing the level you are at, 2 is
      // enough to raise a level-2 card; tools/sim.js tunes the difficulties around it.
      reward: s.reward ?? 2,
      text: s.text,
      question: s.question,
      plus: [...s.text.matchAll(/\{(\w+)\+\}/g)].map((m) => m[1]),
      escalations: s.escalations.map((text) => ({ text, minus: text.match(/\{(\w+)-\}/)[1] })),
      edges: perms[(i * 11 + 5) % 24].map((type) => {
        const v = set.names[type][pick[type](i)];
        return Array.isArray(v) ? { type, concept: v[0], name: v[1] } : { type, name: v };
      }),
      corners: corners(),
    }));
  }
  return cards;
}
let CARDS = buildCards(["original"]);

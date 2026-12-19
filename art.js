"use strict";

// Pictures for the elements, in the flat vector style of card-rpg: artFor(set, type, name)
// returns an <svg> drawn in a 100×100 box, the same every time for the same element.
//   people   card-rpg's portraits (art-people.js): the Original set and LOTR in its
//            Middle-earth style, Marvel in its comic-book style; CAST says who is a woman
//            and what kind of figure each named character is
//   beasts   dragons, spiders, trees, orcs, robots and the like, drawn here
//   objects  and places: a motif picked from words in the name

const ART = (() => {
  const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pickBy = (list, seed) => list[seed % list.length];
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  }
  const svg = (bg, body) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${body}</svg>`;

  // ---------- Who is who ----------
  // name: [woman, kind]; kind is a portrait kind (see art-people.js) or a beast below.
  const CAST = {
    // Original: Middle-earth figures without the elves
    "Old Mara": [1, "hobbit"], "Brother Tamsin": [0, "wizard"], "Kett": [0, "hobbit"], "Nell": [1, "hobbit"],
    "Ysolde": [1, "warrior"], "Pell": [0, "hobbit"], "Agna Harrow": [1, "hobbit"], "Ollo": [0, "hobbit"],
    "Master Ebb": [0, "wizard"], "Sister Wren": [1, "wizard"], "Fenwick": [0, "wizard"], "Juno Ashgrove": [1, "warrior"],
    "Hob & Hester": [0, "hobbit"], "Dag": [0, "dwarf"], "Corriane": [1, "warrior"], "Rook": [0, "warrior"],
    "Grandmother Sable": [1, "wizard"], "Ivo": [0, "hobbit"], "Tilda Brightwater": [1, "warrior"], "Old Cobb": [0, "wizard"],
    "Aldous Grey": [0, "warrior"], "Mother Thorn": [1, "wizard"], "Salt-Jack": [0, "warrior"], "Hesk": [0, "warrior"],
    "Orrin the Pale": [0, "wizard"], "Sorrow": [0, "dragon"], "Sir Gavvel": [0, "warrior"], "Magister Vane": [0, "wizard"],
    "Lark Hollow": [0, "hobbit"], "Ninefold Meg": [1, "wizard"], "Drave": [0, "warrior"], "Ashen Tom": [0, "warrior"],
    "Lord Mallory Crane": [0, "warrior"], "Lucan Vey": [0, "wraith"], "Absalom Rust": [0, "wizard"], "Silk-Eyed Jenny": [1, "hobbit"],
    "Gallows Pike": [0, "warrior"], "Old Gnash": [0, "troll"], "Ferrin of Vell": [0, "hobbit"], "Quill": [1, "hobbit"],
    // Lord of the Rings
    "Aragorn": [0, "warrior"], "Gandalf": [0, "wizard"], "Legolas": [0, "elf"], "Gimli": [0, "dwarf"], "Samwise": [0, "hobbit"],
    "Galadriel": [1, "elf"], "Elrond": [0, "elf"], "Treebeard": [0, "tree"], "Bombadil": [0, "hobbit"], "Éowyn": [1, "warrior"],
    "Faramir": [0, "warrior"], "Théoden": [0, "warrior"], "Butterbur": [0, "hobbit"], "Merry": [0, "hobbit"], "Pippin": [0, "hobbit"],
    "Gwaihir": [0, "eagle"], "Glorfindel": [0, "elf"], "Maggot": [0, "hobbit"], "Éomer": [0, "warrior"], "Arwen": [1, "elf"],
    "Sauron": [0, "eye"], "Saruman": [0, "wizard"], "Witch-king": [0, "wraith"], "Gollum": [0, "gollum"], "Shelob": [1, "spider"],
    "Gríma": [0, "hobbit"], "Uglúk": [0, "orc"], "Gorbag": [0, "orc"], "Shagrat": [0, "orc"], "The Mouth": [0, "wraith"],
    "Durin's Bane": [0, "demon"], "Khamûl": [0, "wraith"], "Bill Ferny": [0, "hobbit"], "Lotho": [0, "hobbit"],
    "Old Man Willow": [0, "tree"], "The Watcher": [0, "tentacles"], "Gothmog": [0, "orc"], "Grishnákh": [0, "orc"],
    "Denethor": [0, "warrior"], "Smaug": [0, "dragon"],
    // Marvel
    "Captain America": [0, "acrobat"], "Iron Man": [0, "armour"], "Thor": [0, "warrior"], "Spider-Man": [0, "acrobat"],
    "Black Widow": [1, "agent"], "Doctor Strange": [0, "mystic"], "Black Panther": [0, "acrobat"], "Wolverine": [0, "acrobat"],
    "Storm": [1, "energy"], "Hawkeye": [0, "agent"], "Captain Marvel": [1, "energy"], "Hulk": [0, "hulk"], "Ant-Man": [0, "tech"],
    "Daredevil": [0, "acrobat"], "Star-Lord": [0, "tech"], "Groot": [0, "tree"], "Professor X": [0, "scientist"],
    "Ms. Marvel": [1, "acrobat"], "Gambit": [0, "caped"], "Nick Fury": [0, "agent"],
    "Thanos": [0, "titan"], "Magneto": [0, "caped"], "Loki": [0, "warrior"], "Doctor Doom": [0, "armour"], "Wilson Fisk": [0, "agent"],
    "Red Skull": [0, "skull"], "Green Goblin": [0, "tech"], "Venom": [0, "symbiote"], "Ultron": [0, "robot"], "Kang": [0, "armour"],
    "Galactus": [0, "titan"], "Bullseye": [0, "acrobat"], "Dormammu": [0, "demon"], "Arnim Zola": [0, "robot"], "Hela": [1, "mystic"],
    "Chameleon": [0, "agent"], "Winter Soldier": [0, "agent"], "Malekith": [0, "warrior"], "Taskmaster": [0, "armour"], "Mr. Sinister": [0, "caped"],
  };

  // ---------- Beasts ----------
  const BEASTS = {
    dragon: () => svg("#5c2a2a", `<path d="M0 100 L0 78 Q20 70 34 80 L30 100 Z" fill="#2a1414"/>
      <path d="M58 30 Q80 6 98 18 Q86 24 84 40 Q96 36 100 48 Q84 52 76 62 Z" fill="#7a2020"/>
      <path d="M14 100 Q20 62 46 48 Q40 30 52 18 L58 24 L62 14 L66 26 Q78 30 80 44 Q74 54 62 54 Q56 64 60 100 Z" fill="#b23a2a"/>
      <path d="M52 18 L46 6 L56 14 Z M62 14 L64 2 L67 16 Z" fill="#e8d6a8"/><circle cx="70" cy="34" r="2.6" fill="#ffd54f"/>
      <path d="M80 44 Q90 46 94 52 Q86 54 78 50 Z" fill="#ff9a3c"/><path d="M30 76 Q38 70 46 76 M28 86 Q38 80 48 86" stroke="#7a2020" stroke-width="2" fill="none"/>`),
    spider: () => svg("#1f1d2b", `<g stroke="#0d0c12" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M44 56 L20 40 L8 56 M44 60 L16 62 L6 80 M46 64 L26 78 L20 96 M56 56 L80 40 L92 56 M56 60 L84 62 L94 80 M54 64 L74 78 L80 96"/></g>
      <ellipse cx="50" cy="72" rx="20" ry="18" fill="#2b2833"/><circle cx="50" cy="52" r="11" fill="#3a3644"/>
      <circle cx="46" cy="50" r="2.2" fill="#c6f04e"/><circle cx="54" cy="50" r="2.2" fill="#c6f04e"/><circle cx="43" cy="54" r="1.4" fill="#c6f04e"/><circle cx="57" cy="54" r="1.4" fill="#c6f04e"/>
      <path d="M40 72 Q50 80 60 72" stroke="#7a2e3a" stroke-width="2" fill="none"/>`),
    tree: () => svg("#3e4a2f", `<path d="M0 100 Q50 88 100 100 Z" fill="#2a3320"/>
      <path d="M38 100 L40 56 Q30 52 24 40 L30 38 Q36 48 42 48 L44 30 L50 30 L50 48 Q60 44 66 32 L72 36 Q64 50 56 56 L60 100 Z" fill="#6b4a2b"/>
      <circle cx="30" cy="28" r="16" fill="#4f7a3a"/><circle cx="52" cy="18" r="18" fill="#5f8f44"/><circle cx="72" cy="30" r="15" fill="#4f7a3a"/>
      <ellipse cx="45" cy="66" rx="2.4" ry="3.4" fill="#1a1208"/><ellipse cx="55" cy="66" rx="2.4" ry="3.4" fill="#1a1208"/><path d="M44 78 Q50 82 56 78" stroke="#3a2616" stroke-width="2" fill="none"/>`),
    tentacles: () => svg("#1d2f3a", `<path d="M0 74 Q50 66 100 74 L100 100 L0 100 Z" fill="#14303a"/>
      <g fill="none" stroke-linecap="round"><path d="M20 100 Q14 70 28 56 Q38 46 30 30" stroke="#4a7a5a" stroke-width="7"/>
      <path d="M50 100 Q56 74 46 54 Q40 38 54 22" stroke="#5a8a6a" stroke-width="8"/><path d="M78 100 Q86 74 74 60 Q66 50 76 36" stroke="#4a7a5a" stroke-width="7"/></g>
      <path d="M6 80 Q30 74 50 80 T96 80" stroke="#5fa0b8" stroke-width="1.5" fill="none"/>`),
    demon: (dark) => svg(dark ? "#1a0f24" : "#2a120c", `<path d="M0 100 L0 70 Q50 40 100 70 L100 100 Z" fill="${dark ? "#4a148c" : "#8a2a10"}" opacity=".6"/>
      <path d="M18 100 Q16 60 30 48 Q22 30 26 14 Q36 30 40 36 Q50 32 60 36 Q64 30 74 14 Q78 30 70 48 Q84 60 82 100 Z" fill="${dark ? "#2a1640" : "#3a1a10"}"/>
      <path d="M38 50 L46 54 L38 56 Z M62 50 L54 54 L62 56 Z" fill="#ffb300"/><path d="M42 66 Q50 72 58 66" stroke="#ffb300" stroke-width="2" fill="none"/>
      <path d="M30 40 Q20 30 24 16 M70 40 Q80 30 76 16" stroke="${dark ? "#7c4dff" : "#ff7a1a"}" stroke-width="3" fill="none"/>`),
    robot: () => svg("#263238", `<path d="M14 100 Q16 78 50 74 Q84 78 86 100 Z" fill="#78909c"/>
      <rect x="32" y="22" width="36" height="44" rx="10" fill="#b0bec5"/><rect x="36" y="38" width="28" height="9" rx="4" fill="#1b1b22"/>
      <rect x="39" y="40" width="8" height="5" rx="2" fill="#ff5252"/><rect x="53" y="40" width="8" height="5" rx="2" fill="#ff5252"/>
      <path d="M40 56 H60" stroke="#546e7a" stroke-width="2.5"/><path d="M50 22 V12" stroke="#90a4ae" stroke-width="2"/><circle cx="50" cy="10" r="2.5" fill="#ff5252"/>`),
    eagle: () => svg("#5b7189", `<circle cx="78" cy="24" r="10" fill="#f0e2b6" opacity=".6"/>
      <path d="M0 56 Q24 30 48 48 Q72 30 100 52 Q76 48 60 60 Q50 66 40 60 Q24 48 0 56 Z" fill="#4a2e1c"/>
      <path d="M40 60 Q50 54 60 60 L56 84 L44 84 Z" fill="#6b4a2b"/><circle cx="50" cy="46" r="7" fill="#d8c8a0"/>
      <path d="M53 46 L62 49 L53 51 Z" fill="#e3a43a"/><circle cx="51" cy="45" r="1.2" fill="#1a1a1a"/>`),
    troll: () => svg("#34433a", `<path d="M10 100 Q12 66 50 62 Q88 66 90 100 Z" fill="#5a6b4a"/>
      <ellipse cx="50" cy="42" rx="22" ry="20" fill="#7a8a62"/><ellipse cx="50" cy="48" rx="7" ry="6" fill="#6a7a52"/>
      <circle cx="42" cy="36" r="2.4" fill="#1a1a1a"/><circle cx="58" cy="36" r="2.4" fill="#1a1a1a"/>
      <path d="M38 56 Q50 62 62 56" stroke="#2a3320" stroke-width="2" fill="none"/><path d="M42 56 L44 61 L46 57 M54 57 L56 61 L58 56" fill="#efe6cf"/>`),
    eye: () => svg("#1a0f0a", `<path d="M44 100 L46 64 L54 64 L56 100 Z M40 70 L36 56 L46 62 Z M60 70 L64 56 L54 62 Z" fill="#2a1a12"/>
      <path d="M14 38 Q50 6 86 38 Q50 70 14 38 Z" fill="#ff6d00"/><path d="M22 38 Q50 16 78 38 Q50 60 22 38 Z" fill="#ffb300"/>
      <path d="M50 22 Q54 38 50 54 Q46 38 50 22 Z" fill="#1a0f0a"/>`),
    wraith: () => svg("#2a2a35", `<path d="M14 100 Q18 50 30 30 Q40 14 50 14 Q60 14 70 30 Q82 50 86 100 Z" fill="#121216"/>
      <path d="M32 40 Q50 24 68 40 L64 62 Q50 70 36 62 Z" fill="#050507"/><circle cx="44" cy="48" r="1.8" fill="#bfe4ff" opacity=".8"/><circle cx="56" cy="48" r="1.8" fill="#bfe4ff" opacity=".8"/>
      <path d="M36 22 L40 30 L44 18 L50 28 L56 18 L60 30 L64 22 L66 34 L34 34 Z" fill="#8d939a"/>`),
    gollum: () => svg("#2f3e3a", `<path d="M20 100 Q22 76 50 72 Q78 76 80 100 Z" fill="#a0a08a"/>
      <ellipse cx="50" cy="46" rx="18" ry="20" fill="#b8b8a0"/><path d="M28 40 L18 32 L30 46 Z M72 40 L82 32 L70 46 Z" fill="#a0a08a"/>
      <ellipse cx="42" cy="44" rx="5.5" ry="6" fill="#e8f0ff"/><ellipse cx="58" cy="44" rx="5.5" ry="6" fill="#e8f0ff"/><circle cx="42" cy="45" r="3" fill="#3a6aa0"/><circle cx="58" cy="45" r="3" fill="#3a6aa0"/>
      <path d="M42 58 Q50 62 58 58" stroke="#5a5a4a" stroke-width="1.5" fill="none"/><path d="M40 28 Q44 24 46 30 M54 30 Q56 24 60 28" stroke="#5a5a4a" stroke-width="1" fill="none"/>`),
    orc: () => svg("#3a3a2a", `<path d="M10 100 Q12 72 50 68 Q88 72 90 100 Z" fill="#3a3530"/><path d="M24 84 H76" stroke="#6b6158" stroke-width="3"/>
      <ellipse cx="50" cy="44" rx="17" ry="19" fill="#6b7a4a"/><path d="M32 36 Q50 16 68 36 L66 30 Q50 18 34 30 Z" fill="#2a2620"/>
      <path d="M38 42 L46 44 L38 46 Z M62 42 L54 44 L62 46 Z" fill="#ffd54f"/><path d="M42 56 Q50 60 58 56" stroke="#2a3320" stroke-width="2" fill="none"/>
      <path d="M43 58 L44 52 L46 58 Z M54 58 L56 52 L57 58 Z" fill="#efe6cf"/>`),
    symbiote: () => svg("#1565c0", `<path d="M10 100 Q12 70 50 66 Q88 70 90 100 Z" fill="#0d0d12"/><path d="M40 70 Q50 86 60 70 Q62 82 50 92 Q38 82 40 70 Z" fill="#f4f1ea"/>
      <ellipse cx="50" cy="40" rx="20" ry="22" fill="#0d0d12"/><path d="M32 36 Q38 24 48 38 Q40 42 32 36 Z M68 36 Q62 24 52 38 Q60 42 68 36 Z" fill="#f4f1ea"/>
      <path d="M36 50 Q50 64 64 50 Q50 58 36 50 Z" fill="#f4f1ea"/>`),
    titan: () => svg("#6a1b9a", `<path d="M0 100 L20 60 L50 70 L80 60 L100 100 Z" fill="#fff" opacity=".12"/>
      <path d="M8 100 Q10 70 50 66 Q90 70 92 100 Z" fill="#3949ab"/><rect x="38" y="58" width="24" height="12" fill="#7e57c2"/>
      <path d="M30 44 Q30 18 50 18 Q70 18 70 44 L66 60 Q50 66 34 60 Z" fill="#7e57c2"/><path d="M30 44 Q30 18 50 18 Q70 18 70 44 L64 36 Q50 30 36 36 Z" fill="#f9a825"/>
      <path d="M40 48 Q44 46 46 48 M54 48 Q56 46 60 48" stroke="#2a1640" stroke-width="2"/><path d="M40 56 H60 M44 60 H56" stroke="#4a2f6b" stroke-width="1.5"/>`),
    hulk: () => svg("#2e7d32", `<path d="M0 100 Q4 62 50 58 Q96 62 100 100 Z" fill="#4caf50"/><path d="M24 100 Q30 80 50 78 Q70 80 76 100" fill="#6a1b9a"/>
      <ellipse cx="50" cy="40" rx="17" ry="18" fill="#66bb6a"/><path d="M33 34 Q34 20 50 20 Q66 20 67 34 Q60 26 50 28 Q40 26 33 34 Z" fill="#141010"/>
      <path d="M40 38 L46 40 M60 38 L54 40" stroke="#1b3a1c" stroke-width="2"/><path d="M42 50 Q50 46 58 50" stroke="#1b3a1c" stroke-width="2" fill="none"/>`),
    skull: () => svg("#c62828", `<path d="M10 100 Q12 72 50 68 Q88 72 90 100 Z" fill="#2a2a2a"/><path d="M44 70 H56 L58 100 H42 Z" fill="#111"/>
      <path d="M32 40 Q32 20 50 20 Q68 20 68 40 Q68 52 62 56 L60 64 H40 L38 56 Q32 52 32 40 Z" fill="#e53935"/>
      <path d="M38 38 Q42 34 47 39 Q43 46 38 38 Z M62 38 Q58 34 53 39 Q57 46 62 38 Z" fill="#3a0a0a"/><path d="M48 50 L50 46 L52 50 Z" fill="#3a0a0a"/>
      <path d="M42 58 V64 M46 58 V64 M50 58 V64 M54 58 V64 M58 58 V64" stroke="#3a0a0a" stroke-width="1"/>`),
  };

  function person(set, name) {
    const [woman, kind] = CAST[name] || [hash(name) % 2, null];
    if (kind && BEASTS[kind]) return BEASTS[kind](set === "marvel");
    const style = set === "marvel" ? "marvel" : "lotr";
    const { bg, svg: body } = makePortraits.drawOne(style, !!woman, hash(name), kind);
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${body}</svg>`;
  }

  // ---------- Objects ----------
  // [pattern, draw(colour)]; the first pattern that fits the name wins.
  const GOLD = "#e3b341", STEEL = "#c0c6ce", GLOW = "#bfe4ff";
  const OBJECTS = [
    [/ring\b/i, () => `<circle cx="50" cy="54" r="20" fill="none" stroke="${GOLD}" stroke-width="8"/><circle cx="50" cy="54" r="20" fill="none" stroke="#fff4c2" stroke-width="1.5" opacity=".6"/>`],
    [/gauntlet/i, () => `<path d="M34 92 V56 Q34 46 40 46 V24 Q40 20 44 20 Q48 20 48 24 V44 V18 Q48 14 52 14 Q56 14 56 18 V44 V22 Q56 18 60 18 Q64 18 64 22 V46 V30 Q64 26 68 26 Q72 26 72 30 V62 Q72 76 64 82 V92 Z" fill="${GOLD}"/>
      ${["#e53935", "#1e88e5", "#8e24aa", "#43a047", "#fb8c00"].map((c, i) => `<circle cx="${[44, 52, 60, 68, 52][i]}" cy="${[30, 26, 30, 36, 62][i]}" r="3" fill="${c}"/>`).join("")}`],
    [/bell/i, () => `<path d="M50 18 Q32 20 30 52 L24 70 H76 L70 52 Q68 20 50 18 Z" fill="#b08d57"/><circle cx="50" cy="76" r="6" fill="#8a6d3b"/><path d="M30 70 H70" stroke="#d9c08a" stroke-width="2"/><path d="M20 84 Q50 92 80 84" stroke="#5fa0b8" stroke-width="2.5" fill="none"/>`],
    [/tesseract|cube/i, () => `<path d="M50 18 L78 32 V66 L50 80 L22 66 V32 Z" fill="#42a5f5" opacity=".85"/><path d="M50 18 L78 32 L50 46 L22 32 Z" fill="#90caf9"/><path d="M50 46 V80" stroke="#e3f2fd" stroke-width="1.5"/><path d="M36 40 L64 40 L64 60 L36 60 Z" fill="none" stroke="#e3f2fd" stroke-width="1"/>`],
    [/orb|palant|aether|mind stone|crystal|moonstone|stone|gem|elessar|evenstar|starlight|arkenstone/i, (n) => {
      const c = /mind/i.test(n) ? "#fdd835" : /aether/i.test(n) ? "#e53935" : /palant|orb\b/i.test(n) ? "#5e35b1" : /elessar|evenstar/i.test(n) ? "#81c784" : /starlight|arken|moon/i.test(n) ? "#e3f2fd" : "#4fc3f7";
      return `<circle cx="50" cy="52" r="30" fill="${c}" opacity=".25"/><path d="M50 20 L70 44 L50 84 L30 44 Z" fill="${c}"/><path d="M30 44 H70 M50 20 L42 44 L50 84 L58 44 Z" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>${/jar/i.test(n) ? `<rect x="30" y="16" width="40" height="10" rx="3" fill="#8a6d3b"/>` : ""}`;
    }],
    [/book|ledger|darkhold|vishanti/i, (n) => {
      const c = /dark/i.test(n) ? "#3a1a10" : /red/i.test(n) ? "#a83232" : /ledger/i.test(n) ? "#5a4a2e" : "#3b4a63";
      return `<path d="M20 30 Q35 24 50 30 Q65 24 80 30 V78 Q65 72 50 78 Q35 72 20 78 Z" fill="#efe3c8"/><path d="M16 32 V82 Q33 76 50 82 Q67 76 84 82 V32" fill="none" stroke="${c}" stroke-width="6"/><path d="M50 30 V78" stroke="#b9a77d" stroke-width="1.5"/>
        <path d="M26 40 H44 M26 48 H44 M26 56 H40 M56 40 H74 M56 48 H74 M56 56 H70" stroke="#b9a77d" stroke-width="1.5"/>`;
    }],
    [/letter|hard drive|drive/i, (n) => /drive/i.test(n)
      ? `<rect x="24" y="28" width="52" height="44" rx="5" fill="#37474f"/><rect x="30" y="34" width="40" height="22" rx="3" fill="#263238"/><circle cx="50" cy="45" r="8" fill="none" stroke="${STEEL}" stroke-width="2"/><path d="M44 45 L56 45 M50 39 L50 51" stroke="${STEEL}" stroke-width="1.5"/><rect x="34" y="62" width="10" height="4" fill="#4caf50"/>`
      : `<path d="M18 30 H82 V74 H18 Z" fill="#efe3c8"/><path d="M18 30 L50 56 L82 30" fill="none" stroke="#b9a77d" stroke-width="2"/><circle cx="50" cy="58" r="7" fill="#a83232"/>`],
    [/crown|sceptre/i, (n) => /sceptre/i.test(n)
      ? `<path d="M48 30 H52 V90 H48 Z" fill="${GOLD}"/><circle cx="50" cy="24" r="9" fill="${GOLD}"/><circle cx="50" cy="24" r="4" fill="#4fc3f7"/>`
      : `<path d="M22 72 L18 34 L34 50 L50 26 L66 50 L82 34 L78 72 Z" fill="${/iron/i.test(n) ? "#7a7f86" : GOLD}"/><rect x="22" y="68" width="56" height="10" fill="${/iron/i.test(n) ? "#5a5f66" : "#c9962e"}"/><circle cx="50" cy="56" r="4" fill="#e53935"/>`],
    [/jar|vial|phial|serum|particles|herb|seed|bread|lembas|nullifier/i, (n) => {
      if (/bread|lembas/i.test(n)) return `<path d="M22 60 L50 40 L80 56 L52 78 Z" fill="#e8d6a8"/><path d="M22 60 L52 78 L52 84 L22 66 Z" fill="#c9b27a"/><path d="M30 58 L56 44 M38 64 L64 50" stroke="#c9b27a" stroke-width="1.5"/><path d="M60 44 Q74 38 80 48" fill="#66bb6a"/>`;
      if (/herb|seed/i.test(n)) return `<path d="M50 88 V52" stroke="#5a8a3a" stroke-width="3"/><path d="M50 60 Q30 54 30 36 Q48 38 50 60 Z M50 54 Q70 46 72 30 Q52 32 50 54 Z" fill="${/heart/i.test(n) ? "#8e24aa" : "#66bb6a"}"/><ellipse cx="50" cy="88" rx="12" ry="4" fill="#6b4a2b"/>`;
      if (/nullifier/i.test(n)) return `<rect x="28" y="40" width="44" height="20" rx="6" fill="#455a64"/><path d="M72 46 H86 M72 54 H86" stroke="${STEEL}" stroke-width="3"/><circle cx="40" cy="50" r="5" fill="#ff5252"/><rect x="50" y="46" width="16" height="8" rx="2" fill="#263238"/>`;
      const c = /phial|starlight/i.test(n) ? GLOW : /serum/i.test(n) ? "#42a5f5" : /particles/i.test(n) ? "#e53935" : "#ce93d8";
      return `<circle cx="50" cy="56" r="30" fill="${c}" opacity=".22"/><rect x="42" y="16" width="16" height="10" rx="2" fill="#8a6d3b"/><path d="M44 26 V38 Q30 46 30 62 Q30 82 50 82 Q70 82 70 62 Q70 46 56 38 V26 Z" fill="#eef6fb" opacity=".55"/><path d="M33 60 Q50 54 67 60 Q68 80 50 80 Q32 80 33 60 Z" fill="${c}"/>`;
    }],
    [/map/i, (n) => `<path d="M16 26 L38 20 L62 28 L84 22 V76 L62 82 L38 74 L16 80 Z" fill="#e8d6a8"/><path d="M38 20 V74 M62 28 V82" stroke="#c9b27a" stroke-width="1.5"/>
      <path d="M24 64 Q36 44 50 56 T76 38" stroke="${/blood/i.test(n) ? "#a83232" : "#6b4a2b"}" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/><path d="M70 34 L78 42 M78 34 L70 42" stroke="#a83232" stroke-width="2.5"/>`],
    [/key/i, (n) => { const c = /glass/i.test(n) ? GLOW : /orthanc/i.test(n) ? "#3a3a44" : GOLD;
      return `<circle cx="34" cy="50" r="14" fill="none" stroke="${c}" stroke-width="7"/><path d="M48 50 H86 M74 50 V62 M82 50 V60" stroke="${c}" stroke-width="7"/>${/keys/i.test(n) ? `<circle cx="34" cy="50" r="14" fill="none" stroke="${c}" stroke-width="3" transform="translate(8 14)"/>` : ""}`; }],
    [/charm|tooth|finger|relic/i, (n) => /finger/i.test(n)
      ? `<rect x="26" y="40" width="48" height="36" rx="4" fill="${GOLD}"/><path d="M26 40 L50 22 L74 40 Z" fill="#c9962e"/><rect x="34" y="46" width="32" height="24" rx="3" fill="#efe3c8" opacity=".8"/><path d="M40 60 Q50 52 60 56" stroke="#c9b27a" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M30 22 Q50 50 70 22" stroke="#8a6d3b" stroke-width="2" fill="none"/><path d="M42 40 Q50 90 58 40 Q50 46 42 40 Z" fill="#efe6cf"/><circle cx="50" cy="40" r="4" fill="#8a6d3b"/>`],
    [/clock/i, () => `<circle cx="50" cy="52" r="30" fill="#b08d57"/><circle cx="50" cy="52" r="24" fill="#efe3c8"/><path d="M50 52 V34 M50 52 L62 58" stroke="#2b2118" stroke-width="3" stroke-linecap="round"/><path d="M30 26 Q38 14 50 22 M70 26 Q62 14 50 22" stroke="#5fa0b8" stroke-width="2" fill="none"/>`],
    [/keg|powder/i, () => `<path d="M30 26 Q50 20 70 26 Q76 52 70 78 Q50 84 30 78 Q24 52 30 26 Z" fill="#8a5a2b"/><path d="M27 40 Q50 46 73 40 M27 64 Q50 70 73 64" stroke="#3a3a3a" stroke-width="4" fill="none"/><path d="M50 22 Q56 10 66 12" stroke="#c9b27a" stroke-width="2" fill="none"/><circle cx="67" cy="11" r="3" fill="#ff9a3c"/>`],
    [/heart|reactor/i, (n) => /reactor/i.test(n)
      ? `<circle cx="50" cy="52" r="32" fill="${GLOW}" opacity=".25"/><circle cx="50" cy="52" r="22" fill="#455a64"/><circle cx="50" cy="52" r="15" fill="${GLOW}"/><circle cx="50" cy="52" r="7" fill="#fff"/><path d="M50 30 V37 M50 67 V74 M28 52 H35 M65 52 H72" stroke="#90a4ae" stroke-width="3"/>`
      : `<path d="M50 80 L22 50 Q12 36 26 26 Q40 18 50 32 Q60 18 74 26 Q88 36 78 50 Z" fill="#b08d57"/><circle cx="42" cy="44" r="5" fill="none" stroke="#7a5a2a" stroke-width="2"/><circle cx="58" cy="50" r="4" fill="none" stroke="#7a5a2a" stroke-width="2"/>`],
    [/veil|cloak|coat|mail|bridle/i, (n) => {
      if (/mail|coat/i.test(n)) return `<path d="M30 22 L42 18 Q50 26 58 18 L70 22 L82 40 L72 46 L70 84 H30 L28 46 L18 40 Z" fill="#dfe6ee"/>${Array.from({ length: 6 }, (_, r) => `<path d="M32 ${32 + r * 9} H68" stroke="#a7b3c0" stroke-width="1" stroke-dasharray="2 2"/>`).join("")}`;
      if (/bridle/i.test(n)) return `<path d="M30 24 Q50 14 70 24 L66 70 Q50 80 34 70 Z" fill="none" stroke="${STEEL}" stroke-width="5"/><circle cx="34" cy="70" r="6" fill="none" stroke="${STEEL}" stroke-width="4"/><circle cx="66" cy="70" r="6" fill="none" stroke="${STEEL}" stroke-width="4"/>`;
      const c = /elven/i.test(n) ? "#5a7a4a" : "#f4f1ea";
      return `<path d="M50 16 Q30 18 24 46 L16 88 Q50 80 84 88 L76 46 Q70 18 50 16 Z" fill="${c}" opacity=".95"/><path d="M50 16 V84 M36 24 L28 86 M64 24 L72 86" stroke="${shade(c, -0.15)}" stroke-width="1.2"/>${/elven/i.test(n) ? `<path d="M46 24 L50 18 L54 24 L50 30 Z" fill="#81c784"/>` : ""}`;
    }],
    [/chest|box|casket/i, (n) => { const c = /winter/i.test(n) ? "#90caf9" : /earth/i.test(n) ? "#8a6d3b" : "#6b4a2b";
      return `<path d="M22 44 Q22 28 50 28 Q78 28 78 44 Z" fill="${shade(c, 0.12)}"/><rect x="22" y="44" width="56" height="34" rx="3" fill="${c}"/><path d="M22 44 H78" stroke="${GOLD}" stroke-width="3"/><rect x="45" y="44" width="10" height="12" rx="2" fill="${GOLD}"/>${/debt/i.test(n) ? `<circle cx="34" cy="26" r="4" fill="${GOLD}"/><circle cx="66" cy="24" r="4" fill="${GOLD}"/>` : ""}`; }],
    [/horn/i, () => `<path d="M18 30 Q30 74 76 70 L84 56 Q42 60 30 26 Z" fill="#e8d6a8"/><path d="M76 70 L86 54 L90 70 Z" fill="${GOLD}"/><path d="M34 46 L40 42 M48 56 L52 50 M62 62 L64 56" stroke="${GOLD}" stroke-width="3"/>`],
    [/lamp|lantern/i, () => `<circle cx="50" cy="54" r="32" fill="#ffd54f" opacity=".25"/><path d="M38 30 H62 L58 24 H42 Z" fill="#3a3a3a"/><rect x="38" y="30" width="24" height="36" rx="3" fill="#ffe082" opacity=".9"/><path d="M38 30 V66 M62 30 V66" stroke="#3a3a3a" stroke-width="3"/><rect x="36" y="66" width="28" height="6" rx="2" fill="#3a3a3a"/><path d="M50 24 Q50 14 58 14" stroke="#3a3a3a" stroke-width="2.5" fill="none"/><path d="M50 40 Q56 50 50 58 Q44 50 50 40 Z" fill="#ff9a3c"/>`],
    [/hammer|mjolnir/i, () => `<rect x="47" y="40" width="7" height="48" rx="2" fill="#6b4a2b"/><rect x="26" y="20" width="48" height="26" rx="3" fill="#90a4ae"/><path d="M26 33 H74" stroke="#cfd8dc" stroke-width="2"/><path d="M46 88 Q50 96 54 88" stroke="#6b4a2b" stroke-width="2" fill="none"/>`],
    [/shield/i, () => `<circle cx="50" cy="52" r="32" fill="#c62828"/><circle cx="50" cy="52" r="24" fill="#eeeeee"/><circle cx="50" cy="52" r="16" fill="#c62828"/><circle cx="50" cy="52" r="10" fill="#1565c0"/><path d="M50 44 L52 50 L58 50 L53 54 L55 60 L50 56 L45 60 L47 54 L42 50 L48 50 Z" fill="#fff"/>`],
    [/eye|agamotto/i, () => `<circle cx="50" cy="52" r="26" fill="${GOLD}"/><path d="M28 52 Q50 32 72 52 Q50 72 28 52 Z" fill="#2e7d32"/><circle cx="50" cy="52" r="8" fill="#a5d6a7"/><path d="M50 20 V26 M50 78 V84" stroke="${GOLD}" stroke-width="4"/>`],
    [/cerebro|helmet/i, () => `<path d="M24 60 Q24 24 50 24 Q76 24 76 60 Z" fill="#b0bec5"/><path d="M24 60 H76" stroke="#78909c" stroke-width="5"/><path d="M50 24 V12 M36 28 L28 16 M64 28 L72 16" stroke="#78909c" stroke-width="2"/><circle cx="50" cy="40" r="5" fill="#42a5f5"/>`],
    [/rope/i, () => `<ellipse cx="50" cy="56" rx="28" ry="20" fill="none" stroke="#d8c8a0" stroke-width="7"/><ellipse cx="50" cy="56" rx="16" ry="11" fill="none" stroke="#d8c8a0" stroke-width="6"/><path d="M76 60 Q84 78 74 88" stroke="#d8c8a0" stroke-width="5" fill="none"/>`],
    [/vibranium|chunk/i, () => `<path d="M24 70 L32 38 L56 26 L76 44 L72 72 L44 80 Z" fill="#5e35b1"/><path d="M32 38 L50 52 L56 26 M50 52 L72 72 M50 52 L44 80" stroke="#b39ddb" stroke-width="1.5"/><circle cx="50" cy="52" r="30" fill="#b39ddb" opacity=".15"/>`],
    [/sword|blade|sting|andúril|narsil|shards/i, (n) => { const c = /morgul/i.test(n) ? "#7a8a9a" : /sting|elven/i.test(n) ? GLOW : STEEL;
      return /shards/i.test(n)
        ? `<path d="M30 80 L46 46 L52 50 L38 84 Z M50 42 L62 20 L68 24 L56 46 Z" fill="${c}"/><path d="M22 84 L36 74 M28 92 L40 78" stroke="${GOLD}" stroke-width="5"/>`
        : `<path d="M48 14 L52 14 L54 70 L46 70 Z" fill="${c}"/><path d="M50 14 V68" stroke="#fff" stroke-width="1" opacity=".6"/><rect x="34" y="70" width="32" height="6" rx="2" fill="${GOLD}"/><rect x="47" y="76" width="6" height="14" fill="#5a3a1e"/><circle cx="50" cy="92" r="4" fill="${GOLD}"/>`; }],
  ];
  const OBJ_BG = ["#3b4a63", "#4a3566", "#34433a", "#5c2a2a", "#2c3e57", "#3f6e6a", "#6b5636", "#4d4d4d"];
  function object(set, name) {
    const h = hash(name);
    const hit = OBJECTS.find(([re]) => re.test(name));
    const body = hit ? hit[1](name) : `<circle cx="50" cy="52" r="22" fill="${GOLD}"/>`;
    return svg(pickBy(OBJ_BG, h), `<circle cx="50" cy="52" r="40" fill="#fff" opacity=".07"/>${body}`);
  }

  // ---------- Places ----------
  // A sky, a ground line and a landmark.
  const SKIES = {
    day: ["#8fb8d8", "#b7d3e6"], dusk: ["#c46a4a", "#e8a86a"], night: ["#1d2b4a", "#2e4068"], storm: ["#4a5566", "#6a7586"],
    fire: ["#5c1a10", "#b23a1a"], cosmic: ["#2a1640", "#6a1b9a"], cave: ["#1a1612", "#2a241e"], mist: ["#7a8a8a", "#a8b4b0"],
  };
  const ground = (c) => `<path d="M0 78 Q30 72 60 76 T100 74 V100 H0 Z" fill="${c}"/>`;
  const water = (c = "#3a6a8a") => `<rect y="74" width="100" height="26" fill="${c}"/><path d="M8 82 H26 M40 88 H62 M72 80 H92" stroke="#bfe4ff" stroke-width="1.5" opacity=".6"/>`;
  const trees = (c, n = 5) => Array.from({ length: n }, (_, i) => { const x = 8 + i * (84 / (n - 1)); const h = 18 + ((i * 7) % 3) * 6; return `<path d="M${x} ${78 - h} L${x + 9} 80 H${x - 9} Z" fill="${c}"/>`; }).join("");
  const PLACES = [
    [/lighthouse/i, "dusk", () => water() + `<path d="M44 74 L47 30 H55 L58 74 Z" fill="#efe6cf"/><path d="M45 44 H57 M46 58 H56" stroke="#a83232" stroke-width="4"/><rect x="44" y="22" width="14" height="9" fill="#ffd54f"/><path d="M42 22 L51 14 L60 22 Z" fill="#a83232"/><path d="M58 26 L96 16 V36 Z" fill="#ffd54f" opacity=".35"/>`],
    [/abbey|chapel|shrine|temple|sanctum/i, "mist", (n) => (/sunken|mire/i.test(n) ? water("#4a6a5a") : ground("#4a5a3a")) + `<path d="M30 76 V44 L44 32 L58 44 V76 Z" fill="#8a8178"/><path d="M58 76 V24 L65 14 L72 24 V76 Z" fill="#9a9188"/><path d="M40 76 V58 Q44 52 48 58 V76 Z M62 40 Q65 36 68 40 V48 H62 Z" fill="#2a2420"/>`],
    [/ford|river|marsh|lake|docks|havens|raft|muir|genosha/i, "day", (n) => {
      const sea = /frozen/i.test(n) ? "#cfe3ee" : /marsh|mire/i.test(n) ? "#4a5a3a" : "#3a6a8a";
      if (/raft/i.test(n)) return water("#2a4a6a") + `<rect x="26" y="46" width="48" height="28" fill="#5a6470"/><rect x="34" y="34" width="10" height="12" fill="#4a535e"/><path d="M30 54 H70 M30 62 H70" stroke="#3a424c" stroke-width="2"/>`;
      if (/havens|docks/i.test(n)) return water(sea) + `<path d="M30 70 Q50 80 72 70 L68 62 H34 Z" fill="#efe6cf"/><path d="M50 62 V26 M50 28 Q68 40 50 56" fill="#f4f1ea" stroke="#efe6cf" stroke-width="2"/>`;
      return water(sea) + `<path d="M0 74 Q20 62 40 70 L36 76 H0 Z" fill="#4a5a3a"/>${/frozen/i.test(n) ? `<path d="M50 80 L60 84 M66 90 L74 86" stroke="#fff" stroke-width="1.5"/>` : `<path d="M70 74 V56 M74 74 V60 M78 74 V58" stroke="#5a7a3a" stroke-width="2"/>`}`;
    }],
    [/market|quarter|kitchen|square|city|madripoor|times/i, "night", (n) => `<rect y="80" width="100" height="20" fill="#1a1a22"/>${[[6, 40], [20, 26], [34, 46], [50, 20], [66, 36], [80, 28]].map(([x, h]) => `<rect x="${x}" y="${80 - h - 14}" width="14" height="${h + 14}" fill="#2a2a38"/>${Array.from({ length: 3 }, (_, k) => `<rect x="${x + 3}" y="${80 - h - 8 + k * 9}" width="3" height="4" fill="#ffd54f"/><rect x="${x + 8}" y="${80 - h - 4 + k * 9}" width="3" height="4" fill="#ffd54f" opacity=".7"/>`).join("")}`).join("")}`],
    [/mill/i, "day", () => ground("#6b8a4a") + `<path d="M40 78 L44 46 H58 L62 78 Z" fill="#b08d57"/><path d="M38 46 L51 34 L64 46 Z" fill="#7a3a2a"/><g transform="translate(51 42)" stroke="#5a3a1e" stroke-width="3"><path d="M-22 -22 L22 22 M22 -22 L-22 22"/></g>`],
    [/orchard|wood|forest|oak|fangorn|lórien|lothl|savage/i, "mist", (n) => ground("#2f4a2a") + (/oak/i.test(n)
      ? `<path d="M44 78 L46 48 H54 L56 78 Z" fill="#5a3a1e"/><circle cx="50" cy="38" r="24" fill="#3f6a3a"/><ellipse cx="50" cy="66" rx="4" ry="7" fill="#1a1208"/>`
      : /lórien|lothl/i.test(n) ? `${[20, 50, 80].map((x) => `<rect x="${x - 3}" y="20" width="6" height="60" fill="#d8d0b8"/><circle cx="${x}" cy="22" r="14" fill="#e3c35a"/>`).join("")}`
      : /savage/i.test(n) ? `<path d="M62 78 L74 30 L86 78 Z" fill="#5a4a3a"/><path d="M74 30 Q72 22 78 16" stroke="#aaa" stroke-width="3" fill="none"/>${trees("#2f6a2a", 4)}`
      : trees(/bone|hangman/i.test(n) ? "#2a2a22" : "#2f5a2a", 6))],
    [/gate|bridge|kingsbridge|black gate/i, "storm", (n) => /bridge/i.test(n) && !/gate/i.test(n)
      ? water() + `<path d="M0 60 H100 V66 H0 Z" fill="#8a8178"/><path d="M10 66 Q24 50 38 66 M38 66 Q52 50 66 66 M66 66 Q80 50 94 66" fill="none" stroke="#8a8178" stroke-width="5"/><path d="M10 66 V76 M38 66 V76 M66 66 V76 M94 66 V76" stroke="#8a8178" stroke-width="5"/>`
      : ground("#3a3530") + `<rect x="14" y="30" width="22" height="48" fill="${/black/i.test(n) ? "#1a1a1a" : "#8a8178"}"/><rect x="64" y="30" width="22" height="48" fill="${/black/i.test(n) ? "#1a1a1a" : "#8a8178"}"/><rect x="36" y="40" width="28" height="38" fill="${/black/i.test(n) ? "#2a2a2a" : "#6b5636"}"/><path d="M14 30 V24 H18 V30 M22 30 V24 H26 V30 M30 30 V24 H34 V30 M64 30 V24 H68 V30 M72 30 V24 H76 V30 M80 30 V24 H84 V30" stroke="${/black/i.test(n) ? "#1a1a1a" : "#8a8178"}" stroke-width="4"/>`],
    [/inn|shire|bree|mansion|house|edoras|hall|rivendell/i, "dusk", (n) => ground(/shire/i.test(n) ? "#5a8a3a" : "#4a5a3a") + (/shire/i.test(n)
      ? `<path d="M10 78 Q50 30 90 78 Z" fill="#6b9a4a"/><circle cx="50" cy="66" r="10" fill="#3f7a3a"/><circle cx="50" cy="66" r="7" fill="#c9962e"/>`
      : `<path d="M22 78 V48 H78 V78 Z" fill="#b08d57"/><path d="M16 50 L50 24 L84 50 Z" fill="#7a3a2a"/><rect x="44" y="60" width="12" height="18" fill="#3a2616"/><rect x="28" y="56" width="10" height="9" fill="#ffd54f"/><rect x="62" y="56" width="10" height="9" fill="#ffd54f"/>`)],
    [/tower|isengard|minas|cirith|orthanc|baxter|avengers/i, "storm", (n) => ground("#2a2a2a") + (/avengers|baxter/i.test(n)
      ? `<rect x="40" y="14" width="20" height="66" fill="#90a4ae"/><path d="M40 14 L50 4 L60 14 Z" fill="#cfd8dc"/><path d="M44 22 V76 M56 22 V76" stroke="#cfd8dc" stroke-width="2"/><text x="50" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#c62828">${/baxter/i.test(n) ? "4" : "A"}</text>`
      : /minas/i.test(n) ? `<path d="M14 78 L22 56 H78 L86 78 Z M24 56 L30 40 H70 L76 56 Z M32 40 L36 28 H64 L68 40 Z" fill="#efe6cf"/><rect x="47" y="8" width="6" height="22" fill="#f4f1ea"/>`
      : `<path d="M42 78 L44 18 L48 26 L50 12 L52 26 L56 18 L58 78 Z" fill="${/cirith/i.test(n) ? "#2a2420" : "#1a1a1a"}"/>${/cirith/i.test(n) ? `<circle cx="50" cy="34" r="3" fill="#ff6d00"/>` : ""}`)],
    [/cliff|mountain|doom|weathertop|amon hen|titan|helm/i, "dusk", (n) => (/doom|titan/i.test(n) ? "" : "") + (/doom/i.test(n)
      ? `<path d="M0 100 L30 50 L42 38 H58 L70 50 L100 100 Z" fill="#2a1a12"/><path d="M44 40 Q50 20 56 40" fill="#ff6d00"/><path d="M48 40 Q50 70 54 100" stroke="#ff6d00" stroke-width="3" fill="none"/>`
      : /titan/i.test(n) ? `<circle cx="70" cy="30" r="16" fill="#ff8a65" opacity=".6"/><path d="M0 100 L20 70 L36 80 L54 60 L74 76 L100 64 V100 Z" fill="#5a2a1a"/><path d="M30 70 L34 50 L38 72 M66 70 L70 46 L74 72" stroke="#3a1a10" stroke-width="3"/>`
      : /helm/i.test(n) ? `<path d="M0 100 L20 40 L40 60 L60 34 L80 54 L100 40 V100 Z" fill="#5a5a5a"/><path d="M14 78 H86 V70 H14 Z" fill="#8a8178"/><rect x="60" y="50" width="12" height="20" fill="#8a8178"/>`
      : `<path d="M0 100 L26 46 L44 62 L62 30 L84 56 L100 48 V100 Z" fill="#4a3a3a"/><path d="M62 30 L56 42 L62 40 L68 44 Z" fill="#efe6cf"/>${/weathertop|amon/i.test(n) ? `<path d="M52 36 H72 V32 H52 Z" fill="#8a8178"/>` : ""}${/cliff/i.test(n) ? water() : ""}`)],
    [/cellars|cave|moria|paths|negative zone|rookery/i, "cave", (n) => /rookery/i.test(n)
      ? `<rect y="70" width="100" height="30" fill="#2a2420"/><path d="M20 70 V36 H80 V70" fill="#3a332c"/>${[[30, 30], [50, 24], [68, 32], [40, 44], [60, 48]].map(([x, y]) => `<path d="M${x - 6} ${y} Q${x} ${y - 5} ${x + 6} ${y} Q${x} ${y - 2} ${x - 6} ${y} Z" fill="#0d0d0d"/>`).join("")}`
      : /negative/i.test(n) ? `<circle cx="50" cy="50" r="30" fill="none" stroke="#7c4dff" stroke-width="4"/><circle cx="50" cy="50" r="18" fill="none" stroke="#b388ff" stroke-width="3"/><circle cx="50" cy="50" r="7" fill="#e1d5ff"/>`
      : `<path d="M10 100 V50 Q50 6 90 50 V100 Z" fill="#3a332c"/><path d="M28 100 V62 Q50 34 72 62 V100 Z" fill="#0d0b09"/>${/moria/i.test(n) ? `<path d="M34 60 Q50 40 66 60" stroke="${GLOW}" stroke-width="1.5" fill="none"/><path d="M50 46 L52 52 L50 56 L48 52 Z" fill="${GLOW}"/>` : /paths/i.test(n) ? `<circle cx="42" cy="78" r="2" fill="#a5d6a7"/><circle cx="56" cy="72" r="2" fill="#a5d6a7"/><circle cx="50" cy="86" r="2" fill="#a5d6a7"/>` : `<rect x="40" y="78" width="12" height="14" fill="#6b4a2b"/>`}`],
    [/fields|pelennor|ash|osgiliath|latveria/i, "fire", (n) => ground(/ash/i.test(n) ? "#4a4440" : "#5a5a3a") + (/latveria/i.test(n)
      ? `<path d="M26 78 V44 L34 36 L42 44 V78 Z M58 78 V40 L66 30 L74 40 V78 Z" fill="#3a4a3a"/><rect x="42" y="54" width="16" height="24" fill="#2e4a2e"/>`
      : /osgiliath/i.test(n) ? `<path d="M20 78 V46 L26 40 V78 Z M40 78 V34 H48 V58 L52 52 V78 Z M70 78 V50 H78 V78 Z" fill="#6a6258"/>`
      : `<path d="M10 70 L14 60 L18 70 M70 68 L76 56 L82 68" stroke="#2a2420" stroke-width="2" fill="none"/><circle cx="72" cy="30" r="8" fill="#ffb300" opacity=".7"/>`)],
    [/wakanda|asgard|sakaar|knowhere|attilan|helicarrier|x-mansion|mansion/i, "cosmic", (n) => /helicarrier/i.test(n)
      ? `<rect y="70" width="100" height="30" fill="#2c3e57"/><path d="M14 48 H86 L80 58 H20 Z" fill="#78909c"/><rect x="58" y="38" width="10" height="10" fill="#90a4ae"/><circle cx="26" cy="62" r="6" fill="none" stroke="#cfd8dc" stroke-width="2"/><circle cx="74" cy="62" r="6" fill="none" stroke="#cfd8dc" stroke-width="2"/>`
      : /knowhere/i.test(n) ? `<circle cx="20" cy="20" r="1.5" fill="#fff"/><circle cx="80" cy="30" r="1" fill="#fff"/><path d="M30 80 Q24 40 50 30 Q76 40 70 80 Q50 70 30 80 Z" fill="#8a6d5a"/><circle cx="44" cy="48" r="4" fill="#3a2a20"/><circle cx="58" cy="48" r="4" fill="#3a2a20"/>`
      : /x-mansion/i.test(n) ? ground("#3f6a3a") + `<path d="M14 78 V48 H86 V78 Z" fill="#b0a090"/><path d="M10 50 L50 30 L90 50 Z" fill="#5a4a6a"/>${[22, 38, 58, 74].map((x) => `<rect x="${x}" y="56" width="6" height="10" fill="#ffd54f"/>`).join("")}<rect x="44" y="60" width="12" height="18" fill="#3a2616"/>`
      : `<path d="M0 100 V80 H100 V100 Z" fill="#2a1a3a"/><path d="M24 80 L30 30 L36 80 Z M46 80 L52 14 L58 80 Z M66 80 L72 36 L78 80 Z" fill="${/asgard/i.test(n) ? GOLD : /wakanda/i.test(n) ? "#9575cd" : "#90a4ae"}"/>${/asgard/i.test(n) ? `<path d="M0 90 Q50 70 100 86" stroke="#ff80ab" stroke-width="3" fill="none"/>` : ""}`],
  ];
  function place(set, name) {
    const hit = PLACES.find(([re]) => re.test(name));
    const [, sky, draw] = hit || [null, "day", () => ground("#4a5a3a")];
    const [a, b] = SKIES[sky];
    return svg(a, `<rect y="40" width="100" height="60" fill="${b}"/>${draw(name)}`);
  }

  const cache = new Map();
  return function artFor(set, type, name) {
    const key = `${set}|${type}|${name}`;
    if (!cache.has(key)) cache.set(key, type === "object" ? object(set, name) : type === "place" ? place(set, name) : person(set, name));
    return cache.get(key);
  };
})();

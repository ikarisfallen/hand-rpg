// The left-hand stack, the situation builder, and the equipment fan.
// Stack order, front to back: [situation, fan 1, fan 2, fan 3, fan 4, rest of stack...]
// Equipment sits behind the stack, slid out to the right: its right edge is its level.

const FAN = 4;
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 1e6);
let rng = mulberry32(seed);
let shuffles = 0;

const state = {
  stack: [],     // card ids, front first
  rot: {},       // id -> degrees turned clockwise (kept unwrapped so turns animate the short way)
  sitFlipped: false,
  gear: [],      // the cards you carry, left to right: { def, level 1–4, flip, rot }
  play: null,    // this situation: { phase, active, result, damage, locked, log }
  middle: 1,     // Act II situations in a run (a typical game has one)
};

const els = {};
const $ = (id) => document.getElementById(id);

// ---------- Helpers ----------

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const card = (id) => CARDS[id];
const approach = (label) => APPROACHES.find((a) => a.label === label);

// The edge facing up once the card has been turned clockwise by rot degrees.
// Turning clockwise brings the left edge (index 3) to the top.
function topEdge(id) {
  const k = (((state.rot[id] / 90) % 4) + 4) % 4;
  const i = (4 - k) % 4;
  return { ...card(id).edges[i], index: i };
}

function chip(type, text, extra = "", sign = "") {
  const info = TYPE_INFO[type];
  const s = sign ? `<span class="sgn ${sign === "+" ? "plus" : "minus"}">${sign === "+" ? "+" : "−"}</span>` : "";
  return `<span class="chip ${extra}" style="--c:${info.color}"><span class="ico">${ICONS[type]}</span>${text}${s}</span>`;
}

// {type}, {type+} or {type-} in a situation's text.
const MARK = /\{(\w+)([+-]?)\}/g;

// The two corners flanking edge e: with that edge on top, the left one (its own corner, e) is
// its +, and the right one (the next round, e + 1) is its −.
function flanking(c, e) {
  return { plus: c.corners[e], minus: c.corners[(e + 1) % 4] };
}

// "+💪 −🐢" for the panel.
const approachText = (x, sign) =>
  sign === "+" ? ` <span class="appr-text">+${x.plus.icon}</span>` : sign === "-" ? ` <span class="appr-text">−${x.minus.icon}</span>` : "";


const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const emo = (s) => `<span class="emo">${s}</span>`;

// ---------- Building the situation cards ----------

function buildCard(c) {
  const el = document.createElement("div");
  el.className = "card";
  el.dataset.id = c.id;

  const body = esc(c.text).replace(MARK, (_, t, sg) => chip(t, TYPE_INFO[t].label, "", sg));
  const edges = c.edges
    .map((e, i) => {
      const info = TYPE_INFO[e.type];
      // ENEMY / Gallows Pike, the Hangman; PLACE / The Sunken Abbey.
      const who = e.concept ? `<b>${esc(e.name)}</b><span class="cpt">the ${esc(e.concept)}</span>` : `<b>${esc(e.name)}</b>`;
      const a = c.corners[i];
      // Each corner is + for the edge it starts and − for the edge it ends: every band reads + at
      // its left end (by its own corner) and − at its right end (by the next corner round).
      return `<div class="edge" style="--e:${i}">
          <div class="corner" title="${a.label}: + for this edge, − for the one before">
            <span class="emo">${a.icon}</span><span class="aname">${a.label}</span>
          </div>
          <div class="band" style="--c:${info.color}">
            <span class="bsign plus">+</span>
            <span class="txt"><small>${info.label}</small><span class="who">${who}</span></span>
            <span class="art">${ART(c.set, e.type, e.name)}</span>
            <span class="bsign minus">−</span>
          </div>
        </div>`;
    })
    .join("");

  el.innerHTML = `
    <div class="face front">
      <div class="head"><h3><small class="act">Act ${["I", "II", "III"][c.act - 1]}</small>${esc(c.title)}</h3><span class="pace" title="Pace">${emo("⏱️")}${c.pace}</span><span class="pace dmg" title="Damage per hit">${emo("💥")}${c.damage}</span><span class="diff" title="Difficulty">${c.difficulty}</span></div>
      <div class="body">${body} ${esc(c.question).replace(MARK, (_, t) => chip(t, TYPE_INFO[t].label))}</div>
      <div class="win" title="Upgrade points paid by every attempt, win or lose">Each attempt: ${emo("⬆️")}<b>${c.reward}</b> upgrade point${c.reward > 1 ? "s" : ""}</div>
      ${TRACK_MARKS}
      <div class="escs">${c.escalations.map((x, k) => `
        <div class="etext ${k ? "right" : "left"}" title="Escalation ${k + 1}"><span>${esc(x.text).replace(MARK, (_, t, sg) => chip(t, TYPE_INFO[t].label, "", sg))}</span></div>`).join("")}
      </div>
    </div>
    <div class="face back">
      ${edges}
      <div class="center"><div class="diag"><span class="setname">${esc(CARD_SETS[c.set].label)}</span><span class="actname">Act ${["I", "II", "III"][c.act - 1]}</span></div></div>
    </div>`;

  el.addEventListener("click", (ev) => onCardClick(c.id, ev));
  return el;
}

function buildTurnButtons() {
  for (let n = 1; n <= FAN; n++) {
    const row = document.createElement("div");
    row.className = "turns";
    row.style.setProperty("--n", n);
    row.innerHTML = `
      <button type="button" title="Turn card ${n} back (Shift+${n})" data-dir="-1">↺</button>
      <button type="button" title="Turn card ${n} clockwise (${n})" data-dir="1">↻</button>`;
    row.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => turn(state.stack[n], Number(b.dataset.dir)))
    );
    els.hand.appendChild(row);
  }
}

// The escalation tracker. Every situation side has a row of triangles printed along each outer edge. The
// card under the current situation is tucked behind it, slid down just far enough to show the row and turned so one
// edge peeks out under the two escalations: nothing (none active), under the left one, under the
// right one, or under both.
//   edge layer e (see .edge)  is at the bottom when the card is turned  shows
//   2 (bottom)                0°                                         nothing
//   3 (left)                  90° anticlockwise (270°)                   left
//   0 (top)                   180°                                       both
//   1 (right)                 90° clockwise                              right
// Every mark sits in the top half of the card: across the top, and at the top of each side.
// An edge layer reads upside down at the bottom, so its own right half sits under the left
// escalation.
const TRACK_MARKS = [["l r", 0], ["r", 1], ["", 2], ["l", 3]]
  .map(([halves, e]) => `<div class="track" style="--e:${e}">${halves.split(" ").filter(Boolean)
    .map((h) => `<i class="mk ${h === "l" ? "right" : "left"}"></i>`).join("")}</div>`).join("");
// Turn for each state: none, left, both, right.
const trackTurn = ([l, r]) => (l && r ? 180 : l ? 270 : r ? 90 : 0);

// Change a card's position at once, with no animation.
function snap(el, change) {
  el.style.transition = "none";
  change();
  void el.offsetWidth;
  el.style.transition = "";
}

// The tracker, under the situation, moves as you would move it in the hand: tucked right in
// while no escalation is active; when that changes, it is pushed back in, turned while hidden,
// and slid out again just far enough for the marks of the active escalations to show.
const TRACK_OUT = "calc(var(--card) * 0.05)";
function setTracker(el, turn) {
  const out = turn ? TRACK_OUT : "0px";
  if (el.dataset.turn === undefined) {
    // Just tucked under a new situation: put it in place at once.
    el.dataset.turn = turn;
    snap(el, () => { el.style.setProperty("--rot", turn + "deg"); el.style.setProperty("--flip", "0deg"); el.style.setProperty("--dy", out); });
    return;
  }
  if (+el.dataset.turn === turn) return;
  el.dataset.turn = turn;
  clearTimeout(el.trackTimer);
  el.style.setProperty("--dy", "0px");               // push it back in
  el.trackTimer = setTimeout(() => {
    snap(el, () => el.style.setProperty("--rot", turn + "deg"));   // turn it, hidden
    el.style.setProperty("--dy", out);               // and slide it out
  }, 300);
}

// ---------- Building the equipment cards ----------

// One level, printed as a half of the card. The half on top, upright, is the current level.
function gearHalf(def, level, flipped) {
  const L = level - 1;
  const ap = approach(def.appr), w = approach(def.with);
  return `<div class="ghalf ${flipped ? "upside" : ""}" data-level="${level}">
      <span class="gico" title="${esc(def.name)}">${emo(def.icon)}</span>
      <b class="gname">${esc(def.names[L])}</b>
      <span class="glevel">Level ${level}</span>
      <span class="gappr st-appr" title="Approach: ${ap.label}">${emo(ap.icon)}<small>${ap.label}</small></span>
      <div class="gvals">
        <span class="gv st-val" title="As Main: ${def.value[L]}"><b>${def.value[L]}</b></span>
        <span class="gv boosted st-bval" title="As Main, boosted by a ${w.label} Match card: ${def.value[L] + def.match[L]}"><b>${def.value[L] + def.match[L]}</b>${emo(w.icon)}</span>
      </div>
      <div class="gstats">
        <span class="st-init" title="Initiative as Main">${emo("⏱️")} <b>${def.init[L]}</b></span>
        <span class="st-boost" title="As Boost">${emo("✨")} <b>+${def.boost[L]}</b></span>
        <span class="gguard" title="Soaks ${def.guard[L]} damage when turned down a level; ${def.guard[L] + GEAR_RULES.guardBonus} in the Guard slot"><span class="st-guard">${emo("🛡")} <b>${def.guard[L]}</b></span><span class="gdbl st-gdbl">(${def.guard[L] + GEAR_RULES.guardBonus})</span></span>
      </div>
    </div>`;
}

// Etchinstone-style, in left and right halves: side A holds levels 1 (left) and 2 (right,
// upside down); side B holds 4 (left) and 3 (right, upside down). The upright left half is the
// current level. Going up: turn half round (1→2), flip over (2→3), turn half round (3→4).
function buildGear(g) {
  const el = document.createElement("div");
  el.className = "card gear";
  el.innerHTML = `
    <div class="face front gear-face">${gearHalf(g.def, 1)}${gearHalf(g.def, 2, true)}</div>
    <div class="face back gear-face side-b">${gearHalf(g.def, 4)}${gearHalf(g.def, 3, true)}</div>`;
  dragGear(el, g);
  return el;
}

// Drag a card along the right hand to give it a role: Main, Match, Boost, Guard, left to
// right. The others slide aside as it passes. A press without a drag is a click.
function dragGear(el, g) {
  let drag = null;
  const half = () => el.offsetWidth / 2;
  el.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0) return;
    drag = { x: ev.clientX, y: ev.clientY, from: state.gear.indexOf(g), moved: false };
    el.setPointerCapture(ev.pointerId);
  });
  el.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    const z = state.zoom || 1;   // the pointer moves in screen pixels; the table is zoomed
    const mx = (ev.clientX - drag.x) / z, my = (ev.clientY - drag.y) / z;
    // A press that wanders a little is still a click (fingers and trackpads always wander),
    // and while the roles are fixed (soaking, upgrading) any press is a click.
    if (!drag.moved && (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 10 || !canChange())) return;
    if (!drag.moved) {
      drag.moved = true;
      el.classList.add("dragging");
    }
    // Which slot the card is over, by where its left edge has got to.
    const to = Math.max(0, Math.min(state.gear.length - 1, Math.round(drag.from + mx / half())));
    const at = state.gear.indexOf(g);
    if (to !== at) {
      state.gear.splice(at, 1);
      state.gear.splice(to, 0, g);
      render();
    }
    el.style.zIndex = 90;
    el.style.translate = `${mx - (to - drag.from) * half()}px ${my}px`;
    document.querySelectorAll("#gear-hand .roles").forEach((r, k) => r.classList.toggle("drop", k === to));
  });
  const end = (ev) => {
    if (!drag) return;
    // A click counts if you let go over the same card.
    const over = ev && document.elementFromPoint(ev.clientX, ev.clientY);
    const clicked = !drag.moved && (!over || over.closest(".card.gear") === el);
    drag = null;
    el.classList.remove("dragging");
    el.style.translate = "";
    document.querySelectorAll("#gear-hand .roles").forEach((r) => r.classList.remove("drop"));
    if (clicked) onGearClick(g);
    else render();
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", () => { if (drag) drag.moved = true; end(null); });
}

// The role names above the right hand: whichever card sits under a name plays that role.
function buildRoleRows() {
  ROLES.forEach((name, k) => {
    const row = document.createElement("div");
    row.className = "roles";
    row.style.setProperty("--i", k);
    row.textContent = name;
    els.gearHand.appendChild(row);
  });
}

// How a card sits at each level: [flip, turn] in degrees.
const GEAR_POSE = { 1: [0, 0], 2: [0, 180], 3: [180, 180], 4: [180, 360] };

// Move a card one level up (+1) or down (−1), turning or flipping it the short way.
// Going down from level 1 loses the card: it leaves the hand for the rest of the game.
function stepGear(g, dir) {
  const from = g.level, to = from + dir;
  if (to < 1) {
    state.gear.splice(state.gear.indexOf(g), 1);
    g.el.remove();
    g.level = 0;
    return;
  }
  const [f0, r0] = GEAR_POSE[from], [f1, r1] = GEAR_POSE[Math.min(4, to)];
  g.flip += f1 - f0;
  g.rot += r1 - r0;
  g.level = Math.min(4, to);
}

// ---------- Actions: the fan ----------

// Clicking the situation flips it over, but only while you are still setting up: once an
// attempt is under way it stays put. When you must choose an escalation, clicking one of the
// card's two escalations chooses it. Fanned cards turn from their corners (buildTurnButtons).
function onCardClick(id, ev) {
  if (state.stack.indexOf(id) !== 0) return;
  const P = state.play;
  if (P.phase === "pick") {
    // The escalation boxes don't take the pointer themselves, so go by where the click lands.
    if (!ev || state.sitFlipped) return;
    [...els.cards[id].querySelectorAll(".face.front .etext")].forEach((box) => {
      const r = box.getBoundingClientRect();
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom)
        pickEscalation(box.classList.contains("right") ? 1 : 0);
    });
    return;
  }
  if (P.locked) return;
  state.sitFlipped = !state.sitFlipped;
  render();
}

function turn(id, dir) {
  if (state.play.locked) return;
  state.rot[id] += 90 * dir;
  render();
}

// A new run: shuffle the stack, deal four equipment cards at level 2. You keep them all game.
function newRun() {
  rng = mulberry32(seed + 7919 * shuffles++);   // same seed, same run of shuffles
  const s = CARDS.map((c) => c.id);
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  state.stack = actOrder(s.slice());
  for (const id of s) state.rot[id] = (state.rot[id] || 0) + 90 * Math.floor(rng() * 4);
  dealCast();

  const L = GEAR_RULES.startLevel;
  state.gear = [];
  for (const def of dealGear(GEAR, GEAR_RULES.hand, rng)) {
    const [flip, rot] = GEAR_POSE[L];
    const g = { def, level: L, flip, rot };
    g.el = buildGear(g);
    els.gearHand.appendChild(g.el);
    state.gear.push(g);
  }
  state.boostTo = "approach";
  bringUp();
}

// A story: one Act I on top, then the Act IIs, then one Act III. Each situation is followed by
// the card that becomes the next Place, so Next situation takes them in order. The four cast
// cards and the places can be any cards: only their element sides are used.
function actOrder(shuffled) {
  const take = (act) => shuffled.splice(shuffled.findIndex((id) => card(id).act === act), 1)[0];
  const first = take(1);
  const acts = [...Array.from({ length: state.middle }, () => take(2)), take(3)];
  const cast = shuffled.splice(0, FAN);
  return [first, ...cast, ...acts.flatMap((id) => [id, shuffled.shift()]), ...shuffled];
}

// Turn a fanned card the short way so its edge of the given type is on top.
function showType(id, type) {
  const want = (4 - card(id).edges.findIndex((e) => e.type === type)) % 4;
  const k = (((state.rot[id] / 90) % 4) + 4) % 4;
  let d = (want - k + 4) % 4;
  if (d === 3) d = -1;
  state.rot[id] += 90 * d;
}

// Turn the four fanned cards to show one Ally, one Enemy, one Object and one Place.
// The Place always goes at the back of the fan, the top card, so it is easy to swap when the
// situation changes; Ally, Enemy and Object are shuffled into the three in front of it.
function dealCast() {
  const types = TYPES.filter((t) => t !== "place");
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  types.push("place");
  for (let n = 1; n <= FAN; n++) showType(state.stack[n], types[n - 1]);
}

// A new situation in a new place, with the same Ally, Enemy and Object: the situation and the
// Place card go to the bottom, the next card is the situation, and the one after it goes to the
// back of the fan, the top card, turned to show a Place.
function nextSituation() {
  // You move on only once the situation is resolved.
  if (state.play.phase !== "won") return;
  const s = state.stack;
  const byType = readFan();
  if (!TYPES.every((t) => byType[t].length === 1)) {
    state.stack = s.slice(FAN + 1).concat(s.slice(0, FAN + 1));
    dealCast();
    return bringUp();
  }
  const oldPlace = byType.place[0].id;
  const rest = s.slice(FAN + 1);
  const [newSit, newPlace] = rest;
  const fan = s.slice(1, FAN + 1).filter((id) => id !== oldPlace).concat(newPlace);
  state.stack = [newSit, ...fan, ...rest.slice(2), s[0], oldPlace];
  showType(newPlace, "place");
  bringUp();
}

// The new front card is turned upright so its situation can be read.
function bringUp() {
  const id = state.stack[0];
  state.rot[id] = Math.round(state.rot[id] / 360) * 360;
  state.sitFlipped = false;
  state.play = { phase: "build", active: [false, false], result: null, damage: null, locked: false, log: [] };
  render();
}

// ---------- Reading the fan ----------

function readFan() {
  const byType = Object.fromEntries(TYPES.map((t) => [t, []]));
  for (let n = 1; n <= FAN; n++) {
    const id = state.stack[n];
    const e = topEdge(id);
    byType[e.type].push({ n, id, name: e.name, concept: e.concept, ...flanking(card(id), e.index) });
  }
  return byType;
}

// ---------- Equipment ----------

// Each card has one approach. As the Main, that is the approach you use.
const gearValue = (g, label) => (g.def.appr === label ? g.def.value[g.level - 1] : 0);
const mainApproach = () => { const m = roleCard("Main"); return m ? approach(m.def.appr) : null; };
const gearShows = (g, label) => gearValue(g, label) > 0;
const stat = (g, name) => g.def[name][g.level - 1];
// What an item is called at its level (a lost one by its plain name).
const itemName = (g) => (g.level > 0 ? g.def.names[g.level - 1] : g.def.name);

// The card in each role, left to right. With fewer than four cards the last roles go unfilled.
function roleCard(name) {
  return state.gear[ROLES.indexOf(name)] || null;
}
// What a card soaks if it takes a hit now: the Guard soaks 1 more.
const soakValue = (g) => stat(g, "guard") + (g === roleCard("Guard") ? GEAR_RULES.guardBonus : 0);
const isMatched = () => {
  const main = roleCard("Main"), match = roleCard("Match");
  return !!(main && match && match.def.appr === main.def.with);
};

// What an approach would score against this situation, and where it comes from.
const PLUS_BONUS = 1;    // a + element whose + corner is the Main's approach
const MINUS_PENALTY = 2; // an active escalation's − element whose − corner is the Main's approach

// Every line of an approach's sum, zeros included, for the breakdown under the right hand.
// { k: row name, what: HTML, note: HTML, v: value, why: plain text for tooltips }
function breakdown(byType, label) {
  const rows = [];
  const a = approach(label);
  const main = roleCard("Main"), match = roleCard("Match"), boost = roleCard("Boost");
  const nm = (g) => `${emo(g.def.icon)} ${esc(itemName(g))}`;

  const mv = main ? gearValue(main, label) : 0;
  rows.push({ k: "Main", v: mv, what: main ? nm(main) : "<i>none</i>",
    note: main ? `${emo(a.icon)} ${a.label} at level ${main.level}` : "",
    why: main ? `Main: ${main.def.icon} ${itemName(main)}` : "" });

  // A Match card whose approach is the one the Main boosts with lifts it to its boosted value.
  const w = main ? approach(main.def.with) : null, ma = match ? approach(match.def.appr) : null;
  const mt = mv && isMatched() ? stat(main, "match") : 0;
  rows.push({ k: "Match", v: mt, what: match ? nm(match) : "<i>none</i>",
    note: !match || !main ? ""
      : !isMatched() ? `${emo(ma.icon)} ${ma.label}, Main boosts with ${emo(w.icon)} ${w.label}`
      : !mv ? "matches, but the Main scores nothing here"
      : `${emo(w.icon)} ${w.label} boosts the Main to ${mv + mt}`,
    why: match ? `Match: ${match.def.icon} ${itemName(match)}` : "" });

  const onAppr = state.boostTo === "approach";
  const bv = boost && onAppr ? stat(boost, "boost") : 0;
  rows.push({ k: "Boost", v: bv, what: boost ? nm(boost) : "<i>none</i>",
    note: !boost ? "" : `${emo("✨")} on
      <button type="button" class="tog ${onAppr ? "on" : ""}" data-to="approach" ${canChange() ? "" : "disabled"}>approach</button>
      <button type="button" class="tog ${onAppr ? "" : "on"}" data-to="init" ${canChange() ? "" : "disabled"}>initiative</button>`,
    why: boost ? `Boost: ${boost.def.icon} ${itemName(boost)}` : "" });

  // The situation marks two elements +: the approach in each one's + corner gets +1.
  const sit = card(state.stack[0]);
  for (const t of sit.plus) {
    const x = byType[t][0];
    rows.push({ k: "+ " + TYPE_INFO[t].label, v: x.plus.label === label ? PLUS_BONUS : 0, what: esc(x.name),
      note: `+ corner: ${emo(x.plus.icon)} ${x.plus.label}`, why: `+ ${x.name}` });
  }
  // Each escalation names one of the other two elements −. It only counts from the attempt
  // after it has been activated: then the approach in that element's − corner gets −2.
  const P = state.play;
  sit.escalations.forEach((e, k) => {
    const x = byType[e.minus][0];
    const live = P.active[k];
    const side = k ? "right" : "left";
    const when = live ? `${side} escalation active` : `if the ${side} escalation is activated`;
    rows.push({ k: "− " + TYPE_INFO[e.minus].label, v: live && x.minus.label === label ? -MINUS_PENALTY : 0, what: esc(x.name),
      note: `− corner: ${emo(x.minus.icon)} ${x.minus.label} · ${when}`, why: `− ${x.name}`, wait: !live });
  });
  return rows;
}

function score(byType, label) {
  const rows = breakdown(byType, label);
  return { total: rows.reduce((s, r) => s + r.v, 0), parts: rows.filter((r) => r.v) };
}

// The sum under the right hand: pick an approach (or hover one in the panel) to see it.
function renderCalc(byType, solved, sit) {
  if (!solved) {
    els.calc.innerHTML = `<p class="hint">Finish the cast to see how each approach adds up against the difficulty.</p>`;
    return;
  }
  const a = mainApproach();
  if (!a) {
    els.calc.innerHTML = `<p class="hint">No working Main card: put one in the Main slot.</p>`;
    return;
  }
  const label = a.label;
  const rows = breakdown(byType, label);
  const total = rows.reduce((s, r) => s + r.v, 0);
  const sign = (v) => (v > 0 ? "+" + v : v < 0 ? "−" + -v : "0");
  const init = initiative();
  els.calc.innerHTML = `
    <table>
      ${rows.map((r) => `<tr class="${r.v === 0 ? "zero" : r.v < 0 ? "neg" : ""} ${r.wait ? "wait" : ""}"><td class="k">${r.k}</td><td>${r.what}</td><td class="note">${r.note}</td><td class="v">${sign(r.v)}</td></tr>`).join("")}
      <tr class="total"><td class="k">Total</td><td>${emo(a.icon)} ${a.label}</td><td class="note">difficulty ${sit.difficulty}</td><td class="v">${total}</td></tr>
    </table>
    <p class="verdict ${total >= sit.difficulty ? "ok" : "short"}">${total >= sit.difficulty
      ? `${total} against ${sit.difficulty}: success.`
      : `${total} against ${sit.difficulty}: short by ${sit.difficulty - total}.`}</p>
    <p class="init ${init < sit.pace ? "warn" : ""}">${emo("⏱️")} Initiative ${init} against pace ${sit.pace}: ${init >= sit.pace ? "you act first, no early hit" : `they act first: an early hit of ${emo("💥")} ${sit.damage}, even if you succeed`}. A failure takes another when its escalation goes on.</p>`;
  els.calc.querySelectorAll("button[data-to]").forEach((b) => b.addEventListener("click", () => setBoost(b.dataset.to)));
}

function initiative() {
  const main = roleCard("Main"), boost = roleCard("Boost");
  return (main ? stat(main, "init") : 0) + (boost && state.boostTo === "init" ? stat(boost, "boost") : 0);
}

const canChange = () => ["build", "choose"].includes(state.play.phase);

function setBoost(to) {
  if (!canChange()) return;
  state.boostTo = to;
  render();
}

// Fire the next escalation, if there is one left. Its damage waits to be guarded.
// Activating an escalation: it counts against every attempt from now on, and the late hit lands.
function activate(k) {
  const P = state.play;
  const sit = card(state.stack[0]);
  P.active[k] = true;
  P.log.push(`${k ? "Right" : "Left"} escalation: ${fillText(sit.escalations[k].text, readFan(), true)}. Late hit: ${sit.damage} damage.`);
  hit("late", sit.damage);
}
const activeCount = () => state.play.active.filter(Boolean).length;

// A hit of the situation's 💥 damage, to soak. Early: you lost the initiative, so they act before
// the result, success or not. Late: you failed, and the escalation you activated hits.
function hit(kind, amount) {
  const P = state.play;
  P.phase = "guard";
  P.damage = { kind, left: amount };
  checkSoak();
}

// Damage has to be soaked by turning cards down. With nothing left to turn down, the game is lost.
function checkSoak() {
  const P = state.play;
  if (P.damage.left && !guardTargets().length) {
    P.log.push(`${P.damage.left} damage and nothing left to soak it: the game is lost.`);
    P.damage = null;
    P.phase = "over";
  }
}

// Success pays the upgrades and resolves the situation. A failure still pays them; then the
// situation escalates: you choose one escalation the first time, the other goes on the second,
// and failing with both active loses the game.
function attempt(label) {
  const P = state.play;
  if (!canChange() || !roleCard("Main")) return;
  const sit = card(state.stack[0]);
  const a = approach(label);
  const { total } = score(readFan(), label);
  const init = initiative();
  P.locked = true;
  if (total >= sit.difficulty) {
    P.log.push(`${a.icon} ${label}: ${total} against ${sit.difficulty}. Success.`);
    P.result = "won";
  } else if (activeCount() === 2) {
    P.log.push(`${a.icon} ${label}: ${total} against ${sit.difficulty}. Not enough, with both escalations active: the game is lost.`);
    P.phase = "over";
    return render();
  } else {
    P.log.push(`${a.icon} ${label}: ${total} against ${sit.difficulty}. Not enough.`);
    P.result = "failed";
  }
  // Behind the pace: they act first, and the early hit lands before the result.
  if (init < sit.pace) {
    P.log.push(`Initiative ${init} against pace ${sit.pace}: they act first. Early hit: ${sit.damage} damage.`);
    hit("early", sit.damage);
  } else startReward();
  render();
}

// Every attempt that isn't the last pays the upgrade points printed on the situation card.
function startReward() {
  const P = state.play;
  P.points = card(state.stack[0]).reward;
  P.log.push(`${P.result === "won" ? "Success" : "Even so, it"} pays ${P.points} upgrade point${P.points > 1 ? "s" : ""}.`);
  if (rewardTargets().length) P.phase = "reward";
  else { P.log.push("Not enough to upgrade anything."); afterReward(); }
}

// After upgrading: a success is done. A failure escalates: choose one the first time; the
// second time the other one goes on too.
function afterReward() {
  const P = state.play;
  // Success at Act III ends the story: the game is won.
  if (P.result === "won") {
    if (card(state.stack[0]).act === 3) {
      P.phase = "victory";
      P.score = finalScore();
      P.log.push(`You win. Score ${P.score.total}: ${P.score.text}.`);
    } else P.phase = "won";
    return;
  }
  if (activeCount() === 0) P.phase = "pick";
  else activate(P.active[0] ? 1 : 0);
}

function pickEscalation(k) {
  if (state.play.phase !== "pick") return;
  activate(k);
  render();
}

// After guarding, you reorder and try again.
function afterGuard() {
  const P = state.play;
  P.damage = null;
  P.locked = false;
  P.phase = "choose";
}

// Going up a level costs as many points as the level you are at; points you can't spend are lost.
const upgradeCost = (g) => GEAR_RULES.upgradeCost[g.level];
function rewardTargets() {
  return state.gear.filter((g) => g.level < 4 && upgradeCost(g) <= state.play.points);
}

// Any card you still have can soak damage.
function guardTargets() {
  return state.gear.slice();
}

// Clicking a card that can go down (soaking a hit) or up (spending points) first shows a
// preview of it before and after; the change happens only on Confirm.
function onGearClick(g) {
  const P = state.play;
  if (P.phase === "guard" && guardTargets().includes(g)) openPreview(g, -1);
  else if (P.phase === "reward" && rewardTargets().includes(g)) openPreview(g, 1);
}

function applyChange(g, dir) {
  const P = state.play;
  if (dir < 0 && P.phase === "guard" && guardTargets().includes(g)) {
    const soak = soakValue(g), asGuard = g === roleCard("Guard"), name = itemName(g);
    P.damage.left = Math.max(0, P.damage.left - soak);
    stepGear(g, -1);
    P.log.push(`${g.def.icon} ${name} soaks ${soak}${asGuard ? ` (+${GEAR_RULES.guardBonus} as the Guard)` : ""}${g.level ? `, down to level ${g.level}` : `, and is lost: ${state.gear.length} card${state.gear.length === 1 ? "" : "s"} left`}.`);
    if (P.damage.left === 0) nextHit();
    else checkSoak();
    render();
  } else if (dir > 0 && P.phase === "reward" && rewardTargets().includes(g)) {
    P.points -= upgradeCost(g);
    stepGear(g, 1);
    P.log.push(`${g.def.icon} ${itemName(g)} goes up to level ${g.level}.`);
    if (!P.points || !rewardTargets().length) afterReward();
    render();
  }
}

// The preview: the card's current level on the left, an arrow, and the level it would go to on
// the right (or "Lost" when a level-1 card soaks), with what it soaks or costs, Confirm and Cancel.
function previewHalf(g, level) {
  if (level < 1)
    return `<div class="gprev lost"><div class="lostmark">${emo(g.def.icon)}<b>Lost</b><small>gone for the rest of the game</small></div></div>`;
  const side = level >= 3 ? "side-b" : "";
  return `<div class="gprev"><div class="gprev-card"><div class="face gear-face ${side}">${gearHalf(g.def, level)}</div></div></div>`;
}

function openPreview(g, dir) {
  closePreview();
  const P = state.play;
  const to = g.level + dir;
  let what;
  if (dir < 0) {
    const soak = soakValue(g), left = P.damage.left;
    const asGuard = g === roleCard("Guard") ? ` (${stat(g, "guard")} +${GEAR_RULES.guardBonus} as the Guard)` : "";
    what = `<b>Downgrade:</b> ${esc(itemName(g))} soaks ${soak}${asGuard} of ${left} damage${soak >= left ? ", which covers the hit" : `, leaving ${left - soak}`}.`
      + (to < 1 ? ` <b class="warn">It is at level 1, so it is lost.</b>` : ` It goes down to level ${to}.`);
  } else {
    const cost = upgradeCost(g);
    what = `<b>Upgrade:</b> ${esc(itemName(g))} goes up to level ${to} for ${cost} of your ${P.points} point${P.points > 1 ? "s" : ""}.`;
  }
  const box = document.createElement("div");
  box.id = "preview";
  box.className = dir < 0 ? "down" : "up";
  box.innerHTML = `
    <div class="pv-box" role="dialog" aria-label="${dir < 0 ? "Downgrade" : "Upgrade"} preview">
      <div class="pv-cards">
        <div class="pv-col"><small>Now · Level ${g.level}</small>${previewHalf(g, g.level)}</div>
        <div class="pv-arrow">${dir < 0 ? "→" : "→"}</div>
        <div class="pv-col"><small>${to < 1 ? "After" : `After · Level ${to}`}</small>${previewHalf(g, to)}</div>
      </div>
      <p class="pv-what">${what}</p>
      <div class="pv-buttons"><button type="button" class="pv-ok">${dir < 0 ? "Downgrade it" : "Upgrade it"}</button><button type="button" class="pv-cancel">Cancel</button></div>
    </div>`;
  box.style.zoom = state.zoom || 1;
  document.body.appendChild(box);
  box.querySelector(".pv-ok").addEventListener("click", () => { closePreview(); applyChange(g, dir); });
  box.querySelector(".pv-cancel").addEventListener("click", closePreview);
  box.addEventListener("click", (ev) => { if (ev.target === box) closePreview(); });
  box.querySelector(".pv-ok").focus();
}

function closePreview() {
  $("preview")?.remove();
}

// After a hit is soaked: the early hit goes on to the result, the late one back to trying again.
function nextHit() {
  const P = state.play;
  const kind = P.damage.kind;
  P.damage = null;
  if (kind === "early") startReward();
  else afterGuard();
}

// Winning Act III scores twice the levels of the cards you still hold; leftover points count for
// nothing, so it pays to spend the last reward too.
function finalScore() {
  const levels = state.gear.map((g) => g.level);
  const sum = levels.reduce((s, l) => s + l, 0);
  return { total: 2 * sum, text: `2 × (${levels.join(" + ") || 0})` };
}

function skipReward() {
  if (state.play.phase !== "reward") return;
  afterReward();
  render();
}

// ---------- Render ----------

function fillText(text, byType, plain) {
  return esc(text).replace(MARK, (_, t, sg) => {
    const found = byType[t];
    if (plain) return found.length === 1 ? esc(found[0].name) : TYPE_INFO[t].label;
    if (found.length === 1) return chip(t, esc(found[0].name) + (found[0].concept ? ` <span class="concept">${esc(found[0].concept)}</span>` : ""), "", sg);
    if (found.length === 0) return chip(t, TYPE_INFO[t].label + "?", "missing", sg);
    return chip(t, TYPE_INFO[t].label + " ×" + found.length, "clash", sg);
  });
}

function render() {
  const byType = readFan();
  const solved = TYPES.every((t) => byType[t].length === 1);
  const P = state.play;

  state.stack.forEach((id, i) => {
    const el = els.cards[id];
    el.classList.remove("situation", "fan", "rest", "tracker", "ok", "clash", "locked");
    el.querySelectorAll(".edge.plus-hit").forEach((x) => x.classList.remove("plus-hit"));
    let slot, dy = 0, dx = 0, flip = 180, z;
    if (i === 0) {
      slot = FAN; z = 300; flip = state.sitFlipped ? 180 : 0;
      el.classList.add("situation");
    } else if (i <= FAN) {
      slot = FAN - i; z = 300 - i;
      el.classList.add("fan");
      if (P.locked) el.classList.add("locked");
      if (byType[topEdge(id).type].length > 1) el.classList.add("clash");
      else if (solved) el.classList.add("ok");
      // Light up the + corner of a + element when it shows the Main's approach: that one scores.
      const e = topEdge(id), main = roleCard("Main");
      const scores = solved && main && card(state.stack[0]).plus.includes(e.type) && flanking(card(id), e.index).plus.label === main.def.appr;
      el.querySelectorAll(".edge").forEach((x, k) => x.classList.toggle("plus-hit", !!scores && k === e.index));
    } else if (i === FAN + 1) {
      // The tracker: tucked under the situation, situation side up, turned to the active escalations.
      slot = FAN; z = 250; flip = 0;
      el.classList.add("rest", "tracker");
    } else {
      const d = Math.min(i - FAN, 8);   // the rest of the stack shows as thickness below
      slot = FAN; dy = d * 1.5; dx = d * 0.6; z = 200 - i;
      el.classList.add("rest");
    }
    el.style.setProperty("--slot", slot);
    el.style.setProperty("--dx", dx + "px");
    el.style.zIndex = z;
    if (el.classList.contains("tracker")) return setTracker(el, trackTurn(P.active));
    if (el.dataset.turn !== undefined) {
      // No longer the tracker (it is the next situation now): it was turned back while still
      // hidden, so it doesn't spin in view.
      delete el.dataset.turn;
      clearTimeout(el.trackTimer);
      snap(el, () => { el.style.setProperty("--dy", dy + "px"); el.style.setProperty("--rot", state.rot[id] + "deg"); el.style.setProperty("--flip", flip + "deg"); });
      return;
    }
    el.style.setProperty("--dy", dy + "px");
    el.style.setProperty("--rot", state.rot[id] + "deg");
    el.style.setProperty("--flip", flip + "deg");
  });
  els.hand.classList.toggle("locked", P.locked);
  els.hand.classList.toggle("picking", P.phase === "pick");
  els.gearHand.classList.toggle("locked", !canChange());

  // Equipment, in the right hand: one fanned row in role order, Main to Guard, left to
  // right (style.css places it). Each card lies on the one to its left, whose upright left
  // half shows.
  const guardable = P.phase === "guard" ? guardTargets() : [];
  const upgradable = P.phase === "reward" ? rewardTargets() : [];
  state.gear.forEach((g, j) => {
    const el = g.el;
    el.style.setProperty("--slot", 0);
    el.style.setProperty("--i", j);
    el.style.setProperty("--rot", g.rot + "deg");
    el.style.setProperty("--flip", g.flip + "deg");
    if (!el.classList.contains("dragging")) el.style.zIndex = 60 + j;
    ROLES.forEach((r, k) => el.classList.toggle("role-" + r.toLowerCase(), k === j));
    el.classList.toggle("can-guard", guardable.includes(g));
    el.classList.toggle("matched", j === 1 && isMatched());
    // Light up the numbers this card's role uses, on the half that is its current level.
    // Guard only counts while you soak damage, and then on every card.
    const used = ([[isMatched() ? "st-bval" : "st-val", "st-init"], ["st-appr"], ["st-boost"], []][j] || []).slice();
    // While soaking, each card rings the guard value it would soak: the Guard its bracketed one.
    if (P.phase === "guard") used.push(j === 3 ? "st-gdbl" : "st-guard");
    el.classList.toggle("soaks-bonus", P.phase === "guard" && j === 3);
    el.querySelectorAll(".ghalf").forEach((h) => {
      const cur = Number(h.dataset.level) === g.level;
      h.querySelectorAll(".gv, [class*='st-']").forEach((n) =>
        n.classList.toggle("used", cur && used.some((c) => n.classList.contains(c)))
      );
    });
    el.classList.toggle("can-upgrade", upgradable.includes(g));
  });
  // Only the roles you have cards for are named: lose a card and the last role goes.
  els.gearHand.querySelectorAll(".roles").forEach((r, k) => r.classList.toggle("unfilled", k >= state.gear.length));

  renderPlay(byType, solved, card(state.stack[0]));
}

// Under the right hand: the attempt, and what to do next.
function renderPlay(byType, solved, sit) {
  const P = state.play;
  const main = roleCard("Main");

  const canTry = solved && canChange() && !!main;
  // One attempt button: the Main's approach is the one you use.
  const ma = mainApproach();
  const total = solved && ma ? score(byType, ma.label).total : null;
  els.approaches.innerHTML = `<button type="button" class="ap attempt ${total !== null && total >= sit.difficulty ? "good" : ""}" ${canTry && ma ? "" : "disabled"}>
      <span class="what">${ma ? `Attempt with ${emo(ma.icon)} ${ma.label}` : "No working Main"}</span><b>${total === null ? "–" : total} / ${sit.difficulty}</b></button>`;
  els.approaches.querySelector("button").addEventListener("click", () => ma && attempt(ma.label));
  renderCalc(byType, solved, sit);

  let prompt = "", buttons = "";
  if (!solved) prompt = "Finish the cast to see what your Main scores.";
  else if (P.phase === "build") prompt = "Drag a card into Main: its approach is the one you use.";
  else if (P.phase === "choose") prompt = `Reorder if you like, and try again. ${activeCount() < 2 ? "Fail again and the other escalation goes on too." : "<b>Both escalations are active: fail again and the game is lost.</b>"}`;
  else if (P.phase === "pick") {
    prompt = "<b>Not enough.</b> Choose an escalation, here or on the situation card: it counts against you from now on, and deals its damage. The card under the situation turns to show it.";
    buttons = sit.escalations.map((x, k) => `<button type="button" class="pick" data-k="${k}">${k ? "Right" : "Left"}: ${fillText(x.text, byType)}</button>`).join("");
  }
  else if (P.phase === "guard") {
    const d = P.damage;
    const n = guardTargets().length;
    const g = roleCard("Guard");
    prompt = `<b>${d.kind === "early" ? "Early hit (they acted first)" : "Late hit (the escalation)"}: ${d.left} damage to soak.</b> Click a card with a <b class="down">red border</b> to see it turned down a level, soaking its 🛡${g ? `; the Guard soaks the value in brackets (${esc(itemName(g))}: ${soakValue(g)})` : ""}. A card soaking at level 1 is lost.`;
  } else if (P.phase === "reward") {
    prompt = `<b>${P.result === "won" ? "Success" : "Not enough, but you learn"}: ${emo("⬆️")} ${P.points} point${P.points > 1 ? "s" : ""} left.</b> Click a card with a <b class="up">green border</b> to see it turned up a level: it costs the level it is at (1→2 costs 1, 2→3 costs 2, 3→4 costs 3). ${P.result === "won" && sit.act === 3 ? "This is the last reward: each level counts 2 toward your score, and unspent points count for nothing." : "Points you don't spend are lost."}`;
    buttons = `<button type="button" id="btn-skip">Done upgrading</button>`;
  } else if (P.phase === "won") prompt = "<b>Situation resolved.</b> Move on to the next one.";
  else if (P.phase === "victory") prompt = `<b>Act III is resolved: the story is yours. You win!</b> <span class="score">Score <b>${P.score.total}</b></span> = ${P.score.text}. Start a new run to play again.`;
  else if (P.phase === "over") prompt = `<b>The game is lost.</b> ${esc(P.log[P.log.length - 1] || "")} Start a new run.`;
  els.prompt.innerHTML = prompt;
  $("btn-next").disabled = P.phase !== "won";
  els.promptButtons.innerHTML = buttons;
  $("btn-skip")?.addEventListener("click", skipReward);
  els.promptButtons.querySelectorAll(".pick").forEach((b) => b.addEventListener("click", () => pickEscalation(+b.dataset.k)));

}

// ---------- Start ----------

function init() {
  els.gearHand = $("gear-hand");
  for (const id of ["hand", "calc", "approaches", "prompt"])
    els[id] = $(id);
  els.promptButtons = $("prompt-buttons");
  els.cards = {};
  buildTurnButtons();
  buildRoleRows();

  $("btn-next").addEventListener("click", nextSituation);
  $("acts").addEventListener("change", (ev) => { state.middle = +ev.target.value; });
  $("btn-shuffle").addEventListener("click", () => {
    state.gear.forEach((g) => g.el.remove());
    newRun();
  });
  document.addEventListener("keydown", (ev) => {
    if ($("preview")) { if (ev.key === "Escape") closePreview(); return; }
    const n = Number(ev.code.replace("Digit", ""));
    if (n >= 1 && n <= FAN) turn(state.stack[n], ev.shiftKey ? -1 : 1);
    else if (ev.key === "n") nextSituation();
  });

  buildSetPicker();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SETS_KEY)); } catch { /* storage unavailable */ }
  setSets(Array.isArray(saved) ? saved : DEFAULT_SETS);
  fitTable();
  addEventListener("resize", fitTable);
}

// ---------- Card sets ----------

// Tick one or more sets; changing them starts a new run with their cards mixed together:
// situations, names and equipment all come from the sets in play.
const DEFAULT_SETS = ["original"];
const SETS_KEY = "hand-rpg-sets";

function setSets(keys) {
  keys = Object.keys(CARD_SETS).filter((k) => keys.includes(k));
  if (!keys.length) keys = DEFAULT_SETS;
  state.sets = keys;
  CARDS = buildCards(keys);
  GEAR = gearFor(keys);
  // The left hand's cards are printed afresh for the sets in play.
  Object.values(els.cards).forEach((el) => el.remove());
  els.cards = {};
  state.rot = {};
  for (const c of CARDS) {
    els.cards[c.id] = buildCard(c);
    els.hand.insertBefore(els.cards[c.id], els.hand.querySelector(".turns"));
  }
  const menu = $("set-menu");
  menu.querySelectorAll("input").forEach((box) => {
    box.checked = keys.includes(box.value);
    box.disabled = box.checked && keys.length === 1;   // keep at least one
  });
  $("set-btn").textContent = keys.map((k) => CARD_SETS[k].label).join(" + ");
  try { localStorage.setItem(SETS_KEY, JSON.stringify(keys)); } catch { /* storage unavailable */ }
  state.gear.forEach((g) => g.el.remove());
  newRun();
}

function buildSetPicker() {
  const menu = $("set-menu"), button = $("set-btn"), picker = $("set-picker");
  menu.innerHTML = Object.entries(CARD_SETS)
    .map(([key, s]) => `<label class="set-option"><input type="checkbox" value="${key}"><span>${esc(s.label)}</span></label>`).join("");
  button.addEventListener("click", () => { menu.hidden = !menu.hidden; });
  document.addEventListener("pointerdown", (ev) => { if (!picker.contains(ev.target)) menu.hidden = true; });
  menu.addEventListener("change", () => setSets([...menu.querySelectorAll("input:checked")].map((b) => b.value)));
}

// Zoom the whole table to the window: as large as fits both ways on a big screen; on a short
// one (a phone held sideways) it fills the width and scrolls down.
let tableSize = null;
function fitTable() {
  const t = $("table");
  if (!tableSize) {
    t.style.zoom = 1;
    tableSize = { w: t.offsetWidth, h: t.offsetHeight };
  }
  const vw = document.documentElement.clientWidth, vh = innerHeight;   // width without a scrollbar
  const sw = vw / tableSize.w, sh = vh / tableSize.h;
  state.zoom = 0.99 * (vh < 560 ? sw : Math.min(sw, sh));
  t.style.zoom = state.zoom;
}

init();

// Reload on file changes when served by tools/serve.py.
(function watch() {
  let last = null;
  const poll = () =>
    fetch("/__stamp", { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((s) => {
        if (last && s !== last) location.reload();
        last = s;
        setTimeout(poll, 800);
      })
      .catch(() => {});
  if (["localhost", "127.0.0.1"].includes(location.hostname)) poll();   // only under tools/serve.py
  // Installable app (see sw.js). Not under tools/serve.py, where live reload wants fresh files.
  else if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();

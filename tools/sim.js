// Plays many three-act games with a sensible player, to tune the numbers.
//   node tools/sim.js [games] [json overrides]
// Overrides (all optional), e.g. '{"diff":[0,0,1],"dmg":[0,0,0],"reward":[0,0,0]}':
//   diff, dmg, reward, pace  per-act offsets added to every situation of that act
//   startLevel, guardBonus, plusBonus, minusPenalty, upgradeCost
//   sets  the card sets to play, e.g. ["lotr"] or ["original","marvel"] (default ["original"])
// Prints the share of games that get through Act I, Act II and Act III (a win).

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = {};
vm.createContext(ctx);
const files = ["cards.js", "equipment.js", ...fs.readdirSync(path.join(root, "sets")).map((f) => "sets/" + f)];
const src = files.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
vm.runInContext(src + "\nthis.buildCards=buildCards;this.gearFor=gearFor;this.dealGear=dealGear;this.GEAR_RULES=GEAR_RULES;", ctx);
const O0 = JSON.parse(process.argv[3] || "{}");
const SETS = O0.sets || ["original"];
const CARDS = ctx.buildCards(SETS), GEAR = ctx.gearFor(SETS), { GEAR_RULES } = ctx;

const N = Number(process.argv[2]) || 20000;
const O = JSON.parse(process.argv[3] || "{}");
const off = (k, act) => (O[k] ? O[k][act - 1] : 0);
const startLevel = O.startLevel ?? GEAR_RULES.startLevel;
const guardBonus = O.guardBonus ?? GEAR_RULES.guardBonus;
const plusBonus = O.plusBonus ?? 1;
const minusPenalty = O.minusPenalty ?? 2;
const upgradeCost = O.upgradeCost ?? GEAR_RULES.upgradeCost;

let seed = O.seed ?? 12345;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map((p) => [x, ...p])));
const st = (g, k) => g.def[k][g.level - 1];
const better = (x, y) => { for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

// The two corners of the edge of a type on a card: + on its left, − on its right.
function corners(c, type) {
  const e = c.edges.findIndex((x) => x.type === type);
  return { plus: c.corners[e].label, minus: c.corners[(e + 1) % 4].label };
}

function sitStats(s) {
  const own = (O.set && O.set[s.title]) || {};
  return {
    ...pick(s, own),
    difficulty: s.difficulty + off("diff", s.act),
    pace: s.pace + off("pace", s.act),
    damage: Math.max(1, s.damage + off("dmg", s.act)),
    reward: Math.max(0, s.reward + off("reward", s.act)),
    ...own,
  };
}
const pick = () => ({});

// Score one ordering of the hand against the situation.
function evaluate(order, boostTo, sit, cast, active) {
  const [main, match, boost] = order;
  if (!main) return { total: -99, init: 0 };
  const a = main.def.appr;
  let total = st(main, "value");
  if (match && match.def.appr === main.def.with) total += st(main, "match");
  if (boost && boostTo === "approach") total += st(boost, "boost");
  for (const t of sit.card.plus) if (cast[t].plus === a) total += plusBonus;
  sit.card.escalations.forEach((e, k) => { if (active[k] && cast[e.minus].minus === a) total -= minusPenalty; });
  const init = st(main, "init") + (boost && boostTo === "init" ? st(boost, "boost") : 0);
  return { total, init };
}

// The player tries every order and boost target: success first, then beating the pace, then
// the strongest Guard; failing that, beat the pace and score as high as possible.
function bestPlay(gear, sit, cast, active) {
  let best = null;
  for (const order of perms(gear)) for (const boostTo of ["approach", "init"]) {
    const { total, init } = evaluate(order, boostTo, sit, cast, active);
    const ok = total >= sit.difficulty, fast = init >= sit.pace;
    const g = order[3] ? st(order[3], "guard") + guardBonus : 0;
    const key = [ok ? 1 : 0, fast ? 1 : 0, ok ? g : total, ok ? total : g];
    if (!best || better(key, best.key))
      best = { key, order, total, init, ok, fast };
  }
  return best;
}

// Soak a hit: prefer a card that won't be lost, soaking the most; the Guard soaks a bit more.
function soak(gear, order, dmg) {
  while (dmg > 0) {
    if (!gear.length) return false;
    const soakOf = (g) => st(g, "guard") + (order[3] === g ? guardBonus : 0);
    const pick = gear.slice().sort((x, y) =>
      (y.level > 1) - (x.level > 1) || Math.min(soakOf(y), dmg) - Math.min(soakOf(x), dmg) || st(x, "value") - st(y, "value"))[0];
    dmg -= soakOf(pick);
    pick.level--;
    if (pick.level < 1) { gear.splice(gear.indexOf(pick), 1); order.splice(order.indexOf(pick), 1, undefined); }
  }
  return true;
}

// Spend points: cheapest first (which also mends cards about to be lost), the best value on ties.
function upgrade(gear, points) {
  for (;;) {
    const can = gear.filter((g) => g.level < 4 && upgradeCost[g.level] <= points);
    if (!can.length) return points;
    can.sort((x, y) => x.level - y.level || y.def.value[x.level] - x.def.value[x.level]);
    points -= upgradeCost[can[0].level];
    can[0].level++;
  }
}

function play() {
  const pool = shuffle(CARDS.slice());
  const take = (act) => pool.splice(pool.findIndex((c) => c.act === act), 1)[0];
  const story = [take(1), take(2), take(3)];
  const castCards = pool.splice(0, 3);
  const types = shuffle(["ally", "enemy", "object"]);
  const cast = {};
  types.forEach((t, i) => (cast[t] = corners(castCards[i], t)));
  const gear = ctx.dealGear(GEAR, GEAR_RULES.hand, rnd).map((def) => ({ def, level: startLevel }));

  for (let a = 0; a < 3; a++) {
    cast.place = corners(pool.shift(), "place");
    const c = story[a];
    const sit = { card: c, ...sitStats(c) };
    const rec = (perCard[c.title] ||= { act: c.act, seen: 0, passed: 0, stats: sitStats(c) });
    rec.seen++;
    const active = [false, false];
    for (;;) {
      if (!gear.length) return a;
      const p = bestPlay(gear, sit, cast, active);
      const order = p.order.slice();
      if (!p.ok && active[0] && active[1]) return a;
      if (!p.fast && !soak(gear, order, sit.damage)) return a;
      upgrade(gear, sit.reward);
      if (p.ok) {
        rec.passed++;
        // Winning Act III scores twice the levels of the cards still held.
        if (a === 2) scores.push(2 * gear.reduce((t, g) => t + g.level, 0));
        break;
      }
      // Choose the escalation that hurts least: the one whose best play afterwards scores more.
      let k = active[0] ? 1 : active[1] ? 0 : null;
      if (k === null) {
        const after = [0, 1].map((j) => { const t = active.slice(); t[j] = true; return gear.length ? bestPlay(gear, sit, cast, t).total : 0; });
        k = after[0] >= after[1] ? 0 : 1;
      }
      active[k] = true;
      if (!soak(gear, order, sit.damage)) return a;
    }
  }
  return 3;
}

const perCard = {};
const scores = [];
const reached = [0, 0, 0, 0];
for (let i = 0; i < N; i++) reached[play()]++;
const through = (n) => reached.slice(n).reduce((s, x) => s + x, 0) / N;
const pct = (x) => (100 * x).toFixed(1) + "%";
console.log(`${SETS.join(" + ")}: Act I ${pct(through(1))}  Act II ${pct(through(2))}  Act III (win) ${pct(through(3))}   (${N} games)`);
if (scores.length) {
  const sorted = scores.slice().sort((x, y) => x - y), q = (f) => sorted[Math.floor(f * (sorted.length - 1))];
  const avg = scores.reduce((t, x) => t + x, 0) / scores.length;
  console.log(`Score on a win: average ${avg.toFixed(1)}, middle half ${q(0.25)}–${q(0.75)}, range ${sorted[0]}–${sorted.at(-1)}`);
}
if (O.cards) for (const [t, r] of Object.entries(perCard).sort((x, y) => x[1].act - y[1].act || x[1].passed / x[1].seen - y[1].passed / y[1].seen))
  console.log(`  ${["I", "II", "III"][r.act - 1].padEnd(3)} ${pct(r.passed / r.seen).padStart(6)}  d${r.stats.difficulty} p${r.stats.pace} x${r.stats.damage} r${r.stats.reward}  ${t}`);

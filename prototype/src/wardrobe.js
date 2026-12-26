/* =====================================================================
   Wardrobe: a list of garments, inside first, put on the figure, moved, rested, and baked for distant figures. No page code here.
   ===================================================================== */
const Wardrobe = (() => {
const {clamp, mix, smooth, CM, METRE, FABRICS} = Cloth, F = Figure;
const GARMENT = {fabric: 'shirting', weight: .5, crisp: .5, stretch: .5, color: '#d9d4c8', pattern: 'plain', color2: '#4a5a73', scale: .4, covers: 'top', grain: 'straight', length: 66, ease: 12, shape: 0, flare: 0, gather: 0, rise: 0,
  sleeve: 'set', sleeveLen: 1, sleeveWide: .2, neck: 'round', neckWide: .15, neckDeep: .08, collar: 0, front: 'closed', done: 1, tucked: 'out', belt: 0, rolled: 0, wear: 0, split: 0};
const LIMITS = {weight: [0, 1], crisp: [0, 1], stretch: [0, 1], scale: [0, 1], length: [20, 150], ease: [-6, 60], shape: [0, 1], flare: [0, 1], gather: [0, 1], rise: [-18, 10], sleeveLen: [.12, 1], sleeveWide: [0, 1], neckWide: [0, 1], neckDeep: [0, 1], collar: [0, 1], done: [0, 1], belt: [0, 1], rolled: [0, 1], wear: [0, 1], split: [0, 1]};
const CHOICES = {fabric: Object.keys(FABRICS), pattern: ['plain', 'stripe', 'check', 'dot'], covers: ['top', 'skirt', 'legs'], grain: ['straight', 'bias'], sleeve: ['none', 'set', 'straight'], neck: ['round', 'v'], front: ['closed', 'buttons', 'open', 'wrap'], tucked: ['out', 'in']};
/* A fabric with its three sliders applied: the middle is the measured cloth. */
function cloth(g) { const f = FABRICS[g.fabric], w = 2 ** ((g.weight - .5) * 2), c = 4 ** ((g.crisp - .5) * 2), s = 3 ** ((g.stretch - .5) * 2); return {...f, weight: f.weight * w, thick: f.thick * Math.sqrt(w), bend: f.bend.map(b => b * c * w), give: f.give.map(q => q * s), shear: f.shear / s}; }
/* Only known settings with sensible values get through, whatever a recipe says. */
function clean(raw) { const o = {...GARMENT}; if (raw && typeof raw === 'object') for (const k of Object.keys(GARMENT)) { const v = raw[k]; if (k in LIMITS) { if (Number.isFinite(v)) o[k] = clamp(v, ...LIMITS[k]); } else if (k in CHOICES) { if (CHOICES[k].includes(v)) o[k] = v; } else if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) o[k] = v.toLowerCase(); } return o; }
/* What the cut can do in this cloth. The page tells the wearer when something had to give. */
function possible(raw, under = true) {
  const g = {...raw}, f = cloth(g), why = {}, give = Math.max(...f.give);
  if (g.covers !== 'top' && g.length > 105) g.length = 105;
  const least = give > 6 ? -6 : g.covers === 'top' ? g.front === 'closed' ? 7 : 4 : 3; if (g.ease < least) { why.ease = give > 6 ? '' : g.covers === 'top' && g.front === 'closed' ? 'A woven top that does not open needs at least 7 cm of ease to go on' : 'Woven cloth needs a little ease to move in'; g.ease = least; }
  const most = clamp(1.25 - f.thick * .35, .3, 1); if (g.gather > most) { why.gather = 'This cloth is too thick to gather more than this'; g.gather = most; }
  if (g.covers === 'skirt' && g.flare < .06 && g.gather < .1 && g.length > 62) { why.flare = 'A narrow skirt this long needs a little flare to walk in'; g.flare = .06; }
  if (g.covers === 'top') { g.gather = 0; g.sleeveLen *= 1 - .55 * g.rolled * (g.sleeve === 'none' ? 0 : 1); if (g.front === 'wrap') g.neck = 'v'; const neck = {open: .35, buttons: .6}[g.front] ?? 1; if (g.neckWide > neck) { g.neckWide = neck; why.neckWide = g.front === 'open' ? 'Worn open, a neckline wider than this slides off the shoulders' : 'Buttoned down the front, a neckline wider than this slides off the shoulders'; } if (g.tucked === 'in' && under) g.length = Math.min(g.length, 53); } // what is tucked in ends inside the waistband
  return {g, why};
}
const order = list => { const a = list.map((g, i) => ({g, i, rank: g.covers === 'top' ? i * 2 + 1 : i * 2 + (list.some((t, k) => t.covers === 'top' && t.tucked === 'in' && k > i && !list.some((u, m) => u.covers === 'top' && m < k && m > i)) ? 0 : 0)})); // a tucked top goes inside every waistband
  const low = a.filter(q => q.g.covers !== 'top'), tops = a.filter(q => q.g.covers === 'top'), inside = tops.filter(q => q.g.tucked === 'in' && low.length); return [...inside, ...a.filter(q => !inside.includes(q))]; };

const LEVEL = {close: {res: .2, sub: 7}, room: {res: .34, sub: 4}};
function dress(list, level = 'close') { // a figure wearing these garments
  const L = LEVEL[level], many = list.length > 2 ? 1.12 : 1, W = {list, level, sub: L.sub, time: 0, clock: 0, motion: 'still', go: 0, phase: 0, asleep: false, rest: 0, still: 0, wind: [0, 0, 0], windy: 0, garments: [], why: {}, turned: 0, M: null, sewn: 1, frame: 0};
  order(list).forEach(({g, i}, k) => { const p = possible(g, list.some(q => q.covers !== 'top')); W.why[i] = p.why; const c = Cloth.build(p.g, cloth(p.g), L.res * many, k); c.at = i; c.worn = p.g; hold(c, list); W.garments.push(c); });
  W.garments.forEach((c, k) => { spread(c, k); c.lift.fill(.012 * k); });
  W.M = F.pose(F.angles('still', 0, 0), 1); W.start = W.garments.map(c => c.pos.slice()); return W;
}
/* What keeps a garment up: a waistband, a belt, buttons. */
function hold(c, list) {
  const g = c.worn, p = c.pos; if (c.tags.nape) c.stay = c.tags.nape.map(i => ({i, at: [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]})); if (c.tags.band) c.belt = c.tags.band.map(i => ({i, bone: 0, at: [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]}));
  if (c.tags.buttons) c.links = c.tags.buttons.map(([a, b]) => [a, b, g.front === 'wrap' ? .1 : c.res * .66]);
  const tuck = g.covers === 'top' && g.tucked === 'in' && list.some(q => q.covers !== 'top'), belt = g.covers === 'top' ? Math.max(g.belt, tuck ? .75 : 0) : 0; c.tucked = tuck;
  if (belt > .02 && c.tags.waist && c.tags.waist.length) { const ring = new Set(c.tags.waist); let now = 0; for (let e = 0; e < c.rest.length; e++) if (c.dir[e] === 1 && ring.has(c.ei[e * 2]) && ring.has(c.ei[e * 2 + 1])) now += c.rest[e]; const lap = g.front === 'wrap' ? 1.3 : g.front === 'open' ? 0 : 1, want = (F.girth(-4.25) + .35) * lap, k = Math.min(1, mix(1, want / now, belt)); if (lap) { for (let e = 0; e < c.rest.length; e++) if (c.dir[e] === 1 && ring.has(c.ei[e * 2]) && ring.has(c.ei[e * 2 + 1])) c.rest[e] *= k; c.belt = c.tags.waist.map(i => ({i, bone: 0, at: [0, -4.25, 0]})); c.belted = g.belt > .1; } }
}
function spread(c, k) { if (!k) return; const p = c.pos; Cloth.normals(c); for (let i = 0; i < c.n; i++) { const a = i * 3, d = .05 * k; p[a] += c.nor[a] * d; p[a + 1] += c.nor[a + 1] * d * .4; p[a + 2] += c.nor[a + 2] * d; } }
const wake = W => { W.asleep = false; W.rest = W.still = 0; };
const DRESSING = 1.5; // seconds from sewing pose to standing at ease
/* From one movement to the next the limbs travel there. If they jumped, an arm would leave its sleeve behind. */
const CHANGE = .9, near = (a, b) => a + Math.round((b - a) / (2 * Math.PI)) * 2 * Math.PI;
function ease(W, to, dt) { if (W.from) { W.blend += dt / CHANGE; const t = smooth(0, 1, W.blend), a = W.from, o = {}; for (const k in to) o[k] = Array.isArray(to[k]) ? to[k].map((v, i) => mix(a[k][i], v, t)) : mix(k === 'turn' ? near(a[k], to[k]) : a[k], to[k], t); if (W.blend >= 1) W.from = null; to = o; } return W.angles = to; }
function tick(W, dt = 1 / 60) { // one frame of about 1/60 s
  W.clock += dt; W.frame++; const dressing = W.clock < DRESSING; W.sewn = 1 - smooth(.35, DRESSING - .15, W.clock);
  const quiet = W.motion === 'still' && W.go < .002 && W.windy < .01 && !dressing && W.turned === 0; if (quiet) W.still += dt; else if (!W.asleep || W.motion !== 'still' || W.windy >= .01) wake(W); if (W.asleep) return false;
  if (!dressing) { W.go = clamp(W.go + (W.motion === 'still' ? -dt * 1.6 : dt * 1.6)); if (W.go > 0) W.phase += dt; else W.phase = 0; } if (W.motion !== 'still' && W.motion !== W.last) { if (W.last && W.angles) { W.from = W.angles; W.blend = 0; } W.last = W.motion; }
  const g = W.go * W.go * (3 - 2 * W.go), next = F.pose(ease(W, F.angles(W.last || 'still', W.phase, g), dt), W.sewn), h = dt / W.sub, k = {margin: .04, fall: dressing ? smooth(0, .5, W.clock) * .9 + .1 : 1, top: 45, damp: 1, M: next};
  k.calm = .9 * smooth(1, 4, W.still); k.damp = dressing ? mix(14, 2, W.clock / DRESSING) : .6 + 9 * smooth(1.2, 5, W.still);
  // a gust builds over about a second
  W.blow = W.windy > (W.blow || 0) ? Math.min(W.windy, (W.blow || 0) + dt * 1) : W.windy; const gust = W.windy ? W.blow * (1 + .5 * Math.sin(W.clock * 2.3) + .35 * Math.sin(W.clock * 5.1 + 1)) : 0, wind = W.wind = [gust * 48, gust * 4, -gust * (17 + 12 * Math.sin(W.clock * .8))]; if (W.windy) Cloth.shelter(W.garments);
  W.garments.forEach((c, i) => { if ((W.frame + i) % 3 === 1 || !c.pairs) Cloth.near(c, W.garments.slice(0, i), W.still > 2.5 || (W.frame + i) % 6 !== 1); Cloth.air(c, dt, wind); });
  const from = W.M, now = from.map(m => m.slice()); let before = from;
  for (let s = 1; s <= W.sub; s++) { const t = s / W.sub, mid = s === W.sub ? next : now.map((m, b) => { const o = m.slice(); for (let q = 0; q < 12; q++) o[q] = mix(from[b][q], next[b][q], t); return o; }); Cloth.setPose(mid, before); before = mid; k.M = mid; k.turn = s - 1; for (const c of W.garments) Cloth.step(c, h, k); }
  W.M = next; let top = 0; for (const c of W.garments) { Cloth.normals(c); for (let a = 0; a < c.n * 3; a += 3) top = Math.max(top, c.vel[a] ** 2 + c.vel[a + 1] ** 2 + c.vel[a + 2] ** 2); } W.fast = Math.sqrt(top);
  if (quiet) { W.rest = W.fast < .12 ? W.rest + dt : 0; if (W.rest > .4 || W.still > 9) { W.asleep = true; for (const c of W.garments) c.vel.fill(0); } } return true;
}
/* Folds for distant figures: the settled garment, each point tied to the bones near it, drawn by the graphics card in any pose. */
function bake(W) {
  const back = W.M.map(m => { const o = new Float64Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 4 + c] = m[c * 4 + r]; for (let r = 0; r < 3; r++) o[r * 4 + 3] = -(o[r * 4] * m[3] + o[r * 4 + 1] * m[7] + o[r * 4 + 2] * m[11]); return o; });
  const via = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
  return W.garments.map(c => { const bone = new Uint8Array(c.n * 4), weight = new Float32Array(c.n * 4), soft = c.worn.covers === 'skirt' || c.worn.length > 75 ? .5 : .14;
    for (let i = 0; i < c.n; i++) { const x = c.pos[i * 3], y = c.pos[i * 3 + 1], z = c.pos[i * 3 + 2], w = new Float32Array(F.NB), mask = c.masks[i], sleeve = (mask & 3) > 0 && !(mask & 4); for (const p of F.PARTS) { if (!(p.bits & mask) || (!sleeve && p.zone.startsWith('arm'))) continue; const q = via(back[p.bone], x, y, z), d = F.cone(p, ...q); w[p.bone] = Math.max(w[p.bone], Math.exp(-Math.max(0, d) / soft)); }
      if (!(mask & 24)) { const q = via(back[1], x, y, z), e = via(back[0], x, y, z), up = F.spine(e[1]), t = sleeve ? .6 * Math.exp(-Math.max(0, F.torsof(...q)) / .1) : Math.exp(-Math.max(0, F.torsof(...e)) / soft); w[1] = Math.max(w[1], t * up); w[0] = Math.max(w[0], t * (1 - up)); }
      const best = [...w].map((q, b) => [q, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), sum = best.reduce((s, q) => s + q[0], 0) || 1; best.forEach(([q, b], k) => { bone[i * 4 + k] = b; weight[i * 4 + k] = q / sum; }); }
    return {bone, weight, pos: c.pos.slice(), nor: c.nor.slice(), back}; });
}
/* How well it sits: cloth inside the body, layers through each other, and threads pulled too far. In millimetres and percent. */
function faults(W) {
  Cloth.setPose(W.M, W.M); const out = {inside: 0, through: 0, crossed: 0, stretch: 0, long: 0, points: 0}; W.garments.forEach((c, k) => { out.points += c.n; for (let i = 0; i < c.n; i++) { const a = i * 3; for (let q = Cloth.touch(c.pos[a], c.pos[a + 1], c.pos[a + 2], 0, c.masks[i]); q-- > 0;) out.inside = Math.max(out.inside, Cloth.out[q * 5 + 3] * 123); }
    let s = []; for (let e = 0; e < c.rest.length; e++) if (c.dir[e] < 2) { const a = c.ei[e * 2] * 3, b = c.ei[e * 2 + 1] * 3; s.push(Math.hypot(c.pos[a] - c.pos[b], c.pos[a + 1] - c.pos[b + 1], c.pos[a + 2] - c.pos[b + 2]) / c.rest[e] - 1); } s.sort((a, b) => a - b); out.stretch = Math.max(out.stretch, 100 * s[Math.floor(s.length * .99)]); out.long = Math.max(out.long, 100 * s[s.length - 1]);
    if (k) { Cloth.near(c, W.garments.slice(0, k)); let n = 0; for (let i = 0; i < c.n; i++) { const j = c.over[i]; if (j < 0) continue; const o = c.inner[c.layer[i]], a = i * 3, b = j * 3, d = (c.pos[a] - o.pos[b]) * o.nor[b] + (c.pos[a + 1] - o.pos[b + 1]) * o.nor[b + 1] + (c.pos[a + 2] - o.pos[b + 2]) * o.nor[b + 2]; if (d < -.02) { n++; out.through = Math.max(out.through, -d * 123); } } out.crossed = Math.max(out.crossed, 100 * n / c.n); } }); return out;
}
return {GARMENT, LIMITS, CHOICES, LEVEL, DRESSING, clean, cloth, possible, order, dress, tick, bake, faults, wake};
})();

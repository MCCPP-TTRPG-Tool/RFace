/* =====================================================================
   Figure: a plain adult body that can be posed, for clothes to rest on.
   One description serves both the drawn skin and the contact shapes. Units: 1 = 12.3 cm, head centre at 0, soles near -12.8.
   Proportions: 170 cm tall; bust 88, waist 68, hip 94 cm.
   ===================================================================== */
const Figure = (() => {
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* Torso: half width, half depth and centre by height, joined by one smooth curve. */
const TORSO = [[-1.3, .42, .4, -.17], [-1.55, .78, .52, -.2], [-1.85, 1.2, .68, -.18], [-2.3, 1.27, .84, -.11], [-2.9, 1.25, 1.0, -.02], [-3.5, 1.1, .86, -.06], [-4.25, .98, .77, -.09], [-4.95, 1.18, .9, -.13], [-5.7, 1.36, 1.05, -.2], [-6.25, 1.3, .98, -.2], [-6.7, .95, .7, -.14]];
const T0 = -1.2, TH = .05, TN = 112, prof = new Float32Array(TN * 3); // sampled every TH downwards
for (let i = 0; i < TN; i++) {
  const y = T0 - i * TH; let k = 1; while (k < TORSO.length - 1 && y < TORSO[k][0]) k++;
  const at = j => TORSO[clamp(j, 0, TORSO.length - 1)], a = at(k - 1), b = at(k), w = a[0] - b[0], t = clamp((a[0] - y) / w);
  for (let c = 0; c < 3; c++) { const slope = j => { const p = at(j - 1), n = at(j + 1); return (n[c + 1] - p[c + 1]) / ((p[0] - n[0]) || 1); }, m = slope(k - 1) * w, n = slope(k) * w, t2 = t * t, t3 = t2 * t; prof[i * 3 + c] = (2 * t3 - 3 * t2 + 1) * a[c + 1] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * b[c + 1] + (t3 - t2) * n; }
}
function ring(y) { const f = clamp((T0 - y) / TH, 0, TN - 1.001), i = f | 0, t = f - i; return [0, 1, 2].map(c => mix(prof[i * 3 + c], prof[i * 3 + 3 + c], t)); }
const girth = y => { const [a, b] = ring(y), h = ((a - b) / (a + b)) ** 2; return Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))); };

/* Bones, in the pose the clothes are sewn in: arms 45 degrees out. */
const ARM = Math.PI / 4, U = 2.35, F = 2.0, side = s => ({S: [1.3 * s, -1.88, -.16], E: [(1.3 + U * Math.sin(ARM)) * s, -1.88 - U * Math.cos(ARM), -.16], W: [(1.3 + (U + F) * Math.sin(ARM)) * s, -1.88 - (U + F) * Math.cos(ARM), -.16], H: [(1.3 + (U + F + .95) * Math.sin(ARM)) * s, -1.88 - (U + F + .95) * Math.cos(ARM), -.12], J: [.68 * s, -5.95, -.12], K: [.74 * s, -9.15, -.04], A: [.76 * s, -12.25, -.16], B: [.84 * s, -12.56, .72]});
const L = side(1), R = side(-1), BONE = {pelvis: 0, chest: 1, head: 2, uL: 3, fL: 4, uR: 5, fR: 6, tL: 7, sL: 8, tR: 9, sR: 10}, NB = 11;
const PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9], ORIGIN = [[0, -5.4, -.1], [0, -4.4, -.1], [0, -1.15, -.12], L.S, L.E, R.S, R.E, L.J, L.K, R.J, R.K];
const cone = (bone, a, b, ra, rb, zone) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return {bone, a, d, dd: d[0] ** 2 + d[1] ** 2 + d[2] ** 2, ra, rb, zone}; };
const PARTS = [cone(BONE.chest, [0, -.75, -.1], [0, -1.7, -.2], .37, .42, 'top')];
PARTS.push(cone(BONE.pelvis, [0, -6.0, -.62], [0, -6.22, .12], .55, .48, 'seat')); for (const s of [1, -1]) PARTS.push(cone(BONE.pelvis, [.5 * s, -5.75, -.5], [.42 * s, -6.2, -.36], .66, .52, 'seat')); // the seat is round underneath, and tips with the pelvis
for (const [q, u, f, t, s, z] of [[L, BONE.uL, BONE.fL, BONE.tL, BONE.sL, 'L'], [R, BONE.uR, BONE.fR, BONE.tR, BONE.sR, 'R']]) PARTS.push(
  cone(BONE.chest, [q.S[0] * .2, -1.62, -.2], [q.S[0] * .97, -1.87, -.17], .32, .36, 'top'), cone(u, q.S, q.E, .42, .31, 'arm' + z), cone(f, q.E, q.W, .315, .21, 'arm' + z), cone(f, q.W, q.H, .2, .17, 'arm' + z),
  cone(t, q.J, q.K, .73, .47, 'leg' + z), cone(s, q.K, [q.K[0], -10.2, -.14], .46, .45, 'leg' + z), cone(s, [q.K[0], -10.2, -.14], q.A, .45, .28, 'leg' + z), cone(s, [q.A[0], -12.5, -.2], q.B, .27, .2, 'leg' + z));

const conef = (p, x, y, z) => { const {a, d} = p, px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * d[0] + py * d[1] + pz * d[2]) / p.dd); return Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - mix(p.ra, p.rb, t); };
const torsof = (x, y, z) => { const [a, b, c] = ring(clamp(y, -6.62, -1.3)), k = Math.hypot(x / a, (z - c) / b) || 1e-6, g = Math.hypot(x / (a * a), (z - c) / (b * b)) / k, d = k < .15 ? -Math.min(a, b) * .85 : (k - 1) / g; return Math.max(d, y + 1.3, -6.62 - y) ; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const dist = (x, y, z) => { let d = torsof(x, y, z) + .15 * (1 - clamp((y + 6.62) * 3)); /* rounded off underneath, as the shape cloth rests on is; a flat end would stick out through a skirt */ for (const p of PARTS) d = smin(d, conef(p, x, y, z), .11); return d; };

/* Drawn skin: the zero surface of that description, found cell by cell (surface nets), each corner tied to its bones. */
function skin(h = .1) {
  const lo = [-5.8, -12.95, -1.5], n = [11.6, 12.1, 2.8].map(v => Math.ceil(v / h) + 1), g = new Float32Array(n[0] * n[1] * n[2]).fill(9), id = (i, j, k) => (k * n[1] + j) * n[0] + i;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i += 1) g[id(i, j, k)] = dist(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const at = new Int32Array(g.length).fill(-1), P = [], idx = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const v = [], c = [0, 0, 0]; let m = 0; for (let q = 0; q < 8; q++) { v[q] = g[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; } if (!m || m === 255) continue; let e = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b) && (m >> a & 1) !== (m >> (a | b) & 1)) { const t = v[a] / (v[a] - v[a | b]); c[0] += (a & 1) + (b === 1 ? t : 0); c[1] += (a >> 1 & 1) + (b === 2 ? t : 0); c[2] += (a >> 2) + (b === 4 ? t : 0); e++; }
    at[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + c[0] / e) * h, lo[1] + (j + c[1] / e) * h, lo[2] + (k + c[2] / e) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = g[id(i, j, k)] < 0;
    if (s !== g[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], !s);
    if (s !== g[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], !s);
    if (s !== g[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], !s);
  }
  const N = new Float32Array(P.length), bone = new Uint8Array(P.length / 3 * 4), weight = new Float32Array(P.length / 3 * 4);
  for (let v = 0; v < P.length; v += 3) {
    const [x, y, z] = [P[v], P[v + 1], P[v + 2]], e = .02, nx = dist(x + e, y, z) - dist(x - e, y, z), ny = dist(x, y + e, z) - dist(x, y - e, z), nz = dist(x, y, z + e) - dist(x, y, z - e), l = Math.hypot(nx, ny, nz) || 1; N[v] = nx / l; N[v + 1] = ny / l; N[v + 2] = nz / l;
    const w = new Float32Array(NB), put = (b, d) => { w[b] = Math.max(w[b], Math.exp(-Math.max(0, d) / .1)); }, td = torsof(x, y, z), up = spine(y); for (const p of PARTS) put(p.bone, conef(p, x, y, z)); const tw = Math.exp(-Math.max(0, td) / .1); w[1] = Math.max(w[1], tw * up); w[0] = Math.max(w[0], tw * (1 - up));
    const best = [...w].map((q, b) => [q, b]).sort((a, b) => b[0] - a[0]).slice(0, 4), sum = best.reduce((s, q) => s + q[0], 0) || 1; best.forEach(([q, b], i) => { bone[v / 3 * 4 + i] = b; weight[v / 3 * 4 + i] = q / sum; });
  }
  return {pos: new Float32Array(P), nor: N, idx: new Uint32Array(idx), bone, weight};
}
const spine = y => smooth(-5.1, -3.5, y); // how much of the chest bone a height follows

/* Poses. Angles in radians; every movement is a function of time, so it can be replayed exactly. */
const REST = {lift: .22, bend: .12};
function angles(motion, t, go) { // go: 0 at the start of a movement, 1 once it is under way
  const a = {root: [0, 0, 0], turn: 0, lean: 0, twist: 0, tilt: 0, nod: 0, look: 0, armL: [0, REST.lift], armR: [0, REST.lift], foreL: REST.bend, foreR: REST.bend, legL: [0, .02], legR: [0, .02], kneeL: 0, kneeR: 0}, s = Math.sin;
  if (motion === 'walk') { const w = t * 5.2, p = s(w) * go; a.legL[0] = .42 * p; a.legR[0] = -.42 * p; a.kneeL = go * (.12 + .62 * Math.max(0, s(w + 2.1))); a.kneeR = go * (.12 + .62 * Math.max(0, s(w + 2.1 + Math.PI))); a.armL[0] = -.38 * p; a.armR[0] = .38 * p; a.foreL = a.foreR = mix(REST.bend, .42, go); a.twist = -.13 * p; a.tilt = .035 * p; a.root[1] = go * .07 * Math.abs(Math.cos(w)) - go * .1; a.lean = .04 * go; }
  if (motion === 'turn') { const c = t % 5 / 5; a.turn = go * 2 * Math.PI * smooth(.1, .6, c); a.armL[1] = a.armR[1] = mix(REST.lift, .5, go * smooth(0, .15, c) * (1 - smooth(.6, .85, c))); }
  if (motion === 'sway') { const p = s(t * 1.7) * go; a.tilt = .13 * p; a.twist = .3 * s(t * 1.7 - .6) * go; a.root[0] = .25 * p; a.legL[1] = .02 + .05 * p; a.legR[1] = .02 - .05 * p; a.armL[1] += .15 * go * (1 + p); a.armR[1] += .15 * go * (1 - p); }
  if (motion === 'reach') { const p = .5 - .5 * Math.cos(t * 1.3), q = p * go; a.armL[1] = mix(REST.lift, 2.45, q); a.armR[1] = mix(REST.lift, 2.45, q); a.lean = -.05 * q; a.nod = -.1 * q; }
  if (motion === 'squat') { const q = (.5 - .5 * Math.cos(t * 1.4)) * go; a.legL[0] = a.legR[0] = 1.25 * q; a.legL[1] = a.legR[1] = .02 + .16 * q; a.kneeL = a.kneeR = 1.9 * q; a.lean = .5 * q; a.armL[0] = a.armR[0] = .9 * q; a.root[1] = -(3.2 * (1 - Math.cos(1.25 * q)) + 3.1 * (1 - Math.cos(.65 * q))); a.root[2] = -(3.2 * Math.sin(1.25 * q) - 3.1 * Math.sin(.65 * q)) * .82; }
  if (motion === 'look') { a.look = .5 * s(t * .9) * go; a.nod = .1 * s(t * .6) * go; }
  if (motion !== 'still') a.lean += .006 * s(t * 1.6); return a;
}
const mul = (A, B) => { const o = new Float64Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0); return o; };
const about = (o, x, y, z) => { // turn about a joint: first z, then x, then y
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)], m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, 0, cx * sz, cx * cz, -sx, 0, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx, 0];
  for (let r = 0; r < 3; r++) m[r * 4 + 3] = o[r] - (m[r * 4] * o[0] + m[r * 4 + 1] * o[1] + m[r * 4 + 2] * o[2]); return m; };
function pose(a, sewn = 0) { // bone matrices from the sewing pose to the pose; sewn 1 keeps the sewing pose
  const s = 1 - sewn, turns = [[a.lean * .25, a.turn, a.tilt * .5], [a.lean * .75, a.twist, -a.tilt * 1.2], [a.nod - a.lean * .6, a.look - a.twist * .6, a.tilt * .5], [-a.armL[0], 0, a.armL[1] - ARM], [-a.foreL, 0, 0], [-a.armR[0], 0, ARM - a.armR[1]], [-a.foreR, 0, 0], [-a.legL[0], 0, a.legL[1]], [a.kneeL, 0, 0], [-a.legR[0], 0, -a.legR[1]], [a.kneeR, 0, 0]], M = [];
  for (let b = 0; b < NB; b++) { const [x, y, z] = turns[b], m = about(ORIGIN[b], x * s, y * s, z * s); if (!b) for (let k = 0; k < 3; k++) m[k * 4 + 3] += a.root[k] * s; M[b] = PARENT[b] < 0 ? Float64Array.from(m) : mul(M[PARENT[b]], m); }
  return M;
}
return {cone: conef, ring, girth, dist, skin, pose, angles, spine, PARTS, BONE, NB, ORIGIN, L, R, ARM, mul, torsof, prof, T0, TH, TN};
})();

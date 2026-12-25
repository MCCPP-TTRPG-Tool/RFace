/* =====================================================================
   Together: what the hair needs to know about the body it hangs on. The hair script asks; this answers from the figure and its clothes.
   Hair feels the clothes. Clothes do not feel the hair, which weighs next to nothing beside them.
   ===================================================================== */
const Host = (() => {
const same = Array.from({length: Figure.NB}, () => Float64Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0])), EVERY = 4, H = .34;
let from = same, to = same, steps = 1, at = 0, still = true, garments = [], head = same[2], chest = same[1], was = same[1], turn = 0;
const between = (a, b, t) => { const o = new Float64Array(12); for (let i = 0; i < 12; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };
/* Before a figure's hair moves: its last pose and its new one, the clothes it can touch, and how many steps the hair will take. */
function begin(a, b, n, quiet, worn) { from = a; to = b; steps = Math.max(1, n); at = 0; still = quiet; garments = worn; head = a[2]; chest = was = a[1]; Cloth.setPose(b, b); }
function next() { at = Math.min(at + 1, steps); const t = at / steps; was = chest; head = between(from[2], to[2], t); chest = between(from[1], to[1], t); }
/* Every few frames each low strand point looks for what it could rest on: the nearest cloth, or bare skin. In between it keeps to that spot, which moves with the cloth or the chest. */
const first = new Int32Array(8192), after = new Int32Array(60000), ref = new Int32Array(60000), cell = (x, y, z) => ((Math.floor(x / H) * 73856093) ^ (Math.floor(y / H) * 19349663) ^ (Math.floor(z / H) * 83492791)) & 8191;
function scan(pos, live, N, G, seen, all) { // seen: {kind, cloth, skin} for this head of hair
  turn = (turn + 1) % EVERY; let n = 0; first.fill(-1); garments.forEach((c, k) => { const p = c.pos; for (let i = 0; i < c.n; i++) { if (p[i * 3 + 1] > chest[7] + .2) continue; const q = cell(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); ref[n] = k * 65536 + i; after[n] = first[q]; first[q] = n++; } });
  for (let g = 0; g < G; g++) { if (!live(g) || (!all && g % EVERY !== turn)) continue; for (let j = 2; j < N; j++) { const i = g * N + j, a = i * 3, x = pos[a], y = pos[a + 1], z = pos[a + 2]; seen.kind[i] = 0; if (y - chest[7] > -.6) continue;
    let best = H * H * 1.5, hit = -1; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let e = first[cell(x + dx * H, y + dy * H, z + dz * H)]; e >= 0; e = after[e]) { const k = ref[e] >> 16, b = (ref[e] & 65535) * 3, p = garments[k].pos, d = (p[b] - x) ** 2 + (p[b + 1] - y) ** 2 + (p[b + 2] - z) ** 2 - k * .02; if (d < best) { best = d; hit = ref[e]; } } // of two layers, the outer one
    if (hit >= 0) { seen.kind[i] = 1; seen.cloth[i] = hit; continue; }
    const m = Cloth.touch(x, y, z, .3, 127); if (!m) continue; let k = 0; for (let q = 1; q < m; q++) if (Cloth.out[q * 5 + 3] > Cloth.out[k * 5 + 3]) k = q; const o = Cloth.out.subarray(k * 5, k * 5 + 4), d = .3 - o[3], M = to[1], s = i * 6, px = x - o[0] * d - M[3], py = y - o[1] * d - M[7], pz = z - o[2] * d - M[11]; seen.kind[i] = 2; for (let c = 0; c < 3; c++) { seen.skin[s + c] = M[c] * px + M[4 + c] * py + M[8 + c] * pz; seen.skin[s + 3 + c] = M[c] * o[0] + M[4 + c] * o[1] + M[8 + c] * o[2]; } } } // kept in the chest's own frame
}
const sight = n => ({kind: new Uint8Array(n), cloth: new Int32Array(n), skin: new Float32Array(n * 6)});
/* Keeps strand point a (index times three) outside what it rests on. True when it touches. */
function push(pos, a, margin, seen) { const i = a / 3, kind = seen.kind[i]; if (!kind) return false; let x, y, z, d;
  if (kind === 1) { const c = garments[seen.cloth[i] >> 16]; if (!c) return false; const b = (seen.cloth[i] & 65535) * 3, p = c.pos, N = c.nor; if (b >= p.length) return false; x = N[b]; y = N[b + 1]; z = N[b + 2];
    if (c.piece[b / 3] === 6) { const M = chest, u = p[b] - M[3], v = p[b + 1] - M[7], w = p[b + 2] - M[11], lx = M[0] * u + M[4] * v + M[8] * w, lz = M[2] * u + M[6] * v + M[10] * w + .17, l = Math.sqrt(lx * lx + lz * lz) || 1, a = lx / l, e = lz / l; if (x * (M[0] * a + M[1] * .5 + M[2] * e) + y * (M[4] * a + M[5] * .5 + M[6] * e) + z * (M[8] * a + M[9] * .5 + M[10] * e) < 0) { x = -x; y = -y; z = -z; } x += (M[0] * a + M[2] * e) * .7; y += (M[4] * a + M[6] * e) * .7; z += (M[8] * a + M[10] * e) * .7; const s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); x *= s; y *= s; z *= s; } // a collar that has turned over shows its lining: outside is away from the neck, and it slopes outward so hair slides off
    const u = pos[a] - p[b], v = pos[a + 1] - p[b + 1], w = pos[a + 2] - p[b + 2], up = u * x + v * y + w * z, side = Math.sqrt(Math.max(0, u * u + v * v + w * w - up * up)); d = up - Math.min(margin, .1) - .045 + Math.max(0, side - .17) * 1.3; // past its own patch the surface falls away, so hair drops over a hem or a collar's edge instead of lying on air
    if (d < -.6) return false; }
  else { const s = i * 6, k = seen.skin, M = chest; x = M[0] * k[s + 3] + M[1] * k[s + 4] + M[2] * k[s + 5]; y = M[4] * k[s + 3] + M[5] * k[s + 4] + M[6] * k[s + 5]; z = M[8] * k[s + 3] + M[9] * k[s + 4] + M[10] * k[s + 5]; d = (pos[a] - M[0] * k[s] - M[1] * k[s + 1] - M[2] * k[s + 2] - M[3]) * x + (pos[a + 1] - M[4] * k[s] - M[5] * k[s + 1] - M[6] * k[s + 2] - M[7]) * y + (pos[a + 2] - M[8] * k[s] - M[9] * k[s + 1] - M[10] * k[s + 2] - M[11]) * z - Math.min(margin, .1) - .015; }
  if (d >= 0) return false; const m = Math.min(-d, .12); pos[a] += x * m; pos[a + 1] += y * m; pos[a + 2] += z * m; return true; }
/* How far the chest carried a point resting on it in the last step. Hair is held by friction against the body, not against the room. */
const ride = new Float64Array(3);
function carried(x, y, z) { const A = was, B = chest, u = x - A[3], v = y - A[7], w = z - A[11], p = A[0] * u + A[4] * v + A[8] * w, q = A[1] * u + A[5] * v + A[9] * w, r = A[2] * u + A[6] * v + A[10] * w; ride[0] = B[0] * p + B[1] * q + B[2] * r + B[3] - x; ride[1] = B[4] * p + B[5] * q + B[6] * r + B[7] - y; ride[2] = B[8] * p + B[9] * q + B[10] * r + B[11] - z; return ride; }
return {carried, begin, next, scan, sight, push, quiet: () => still, get head() { return head; }, get chest() { return chest; }};
})();

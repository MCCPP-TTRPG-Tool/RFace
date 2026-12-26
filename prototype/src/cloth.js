/* =====================================================================
   Cloth: a garment is flat pieces with real measurements, sewn together and left to fall on the figure.
   Fabric numbers are in SI units (kg/m2, N/m, N m); lengths in the scene are units of 12.3 cm.
   ===================================================================== */
const Cloth = (() => {
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const CM = 1 / 12.3, METRE = .123, GRAVITY = 9.81 / METRE, F = Figure;

/* ---------- Pieces ---------- */
/* Collects points, and the rules between them, while a garment is being cut and sewn. */
function maker() {
  const P = [], uv = [], piece = [], stretch = [], bend = [], tris = [], area = [], free = [];
  const m = {P, uv, piece, stretch, bend, tris, area, free, flat: [], tags: {}, side: [], now: 0,
    point(p, u, v, k) { P.push(...p); uv.push(u, v); piece.push(k); area.push(0); return P.length / 3 - 1; },
    // dir: 0 along the warp (down the garment), 1 along the weft (around it), 2 across both. ease > 1: longer cloth sewn into a shorter seam.
    join(a, b, rest, dir) { if (a !== b) stretch.push([a, b, rest, dir, m.now]); },
    fold(a, b, c, l0, l1, dir) { if (a !== b && b !== c && a !== c) bend.push([a, b, c, l0, l1, dir, m.now]); },
    tri(a, b, c, s, A = [0, 0], B = A, D = A) { if (a !== b && b !== c && a !== c) { tris.push(a, b, c); m.side.push(m.now); m.flat.push(...A, ...B, ...D); for (const q of [a, b, c]) area[q] += s / 3; } },
    /* A seam that has come open: the points along it are doubled, and everything on one side of it takes the new ones. */
    open(run, side) {
      const twin = new Map(run.slice(1, -1).map(i => [i, m.point(P.slice(i * 3, i * 3 + 3), uv[i * 2], uv[i * 2 + 1], piece[i])])), get = i => twin.get(i) ?? i; twin.forEach((t, i) => { area[t] = area[i] /= 2; });
      for (let t = 0; t < tris.length; t++) if (m.side[t / 3 | 0] === side) tris[t] = get(tris[t]);
      for (let e = bend.length; e-- > 0;) { const b = bend[e], at = b.slice(0, 3).map(i => twin.has(i)); if (b[5] === 1 && at[1]) bend.splice(e, 1); else if (b[6] === side) for (let k = 0; k < 3; k++) b[k] = get(b[k]); } // cloth no longer bends as one across the gap
      const edge = []; for (const e of stretch) { if (e[4] === side) { e[0] = get(e[0]); e[1] = get(e[1]); } else if (side % 1 && e[3] === 0 && run.includes(e[0]) && run.includes(e[1])) edge.push([get(e[0]), get(e[1]), e[2], 0, side]); } stretch.push(...edge);
    },
    /* A piece laid out as rows (down) by columns (across). ids[r][c] are points, flat[r][c] their place on the flat pattern in units. */
    sew(ids, flat, loop, cone = 0, cut = 0) { // cut: a column of a tube along which it may come open
      const from = tris.length, name = m.now = Math.floor(m.now) + 1;
      const R = ids.length, C = ids[0].length, wide = flat.map(f => Math.abs(f[C - 1][0] - f[0][0]) / (C - 1)), straight = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      // A tube that widens is cut as a curved piece, so each column runs straight down its own middle.
      const near = (r, c, q, e) => { const a = flat[r][c], b = flat[q][e]; if (!loop && Math.max(r, q) > cone) return straight(a, b); const x = c === e ? 0 : (wide[r] + wide[q]) / 2 * Math.abs(c - e); return Math.hypot(x, a[1] - b[1]); };
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        m.now = name + (c < cut ? .5 : 0); const right = c + 1 < C, below = r + 1 < R; if (right) m.join(ids[r][c], ids[r][c + 1], near(r, c, r, c + 1), 1); if (below) m.join(ids[r][c], ids[r + 1][c], near(r, c, r + 1, c), 0);
        if (right && below) { m.join(ids[r][c], ids[r + 1][c + 1], near(r, c, r + 1, c + 1), 2); m.join(ids[r][c + 1], ids[r + 1][c], near(r, c + 1, r + 1, c), 2);
          const s = (near(r, c, r, c + 1) + near(r + 1, c, r + 1, c + 1)) / 2 * (Math.abs(flat[r][c][1] - flat[r + 1][c][1]) + Math.abs(flat[r][c + 1][1] - flat[r + 1][c + 1][1])) / 4;
          const a = ids[r][c], b = ids[r][c + 1], d = ids[r + 1][c], e = ids[r + 1][c + 1], A = flat[r][c], B = flat[r][c + 1], D = flat[r + 1][c], E = flat[r + 1][c + 1]; if ((r + c) & 1) { m.tri(a, d, b, s, A, D, B); m.tri(b, d, e, s, B, D, E); } else { m.tri(a, d, e, s, A, D, E); m.tri(a, e, b, s, A, E, B); } }
        if (r + 2 < R) m.fold(ids[r][c], ids[r + 1][c], ids[r + 2][c], near(r, c, r + 1, c), near(r + 1, c, r + 2, c), 0);
        if (c + 2 < C) m.fold(ids[r][c], ids[r][c + 1], ids[r][c + 2], near(r, c, r, c + 1), near(r, c + 1, r, c + 2), 1);
      }
      if (loop) for (let r = 0; r < R; r++) { const l = near(r, 0, r, 1); m.fold(ids[r][C - 2], ids[r][0], ids[r][1], l, l, 1); } // a tube: its last column is its first
      m.now = name; let out = 0; for (let t = from; t < tris.length; t += 3) { const p = k => P.slice(tris[t + k] * 3, tris[t + k] * 3 + 3), a = p(0), b = p(1), c = p(2), u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], e = .02, [x, y, z] = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3); out += n[0] * (F.dist(x + e, y, z) - F.dist(x - e, y, z)) + n[1] * (F.dist(x, y + e, z) - F.dist(x, y - e, z)) + n[2] * (F.dist(x, y, z + e) - F.dist(x, y, z - e)); }
      if (out < 0) for (let t = from; t < tris.length; t += 3) { [tris[t + 1], tris[t + 2]] = [tris[t + 2], tris[t + 1]]; const f = t * 2, F2 = this.flat; [F2[f + 2], F2[f + 3], F2[f + 4], F2[f + 5]] = [F2[f + 4], F2[f + 5], F2[f + 2], F2[f + 3]]; } // every piece shows its right side outward
    }};
  return m;
}
const around = (y, th, gap) => { const [a, b, c] = F.ring(y); return [Math.sin(th) * (a + gap), y, c + Math.cos(th) * (b + gap)]; };
let room = .34, layer = 0; // cloth rests a few millimetres off the skin and outside whatever is under it, so every piece is cut that much longer round
const girth = y => F.girth(y) + room;
const fitGap = (y, w) => Math.max(.04, (w - F.girth(y)) / (2 * Math.PI)); // how far off the body a ring of cloth of length w sits
const SHOULDER = {neck: [.5, -1.27], tip: [1.44, -1.56]}, UNDERARM = -2.62, WAIST = -4.25, HIP = -5.7, CROTCH = -6.78;

/* Body of a top, dress or coat, with its sleeves. Every garment that covers the chest is these pieces with different numbers. */
function bodice(m, g, res) {
  const ease = g.ease * CM, chest = girth(-2.9) + ease, straight = g.sleeve === 'straight';
  const under = UNDERARM - clamp((g.ease - 6) / 40) * .55 - (straight ? .35 : 0), hem = Math.min(under - .5, -1.35 - g.length * CM), down = Math.max(4, Math.round((under - hem) / res)), up = Math.max(5, Math.round((SHOULDER.tip[1] - under) / res * .92)), rows = down + up;
  const round = chest + Math.max(0, (g.shape > .5 ? WAIST : -2.9) - hem) * g.flare * 2 * Math.PI, half = Math.max(8, Math.round(chest / 4 / res), Math.round(Math.min(round / 2.4, chest * 1.7) / 4 / res)), cols = half * 2; // a wide hem needs more points round it, or a leg fits between two of them
  const open = g.front !== 'closed', lap = g.front === 'wrap' ? .62 : g.front === 'open' ? -.02 : open ? .2 : 0; // how far each front reaches past the middle, as a share of the half width
  const tip = SHOULDER.tip[0] + clamp((g.ease - 8) / 40) * .55 + (straight ? .25 : 0), neckW = SHOULDER.neck[0] + .1 + g.neckWide * .55;
  // Width of a quarter of the garment at a height: straight from the chest, or taken in to the waist with darts; then flared or let out over the hip.
  const quarter = y => { const box = chest / 4, body = (girth(clamp(y, -5.7, -2.9)) + ease * (y < WAIST ? .75 : .9)) / 4, fit = mix(box, Math.min(body, box * 1.2), g.shape * smooth(-2.9, -3.4, y)), over = (girth(clamp(y, -5.75, WAIST)) + 4 * CM) / 4; return Math.max(fit, y < WAIST ? over : 0) + Math.max(0, (g.shape > .5 ? WAIST : -2.9) - y) * g.flare * Math.PI / 2; };
  const armhole = t => { const w = quarter(under); return straight ? mix(w, tip, smooth(0, .35, t)) : t < .5 ? mix(w, tip - .1, Math.sin(t * Math.PI) ** .8) : mix(tip - .1, tip, (t - .5) * 2); };
  const halfAt = (y, r) => r <= down ? quarter(y) : armhole((r - down) / up);
  const low = g.front === 'wrap' ? WAIST : SHOULDER.neck[1] - .12 - g.neckDeep * 2.1, slit = lap; // where an opened front begins to turn aside for the neck
  const inner = (y, w) => { if (y <= low) return -slit * w; const t = clamp((y - low) / (SHOULDER.neck[1] - low)); return g.front === 'wrap' ? mix(-slit * w, neckW, t) : Math.max(-slit * w, neckW * (g.neck === 'v' ? t : Math.sqrt(1 - (1 - t) ** 2))); };
  const panel = (front, part) => { // part: 0 whole, -1 or 1 one front of an opened garment
    const z = front ? 1 : -1, n = part ? half + Math.max(0, Math.round(lap * half)) : cols, ids = [], flat = [];
    for (let r = 0; r <= rows; r++) {
      const v = r / rows, base = r <= down ? mix(hem, under, r / down) : mix(under, SHOULDER.tip[1], (r - down) / up), w = halfAt(base, r), row = [], f = [];
      for (let c = 0; c <= n; c++) {
        let y = base; const a0 = part ? inner(r <= down ? base : mix(under, SHOULDER.neck[1], (r - down) / up), w) / w : 0, u = part ? (part > 0 ? mix(a0, 1, c / n) : mix(-1, -a0, c / n)) : c / n * 2 - 1, x = u * w, ax = Math.abs(x);
        if (r > down) { // the top edge runs up the shoulder and dips around the neck
          const t = (r - down) / up, top = ax > neckW ? mix(SHOULDER.neck[1], SHOULDER.tip[1], clamp((ax - neckW) / Math.max(.1, tip - neckW))) : front && g.neck === 'v' ? mix(SHOULDER.neck[1] - g.neckDeep * 2.1 - .12, SHOULDER.neck[1], ax / neckW) : SHOULDER.neck[1] - (front ? .12 + g.neckDeep * 2.1 : .08 + g.neckDeep * .35) * Math.sqrt(Math.max(0, 1 - (ax / neckW) ** 2)); y = mix(under, top, t); if (part) y = mix(under, mix(SHOULDER.neck[1], SHOULDER.tip[1], clamp((ax - neckW) / Math.max(.1, tip - neckW))), t); }
        const wide = r <= down ? w * 4 : quarter(under) * 4, gap = fitGap(clamp(y, HIP - .3, -2.3), wide) + (part && u * part < .12 ? (part > 0 ? .1 : .04) : 0) + .03; let p;
        if (y < -2.2) p = around(y, 0, gap); const th = u * Math.PI / 2; if (y < -2.2) p = around(Math.max(y, -6.4), front ? th : Math.PI - th, gap), p[1] = y;
        const chestZ = (() => { const [a, b, q] = F.ring(clamp(y, -5, -1.7)); return q + z * (b + .1 + layer * .13) * Math.sqrt(Math.max(.04, 1 - (x / (a + .35 + layer * .13)) ** 2)); })(), flatP = [x, y, mix(chestZ, -.17 + z * (.06 + layer * .05), smooth(-1.95, -1.25, y) * (ax > neckW * .8 ? 1 : .55))], k = smooth(-2.75, -2.2, y); p = p ? p.map((q, i) => mix(q, flatP[i], k)) : flatP; p[1] += layer * .07 * k;
        row.push([p, x, y]); f.push([x, y]);
      }
      ids.push(row); flat.push(f);
    }
    return {ids, flat, n};
  };
  const back = panel(false, 0), fronts = open ? [panel(true, -1), panel(true, 1)] : [panel(true, 0)], S = m.piece.length;
  const place = (Q, k) => { Q.ids = Q.ids.map(row => row.map(([p, x, y]) => m.point(p, x, y, k))); };
  place(back, 0);
  const seamL = [], seamR = []; // side and armhole edges, shared where they are sewn
  fronts.forEach((Q, q) => { const left = !open || q === 1, right = !open || q === 0; // left: the wearer's left, +x
    Q.ids = Q.ids.map((row, r) => row.map(([p, x, y], c) => { const sideSeam = r <= down, outer = c === Q.n && left ? back.ids[r][cols] : c === 0 && right ? back.ids[r][0] : -1; if (outer >= 0 && sideSeam) return outer;
      if (r === rows && Math.abs(x) >= neckW - .03) { let best = 0, at = 9; back.ids[rows].forEach((id, k) => { const d = Math.abs(back.flat[rows][k][0] - x); if (d < at) { at = d; best = id; } }); return best; } // shoulder seam
      return m.point(p, x, y, 1 + q); })); });
  // Uneven columns can leave two front points on one back point at the shoulder; the maker ignores such empty edges.
  m.sew(back.ids, back.flat, false, down); fronts.forEach(Q => m.sew(Q.ids, Q.flat, false, open ? 0 : down));
  for (let r = 0; r <= down; r++) { const A = back.ids[r], bL = open ? fronts[1] : fronts[0], bR = fronts[0], l = quarter(0) / half; m.fold(A[cols - 1], A[cols], bL.ids[r][bL.n - 1], l, l, 1); m.fold(A[1], A[0], bR.ids[r][1], l, l, 1); }
  m.tags.hem = [...back.ids[0], ...fronts.flatMap(Q => Q.ids[0])]; m.tags.waist = []; const wr = Math.round((WAIST - hem) / (under - hem) * down); if (wr >= 0 && wr <= down) m.tags.waist = [...back.ids[wr], ...fronts.flatMap(Q => Q.ids[wr])];
  const edgeL = [], edgeR = []; if (open) for (let q = 0; q <= rows; q++) if (fronts[1].flat[q][0][1] >= low - .02) { edgeR.push(fronts[0].ids[q][fronts[0].n]); edgeL.unshift(fronts[1].ids[q][0]); }
  const nape = back.ids[rows].filter((_, c) => Math.abs(back.flat[rows][c][0]) < neckW + .05); if (open) { const i = nape.lastIndexOf(edgeR[edgeR.length - 1]); if (i >= 0) nape.splice(0, i + 1); const j = nape.indexOf(edgeL[0]); if (j >= 0) nape.splice(j); } // the front edges meet the back neck at the shoulder seam, once
  if (g.front === 'open') m.tags.nape = nape.slice(); m.tags.neck = open ? [...edgeR, ...nape, ...edgeL] : [...nape, ...fronts[0].ids[rows].filter((_, c) => Math.abs(fronts[0].flat[rows][c][0]) < neckW + .05)]; m.tags.top = {back, fronts, down, rows, neckW};
  if (open && g.front !== 'open') { // buttons down the middle, or a wrap held at the waist
    const [A, B] = fronts, mid = Q => Q.ids.map((row, r) => { let b = 0; Q.flat[r].forEach((f, c) => { if (Math.abs(f[0]) < Math.abs(Q.flat[r][b][0])) b = c; }); return row[b]; }), a = mid(A), b = mid(B); m.tags.buttons = []; m.tags.studs = [];
    const top = g.front === 'wrap' ? Math.round(rows * .62) : rows, step = Math.max(1, Math.round(8.5 * CM / res)), last = Math.floor(rows - 1 - (1 - g.done) * (rows - 1)); let high = 0; for (let r = 0; r <= rows; r++) if (Math.abs(A.flat[r][A.n][0]) <= slit * halfAt(0, 0) + .2 && A.flat[r][A.n][1] <= low) high = r;
    // Between buttons a placket lies flat, so every row up to the top button is held; the buttons themselves are drawn.
    if (g.front === 'wrap') { for (let r = 0; r <= rows; r++) if (wr >= 0 && Math.abs(r - wr) <= 1) m.tags.buttons.push([a[r], b[r]]); } else for (let r = Math.min(last, high), k = 0; r > 1; r--, k++) { m.tags.buttons.push([a[r], b[r]]); if (k % step === 0) m.tags.studs.push(b[r]); }
    if (g.front === 'wrap' && !m.tags.buttons.length) m.tags.buttons.push([a[Math.max(0, wr)], b[Math.max(0, wr)]]);
  }
  if (g.sleeve !== 'none') for (const s of [1, -1]) { // sleeve: a tapering tube sewn into the armhole
    const fr = s > 0 ? fronts[fronts.length - 1] : fronts[0], bc = s > 0 ? cols : 0, fc = s > 0 ? fr.n : 0, loop = []; for (let r = down; r <= rows; r++) loop.push(back.ids[r][bc]); for (let r = rows - 1; r > down; r--) loop.push(fr.ids[r][fc]);
    const seen = [...new Set(loop)], n = seen.length, low = mix(under, SHOULDER.tip[1], .3); seen.forEach(i => { if (m.P[i * 3 + 1] > low) (m.tags.onArm ||= new Map()).set(i, s > 0 ? 1 : 2); }); const bone = s > 0 ? F.L : F.R, past = tip - SHOULDER.tip[0], len = Math.max(.35, g.sleeveLen * 4.95 - past), wide = room + (straight ? 2.6 + g.sleeveWide * 3.4 : 2.85 + ease * .22 + g.sleeveWide * 2.4), cuff = straight ? wide : mix(room + 1.6 + g.sleeveWide * 3.2, wide, clamp(1.1 - g.sleeveLen)), cap = straight ? .02 : .48, k = Math.max(3, Math.round((len + cap * .7) / res));
    const dir = [bone.E[0] - bone.S[0], bone.E[1] - bone.S[1], 0], dl = Math.hypot(...dir), ax = dir.map(v => v / dl), upv = [-ax[1] * s, ax[0] * s, 0], ids = [], flat = []; if (upv[1] < 0) { upv[0] *= -1; upv[1] *= -1; }
    for (let r = 0; r <= k; r++) { const t = r / k, w = mix(wide, cuff, smooth(0, 1, t)), row = [], f = [], rad = Math.max(w / (2 * Math.PI), .42 + layer * .09);
      for (let c = 0; c <= n; c++) { const q = c / n, a = q * 2 * Math.PI, crown = cap * Math.sin(q * Math.PI) ** 2; f.push([(q - .5) * w, crown - t * (len + crown)]);
        if (c === n) { row.push(row[0]); continue; } if (!r) { row.push(seen[c]); continue; }
        const at = .42 + past * 1.15 + len - (1 - t) * (len + crown * .8), z = -Math.sin(a) * rad, uq = -Math.cos(a) * rad; row.push(m.point([0, 1, 2].map(i => bone.S[i] + ax[i] * at + upv[i] * uq + (i === 2 ? z : 0)), (q - .5) * w, crown - t * (len + crown), s > 0 ? 4 : 5)); }
      ids.push(row); flat.push(f); }
    m.sew(ids, flat, true); (m.tags.cuffs ||= []).push(ids[k].slice(0, n));
  }
  if (g.split) { const a = down - Math.round(3 * CM / res), run = back.ids.slice(Math.max(1, a - Math.round((5 + g.split * 16) * CM / res)), a + 1).map(row => row[cols]); if (run.length > 2) m.open(run, open ? 3 : 2); } // the side seam, below the arm
  if (g.collar > .02) { // a collar stands up from the neck edge and, once tall enough, turns over and falls. Its lining holds that shape.
    const edge = open ? m.tags.neck : [...back.ids[rows].filter((_, c) => Math.abs(back.flat[rows][c][0]) < neckW), ...fronts[0].ids[rows].filter((_, c) => Math.abs(fronts[0].flat[rows][c][0]) < neckW).reverse()], line = edge.filter((v, i) => i === 0 || v !== edge[i - 1]); if (!open && line[line.length - 1] === line[0]) line.pop();
    const n = line.length, tall = g.collar * 9 * CM, stand = Math.min(tall, 2.2 * CM + tall * .16), k = Math.max(2, Math.round(tall / (res * .7))), P = i => m.P.slice(i * 3, i * 3 + 3), ids = [line.slice()], flat = [line.map((_, c) => [c * res, 0])]; m.tags.shape = [];
    for (let r = 1; r <= k; r++) { const row = []; line.forEach((id, c) => { const p = P(id), end = open ? Math.min(c, n - 1 - c) / (n * .22) : 1, full = clamp(.25 + .75 * end), h = r / k * tall * full, st = stand * full, up = h <= st ? h : st - (h - st) * .82, away = h <= st ? h * .1 : .07 + st * .1 + (h - st) * .5, l = Math.hypot(p[0], p[2] + .17) || 1, off = [p[0] / l * away, up, (p[2] + .17) / l * away], i = m.point(p.map((v, q) => v + off[q]), c * res, h, 6); m.tags.shape.push([i, id, ...off]); row.push(i); }); ids.push(row); flat.push(line.map((_, c) => [c * res, r / k * tall])); }
    if (!open) { ids.forEach(row => row.push(row[0])); flat.forEach(row => row.push([row[n - 1][0] + res, row[n - 1][1]])); } const from = stretch0(m), bends = m.bend.length; m.sew(ids, flat, !open); m.bend.length = bends; for (let e = from; e < m.stretch.length; e++) { const q = m.stretch[e], a = P(q[0]), b = P(q[1]); q[2] = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } m.tags.hem.push(...ids[k]);
  }
}
const stretch0 = m => m.stretch.length;
/* Skirt: one ring of cloth from the waist. flare 0 is a tube over the hip, 1 a full circle; gathers sew extra width into the same waist. */
function skirt(m, g, res, top) {
  const y0 = top ? top.y : WAIST - g.rise * CM, len = Math.max(.8, g.length * CM), band = girth(y0) + (top ? 0 : .06), full = 1 + g.gather * 1.6, hemW = band * full + 2 * Math.PI * len * g.flare, n = top ? top.ids.length : Math.max(24, Math.round(Math.min(hemW, band * 2.4) / res / 1.15)), k = Math.max(4, Math.round(len / res));
  const width = l => Math.max(band * (l < .01 ? 1 : full) + 2 * Math.PI * l * g.flare, l < .01 ? 0 : girth(Math.max(HIP, y0 - l)) + g.ease * CM * smooth(0, 1, l)), ids = [], flat = [];
  for (let r = 0; r <= k; r++) { const l = r / k * len, w = width(l), row = [], f = []; for (let c = 0; c <= n; c++) { f.push([(c / n - .5) * w, -l]); if (c === n) { row.push(row[0]); continue; } if (!r && top) { row.push(top.ids[c]); continue; }
      const th = c / n * 2 * Math.PI, y = y0 - l * (1 - .25 * g.flare), folds = Math.max(3, Math.round(n / 7)), extra = clamp(g.flare * .8 + g.gather * .4) * smooth(0, 1.5, l), p = around(Math.max(y, HIP - .2), th, .05 + l * (.04 + g.flare * .55) + extra * .12 * Math.sin(th * folds)); p[1] = y; row.push(m.point(p, (c / n - .5) * w, -l, 7)); }
    ids.push(row); flat.push(f); }
  const cut = Math.round(n * .25); m.sew(ids, flat, true, 0, cut); if (g.split) { const run = ids.slice(1, 3 + Math.round((5 + g.split * 16) * CM / res)).map(row => row[cut]); if (run.length > 2) m.open(run, m.now + .5); } m.tags.hem = ids[k].slice(0, n); if (!top) m.tags.band = ids[0].slice(0, n); m.tags.waist = ids[0].slice(0, n);
}
/* Trousers: one tube over the hips that divides at the crotch into two. The back is cut longer than the front, as a tailor does, so there is room to bend. */
function trousers(m, g, res) {
  const y0 = WAIST - g.rise * CM, crotch = CROTCH - clamp(g.ease / 30) * .5, band = girth(y0) + .06, q = Math.max(9, Math.round((girth(HIP) + g.ease * CM) / 4 / res)), n = q * 4, k = Math.max(4, Math.round((y0 - crotch) / res)), ids = [], flat = [];
  for (let r = 0; r <= k; r++) { const y = mix(y0, crotch, r / k), w = r ? Math.max(band, girth(Math.max(HIP, y)) + g.ease * CM * smooth(0, .5, r / k)) : band, row = [], f = []; for (let c = 0; c <= n; c++) { const seat = Math.max(0, -Math.cos(c / n * 2 * Math.PI)), curve = smooth(.3, 1, r / k) * seat * (.28 + g.ease * CM * .12); f.push([(c / n - .5) * w, -(y0 - y) - curve]); if (c === n) { row.push(row[0]); continue; } const th = c / n * 2 * Math.PI, p = around(y, th, fitGap(Math.max(HIP, y), w)); row.push(m.point(p, (c / n - .5) * w, -(y0 - y), 8)); } ids.push(row); flat.push(f); }
  m.sew(ids, flat, true, 0, n / 2); if (g.split) { const end = Math.max(3, k - 1), run = ids.slice(Math.max(1, end - Math.round((5 + g.split * 10) * CM / res)), end + 1).map(row => row[n / 2]); if (run.length > 2) m.open(run, m.now + .5); } m.tags.band = ids[0].slice(0, n); m.tags.waist = ids[0].slice(0, n); m.tags.hem = []; // the seat seam is the one that goes
  const low = ids[k], cq = Math.max(3, Math.round(q * .45)), front = low[0], rear = low[n / 2], pf = m.P.slice(front * 3, front * 3 + 3), pr = m.P.slice(rear * 3, rear * 3 + 3), long = g.length * CM - (y0 - crotch) > .3, bridge = [front]; if (long) for (let c = 1; c < cq; c++) { const t = c / cq; bridge.push(m.point([0, mix(pf[1], pr[1], t) - .22 * Math.sin(t * Math.PI), mix(pf[2], pr[2], t)], 0, -(y0 - crotch), 8)); } bridge.push(rear);
  const len = g.length * CM - (y0 - crotch), rowsL = Math.max(2, Math.round(len / res)), hipW = girth(HIP) + g.ease * CM;
  if (long) for (const s of [1, -1]) { // each leg: half of the hip ring and the crotch seam
    const loop = []; if (s > 0) for (let c = 0; c <= n / 2; c++) loop.push(low[c]); else for (let c = 0; c <= n / 2; c++) loop.push(low[(n - c) % n]); for (let c = cq - 1; c > 0; c--) loop.push(bridge[c]);
    const N = loop.length, thigh = Math.max(hipW / 2 + 1.35, room + 4.75), knee = room + Math.max(3.05, 3.0 + g.ease * CM * .5) + g.flare * 1.2, hem = room + Math.max(2.3, 2.6 + g.ease * CM * .45) + g.flare * 5.2 * Math.min(1, len / 5), leg = [loop.concat(loop[0])], fl = [], J = s > 0 ? F.L : F.R, width = l => l < 2.6 ? mix(thigh, knee, smooth(0, 2.6, l)) : mix(knee, hem, smooth(2.4, 5.6, l)), row0 = []; const beside = (c, w) => s * (c / N * w - hipW / 2), below = -(y0 - crotch); for (let c = 0; c <= N; c++) row0.push([beside(c, width(0)), below]); fl.push(row0); // measured on from the hip, so a pattern runs through
    for (let r = 1; r <= rowsL; r++) { const l = r / rowsL * len, w = width(l), y = crotch - l, t = clamp((J.J[1] - y) / (J.J[1] - J.A[1])), cx = mix(J.J[0], J.A[0], t), cz = -.1, rad = Math.max(w / (2 * Math.PI), .3), row = [], f = []; for (let c = 0; c <= N; c++) { f.push([beside(c, w), below - l]); if (c === N) { row.push(row[0]); continue; } const span = n / 2 / N, u = c / N, a = u < span ? u / span * Math.PI : Math.PI + (u - span) / (1 - span) * Math.PI; row.push(m.point([cx + s * Math.sin(a) * rad, y, cz + Math.cos(a) * rad], (c / N - .5) * w, -(y0 - crotch) - l, s > 0 ? 9 : 10)); } leg.push(row); fl.push(f); }
    m.sew(leg, fl, true); m.tags.hem.push(...leg[rowsL].slice(0, N)); (m.tags.legs ||= []).push(leg[rowsL].slice(0, N));
  }
}

/* ---------- A garment, ready to move ---------- */
function build(g, fabric, res, order) {
  const m = maker(); layer = order; room = .34 + order * .5; const covers = g.covers; if (covers === 'swatch') g.make(m, res); else
  if (covers === 'top') bodice(m, g, res); else if (covers === 'skirt') skirt(m, g, res); else if (covers === 'legs') trousers(m, g, res);
  const n = m.P.length / 3, X = Float32Array.from(m.P), E = m.stretch.length, B = m.bend.length, c = {g, fabric, n, order, pos: X, first: X.slice(), nudge: new Float32Array(n * 3), vel: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: Float32Array.from(m.uv), piece: Uint8Array.from(m.piece), tris: Uint32Array.from(m.tris), flat: Float32Array.from(m.flat), tags: m.tags,
    ei: new Uint32Array(E * 2), rest: new Float32Array(E), pull: new Float32Array(E), push: new Float32Array(E), bi: new Uint32Array(B * 3), bk: new Float32Array(B), bq: new Float32Array(B), inv: new Float32Array(n), area: Float32Array.from(m.area), hit: new Float32Array(n), wet: 0, sail: 1, lift: new Float32Array(n), res, dir: Uint8Array.from(m.stretch, e => e[3])};
  m.stretch.forEach(([a, b, l, d], i) => { c.ei[i * 2] = a; c.ei[i * 2 + 1] = b; c.rest[i] = Math.max(.01, l); }); m.bend.forEach(([a, b, d, l0, l1], i) => { c.bi.set([a, b, d], i * 3); c.bq[i] = l0 / Math.max(1e-4, l0 + l1); c.bk[i] = (l0 + l1) / 2; });
  c.firm = new Set([...(m.tags.band || []), ...(m.tags.neck || [])]); c.span = c.bk.slice(); c.bdir = Uint8Array.from(m.bend, b => b[5]); c.masks = Array.from({length: n}, (_, i) => { const p = c.piece[i]; const low = m.P[i * 3 + 1] < -3.7 ? 64 : 0, far = -m.uv[i * 2 + 1] > 1.4 ? 32 : 0; return p === 4 ? 1 | far : p === 5 ? 2 | far : p === 9 ? 8 | 32 : p === 10 ? 16 | 32 : p === 8 ? 4 | 32 : 4 | 32 | low | (m.P[i * 3 + 1] > -2.15 && Math.abs(m.P[i * 3]) > .8 ? m.P[i * 3] > 0 ? 1 : 2 : m.tags.onArm?.get(i) || 0); }); // cloth on top of the shoulder rests on the arm as well
  const guards = []; for (let e = 0; e < E; e++) if (c.dir[e] === 1 && c.rest[e] > .36) for (const t of c.rest[e] > .72 ? [1 / 3, 2 / 3] : [.5]) guards.push(c.ei[e * 2], c.ei[e * 2 + 1], t); c.guards = guards; c.shade = new Float32Array(n);
  material(c, fabric, g.grain === 'bias'); normals(c); return c;
}
/* Fabrics. weight g/m2, thick mm, bend warp and weft uN m, shear N/m, give: percent stretch at 5 N/m along warp and weft. Sources and gaps: research/CLOTHING_01. */
const FABRICS = {
  chiffon: {weight: 37, thick: .18, bend: [.65, .53], shear: 22, give: [1, 1.5], damp: .15, grip: .3, soak: 1.0},
  satin: {weight: 75, thick: .2, bend: [.35, .25], shear: 18, give: [1, 1.5], damp: .1, grip: .25, soak: .9},
  crepe: {weight: 130, thick: .3, bend: [3, 2.4], shear: 20, give: [1, 2], damp: .2, grip: .4, soak: 1.0},
  shirting: {weight: 112, thick: .43, bend: [5.2, 4], shear: 46, give: [.5, 1], damp: .25, grip: .45, soak: 1.1},
  linen: {weight: 160, thick: .35, bend: [9, 7], shear: 35, give: [.5, 1], damp: .3, grip: .5, soak: 1.2},
  jersey: {weight: 190, thick: .5, bend: [.5, .3], shear: 12, give: [8, 20], damp: .35, grip: .6, soak: 1.4},
  suiting: {weight: 188, thick: .51, bend: [8.9, 5.3], shear: 37, give: [1, 2], damp: .3, grip: .5, soak: .7},
  denim: {weight: 285, thick: .94, bend: [26, 17], shear: 177, give: [.3, 1], damp: .35, grip: .6, soak: .8},
  velvet: {weight: 210, thick: .53, bend: [1.6, 1.2], shear: 25, give: [1.5, 3], damp: .35, grip: .6, soak: 1.2},
  fleece: {weight: 200, thick: 2, bend: [3, 2], shear: 15, give: [6, 15], damp: .5, grip: .65, soak: .6},
  coating: {weight: 400, thick: 2.3, bend: [73, 41], shear: 40, give: [1, 1.5], damp: .45, grip: .6, soak: .6},
  leather: {weight: 500, thick: .8, bend: [110, 110], shear: 300, give: [.5, .5], damp: .4, grip: .55, soak: .1},
  hide: {weight: 1450, thick: 3, bend: [110, 110], shear: 300, give: [.7, .7], damp: .5, grip: .65, soak: .4}}; // reindeer, fur outward. Weight from two rough figures that agree; stiffness borrowed from garment leather: research/CLOTHING_02
const bendingLength = f => (Math.sqrt(f.bend[0] * f.bend[1]) * 1e-6 / (f.weight / 1000 * 9.81)) ** (1 / 3) * 100; // cm: this sets the size of folds
function material(c, f, bias = false) { // puts a fabric's measured numbers into the rules
  c.fabric = f; f.crease = .002 + .01 * f.damp; const w = f.weight / 1000, h2 = METRE * METRE, mean = Math.sqrt(f.bend[0] * f.bend[1]);
  for (let i = 0; i < c.n; i++) c.inv[i] = 1 / (Math.max(.5 * c.res * c.res, c.area[i]) * h2 * w * (c.firm.has(i) ? 10 : 1)); // bands and neck edges are folded, faced and stitched, so they carry weight
  // On the bias the threads run along the diagonals, and the straight lines only have the give of threads turning against each other.
  const warp = 500 / f.give[0], weft = 500 / f.give[1]; for (let i = 0; i < c.rest.length; i++) { const d = c.dir[i]; c.pull[i] = bias ? d === 2 ? Math.sqrt(warp * weft) * .6 : f.shear : d === 2 ? f.shear * .5 : d ? weft : warp; c.push[i] = c.pull[i] * .1; if (c.firm.has(c.ei[i * 2]) && c.firm.has(c.ei[i * 2 + 1])) c.pull[i] = Math.max(c.pull[i], 4000); } // bands and neck edges are doubled and stitched
  for (let i = 0; i < c.bk.length; i++) { const l = c.span[i] * METRE; c.bk[i] = 4 * (bias ? mean : f.bend[c.bdir[i]]) * 1e-6 / (l * l); }
}
function normals(c) {
  const {pos: p, nor: N, tris: T} = c; N.fill(0);
  for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, d = T[t + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[d] += x; N[d + 1] += y; N[d + 2] += z; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.sqrt(N[i] ** 2 + N[i + 1] ** 2 + N[i + 2] ** 2) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
}

/* ---------- Movement ---------- */
/* Contact with the figure: tapered cylinders for limbs, a smooth profile for the torso, all in the current pose. */
const PARTS = F.PARTS;
const live = new Float32Array(PARTS.length * 9), inv = new Float32Array(24), delta = Array.from({length: F.NB}, () => new Float32Array(12)), hipRow = {};
function rigidInverse(M, o, at) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[at + r * 4 + c] = M[c * 4 + r]; for (let r = 0; r < 3; r++) o[at + r * 4 + 3] = -(M[r] * M[3] + M[4 + r] * M[7] + M[8 + r] * M[11]); }
function setPose(M, before) {
  PARTS.forEach((p, i) => { const m = M[p.bone], a = p.a, d = p.d, o = i * 9; for (let r = 0; r < 3; r++) { live[o + r] = m[r * 4] * a[0] + m[r * 4 + 1] * a[1] + m[r * 4 + 2] * a[2] + m[r * 4 + 3]; live[o + 3 + r] = m[r * 4] * d[0] + m[r * 4 + 1] * d[1] + m[r * 4 + 2] * d[2]; } live[o + 6] = p.ra; live[o + 7] = p.rb - p.ra; live[o + 8] = 1 / p.dd; });
  rigidInverse(M[0], inv, 0); rigidInverse(M[1], inv, 12); const t = new Float32Array(12);
  for (let b = 0; b < F.NB; b++) { rigidInverse(before[b], t, 0); delta[b].set(F.mul(M[b], t)); }
}
const out = new Float32Array(20); // up to four contacts of five numbers: normal, depth, bone
/* Who touches what. 1 and 2: left and right arm. 4: shoulders and legs. 8 and 16: one leg. 32: torso. 64: forearms and hands, which swing against a skirt or coat; the upper arm never fights the cloth under it. */
PARTS.forEach(p => { const z = p.zone, low = p.bone === F.BONE.fL || p.bone === F.BONE.fR ? 64 : 0; p.bits = z === 'seat' ? 32 : z === 'top' ? 7 : z === 'armL' ? 1 | low : z === 'armR' ? 2 | low : z === 'legL' ? 8 | 4 : 16 | 4; });
/* A set of parts is one number: a bit for each part, and TORSO. */
const TORSO = 1 << 30, SETS = Int32Array.from({length: 128}, (_, mask) => PARTS.reduce((s, p, i) => p.bits & mask ? s | 1 << i : s, mask & 32 ? TORSO : 0));
const touch = (x, y, z, margin, mask) => meets(x, y, z, margin, SETS[mask]);
function meets(x, y, z, margin, set) { // every part of the body that a point is within margin of; returns how many
  let m = 0;
  if (set & TORSO) {
    const p = inv, lx = p[0] * x + p[1] * y + p[2] * z + p[3], ly = p[4] * x + p[5] * y + p[6] * z + p[7], lz = p[8] * x + p[9] * y + p[10] * z + p[11], q = 12, cx = p[q] * x + p[q + 1] * y + p[q + 2] * z + p[q + 3], cy = p[q + 4] * x + p[q + 5] * y + p[q + 6] * z + p[q + 7], cz = p[q + 8] * x + p[q + 9] * y + p[q + 10] * z + p[q + 11];
    const s = (ly + 5.1) / 1.6, w = s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s), X = lx + (cx - lx) * w, Y = ly + (cy - ly) * w, Z = lz + (cz - lz) * w;
    if (Y < -1.3 && Y > -6.62 && X * X + Z * Z < 5) {
      const f = (F.T0 - Y) / F.TH, i = (f | 0) * 3, t = f - (f | 0), pr = F.prof, a = pr[i] + (pr[i + 3] - pr[i]) * t, b = pr[i + 1] + (pr[i + 4] - pr[i + 1]) * t, c = pr[i + 2] + (pr[i + 5] - pr[i + 2]) * t, da = (pr[i] - pr[i + 3]) / F.TH, db = (pr[i + 1] - pr[i + 4]) / F.TH, dc = (pr[i + 2] - pr[i + 5]) / F.TH, u = Z - c;
      const k = Math.sqrt(X * X / (a * a) + u * u / (b * b)); if (k > .12) { const gx = X / (a * a * k), gz = u / (b * b * k), gy = -(X * X * da / (a * a * a) + u * u * db / (b * b * b) + u * dc / (b * b)) / k, g = Math.sqrt(gx * gx + gy * gy + gz * gz), edge = Math.min(1, (-1.3 - Y) * 6, (Y + 6.62) * 3), d = margin * edge - (k - 1) / g - (1 - edge) * .1;
        if (d > 0) { const ax = gx / g, ay = gy / g, az = gz / g, o = w > .5 ? 12 : 0; out[0] = p[o] * ax + p[o + 4] * ay + p[o + 8] * az; out[1] = p[o + 1] * ax + p[o + 5] * ay + p[o + 9] * az; out[2] = p[o + 2] * ax + p[o + 6] * ay + p[o + 10] * az; out[3] = d; out[4] = w > .5 ? 1 : 0; m = 1; } }
    }
  }
  for (let left = set & ~TORSO; left && m < 4; left &= left - 1) { const i = 31 - Math.clz32(left & -left), o = i * 9, px = x - live[o], py = y - live[o + 1], pz = z - live[o + 2], dx = live[o + 3], dy = live[o + 4], dz = live[o + 5]; let t = (px * dx + py * dy + pz * dz) * live[o + 8]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t, r = live[o + 6] + live[o + 7] * t + margin, q = ex * ex + ey * ey + ez * ez; if (q >= r * r) continue; const l = Math.sqrt(q) || 1e-5, b = m * 5; out[b] = ex / l; out[b + 1] = ey / l; out[b + 2] = ez / l; out[b + 3] = r - l; out[b + 4] = PARTS[i].bone; m++; }
  return m;
}
/* The parts of a set that lie within room of a point: a short list, so that the many steps in between need not look at the whole body. */
function nearby(x, y, z, room, set) {
  let s = 0; if (set & TORSO) { const p = inv, cx = p[12] * x + p[13] * y + p[14] * z + p[15], cy = p[16] * x + p[17] * y + p[18] * z + p[19], cz = p[20] * x + p[21] * y + p[22] * z + p[23], lx = p[0] * x + p[1] * y + p[2] * z + p[3], ly = p[4] * x + p[5] * y + p[6] * z + p[7], lz = p[8] * x + p[9] * y + p[10] * z + p[11], far = (1.42 + room) ** 2; if (Math.max(cy, ly) > -6.7 - room && Math.min(cx * cx + cz * cz, lx * lx + lz * lz) < far) s = TORSO; }
  for (let left = set & ~TORSO; left; left &= left - 1) { const i = 31 - Math.clz32(left & -left), o = i * 9, px = x - live[o], py = y - live[o + 1], pz = z - live[o + 2], dx = live[o + 3], dy = live[o + 4], dz = live[o + 5]; let t = (px * dx + py * dy + pz * dz) * live[o + 8]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t, r = live[o + 6] + live[o + 7] * t + room; if (ex * ex + ey * ey + ez * ez < r * r) s |= 1 << i; } return s;
}
const LOOK = 4; // steps a short list lasts
function lists(c, dt, room) { const {pos: p, vel: v, n, masks, guards: G} = c, near = c.close ||= new Int32Array(n), gap = c.gapClose ||= new Int32Array(G.length / 3), go = LOOK * dt * 1.5;
  for (let i = 0, a = 0; i < n; i++, a += 3) near[i] = nearby(p[a], p[a + 1], p[a + 2], room + c.lift[i] + Math.sqrt(v[a] * v[a] + v[a + 1] * v[a + 1] + v[a + 2] * v[a + 2]) * go, SETS[masks[i]]);
  for (let e = 0; e < G.length; e += 3) { const i = G[e], j = G[e + 1]; gap[e / 3] = near[i] || near[j] ? nearby(p[i * 3] * (1 - G[e + 2]) + p[j * 3] * G[e + 2], p[i * 3 + 1] * (1 - G[e + 2]) + p[j * 3 + 1] * G[e + 2], p[i * 3 + 2] * (1 - G[e + 2]) + p[j * 3 + 2] * G[e + 2], room + Math.hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]) * go, SETS[masks[i] & masks[j]]) : 0; } }

/* One short step for one garment, worked entirely in forces and velocities: every rule adds an impulse to the velocities,
   and only then do the points move. Threads are springs with their measured stiffness, solved implicitly one at a time. */
function step(c, dt, k) {
  const {pos: p, vel: v, inv: w, n, ei, rest, pull, push, bi, bk, bq, masks, hit, nudge} = c, f = c.fabric, margin0 = k.margin + f.thick * .5e-3 / METRE, mu = f.grip, g = GRAVITY * k.fall * dt, keep = Math.exp(-dt * k.damp), dt2 = dt * dt, reach = .05,
    nip = c.g.covers === 'skirt' || c.g.covers === 'top' && c.g.length > 75 ? -.5 : .15; // a hanging skirt is only caught between parts that face each other; fitted cloth in any deep crease
  nudge.fill(0); const listed = k.turn % LOOK === 0 || !c.close || !c.stiff; if (listed) lists(c, dt, margin0 + reach + .3); const near = c.close, gapNear = c.gapClose;
  for (let a = 0; a < n * 3; a += 3) { v[a] *= keep; v[a + 1] = v[a + 1] * keep - g; v[a + 2] *= keep; }
  for (let e = 0; e < bk.length; e++) { // bending
    const i = bi[e * 3], j = bi[e * 3 + 1], m = bi[e * 3 + 2], a = i * 3, b = j * 3, d = m * 3, t = bq[e], u = 1 - t, W = w[i] * u * u + w[j] + w[m] * t * t, K = bk[e], s = K * dt / (1 + (K * dt2 + f.crease * K * dt) * W), h = dt + f.crease;
    const x = (p[a] * u + p[d] * t - p[b] + h * (v[a] * u + v[d] * t - v[b])) * s, y = (p[a + 1] * u + p[d + 1] * t - p[b + 1] + h * (v[a + 1] * u + v[d + 1] * t - v[b + 1])) * s, z = (p[a + 2] * u + p[d + 2] * t - p[b + 2] + h * (v[a + 2] * u + v[d + 2] * t - v[b + 2])) * s, wi = w[i] * u, wm = w[m] * t, wj = w[j];
    v[a] -= x * wi; v[a + 1] -= y * wi; v[a + 2] -= z * wi; v[b] += x * wj; v[b + 1] += y * wj; v[b + 2] += z * wj; v[d] -= x * wm; v[d + 1] -= y * wm; v[d + 2] -= z * wm; }
  const E = rest.length, way = c.way ||= new Float64Array(E * 4), stiff = c.stiff ||= new Float64Array(E * 3); // threads
  if (listed) for (let e = 0, o = 0; e < E; e++, o += 3) { const W = dt2 * (w[ei[e * 2]] + w[ei[e * 2 + 1]]), k0 = pull[e]; stiff[o] = dt * push[e] / (1 + push[e] * W); stiff[o + 1] = dt * k0 / (1 + k0 * W); stiff[o + 2] = dt * k0 / (1 + k0 * 6 * W); } // answer to a push, a pull, and a pull past its give
  for (let e = 0, o = 0; e < E; e++, o += 4) { // which way each one points and how far it is from its length, once for both passes
    const a = ei[e * 2] * 3, b = ei[e * 2 + 1] * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, d = 1 / l; way[o] = x * d; way[o + 1] = y * d; way[o + 2] = z * d; way[o + 3] = l - rest[e]; }
  for (let pass = 0; pass < 2; pass++) for (let q = 0, e = pass ? E - 1 : 0, by = pass ? -1 : 1; q < E; q++, e += by) { // taken down the garment and back up, so a pull travels the whole length
    const o = e * 4, m = e * 3, i = ei[e * 2], j = ei[e * 2 + 1], a = i * 3, b = j * 3, x = way[o], y = way[o + 1], z = way[o + 2], next = way[o + 3] + (x * (v[b] - v[a]) + y * (v[b + 1] - v[a + 1]) + z * (v[b + 2] - v[a + 2])) * dt,
      tight = next - rest[e] * .05, J = next < 0 ? stiff[m] * next : tight > 0 ? stiff[m + 2] * (next + 5 * tight) : stiff[m + 1] * next, si = J * w[i], sj = J * w[j]; // cloth gives way to a push far sooner than to a pull, and stiffens as it stretches
    v[a] += x * si; v[a + 1] += y * si; v[a + 2] += z * si; v[b] -= x * sj; v[b + 1] -= y * sj; v[b + 2] -= z * sj; }
  if (c.links) for (const [i, j, r] of c.links) { const a = i * 3, b = j * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, next = l - r + (x * (v[b] - v[a]) + y * (v[b + 1] - v[a + 1]) + z * (v[b + 2] - v[a + 2])) / l * dt; if (next <= 0) continue; const J = Math.min(.2 * next / dt, 20) / (w[i] + w[j]) / l; v[a] += x * J * w[i]; v[a + 1] += y * J * w[i]; v[a + 2] += z * J * w[i]; v[b] -= x * J * w[j]; v[b + 1] -= y * J * w[j]; v[b + 2] -= z * J * w[j]; }
  if (c.stay) for (const {i, at} of c.stay) { const M = k.M[1], a = i * 3; let l = 0; const d = [0, 1, 2].map(q => { const e = M[q * 4] * at[0] + M[q * 4 + 1] * at[1] + M[q * 4 + 2] * at[2] + M[q * 4 + 3] - p[a + q]; l += e * e; return e; }); l = Math.sqrt(l); if (l > .12) for (let q = 0; q < 3; q++) v[a + q] += (d[q] * (1 - .12 / l) * .12 / dt - v[a + q]) * .4; } // the tape across the back neck of an open garment
  if (c.belt) for (const {i, bone, at} of c.belt) { const M = k.M[bone], a = i * 3, y = M[4] * at[0] + M[5] * at[1] + M[6] * at[2] + M[7]; v[a + 1] += ((y - p[a + 1]) * .12 / dt - v[a + 1]) * .5; } // held up at the waist, free to slide round
  if (c.tags.shape) { const M = k.M[1]; for (const [i, j, x, y, z] of c.tags.shape) { const a = i * 3, b = j * 3; for (let q = 0; q < 3; q++) { const want = p[b + q] + M[q * 4] * x + M[q * 4 + 1] * y + M[q * 4 + 2] * z; v[a + q] += ((want - p[a + q]) * .15 / dt + v[b + q] - v[a + q]) * .5; } } }
  if (c.pairs) meet(c, dt); // folds against each other
  if (c.over) for (let i = 0; i < n; i++) { const j = c.over[i]; if (j < 0) continue; // resting on the garment beneath, which hardly feels it
    const o = c.inner[c.layer[i]], a = i * 3, b = j * 3, N = o.nor, nx = N[b], ny = N[b + 1], nz = N[b + 2], gap = (p[a] - o.pos[b]) * nx + (p[a + 1] - o.pos[b + 1]) * ny + (p[a + 2] - o.pos[b + 2]) * nz - c.gapTo; if (gap > reach || gap < -.7) continue;
    const V = o.vel, x = v[a] - V[b], y = v[a + 1] - V[b + 1], z = v[a + 2] - V[b + 2], vn = x * nx + y * ny + z * nz, want = -Math.max(gap, 0) / dt, J = Math.max(0, want - vn), wo = o.hit[j] > .3 ? 0 : w[i] * .1, W = w[i] + wo, s = J * w[i] / W, tx = x - vn * nx, ty = y - vn * ny, tz = z - vn * nz, tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1e-6, h = Math.min(1, Math.min(mu, o.fabric.grip) * J / tl) * w[i] / W, u = J * wo / W;
    v[a] += nx * s - tx * h; v[a + 1] += ny * s - ty * h; v[a + 2] += nz * s - tz * h; V[b] -= nx * u; V[b + 1] -= ny * u; V[b + 2] -= nz * u; if (gap < 0) { const q = Math.min(-gap * .3, .03); nudge[a] += nx * q; nudge[a + 1] += ny * q; nudge[a + 2] += nz * q; } }
  for (let e = 0, G = c.guards; e < G.length; e += 3) { // the body between two points that are far apart, as at a wide hem: both are pushed, by their share
    const set = gapNear[e / 3]; if (!set) continue; const i = G[e], j = G[e + 1], t = G[e + 2], u = 1 - t, a = i * 3, b = j * 3, x = p[a] * u + p[b] * t, y = p[a + 1] * u + p[b + 1] * t, z = p[a + 2] * u + p[b + 2] * t, W = w[i] * u * u + w[j] * t * t;
    for (let m = meets(x, y, z, margin0 + reach, set), q = 0; q < m; q++) { const o = q * 5, gap = reach - out[o + 3], nx = out[o], ny = out[o + 1], nz = out[o + 2], D = delta[out[o + 4]], vn = (v[a] * u + v[b] * t - (D[0] * x + D[1] * y + D[2] * z + D[3] - x) / dt) * nx + (v[a + 1] * u + v[b + 1] * t - (D[4] * x + D[5] * y + D[6] * z + D[7] - y) / dt) * ny + (v[a + 2] * u + v[b + 2] * t - (D[8] * x + D[9] * y + D[10] * z + D[11] - z) / dt) * nz, J = Math.max(0, -Math.max(gap, 0) / dt - vn) / W, I = J * w[i] * u, L = J * w[j] * t;
      v[a] += nx * I; v[a + 1] += ny * I; v[a + 2] += nz * I; v[b] += nx * L; v[b + 1] += ny * L; v[b + 2] += nz * L; if (gap < 0) { const h = Math.min(-gap * .3, .05); nudge[a] += nx * h * u; nudge[a + 1] += ny * h * u; nudge[a + 2] += nz * h * u; nudge[b] += nx * h * t; nudge[b + 1] += ny * h * t; nudge[b + 2] += nz * h * t; } } }
  for (let i = 0; i < n; i++) { // the body, last, so that nothing pushes cloth into it
    hit[i] *= .97; if (!near[i]) continue; const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2], m = meets(x, y, z, margin0 + c.lift[i] + reach, near[i]); if (!m) continue;
    let pinched = false; for (let q = 1; q < m && !pinched; q++) for (let o = 0; o < q; o++) if (out[q * 5 + 3] > .02 && out[o * 5 + 3] > .02 && out[q * 5] * out[o * 5] + out[q * 5 + 1] * out[o * 5 + 1] + out[q * 5 + 2] * out[o * 5 + 2] < nip) { pinched = true; break; }
    for (let q = 0; q < m; q++) { const o = q * 5, gap = reach - out[o + 3], nx = out[o], ny = out[o + 1], nz = out[o + 2], D = delta[out[o + 4]], sx = (D[0] * x + D[1] * y + D[2] * z + D[3] - x) / dt, sy = (D[4] * x + D[5] * y + D[6] * z + D[7] - y) / dt, sz = (D[8] * x + D[9] * y + D[10] * z + D[11] - z) / dt;
      if (pinched) { if (!q) { v[a] = v[a + 1] = v[a + 2] = 0; hit[i] = 1; } v[a] += sx / m; v[a + 1] += sy / m; v[a + 2] += sz / m; } // cloth caught between two parts of the body goes where they go
      else { const rx = v[a] - sx, ry = v[a + 1] - sy, rz = v[a + 2] - sz, vn = rx * nx + ry * ny + rz * nz, J = Math.max(0, -Math.max(gap, 0) / dt - vn); if (J > 0) { hit[i] = 1; const tx = rx - vn * nx, ty = ry - vn * ny, tz = rz - vn * nz, tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1e-6, h = Math.min(1, mu * J / tl); v[a] += nx * J - tx * h; v[a + 1] += ny * J - ty * h; v[a + 2] += nz * J - tz * h; } }
      if (gap < 0) { const u = Math.min(-gap * (pinched ? .15 : .5), .08); nudge[a] += nx * u; nudge[a + 1] += ny * u; nudge[a + 2] += nz * u; } } }
  const top = k.top, calm = k.calm * k.calm; for (let a = 0; a < n * 3; a += 3) { let x = v[a], y = v[a + 1], z = v[a + 2]; const l = x * x + y * y + z * z; if (calm > 0) { const s = l / (l + calm); v[a] = x *= s; v[a + 1] = y *= s; v[a + 2] = z *= s; } // threads grip each other, so real cloth stops rather than creeping for ever
    if (l > top * top) { const s = top / Math.sqrt(l); v[a] = x *= s; v[a + 1] = y *= s; v[a + 2] = z *= s; } p[a] += x * dt + nudge[a]; p[a + 1] += y * dt + nudge[a + 1]; p[a + 2] += z * dt + nudge[a + 2]; }
}
/* Points of two folds may not come closer than r. From 2.4 r inwards the air between two folds has to be squeezed out, which slows them more the closer
   they are; without that cushion a gust throws one side of a skirt straight through the other. Not between a sleeve and the body of the garment, which close up at the armhole. */
function meet(c, dt) {
  const {pos: p, vel: v, inv: w, nudge: u, pairs: P, piece} = c, stop = 1 / dt;
  for (let e = 0; e < P.length; e += 2) {
    const i = P[e], j = P[e + 1], a = i * 3, b = j * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], q = x * x + y * y + z * z, k = piece[i], m = piece[j], air = arm(k) === arm(m), r = k === 6 || m === 6 ? c.res * .62 : c.apart; if (q > r * r * (air ? 5.76 : 1.4)) continue;
    const l = Math.sqrt(q) || 1e-5, d = 1 / l, vn = (x * (v[b] - v[a]) + y * (v[b + 1] - v[a + 1]) + z * (v[b + 2] - v[a + 2])) * d, gap = l - r; let J = -Math.max(gap, 0) * stop - vn; if (air) J = Math.max(J, -vn * 2 * (1 - gap / (r * 1.4)));
    if (J > 0) { const s = J * .9 / (w[i] + w[j]) * d, f = s * w[i], g = s * w[j]; v[a] -= x * f; v[a + 1] -= y * f; v[a + 2] -= z * f; v[b] += x * g; v[b + 1] += y * g; v[b + 2] += z * g; }
    if (gap < 0) { const h = Math.min(-gap * .06, .006) * d; u[a] -= x * h; u[a + 1] -= y * h; u[a + 2] -= z * h; u[b] += x * h; u[b + 1] += y * h; u[b + 2] += z * h; } }
}
/* Once a frame: air on the faces of the cloth, and threads rubbing as it bends. */
function air(c, dt, wind) {
  const {vel: v, nor: N, inv: w, area, shade, n, ei, dir} = c, h2 = METRE * METRE;
  for (let i = 0; i < n; i++) { const a = i * 3, blow = wind[0] * N[a] + wind[1] * N[a + 1] + wind[2] * N[a + 2], s = v[a] * N[a] + v[a + 1] * N[a + 1] + v[a + 2] * N[a + 2] - blow * (blow > 0 ? .4 : 1) * (1 - .9 * shade[i]), q = .75 * Math.abs(s) * METRE * area[i] * h2 * w[i] * dt * c.sail, d = -s * q / (1 + q); v[a] += N[a] * d; v[a + 1] += N[a + 1] * d; v[a + 2] += N[a + 2] * d; }
  const r = 1 - Math.exp(-dt * 60 * c.fabric.damp); for (let e = 0; e < dir.length; e++) { if (dir[e] === 2) continue; const a = ei[e * 2] * 3, b = ei[e * 2 + 1] * 3; for (let k = 0; k < 3; k++) { const d = (v[b + k] - v[a + k]) * r * .2; v[a + k] += d; v[b + k] -= d; } }
}
/* Cloth under other cloth is out of the wind; under cloth that has blown open it is not. */
function shelter(garments) {
  for (const c of garments) c.shade.fill(0); for (const c of garments) if (c.over) for (let i = 0; i < c.n; i++) if (c.over[i] >= 0) c.inner[c.layer[i]].shade[c.over[i]] = 1;
  for (const c of garments.slice(0, -1)) for (let k = 0; k < 2; k++) for (let e = 0; e < c.dir.length; e++) { const s = c.shade, i = c.ei[e * 2], j = c.ei[e * 2 + 1], q = Math.max(s[i], s[j]) * .85; if (s[i] < q) s[i] = q; if (s[j] < q) s[j] = q; }
}
const cell = (x, y, z) => ((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663) ^ (Math.floor(z) * 83492791)) & 8191;
const head = new Int32Array(8192), next = new Int32Array(40000);
const arm = k => k === 4 ? 1 : k === 5 ? 2 : 0; // a sleeve rests on the sleeve inside it, never on the body of a garment beside it
function near(c, inner, settled = false) {
  const {pos: p, n, first: f} = c, h = .34; // each outer point rests on the closest point of the garment beneath it
  if (inner.length) { c.inner = inner; c.over ||= new Int32Array(n); c.face ||= new Int8Array(n); c.layer ||= new Uint8Array(n); c.over.fill(-1); c.gapTo = .035 + (c.fabric.thick + inner[0].fabric.thick) * .5e-3 / METRE; const best = new Float32Array(n).fill(h * h * 1.6);
    inner.forEach((o, k) => { head.fill(-1); for (let j = 0; j < o.n; j++) { const b = j * 3, q = cell(o.pos[b] / h, o.pos[b + 1] / h, o.pos[b + 2] / h); next[j] = head[q]; head[q] = j; }
      for (let i = 0; i < n; i++) { const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2]; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let j = head[cell(x / h + dx, y / h + dy, z / h + dz)]; j >= 0; j = next[j]) { const b = j * 3, d = (o.pos[b] - x) ** 2 + (o.pos[b + 1] - y) ** 2 + (o.pos[b + 2] - z) ** 2; if (d < best[i] && (arm(c.piece[i]) === arm(o.piece[j]) || c.first[a + 1] > -2.2) && c.nor[a] * o.nor[b] + c.nor[a + 1] * o.nor[b + 1] + c.nor[a + 2] * o.nor[b + 2] > -.2) { best[i] = d; c.over[i] = j; c.layer[i] = k; c.face[i] = 1; } } } }); }
  const r = c.apart = c.res * .85, H = c.res * 2.06; head.fill(-1); const pairs = []; // the same garment, folded against itself
  for (let i = 0; i < n; i++) { const a = i * 3, x = p[a], y = p[a + 1], z = p[a + 2]; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let j = head[cell(x / H + dx, y / H + dy, z / H + dz)]; j >= 0; j = next[j]) { const b = j * 3, d = (p[b] - x) ** 2 + (p[b + 1] - y) ** 2 + (p[b + 2] - z) ** 2; if (d < H * H && (f[a] - f[b]) ** 2 + (f[a + 1] - f[b + 1]) ** 2 + (f[a + 2] - f[b + 2]) ** 2 > c.res * c.res * 5) pairs.push(i, j); } const q = cell(x / H, y / H, z / H); next[i] = head[q]; head[q] = i; }
  c.pairs = pairs; release(c, settled); c.pairs = Int32Array.from(c.pairs);
}
/* Folds that have passed through each other: every thread that pierces a face of the same garment. */
function rims(c) { const T = c.tris, seen = new Set(), o = []; for (let t = 0; t < T.length; t += 3) for (let k = 0; k < 3; k++) { const a = T[t + k], b = T[t + (k + 1) % 3], q = a < b ? a * 65536 + b : b * 65536 + a; if (!seen.has(q)) { seen.add(q); o.push(a, b); } } return Int32Array.from(o); }
const heads = new Int32Array(8192), after = new Int32Array(80000), by = new Uint8Array(40000), mids = new Float32Array(240000);
function crossings(c, only = null) {
  const p = c.pos, T = c.tris, R = c.rims ||= rims(c), H = c.res * 1.5, near2 = H * H, found = []; heads.fill(-1);
  for (let t = 0; t < T.length; t += 3) { if (only && !(only[T[t]] || only[T[t + 1]] || only[T[t + 2]])) continue; const a = T[t] * 3, b = T[t + 1] * 3, d = T[t + 2] * 3, mx = mids[t] = (p[a] + p[b] + p[d]) / 3, my = mids[t + 1] = (p[a + 1] + p[b + 1] + p[d + 1]) / 3, mz = mids[t + 2] = (p[a + 2] + p[b + 2] + p[d + 2]) / 3, q = cell(mx / H, my / H, mz / H); after[t / 3] = heads[q]; heads[q] = t / 3; }
  for (let e = 0; e < R.length; e += 2) { const i = R[e], j = R[e + 1]; if (only && !(only[i] || only[j])) continue; const a = i * 3, b = j * 3, x = p[a], y = p[a + 1], z = p[a + 2], ex = p[b] - x, ey = p[b + 1] - y, ez = p[b + 2] - z, X = Math.floor((x + ex / 2) / H), Y = Math.floor((y + ey / 2) / H), Z = Math.floor((z + ez / 2) / H);
    for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) for (let f = heads[cell(X + dx, Y + dy, Z + dz)]; f >= 0; f = after[f]) { const o = f * 3, ox = mids[o] - x - ex / 2, oy = mids[o + 1] - y - ey / 2, oz = mids[o + 2] - z - ez / 2; if (ox * ox + oy * oy + oz * oz > near2) continue; const A = T[f * 3], B = T[f * 3 + 1], D = T[f * 3 + 2]; if (A === i || A === j || B === i || B === j || D === i || D === j) continue;
      const u = A * 3, v = B * 3, w = D * 3, ax = p[u], ay = p[u + 1], az = p[u + 2], bx = p[v] - ax, by = p[v + 1] - ay, bz = p[v + 2] - az, cx = p[w] - ax, cy = p[w + 1] - ay, cz = p[w + 2] - az, nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx, s0 = (x - ax) * nx + (y - ay) * ny + (z - az) * nz, dn = ex * nx + ey * ny + ez * nz, s1 = s0 + dn; if (s0 * s1 >= 0) continue;
      const t = -s0 / dn, qx = x + ex * t - ax, qy = y + ey * t - ay, qz = z + ez * t - az, nn = nx * nx + ny * ny + nz * nz, g = ((by * qz - bz * qy) * nx + (bz * qx - bx * qz) * ny + (bx * qy - by * qx) * nz) / nn, h = ((qy * cz - qz * cy) * nx + (qz * cx - qx * cz) * ny + (qx * cy - qy * cx) * nz) / nn; if (g < 0 || h < 0 || g + h > 1) continue;
      found.push(e, f); } }
  return found;
}
function release(c, settled) { // folds that have already crossed stop pushing on each other, or the push would lock them together
  const P = c.pairs, T = c.tris, m = c.tangled ||= new Uint8Array(c.n); if (!P.length) return; if (!settled) { m.fill(0); by.fill(0, 0, c.n); for (const i of P) by[i] = 1;
  const X = crossings(c, by), R = c.rims; for (let q = 0; q < X.length; q += 2) { const f = X[q + 1] * 3; m[R[X[q]]] = m[R[X[q] + 1]] = m[T[f]] = m[T[f + 1]] = m[T[f + 2]] = 1; } } // at rest the last answer stands, so nothing flickers
  let k = 0; for (let e = 0; e < P.length; e += 2) if (!(m[P[e]] && m[P[e + 1]])) { P[k++] = P[e]; P[k++] = P[e + 1]; } P.length = k;
}
return {crossings, FABRICS, bendingLength, build, material, normals, step, air, shelter, near, setPose, touch, out, CM, METRE, WAIST, HIP, clamp, mix, smooth};
})();

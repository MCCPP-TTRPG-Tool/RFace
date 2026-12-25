"""Puts the parts in prototype/src together into single pages that open without a server: python3 prototype/tools/build_labs.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parents[1]; src = root / 'src'
hair = (root / 'hair_lab.html').read_text()
parts = {'css': re.search(r'<style>\n(.*?)</style>', hair, re.S)[1], 'head': re.search(r'<script id="mesh"[^>]*>(.*?)</script>', hair, re.S)[1], 'page': (src / 'clothing_lab.js').read_text(), **{n: (src / f'{n}.js').read_text() for n in ('figure', 'cloth', 'wardrobe', 'states', 'view')}}
page = (src / 'clothing_lab.html').read_text()
for name, text in parts.items():
    mark = f'/*@{name}*/'; assert page.count(mark) == 1, name; page = page.replace(mark, text)
(root / 'clothing_lab.html').write_text(page); print('clothing_lab.html', len(page) // 1024, 'KB')

# ---------- Hair and clothes on one figure: both labs, joined. The hair script is Hair Lab's own, with the places it met its bust changed to ask the figure instead. ----------
def swap(text, pairs):
    for a, b in pairs:
        assert text.count(a) == 1, (text.count(a), a[:90]); text = text.replace(a, b)
    return text
def cut(text, a, b, put=''):  # from a up to b
    assert text.count(a) == 1, a[:60]; i = text.index(a); j = text.index(b, i); return text[:i] + put + text[j:]
script = hair[hair.index("<script>\n{\n'use strict';"):hair.rindex('</script>')].removeprefix('<script>\n')
script = cut(script, 'function moveHead(dt) {', 'const rot = v =>', '''function moveHead(dt) { // the figure carries the head
  clock += dt; if (dt) Host.next(); const M = Host.head, C = Host.chest; headR = [M[0], M[1], M[2], M[4], M[5], M[6], M[8], M[9], M[10]]; headT = [M[3], M[7], M[11]];
  bodyYaw = Math.atan2(C[2], C[10]); bodyC = Math.cos(bodyYaw); bodyS = Math.sin(bodyYaw); bodyT = [C[3], C[7], C[11]];
}
let sight = Host.sight(G * N);
''')
script = cut(script, 'const quiet = () =>', 'function settle(dt)', 'const quiet = () => Host.quiet() && !hand;\n')
script = cut(script, 'function bodyGap(a, margin) {', '/* The push of a surface', 'const bodyGap = (a, margin) => Host.gap(pos, a, margin, sight, out); // clothes, or bare skin\n')
script = cut(script, 'const bodyMesh = loft(', 'const ringMesh')
script = cut(script, 'let bottom = -1;\nfunction render(dt) {', 'let sent = null;', 'let bottom = -1;\n')
script = cut(script, 'let pinch = 0;\ncanvas.onpointerdown', 'try { const kept', '')
script = cut(script, 'function frame(now) {', '}\n</', '') if '}\n</' in script else script[:script.index('function frame(now) {')]
script = swap(script, [
    (', bodyGrid = bake(bodyDist, [-1.8, -6.7, -1.2], [3.6, 6.1, 2.2], .08)', ''),
    ("if (part && pos[a + 1] < -.8 && pos[a + 1] > -2.5)", "const up = part ? pos[a + 1] - bodyT[1] : 0; if (part && up < -.8 && up > -2.5)"),
    ('smooth(-.8, -1, pos[a + 1]) * smooth(-2.5, -2.2, pos[a + 1])', 'smooth(-.8, -1, up) * smooth(-2.5, -2.2, up)'),
    ('keep = j > f ? g.keep[j] * (touch === 1 ? rub : 1) : 1, slow = touch === 2 ? rub : 1,', 'keep = j > f ? g.keep[j] * (touch === 1 ? rub : 1) : 1, slow = touch === 2 ? rub : 1, ride = touch === 2 ? Host.carried(pos[a], pos[a + 1], pos[a + 2]) : null, sk = inv * (1 - slow), sx = ride ? ride[0] * sk : 0, sy = ride ? ride[1] * sk : 0, sz = ride ? ride[2] * sk : 0,'),
    ('* slow - cx,', '* slow + sx - cx,'), ('* slow - cy,', '* slow + sy - cy,'), ('* slow - cz;', '* slow + sz - cz;'),
    ("const breeze = () => [S.wind * 60 * (.55 + .45 * Math.sin(time * 1.3) * Math.sin(time * .7 + 1)), -.35];", "let air = [0, 0]; const breeze = () => air; // the same wind as the clothes"),
    ("const neck = () => [[0, -.8, -.04, .36], [0, -1.55, -.12, .36]].map(([x, y, z, r]) => [x * bodyC + z * bodyS + bodyT[0], y + bodyT[1], z * bodyC - x * bodyS + bodyT[2], r]);", "const neck = () => [[0, -.75, -.1, .385], [0, -1.7, -.2, .435]].map(([x, y, z, r]) => { const C = Host.chest; return [C[0] * x + C[1] * y + C[2] * z + C[3], C[4] * x + C[5] * y + C[6] * z + C[7], C[8] * x + C[9] * y + C[10] * z + C[11], r]; });"),
    ('press(a, d, inv, .2)', 'press(a, d, inv, .12)'),
    ('out.curl = Math.round(out.curl); return out;', "out.curl = Math.round(out.curl); return Object.assign(out, shared());"),
    ("set({...DEFAULT}); drag", "set({...DEFAULT, ...shared()}); drag"),
    ("let S = {...DEFAULT};", "let S = {...DEFAULT}; const shared = () => ({detail: S.detail, wet: S.wet, dirt: S.dirt, motion: 'still', drag: 'orbit', crowd: 'one', wind: 0}); // these belong to the clothes' side of the page"),
    ('br = [cb, 0, -sb, 0, 1, 0, sb, 0, cb];', 'C = Host.chest, br = [C[0], C[4], C[8], C[1], C[5], C[9], C[2], C[6], C[10]];'),
    ('const hr = cols(headR), cb = Math.cos(bodyYaw), sb = Math.sin(bodyYaw), ', 'gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tPos); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tNor); const hr = cols(headR), '),
    ('function drawHead({w, h, VP: world, key, size, depth, LP}, at) {', 'function drawHead({w, h, VP: world, key, size, depth, LP}, at, only = null) { // only: just the shadow it throws on everything else'),
    ("  // Shadow pass, with every other strand\n", "  if (only) { hairUniforms(hairDepth, VP, true); gl.uniform2f(hairDepth.u.uPix, only, only); gl.bindVertexArray(hairVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (draw.segs + 1) * 2, Math.round(draw.count * .6)); return; }\n  // Shadow pass, with every other strand\n"),
    ("style(); sync();\n\n/* Fixed", "Object.assign(S, {motion: 'still', drag: 'orbit', crowd: 'one', detail: 'close', wind: 0}); style(); sync();\n\n/* Fixed"),
])
assert script.count('[[headMesh, 0], [bodyMesh, 1]]') == 2; script = script.replace('[[headMesh, 0], [bodyMesh, 1]]', '[[headMesh, 0]]')
script = script.rstrip() + r'''
/* ---------- What the page with the clothes asks for ---------- */
const poses = [], sights = [sight], others = crowd; let figures = 1, gone = 0;
/* A new neighbour starts with the first head's hair, carried over to its own place. */
const carry = (a, b) => { const R = Host.head; for (let i = 0; i < G * N * 3; i += 3) { const x = pos[i] - a[2][3], y = pos[i + 1] - a[2][7], z = pos[i + 2] - a[2][11], A = a[2], B = b[2], u = A[0] * x + A[4] * y + A[8] * z, v = A[1] * x + A[5] * y + A[9] * z, w = A[2] * x + A[6] * y + A[10] * z; pos[i] = B[0] * u + B[1] * v + B[2] * w + B[3]; pos[i + 1] = B[4] * u + B[5] * v + B[6] * w + B[7]; pos[i + 2] = B[8] * u + B[9] * v + B[10] * w + B[11]; } vel.fill(0); };
function advanceAll(M, dt, quiet, worn, wind, blow) {
  S.wind = wind; air = [blow[0] * .7, blow[2] / Math.max(1, blow[0])]; if (queued && performance.now() >= busy) flush(); faceClock += dt; const n = Math.max(1, Math.round(dt * 120 / pace)), h = dt / n; let mine = null; Host.frame();
  for (let i = 0; i < Math.min(figures, M.length); i++) {
    const a = poses[i] || M[i], b = M[i]; poses[i] = b; if (i === 1) mine = keepHead(); if (i) { if (!others[i - 1]) { loadHead(mine); carry(poses[0], b); others[i - 1] = keepHead(); sights[i] = Host.sight(G * N); } else loadHead(others[i - 1]); }
    sight = sights[i]; Host.begin(a, b, n, quiet, worn); if (quiet && asleep) continue; if (!quiet) wake(); Host.scan(pos, q => !idle(q), N, G, sight, gone++ < 3); sight.fresh = false; for (let k = 0; k < n; k++) { step(h); settle(h); } if (i) keepHead(others[i - 1]); }
  if (mine) loadHead(mine);
}
const each = (people, fn) => { const mine = keepHead(); people.slice(0, figures).forEach((q, i) => { if (i && !others[i - 1]) return; if (i) loadHead(others[i - 1]); Host.begin(q.M, q.M, 1, true, []); headR = [q.M[2][0], q.M[2][1], q.M[2][2], q.M[2][4], q.M[2][5], q.M[2][6], q.M[2][8], q.M[2][9], q.M[2][10]]; headT = [q.M[2][3], q.M[2][7], q.M[2][11]]; fn(q); }); loadHead(mine); };
window.hairPart = {
  soak(change) { queued = {...queued, ...change}; }, // the same rain and dust that reach the clothes
  advance: advanceAll, wake, skin: () => { if (S.face !== 'rface' || !cardsReady) return S.skin; return '#' + TONE[0].map((v, k) => { const y = mix(v, TONE[1][k], S.photo) ** 2.2, a = 2.43 * y - 2.51, b = .59 * y - .03; return Math.round(255 * clamp((-b - Math.sqrt(Math.max(0, b * b - .56 * a * y))) / (2 * a) / (.82 * 1.32)) ** (1 / 2.2)).toString(16).padStart(2, '0'); }).join(''); },
  level(detail, n) { figures = n; others.length = 0; poses.length = 0; set({detail}, false); }, // how closely it is worked out, and on how many heads
  cast(people, LP, key, size, px) { each(people, q => drawHead({w: px, h: px, VP: LP, key, size, depth: 1, LP}, q.at, px)); },
  draw(people, {w, h, VP, key}, eye) { cam.eye = eye; each(people, q => { let low = 0; for (let i = 0; i < live; i += 5) low = Math.min(low, pos[(i * N + N - 1) * 3 + 1] - headT[1]); const size = Math.max(1.8, (1.6 - low) / 2 + .35), mid = [headT[0], headT[1] + 1.45 - size, headT[2]], depth = 14, lv = lookAt(mid.map((m, k) => m + key[k] * depth / 2), mid, [0, 1, 0]), LP = mul(new Float32Array([1 / size, 0, 0, 0, 0, 1 / size, 0, 0, 0, 0, -2 / depth, 0, 0, 0, -1, 1]), lv.m); drawHead({w, h, VP, key, size, depth, LP}, q.at); }); },
  set, pos, vel, strand, G, N, idle, headDist, get S() { return S; }, get sleeping() { return asleep; }, get sight() { return sight; }, get others() { return others; }, poses, get detail() { return S.detail; }, face: t => { faceClock = t; return cardsReady; }, toHead: (x, y, z) => { const R = headR, a = x - headT[0], b = y - headT[1], c = z - headT[2]; return [R[0] * a + R[3] * b + R[6] * c, R[1] * a + R[4] * b + R[7] * c, R[2] * a + R[5] * b + R[8] * c]; }};
}
'''
aside = hair[hair.index('<aside aria-label="Hair controls">') + len('<aside aria-label="Hair controls">'):hair.index('</aside>')]
aside = cut(aside, '<fieldset><legend>Seen from</legend>', '\n  </section>')
aside = swap(aside, [('Mannequin skin', 'Skin'), ('<section>\n   <h2>Recipe</h2>', '<section>\n   <p id="say"></p><p id="note" role="status"></p><h2>Hair recipe</h2>')])
both = page_src = (src / 'clothing_lab.html').read_text()
both = cut(both, '<title>', '<meta name="viewport"', '<title>RFace Figure Lab</title>\n<meta name="claude:search" content="A 3D figure with simulated hair and clothes. You choose the hair type, length and style on one tab, and the fabric, cut and layers of clothing on the other, then watch both move as the figure walks, turns, reaches or squats. A pale studio page with a large 3D view and a control panel; similar to a character creator.">\n')
both = swap(both, [('<h1>Clothing Lab</h1><p id="say"></p><p id="note" role="status"></p>', '<h1>Figure Lab</h1><p id="c-say"></p><p id="c-note" role="status"></p>'), ('id="wind"', 'id="c-wind"'),
    ('<aside aria-label="Clothing controls" id="panel"></aside>', '<aside aria-label="Hair and clothing controls"><div class="tabs opts" role="tablist"><button role="tab" id="tab-hair" aria-controls="hair-panel">Hair</button><button role="tab" id="tab-clothes" aria-controls="c-panel">Clothes</button></div><div id="hair-panel" role="tabpanel" aria-labelledby="tab-hair">' + aside + '</div><div id="c-panel" role="tabpanel" aria-labelledby="tab-clothes" hidden></div></aside>'),
    ('</style>', 'header p[id=c-note]{margin:10px 0 0;font-size:14px;font-weight:600;background:var(--panel);border-radius:8px;padding:8px 10px}#c-note:empty{display:none}#c-say{margin:0}#c-wind{width:150px}#c-recipe{height:110px}aside #note{margin:0 0 10px}\n.tabs{position:sticky;top:-18px;z-index:2;background:var(--panel);margin:-18px 0 8px;padding:12px 0}.tabs button{flex:1;text-align:center;font-weight:600}.tabs button[aria-selected=true]{background:var(--on);color:#fff}\n@media(max-width:820px){#c-say{display:none}}</style>'),
    ('3D figure in simulated clothes.', '3D figure with simulated hair and clothes.'),
    ('<script>\n\'use strict\';\n/*@figure*/\n/*@cloth*/\n/*@wardrobe*/\n/*@states*/\n/*@view*/\n/*@page*/\n</script>', '''<script id="cards" type="text/plain">/*@cards*/</script>
<script>
/*@figure*/
/*@cloth*/
/*@wardrobe*/
/*@states*/
/*@view*/
/*@together*/
</script>
<script>
/*@hair*/
</script>
<script>
'use strict';
/*@page*/
for (const k of ['wet', 'dirt']) { const i = document.getElementById(k); let fresh = true; i.oninput = () => { clothingLab.all({[k]: +i.value}, fresh); fresh = false; }; i.onchange = () => { fresh = true; }; } // one weather for both
for (const [me, it] of [['hair', 'clothes'], ['clothes', 'hair']]) document.getElementById('tab-' + me).onclick = () => { for (const [k, on] of [[me, true], [it, false]]) { document.getElementById('tab-' + k).setAttribute('aria-selected', on); document.getElementById(k === 'hair' ? 'hair-panel' : 'c-panel').hidden = !on; } }; document.getElementById('tab-hair').click();
</script>''')])
more = {**parts, 'together': (src / 'together.js').read_text(), 'hair': script, 'cards': re.search(r'<script id="cards"[^>]*>(.*?)</script>', hair, re.S)[1]}
for name, text in more.items():
    mark = f'/*@{name}*/'; assert both.count(mark) == 1, name; both = both.replace(mark, text)
(root / 'figure_lab.html').write_text(both); print('figure_lab.html', len(both) // 1024, 'KB')

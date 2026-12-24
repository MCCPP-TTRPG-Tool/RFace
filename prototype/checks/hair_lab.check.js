/* Browser checks for prototype/hair_lab.html. Needs Playwright with Chromium.
   node prototype/checks/hair_lab.check.js          runs every part, side by side
   node prototype/checks/hair_lab.check.js rules    runs one part: rest1, rest2, flow, rules or page */
const {spawn} = require('child_process'), path = require('path');
const PARTS = ['rest1', 'rest2', 'flow', 'rules', 'page'], part = process.argv[2];
let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${detail === '' ? '' : `  (${detail})`}`); };
const REST = {
  rest1: {straight: {curl: 1}, wavy: {curl: 4}, curly: {curl: 7}, coily: {curl: 10}, 'short, up, high hold': {curl: 2, length: 8, comb: 'up', hold: .8}},
  rest2: {'very long': {curl: 0, length: 95}, 'high tail': {curl: 2, gather: 'high'}, 'low braid': {curl: 2, gather: 'low', tail: 'braid', length: 70}, 'two tails': {curl: 8, gather: 'two'}, 'bun': {curl: 1, gather: 'high', tail: 'bun'}, 'box braids': {curl: 10, allover: 'box', length: 60}, 'slicked back': {curl: 0, comb: 'back', hold: .8}, 'buzzed': {curl: 2, length: 1.5}},
};
async function run() {
  const {chromium} = require('playwright');
  const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), page = await browser.newPage({viewport: part === 'page' ? {width: 1280, height: 800} : {width: 480, height: 300}}), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const url = 'file://' + path.resolve(__dirname, '../hair_lab.html'), open = async () => { await page.goto(url); await page.waitForFunction('window.hairLab'); };
  await open();
  if (part !== 'page') await page.evaluate(() => { hairLab.freeze(); window.base = {...hairLab.info().S, motion: 'still', wind: 0}; window.run = (o, s) => { hairLab.set({...base, ...o}); for (let i = 0; i < s * 120; i++) hairLab.step(1 / 120); }; });
  if (REST[part]) for (const [name, recipe] of Object.entries(REST[part])) {
    const r = await page.evaluate(recipe => {
      run(recipe, 5); const h = hairLab, i = h.info(), R = i.headR, T = i.headT, before = h.pos.slice(); for (let k = 0; k < 60; k++) h.step(1 / 120);
      let finite = true, moved = 0, n = 0, inside = 0, stretch = 0;
      for (let g = 0; g < h.GUIDES; g++) for (let j = 1; j < h.N; j++) {
        const a = (g * h.N + j) * 3, p = [0, 1, 2].map(k => h.pos[a + k]); if (!p.every(Number.isFinite)) finite = false;
        moved += Math.hypot(...p.map((v, k) => v - before[a + k])); n++;
        const w = p.map((v, k) => v - T[k]), l = [0, 1, 2].map(k => R[k] * w[0] + R[3 + k] * w[1] + R[6 + k] * w[2]);
        if (l[1] > -.7 && h.headDist(...l) < -.03 || h.bodyDist(...p) < -.05) inside++;
        const s = h.strand[g]; if (j > s.first + 1 && !(s.tie >= 0 && i.S.tail === 'bun')) stretch = Math.max(stretch, Math.abs(Math.hypot(...p.map((v, k) => v - h.pos[a - 3 + k])) / s.seg - 1));
      }
      return {finite, moved: moved / n, inside: inside / n, stretch};
    }, recipe);
    check(`${name}: finite, comes to rest`, r.finite && r.moved < .03, `average drift ${(r.moved * 123).toFixed(1)} mm in half a second`);
    check(`${name}: stays outside head and body, keeps its length`, r.inside < .01 && r.stretch < .01, `${(r.inside * 100).toFixed(2)}% inside, ${(r.stretch * 100).toFixed(2)}% stretch`);
  }
  if (part === 'flow') {
    const r = await page.evaluate(() => {
      const h = hairLab, N = h.N, tip = () => { let l = 0; for (let g = 0; g < h.GUIDES; g++) { const s = h.strand[g]; if (s.tie < 0) continue; const i = h.info(), a = (g * N + N - 1) * 3; l += Math.atan2(h.pos[a] - i.headT[0], -(h.pos[a + 2] - i.headT[2])); } return l / h.GUIDES; };
      run({curl: 2, gather: 'high'}, 3); h.set({motion: 'shake'}); let lag = 0; for (let k = 0; k < 360; k++) { h.step(1 / 120); const i = h.info(), rigid = Math.atan2(-i.headR[2], i.headR[8]); lag = Math.max(lag, Math.abs(tip() - rigid)); }
      const spread = cling => { run({curl: 1, comb: 'back', cling}, 2); h.set({wind: .8}); let s = 0, n = 0; for (let k = 0; k < 240; k++) { h.step(1 / 120); if (k > 120 && k % 10 === 0) for (let g = 0; g < h.GUIDES; g += 3) { let best = 9, at = 0; for (let q = 0; q < h.GUIDES; q++) if (q !== g) { const d = Math.hypot(...[0, 1, 2].map(c => h.guides[g].p[c] - h.guides[q].p[c])); if (d < best) { best = d; at = q; } } const a = (g * N + 20) * 3, b = (at * N + 20) * 3; s += Math.hypot(...[0, 1, 2].map(c => h.pos[a + c] - h.pos[b + c])); n++; } } return s / n; };
      const tipX = wind => { run({curl: 1, wind}, 3); let x = 0; for (let g = 0; g < h.GUIDES; g++) x += h.pos[(g * N + N - 1) * 3]; return x / h.GUIDES; };
      return {lag, loose: spread(0), cloth: spread(1), calm: tipX(0), windy: tipX(.8)};
    });
    const lie = await page.evaluate(() => {
      const h = hairLab, N = h.N; run({curl: 0, length: 50, comb: 'back', hold: .8}, 4); let off = 0, n = 0;
      for (let g = 0; g < h.GUIDES; g++) for (let j = 1; j < N; j++) { const a = (g * N + j) * 3; if (h.pos[a + 1] > .1) { off += h.headDist(h.pos[a], h.pos[a + 1], h.pos[a + 2]); n++; } }
      const side = fall => { run({curl: 0, length: 60, fall}, 4); let front = 0, on = 0; for (let g = 0; g < h.GUIDES; g++) { const a = (g * N + N - 1) * 3; if (h.pos[a + 2] > -.15) front++; for (let j = 5; j < N; j++) { const b = (g * N + j) * 3; if (Math.abs(h.pos[b]) > .6 && Math.abs(h.pos[b + 2] + .15) < .2 && h.bodyDist(h.pos[b], h.pos[b + 1], h.pos[b + 2]) < .12) { on++; break; } } } return {front: front / h.GUIDES, on: on / h.GUIDES}; };
      const wide = o => { run({curl: 9, length: 30, ...o}, 4); const w = []; for (let g = 0; g < h.GUIDES; g++) for (let j = 1; j < N; j++) w.push(Math.abs(h.pos[(g * N + j) * 3])); return w.sort((a, b) => a - b)[Math.floor(w.length * .95)]; };
      return {twists: wide({allover: 'twists'}), off: off / n, split: side('split'), behind: side('behind'), front: side('front')};
    });
    check('hair combed back with hold lies on the head', lie.off < .2, `${(lie.off * 12.3).toFixed(1)} cm off the scalp on average`);
    check('long hair does not pile up on the shoulders', lie.split.on < .06, `${(lie.split.on * 100).toFixed(1)}% resting on the ridge`);
    check('the shoulder setting moves the ends front or back', lie.behind.front < .05 && lie.split.front > .1 && lie.front.front > lie.split.front + .15, [lie.behind, lie.split, lie.front].map(v => Math.round(v.front * 100) + '%').join(' ') + ' in front');
    check('twists hang close to the head instead of spreading', lie.twists < 1.12, `${(lie.twists * 12.3).toFixed(1)} cm out from the centre`);
    check('a ponytail swings behind the head instead of turning rigidly', r.lag > .25 && r.lag < 2, `${(r.lag * 57.3).toFixed(0)} degrees of lag`);
    const bare = await page.evaluate(async () => { // share of the covered scalp showing skin from above, at the lowest density: skin painted green, hair black
      const h = hairLab, out = {}, was = {...h.cam}, cut = {length: 10, layers: 0, sides: 'tapered', density: .3, partEdge: 0, skin: '#00ff00', color: '#000000'};
      for (const [name, o] of Object.entries({'short 3C': {...cut, curl: 8, layers: 1}, 'fringe': {...cut, curl: 3, fringe: 'brow'}, 'centre parting': {...cut, curl: 3, comb: 'centre'}, 'short 4C': {...cut, curl: 11, length: 8}})) {
        run(o, 1.2); Object.assign(h.cam, {yaw: Math.PI, pitch: 1.1, zoom: .5}); h.draw();
        const v = document.getElementById('view'), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = v.width; c.height = v.height; x.drawImage(v, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let skin = 0, all = 0;
        for (let i = 0; i < d.length; i += 4) { const g = d[i + 1] > 70 && d[i + 1] > 1.7 * d[i]; if (g) skin++; if (g || d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60) all++; }
        out[name] = 100 * skin / all;
      }
      Object.assign(h.cam, was); run({skin: '#c98f6f', color: '#46291b'}, .1); return out;
    });
    check('hair covers the scalp evenly at the lowest density', Object.values(bare).every(v => v < 1.6), Object.entries(bare).map(([l, v]) => `${l} ${v.toFixed(1)}% bare`).join(', '));
    const parts = await page.evaluate(async () => { // bare skin in a strip along the part and in the band beside it, seen from straight above
      const h = hairLab, out = {}, was = {...h.cam}, cut = {length: 1, layers: 0, sides: 'tapered', density: .3, curl: 1, comb: 'centre', skin: '#00ff00', color: '#000000'};
      for (const [name, o] of Object.entries({crop: {...cut, fringe: 'brow'}, blended: {...cut, length: 45, partEdge: 0}, natural: {...cut, length: 45, partEdge: .5}, razor: {...cut, length: 45, partEdge: 1}, curls: {...cut, length: 30, curl: 7, partEdge: .9}})) {
        run(o, 1.2); Object.assign(h.cam, {yaw: 0, pitch: 1.2, zoom: .45}); h.draw();
        const v = document.getElementById('view'), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = v.width; c.height = v.height; x.drawImage(v, 0, 0);
        const w = c.width, m = w / 2, y0 = Math.round(c.height * .2), y1 = Math.round(c.height * .42), d = x.getImageData(0, y0, w, y1 - y0).data, u = c.height * .01;
        const skin = (a, b) => { let g = 0, n = 0; for (let y = 0; y < y1 - y0; y++) for (let i = Math.round(a); i < b; i++) { const k = (y * w + i) * 4; n++; if (d[k + 1] > 70 && d[k + 1] > 1.7 * d[k]) g++; } return 100 * g / n; };
        out[name] = {line: skin(m - u, m + u), beside: Math.max(skin(m - 7 * u, m - 2.5 * u), skin(m + 2.5 * u, m + 7 * u)), far: Math.max(skin(m - 14 * u, m - 9 * u), skin(m + 9 * u, m + 14 * u))};
      }
      Object.assign(h.cam, was); run({skin: '#c98f6f', color: '#46291b', comb: 'left'}, .1); return out;
    });
    const crop = Object.values(parts.crop), pc = v => v.toFixed(0) + '%';
    check('a 1 cm crop has no bald band beside the part', Math.max(...crop) < 30 && Math.max(...crop) - Math.min(...crop) < 18, `bare at the line, beside it and further out: ${crop.map(pc).join(', ')}`);
    check('a part goes from blended to a razor line, and stays thin', parts.blended.line < 10 && parts.natural.line > 40 && parts.razor.line > 90 && parts.natural.beside < 15 && parts.razor.beside < 20, `bare along the line: ${[parts.blended, parts.natural, parts.razor].map(v => pc(v.line)).join(', ')}`);
    check('curls hold a part when it is combed in clean', parts.curls.line > 80, `${pc(parts.curls.line)} bare along the line`);
    const twitch = await page.evaluate(() => { // the liveliest tip while nothing moves, in mm per frame: an average over all hair hides a few twitching strands
      const h = hairLab, N = h.N, out = {}, long = {curl: 8, density: 1, length: 95, layers: 1, sides: 'tapered'};
      for (const [name, o] of Object.entries({'very long 3C': long, 'the same, one length': {...long, layers: 0}, '70 cm 3C': {...long, length: 70, layers: .5}, 'straight, combed up': {curl: 0, strand: 'coarse', length: 45, layers: .1, comb: 'up', hold: .1, lift: 1, cling: .8}})) {
        run(o, 5); const sum = new Float64Array(h.GUIDES); let was = h.pos.slice();
        for (let k = 0; k < 30; k++) { h.step(1 / 120); h.step(1 / 120); for (let g = 0; g < h.GUIDES; g++) { const a = (g * N + N - 1) * 3; sum[g] += Math.hypot(h.pos[a] - was[a], h.pos[a + 1] - was[a + 1], h.pos[a + 2] - was[a + 2]) * 123 / 30; } was = h.pos.slice(); }
        out[name] = Math.max(...sum);
      } return out;
    });
    check('no strand twitches while the head is still', Object.values(twitch).every(v => v < .3), Object.entries(twitch).map(([l, v]) => `${l} ${v.toFixed(2)} mm`).join(', '));
    const shiver = await page.evaluate(() => { // how far tips tremble around their own smoothed path, seen from the head, while it turns and just after it stops
      const h = hairLab, N = h.N, W = 9, record = n => { const all = []; for (let k = 0; k < n; k++) { h.step(1 / 120); const i = h.info(), R = i.headR, now = []; for (let g = 0; g < h.GUIDES; g += 5) { const a = (g * N + N - 1) * 3, w = [0, 1, 2].map(c => h.pos[a + c] - i.headT[c]); for (let c = 0; c < 3; c++) now.push(R[c] * w[0] + R[3 + c] * w[1] + R[6 + c] * w[2]); } all.push(now); } return all; };
      const rough = all => { let s = 0, n = 0; for (let j = 0; j < all[0].length; j++) for (let k = W; k < all.length - W; k++) { let m = 0; for (let d = -W; d <= W; d++) m += all[k + d][j]; s += (all[k][j] - m / (2 * W + 1)) ** 2; n++; } return Math.sqrt(3 * s / n) * 123; };
      const out = {}; for (const length of [5, 8, 20, 48]) { run({curl: 1, length}, 2); h.set({motion: 'look'}); const turn = rough(record(300)); h.set({motion: 'still'}); record(40); out[length] = Math.max(turn, rough(record(60))); } return out;
    });
    check('hair does not tremble when the head turns', shiver[5] < 1 && shiver[8] < 1 && shiver[20] < 2 && shiver[48] < 5, Object.entries(shiver).map(([l, v]) => `${l} cm hair ${v.toFixed(1)} mm`).join(', '));
    check('full cling holds neighbouring strands closer than none', r.cloth < r.loose * .9, `${(r.cloth * 12.3).toFixed(1)} cm against ${(r.loose * 12.3).toFixed(1)} cm apart`);
    check('wind carries the ends', r.windy - r.calm > .3, `${((r.windy - r.calm) * 12.3).toFixed(1)} cm`);
  }
  if (part === 'rules') {
    const at = (o, s = 0) => page.evaluate(([o, s]) => { run(o, s); const i = hairLab.info(), b = {}; for (const e of document.querySelectorAll('[data-key=gather] button,[data-key=tail] button,[data-key=allover] button')) b[e.parentNode.dataset.key + '.' + e.dataset.v] = !e.disabled; return {b, tied: i.tiedShare, ties: i.ties, S: i.S, shrink: i.H.shrink, reach: i.stylable, note: document.getElementById('note').textContent}; }, [o, s]);
    let r = await at({curl: 1, length: 8}); check('8 cm hair cannot be tied', !r.b['gather.low'] && !r.b['gather.high']);
    const shares = []; for (const length of [8, 16, 24, 32, 48]) shares.push((await at({curl: 1, length})).reach.high.share);
    check('longer hair reaches the tie in steps, never less', shares.every((v, i) => !i || v >= shares[i - 1]) && shares[4] > .95, shares.map(v => Math.round(v * 100) + '%').join(' '));
    r = await at({curl: 1, length: 20, gather: 'high'}); check('cutting tied hair lets the short strands fall out', r.tied < .95 && r.note !== '', `${Math.round(r.tied * 100)}% still tied`);
    const bun = await at({curl: 1, length: 48, gather: 'high', tail: 'bun'}); r = await at({curl: 1, length: 20, gather: 'high', tail: 'bun'}); check('a bun comes undone when it is cut too short', bun.S.tail === 'bun' && r.S.tail === 'loose');
    r = await at({curl: 1, length: 48, gather: 'high'}); check('long hair can be braided or pinned into a bun', r.b['tail.braid'] && r.b['tail.bun']);
    r = await at({curl: 1}); const c = await at({curl: 10}); check('twists slip out of straight hair but hold in coily hair', !r.b['allover.twists'] && c.b['allover.twists']);
    const wet = await at({curl: 10, wet: 1}); check('coily hair shrinks, and water lets it down', c.shrink < .5 && wet.shrink > c.shrink + .15 && r.shrink === 1, `${c.shrink.toFixed(2)} dry, ${wet.shrink.toFixed(2)} wet`);
    r = await at({curl: 1, length: 30, sides: 'shaved', gather: 'low'}); check('shaved sides cannot reach a low tail', r.tied < .8, `${Math.round(r.tied * 100)}% tied`);
  }
  if (part === 'page') {
    await page.evaluate(() => { hairLab.freeze(); hairLab.set({motion: 'still', wind: 0}); }); const S = () => page.evaluate(() => hairLab.info().S);
    await page.click('[data-key=pattern] button[data-v="10"]'); check('pattern button sets the type', (await S()).curl === 10);
    await page.click('#undo'); check('undo restores it', (await S()).curl === 4);
    await page.click('[data-key=partLine] button[data-v=zigzag]'); check('the line of the part can be set', (await S()).partLine === 'zigzag'); await page.click('[data-key=comb] button[data-v=back]');
    check('part controls close when there is no part', await page.evaluate(() => document.getElementById('over').disabled && document.getElementById('partEdge').disabled && document.querySelector('[data-key=partLine] [data-v=curved]').disabled)); await page.click('[data-key=comb] button[data-v=left]'); await page.click('[data-key=partLine] button[data-v=straight]');
    await page.click('[data-key=gather] button[data-v=high]'); await page.click('[data-key=tail] button[data-v=braid]'); check('gather then braid', (await S()).tail === 'braid');
    await page.fill('#recipe', 'not a recipe'); await page.click('#load'); check('bad recipe is refused and changes nothing', (await S()).tail === 'braid' && /not a hair recipe/.test(await page.textContent('#note')));
    await page.fill('#recipe', '{"curl":99,"length":-4,"comb":"nonsense","color":"red;x"}'); await page.click('#load'); let s = await S(); check('out-of-range recipe values are made safe', s.curl === 11 && s.length === 1 && s.comb === 'left' && s.color[0] === '#');
    await page.click('[data-key=band] button[data-v="80"]'); await open(); await page.evaluate(() => hairLab.freeze()); check('the look is still there after a reload', (await S()).length === 80);
    check('hair is actually drawn', await page.evaluate(() => { hairLab.set({color: '#1c4fa0', curl: 1, wind: 0}); hairLab.draw(); const c = document.getElementById('view'), d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const x = d.getContext('2d'); x.drawImage(c, 0, 0); const p = x.getImageData(0, 0, d.width, d.height).data; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 2] > p[i] + 15) n++; return n / (p.length / 4) > .03; }));
    for (const width of [390, 720, 1280]) { await page.setViewportSize({width, height: 800}); check(`no sideways scroll at ${width}px`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('aside').scrollWidth <= document.querySelector('aside').clientWidth)); }
  }
  check(`${part}: no page errors`, !errors.length, errors.join('; ')); await browser.close(); process.exit(failed ? 1 : 0);
}
if (part) run().catch(e => { console.error(e); process.exit(1); });
else Promise.all(PARTS.map(p => new Promise(done => { const c = spawn(process.execPath, [__filename, p]); let out = ''; c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', code => { console.log(`\n${p}\n${out.trimEnd()}`); done(code); }); }))).then(codes => process.exit(codes.some(Boolean) ? 1 : 0));

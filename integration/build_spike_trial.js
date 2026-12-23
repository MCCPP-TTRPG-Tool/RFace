/* Generate an opt-in Spike variant from the audited source. Never overwrite original Spike files.
 * Run node build_spike_trial.js /path/to/RTraverse/lab
 * Copy/clone the standalone RFace repo with runtime/ and integration/ adjacent. */
'use strict';
function build(html, js) {
  function replace(s, a, b) {
    if (s.split(a).length !== 2)
      throw Error('Spike source changed: expected unique ' + a.slice(0, 90));
    return s.replace(a, b);
  }
  html = replace(
    html,
    '<span id="status"></span>',
    '<span id="status"></span><span id="rfPanel"><label>RFace <input id="rfFile" type="file" accept=".json,application/json"></label> <button id="rfPlay" type="button" disabled>Perform</button> <button id="rfOff" type="button">Detach</button> <span id="rfStatus">Experimental face off</span></span>'
  );
  html = replace(
    html,
    "'spike3d.js'",
    "'rface/runtime.js', 'rface/spike_adapter.js', 'spike3d-rface.js'"
  );
  html = replace(
    html,
    '<title>Rodaycia lab, 3D view (spike)</title>',
    '<title>Rodaycia lab — optional RFace trial</title>'
  );
  js = replace(
    js,
    '    inner.add(box(0.2, 0.2, 0.2, skin, 0, h * 0.9, 0));',
    '    var originalHead = box(0.2, 0.2, 0.2, skin, 0, h * 0.9, 0); inner.add(originalHead);'
  );
  js = replace(
    js,
    'g.userData = { inner: inner, lance: lance, h: h };',
    'g.userData = { inner: inner, lance: lance, h: h, originalHead: originalHead };'
  );
  js = replace(
    js,
    '  // ---------- the loop ----------',
    `  // RFace optional view-only trial; one explicitly selected actor, player figure only.
  var rfBridge = null, rfSeq = null, rfClock = 0, rfLoadToken = 0;
  function rfStatus(s) { document.getElementById('rfStatus').textContent = s; }
  function rfClear() {
    rfLoadToken++;
    if (rfBridge) rfBridge.dispose();
    rfBridge = null; rfSeq = null;
    document.getElementById('rfPlay').disabled = true;
    document.getElementById('rfFile').value = '';
  }
  function rfFail(e) { rfClear(); rfStatus('RFace off: ' + e.message); }
  function rfFrame(dt) {
    if (!rfBridge) return;
    try {
      rfBridge.reconcile(figures);
      if (!paused && !world.over) rfClock += dt;
      rfBridge.update(rfClock);
      if (!rfBridge.count) { rfClear(); rfStatus('Figure removed; face detached'); }
    } catch (e) { rfFail(e); }
  }
  function rfSetup() {
    var file = document.getElementById('rfFile'), play = document.getElementById('rfPlay');
    var panel = document.getElementById('rfPanel');
    ['keydown','keyup'].forEach(function (k) { panel.addEventListener(k, function (e) { e.stopPropagation(); }); });
    document.getElementById('rfOff').onclick = function () { rfClear(); rfStatus('Experimental face off'); };
    play.onclick = function () {
      try { if (rfBridge && world && !world.over) rfBridge.play(world.playerId, rfSeq, rfClock); } catch(e) { rfFail(e); }
    };
    file.onchange = async function () {
      var selected = file.files[0]; if (!selected) return;
      var token = ++rfLoadToken, candidate = null;
      try {
        if (!renderer.capabilities.isWebGL2) throw Error('WebGL2 required for this trial');
        if (selected.size > 32 * 1024 * 1024) throw Error('Actor asset exceeds 32 MiB');
        var doc = JSON.parse(await selected.text());
        if (token !== rfLoadToken) return;
        var actor = RFaceRuntime.load(doc), fig = world && figures[world.playerId];
        if (!fig || !fig.userData.originalHead) throw Error('Start the world and wait for its player figure');
        candidate = RFaceSpike.create(THREE, RFaceRuntime, actor);
        if (rfBridge) rfBridge.dispose();
        rfBridge = null;
        candidate.attach(world.playerId, fig, fig.userData.originalHead);
        rfBridge = candidate; candidate = null;
        rfSeq = actor.sequences.keys().next().value; rfClock = 0;
        play.disabled = false; rfStatus(actor.actor + ' / ' + rfSeq + ' ready');
      } catch(e) { if (candidate) candidate.dispose(); if (token === rfLoadToken) rfFail(e); }
    };
  }

  // ---------- the loop ----------`
  );
  js = replace(
    js,
    '    placeFigures(alpha);\n    var me = world.bodies[world.playerId];',
    '    placeFigures(alpha);\n    rfFrame(dt);\n    var me = world.bodies[world.playerId];'
  );
  js = replace(
    js,
    '  function start() {\n    var sc =',
    "  function start() {\n    rfClear(); rfStatus('Experimental face off');\n    var sc ="
  );
  js = replace(
    js,
    '    start();\n    requestAnimationFrame(frame);',
    '    rfSetup();\n    start();\n    requestAnimationFrame(frame);'
  );
  return { html, js };
}
if (typeof module === 'object' && module.exports) {
  module.exports = build;
  if (require.main === module) {
    const fs = require('node:fs'),
      path = require('node:path'),
      crypto = require('node:crypto'),
      lab = process.argv[2];
    if (!lab) throw Error('Supply RTraverse lab directory');
    const h = fs.readFileSync(path.join(lab, 'spike3d.html'), 'utf8'),
      j = fs.readFileSync(path.join(lab, 'spike3d.js'), 'utf8');
    const blob = s =>
      crypto
        .createHash('sha1')
        .update('blob ' + Buffer.byteLength(s) + '\x00')
        .update(s)
        .digest('hex');
    if (
      blob(h) !== '221738db29d3335f778a9fd785db47a70beb1f16' ||
      blob(j) !== '7cdadc574a10d4ddceaf17f37821ee0e1730bc1e'
    )
      throw Error('Audited Spike files changed; review and rebase trial first');
    const result = build(h, j);
    new Function(result.js);
    const writes = [
      ['spike3d-rface.html', result.html],
      ['spike3d-rface.js', result.js],
      ['rface/runtime.js', fs.readFileSync(path.join(__dirname, '../runtime/runtime.js'))],
      ['rface/spike_adapter.js', fs.readFileSync(path.join(__dirname, 'spike_adapter.js'))]
    ];
    for (const [name] of writes)
      if (fs.existsSync(path.join(lab, name))) throw Error('Refusing to overwrite ' + name);
    fs.mkdirSync(path.join(lab, 'rface'), { recursive: true });
    for (const [name, data] of writes) fs.writeFileSync(path.join(lab, name), data, { flag: 'wx' });
    console.log('Created optional Spike trial; originals unchanged. Open spike3d-rface.html.');
  }
}

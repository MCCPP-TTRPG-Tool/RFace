/* RFace portable runtime 0.1 — no browser, authoring, or renderer dependency. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RFaceRuntime = api;
})(globalThis, function () {
  'use strict';
  const FORMAT = 'rface.actor.v1',
    id = /^[a-z0-9_-]{1,40}$/;
  function fail(s) {
    throw Error('RFace: ' + s);
  }
  const finite = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  function lin(x) {
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }
  function enc(x) {
    x = Math.max(0, Math.min(1, x));
    return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  }
  const LUT = Array.from({ length: 256 }, (_, i) => lin(i / 255));
  function rgb(s) {
    if (typeof s !== 'string' || !/^#[0-9a-f]{6}$/i.test(s)) fail('invalid palette');
    return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  }
  function decode(s, n) {
    if (
      typeof s !== 'string' ||
      s.length !== 4 * Math.ceil(n / 3) ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(s)
    )
      fail('invalid atlas encoding');
    let v = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary');
    if (v.length !== n) fail('atlas byte length');
    return Uint8ClampedArray.from(v, c => c.charCodeAt(0));
  }
  function validateKeys(keys, states) {
    if (!Array.isArray(keys) || keys.length < 2 || keys.length > 100 || keys[0]?.seconds !== 0)
      fail('invalid keyframes');
    let last = -1;
    return keys.map(k => {
      if (
        !k ||
        !finite(k.seconds, 0, 60) ||
        k.seconds <= last ||
        !states.includes(k.state) ||
        !finite(k.influence, 0, 1)
      )
        fail('invalid keyframe');
      last = k.seconds;
      return { seconds: k.seconds, state: k.state, influence: k.influence };
    });
  }
  // Check a parsed rface.actor.v1 document against ASSET_CONTRACT.md and decode
  // its atlases. Throws 'RFace: ...' on anything malformed. The authored atlas
  // is flattened over its fallback colour here, once, so texture() only blends.
  function load(doc) {
    if (!doc || doc.format !== FORMAT || !id.test(doc.actor || '') || !id.test(doc.mesh?.id || ''))
      fail('unsupported format or identity');
    const S = doc.atlas?.size;
    if (
      ![64, 128, 256, 512].includes(S) ||
      doc.atlas.encoding !== 'rgba8-srgb-base64' ||
      doc.atlas.origin !== 'top-left' ||
      doc.atlas.alpha !== 'coverage'
    )
      fail('atlas contract');
    let { v, f } = doc.mesh;
    if (
      !Array.isArray(v) ||
      v.length < 3 ||
      v.length > 50000 ||
      !v.every(
        p =>
          Array.isArray(p) &&
          p.length === 5 &&
          p.slice(0, 3).every(x => finite(x, -1000, 1000)) &&
          p.slice(3).every(x => finite(x, 0, 1))
      ) ||
      !Array.isArray(f) ||
      f.length < 1 ||
      f.length > 100000 ||
      !f.every(
        t =>
          Array.isArray(t) &&
          t.length === 3 &&
          new Set(t).size === 3 &&
          t.every(i => Number.isInteger(i) && i >= 0 && i < v.length)
      )
    )
      fail('invalid mesh');
    const n = S * S * 4,
      auth = decode(doc.atlas.authored, n),
      names = Object.keys(doc.atlas.photos || {});
    if (
      names.length < 1 ||
      names.length > 12 ||
      names.some(k => !id.test(k) || k === 'authored') ||
      !names.includes('neutral')
    )
      fail('invalid states');
    const photos = new Map(names.map(k => [k, decode(doc.atlas.photos[k], n)]));
    for (let a of [auth, ...photos.values()])
      if (!a.some((x, i) => i % 4 === 3 && x > 0)) fail('empty coverage');
    const ap = rgb(doc.palette?.authored),
      pp = rgb(doc.palette?.photo),
      seqs = doc.sequences;
    if (!Array.isArray(seqs) || seqs.length < 1 || seqs.length > 32) fail('invalid sequences');
    const sequences = new Map();
    for (let q of seqs) {
      if (
        !q ||
        !id.test(q.id || '') ||
        sequences.has(q.id) ||
        !['linear', 'cut'].includes(q.transition) ||
        ![0, 10, 20].includes(q.cadence)
      )
        fail('invalid sequence');
      sequences.set(q.id, {
        id: q.id,
        transition: q.transition,
        cadence: q.cadence,
        keys: validateKeys(q.keys, names)
      });
    }
    // Authored endpoint is quantized once, matching Surface Lab's authoredComposite.
    const C = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i += 4) {
      let a = auth[i + 3] / 255;
      for (let j = 0; j < 3; j++) C[i + j] = enc((1 - a) * LUT[ap[j]] + a * LUT[auth[i + j]]);
      C[i + 3] = 255;
    }
    return {
      actor: doc.actor,
      mesh: { id: doc.mesh.id, v, f },
      size: S,
      states: names,
      sequences,
      authored: C,
      photos,
      palette: { authored: ap, photo: pp }
    };
  }
  // Where a sequence is at a given time: blend expression a towards b by t,
  // at photo influence w. A 'cut' sequence holds a until the next key, and a
  // non-zero cadence (10 or 20 Hz) snaps time down to whole frames first.
  function sample(actor, sequence, time, { loop = false } = {}) {
    let q = actor.sequences.get(sequence);
    if (!q || !Number.isFinite(time)) fail('unknown sequence or time');
    let keys = q.keys,
      end = keys.at(-1).seconds,
      clock = loop ? ((time % end) + end) % end : Math.max(0, Math.min(end, time)),
      s = q.cadence && clock < end ? Math.floor((clock + 1e-9) * q.cadence) / q.cadence : clock;
    if (s >= end) {
      let k = keys.at(-1);
      return { a: k.state, b: k.state, t: 0, w: k.influence, time: s };
    }
    let i = 0;
    while (i + 1 < keys.length && keys[i + 1].seconds <= s) i++;
    let A = keys[i],
      B = keys[i + 1],
      u = (s - A.seconds) / (B.seconds - A.seconds);
    return {
      a: A.state,
      b: B.state,
      t: q.transition === 'cut' ? 0 : u,
      w: A.influence + (B.influence - A.influence) * u,
      time: s
    };
  }
  // Compose the face atlas for one sample, in linear light:
  //   photo = mix(photoA over fallback, photoB over fallback, t)
  //   out   = sRGB(mix(authored, photo, w))
  // Alpha in the photo atlases is coverage, not opacity. Output is opaque.
  function texture(actor, p, out = new Uint8ClampedArray(actor.size * actor.size * 4)) {
    let A = actor.photos.get(p.a),
      B = actor.photos.get(p.b),
      C = actor.authored;
    if (
      !A ||
      !B ||
      !finite(p.t, 0, 1) ||
      !finite(p.w, 0, 1) ||
      !(out instanceof Uint8ClampedArray) ||
      out.length !== C.length
    )
      fail('invalid texture request');
    const P = actor.palette.photo.map(x => LUT[x]);
    for (let i = 0; i < out.length; i += 4) {
      let a = A[i + 3] / 255,
        b = B[i + 3] / 255;
      for (let j = 0; j < 3; j++) {
        let x = a * LUT[A[i + j]] + (1 - a) * P[j],
          y = b * LUT[B[i + j]] + (1 - b) * P[j];
        out[i + j] = enc((1 - p.w) * LUT[C[i + j]] + p.w * ((1 - p.t) * x + p.t * y));
      }
      out[i + 3] = 255;
    }
    return out;
  }
  return { FORMAT, load, sample, texture };
});

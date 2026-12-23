/* Run: node test_spike_adapter.js [optional portable actor JSON] */
'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  rt = require('../runtime/runtime.js'),
  api = require('./spike_adapter.js');
const fixture = {
  actor: 'fixture',
  mesh: {
    v: [
      [-1, -1, 0, 0, 1],
      [1, -1, 0, 1, 1],
      [0, 1, 0, 0.5, 0]
    ],
    f: [[0, 1, 2]]
  },
  size: 64,
  authored: new Uint8Array(16384),
  photos: new Map([
    ['neutral', new Uint8Array(16384)],
    ['smile', new Uint8Array(16384)]
  ]),
  palette: { photo: [166, 111, 83] },
  sequences: new Map([
    [
      'performance',
      {
        keys: [
          { seconds: 0, state: 'neutral', influence: 0 },
          { seconds: 1, state: 'smile', influence: 1 },
          { seconds: 2, state: 'neutral', influence: 0 }
        ],
        cadence: 0,
        transition: 'linear'
      }
    ]
  ])
};
function run(rt, api, actor) {
  const mock = {
    REVISION: '128',
    RGBAFormat: 1,
    UnsignedByteType: 2,
    NearestFilter: 3,
    ClampToEdgeWrapping: 4,
    LinearEncoding: 5,
    DoubleSide: 6,
    BufferGeometry: class {
      constructor() {
        this.attrs = {};
      }
      setAttribute(k, v) {
        this.attrs[k] = v;
      }
      setIndex(i) {
        this.index = i;
      }
      computeBoundingBox() {
        let a = this.attrs.position.data;
        let y = a.filter((_, i) => i % 3 === 1);
        this.boundingBox = { min: { y: Math.min(...y) }, max: { y: Math.max(...y) } };
      }
      computeBoundingSphere() {}
      dispose() {
        this.dead = true;
      }
    },
    Float32BufferAttribute: class {
      constructor(data, size) {
        this.data = data;
        this.size = size;
      }
    },
    DataTexture: class {
      constructor(data, w, h) {
        this.image = { data, width: w, height: h };
      }
      dispose() {
        this.dead = true;
      }
    },
    RawShaderMaterial: class {
      constructor(x) {
        Object.assign(this, x);
      }
      dispose() {
        this.dead = true;
      }
    },
    Vector3: class {
      constructor(...x) {
        this.x = x;
      }
    },
    Mesh: class {
      constructor(g, m) {
        this.geometry = g;
        this.material = m;
        this.scale = { setScalar: x => (this.s = x) };
        this.position = { set: (...x) => (this.p = x) };
      }
    }
  };
  function fig(visible = true) {
    const inner = {
      children: [],
      add(m) {
        this.children.push(m);
        m.parent = this;
      },
      remove(m) {
        this.children = this.children.filter(x => x !== m);
        m.parent = null;
      }
    };
    let head = { position: { x: 0, y: 1.584, z: 0 }, visible };
    inner.add(head);
    return { f: { userData: { inner } }, head, inner };
  }
  const bridge = api.create(mock, rt, actor),
    x = fig(),
    y = fig(false),
    mx = bridge.attach('x', x.f, x.head),
    my = bridge.attach('y', y.f, y.head),
    u = mx.material.uniforms,
    tx = u.authored.value;
  const checks = {
    attached: !x.head.visible && x.inner.children.length === 2,
    shared: mx.geometry === my.geometry && tx === my.material.uniforms.authored.value,
    independent: mx.material !== my.material,
    orientation:
      tx.flipY === false && tx.premultiplyAlpha === false && tx.minFilter === mock.NearestFilter,
    meshIndices: mx.geometry.index.length === actor.mesh.f.length * 3,
    placement:
      Math.abs(mx.s * (mx.geometry.boundingBox.max.y - mx.geometry.boundingBox.min.y) - 0.32) < 1e-9
  };
  function rejects(fn) {
    try {
      fn();
      return false;
    } catch {
      return true;
    }
  }
  checks.duplicate = rejects(() => bridge.attach('other', x.f, x.head));
  checks.invalidSequence = rejects(() => bridge.play('x', 'missing', 0));
  const seq = [...actor.sequences.keys()][0],
    end = actor.sequences.get(seq).keys.at(-1).seconds,
    t = end * 0.4;
  bridge.play('x', seq, 10);
  bridge.update(10 + t);
  const p = rt.sample(actor, seq, 10 + t - 10);
  checks.phase =
    u.photoW.value === p.w && u.blendT.value === p.t && my.material.uniforms.photoW.value === 0;
  checks.bindings = u.photoA.value.image.data.every((v, i) => v === actor.photos.get(p.a)[i]);
  bridge.update(10 + end + 0.01);
  checks.end = u.photoW.value === 0;
  bridge.play('y', seq, 20);
  bridge.update(20 + t);
  bridge.stop('y');
  checks.stop = my.material.uniforms.photoW.value === 0;
  bridge.reconcile({ x: fig().f, y: y.f });
  checks.reconcile = x.head.visible && mx.material.dead && bridge.count === 1;
  bridge.dispose();
  checks.dispose =
    !y.head.visible && my.material.dead && mx.geometry.dead && tx.dead && bridge.count === 0;
  checks.closed = rejects(() => bridge.attach('z', x.f, x.head));
  checks.revision = rejects(() => api.create({ ...mock, REVISION: '129' }, rt, actor));
  return checks;
}
if (typeof module === 'object' && module.exports) {
  module.exports = run;
  if (require.main === module) {
    const actor = process.argv[2]
      ? rt.load(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))
      : fixture;
    const result = run(rt, api, actor);
    console.log(result);
    assert(Object.values(result).every(Boolean));
  }
}

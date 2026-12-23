/* RFace Spike bridge, experimental v0.1. Requires Three.js r128 and RFaceRuntime.
 * Owns view resources only. No world mutation, intents, animation inference or new render loop. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RFaceSpike = api;
})(globalThis, function () {
  'use strict';
  // GLSL ES 1.00 shaders for Three.js r128's RawShaderMaterial, kept as checked
  // in Trial 15B. FS is the runtime.texture() blend with blendT as t and photoW
  // as w.
  const VS = `precision highp float;
attribute vec3 position; attribute vec2 uv;
uniform mat4 modelViewMatrix, projectionMatrix;
varying vec2 faceUV;
void main(){faceUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
  const FS = `precision highp float;
varying vec2 faceUV;
uniform sampler2D authored,photoA,photoB;
uniform vec3 fallback;uniform float blendT,photoW;
vec3 lin(vec3 x){return mix(x/12.92,pow((x+.055)/1.055,vec3(2.4)),step(vec3(.04045),x));}
vec3 enc(vec3 x){x=clamp(x,0.,1.);return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(vec3(.0031308),x));}
void main(){vec4 a=texture2D(photoA,faceUV),b=texture2D(photoB,faceUV);
vec3 c=lin(texture2D(authored,faceUV).rgb);
vec3 x=mix(fallback,lin(a.rgb),a.a),y=mix(fallback,lin(b.rgb),b.a);
vec3 v=enc(mix(c,mix(x,y,blendT),photoW));
gl_FragColor=vec4(floor(v*255.+.5)/255.,1.);}`;
  function create(THREE, runtime, actor) {
    if (String(THREE.REVISION) !== '128') throw Error('RFace Spike: expected Three.js r128');
    if (!actor || !actor.mesh || !actor.photos || !actor.sequences)
      throw Error('RFace Spike: loaded actor required');
    const g = new THREE.BufferGeometry(),
      p = [],
      uv = [],
      idx = [];
    for (const v of actor.mesh.v) {
      p.push(v[0], v[1], v[2]);
      uv.push(v[3], v[4]);
    }
    for (const f of actor.mesh.f) idx.push(...f);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const bounds = g.boundingBox,
      span = bounds.max.y - bounds.min.y;
    if (!(span > 0)) {
      g.dispose();
      throw Error('RFace Spike: invalid height');
    }
    function texture(data) {
      const tx = new THREE.DataTexture(
        new Uint8Array(data),
        actor.size,
        actor.size,
        THREE.RGBAFormat,
        THREE.UnsignedByteType
      );
      tx.flipY = false;
      tx.premultiplyAlpha = false;
      tx.unpackAlignment = 1;
      tx.minFilter = tx.magFilter = THREE.NearestFilter;
      tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
      tx.generateMipmaps = false;
      tx.encoding = THREE.LinearEncoding;
      tx.needsUpdate = true;
      return tx;
    }
    const authored = texture(actor.authored),
      photos = new Map([...actor.photos].map(([k, v]) => [k, texture(v)]));
    const lin = x => {
      x /= 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    const instances = new Map();
    let disposed = false;
    function attach(id, figure, originalHead, { height = 0.32, centerY = null } = {}) {
      if (
        disposed ||
        instances.has(id) ||
        [...instances.values()].some(i => i.originalHead === originalHead || i.figure === figure) ||
        !figure?.userData?.inner ||
        !originalHead ||
        originalHead.parent !== figure.userData.inner ||
        !Number.isFinite(height) ||
        height <= 0
      )
        throw Error('RFace Spike: invalid attachment');
      const inner = figure.userData.inner,
        cy = centerY === null ? originalHead.position.y : centerY;
      if (!Number.isFinite(cy)) throw Error('RFace Spike: invalid center');
      const material = new THREE.RawShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        side: THREE.DoubleSide,
        depthTest: true,
        depthWrite: true,
        transparent: false,
        toneMapped: false,
        uniforms: {
          authored: { value: authored },
          photoA: { value: photos.get('neutral') },
          photoB: { value: photos.get('neutral') },
          fallback: { value: new THREE.Vector3(...actor.palette.photo.map(lin)) },
          blendT: { value: 0 },
          photoW: { value: 0 }
        }
      });
      const mesh = new THREE.Mesh(g, material),
        scale = height / span;
      mesh.scale.setScalar(scale);
      mesh.position.set(
        originalHead.position.x,
        cy - ((bounds.min.y + bounds.max.y) * scale) / 2,
        originalHead.position.z
      );
      mesh.name = 'RFace experimental head';
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      const oldVisible = originalHead.visible;
      inner.add(mesh);
      originalHead.visible = false;
      instances.set(id, {
        figure,
        originalHead,
        oldVisible,
        mesh,
        material,
        sequence: null,
        start: 0
      });
      return mesh;
    }
    function reset(i) {
      const u = i.material.uniforms;
      u.photoA.value = u.photoB.value = photos.get('neutral');
      u.blendT.value = u.photoW.value = 0;
      i.sequence = null;
    }
    function play(id, sequence, now) {
      const i = instances.get(id);
      if (!i || !actor.sequences.has(sequence) || !Number.isFinite(now))
        throw Error('RFace Spike: invalid play request');
      i.sequence = sequence;
      i.start = now;
    }
    function stop(id) {
      const i = instances.get(id);
      if (i) reset(i);
    }
    function update(now) {
      if (!Number.isFinite(now)) throw Error('RFace Spike: invalid clock');
      for (const i of instances.values()) {
        if (!i.sequence) continue;
        const q = actor.sequences.get(i.sequence),
          end = q.keys.at(-1).seconds,
          time = Math.max(0, now - i.start);
        if (time >= end) {
          reset(i);
          continue;
        }
        const p = runtime.sample(actor, i.sequence, time);
        const u = i.material.uniforms;
        u.photoA.value = photos.get(p.a);
        u.photoB.value = photos.get(p.b);
        u.blendT.value = p.t;
        u.photoW.value = p.w;
      }
    }
    function detach(id) {
      const i = instances.get(id);
      if (!i) return;
      i.mesh.parent?.remove(i.mesh);
      i.originalHead.visible = i.oldVisible;
      i.material.dispose();
      instances.delete(id);
    }
    function reconcile(figures) {
      for (const [id, i] of instances) if (figures[id] !== i.figure) detach(id);
    }
    function dispose() {
      if (disposed) return;
      for (const id of instances.keys()) detach(id);
      g.dispose();
      authored.dispose();
      for (const tx of photos.values()) tx.dispose();
      disposed = true;
    }
    return {
      attach,
      play,
      stop,
      update,
      detach,
      reconcile,
      dispose,
      get count() {
        return instances.size;
      }
    };
  }
  return { create, VS, FS };
});

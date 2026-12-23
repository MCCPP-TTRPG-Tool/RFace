/* RFace WebGL2 reference consumer. No authoring or engine dependencies. */
(function (root) {
  'use strict';
  // The shaders are kept on few lines as they were verified in Trial 14. VS draws
  // either the actor mesh (rotated by yaw) or, with 'atlas' set, a full-screen
  // triangle for atlas readback. FS does the same blend as runtime.texture():
  // photo = mix(photoA over fallback, photoB over fallback, t), then
  // sRGB(mix(authored, photo, w)), rounded to 8 bits.
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;layout(location=1) in vec2 uv;
uniform bool atlas;uniform float yaw,scale,aspect;uniform vec2 offset;
out vec2 texUV;
void main(){if(atlas){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));texUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}else{float c=cos(yaw),s=sin(yaw);vec3 p=vec3(pos.x*c+pos.z*s,pos.y,pos.z*c-pos.x*s);texUV=uv;gl_Position=vec4(p.x*scale/aspect+offset.x,p.y*scale+offset.y,-p.z*.25,1.);}}`;
  const FS = `#version 300 es
precision highp float;precision highp int;
in vec2 texUV;out vec4 color;
uniform sampler2D authored,photoA,photoB;uniform vec3 fallback;uniform float t,w;
vec3 linearRGB(vec3 x){return mix(x/12.92,pow((x+.055)/1.055,vec3(2.4)),step(vec3(.04045),x));}
vec3 srgb(vec3 x){x=clamp(x,0.,1.);return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(vec3(.0031308),x));}
void main(){ivec2 sz=textureSize(authored,0);ivec2 p=clamp(ivec2(floor(texUV*vec2(sz))),ivec2(0),sz-1);vec4 a=texelFetch(photoA,p,0),b=texelFetch(photoB,p,0);vec3 c=linearRGB(texelFetch(authored,p,0).rgb);vec3 x=mix(fallback,linearRGB(a.rgb),a.a),y=mix(fallback,linearRGB(b.rgb),b.a);vec3 outRGB=srgb(mix(c,mix(x,y,t),w));color=vec4(floor(outRGB*255.+.5)/255.,1.);}`;
  function create(gl, actor) {
    if (!gl || typeof gl.texStorage2D !== 'function') throw Error('WebGL2 required');
    let program = gl.createProgram();
    for (let [type, src] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS]
    ]) {
      let sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let u = Object.fromEntries(
      [
        'atlas',
        'yaw',
        'scale',
        'aspect',
        'offset',
        'authored',
        'photoA',
        'photoB',
        'fallback',
        't',
        'w'
      ].map(k => [k, gl.getUniformLocation(program, k)])
    );
    const S = actor.size;
    function tex(data) {
      let tx = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      return tx;
    }
    let C = tex(actor.authored),
      photos = new Map([...actor.photos].map(([k, v]) => [k, tex(v)]));
    let vao = gl.createVertexArray(),
      vb = gl.createBuffer(),
      ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(actor.mesh.v.flat()), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    let idx = new Uint32Array(actor.mesh.f.flat());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    let atlasVAO = gl.createVertexArray(),
      out = tex(null),
      fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('incomplete atlas FBO');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let linear = x => {
      x /= 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    function state(p) {
      if (
        !photos.has(p.a) ||
        !photos.has(p.b) ||
        ![p.t, p.w].every(x => Number.isFinite(x) && x >= 0 && x <= 1)
      )
        throw Error('invalid sample');
      gl.useProgram(program);
      gl.disable(gl.BLEND);
      gl.disable(gl.DITHER);
      gl.disable(gl.CULL_FACE);
      for (let [i, k, tx] of [
        [0, 'authored', C],
        [1, 'photoA', photos.get(p.a)],
        [2, 'photoB', photos.get(p.b)]
      ]) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.uniform1i(u[k], i);
      }
      gl.uniform3fv(u.fallback, actor.palette.photo.map(linear));
      gl.uniform1f(u.t, p.t);
      gl.uniform1f(u.w, p.w);
    }
    function atlas(p) {
      state(p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, S, S);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(atlasVAO);
      gl.uniform1i(u.atlas, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      let buf = new Uint8Array(S * S * 4);
      gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return buf;
    }
    function draw(
      p,
      {
        x = 0,
        y = 0,
        width = gl.drawingBufferWidth,
        height = gl.drawingBufferHeight,
        yaw = 15,
        scale = 0.68
      } = {}
    ) {
      state(p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(x, y, width, height);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.bindVertexArray(vao);
      gl.uniform1i(u.atlas, 0);
      gl.uniform1f(u.yaw, (yaw * Math.PI) / 180);
      gl.uniform1f(u.scale, scale);
      gl.uniform1f(u.aspect, width / height);
      gl.uniform2f(u.offset, 0, 0.13);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    }
    function clear() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(38 / 255, 42 / 255, 47 / 255, 1);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    function dispose() {
      for (let tx of [C, out, ...photos.values()]) gl.deleteTexture(tx);
      gl.deleteFramebuffer(fb);
      gl.deleteVertexArray(vao);
      gl.deleteVertexArray(atlasVAO);
      gl.deleteBuffer(vb);
      gl.deleteBuffer(ib);
      gl.deleteProgram(program);
    }
    return {
      atlas,
      draw,
      clear,
      dispose,
      bytes: {
        sourceTextures: (1 + photos.size) * S * S * 4,
        diagnosticTarget: S * S * 4,
        vertex: actor.mesh.v.length * 20,
        index: idx.length * 4
      }
    };
  }
  root.RFaceGPU = { create, VS, FS };
})(globalThis);

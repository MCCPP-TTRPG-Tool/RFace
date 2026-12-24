/* =====================================================================
   View: draws the figure and its clothes. Needs a WebGL2 context, Figure and Wardrobe.
   ===================================================================== */
const View = (gl, headMeshData) => {
const {clamp, mix, METRE} = Cloth, F = Figure, NB = F.NB;
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const lookAt = (e, t, up) => { const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross(up, z)), y = cross(z, x); return {m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]), x, y, z}; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function program(vs, fs) {
  const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp int;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return {p, u};
}
const VERT = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aBone; layout(location=3) in vec4 aWeight; layout(location=4) in vec4 aMore;
uniform mat4 uVP; uniform vec4 uBones[${NB * 3}]; uniform bool uPosed; uniform vec3 uAt; uniform float uPush; out vec3 vPos,vNor; out vec4 vMore;
void main(){ vec3 p=aPos,n=aNor; if(uPosed){ vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.); for(int i=0;i<4;i++){ int b=int(aBone[i]+.5)*3; r0+=uBones[b]*aWeight[i]; r1+=uBones[b+1]*aWeight[i]; r2+=uBones[b+2]*aWeight[i]; } p=vec3(dot(r0,vec4(aPos,1.)),dot(r1,vec4(aPos,1.)),dot(r2,vec4(aPos,1.))); n=vec3(dot(r0.xyz,aNor),dot(r1.xyz,aNor),dot(r2.xyz,aNor)); }
  n=normalize(n+1e-6); p+=n*uPush*aMore.w+uAt; vPos=p; vNor=n; vMore=aMore; gl_Position=uVP*vec4(p,1.); }`;
const LIGHT = `
uniform sampler2D uShadow; uniform mat4 uLight; uniform vec3 uKey,uEye; uniform float uDepth;
float open(vec3 p){ vec4 q=uLight*vec4(p,1.); vec3 c=q.xyz*.5+.5; float s=0.; vec2 px=1.5/vec2(textureSize(uShadow,0)); float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.283;
  for(int i=0;i<9;i++){ float r=sqrt((float(i)+.5)/9.)*2.2,t=a+float(i)*2.4; s+=step(c.z-.0016,texture(uShadow,c.xy+px*r*vec2(cos(t),sin(t))).r); } return any(greaterThan(abs(q.xy),vec2(.99)))?1.:s/9.; }
vec3 lin(vec3 c){return pow(c,vec3(2.2));} vec3 show(vec3 c){ c*=.82; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(c,vec3(1./2.2)); }`;
const skinP = program(VERT, `in vec3 vPos,vNor; in vec4 vMore; uniform vec3 uSkin; out vec4 o;` + LIGHT + `
void main(){ vec3 n=normalize(vNor),v=normalize(uEye-vPos),c=lin(uSkin); float sh=open(vPos+n*.04),nl=dot(n,uKey); vec3 wrap=vec3(.28,.14,.1); vec3 dif=max(vec3(0.),(vec3(nl)+wrap)/(1.+wrap))*mix(vec3(.1,.06,.05),vec3(1.),sh);
  vec3 sky=mix(vec3(.4,.33,.3),vec3(.74,.72,.74),n.y*.5+.5); c=c*(vec3(1.75,1.66,1.61)*dif+sky*.62)+.12*pow(max(dot(n,normalize(uKey+v)),0.),28.)*sh+pow(1.-max(dot(n,v),0.),3.)*.08; o=vec4(show(c),1.); }`);
/* Cloth: colour and pattern on the flat piece, a weave that fades with distance, and the way each fabric answers light. */
const clothP = program(VERT, `in vec3 vPos,vNor; in vec4 vMore; uniform vec3 uColor,uColor2; uniform float uPattern,uScale,uWeave,uThread,uRough,uSheen,uPile,uAlpha,uBand,uWet,uDirt,uWear; out vec4 o;` + LIGHT + `
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float bar(float x,float w){ float d=fwidth(x)*.8+1e-4,f=abs(fract(x)-.5); return smoothstep(w*.5+d,w*.5-d,f); }
void main(){ vec3 n=normalize(vNor); if(!gl_FrontFacing) n=-n; vec3 v=normalize(uEye-vPos); vec2 uv=vMore.xy; float cm=.0813; vec2 g=uv/cm; // g: centimetres on the cloth
  float size=mix(1.2,9.,uScale); vec3 c=lin(uColor),c2=lin(uColor2);
  if(uPattern>.5&&uPattern<1.5) c=mix(c,c2,bar(g.x/size,.5)); else if(uPattern>1.5&&uPattern<2.5){ float a=bar(g.x/size,.5),b=bar(g.y/size,.5); c=mix(c,c2,(a+b)*.5); } else if(uPattern>2.5){ vec2 q=g/size; q.x+=.5*mod(floor(q.y),2.); float d=length(fract(q)-.5),w=fwidth(d); c=mix(c,c2,smoothstep(.24+w,.24-w,d)); }
  vec2 t=g/uThread; float fade=clamp(1.-max(fwidth(t.x),fwidth(t.y))*1.1,0.,1.),grain=0.; vec2 tilt=vec2(0.); // one weave repeat
  if(uWeave<.5){ grain=sin(t.x*6.283)*sin(t.y*6.283); tilt=vec2(cos(t.x*6.283)*sin(t.y*6.283),sin(t.x*6.283)*cos(t.y*6.283)); }
  else if(uWeave<1.5){ float w=(t.x+t.y)*6.283; grain=sin(w); tilt=vec2(cos(w)); }
  else if(uWeave<2.5){ float y=t.y+abs(fract(t.x)-.5); grain=sin(y*6.283)*.8-.6*smoothstep(.12,0.,abs(fract(t.x)-.0)); tilt=vec2(0.,cos(y*6.283)); }
  else if(uWeave<3.5){ float a=noise(t),b=noise(t*2.3+7.); grain=(a*.65+b*.35-.5)*1.6; tilt=vec2(a-.5,b-.5); }
  vec3 dx=dFdx(vPos),dy=dFdy(vPos); vec2 ux=dFdx(uv),uy=dFdy(uv); float det=ux.x*uy.y-ux.y*uy.x; vec3 T=abs(det)>1e-12?normalize((dx*uy.y-dy*ux.y)/det+1e-6):vec3(1,0,0),B=normalize(cross(n,T)+1e-6);
  float slub=(noise(g*vec2(9.,.6))+noise(g*vec2(.6,9.))-1.); c*=1.+.16*grain*fade+.10*slub*step(uWeave,.5)*fade; n=normalize(n+(T*tilt.x+B*tilt.y)*.10*fade*(1.-uPile));
  float edge=vMore.z,stitch=smoothstep(.12,.04,abs(edge-.55)); c*=1.-.28*stitch*(1.-uPile); c=mix(c,c*.35,uBand*step(1.5,edge)); // a line of stitching inside every hem, and a belt
  float wetHere=uWet*smoothstep(-.25,.25,uWet*1.5-.5+noise(g*.13)-.5); c*=1.-.55*wetHere; float rough=mix(uRough,uRough*.45,wetHere);
  float low=smoothstep(-6.,-12.5,vPos.y)*.8+.45*noise(g*.09+3.),dirt=clamp(uDirt*(low+.35*noise(g*.6))*1.5-.12,0.,.9); c=mix(c,vec3(.13,.085,.05),dirt*(.55+.45*noise(g*1.7)));
  float worn=uWear*clamp(smoothstep(.75,1.,edge)*.9+.75*noise(g*.11+11.)-.2+.5*grain*fade,0.,1.); c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*1.25+.10,worn*.62);
  float sh=open(vPos+n*.05),nl=dot(n,uKey),wrap=mix(.12,.35,uPile)+(1.-uAlpha)*.5; float dif=max(0.,(nl+wrap)/(1.+wrap))*mix(.08,1.,sh); vec3 sky=mix(vec3(.36,.31,.29),vec3(.72,.72,.76),n.y*.5+.5);
  vec3 h=normalize(uKey+v); float a=max(rough*rough,.02),nh=max(dot(n,h),0.),D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)),fr=.04+.96*pow(1.-max(dot(h,v),0.),5.); float spec=min(D*fr*.25*max(nl,0.)*4.,mix(.35,2.5,uSheen))*sh;
  float th=dot(T,h),aniso=pow(max(0.,1.-th*th),uSheen>.6?60.:12.); float rim=pow(1.-max(dot(n,v),0.),2.6);
  vec3 col=c*(vec3(1.72,1.66,1.62)*dif*(1.-.45*uPile*(1.-rim))+sky*.6)+vec3(1.7)*spec*(uPile>.5?.15:1.)+(c*.7+.12)*uSheen*(.4*aniso*max(nl,0.)*sh+.12*max(0.,reflect(-v,n).y))+(c*1.3+.05)*uPile*rim*1.1;
  if(!gl_FrontFacing) col*=.72; float al=mix(uAlpha,1.,clamp(rim*1.2+step(.2,edge)*.25,0.,1.)*step(uAlpha,.99)); al=mix(al,min(1.,al*.72),wetHere*step(uAlpha,.99)); o=vec4(show(col),al); }`);
const depthP = program(VERT, 'out vec4 o; void main(){o=vec4(1.);}');
const floorP = program(`uniform mat4 uVP; out vec3 vPos; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vPos=vec3(q.x*60.,-12.86,q.y*60.); gl_Position=uVP*vec4(vPos,1.); }`, `in vec3 vPos; uniform vec3 uBack; out vec4 o;` + LIGHT + `void main(){ float r=length(vPos.xz),s=open(vPos+vec3(0,.05,0)); float near=smoothstep(26.,5.,r); o=vec4(uBack*mix(1.,mix(.72,1.035,s),near),1.); }`);

const buffer = (data, use = gl.STATIC_DRAW, kind = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b; };
const attr = (i, n, b, type = gl.FLOAT) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, false, 0, 0); };
function mesh(d) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const buf = {pos: buffer(d.pos, d.use), nor: buffer(d.nor, d.use)}; attr(0, 3, buf.pos); attr(1, 3, buf.nor); if (d.bone) { attr(2, 4, buf.bone = buffer(d.bone), gl.UNSIGNED_BYTE); attr(3, 4, buf.weight = buffer(d.weight)); } else { gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3); } attr(4, 4, buf.more = buffer(d.more, d.use)); const ib = buffer(d.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return {vao, buf, n: d.idx.length, drop() { for (const b of [...Object.values(buf), ib]) gl.deleteBuffer(b); gl.deleteVertexArray(vao); }}; }

/* The body, with Head 003R in place of a plain ball. */
const raw = F.skin(), body = {...raw, more: new Float32Array(raw.pos.length / 3 * 4)}, cover = new Float32Array(raw.pos.length / 3), bodyMesh = mesh({...body, use: gl.DYNAMIC_DRAW});
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)), hq = new Int16Array(bytes(headMeshData.positions).buffer), hi = new Uint16Array(bytes(headMeshData.indices).buffer), hp = Float32Array.from(hq, q => q / 16000), keep = []; for (let t = 0; t < hi.length; t += 3) if (Math.max(...[0, 1, 2].map(k => hp[hi[t + k] * 3 + 1])) > -1.22) keep.push(hi[t], hi[t + 1], hi[t + 2]);
const hn = new Float32Array(hp.length); { const at = {}; for (let t = 0; t < hi.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => hi[t + k] * 3), u = [0, 1, 2].map(k => hp[b + k] - hp[a + k]), v = [0, 1, 2].map(k => hp[c + k] - hp[a + k]), n = cross(u, v); for (const q of [a, b, c]) for (let k = 0; k < 3; k++) hn[q + k] += n[k]; } for (let i = 0; i < hp.length; i += 3) { const key = hq[i] + ',' + hq[i + 1] + ',' + hq[i + 2], s = at[key] ||= [0, 0, 0]; for (let k = 0; k < 3; k++) s[k] += hn[i + k]; } for (let i = 0; i < hp.length; i += 3) { const s = norm(at[hq[i] + ',' + hq[i + 1] + ',' + hq[i + 2]]); hn.set(s, i); } }
const nh = hp.length / 3, headMesh = mesh({pos: hp, nor: hn, bone: Uint8Array.from({length: nh * 4}, (_, i) => i % 4 === 0 ? 2 : i % 4 === 1 ? 1 : 0), weight: Float32Array.from({length: nh * 4}, (_, i) => { const w = Cloth.smooth(-1.25, -.72, hp[(i >> 2) * 3 + 1]); return i % 4 === 0 ? w : i % 4 === 1 ? 1 - w : 0; }), more: new Float32Array(nh * 4), idx: new Uint32Array(keep)});

/* Cloth is drawn four times finer than it is moved: a point in the middle of every thread, lifted onto the curve its two ends describe. */
function fine(c) {
  const mid = new Map(), pairs = [], idx = [], n = c.n, at = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let i = mid.get(k); if (i === undefined) { i = n + pairs.length / 2; mid.set(k, i); pairs.push(a, b); } return i; };
  for (let t = 0; t < c.tris.length; t += 3) { const [a, b, d] = [c.tris[t], c.tris[t + 1], c.tris[t + 2]], x = at(a, b), y = at(b, d), z = at(d, a); idx.push(a, x, z, x, b, y, z, y, d, x, y, z); }
  const N = n + pairs.length / 2, more = new Float32Array(N * 4), edge = new Float32Array(n), T = c.tags; for (const list of [T.hem, T.neck, ...(T.cuffs || []), ...(T.legs || []), T.band]) for (const i of list || []) edge[i] = 1; if (c.belted) for (const i of T.waist) edge[i] = 2;
  for (let i = 0; i < n; i++) { more[i * 4] = c.uv[i * 2]; more[i * 4 + 1] = c.uv[i * 2 + 1]; more[i * 4 + 2] = edge[i]; more[i * 4 + 3] = 1; }
  for (let i = n; i < N; i++) { const a = pairs[(i - n) * 2], b = pairs[(i - n) * 2 + 1], jump = Math.abs(more[a * 4] - more[b * 4]) > 1.2; for (let k = 0; k < 4; k++) more[i * 4 + k] = jump && k < 2 ? more[a * 4 + k] : (more[a * 4 + k] + more[b * 4 + k]) / 2; }
  return {n, N, pairs: new Uint32Array(pairs), idx: new Uint32Array(idx), more, pos: new Float32Array(N * 3), nor: new Float32Array(N * 3)};
}
function curve(f, pos, nor) { const {n, N, pairs: q, pos: P, nor: M} = f; P.set(pos); M.set(nor); for (let i = n, e = 0; i < N; i++, e += 2) { const a = q[e] * 3, b = q[e + 1] * 3, o = i * 3, x = pos[b] - pos[a], y = pos[b + 1] - pos[a + 1], z = pos[b + 2] - pos[a + 2], da = (x * nor[a] + y * nor[a + 1] + z * nor[a + 2]) * .14, db = (x * nor[b] + y * nor[b + 1] + z * nor[b + 2]) * .14; for (let k = 0; k < 3; k++) { P[o + k] = (pos[a + k] + pos[b + k]) / 2 - nor[a + k] * da + nor[b + k] * db; M[o + k] = nor[a + k] + nor[b + k]; } } }
let shown = null, coverAt = -9;
function wear(W) { if (shown) for (const g of shown.items) { g.mesh.drop(); if (g.far) g.far.drop(); } shown = {W, items: W.garments.map(c => { const f = fine(c); curve(f, c.pos, c.nor); return {c, f, mesh: mesh({...f, use: gl.DYNAMIC_DRAW})}; })}; coverAt = -9; }
/* Skin, and any garment, under another garment draws in slightly, so nothing shows through between two points of the cloth above it. */
const cells = new Map(); function covered(pos, nor, n, tops, write) { const h = .3; cells.clear(); for (const c of tops) for (let i = 0; i < c.n; i++) { const k = Math.floor(c.pos[i * 3] / h) * 4096 * 4096 + Math.floor(c.pos[i * 3 + 1] / h) * 4096 + Math.floor(c.pos[i * 3 + 2] / h); const l = cells.get(k); l ? l.push(c.pos, i * 3) : cells.set(k, [c.pos, i * 3]); }
  for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a = nor[i * 3], b = nor[i * 3 + 1], d = nor[i * 3 + 2], X = Math.floor(x / h), Y = Math.floor(y / h), Z = Math.floor(z / h); let sides = 0; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const l = cells.get((X + p) * 4096 * 4096 + (Y + q) * 4096 + Z + r); if (l) for (let e = 0; e < l.length; e += 2) { const P = l[e], j = l[e + 1], u = P[j] - x, v = P[j + 1] - y, w = P[j + 2] - z, up = u * a + v * b + w * d; if (up > -.06 && u * u + v * v + w * w - up * up < .05 && up < .5) sides |= v - up * b > 0 ? 1 : 2; } } write(i, sides === 3 ? 1 : 0); } }
function hide(W) { if (Math.abs(W.clock - coverAt) < .4) return; coverAt = W.clock; const P = new Float32Array(raw.pos.length), Q = new Float32Array(raw.pos.length), M = W.M; for (let i = 0; i < P.length / 3; i++) for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const w = raw.weight[i * 4 + k]; if (!w) continue; const m = M[raw.bone[i * 4 + k]], a = i * 3; P[a + r] += w * (m[r * 4] * raw.pos[a] + m[r * 4 + 1] * raw.pos[a + 1] + m[r * 4 + 2] * raw.pos[a + 2] + m[r * 4 + 3]); Q[a + r] += w * (m[r * 4] * raw.nor[a] + m[r * 4 + 1] * raw.nor[a + 1] + m[r * 4 + 2] * raw.nor[a + 2]); }
  covered(P, Q, P.length / 3, W.garments, (i, v) => { body.more[i * 4 + 3] = v; }); gl.bindBuffer(gl.ARRAY_BUFFER, bodyMesh.buf.more); gl.bufferSubData(gl.ARRAY_BUFFER, 0, body.more);
  shown.items.forEach((g, k) => { const tops = W.garments.slice(k + 1); if (!tops.length) return; const {c, f} = g; covered(c.pos, c.nor, c.n, tops, (i, v) => { f.more[i * 4 + 3] = v; }); for (let i = f.n; i < f.N; i++) f.more[i * 4 + 3] = (f.more[f.pairs[(i - f.n) * 2] * 4 + 3] + f.more[f.pairs[(i - f.n) * 2 + 1] * 4 + 3]) / 2; gl.bindBuffer(gl.ARRAY_BUFFER, g.mesh.buf.more); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.more); g.under = true; }); }
function moved() { for (const g of shown.items) { curve(g.f, g.c.pos, g.c.nor); gl.bindBuffer(gl.ARRAY_BUFFER, g.mesh.buf.pos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.f.pos); gl.bindBuffer(gl.ARRAY_BUFFER, g.mesh.buf.nor); gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.f.nor); } }
/* The far version: settled folds tied to the bones, as moved, without the extra points. */
function far(W) { const B = Wardrobe.bake(W); shown.items.forEach((g, k) => { if (g.far) g.far.drop(); g.back = B[k].back; g.far = mesh({...B[k], more: g.f.more.slice(0, g.c.n * 4), idx: g.c.tris}); }); return shown; }

const SIZE = 2048, tShadow = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tShadow); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tShadow, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
const TANF = Math.tan(14 * Math.PI / 180), cam = {yaw: .5, pitch: .05, zoom: 1, y: -6.7, dist: 30, eye: [0, 0, 30], view: null, wide: 0};
const none = new Float32Array(NB * 12); for (let b = 0; b < NB; b++) none[b * 12] = none[b * 12 + 5] = none[b * 12 + 10] = 1;
const flat = (M, back) => { const o = new Float32Array(NB * 12); M.forEach((m, b) => o.set(back ? F.mul(m, back[b]) : m, b * 12)); return o; };
/* people: [{at, M, live}] — live ones use the moving cloth, the others the baked folds. */
function draw(canvas, S, W, people, paint) {
  const w = canvas.width, h = canvas.height, aspect = w / h, cp = Math.cos(cam.pitch), half = 8.3; cam.dist = Math.max(half, 5 / aspect) / TANF * cam.zoom; const target = [0, cam.zoom < 1 ? mix(cam.look ?? -3.2, cam.y, clamp((cam.zoom - .25) / .75)) : cam.y, 0];
  cam.eye = [target[0] + Math.sin(cam.yaw) * cp * cam.dist, Math.max(-12.4, target[1] + Math.sin(cam.pitch) * cam.dist), target[2] + Math.cos(cam.yaw) * cp * cam.dist]; cam.view = lookAt(cam.eye, target, [0, 1, 0]);
  const spread = people.length > 1 ? 30 : 9, near = Math.max(.5, cam.dist - spread), end = cam.dist + spread + 45, VP = mul(new Float32Array([1 / (TANF * aspect), 0, 0, 0, 0, 1 / TANF, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, 2 * end * near / (near - end), 0]), cam.view.m);
  const key = norm([Math.sin(cam.yaw * .55 + .6) * .72, .78, Math.cos(cam.yaw * .55 + .6) * .72]), size = people.length > 1 ? 24 : 8.2, depth = people.length > 1 ? 90 : 34, mid = [0, -6, 0], lv = lookAt(mid.map((m, k) => m + key[k] * depth / 2), mid, [0, 1, 0]), LP = mul(new Float32Array([1 / size, 0, 0, 0, 0, 1 / size, 0, 0, 0, 0, -2 / depth, 0, 0, 0, -1, 1]), lv.m);
  const figures = (P, vp, cast) => { for (const q of people) { const bones = flat(q.M); gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform3fv(P.u.uAt, q.at); gl.uniform1i(P.u.uPosed, 1); gl.uniform4fv(P.u['uBones[0]'], bones); if (P !== clothP) { gl.uniform1f(P.u.uPush, q.live ? -.07 : -.1); gl.bindVertexArray(bodyMesh.vao); gl.drawElements(gl.TRIANGLES, bodyMesh.n, gl.UNSIGNED_INT, 0); gl.uniform1f(P.u.uPush, 0); gl.bindVertexArray(headMesh.vao); gl.drawElements(gl.TRIANGLES, headMesh.n, gl.UNSIGNED_INT, 0); if (P === skinP) continue; }
    if (shown) for (const g of shown.items) { if (P === clothP) paint(P, g.c, gl); const m = q.live ? g.mesh : g.far; if (!m) continue; gl.uniform1i(P.u.uPosed, q.live ? 0 : 1); if (!q.live) gl.uniform4fv(P.u['uBones[0]'], flat(q.M, g.back)); gl.uniform1f(P.u.uPush, g.under && !cast ? -.035 : 0); gl.bindVertexArray(m.vao); if (q.live) { gl.vertexAttrib4f(2, 0, 0, 0, 0); gl.vertexAttrib4f(3, 1, 0, 0, 0); } gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); } } };
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SIZE, SIZE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depthP.p); figures(depthP, LP, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); const back = rgb(S.back); gl.clearColor(...back, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tShadow);
  for (const P of [floorP, skinP, clothP]) { gl.useProgram(P.p); gl.uniform1i(P.u.uShadow, 0); gl.uniformMatrix4fv(P.u.uLight, false, LP); gl.uniform3fv(P.u.uKey, key); gl.uniform3fv(P.u.uEye, cam.eye); if (P === floorP) { if (cam.eye[1] < -12.86) continue; gl.uniformMatrix4fv(P.u.uVP, false, VP); gl.uniform3fv(P.u.uBack, back); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); continue; } if (P === skinP) gl.uniform3fv(P.u.uSkin, rgb(S.skin)); if (P === clothP) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); figures(P, VP, false); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
  return {VP, LP, key, size, depth, tShadow};
}
return {cam, TANF, draw, wear, moved, hide, far, rgb, program, mul, lookAt, norm, get shown() { return shown; }};
};

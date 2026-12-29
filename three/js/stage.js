/* The shards: 2600 triangles that build the fox and every object, and the dust around them. Figures sit in the .slot boxes of the page. */
(function () {
  'use strict';
  const root = document.documentElement;
  /* no shards on this device: the still page; a visitor who asked for them (?motion) is told why */
  const fail = why => { root.classList.remove('gl'); if (!/[?&]motion/.test(location.search)) return; const p = document.createElement('p'); p.className = 'why'; p.textContent = 'No 3D on this device: ' + String(why).slice(0, 160); document.body.append(p); };
  if (!root.classList.contains('gl')) return window.WebGL2RenderingContext ? 0 : fail('WebGL 2 is missing');
  const cv = document.getElementById('stage'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }), D = window.SHAPES;
  if (!gl || !D) return fail(D ? 'WebGL 2 is off' : 'the shapes did not load');
  let lost = false; cv.addEventListener('webglcontextlost', () => { lost = true; fail('the graphics were stopped'); });
  const $$ = s => [...document.querySelectorAll(s)], N = D.n, bytes = s => { const a = atob(s), n = a.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = a.charCodeAt(i); return u; }, mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); };

  /* shaders */
  const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec4 uPlace; uniform vec2 uMouse; uniform float uTime, uPush, uBurst; uniform vec2 uBand;
vec3 spin(vec3 v, vec3 k, float a){ float c=cos(a), s=sin(a); return v*c + cross(k,v)*s + k*dot(k,v)*(1.-c); }
vec3 hash3(float n){ return fract(sin(vec3(n,n+17.3,n+41.7)*vec3(12.9898,78.233,37.719))*43758.5453); }
vec4 project(vec3 p){ float w=max(.25,(6.-p.z)/6.); return vec4(p.xy*uPlace.zw + uPlace.xy*w, -p.z*.16*w, w); }
`;
  const VS = COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aC; layout(location=2) in float aO; layout(location=3) in float aK;
layout(location=4) in vec3 bP; layout(location=5) in vec3 bC; layout(location=6) in float bO; layout(location=7) in float bK;
uniform mat3 uRA, uRB; uniform float uT, uAmp; uniform vec4 uBox; uniform float uCloud; uniform vec3 uMove;
out vec3 vP; out float vO; flat out float vKa, vKb, vE;
void main(){
  float id=float(gl_VertexID/3); vec3 h=hash3(id), ax=normalize(h-.5+1e-3);
  float wait=h.x*.28 + (bC.y*.25+.28)*.42, e=clamp((uT*1.62-wait)/.92,0.,1.); e=e*e*e*(e*(e*6.-15.)+10.);
  float air=sin(3.14159*e);
  vec3 ca=uRA*(aC*${D.k.toFixed(1)}), cb=uRB*(bC*${D.k.toFixed(1)});
  vec3 o=mix(uRA*((aP-aC)*${D.k.toFixed(1)}), uRB*((bP-bC)*${D.k.toFixed(1)}), e);
  vec3 c=mix(ca,cb,e); vec3 out_=normalize(vec3(c.xy,c.z+.3)+(h.yzx-.5)*1.6);
  c += out_*air*uAmp*(.25+h.y*.95); c = spin(c, vec3(0,1,0), air*uAmp*(h.z-.2)*1.1);
  o = spin(o, ax, e*6.28318*(h.z>.5?1.:-1.)) * (1.+air*.25);
  /* the cursor lifts the shards that are near it */
  vec4 q=project(c); vec2 d=(q.xy/q.w-uMouse)*uRes/min(uRes.x,uRes.y); float f=exp(-dot(d,d)*34.)*uPush*(.35+h.x*.65);
  c += (vec3(normalize(d+1e-4),0.)*.20+vec3(0,0,.42))*f; o = spin(o, ax, f*2.1);
  /* shards in the air shrink away before they reach the text */
  q=project(c); vec2 sc=q.xy/q.w, ed=smoothstep(uBox.xy-.03,uBox.xy+.18,sc)*(1.-smoothstep(uBox.zw-.12,uBox.zw+.10,sc)); o*=mix(1.,ed.x*ed.y,max(smoothstep(0.,.25,air),uCloud*(1.-e)));
  vec3 p=c+o+uMove; vP=p; vO=mix(mix(aO,bO,e),1.,max(air,f)*.7); vKa=aK; vKb=bK; vE=e; gl_Position=project(p);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vP; in float vO; flat in float vKa, vKb, vE; uniform vec2 uLight; uniform vec2 uBand; uniform float uCut; out vec4 o;
/* 0 black 1 gold 2 white 3 dark bronze; on the gold band the gold shards turn white */
vec3 base(float k, bool gold){
  if(k<.5) return vec3(.020,.019,.021);
  if(k<1.5) return gold ? vec3(.90,.87,.80) : vec3(.80,.47,.065);
  if(k<2.5) return vec3(.88,.87,.84);
  return vec3(.060,.046,.030);
}
float box(vec3 r, vec3 d, float a, float b){ return smoothstep(a,b,dot(r,normalize(d))); }
vec3 room(vec3 r){
  vec3 c=mix(vec3(.010,.010,.014),vec3(.085,.082,.08),smoothstep(-.6,1.,r.y));
  c+=vec3(1.9,1.9,2.)*box(r,vec3(-.75+uLight.x*.6,.85+uLight.y*.4,.45),.80,.99);
  c+=vec3(2.6)*box(r,vec3(.80,.75,-.35),.80,.97);
  c+=vec3(.72,.42,.085)*box(r,vec3(.9+uLight.x*.5,-.05+uLight.y*.4,.75),.82,.99);
  c+=vec3(.30,.18,.05)*box(r,vec3(-.9,-.25,.5),.72,1.);
  return c;
}
void main(){
  if(gl_FragCoord.y<uCut) discard;
  vec3 n=normalize(cross(dFdx(vP),dFdy(vP))), v=normalize(vec3(0,0,6.)-vP); if(dot(n,v)<0.) n=-n;
  bool gold=gl_FragCoord.y>uBand.x && gl_FragCoord.y<uBand.y; vec3 b=mix(base(vKa,gold),base(vKb,gold),smoothstep(.35,.65,vE));
  vec3 r=reflect(-v,n); float fr=pow(1.-max(dot(n,v),0.),5.), ao=vO*vO;
  float key=max(dot(n,normalize(vec3(-.55+uLight.x*.4,.75,.62))),0.), fill=max(dot(n,normalize(vec3(.8,.1,.6))),0.);
  vec3 c=b*(key*.78+fill*.22+.26)*mix(.35,1.,ao) + room(r)*mix(.17,.75,fr)*mix(.12,1.,ao);
  c=c/(1.+max(c-.75,0.)*.6); o=vec4(pow(c,vec3(1./2.2)),1.);
}`;
  const PV = COMMON + `
layout(location=0) in vec2 aV; layout(location=1) in vec4 aS; uniform vec4 uBox; uniform float uScroll, uR; out vec3 vC; flat out float vK; uniform float uShow;
void main(){
  vec3 h=hash3(aS.w*97.), ax=normalize(h-.5+1e-3); float a=aS.x*6.28318+uTime*(.05+h.x*.10)*(h.y>.25?1.:-1.), y=aS.y*2.8-1.4;
  y=mod(y+uTime*(.02+h.z*.05)+uScroll*(.3+h.x)+1.5,3.)-1.5; float r=(.85+aS.z*1.25)*uR*(1.+uBurst*(.15+h.y*.5));
  vec3 c=vec3(cos(a)*r, y*1.05, sin(a)*r*.9); c.x+=sin(uTime*.4+h.y*20.)*.05;
  vec4 q=project(c); vec2 s=q.xy/q.w, d=(s-uMouse)*uRes/min(uRes.x,uRes.y); float f=exp(-dot(d,d)*26.)*uPush; c.xy+=normalize(d+1e-4)*f*.34;
  q=project(c); s=q.xy/q.w; vec2 e=smoothstep(uBox.xy-.02,uBox.xy+.14,s)*(1.-smoothstep(uBox.zw-.14,uBox.zw+.02,s));
  float size=mix(.006,.030,h.z*h.z*h.z)*(1.+f*1.2)*e.x*e.y*uShow*smoothstep(1.5,1.2,abs(y))*mix(1.,smoothstep(.75,1.15,length(c.xy)),step(0.,c.z));
  vec3 o=spin(vec3(aV*size,0.),ax,uTime*(.4+h.x*1.3)+h.y*6.3+f*3.); vK=h.x; vC=vec3(h.y); gl_Position=project(c+o);
}`;
  const PF = `#version 300 es
precision highp float; flat in float vK; in vec3 vC; uniform vec2 uBand; out vec4 o;
void main(){ bool n=gl_FragCoord.y>uBand.x && gl_FragCoord.y<uBand.y; o=vec4(vK>.86 ? vec3(1.) : vK>.40 ? (n?vec3(.05,.04,.03):vec3(.93,.72,.25)) : (n?vec3(.16,.11,.03):vec3(.52,.37,.12)),1.); }`;
  const SV = COMMON + `layout(location=0) in vec2 aV; uniform vec2 uFloor; out vec2 vQ; void main(){ vQ=aV; gl_Position=project(vec3(aV.x*1.9+.1,uFloor.x+aV.y*.34,aV.y*-.6)); gl_Position.z=.9*gl_Position.w; }`;
  const SF = `#version 300 es
precision highp float; in vec2 vQ; uniform vec2 uFloor; uniform vec2 uBand; out vec4 o; void main(){ float d=dot(vQ,vQ), a=(exp(-d*5.)-exp(-5.))*uFloor.y; if(gl_FragCoord.y<uBand.x || gl_FragCoord.y>uBand.y) a=0.; o=vec4(vec3(.10,.06,.0)*a,a); }`;
  /* the shaders are built in the background, the page stays free meanwhile */
  const par = gl.getExtension('KHR_parallel_shader_compile');
  function prog(v, f) { const p = gl.createProgram(), hs = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return { p, hs, u: {} }; }
  function ready(g) {
    if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) throw Error(g.hs.map(h => gl.getShaderInfoLog(h)).join(' ') + gl.getProgramInfoLog(g.p));
    for (let i = 0; i < gl.getProgramParameter(g.p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(g.p, i).name; g.u[n] = gl.getUniformLocation(g.p, n); }
  }
  const main = prog(VS, FS), dust = prog(PV, PF), shade = prog(SV, SF), progs = [main, dust, shade];

  /* shapes: 16 bytes a vertex = position 3+1, centre 3, ambient light, colour */
  const pos = new Int16Array(bytes(D.pos).buffer), ao = bytes(D.ao), col = bytes(D.col), names = [...D.names, 'cloud'], bufs = {};
  /* one shape at a time: the first two at once, the others while nothing moves */
  function shape(nm) {
    if (bufs[nm]) return bufs[nm];
    const b = new ArrayBuffer(N * 3 * 16), i16 = new Int16Array(b), u8 = new Uint8Array(b), cloud = nm === 'cloud', s = names.indexOf(nm), v = new Float64Array(9), c = [0, 0, 0];
    for (let t = 0; t < N; t++) {
      let k = 0; const at = (s * N + t) * 9;
      if (cloud) { const r = .9 + Math.random() * 1.0, th = Math.random() * 6.283, y = (Math.random() * 2 - 1) * .95, q = Math.sqrt(1 - y * y); c[0] = Math.cos(th) * q * r / D.k; c[1] = y * r / D.k; c[2] = Math.sin(th) * q * r / D.k; for (let j = 0; j < 9; j++) v[j] = cl(c[j % 3] + (Math.random() - .5) * .03, -.99, .99) * 32767; k = Math.random() < .12 ? 1 : 0; }
      else { for (let j = 0; j < 9; j++) v[j] = pos[at + j]; k = col[s * N + t]; }
      for (let j = 0; j < 3; j++) { const o = (t * 3 + j) * 8; for (let m = 0; m < 3; m++) { i16[o + m] = v[j * 3 + m]; i16[o + 4 + m] = (v[m] + v[m + 3] + v[m + 6]) / 3; } u8[o * 2 + 6] = cloud ? 255 : ao[(s * N + t) * 3 + j]; u8[o * 2 + 14] = k; }
    }
    bufs[nm] = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[nm]); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); return bufs[nm];
  }
  const vaos = {};
  function vao(a, b) {
    const k = a + b; if (vaos[k]) return vaos[k]; shape(a); shape(b); const v = vaos[k] = gl.createVertexArray(); gl.bindVertexArray(v);
    [a, b].forEach((n, i) => { i *= 4; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[n]); for (let j = 0; j < 4; j++) gl.enableVertexAttribArray(i + j); gl.vertexAttribPointer(i, 3, gl.SHORT, true, 16, 0); gl.vertexAttribPointer(i + 1, 3, gl.SHORT, true, 16, 8); gl.vertexAttribPointer(i + 2, 1, gl.UNSIGNED_BYTE, true, 16, 6); gl.vertexAttribPointer(i + 3, 1, gl.UNSIGNED_BYTE, false, 16, 14); }); return v;
  }
  const arr = (data, loc, n, div) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(loc, div); };
  const DUST = innerWidth < 700 ? 420 : 900, dv = gl.createVertexArray(), sv = gl.createVertexArray();
  gl.bindVertexArray(dv); arr([0, 1, -.87, -.5, .87, -.5], 0, 2); arr(Array.from({ length: DUST * 4 }, Math.random), 1, 4, 1);
  gl.bindVertexArray(sv); arr([-1, -1, 1, -1, -1, 1, 1, 1], 0, 2); gl.bindVertexArray(null);

  /* how each figure sits in its slot: turn, tilt, size, centre, floor shadow */
  const POSE = {
    head: { s: 'fox', yaw: -84, pitch: 3, size: 1.98, x: -.30, y: .50, sh: 0, sway: 5 },
    photo: { s: 'camera', yaw: -24, pitch: 9, size: 1.04, sh: 0, sway: 12 },
    video: { s: 'clapper', yaw: -24, pitch: 5, size: .90, sh: 0, sway: 9 },
    audio: { s: 'mic', yaw: -26, pitch: 4, size: 1.08, sh: 0, sway: 14 },
    brand: { s: 'mark', yaw: -10, pitch: 0, size: 1.1, sh: 0, sway: 15 },
    web: { s: 'laptop', yaw: -27, pitch: 13, size: .98, sh: 0, sway: 9 },
    d3: { s: 'bottle', yaw: -24, pitch: 10, size: 1.04, sh: 0, sway: 16 },
    full: { s: 'fox', yaw: -100, pitch: 5, size: 1.0, sh: .55, sway: 3 },
    send: { s: 'plane', yaw: 122, pitch: 24, size: 1.0, roll: 4, sh: 0, sway: 5 }
  };
  const R = (yaw, pitch, roll) => { const r = Math.PI / 180, [a, b, c] = [yaw * r, pitch * r, (roll || 0) * r], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
    /* roll * pitch * yaw, column-major */ const m = [[ca, 0, sa], [sb * sa, cb, -sb * ca], [-cb * sa, sb, cb * ca]], q = [[cc * m[0][0] - sc * m[1][0], cc * m[0][1] - sc * m[1][1], cc * m[0][2] - sc * m[1][2]], [sc * m[0][0] + cc * m[1][0], sc * m[0][1] + cc * m[1][1], sc * m[0][2] + cc * m[1][2]], m[2]]; return [q[0][0], q[1][0], q[2][0], q[0][1], q[1][1], q[2][1], q[0][2], q[1][2], q[2][2]]; };

  const slots = $$('.slot').map(el => ({ el, sec: el.closest('.services li:first-child') ? el.closest('section') : el.closest('li,section'), at: el.closest('.services li:first-child') ? .74 : el.closest('li') ? .92 : .55, row: !!el.closest('.services li') })), goldBox = document.querySelector('.steps'), hero = document.querySelector('.hero'), fig = document.querySelector('.services__fig'), items = $$('.services li');
  /* on a touch screen the canvas is taller than the screen by O on both sides and rides with the page, so a figure never lags behind the finger */
  const touch = matchMedia('(pointer:coarse)').matches; if (touch) root.classList.add('touch');
  let W = 0, H = 0, V = 0, O = 0, off = 0, dpr = 1, cap = touch ? 1.5 : 1.75, before = 0, late = 0, sum = 0, T = 1, dur = 1, amp = 1, from = null, to = null, want = null, sc = scrollY, burst = 0, fly = -1, t0 = performance.now(), last = t0, slow = 0, seen = 0, turn = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0, px: 9, py: 9 };
  const size = () => {
    /* a phone hides its address bar while scrolling: the same canvas stays */
    if (touch) { const v = innerHeight; if (innerWidth !== W || Math.abs(v - V) > V * .25) { cv.style.height = ''; V = cv.clientHeight; O = Math.round(V * .14); H = V + 2 * O; cv.style.height = H + 'px'; } }
    else { V = H = cv.clientHeight; }
    W = innerWidth; dpr = Math.min(devicePixelRatio || 1, cap); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
  };
  addEventListener('resize', size); size();
  /* where the canvas lies now: still while the figure of the services stands beside the moving list, otherwise tied to the page */
  let mode = '';
  function ride(s) {
    if (!touch) return; const l = fig.getBoundingClientRect(), p = fig.firstElementChild.getBoundingClientRect(), fixed = p.height > 0 && p.top - l.top > .5 && l.bottom - p.bottom > .5;
    let y = -O; if (fixed) off = O; else { y = Math.min(s - O, document.body.getBoundingClientRect().bottom + s - H); off = s - y; }
    const k = (fixed ? 'f' : 'a') + y; if (k === mode) return; mode = k; return () => { cv.style.position = fixed ? 'fixed' : 'absolute'; cv.style.transform = `translate3d(0,${y}px,0)`; };
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse.tx = e.clientX / W * 2 - 1; mouse.ty = 1 - (e.clientY + off) / H * 2; if (mouse.px === 9) { mouse.px = mouse.tx; mouse.py = mouse.ty; } mouse.ton = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => mouse.ton = 0);

  /* which figure belongs to the place we are at */
  /* the list moves with the page; the row that has come up to the middle of the screen is the current one */
  function service(line) { let k = 0; items.forEach((li, i) => { if (li.getBoundingClientRect().top < V * line) k = i; }); return k; }
  function aim() {
    let best = slots[0]; for (const s of slots) if (s.el.offsetWidth && s.sec.getBoundingClientRect().top < V * s.at) best = s;
    let pose = best.el.dataset.pose; if (pose === 'service') pose = items[service(.64)].dataset.pose; /* the same line as in rows(): the figure and the lit row always match */ return { slot: best, pose };
  }
  items.forEach(li => { const b = document.createElement('span'); b.className = 'bar'; li.append(b); });
  let act = -1;
  function rows() { const k = service(fig.offsetWidth ? .64 : .66); if (k !== act) { act = k; items.forEach((li, i) => li.classList.toggle('on', i === act)); } }
  /* on a phone every service has a figure of its own: it is built when its row comes up and then stays there */
  function go(n, a) { if (to && n.slot.row && to.slot.row) { const up = slots.indexOf(n.slot) < slots.indexOf(to.slot); to = { ...n, s: POSE[n.pose].s }; from = { ...to, s: up ? to.s : 'cloud' }; T = up ? 1 : 0; amp = up ? 0 : a; dur = 1.3; return; }
    from = to || { slot: n.slot, pose: n.pose, s: 'cloud' }; to = { ...n, s: POSE[n.pose].s }; T = 0; amp = a; const same = from.s === to.s && from.s !== 'cloud'; dur = from.s === 'cloud' ? 2.3 : same ? 1.6 : 1.45; if (same && a === 0) dur = 1.2; if (POSE[n.pose].s !== 'fox' && n.slot === from.slot) dur = .95; }
  const box = s => { const r = s.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + off + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top + off }; };
  function place(st, b, time) {
    const p = POSE[st.pose], small = W < 861, k = Math.min(b.w / (st.pose === 'head' ? 1.22 : 1.06), b.h / (st.pose === 'send' ? .62 : 1)) * p.size / 2.45;
    let yaw = p.yaw + Math.sin(time * .5) * p.sway + mouse.x * 9, pitch = p.pitch - mouse.y * 5 + Math.sin(time * .37) * 1.2;
    if (st.pose === 'full') { const r = st.slot.sec.getBoundingClientRect(); yaw = -118 + cl((V * .6 - r.top) / r.height) * 112 + Math.sin(time * .5) * 3 + mouse.x * 8; }
    if (st.pose === 'd3') yaw += time * 9 % 360;
    if (st.pose === 'head') yaw += cl(-st.slot.sec.getBoundingClientRect().top / V) * 34;
    const bob = p.sh ? 0 : Math.sin(time * .9) * (st.pose === 'head' ? .006 : .035);
    return { k, x: b.x - (p.x || 0) * k * (small && st.pose === 'head' ? 1.25 : 1), y: b.y + (p.y || 0) * k - bob * k, R: R(yaw, pitch, p.roll), sh: p.sh, b };
  }
  function frame(now) {
    if (lost) return; requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(.05, raw / 1000), time = (now - t0) / 1000; last = now;
    /* a busy computer gets fewer pixels, not fewer frames */
    if (raw < 200) { slow = mix(slow, raw, .05); sum += Math.min(raw, 40); late += raw > 21; if (++seen > 100 && T >= 1 && Math.abs(scrollY - sc) < 1) {
      const mean = sum / seen; if (before && mean > before * .85) { cap += .35; before = 0; seen = -1e9; size(); } /* fewer pixels did not help (battery saver: 30 frames a second): sharp again */
      else if (late > seen * .6 && cap > 1) { before = mean; cap = Math.max(1, cap - .35); size(); seen = late = sum = 0; } else { before = 0; seen = late = sum = 0; } } }
    const s = scrollY, dv_ = (s - sc) / V, put = ride(s); sc = s; turn += dv_;
    const e = 1 - Math.exp(-dt * 7); mouse.x += (mouse.tx - mouse.x) * e; mouse.y += (mouse.ty - mouse.y) * e; const e2 = 1 - Math.exp(-dt * 14); mouse.px += (mouse.tx - mouse.px) * e2; mouse.py += (mouse.ty - mouse.py) * e2; mouse.on += (mouse.ton - mouse.on) * e;
    const n = aim(); if (!to) go(n, 1.15); else { want = n.pose !== to.pose || n.slot !== to.slot ? n : null; if (want && T >= 1) { go(want, POSE[want.pose].s === to.s ? .28 : .95); want = null; } }
    if (T < 1) T = Math.min(1, T + dt / dur * (want ? 2.6 : 1));
    burst = mix(burst, T < 1 ? Math.sin(Math.PI * T) * amp : 0, .12);
    const A = place(from, box(from.slot), time), B = place(to, box(to.slot), time), m = from.s === 'cloud' ? 1 : sm(T * 1.15), k = mix(A.k, B.k, m), x = mix(A.x, B.x, m), y = mix(A.y, B.y, m);
    /* the big fox ends where the first screen ends; while the shards fly the edge opens */
    const open = to.pose === 'head' ? cl((.8 - T) * 6, 0, 3) : from.pose === 'head' ? cl((T - .3) * 9, 0, 9) : 9, edgeY = hero.getBoundingClientRect().bottom + off + open * V;
    const gr = goldBox.getBoundingClientRect(), gb = { top: gr.top + off, bottom: gr.bottom + off }, P = [x / W * 2 - 1, 1 - y / H * 2, 2 * k / W, 2 * k / H];
    const stay = slots.slice(0, slots.indexOf(to.slot)).filter(q => q.row && q.el.offsetWidth).map(q => ({ q, b: box(q) })).filter(({ b }) => b.t + b.h > off && b.t < off + V).map(({ q, b }) => ({ s: POSE[q.el.dataset.pose].s, G: place({ slot: q, pose: q.el.dataset.pose }, b, time) }));
    /* everything is measured: only now the page is changed */
    if (put) put(); rows(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); root.classList.add('live');
    const set = g => { gl.useProgram(g.p); const u = g.u; gl.uniform2f(u.uRes, W, H); gl.uniform4f(u.uPlace, ...P); gl.uniform2f(u.uMouse, mouse.px, mouse.py); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uPush, mouse.on); gl.uniform2f(u.uBand, (H - gb.bottom) * dpr, (H - gb.top) * dpr); gl.uniform1f(u.uBurst, burst); return u; };
    let u = set(shade); const land = sm((T - .72) / .28), sh = from.s === to.s ? mix(A.sh, B.sh, m) : T < .72 ? A.sh * (1 - sm(T * 4)) : B.sh * land;
    if (sh > .01) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.uniform2f(u.uFloor, (T < .72 ? from : to).pose === 'web' ? -.66 : -1.02, sh * .8); gl.bindVertexArray(sv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
    gl.enable(gl.DEPTH_TEST);
    u = set(main); gl.uniformMatrix3fv(u.uRA, false, A.R); gl.uniformMatrix3fv(u.uRB, false, B.R); gl.uniform1f(u.uT, T); gl.uniform1f(u.uAmp, amp); gl.uniform2f(u.uLight, mouse.x, mouse.y); gl.uniform1f(u.uCut, (H - edgeY) * dpr);
    const b = B.b, pad = W < 861 ? 12 : 40, q_ = (v, w) => v / w * 2 - 1, edge = (z, p) => [q_(z.l - p, W), -q_(z.t + z.h + p, H), q_(z.l + z.w + (z.l < W * .4 ? 0 : p * 3), W), -q_(z.t - p, H)], eb = edge(b, pad), ea = edge(A.b, pad);
    const far = [Math.min(ea[0], eb[0]), Math.min(ea[1], eb[1]), Math.max(ea[2], eb[2]), Math.max(ea[3], eb[3])], cut = from.s === 'cloud' ? 1 : sm(T * 2.6);
    gl.uniform4f(u.uBox, ...far.map((v, i) => mix(v, eb[i], cut))); gl.uniform1f(u.uCloud, from.s === 'cloud' ? 1 : 0);
    let mv = [0, 0, 0]; if (fly >= 0) { fly += dt; const q = fly; if (q < 1.5) { const g = q * q * q * 2.1; mv = [q < .35 ? -Math.sin(q / .35 * 1.57) * .2 : -.2 + (q - .35) ** 2 * 5.2, g * .75, -g * .3]; } else if (q < 3.1) { const g = 1 - sm((q - 1.5) / 1.6); mv = [-g * 4.2, -g * 1.2, 0]; } else fly = -1; }
    gl.uniform3f(u.uMove, ...mv); gl.bindVertexArray(vao(from.s, to.s)); gl.drawArrays(gl.TRIANGLES, 0, N * 3);
    for (const { s: n, G } of stay) { gl.uniform4f(u.uPlace, G.x / W * 2 - 1, 1 - G.y / H * 2, 2 * G.k / W, 2 * G.k / H); gl.uniformMatrix3fv(u.uRA, false, G.R); gl.uniformMatrix3fv(u.uRB, false, G.R); gl.uniform1f(u.uT, 1); gl.uniform1f(u.uAmp, 0); gl.uniform1f(u.uCloud, 0); gl.uniform3f(u.uMove, 0, 0, 0); gl.bindVertexArray(vao(n, n)); gl.drawArrays(gl.TRIANGLES, 0, N * 3); }
    u = set(dust); gl.uniform4f(u.uBox, ...eb); gl.uniform1f(u.uScroll, turn * .55); gl.uniform1f(u.uR, mix(POSE[from.pose].size, POSE[to.pose].size, m) > 1.5 ? .62 : 1); gl.uniform1f(u.uShow, sm(time / 1.2));
    gl.bindVertexArray(dv); gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, DUST);
  }
  /* a click on the figure breaks it and it builds itself again */
  addEventListener('click', e => { if (!to || T < 1 || e.target.closest('a,button,input,textarea,label,dialog,li')) return; const b = box(to.slot); if (Math.hypot(e.clientX - b.x, e.clientY + off - b.y) < Math.min(b.w, b.h) * .5) go({ slot: to.slot, pose: to.pose }, 1.25); });
  window.STAGE = { fly: () => fly = 0, state: () => ({ T, from: from && from.s, to: to && to.s, pose: to && to.pose, cap, ms: +slow.toFixed(1) }), set: f => f({ mouse }) };
  /* a service row brings its figure */
  items.forEach(li => li.addEventListener('click', () => { const r = li.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - V * .5, behavior: 'smooth' }); }));
  const rest = names.filter(n => n !== 'fox' && n !== 'cloud'), idle = window.requestIdleCallback || (f => setTimeout(f, 120));
  const more = () => { if (lost || !rest.length) return; if (T >= 1) shape(rest.shift()); idle(more, { timeout: 400 }); };
  (function start() {
    if (lost) return; if (par && !progs.every(g => gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR))) return setTimeout(start, 30);
    try { progs.forEach(ready); } catch (e) { console.warn(e.message); return fail(e.message); }
    shape('cloud'); shape('fox'); t0 = last = performance.now(); requestAnimationFrame(frame); setTimeout(more, 2600);
  })();
})();

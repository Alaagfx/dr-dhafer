// مجسم المعدة ثلاثي الأبعاد: جسم ناعم مصمت بإضاءة وعمق، وأثر الحجم القديم غلاف زجاجي خفيف حوله
const Organ = (() => {
  const VS = `#version 300 es
in vec3 p; in vec3 n; in vec2 q; uniform vec4 view; uniform vec2 rot; uniform vec3 shift; uniform vec4 lit; uniform float time; out vec3 N; out vec2 Q; out vec3 W; out vec3 E;
vec3 turn(vec3 v){ float c=cos(rot.x),s=sin(rot.x); v=vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s); c=cos(rot.y);s=sin(rot.y); return vec3(v.x,v.y*c-v.z*s,v.z*c+v.y*s); }
void main(){ float bulge=exp(-pow((q.x-lit.z)/.045,2.))*5.+sin(q.x*26.-time*1.5)*1.3*smoothstep(.1,.3,q.x);
 vec3 v=turn(p+n*bulge+shift-vec3(270.,300.,0.)); N=turn(n); Q=q; W=p; E=v; float k=1500./(1500.-v.z); gl_Position=vec4((v.x*k+view.z)*view.x,-(v.y*k+view.w)*view.y,-v.z/900.,1.); }`;
  const FS = `#version 300 es
precision highp float; in vec3 N; in vec2 Q; in vec3 W; in vec3 E; uniform vec3 hue; uniform vec4 lit; out vec4 o;
float h(vec3 p){ p=fract(p*.3183+vec3(.1,.7,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z); }
void main(){ vec3 n=normalize(N); vec3 V=normalize(vec3(-E.xy*vec2(1.,1.),1500.-E.z)); if(dot(n,V)<0.) n=-n;
 float ends=smoothstep(0.,.05,Q.x)*smoothstep(lit.w,lit.w-.05,Q.x), rim=1.-max(dot(n,V),0.);
 vec3 L=normalize(vec3(-.55,-.7,.62)), L2=normalize(vec3(.8,.35,.25));
 if(lit.y>.5){ float s=pow(max(dot(n,normalize(L+V)),0.),38.); float a=(.035+pow(rim,2.6)*.5+s*.4)*ends*lit.x; o=vec4(mix(hue,vec3(1.),s*.7+rim*.15)*a,a); return; }
 vec3 g=W*.045; float b0=ns(g); vec3 d=vec3(ns(g+vec3(.12,0,0)),ns(g+vec3(0,.12,0)),ns(g+vec3(0,0,.12)))-b0; n=normalize(n-d*.95);
 float k=dot(n,L), wrap=clamp((k+.45)/1.45,0.,1.), back=max(dot(n,L2),0.);
 float vein=smoothstep(.11,.0,abs(ns(W*.021+ns(W*.05)*.7)-.5))*.5;
 vec3 shade=mix(vec3(.13,.15,.40),hue*.36,.5), c=mix(shade,hue,pow(wrap,1.7));
 c=mix(c,hue*.62+vec3(.02,.03,.1),vein*.34*(1.-rim)); c+=hue*back*.16; c+=mix(hue,vec3(1.),.35)*pow(rim,3.)*.42;
 float s=max(dot(n,normalize(L+V)),0.); c+=vec3(1.)*(pow(s,70.)*.55+pow(s,16.)*.1);
 c+=mix(hue,vec3(1.),.6)*exp(-pow((Q.x-lit.z)/.05,2.))*.3;
 float a=ends*lit.x; o=vec4(min(c,vec3(1.))*a,a); }`;
  const cat = (a, t) => { const n = a.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, g = (j) => a[Math.max(0, Math.min(n, j))], p = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return .5 * (2 * b + (c - p) * u + (2 * p - 5 * b + 4 * c - d) * u * u + (3 * b - p - 3 * c + d) * u ** 3); };
  // كل نقطة: x, y, z, نصف قطر الأنبوب, اتساع المعدة
  const BODY = [[293, 0, 0, 16, 0], [293, 45, 0, 16, 0], [294, 88, 0, 17, 0], [297, 128, 0, 24, 62], [303, 175, 0, 29, 138], [304, 228, 0, 30, 160], [293, 282, 0, 30, 152], [268, 332, 0, 30, 122], [230, 368, 0, 28, 74], [190, 386, 0, 24, 28], [156, 392, 0, 14, 0], [122, 402, -6, 21, 0], [94, 432, -10, 21, 0], [82, 480, -14, 20, 0], [94, 532, -14, 19, 0], [132, 568, -10, 18, 0], [184, 580, -4, 18, 0], [250, 574, 0, 18, 0]];
  const REMN = [[330, 176, 0, 2, 4], [318, 184, 0, 16, 62], [310, 200, 0, 26, 118], [305, 222, 0, 29, 148], [300, 252, 0, 30, 158], ...BODY.slice(6)];
  const ROUTE = [[293, 0, 0, 16, 0], [293, 45, 0, 16, 0], [293, 84, 0, 18, 0], [298, 112, 6, 32, 0], [310, 140, 18, 32, 0], [332, 168, 44, 18, 0], [376, 208, 84, 17, 0], [420, 268, 112, 18, 0], [436, 340, 120, 18, 0], [416, 418, 108, 18, 0], [366, 486, 76, 18, 0], [308, 536, 36, 19, 0], [262, 580, 6, 22, 0], [250, 640, 0, 19, 0]];
  const COLS = 44;
  function mesh(gl, pts, kind, rows = 130) {
    const V = new Float32Array(rows * COLS * 8), I = [];
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < COLS - 1; j++) { const a = i * COLS + j; I.push(a, a + COLS, a + 1, a + 1, a + COLS, a + COLS + 1); }
    const vb = gl.createBuffer(), ib = gl.createBuffer(), va = gl.createVertexArray();
    gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW);
    [3, 3, 2].reduce((o, s, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, s, gl.FLOAT, false, 32, o * 4); return o + s; }, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null);
    let last = -1; const S = [0, 1, 2, 3, 4].map((k) => pts.map((p) => p[k]));
    const build = (m) => {
      if (Math.abs(m - last) < .001) return; last = m;
      const C = []; for (let i = 0; i < rows; i++) C.push(S.map((s) => cat(s, i / (rows - 1))));
      for (let i = 0; i < rows; i++) {
        const A = C[Math.max(0, i - 1)], B = C[Math.min(rows - 1, i + 1)], [x, y, z] = C[i], r = Math.max(1, C[i][3]), b = Math.max(0, C[i][4]) * m;
        const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1, T = [dx / L, dy / L, dz / L];
        let nx = T[1], ny = -T[0]; const up = kind === "tube" || kind === "stump" ? 0 : .95 * Math.max(0, 1 - Math.max(0, y - 120) / 110) * Math.min(1, b / 40); ny -= up; const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q;
        const bx = T[1] * 0 - T[2] * ny, by = T[2] * nx, bz = T[0] * ny - T[1] * nx;
        for (let j = 0; j < COLS; j++) {
          const th = j / (COLS - 1) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
          const u = kind === "rest" ? r + b / 2 + c * b / 2 : b / 2 + c * (r + b / 2), w = kind === "rest" ? s * b * .42 : s * (r + b * .36);
          V.set([x + nx * u + bx * w, y + ny * u + by * w, z + bz * w], (i * COLS + j) * 8);
          V[(i * COLS + j) * 8 + 6] = i / (rows - 1); V[(i * COLS + j) * 8 + 7] = th;
        }
      }
      const P = (i, j) => (i * COLS + j) * 8;
      for (let i = 0; i < rows; i++) for (let j = 0; j < COLS; j++) {
        const a = P(Math.max(0, i - 1), j), b = P(Math.min(rows - 1, i + 1), j), c = P(i, j ? j - 1 : COLS - 2), d = P(i, j < COLS - 1 ? j + 1 : 1);
        const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[d] - V[c], vy = V[d + 1] - V[c + 1], vz = V[d + 2] - V[c + 2];
        let X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; const l = Math.hypot(X, Y, Z) || 1, o = P(i, j); V[o + 3] = X / l; V[o + 4] = Y / l; V[o + 5] = Z / l;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V);
    };
    return { build, draw(part) { gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, Math.floor((rows - 1) * part) * (COLS - 1) * 6, gl.UNSIGNED_SHORT, 0); } };
  }
  const MINT = [.79, .89, .6], PALE = [.62, .67, .95];
  // frame(t) يرجع قائمة قطع: { id, m, a, glass, shift, part, pulse, hue }
  function mount(cv, frame, opt = {}) {
    const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) { cv.classList.add("off"); return { redraw() {} }; }
    const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
    ["p", "n", "q"].forEach((k, i) => gl.bindAttribLocation(pr, i, k)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = Object.fromEntries(["view", "rot", "shift", "hue", "lit", "time"].map((k) => [k, gl.getUniformLocation(pr, k)])), M = {};
    const get = (id) => (M[id] ||= mesh(gl, id === "route" ? ROUTE : id === "remnant" ? REMN : BODY, id === "remnant" ? "stump" : id === "rest" ? "rest" : id === "route" || id === "sleeve" ? "tube" : "full"));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    let raf = 0, on = false, mx = 0, my = 0, tx = 0, ty = 0;
    const size = () => { const r = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 2); cv.width = Math.max(1, cv.clientWidth * r); cv.height = Math.max(1, cv.clientHeight * r); gl.viewport(0, 0, cv.width, cv.height); };
    const paint = (t) => {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; mx += (tx - mx) * .06; my += (ty - my) * .06;
      const s = Math.min(H / 690, W / 560) * (opt.k || 1), yaw = calm.matches ? .35 : Math.sin(t / 3800) * .34 + mx * .7;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(U.view, 2 * s / W, 2 * s / H, opt.x || 0, opt.y ?? -10); gl.uniform2f(U.rot, yaw, my * .25); gl.uniform1f(U.time, calm.matches ? 0 : t / 1000);
      for (const d of frame(t).sort((a, b) => (a.glass || 0) - (b.glass || 0))) {
        if (d.a <= .01) continue; const g = get(d.id); g.build(d.m ?? 1);
        gl.uniform3fv(U.shift, d.shift || [0, 0, 0]); gl.uniform3fv(U.hue, d.hue || MINT); gl.uniform4f(U.lit, d.a, d.glass || 0, d.pulse ?? -9, d.part ?? 1);
        if (d.glass) { gl.depthMask(false); g.draw(d.part ?? 1); gl.depthMask(true); continue; }
        gl.colorMask(false, false, false, false); g.draw(d.part ?? 1); gl.colorMask(true, true, true, true); g.draw(d.part ?? 1);
        if (d.a < .98) gl.clear(gl.DEPTH_BUFFER_BIT);
      }
    };
    const loop = (t) => { paint(t); raf = on && !calm.matches ? requestAnimationFrame(loop) : 0; };
    size(); new ResizeObserver(() => { size(); paint(performance.now()); }).observe(cv);
    if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) loop(performance.now()); }).observe(cv);
    return { redraw: () => paint(performance.now()) };
  }
  return { mount, PALE };
})();

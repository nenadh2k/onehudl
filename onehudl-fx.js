/* ONEHUDL Dental · live magma backgrounds.
   [data-fx="magma"]      panel flow behind the content (data-fx-tone="dark" keeps the dark palette in both themes)
   [data-fx="magma-end"]  flow along the bottom of the closing CTA
   [data-fx="glow"]       pointer-following highlight (sets --mx / --my)
   One WebGL context per kind, drawn only while on screen, ~30 fps, a single still frame with reduced motion. */
(function () {
  if (window.__ohFx) return; window.__ohFx = 1;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}' +
    'float fbm(vec2 p){float v=0.,a=.55;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n(p);p=m*p;a*=.45;}return v;}';
  var PAL = ' vec3 ind=vec3(.09,.13,.36),vio=vec3(.17,.31,.85),lav=vec3(.72,.8,1.),pea=vec3(.98,.79,.76),ros=vec3(.97,.69,.81),mag=vec3(.32,.46,.96);';
  var FLOW = ' vec2 q=vec2(fbm(p*.6+vec2(t,-.4*t)),fbm(p*.6+vec2(4.1,2.3)+vec2(-.6*t,.35*t)));' +
    ' vec2 r=vec2(fbm(p*.7+1.6*q+vec2(1.7,9.2)+vec2(.2*t,.08*t)),fbm(p*.7+1.6*q+vec2(8.3,2.8)-vec2(.12*t,.16*t)));' +
    ' float f=fbm(p*.7+1.3*r+vec2(.25*t,.12*t));' +
    ' float z1=smoothstep(.3,.7,r.x),z2=smoothstep(.35,.75,q.y),cy=fract(.35*q.x+.25*r.y+.03*T);' +
    ' vec3 deep=mix(mix(ind,vio,z1),mag,smoothstep(.55,.85,r.y)*.7);' +
    ' vec3 hot=mix(ros,pea,smoothstep(.2,.55,cy)-smoothstep(.7,.95,cy));hot=mix(hot,lav,z2*.45);' +
    ' float f2=fbm(p*1.1+2.2*q-vec2(.4*t,.2*t));float lane=1.-smoothstep(.03,.15,abs(f2-.5));';
  var FS_END = 'precision highp float;uniform vec2 R;uniform float T;' + NOISE + 'void main(){' +
    ' vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=mat2(.8,-.6,.6,.8)*(vec2(uv.x*asp,uv.y)*1.05);float t=T*.11;' + PAL + FLOW +
    ' float g=smoothstep(1.08,.0,uv.y);g=g*(1.6-.6*g);' +
    ' float body=mix(.5,1.,smoothstep(.22,.56,f))*g;float core=smoothstep(.42,.76,f)*g;vec3 bg=vec3(.043,.043,.063);' +
    ' vec3 col=mix(bg,deep,body*.94);col=mix(col,hot,core*core*(3.-2.*core)*.85);col+=smoothstep(.62,.9,f)*g*.12*lav;' +
    ' col=mix(col,bg,lane*.85*g);float sx=smoothstep(0.,.24,uv.x)*smoothstep(1.,.76,uv.x);col=mix(bg,col,mix(.12,1.,sx));' +
    ' col=mix(bg,col,smoothstep(1.,.55,uv.y));col+=.003*(h(gl_FragCoord.xy+T)-.5);gl_FragColor=vec4(col,1.);}';
  var FS_PANEL = 'precision highp float;uniform vec2 R;uniform float T;uniform vec2 S;uniform vec3 B0;uniform vec3 B1;uniform float K;' + NOISE + 'void main(){' +
    ' vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=mat2(.8,-.6,.6,.8)*(vec2(uv.x*asp,uv.y)*1.05)+S;float t=T*.11;' + PAL + FLOW +
    ' float g=smoothstep(1.1,.0,uv.y);g=g*(1.6-.6*g);g=mix(g,1.,.25);g*=mix(.55,1.,smoothstep(.0,.75,uv.x));' +
    ' float body=mix(.45,1.,smoothstep(.22,.56,f))*g;float core=smoothstep(.42,.76,f)*g;vec3 bg=mix(B0,B1,clamp(uv.x*.4+(1.-uv.y)*.6,0.,1.));' +
    ' vec3 col=mix(bg,deep,body*.9*K);col=mix(col,hot,core*core*(3.-2.*core)*.7*K);col+=smoothstep(.62,.9,f)*g*.1*lav*K;' +
    ' col=mix(col,bg,lane*.8*g);col=mix(bg,col,smoothstep(1.05,.35,uv.y)*.85+.15);col+=.003*(h(gl_FragCoord.xy+T)-.5);gl_FragColor=vec4(col,1.);}';

  function program(gl, fs, names) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; names.forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); return U;
  }
  function isDark() { var e = document.querySelector('[data-theme]'); return !!e && e.getAttribute('data-theme') === 'dark'; }

  var vis = new Set(), io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); }, { rootMargin: '120px' }) : null;
  function watch(el) { if (io) io.observe(el); else vis.add(el); }

  /* closing CTA */
  function setupEnd(host) {
    var a = document.createElement('div'); a.setAttribute('aria-hidden', 'true');
    a.setAttribute('style', 'position:absolute;left:-4%;right:-4%;bottom:0;height:66%;z-index:0;pointer-events:none;-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 34%,#000 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 34%,#000 100%)');
    var c = document.createElement('canvas');
    c.setAttribute('style', 'position:absolute;left:-30px;right:-30px;top:0;bottom:-40px;width:calc(100% + 60px);height:calc(100% + 40px);display:block;filter:blur(14px) saturate(1.1)');
    var gl = c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) return null;
    var U = program(gl, FS_END, ['R', 'T']); if (!U) return null;
    a.appendChild(c); host.insertBefore(a, host.firstChild);
    return { kind: 'end', el: a, draw: function (T) { var r = c.getBoundingClientRect(), w = Math.max(2, Math.round(r.width * .5)), h = Math.max(2, Math.round(r.height * .5)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U.R, w, h); } gl.uniform1f(U.T, T); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
  }

  /* panels: one shared renderer copied into a 2D canvas per panel */
  var P = null, GW = 720, GH = 440;
  function panelGL() {
    if (P !== null) return P; P = false;
    var gc = document.createElement('canvas'); gc.width = GW; gc.height = GH;
    var gl = gc.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) return P;
    var U = program(gl, FS_PANEL, ['R', 'T', 'S', 'B0', 'B1', 'K']); if (!U) return P;
    P = { gl: gl, gc: gc, U: U }; return P;
  }
  function setupPanel(host) {
    var R = panelGL(); if (!R) return null;
    var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
    c.setAttribute('style', 'position:absolute;inset:-24px;z-index:-1;width:calc(100% + 48px);height:calc(100% + 48px);display:block;pointer-events:none;filter:blur(10px) saturate(1.1)');
    host.insertBefore(c, host.firstChild);
    var ctx = c.getContext('2d'), seed = [Math.random() * 40, Math.random() * 40], dark = host.getAttribute('data-fx-tone') === 'dark';
    var darkOp = host.getAttribute('data-fx-dark-op'), lightOp = host.getAttribute('data-fx-light-op');
    return { kind: 'panel', el: c, draw: function (T) {
      var r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
      var gl = R.gl, U = R.U, sc = Math.min(.5, GW / r.width, GH / r.height), w = Math.max(2, Math.round(r.width * sc)), h = Math.max(2, Math.round(r.height * sc));
      gl.viewport(0, 0, w, h); gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, T); gl.uniform2f(U.S, seed[0], seed[1]);
      if (dark || isDark()) { gl.uniform3f(U.B0, .075, .075, .098); gl.uniform3f(U.B1, .047, .047, .063); gl.uniform1f(U.K, .9); }
      else { gl.uniform3f(U.B0, .102, .122, .161); gl.uniform3f(U.B1, .051, .063, .086); gl.uniform1f(U.K, 1.); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.drawImage(R.gc, 0, GH - h, w, h, 0, 0, w, h);
      if (darkOp || lightOp) { var op = isDark() ? (darkOp || '1') : (lightOp || '1'); c.style.opacity = op; c.style.display = op === '0' ? 'none' : 'block'; }
    } };
  }

  var items = new Map();
  function scan() {
    items.forEach(function (it, host) { if (!host.isConnected || !it.el.isConnected) { items.delete(host); vis.delete(host); if (io) io.unobserve(host); } });
    document.querySelectorAll('[data-fx="magma"],[data-fx="magma-end"]').forEach(function (host) {
      if (items.has(host)) return;
      var it = host.getAttribute('data-fx') === 'magma-end' ? setupEnd(host) : setupPanel(host); if (!it) return;
      it.drawn = false; items.set(host, it); watch(host);
    });
  }
  var t0 = performance.now(), last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || now - last < 33) return; last = now;
    var T = (now - t0) / 1000 + 11;
    vis.forEach(function (host) { var it = items.get(host); if (!it || (still && it.drawn)) return; it.draw(T); it.drawn = true; });
  }
  var pend = 0;
  function queue() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; scan(); }); }
  function boot() { scan(); new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); requestAnimationFrame(loop); }
  /* [data-fx="glow"]: the soft highlight inside buttons follows the pointer */
  document.addEventListener('pointermove', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-fx="glow"]'); if (!t) return; var b = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - b.left) + 'px'); t.style.setProperty('--my', (e.clientY - b.top) + 'px'); }, { passive: true });
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

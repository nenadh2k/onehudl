/* Weekly webinar date. The live webinar runs every Saturday at 8:00 PM New York time (DST handled by the
   browser's time-zone data). OHWebinar.start() is the session that is coming up or running now; an hour
   after it starts, the site moves on to the next Saturday by itself, in a loop.
   The pages are written with "Dec 19" / "December 19" (2026) as the placeholder date: every such text,
   attribute, title and meta tag is rewritten to the current session, and links to
   onehudl-masterclass.ics get a calendar file for that session. */
;(function ohWebinar(){
  if (window.OHWebinar) return;
  var TZ = 'America/New_York', HOUR = 20, LEN = 60 * 60 * 1000;
  function offsetMin(t){ // New York minus UTC, in minutes, at instant t
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      var o = {}; f.formatToParts(new Date(t)).forEach(function(p){ o[p.type] = +p.value; });
      return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute) - t) / 60000);
    } catch (e) { return -300; }
  }
  function nyDate(t){ var d = new Date(t + offsetMin(t) * 60000); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() }; }
  function at(y, m, d){ var g = Date.UTC(y, m, d, HOUR, 0); var s = g - offsetMin(g) * 60000; return g - offsetMin(s) * 60000; }
  function start(now){
    now = now || Date.now(); var n = nyDate(now), add = (6 - n.wd + 7) % 7;
    var s = at(n.y, n.m, n.d + add);
    if (now >= s + LEN) s = at(n.y, n.m, n.d + add + 7);
    return s;
  }
  var MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ML = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function parts(t){ var n = nyDate(t || start()); return n; }
  function z(t){ return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''); }
  function ics(t){
    t = t || start(); var p = parts(t), id = p.y + ('0' + (p.m + 1)).slice(-2) + ('0' + p.d).slice(-2);
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//OneHudl//Webinar//EN','BEGIN:VEVENT','UID:onehudl-webinar-' + id + '@onehudl.com',
      'DTSTAMP:' + z(Date.now()),'DTSTART:' + z(t),'DTEND:' + z(t + LEN),'SUMMARY:OneHudl Live Demo Webinar',
      'DESCRIPTION:Live product demo for dental practices. Your webinar link will arrive by email before the event.','LOCATION:Online','END:VEVENT','END:VCALENDAR'].join('\r\n');
  }
  window.OHWebinar = { start: start, len: LEN, parts: parts, ics: ics, utc: z,
    icsHref: function(t){ return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(t)); } };

  // rewrite the placeholder date wherever it is written
  var RX = /\b(Dec(?:ember)?)(\.?) 19\b(,? 2026)?/g, TEST = /\bDec(?:ember)?\.? 19\b/;
  function fix(str){
    var p = parts();
    return str.replace(RX, function(_, mon, dot, yr){
      var name = mon.length > 3 ? ML[p.m] : MS[p.m];
      return name + (mon.length > 3 ? '' : dot) + ' ' + p.d + (yr ? yr.replace('2026', String(p.y)) : '');
    });
  }
  var ATTRS = ['value', 'content', 'title', 'aria-label', 'placeholder', 'alt'];
  function fixEl(el){
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute && el.getAttribute(ATTRS[i]);
      if (v && TEST.test(v)) { var nv = fix(v); el.setAttribute(ATTRS[i], nv); if (ATTRS[i] === 'value' && 'value' in el) el.value = nv; }
    }
    if (el.tagName === 'A') { var h = el.getAttribute('href') || ''; if (/onehudl-masterclass\.ics$/.test(h)) { el.setAttribute('href', OHWebinar.icsHref()); el.setAttribute('data-oh-ics', h); } }
  }
  function walk(root){
    if (!root) return;
    if (root.nodeType === 3) { if (TEST.test(root.nodeValue)) root.nodeValue = fix(root.nodeValue); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) { if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return; fixEl(root); }
    var tw = document.createTreeWalker(root, 5 /* elements + text */, null), n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { if (TEST.test(n.nodeValue) && !/^(SCRIPT|STYLE)$/.test(n.parentNode && n.parentNode.tagName)) n.nodeValue = fix(n.nodeValue); }
      else fixEl(n);
    }
  }
  function head(){
    if (TEST.test(document.title)) document.title = fix(document.title);
    var m = document.querySelectorAll('meta[content]'); for (var i = 0; i < m.length; i++) fixEl(m[i]);
  }
  var queued = [], raf = 0;
  function flush(){ raf = 0; var q = queued; queued = []; for (var i = 0; i < q.length; i++) walk(q[i]); head(); }
  function queue(n){ queued.push(n); if (!raf) raf = (window.requestAnimationFrame || setTimeout)(flush); }
  function boot(){
    walk(document.body); head();
    try {
      new MutationObserver(function(list){
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r.type === 'characterData') { if (TEST.test(r.target.nodeValue)) queue(r.target); }
          else if (r.type === 'attributes') { var v = r.target.getAttribute(r.attributeName) || ''; if (TEST.test(v) || (r.attributeName === 'href' && /onehudl-masterclass\.ics$/.test(v))) queue(r.target); }
          else for (var j = 0; j < r.addedNodes.length; j++) queue(r.addedNodes[j]);
        }
      }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['href']) });
    } catch (e) {}
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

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

/* ===== Phone & tablet layout =====
   Restored from OneHudl-Website02 (site-polish.js: mobileApp, heroCtasStack, dayScrollRail), which the FINAL 1.1 export left out.
   Adapted to the FINAL markup: the SiteHeader component brings its own menu button and panel. ===== */
;(function mobileApp(){
  /* Phone layout (≤760px): app look – compact header, frosted bottom tab bar, card stacks become swipe carousels with dots,
     long letters fold behind "Read more", secondary bits hidden. Light and dark. Sizes in even whole pixels. */
  var MQ=window.matchMedia('(max-width:760px)');
  var ID='#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp#mapp';
  var P='html.m-app:is(html,'+ID+') ';
  var D='html.m-app:is(html,'+ID+') :where([data-theme="dark"]) ';
  var PO='html.m-app.m-menu-open:is(html,'+ID+') ';
  var css=[
    /* page */
    P+'body{overflow-x:clip !important;padding-bottom:0 !important}',
    P+'a.annshine{display:none !important}',
    /* header: logo + one pill */
    /* header: round mark only, a small demo pill and a menu button (no floating tab bar) */
    P+'header.v3head{border-bottom:1px solid rgba(16,22,40,.06) !important}',
    D+'header.v3head, '+P+'[data-theme="dark"] header.v3head{border-bottom-color:rgba(255,255,255,.08) !important}',
    P+'.m-mbtn{position:absolute;top:10px;right:16px;width:36px;height:36px;border-radius:1000px;border:1px solid rgba(16,22,40,.12);background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;color:var(--ink,#101628);-webkit-tap-highlight-color:transparent}',
    D+'.m-mbtn, '+P+'[data-theme="dark"] .m-mbtn{border-color:rgba(255,255,255,.16);color:#f2f4f7}',
    P+'.m-mbtn i{position:absolute;left:12px;right:12px;height:2px;border-radius:2px;background:currentColor;transition:transform .35s cubic-bezier(.2,.9,.25,1),top .35s cubic-bezier(.2,.9,.25,1)}',
    P+'.m-mbtn i:first-child{top:13px}',P+'.m-mbtn i:last-child{top:19px}',P+'.m-mbtn i{left:11px !important;right:11px !important}',
    PO+'.m-mbtn i:first-child{top:16px;transform:rotate(45deg)}',PO+'.m-mbtn i:last-child{top:16px;transform:rotate(-45deg)}',
    /* full-screen menu sheet */
    P+'.m-menu{position:fixed;left:0;right:0;bottom:0;top:var(--m-top,56px);z-index:49;display:flex;flex-direction:column;padding:8px 16px calc(16px + env(safe-area-inset-bottom));background:var(--oh-page,#f5f7fa);opacity:0;visibility:hidden;transform:translateY(-8px);transition:opacity .25s ease,transform .35s cubic-bezier(.2,.9,.25,1),visibility 0s linear .35s;overflow-y:auto}',
    PO+'.m-menu{opacity:1;visibility:visible;transform:none;transition:opacity .25s ease,transform .35s cubic-bezier(.2,.9,.25,1)}',
    D+'.m-menu, '+P+'[data-theme="dark"] .m-menu{background:var(--oh-page,#0b0d11)}',
    PO+'body{overflow:hidden !important}',
    PO+'header.v3head{background:var(--oh-page,#f5f7fa) !important;-webkit-backdrop-filter:none !important;backdrop-filter:none !important}',
    'html.m-app.m-menu-open:is(html,'+ID+') :where([data-theme="dark"]) header.v3head{background:var(--oh-page,#0b0d11) !important}',
    P+'.proofgrid > *{min-height:0 !important;gap:20px !important;padding:24px !important}',
    P+'.proofgrid .fnum{font-size:48px !important}',
    P+'.m-menu a.m-row{display:flex;align-items:center;justify-content:space-between;height:52px;border-bottom:1px solid rgba(16,22,40,.08);font-size:18px;font-weight:500;letter-spacing:-.02em;color:var(--ink,#101628);text-decoration:none}',
    D+'.m-menu a.m-row, '+P+'[data-theme="dark"] .m-menu a.m-row{border-bottom-color:rgba(255,255,255,.08);color:#f2f4f7}',
    P+'.m-menu a.m-row .ms{font-size:20px;opacity:.4}',
    P+'.m-menu a.m-row[aria-current="page"]{color:#2B4FD8}',P+'.m-menu a.m-row[aria-current="page"] .ms{opacity:1}',
    D+'.m-menu a.m-row[aria-current="page"], '+P+'[data-theme="dark"] .m-menu a.m-row[aria-current="page"]{color:#8EA6FF}',
    P+'.m-menu .m-eyebrow{margin:16px 0 4px;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#7d879a}',
    P+'.m-menu .m-foot{margin-top:auto;padding-top:24px;display:flex;flex-direction:column;gap:8px}',
    P+'.m-menu .m-foot a{display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:14px;font-size:15px;font-weight:600;text-decoration:none}',
    P+'.m-menu .m-foot a.m-cta{background:#2B4FD8;color:#ffffff}',
    P+'.m-menu .m-foot a.m-sec{border:1px solid rgba(16,22,40,.12);color:var(--ink,#101628)}',
    D+'.m-menu .m-foot a.m-sec, '+P+'[data-theme="dark"] .m-menu .m-foot a.m-sec{border-color:rgba(255,255,255,.16);color:#f2f4f7}',
    P+'.m-menu .m-copy{margin-top:16px;font-size:12px;color:#7d879a;text-align:center}',
    /* rhythm + type */
    P+'section{padding-top:32px !important;padding-bottom:32px !important;margin-top:0 !important;margin-bottom:0 !important;scroll-margin-top:64px !important}',
    P+'footer{margin-top:0 !important}',P+'#platform > .rv-scale{margin:0 !important;border-radius:0 !important}',
    P+'#hero2 > :not([data-seq]):not(:has([data-seq])){display:none !important}',
    P+'.proofgrid > *{justify-content:flex-start !important}',P+'.sp-strip{display:none !important}',
    P+'main > section:first-of-type, '+P+'section:first-of-type{padding-top:20px !important}',
    P+'h1{font-size:30px !important;line-height:1.08 !important;letter-spacing:-.03em !important}',
    P+'h2{font-size:24px !important;line-height:1.14 !important;letter-spacing:-.025em !important}',
    P+'h3{font-size:16px !important;line-height:1.3 !important}',
    P+'section p:not(.rlq):not([style*="DM Serif"]){font-size:14px !important;line-height:1.5 !important}',
    P+'section p.rlq{font-size:20px !important;line-height:1.2 !important}',
    P+'[data-wheel-band]{height:220px !important;margin-top:-56px !important;margin-bottom:-24px !important}',
    P+'.eyepill{font-size:10px !important;padding:4px 8px !important;letter-spacing:.12em !important}',
    P+'[style*="calc(100% - 44px)"], '+P+'[style*="calc(100% - 48px)"], '+P+'[style*="calc(100% - 40px)"]{width:calc(100% - 32px) !important}',
    P+'section :is([style*="margin-top:48px"],[style*="margin-top: 48px"],[style*="margin-top:40px"],[style*="margin-top: 40px"]){margin-top:24px !important}',
    /* compaction passes (set from script) */
    P+'.m-pad{padding:20px !important}',
    P+'.m-padx{padding-left:16px !important;padding-right:16px !important}',
    P+'.m-gap{gap:16px !important}',
    P+'.m-left{text-align:left !important}',
    P+'.m-left > :is(p,h1,h2,h3,span){text-align:left !important;margin-left:0 !important;margin-right:0 !important}',
    P+'.m-start{align-items:flex-start !important;justify-content:flex-start !important}',
    /* role / view switchers: one swipe row of compact pills */
    P+'section [role="tablist"]{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;gap:8px !important;margin-left:-16px !important;margin-right:-16px !important;padding:2px 16px 4px !important;scrollbar-width:none !important;grid-template-columns:none !important}',
    P+'section [role="tablist"]::-webkit-scrollbar{display:none}',
    P+'section [role="tablist"] > [role="tab"], '+P+'section [role="tablist"] > * > [role="tab"]{flex:0 0 auto !important;width:auto !important;padding:6px 14px 6px 6px !important;gap:8px !important;border-radius:14px !important;transform:none !important}',
    P+'section [role="tab"] > span:first-child{width:28px !important;height:28px !important;border-radius:9px !important}',
    P+'section [role="tab"] > span:first-child .ms{font-size:16px !important}',
    P+'section [role="tab"] strong{font-size:14px !important;white-space:nowrap !important}',
    P+'section [role="tab"] .v2muted, '+P+'section [role="tab"] > .ms:last-child{display:none !important}',
    P+'section :is([style*="margin-top:72px"],[style*="margin-top: 72px"],[style*="margin-top:64px"],[style*="margin-top: 64px"],[style*="margin-top:56px"],[style*="margin-top: 56px"]){margin-top:32px !important}',
    P+'.m-hide{display:none !important}',
    P+'#hero2 div.v3line:is([style*="max-width:820px"],[style*="max-width: 820px"]){flex-wrap:nowrap !important;gap:0 !important;margin-top:28px !important;padding-top:16px !important}',
    P+'#hero2 div.v3line:is([style*="max-width:820px"],[style*="max-width: 820px"]) > span{flex:1 1 0 !important;min-width:0 !important;padding:0 6px !important;text-align:center}',
    P+'#hero2 div.v3line:is([style*="max-width:820px"],[style*="max-width: 820px"]) .fnum{font-size:18px !important}',
    P+'#hero2 div.v3line:is([style*="max-width:820px"],[style*="max-width: 820px"]) .v2muted{font-size:12px !important;line-height:1.3 !important}',
    P+'#hero2 .ctaprimary, '+P+'#hero2 .v3ghost{height:48px !important;flex:1 1 0 !important;justify-content:center !important;padding:0 14px !important}',
    /* swipe carousels */
    P+'.m-car{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;align-items:stretch !important;overflow-x:auto !important;overflow-y:hidden !important;scroll-snap-type:x mandatory !important;scroll-padding-inline:var(--m-bleed,0px) !important;gap:12px !important;grid-template-columns:none !important;margin-left:calc(var(--m-bleed,0px) * -1) !important;margin-right:calc(var(--m-bleed,0px) * -1) !important;padding:4px var(--m-bleed,0px) 8px !important;scrollbar-width:none !important;-webkit-overflow-scrolling:touch;max-height:none !important;-webkit-mask-image:none !important;mask-image:none !important;transform:none !important}',
    P+'.m-car::-webkit-scrollbar{display:none !important}',
    P+'.m-card{flex:0 0 82% !important;width:82% !important;max-width:82% !important;min-width:0 !important;min-height:0 !important;margin:0 !important;scroll-snap-align:start !important;scroll-snap-stop:always;transform:none !important}',
    P+'.m-car.m-few > .m-card, '+P+'.m-car.m-few .m-card{flex-basis:82% !important}',
    P+'.m-dots{display:flex;justify-content:center;gap:6px;margin:12px 0 0;height:8px}',
    P+'.m-dots i{display:block;width:6px;height:6px;border-radius:1000px;background:rgba(16,22,40,.18);transition:width .3s cubic-bezier(.2,.9,.25,1),background .3s ease}',
    P+'.m-dots i.on{width:18px;background:#2B4FD8}',
    D+'.m-dots i{background:rgba(255,255,255,.22)}',
    D+'.m-dots i.on{background:#8EA6FF}',
    /* long letters fold */
    P+'.m-clamp{position:relative !important;max-height:440px !important;overflow:hidden !important;-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent) !important;mask-image:linear-gradient(180deg,#000 70%,transparent) !important}',
    P+'.m-clamp.m-open{max-height:none !important;-webkit-mask-image:none !important;mask-image:none !important}',
    P+'.m-more{display:inline-flex;align-items:center;gap:6px;margin:12px 0 0;height:40px;padding:0 16px;border-radius:1000px;border:1px solid rgba(16,22,40,.14);background:transparent;font:600 14px/1 inherit;font-family:inherit;color:#2B4FD8;cursor:pointer}',
    D+'.m-more{border-color:rgba(255,255,255,.18);color:#8EA6FF}',
    /* pick-lists (What you'll learn, Inside the platform): rows become a swipe row of pills above their panel */
    P+'.m-pills{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;gap:8px !important;overflow-x:auto !important;scroll-snap-type:x proximity;margin:0 calc(var(--m-bleed,22px) * -1) 16px !important;padding:2px var(--m-bleed,22px) 4px !important;scrollbar-width:none !important;align-self:stretch !important;flex:0 0 auto !important;min-height:0 !important;height:auto !important}',
    P+'.m-pills::-webkit-scrollbar{display:none}',
    P+'.m-pills button.sp-lrow{flex:0 0 auto !important;display:inline-flex !important;align-items:center !important;gap:8px !important;padding:10px 16px !important;border:1px solid rgba(16,22,40,.1) !important;border-radius:1000px !important;opacity:1 !important;scroll-snap-align:start;background:rgba(255,255,255,.6) !important;min-height:0 !important;height:auto !important}',
    P+'.m-pills button.sp-lrow > span:first-child, '+P+'.m-pills button.sp-lrow > span:nth-child(4), '+P+'.m-pills button.sp-lrow > span:nth-child(3) > span{display:none !important}',
    P+'.m-pills button.sp-lrow > span:nth-child(2){font-size:14px !important;line-height:1 !important}',
    P+'.m-pills button.sp-lrow > span:nth-child(3){display:block !important}',
    P+'.m-pills button.sp-lrow > span:nth-child(3) > strong{font-size:14px !important;line-height:1.2 !important;white-space:nowrap !important;letter-spacing:-.01em !important}',
    P+'.m-pills button.sp-lrow.sp-act{background:rgba(43,79,216,.08) !important;border-color:rgba(43,79,216,.35) !important}',
    D+'.m-pills button.sp-lrow{background:rgba(255,255,255,.04) !important;border-color:rgba(255,255,255,.12) !important}',
    D+'.m-pills button.sp-lrow.sp-act{background:rgba(142,166,255,.12) !important;border-color:rgba(142,166,255,.4) !important}',
    /* module directory: compact two-column tiles */
    P+'.m-rows2{display:grid !important;grid-auto-flow:column !important;grid-template-rows:repeat(2,auto) !important;grid-template-columns:none !important;grid-auto-columns:76% !important;gap:8px !important;overflow-x:auto !important;scroll-snap-type:x mandatory !important;margin-left:-16px !important;margin-right:-16px !important;padding:4px 16px 8px !important;scroll-padding-inline:16px !important;scrollbar-width:none !important;max-width:none !important}',
    P+'.m-rows2::-webkit-scrollbar{display:none}',
    P+'.m-rows2.m-see2{grid-auto-columns:46% !important;margin:0 -16px !important}',P+'.m-see2 > *{padding:10px !important;grid-template-columns:none !important;display:flex !important;align-items:center !important;gap:8px !important}',P+'.m-see2 .m-desc{display:none !important}',P+'.m-see2 .m-num{display:none !important}',P+'#see [data-see-grid]{background:none !important;border:0 !important;box-shadow:none !important;border-radius:0 !important}',
    P+'.m-rows2 > *{scroll-snap-align:start !important;min-width:0 !important;padding:10px 12px 10px 10px !important;grid-template-columns:40px minmax(0,1fr) !important;gap:10px !important}',
    P+'.m-rows2 > * p, '+P+'.m-rows2 > * span:not(.ms){font-size:12px !important;line-height:1.35 !important}',
    P+'.m-rows2 > * :is(strong,h3,h4){font-size:14px !important}',
    P+'.m-grid2{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:8px !important}',
    P+'.m-grid2 > *{padding:12px !important;gap:10px !important;min-width:0 !important;margin:0 !important}',
    P+'.m-grid2 > * :is(p,span):not(:first-child):not(.ms){font-size:12px !important}',
    P+'.m-grid2 .m-desc{display:none !important}',
    /* footer strip + closing stage */
    P+'.sp-strip .sps-v, '+P+'.sp-strip .sps-sep{display:none !important}',
    P+'.sp-strip > div{flex-wrap:wrap !important;justify-content:space-between !important;gap:8px 16px !important}',
    P+'.sp-strip .sps-side{gap:8px !important;flex-wrap:wrap !important}',
    P+'footer > div > div[data-seq]{padding:64px 0 40px !important}',
    /* PMS comparison: keep the need + the OneHudl column, drop the three middle columns */
    P+'.onescroll{padding:24px 0 32px !important;overflow:visible !important}',
    P+'.onegrid{min-width:0 !important;grid-template-columns:minmax(0,1fr) 132px !important}',
    P+'.onegrid > :is([style*="grid-column:2;"],[style*="grid-column: 2;"],[style*="grid-column:3;"],[style*="grid-column: 3;"],[style*="grid-column:4;"],[style*="grid-column: 4;"]){display:none !important}',
    P+'.onegrid > :is([style*="grid-column:5"],[style*="grid-column: 5"]){grid-column:2 !important}',
    P+'.onegrid > .m-c0{display:none !important}',P+'.onegrid > .m-c5{grid-column:2 !important}',P+'.onegrid > .m-c5:not([aria-hidden]){padding-left:16px !important;padding-right:12px !important}',P+'.onegrid > .m-c1{padding-right:12px !important}',
    P+'.onegrid > :is([style*="grid-column:5"],[style*="grid-column: 5"]):not([aria-hidden]){padding-left:16px !important;padding-right:12px !important}',
    P+'.onegrid > :is([style*="grid-column:1;"],[style*="grid-column: 1;"]){padding-right:12px !important}',
    /* founder letter on Webinar: photo first and compact, not sticky; letter folded after chapter one */
    P+'#founder .m-unstick{position:static !important;max-width:none !important;flex:1 1 100% !important;margin-bottom:24px !important}',
    P+'#founder .syl-card{aspect-ratio:16/11 !important;border-radius:24px !important}',
    P+'#founder .syl-card img{object-position:50% 24% !important}',
    P+'#founder .m-rest{display:none !important}',
    P+'#founder .m-open > .m-rest{display:flex !important}',
    P+'#founder .m-letter > [data-reveal]{padding:16px 0 24px !important}',
    /* a card split into stacked panels (the 7-day plan): panels become swipe cards */
    P+'.m-car.m-seg > .m-card{border-radius:24px !important;box-shadow:inset 0 0 0 1px rgba(16,22,40,.08) !important;overflow:hidden !important}',
    D+'.m-car.m-seg > .m-card{box-shadow:inset 0 0 0 1px rgba(255,255,255,.1) !important}',
    P+'.m-car.m-seg{background:transparent !important;box-shadow:none !important;border:0 !important;border-radius:0 !important}',
    /* Contact: headline, then the form, then the FAQ */
    P+'#contact > div{grid-template-columns:minmax(0,1fr) !important;row-gap:0 !important}',
    P+'#contact > div > [data-seq]{display:contents !important}',
    P+'#contact > div > [data-seq] > *{opacity:1 !important;transform:none !important;filter:none !important;visibility:visible !important}',
    P+'#contact > div > [data-seq] > .eyepill{justify-self:start !important}',
    P+'#contact > div > .rv-scale{order:1 !important;position:static !important;max-width:none !important;justify-self:stretch !important;margin-top:24px !important}',
    P+'#contact #faq{order:2 !important;margin-top:40px !important}',
    /* testimonial cards: tighter type */
    P+'#results figure{padding:20px !important;gap:16px !important}',
    P+'#results figcaption strong{font-size:14px !important;line-height:1.25 !important}',
    P+'#results figcaption > span:last-child > span:first-child{flex-wrap:wrap !important;row-gap:4px !important}',
    P+'#results blockquote{font-size:16px !important;line-height:1.5 !important}',
    P+'#results .fnum{font-size:40px !important}',
    /* Webinar walkthrough: ten views as tiles */
    P+'#see .m-grid2{padding:8px !important}',
    P+'#see .m-grid2 > *{border:0 !important;border-radius:16px !important;background:rgba(16,22,40,.03) !important;align-items:center !important}',
    D+'#see .m-grid2 > *{background:rgba(255,255,255,.04) !important}',
    P+'#see .m-grid2 > * :is(span,strong,h3,h4):not(.ms){font-size:14px !important;line-height:1.25 !important;letter-spacing:-.01em !important}',
    P+'.m-grid2 .m-num{display:none !important}',
    P+'[data-wk-grid].m-car > .m-card{border-left:0 !important}',P+'[data-wk-grid].m-car > .m-card:not(:last-child){background:rgba(255,255,255,.6) !important}',
    D+'[data-wk-grid].m-car > .m-card:not(:last-child){background:rgba(255,255,255,.04) !important}',
    P+'[data-wk-grid].m-car + .m-dots{margin:4px 0 16px !important}',
    P+':is(form,.wcard) h2{font-size:24px !important;line-height:1.15 !important}',
    /* graphics are left out on a phone: product mocks, big photos, video placeholders, decorative icon tiles */
    P+'.m-gfx, '+P+'.m-ico{display:none !important}',
    P+'.m-noico.m-noico{grid-template-columns:minmax(0,1fr) !important}',
    P+'.m-fitgfx.m-fitgfx, '+P+'.m-fitgfx.m-fitgfx > *{height:auto !important;min-height:0 !important;max-height:none !important;aspect-ratio:auto !important}',
    P+'.m-fitgfx.m-fitgfx > *{justify-content:flex-start !important}',
    P+'.m-fitup.m-fitup{height:auto !important;min-height:0 !important;max-height:none !important}',
    P+'.m-fitgfx.m-fitgfx{grid-template-columns:minmax(0,1fr) !important;grid-template-rows:auto !important}',
    P+'.m-noico.m-noico > *{grid-column:auto !important}',
    /* footer: brand, socials and legal only */
    P+'.sp-foot .m-fcols{display:none !important}',
    P+'.sp-foot{border-radius:24px 24px 0 0 !important}',
    /* ===== mobile first: calm, short, fast ===== */
    /* no motion: every reveal is simply there, nothing animates while you scroll */
    P+'*, '+P+'*::before, '+P+'*::after{animation:none !important;transition-duration:0s !important;transition-delay:0s !important}',
    P+'*{-webkit-backdrop-filter:none !important;backdrop-filter:none !important}',
    P+':is([data-reveal],.reveal,.rv-scale,[data-seq],[data-seq] > *,.dayitem,.mmcol){opacity:1 !important;transform:none !important;filter:none !important;clip-path:none !important;translate:none !important;scale:none !important}',
    P+'.sr-veil, '+P+'section canvas, '+P+'.sp-pm, '+P+'[data-wheel-band], '+P+'.glassmark, '+P+'.herologo{display:none !important}',
    P+'.sr-open{clip-path:none !important}',
    P+'section :is(span,div)[aria-hidden="true"]:is([style*="blur("],[style*="position:absolute"],[style*="position: absolute"]):not(.ms):not(:has(*)){display:none !important}',
    P+'section > div[aria-hidden="true"]{display:none !important}',
    P+'header.v3head{background:var(--oh-page,#f5f7fa) !important}',
    D+'header.v3head, '+P+'[data-theme="dark"] header.v3head{background:var(--oh-page,#0b0d11) !important}',
    /* the menu keeps its own short motion */
    P+'.m-menu{transition-duration:.25s,.3s,0s !important}',P+'.m-mbtn i{transition-duration:.3s !important}',
    /* one button size on a phone */
    P+'section :is(a.ctaprimary,a.v3ghost,a.ctawhite,button.ctaprimary), '+P+'footer a.ctaprimary, '+P+'form button[type="submit"], '+P+'.wcard a.ctaprimary, '+P+'.wcard button{height:44px !important;min-height:0 !important;padding:0 18px !important;font-size:14px !important;gap:6px !important;border-radius:1000px !important}',
    P+'section :is(a.ctaprimary,a.v3ghost,a.ctawhite,button) .ms, '+P+'footer a.ctaprimary .ms{font-size:16px !important}',
    P+'#hero2 .ctaprimary, '+P+'#hero2 .v3ghost{height:44px !important;font-size:14px !important}',
    P+'.m-fs{font-size:28px !important;line-height:1.1 !important;letter-spacing:-.02em !important}',
    P+'.m-fs2{font-size:20px !important;line-height:1.2 !important}',P+'footer h2{font-size:24px !important}',P+'.proofgrid.m-car{align-items:flex-start !important}',
    P+'#hero2 .fnum{font-size:16px !important}',P+'#hero2 .v3line .v2muted{font-size:11px !important}',P+'#hero2 p.v2muted{font-size:15px !important}',
    P+'.proofgrid .fnum{font-size:36px !important}',
    P+'#video .rv-scale{max-width:100% !important}',
    P+'#video .rv-scale span:has(> .ms), '+P+'#video .rv-scale [style*="width:104px"], '+P+'#video .rv-scale [style*="width: 104px"]{width:56px !important;height:56px !important;min-width:0 !important}',
    P+'#video .rv-scale .ms{font-size:24px !important}',
    P+'#video .rv-scale :is(strong,h3,span){font-size:14px !important}',
    /* closing banner + footer: one compact block */
    P+'footer > div:first-child{padding:32px 16px !important;min-height:0 !important}',
    P+'footer h2{font-size:22px !important;line-height:1.15 !important}',
    P+'footer p{font-size:14px !important;line-height:1.5 !important;max-width:34ch !important;margin-left:auto !important;margin-right:auto !important}',
    P+'footer :is(.m-fs2){font-size:16px !important;line-height:1.3 !important}',
    P+'footer .eyepill, '+P+'footer [class*="eyepill"]{font-size:10px !important}',
    P+'.m-fs2 + div, '+P+'footer .m-mt{margin-top:16px !important}',
    P+'header.v3head{top:0 !important}',
    P+'.m-band{padding-top:28px !important;padding-bottom:28px !important;min-height:0 !important}',
    P+'.m-band .eyepill{display:none !important}',
    P+'.m-band h2{margin-top:0 !important}',
    P+'.m-band p{margin-top:8px !important}',
    P+'.m-band a.ctaprimary{margin-top:16px !important}',
    P+'#one a.ctaprimary{display:none !important}',
    P+'.proofgrid > :nth-child(3){display:none !important}',
    /* cut what a phone does not need */
    P+'section.nextpage{display:none !important}',
    P+'#hero2 .v5fl, '+P+'#hero2 .rv-scale, '+P+'#hero2 > div:has(> .v5fl){display:none !important}',
    P+'#hero2{padding-bottom:32px !important;min-height:0 !important}',
    P+'#hero2 div:has(.v5fl):not(:has([data-seq])){display:none !important}',
    P+'.m-pady{padding-top:24px !important;padding-bottom:24px !important}',
    P+'.m-mt{margin-top:24px !important}',P+'.m-mb{margin-bottom:24px !important}',
    P+'#alongside > div > div[data-seq]:first-child{display:none !important}',
    P+'#alongside .mcard{padding:0 !important;background:none !important;border:0 !important;box-shadow:none !important}',
    P+'#alongside .mcard > :not(.mtotal){display:none !important}',
    P+'#alongside .mcard .mtotal{margin:0 !important}',
    P+'#roles .rv-scale div:has(> .tr), '+P+'#roles .rv-scale div:has(> .kb){display:none !important}',
    P+'#modules .rv-scale, '+P+'#modules div[data-reveal]:has(> .modmap), '+P+'#modules .modmap{display:none !important}',
    P+'#one .onescroll{display:none !important}',
    P+'#learn .rv-scale{display:none !important}',
    P+'#founder .rv-scale:has(.syl-card){display:none !important}',
    P+'#results [data-tcol]{display:contents !important}',
    P+'.m-tcar{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;overflow-x:auto !important;overflow-y:hidden !important;scroll-snap-type:x mandatory !important;gap:12px !important;margin:0 -16px !important;padding:4px 16px 8px !important;scroll-padding-inline:16px !important;grid-template-columns:none !important;max-height:none !important;height:auto !important;-webkit-mask-image:none !important;mask-image:none !important;scrollbar-width:none !important;align-items:stretch !important}',
    P+'.m-tcar::-webkit-scrollbar{display:none}',
    P+'.m-tcar figure{flex:0 0 84% !important;width:84% !important;max-width:84% !important;margin:0 !important;scroll-snap-align:start !important;padding:20px !important;gap:14px !important}',
    P+'.m-tcar figure blockquote{font-size:15px !important;line-height:1.5 !important}',
    P+'#founder .m-letter:not(.m-open):has(> .m-more) > [data-reveal]:not(.m-rest){max-height:220px !important;overflow:hidden !important;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent) !important;mask-image:linear-gradient(180deg,#000 55%,transparent) !important}',
    P+'header.v3head .logomark path{opacity:1 !important;transform:none !important}',
    P+'header.v3head .logomark .lg-a{fill:#2B4FD8 !important}',P+'header.v3head .logomark .lg-b{fill:#101628 !important}',
    D+'header.v3head .logomark .lg-a, '+P+'[data-theme="dark"] header.v3head .logomark .lg-a{fill:#8EA6FF !important}',D+'header.v3head .logomark .lg-b, '+P+'[data-theme="dark"] header.v3head .logomark .lg-b{fill:#e8ecff !important}',
    /* list rows (Inside the platform, What you will learn) read as a short list */
    P+'.m-list button.sp-lrow{padding:14px 0 !important;opacity:1 !important}',
    P+'.m-list button.sp-lrow > span:first-child{display:none !important}',
    '.m-dots,.m-more{display:none}',
    P+'.m-more{display:inline-flex}',
    P+'.m-tabs{display:none !important}',
    /* FINAL 1.1 header (SiteHeader component): round mark, a small demo pill, the menu button */
    P+'[data-h="hd2"] > span:is([data-h="hd20"],[data-h="hd22"]){display:block !important;white-space:nowrap !important}',P+'[data-h="hd2"]{min-width:0 !important}',
    P+'[data-h="hd2"] svg{width:28px !important;height:28px !important}',
    P+'[data-h="hd1"]{height:56px !important;min-height:56px !important;width:calc(100% - 32px) !important}',
    P+'[data-h="hd0"]{min-height:56px !important}',
    P+'[data-h="hd26"]{gap:8px !important}',
    /* the Request a Demo pill stays out of the phone header: it is the big button in the menu */
    P+'[data-h="hd30"]{display:none !important}',
    P+'[data-h="hd30"] .ms{display:none !important}',
    P+'.oh-burger{width:36px !important;height:36px !important}',
    /* the menu panel and burger keep their own short motion */
    P+'.oh-mnav{animation:ohMnav .25s cubic-bezier(.2,.9,.25,1) both !important}',
    P+'.oh-burger :is(path,line,rect,svg,span){transition-duration:.3s !important}',
    /* one button size on a phone (buttons found by look, FINAL markup has no button classes) */
    P+'.m-btn{height:44px !important;min-height:0 !important;padding-top:0 !important;padding-bottom:0 !important;font-size:14px !important;gap:6px !important;border-radius:1000px !important}',
    P+'.m-btn .ms{font-size:16px !important}',
    P+'.m-cgrid{grid-template-columns:minmax(0,1fr) !important;row-gap:0 !important}',
    P+'.m-cgrid > .m-ccol{display:contents !important}',
    P+'.m-cgrid > .m-ccol > *{opacity:1 !important;transform:none !important;filter:none !important;visibility:visible !important}',
    P+'.m-cgrid > .m-cform{order:1 !important;position:static !important;max-width:none !important;justify-self:stretch !important;margin-top:24px !important}',
    P+'.m-cgrid .m-cfaq{order:2 !important;margin-top:40px !important}',
    /* footer: brand, socials and legal only */
    P+'[data-h="sf41"]{grid-template-columns:minmax(0,1fr) !important}',
    P+'[data-h="sf41"] > :not(:last-child){display:none !important}'
  ].join('\n');
  var st=document.createElement('style');st.setAttribute('data-sp','mobileapp');st.textContent=css;document.head.appendChild(st);


  var MARKS=[],MW=new WeakMap();
  function rec(el){var r=MW.get(el);if(!r){r={c:[],s:{}};MW.set(el,r);MARKS.push(el)}return r}
  function mk(el){var r=rec(el);for(var i=1;i<arguments.length;i++){var c=arguments[i];el.classList.add(c);if(r.c.indexOf(c)<0)r.c.push(c)}}
  function mst(el,k,v,pr){var r=rec(el);r.s[k]=[v,pr||''];el.style.setProperty(k,v,pr||'')}
  function reapply(){var dead=0;MARKS.forEach(function(el){if(!el.isConnected){dead++;return}var r=MW.get(el);r.c.forEach(function(c){if(!el.classList.contains(c))el.classList.add(c)});for(var k in r.s){if(el.style.getPropertyValue(k)!==r.s[k][0]||el.style.getPropertyPriority(k)!==r.s[k][1])el.style.setProperty(k,r.s[k][0],r.s[k][1])}});
    if(dead>40)MARKS=MARKS.filter(function(e){return e.isConnected})}
  var moQ=0;new MutationObserver(function(){if(!moQ&&document.documentElement.classList.contains('m-app'))moQ=requestAnimationFrame(function(){moQ=0;reapply()})}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class','style']});
  function vis(el){var cs=getComputedStyle(el);return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getBoundingClientRect().height>0}
  function kids(el){var out=[];[].forEach.call(el.children,function(c){if(/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)||c.classList.contains('m-dots'))return;var d=getComputedStyle(c).display;if(d==='contents'){out=out.concat(kids(c))}else if(d!=='none')out.push(c)});return out}
  function cardLike(el){
    var cs=getComputedStyle(el),r=parseFloat(cs.borderTopLeftRadius)||0;
    var bg=(cs.backgroundColor&&!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor))||cs.backgroundImage!=='none';
    var edge=(parseFloat(cs.borderTopWidth)||0)>0||cs.boxShadow!=='none';
    return r>=10&&(bg||edge)&&el.getBoundingClientRect().height>=88;
  }
  function cardish(el){
    if(cardLike(el))return true;
    /* a wrapper around one card (time chip + card, label + card) counts as that card */
    var h=el.getBoundingClientRect().height;
    return [].some.call(el.children,function(c){return cardLike(c)&&c.getBoundingClientRect().height>=h*.6});
  }
  var SKIP='header,footer,.sp-foot,form,nav,button,.m-tabs,.m-car,.m-tcar,#results,[role="dialog"]';
  function makeCar(el,cards){
    mk(el,'m-car');if(cards.length<=3)mk(el,'m-few');
    cards.forEach(function(c){mk(c,'m-card')});
    var left=el.getBoundingClientRect().left;mst(el,'--m-bleed',(left>4&&left<=32?Math.round(left/2)*2:0)+'px');
    var dots=el.nextElementSibling&&el.nextElementSibling.classList.contains('m-dots')?el.nextElementSibling:null;
    if(!dots){dots=document.createElement('div');dots.className='m-dots';dots.setAttribute('aria-hidden','true');el.parentNode.insertBefore(dots,el.nextSibling)}
    if(dots.children.length!==cards.length){dots.innerHTML=cards.map(function(){return '<i></i>'}).join('')}
    if(!el.__mScroll){el.__mScroll=true;el.addEventListener('scroll',function(){paint(el)},{passive:true})}
    paint(el);
  }
  function paint(el){
    var dots=el.nextElementSibling;if(!dots||!dots.classList.contains('m-dots'))return;
    var cards=[].slice.call(el.querySelectorAll('.m-card')),x=el.getBoundingClientRect().left,best=0,bd=1e9;
    cards.forEach(function(c,i){var d=Math.abs(c.getBoundingClientRect().left-x-(parseFloat(getComputedStyle(el).paddingLeft)||0));if(d<bd){bd=d;best=i}});
    [].forEach.call(dots.children,function(d,i){d.classList.toggle('on',i===best)});
  }
  function findCars(){
    /* testimonials: three masonry columns become one row of cards */
    [].forEach.call(document.querySelectorAll('#results [data-tcol]'),function(c){var p=c.parentElement;if(p)mst(p,'max-height','none','important')});
    [].forEach.call(document.querySelectorAll('#results button'),function(b){if(/more stories|less/i.test(b.textContent))mk(b,'m-hide')});
    /* the 7-day plan: four panels of one card become swipe cards */
    [].forEach.call(document.querySelectorAll('[data-wk-grid]'),function(g){if(g.classList.contains('m-car'))return;var k=kids(g);if(k.length<3)return;mk(g,'m-seg');makeCar(g,k);mst(g,'--m-bleed','0px');mst(g,'margin','0','important');mst(g,'padding','4px 22px 8px 0','important')});
    [].forEach.call(document.querySelectorAll('main div, main ul, main ol, section div, section ul'),function(el){
      if(el.classList.contains('m-car')||el.closest(SKIP)||el.closest('.m-car'))return;
      if(el.children.length<1)return;
      var k=kids(el);if(k.length<2)return;
      var W=el.getBoundingClientRect().width;if(W<200)return;
      if(k.length>=3&&cardLike(el)&&k.every(function(c,i){var r=c.getBoundingClientRect();return r.height>=150&&r.width>=W*.9&&(!i||r.top>=k[i-1].getBoundingClientRect().bottom-6)})&&!k.every(cardish)){mk(el,'m-seg');makeCar(el,k);return}
      for(var i=0;i<k.length;i++){if(!cardish(k[i]))return;if(k[i].getBoundingClientRect().width<W*.7)return;if(i&&k[i].getBoundingClientRect().top<k[i-1].getBoundingClientRect().bottom-6)return}
      if(k.length===2&&(k[0].getBoundingClientRect().height<140||k[1].getBoundingClientRect().height<140))return;
      makeCar(el,k);
    });
    [].forEach.call(document.querySelectorAll('.m-car'),function(el){var k=kids(el).filter(function(c){return !c.classList.contains('m-dots')});k.forEach(function(c){mk(c,'m-card')});var dots=el.nextElementSibling;if(!dots||!dots.classList.contains('m-dots'))makeCar(el,k)});
  }
  function clampLetters(){
    /* Sylvia's letter: first chapter visible, the rest behind "Read the full letter" */
    var fs=document.querySelector('#founder');if(!fs)return;
    [].forEach.call(fs.querySelectorAll('div'),function(d){if(getComputedStyle(d).position==='sticky')mk(d,'m-unstick')});
    var col=null,best=0;[].forEach.call(fs.querySelectorAll('div'),function(d){var n=[].filter.call(d.children,function(c){return c.hasAttribute('data-reveal')}).length;if(n>best){best=n;col=d}});
    if(!col)return;
    var secs=[].filter.call(col.children,function(c){return c.hasAttribute('data-reveal')});
    if(secs.length<2)return;mk(col,'m-letter');
    secs.forEach(function(c,i){if(i>0)mk(c,'m-rest')});
    if(col.querySelector(':scope > .m-more'))return;
    var b=document.createElement('button');b.type='button';b.className='m-more';
    var set=function(){var o=col.classList.contains('m-open');b.innerHTML=(o?'Show less':'Read the full letter')+'<span class="ms" style="font-size:18px">'+(o?'expand_less':'expand_more')+'</span>'};
    b.addEventListener('click',function(){col.classList.toggle('m-open');set()});set();
    secs[0].parentNode.insertBefore(b,secs[0].nextSibling);
  }
  function footer(){
    var f=document.querySelector('.sp-foot');if(!f)return;
    [].forEach.call(f.querySelectorAll('div'),function(d){
      var links=d.querySelectorAll(':scope > a, :scope > div > a, :scope > ul > li > a');
      var txt=[].filter.call(links,function(a){return (a.textContent||'').trim().length>1}).length;if(txt>=3&&d.getBoundingClientRect().width<f.getBoundingClientRect().width*.95&&!d.querySelector('svg.sp-flogo'))mk(d,'m-fcols');
    });
  }
  function pills(){
    [].forEach.call(document.querySelectorAll('button.sp-lrow'),function(b){
      var g=b.parentElement;while(g&&getComputedStyle(g).display==='contents')g=g.parentElement;
      if(!g||g.classList.contains('m-pills')||g.classList.contains('m-list'))return;
      if(g.closest('#learn,#modules')){mk(g,'m-list');return}
      mk(g,'m-pills');var left=g.getBoundingClientRect().left;mst(g,'--m-bleed',(left>4&&left<=32?Math.round(left/2)*2:22)+'px');
    });
  }
  function grid2(){
    /* module directory: two rows that swipe sideways */
    var mc=document.querySelector('.modcard');if(mc&&mc.parentElement&&!mc.parentElement.classList.contains('m-rows2')){var g=mc.parentElement;while(g&&getComputedStyle(g).display==='contents')g=g.parentElement;if(g)mk(g,'m-rows2')}
    [].forEach.call(document.querySelectorAll('#see div'),function(el){
      if(el.classList.contains('m-rows2'))return;
      var k=kids(el);if(k.length<6)return;
      var ok=k.every(function(c){var r=c.getBoundingClientRect();return r.height>=40&&r.height<=150&&c.querySelector('.ms')});
      if(!ok)return;
      el.classList.remove('m-grid2');mk(el,'m-rows2','m-see2');
      k.forEach(function(c){[].forEach.call(c.querySelectorAll('span,p,div'),function(x){if(x.children.length)return;var t=(x.textContent||'').trim();if(t.length>24)mk(x,'m-desc');else if(/^\d{2}$/.test(t))mk(x,'m-num')})});
    });
  }
  var PAGES=[['Home.dc.html','Home'],['Platform.dc.html','Platform'],['Getting-Started.dc.html','Onboarding'],['OneHudl%20Webinar%20Hybrid.dc.html','Webinar'],['Contact.dc.html','Contact']];
  function setOpen(o){
    var H=document.documentElement;if(H.classList.contains('m-menu-open')===o)return;
    var hd=document.querySelector('header.v3head');
    if(o&&hd){var r=hd.getBoundingClientRect();H.style.setProperty('--m-top',Math.max(0,Math.round(r.bottom))+'px')}
    H.classList.toggle('m-menu-open',o);
    var b=document.querySelector('.m-mbtn');if(b){b.setAttribute('aria-expanded',o?'true':'false');b.setAttribute('aria-label',o?'Close menu':'Open menu')}
  }
  function menu(){
    var hd=document.querySelector('header.v3head');if(!hd)return;
    var btn=hd.querySelector(':scope > .m-mbtn');
    if(!btn){btn=document.createElement('button');btn.type='button';btn.className='m-mbtn';btn.setAttribute('aria-label','Open menu');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','m-menu');btn.innerHTML='<i></i><i></i>';
      btn.addEventListener('click',function(){setOpen(!document.documentElement.classList.contains('m-menu-open'))});hd.appendChild(btn)}
    var sh=document.getElementById('m-menu');
    /* the menu mirrors the site's own navigation, and every row hands the tap to the real link, so routing is exactly the site's */
    var links=[].slice.call(hd.querySelectorAll('nav a[href]'));
    if(!sh){sh=document.createElement('div');sh.id='m-menu';sh.className='m-menu';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Menu');
      sh.innerHTML='<div class="m-eyebrow">Menu</div><div class="m-rows"></div><div class="m-foot"><a class="m-cta" href="#"></a><div class="m-copy">ONEHUDL Dental</div></div>';
      sh.addEventListener('click',function(e){
        var a=e.target.closest('a');if(!a)return;e.preventDefault();setOpen(false);
        var h=document.querySelector('header.v3head');if(!h)return;var real=null;
        if(a.classList.contains('m-cta'))real=h.querySelector('a.ctaprimary');
        else{var i=+a.getAttribute('data-i');real=h.querySelectorAll('nav a[href]')[i]}
        if(real)setTimeout(function(){real.click()},60);
      });
      document.addEventListener('keydown',function(e){if(e.key==='Escape')setOpen(false)});
      document.body.appendChild(sh)}
    var rows=sh.querySelector('.m-rows'),sig=links.map(function(l){return l.textContent.trim()+'|'+l.getAttribute('href')+'|'+(l.getAttribute('aria-current')||'')}).join(',');
    if(rows.__sig!==sig){rows.__sig=sig;rows.innerHTML=links.map(function(l,i){return '<a class="m-row" data-i="'+i+'" href="'+l.getAttribute('href')+'"'+(l.getAttribute('aria-current')==='page'?' aria-current="page"':'')+'><span>'+l.textContent.trim()+'</span><span class="ms" aria-hidden="true">arrow_forward</span></a>'}).join('')}
    var cta=hd.querySelector('a.ctaprimary'),c=sh.querySelector('.m-cta'),lbl=cta?(cta.textContent||'').replace(/arrow_outward/g,'').trim():'Request a Demo';
    if(c&&c.textContent!==lbl)c.textContent=lbl||'Request a Demo';
    if(c&&cta&&c.getAttribute('href')!==cta.getAttribute('href'))c.setAttribute('href',cta.getAttribute('href')||'#');
    [].forEach.call(document.querySelectorAll('.m-tabs'),function(t){t.remove()});
  }
  function inCard(el){for(var e=el.parentElement;e&&e.tagName!=='SECTION'&&e!==document.body;e=e.parentElement){if(e.classList.contains('m-card')||e.classList.contains('m-car'))return true;var cs=getComputedStyle(e);if((parseFloat(cs.borderTopLeftRadius)||0)>=12&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&e.getBoundingClientRect().width<window.innerWidth-20)return true}return false}
  function compact(){
    var W=window.innerWidth;
    [].forEach.call(document.querySelectorAll('section *, footer *'),function(el){
      if(el.__mDone||el.closest('header,form,.m-menu,[role="tablist"]'))return;
      if(el.children.length===0)return;
      var cs=getComputedStyle(el);if(cs.display==='inline'||cs.display==='contents')return;
      var pl=parseFloat(cs.paddingLeft)||0,pt=parseFloat(cs.paddingTop)||0,w=el.getBoundingClientRect().width;
      if(w>W*.6&&pl>=28&&pt>=28)mk(el,'m-pad');else if(w>W*.6&&pl>=28)mk(el,'m-padx');
      if((parseFloat(cs.marginTop)||0)>=44)mk(el,'m-mt');if((parseFloat(cs.marginBottom)||0)>=44)mk(el,'m-mb');
      var pb=parseFloat(cs.paddingBottom)||0;if(w>W*.8&&(pt>=48||pb>=48)&&!el.classList.contains('m-pad'))mk(el,'m-pady');
      var g=parseFloat(cs.rowGap)||0,cg=parseFloat(cs.columnGap)||0;if((cs.display.indexOf('flex')>-1||cs.display.indexOf('grid')>-1)&&(g>=28||cg>=28))mk(el,'m-gap');
      el.__mDone=true;
    });
  }
  function fontcap(){
    [].forEach.call(document.querySelectorAll('section *:not(h1):not(h2):not(.ms)'),function(el){if(el.__mf)return;el.__mf=1;if(el.closest('header,.m-menu'))return;var f=parseFloat(getComputedStyle(el).fontSize)||0;if(f>=34)mk(el,'m-fs')});
    [].forEach.call(document.querySelectorAll('footer *:not(.ms)'),function(el){if(el.__mf)return;el.__mf=1;var f=parseFloat(getComputedStyle(el).fontSize)||0;if(f>=24&&!el.closest('h2'))mk(el,'m-fs2')});
  }
  function lefty(){
    /* section heads read left-aligned, like an app: headline, line, action */
    [].forEach.call(document.querySelectorAll('section h1, section h2'),function(h){
      if(h.__mL||h.closest('footer,.sp-foot,.m-menu')||inCard(h))return;h.__mL=true;
      var e=h,sec=h.closest('section');
      for(var k=0;k<4&&e&&e!==sec;k++,e=e.parentElement){
        var cs=getComputedStyle(e);
        if(cs.textAlign==='center')mk(e,'m-left');
        if(cs.display.indexOf('flex')>-1&&cs.flexDirection.indexOf('column')===0&&cs.alignItems==='center')mk(e,'m-start');
        [].forEach.call(e.children,function(c){if(c===h||/^(P|SPAN|DIV)$/.test(c.tagName)&&c.getBoundingClientRect().height<260){var cc=getComputedStyle(c);if(cc.textAlign==='center')mk(c,'m-left');if(cc.display.indexOf('flex')>-1&&cc.justifyContent==='center'&&c.querySelector('a'))mk(c,'m-start');if(c.classList.contains('eyepill')||cc.alignSelf==='center')mst(c,'align-self','flex-start','important')}});
      }
    });
  }
  function grids(){
    [].forEach.call(document.querySelectorAll('.onegrid > *'),function(c){if(c.__mg)return;var g=parseInt(getComputedStyle(c).gridColumnStart,10);if(g>=2&&g<=4)mk(c,'m-c0');else if(g===5)mk(c,'m-c5');else if(g===1)mk(c,'m-c1');c.__mg=1});
  }
  function band(){
    /* the closing banner (a heading outside every section) becomes one tight block */
    var W=window.innerWidth;
    [].forEach.call(document.querySelectorAll('h2'),function(h){
      if(h.__mb||h.closest('section,header,.m-menu'))return;h.__mb=1;
      var best=null;for(var e=h.parentElement;e&&e!==document.body;e=e.parentElement){var cs=getComputedStyle(e);var pt=parseFloat(cs.paddingTop)||0;if(pt>=24&&e.getBoundingClientRect().width>=W-4){best=e;break}}
      if(best)mk(best,'m-band');
      for(var e2=h.parentElement,k=0;e2&&k<3;e2=e2.parentElement,k++){if((parseFloat(getComputedStyle(e2).marginTop)||0)>=20)mst(e2,'margin-top','0','important')}
    });
  }
  function vis(e){if(!e||e.nodeType!==1)return false;var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='absolute'||cs.position==='fixed')return false;var r=e.getBoundingClientRect();return r.height>0}
  function lastVis(e){for(var c=e.lastElementChild;c;c=c.previousElementSibling){if(getComputedStyle(c).display==='contents'){var x=lastVis(c);if(x)return x}else if(vis(c))return c}return null}
  function firstVis(e){for(var c=e.firstElementChild;c;c=c.nextElementSibling){if(getComputedStyle(c).display==='contents'){var x=firstVis(c);if(x)return x}else if(vis(c))return c}return null}
  function trim(){
    /* no dead air: walk the last (and first) visible child of every block in a section or band, and drop leftover height and padding */
    [].forEach.call(document.querySelectorAll('section, .m-band'),function(sec){
      if(getComputedStyle(sec).display==='none')return;
      if(sec.id==='platform'&&document.documentElement.classList.contains('sp-dayrail-on'))return; /* pinned day rail keeps its scroll room */
      var e=sec,k=0;
      while(e&&k<8){if(/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|svg)$/i.test(e.tagName)||e.classList.contains('ctaprimary'))break;var c=lastVis(e);if(!c)break;var r=e.getBoundingClientRect(),rc=c.getBoundingClientRect(),cs=getComputedStyle(e);
        var gap=r.bottom-rc.bottom-(parseFloat(cs.paddingBottom)||0)-(parseFloat(cs.borderBottomWidth)||0);
        if(gap>12&&!c.closest('.m-car,.m-tcar,.m-rows2')){mst(e,'min-height','0','important');if(e!==sec)mst(e,'height','auto','important')}
        if(e!==sec&&(parseFloat(cs.paddingBottom)||0)>28&&!e.classList.contains('m-card'))mst(e,'padding-bottom','20px','important');
        if((parseFloat(getComputedStyle(c).marginBottom)||0)>16)mst(c,'margin-bottom','0','important');
        e=c;k++}
      e=sec;k=0;
      while(e&&k<6){if(/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|svg)$/i.test(e.tagName))break;var f=firstVis(e);if(!f)break;var cs2=getComputedStyle(e);
        if(e!==sec&&(parseFloat(cs2.paddingTop)||0)>28&&!e.classList.contains('m-card'))mst(e,'padding-top','20px','important');
        if((parseFloat(getComputedStyle(f).marginTop)||0)>16)mst(f,'margin-top','0','important');
        e=f;k++}
    });
  }
  function tcar(){var c=document.querySelector('#results [data-tcol]');if(!c)return;var p=c.parentElement;if(p&&!p.classList.contains('m-tcar')){mk(p,'m-tcar');p.classList.remove('m-car')}
    [].forEach.call(document.querySelectorAll('.m-tcar .m-card'),function(x){x.classList.remove('m-card')});var d=p&&p.nextElementSibling;if(d&&d.classList.contains('m-dots'))d.remove()}

  function p0(e){return e.parentElement&&e.parentElement.tagName!=='SECTION'&&e.parentElement.tagName!=='MAIN'}
  function gfx(){
    /* graphics out on a phone: the reader gets the words, the numbers and the next step */
    var mob=document.querySelectorAll('main *, section *');
    [].forEach.call(mob,function(e){
      if(e.classList.contains('m-gfx')||e.classList.contains('m-ico'))return;
      if(e.closest('header,footer,.oh-mnav,.m-gfx,[role="tablist"],[role="tab"],a,button,label,form'))return;
      var inCar=!!e.closest('.m-car,.m-rows2');
      var r=e.getBoundingClientRect();if(!r.width||!r.height)return;
      /* decorative icon tile: a small box that holds only an icon */
      if(r.width>=28&&r.width<=72&&Math.abs(r.width-r.height)<=8&&e.children.length===1&&e.children[0].classList.contains('ms')&&!(e.textContent.replace(e.children[0].textContent,'').trim())){mk(e,'m-ico');var pg=e.parentElement;if(pg&&getComputedStyle(pg).display.indexOf('grid')>-1)mk(pg,'m-noico');return}
      /* a lone decorative icon in front of a line of text */
      if(e.classList.contains('ms')&&e.parentElement&&e.parentElement.children.length>1&&parseFloat(getComputedStyle(e).fontSize)>=18&&!e.closest('.m-ico')){var nx=e.nextElementSibling||e.previousElementSibling;if(nx&&(nx.textContent||'').trim().length>8){mk(e,'m-ico');return}}
      if(inCar||r.height<140||r.width<200)return;
      if(e.querySelector('h1,h2,h3,form,input,textarea,select,.m-btn,.m-car,.m-rows2,[role="tablist"]'))return;
      /* photo or video frame: the picture is most of the block */
      var big=[].filter.call(e.querySelectorAll('img,video,canvas'),function(m){var q=m.getBoundingClientRect();return q.height>120&&q.width*q.height>r.width*r.height*.35});
      var txt=(e.textContent||'').replace(/\s+/g,' ').trim();
      if(big.length&&txt.length<90){mk(e,'m-gfx');if(p0(e))mk(e.parentElement,'m-fitgfx');return}
      if(/video coming soon/i.test(txt)&&txt.length<120){mk(e,'m-gfx');if(p0(e))mk(e.parentElement,'m-fitgfx');return}
      /* product mock: a panel of sample figures ($ and %) beside the section's words */
      /* sample figures packed close together: $ amounts and percentages, at least 1.8 per 100 characters */
      var money=(txt.match(/\$[\d,.]+[KMk]?|\d+%/g)||[]).length;
      var mockTxt=/^One ordinary month/.test(txt);
      if(mockTxt||(money>=3&&money*100/Math.max(txt.length,1)>=1.8&&!e.querySelector('blockquote'))){
        /* take the frames around it too, so no empty box stays behind */
        var t=e;while(t.parentElement&&t.parentElement.tagName!=='SECTION'&&!t.parentElement.querySelector('h1,h2,h3,.m-btn,[role="tablist"]')&&[].filter.call(t.parentElement.children,function(c){return c.offsetHeight>4}).length<=1)t=t.parentElement;
        mk(t,'m-gfx');if(t.parentElement&&t.parentElement.tagName!=='SECTION'){mk(t.parentElement,'m-fitgfx');for(var up=t.parentElement.parentElement,n=0;up&&n<4&&up.tagName!=='SECTION'&&up.tagName!=='MAIN';up=up.parentElement,n++)mk(up,'m-fitup')}
      }
    });
  }
  function finalBits(){
    /* module directory (ModuleGrid): many small icon tiles become two rows that swipe sideways */
    [].forEach.call(document.querySelectorAll('main div'),function(el){
      if(el.classList.contains('m-rows2')||el.closest('footer,header,.m-car,.m-rows2'))return;
      var k=kids(el);if(k.length<8)return;var W=el.getBoundingClientRect().width;if(W<240)return;
      if(!k.every(function(c){var r=c.getBoundingClientRect();return r.height>=40&&r.height<=140&&r.width>=W*.7&&c.querySelector('.ms')}))return;
      mk(el,'m-rows2');
    });
    /* Contact: headline, then the form, then the FAQ */
    var cf=document.querySelector('#contact #faq'),fm=document.querySelector('#contact form');
    if(cf&&fm){var g=fm.parentElement;while(g&&g.id!=='contact'&&!(getComputedStyle(g).display==='grid'&&g.contains(cf)))g=g.parentElement;
      if(g&&g.id!=='contact'){var fc=[].find.call(g.children,function(c){return c.contains(fm)}),qc=[].find.call(g.children,function(c){return c.contains(cf)});
        if(fc&&qc&&fc!==qc){mk(g,'m-cgrid');mk(fc,'m-cform');mk(qc,'m-ccol');var q=[].find.call(qc.children,function(c){return c.contains(cf)});if(q)mk(q,'m-cfaq')}}}
    /* PMS comparison: the wide table that only scrolls sideways is left out on a phone */
    [].forEach.call(document.querySelectorAll('#one div'),function(el){var cs=getComputedStyle(el);if(/auto|scroll/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+40)mk(el,'m-hide')});
  }

  function btns(){
    /* buttons: a link or button that is pill/rounded, 36-64px tall, with a fill or an edge */
    [].forEach.call(document.querySelectorAll('main a, main button, section a, section button, footer a, footer button'),function(el){
      if(el.__mb2)return;if(el.closest('header,.oh-mnav,[role="tablist"],.m-menu'))return;
      var r=el.getBoundingClientRect();if(r.height<36||r.height>64||r.width<72)return;
      var cs=getComputedStyle(el),rad=parseFloat(cs.borderTopLeftRadius)||0;if(rad<14)return;
      var bg=cs.backgroundColor&&!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      var edge=(parseFloat(cs.borderTopWidth)||0)>0||cs.boxShadow!=='none';
      if(!(bg||edge))return;if(el.querySelector('img,svg:not(.ms)')&&r.height>56)return;
      el.__mb2=1;mk(el,'m-btn');
    });
  }
  /* No flash on a phone: the page stays hidden until the first phone pass has laid it out,
     then it shows already arranged. It never waits longer than 1.5s. */
  var shown=false,html=document.documentElement;
  var veil=document.createElement('style');veil.setAttribute('data-sp','mobilewait');
  veil.textContent='html.m-app.m-wait main,html.m-app.m-wait footer,html.m-app.m-wait [data-sc-name="SiteEnd"]{opacity:0 !important;pointer-events:none !important}';
  document.head.appendChild(veil);
  function show(){if(shown)return;shown=true;try{window.dispatchEvent(new Event('oh-mobile-ready'))}catch(e){}html.classList.remove('m-wait');html.classList.add('m-ready')}
  setTimeout(show,2500);
  /* the page's own styles are in once the site's colour tokens resolve */
  function stylesIn(){return !!getComputedStyle(html).getPropertyValue('--oh-page').trim()||document.readyState==='complete'}
  function run(){
    var on=MQ.matches;html.classList.toggle('m-app',on);
    if(!on){show();return}
    if(!shown)html.classList.add('m-wait');
    if(!stylesIn()||!(document.querySelector('main section')||(document.readyState==='complete'&&document.querySelector('main *'))))return;
    reapply();btns();finalBits();footer();pills();grid2();grids();findCars();clampLetters();lefty();compact();tcar();fontcap();band();trim();gfx();
    if(!shown){
      /* show once the page has settled: same number of elements and same height for 250ms after a pass */
      var pend=[].filter.call(document.querySelectorAll('main img'),function(i){return !i.complete&&i.loading!=='lazy'}).length;
      var sig=document.getElementsByTagName('*').length+':'+html.scrollHeight+':'+pend+':'+MARKS.length,now=Date.now();
      if(sig!==lastSig){lastSig=sig;sigAt=now}else if(!pend&&now-sigAt>=250){requestAnimationFrame(show)}
    }
  }
  var lastSig='',sigAt=0;
  /* passes every 80ms until the page shows, then again once images and fonts are in */
  (function early(n){run();if(!shown&&n<40)setTimeout(function(){early(n+1)},80)})(0);
  addEventListener('pageshow',function(){if(!MQ.matches)show()});
  addEventListener('DOMContentLoaded',run);addEventListener('load',function(){run();setTimeout(run,200);setTimeout(run,1200)});setTimeout(run,700);setTimeout(run,1800);setTimeout(run,4000);setInterval(run,4000);
  if(MQ.addEventListener)MQ.addEventListener('change',run);
})();

;(function heroCtasStack(){
  /* Phone layout: hero buttons stack one under the other, full width (primary first). All pages. */
  var Q='#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5#sph5';
  var W='.sp-herocta:is(*,'+Q+')';
  var css='@media (max-width:760px){'+W+'{display:flex !important;flex-direction:column !important;align-items:stretch !important;justify-content:flex-start !important;width:100% !important;gap:10px !important;flex-wrap:nowrap !important}'+
    W+' > span{display:flex !important;width:100% !important}'+W+' > span > a,'+W+' > a{flex:0 0 auto !important;width:100% !important;max-width:none !important;justify-content:center !important;box-sizing:border-box !important;height:48px !important;min-height:48px !important;padding:0 22px !important;margin:0 !important;overflow:visible !important}'+W+' > a:not(:first-child){border-radius:1000px !important;box-shadow:inset 0 0 0 1px rgba(16,22,40,.14) !important;background:transparent !important}'+':where([data-theme="dark"]) '+W+' > a:not(:first-child){box-shadow:inset 0 0 0 1px rgba(255,255,255,.18) !important}}';
  var st=document.createElement('style');st.setAttribute('data-sp','herocta');st.textContent=css;document.head.appendChild(st);
  function run(){var sec=document.querySelector('main > section, main section');if(!sec)return;
    var a=sec.querySelector('a.ctaprimary')||[].find.call(sec.querySelectorAll('a'),function(x){var r=x.getBoundingClientRect(),cs=getComputedStyle(x);return r.height>=40&&r.height<=64&&(parseFloat(cs.borderTopLeftRadius)||0)>=14&&!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)&&!x.closest('form,.m-car,.m-card')});if(!a)return;var w=a.parentElement;
    /* only a real button row: at least two links side by side, none of them inside a form */
    var row=(w&&w.children.length===1&&w.parentElement)?w.parentElement:w;if(!row||row.closest('form')||row.querySelectorAll('a').length<2)return;if(w&&w.children.length===1&&w.parentElement&&w.parentElement.querySelectorAll(':scope > a').length){var host=w.parentElement;host.classList.add('sp-herocta');w.style.setProperty('width','100%','important');w=host;return}if(w&&!w.classList.contains('sp-herocta'))w.classList.add('sp-herocta')}
  run();addEventListener('oh-mobile-ready',run);addEventListener('DOMContentLoaded',run);setTimeout(run,800);setTimeout(run,2500);setInterval(run,3000);
})();

;(function dayScrollRail(){
  /* Home "From the morning huddle to the owner's inbox" on phones/tablets: the section holds in place while you scroll down,
     and the vertical scroll drives the day cards sideways (no separate horizontal swipe needed). Desktop is unchanged. */
  var st=document.createElement('style');st.setAttribute('data-sp','dayrail');document.head.appendChild(st);
  var s,pin,g,extra=0,top=64,on=false,raf=0,minH=0;
  function css(){st.textContent=on?('html.sp-dayrail-on #platform .daygrid{scroll-snap-type:none !important;scroll-behavior:auto !important}'+
      'html.sp-dayrail-on section#platform{min-height:'+minH+'px !important;box-sizing:border-box !important}'+
      'html.sp-dayrail-on section#platform > *:first-child{position:relative !important;z-index:2;will-change:translate}'):''}
  function measure(){
    g=document.querySelector('#platform .daygrid');if(!g)return;
    s=g.closest('section');pin=s&&[].find.call(s.children,function(k){return k.contains(g)});if(!s||!pin)return;
    var e=g.scrollWidth-g.clientWidth;
    if(window.innerWidth>1100||e<24){if(on){on=false;document.documentElement.classList.remove('sp-dayrail-on');pin.style.removeProperty('translate');s.style.removeProperty('min-height');css()}return}
    extra=e;
    var hh=(document.querySelector('header.v3head')||{}).offsetHeight||56;
    top=Math.max(hh+8,Math.round((window.innerHeight-pin.offsetHeight)/2));
    var cs=getComputedStyle(s);var m=Math.round(pin.offsetHeight+extra+(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0));
    if(!on||m!==minH){minH=m;on=true;document.documentElement.classList.add('sp-dayrail-on');css()}
    tick();
  }
  function tick(){raf=0;if(!on||!s)return;if(s.style.getPropertyValue('min-height')!==minH+'px')s.style.setProperty('min-height',minH+'px','important');var sr=s.getBoundingClientRect();
    var pt=parseFloat(getComputedStyle(s).paddingTop)||0;
    var d=top-(sr.top+pt);var p=Math.max(0,Math.min(1,d/extra));g.scrollLeft=p*extra;
    pin.style.setProperty('translate','0 '+Math.max(0,Math.min(extra,d))+'px','important')}
  addEventListener('scroll',function(){if(on&&!raf)raf=requestAnimationFrame(tick)},{passive:true});
  addEventListener('resize',function(){setTimeout(measure,120)});
  setTimeout(measure,900);setTimeout(measure,2500);setInterval(measure,3000);
})();

;(function headerTabletRow(){
  /* Tablet widths (761-1100px): the header stays one tidy row - logo, centred nav, actions. Sign In and the "Dental" wordmark step aside where space is tight. */
  var css='@media (min-width:761px) and (max-width:1100px){'+
    '[data-h="hd1"]{display:grid !important;grid-template-columns:auto 1fr auto !important;grid-template-rows:auto !important;align-items:center !important;column-gap:16px !important;row-gap:0 !important;height:72px !important;min-height:72px !important;padding-top:0 !important;padding-bottom:0 !important}'+
    '[data-h="hd0"]{height:auto !important}'+
    '[data-h="hd23"]{display:flex !important;grid-column:2 !important;grid-row:1 !important;order:0 !important;width:auto !important;justify-self:center !important;justify-content:center !important;margin-top:0 !important;overflow:visible !important;gap:0 !important}'+
    '[data-h="hd23"] a{padding:8px 10px !important;font-size:14px !important}'+
    '[data-h="hd2"]{grid-row:1 !important;grid-column:1 !important}[data-h="hd26"]{grid-row:1 !important;grid-column:3 !important}'+
  '}'+
  '@media (min-width:761px) and (max-width:1000px){[data-h="hd28"]{display:none !important}}'+
  '@media (min-width:761px) and (max-width:900px){[data-h="hd22"]{display:none !important}[data-h="hd30"] .ms{display:none !important}[data-h="hd23"] a{padding:8px 8px !important;font-size:13px !important}}';
  var st=document.createElement('style');st.setAttribute('data-sp','hdrtablet');st.textContent=css;document.head.appendChild(st);
})();

;(function faviconScheme(){
  /* Favicon follows the browser's light / dark setting: the dark logo on a light tab bar, the light logo on a dark one.
     favicon.svg switches by itself; this keeps every browser in step, also when the setting changes while the page is open. */
  try {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var set = function(){
      var m = mq.matches ? 'dark' : 'light', head = document.head; if (!head) return;
      [].forEach.call(head.querySelectorAll('link[data-oh-fav]'), function(l){ l.remove(); });
      [['image/svg+xml', 'favicon-' + m + '.svg', null], ['image/png', 'favicon-64-' + m + '.png', '64x64']].forEach(function(a){
        var l = document.createElement('link'); l.rel = 'icon'; l.type = a[0]; l.href = a[1]; if (a[2]) l.sizes = a[2];
        l.setAttribute('data-oh-fav', m); head.appendChild(l);
      });
    };
    if (!document.querySelector('link[rel~="icon"][href*="favicon"]')) return; // only on site pages
    set(); mq.addEventListener ? mq.addEventListener('change', set) : mq.addListener(set);
  } catch (e) {}
})();

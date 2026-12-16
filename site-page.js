/* Site page runtime, shared by every page (website and funnel).
   - motion: [data-seq] children stagger in, [data-reveal] blocks rise in, h1/h2 split into words, all on first sight;
     it also picks up parts that mount later (shared components: header, banners, footer), so they animate too.
   - header: hides on scroll down, returns on scroll up (sticky glass header from SiteHeader).
   - bands: section[data-band] "open" on sight where scroll timelines are missing.
   - numbers: [data-count] count up once on sight.
   A page's Component calls OHPage.mount() from componentDidMount; calling it twice is harmless. */
(function () {
  if (window.OHPage) return;
  var IO = typeof IntersectionObserver !== 'undefined';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = null, bandIO = null, numIO = null;

  function split(h, base) {
    if (h.dataset.split) return; h.dataset.split = '1'; h.classList.add('wsplit');
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'); w.className = 'wword'; w.textContent = p;
            w.style.setProperty('--wi', i++); w.style.setProperty('--wd', base + 'ms'); frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains('ms')) walk(c);
      });
    })(h);
  }

  function show(n) { n.classList.add('in'); }
  function watch(n) { if (!IO) { show(n); return; } if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }); io.observe(n); }

  function motion() {
    var fresh = [];
    document.querySelectorAll('[data-seq]').forEach(function (el) {
      if (el.classList.contains('seq')) return;
      el.classList.add('seq'); fresh.push(el);
      var base = +(el.getAttribute('data-delay') || 0);
      Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty('--i', i); c.style.setProperty('--d', base + 'ms'); });
    });
    document.querySelectorAll('main h1, main h2, footer h2').forEach(function (h) {
      if (h.dataset.split || h.closest(':is(#contact,[data-sec=contact]), form, .wcard')) return;
      var sq = h.closest('.seq'), base = 0;
      if (sq) { var kid = Array.prototype.find.call(sq.children, function (c) { return c.contains(h); }); base = (+(sq.getAttribute('data-delay') || 0)) + (kid ? Array.prototype.indexOf.call(sq.children, kid) * 110 : 0); }
      split(h, base + 60);
    });
    document.querySelectorAll('[data-reveal]').forEach(function (n) {
      if (n.classList.contains('reveal')) return;
      n.classList.add('reveal'); fresh.push(n);
      var d = n.getAttribute('data-delay'); if (d) n.style.setProperty('--d', d + 'ms');
    });
    var hd = document.querySelector('header.v3head');
    if (hd && !hd.classList.contains('rv-down')) { hd.classList.add('reveal', 'rv-down'); requestAnimationFrame(function () { requestAnimationFrame(function () { show(hd); }); }); }
    fresh.forEach(watch);
  }

  function bands() {
    if (!IO || (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'))) return;
    if (!bandIO) bandIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('band-lit'); }); }, { threshold: 0.18 });
    document.querySelectorAll('section[data-band]').forEach(function (s) { if (!s.__band) { s.__band = 1; bandIO.observe(s); } });
  }

  function numbers() {
    if (!IO || reduce) return;
    if (!numIO) numIO = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; numIO.unobserve(en.target); var el = en.target, to = parseFloat(el.getAttribute('data-count')), fmt = el.getAttribute('data-fmt') || '', t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 1700), e = 1 - Math.pow(1 - k, 3), v = Math.round(to * e).toLocaleString('en-US'); el.textContent = (fmt === '$' ? '$' + v : v + fmt); if (k < 1) requestAnimationFrame(step); })(t0); }); }, { threshold: 0.4 });
    document.querySelectorAll('[data-count]').forEach(function (n) { if (!n.__cnt) { n.__cnt = 1; numIO.observe(n); } });
  }

  function header() {
    if (window.__hdrAuto) return; window.__hdrAuto = 1;
    var last = 0, ticking = false, acc = 0, S = { hide: false, scrolled: false };
    function apply() { var h = document.querySelector('.v3head'); if (!h) return;
      if (h.classList.contains('hdr-hide') !== S.hide) h.classList.toggle('hdr-hide', S.hide);
      if (h.classList.contains('hdr-scrolled') !== S.scrolled) h.classList.toggle('hdr-scrolled', S.scrolled); }
    function run() { ticking = false; var y = window.scrollY || 0, d = y - last; last = y; S.scrolled = y > 24;
      if (y < 120) { acc = 0; S.hide = false; } else { if ((d > 0 && acc < 0) || (d < 0 && acc > 0)) acc = 0; acc += d; if (acc > 40) S.hide = true; else if (acc < -24) S.hide = false; }
      apply(); }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    document.addEventListener('focusin', function (e) { var h = document.querySelector('.v3head'); if (h && h.contains(e.target)) { S.hide = false; apply(); } });
  }

  var queued = false;
  function all() { queued = false; motion(); bands(); numbers(); }
  function later() { if (!queued) { queued = true; setTimeout(all, 60); } }

  window.OHPage = {
    mount: function () {
      header(); all();
      if (!this._mo && typeof MutationObserver !== 'undefined') {
        /* shared components arrive after the page: run again when something new is added */
        this._mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { if (ms[i].addedNodes.length) { later(); return; } } });
        this._mo.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { if (window.OHPage._mo) { window.OHPage._mo.disconnect(); window.OHPage._mo = null; } }, 15000);
      }
    },
    /* the page's theme follows the system, as on the website */
    systemTheme: function () { try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; } },
    syncBody: function (palette, font, theme) {
      document.body.setAttribute('data-palette', palette); document.body.setAttribute('data-font', font); document.body.setAttribute('data-theme', theme || 'light');
    }
  };
  /* pages that never call mount (older website pages) still get their late components animated */
  function auto() { if (!window.OHPage._auto) { window.OHPage._auto = 1; setTimeout(function () { window.OHPage.mount(); }, 400); } }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', auto) : auto();
})();

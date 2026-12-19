/* ============================================================
   Act one: the entrance arch as a depth portal.
   Progressive enhancement only. If this file fails, is blocked
   or the reader asks for reduced motion, the hero stays the
   flat photograph it already is in the HTML.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var hero = doc.querySelector('.hero-media');
  if (!hero) return;

  var img = hero.querySelector('img');
  if (!img) return;

  var frame = null;
  var layers = null;
  var raf = 0;
  var visible = true;
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var active = false;

  var SIZES = [420, 640, 900];

  function motionOn() {
    if (root.getAttribute('data-motion') === 'off') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function pickSize() {
    var css = frame.clientWidth || 900;
    var need = css * Math.min(window.devicePixelRatio || 1, 2);
    for (var i = 0; i < SIZES.length; i++) {
      if (SIZES[i] >= need) return SIZES[i];
    }
    return SIZES[SIZES.length - 1];
  }

  function archUrl() {
    return 'img/portal-arch-' + pickSize() + '.webp';
  }

  function build() {
    if (frame) return;
    frame = doc.createElement('div');
    frame.className = 'portal-frame';
    img.parentNode.insertBefore(frame, img);
    frame.appendChild(img);

    layers = {};
    ['arch', 'haze', 'motes'].forEach(function (name) {
      var el = doc.createElement('div');
      el.className = 'portal-' + name;
      el.setAttribute('aria-hidden', 'true');
      frame.appendChild(el);
      layers[name] = el;
    });

    var motes = layers.motes;
    for (var i = 0; i < 14; i++) {
      var m = doc.createElement('i');
      m.style.left = (4 + Math.random() * 92).toFixed(2) + '%';
      m.style.top = (10 + Math.random() * 82).toFixed(2) + '%';
      m.style.setProperty('--s', (1.6 + Math.random() * 2.6).toFixed(1) + 'px');
      m.style.setProperty('--d', (13 + Math.random() * 11).toFixed(1) + 's');
      m.style.setProperty('--delay', (-Math.random() * 18).toFixed(1) + 's');
      m.style.setProperty('--drift', (Math.random() * 26 - 13).toFixed(0) + 'px');
      motes.appendChild(m);
    }

    hero.classList.add('is-portal');
  }

  function teardown() {
    if (!frame) return;
    hero.classList.remove('is-portal');
    // put the plain photograph back exactly as it was
    frame.parentNode.insertBefore(img, frame);
    frame.parentNode.removeChild(frame);
    frame = null;
    layers = null;
    current.x = current.y = target.x = target.y = 0;
    img.style.transform = '';
  }

  function paint() {
    raf = 0;
    if (!layers) return;
    current.x += (target.x - current.x) * 0.075;
    current.y += (target.y - current.y) * 0.075;
    var settled = Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001;
    if (settled) { current.x = target.x; current.y = target.y; }

    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var amp = coarse ? 3 : 4.6;
    var ax = (current.x * amp).toFixed(2);
    var ay = (current.y * amp * 0.72).toFixed(2);
    var fx = (current.x * amp * 1.7).toFixed(2);
    var fy = (current.y * amp * 1.9 * 0.72).toFixed(2);

    img.style.transform = 'translate3d(' + ax + 'px,' + ay + 'px,0) scale(1.075)';
    layers.arch.style.transform = 'translate3d(' + fx + 'px,' + fy + 'px,0) scale(1.075)';
    layers.haze.style.transform = 'translate3d(' + (-current.x * 4).toFixed(2) + 'px,' +
      (-current.y * 3).toFixed(2) + 'px,0) scale(1.06)';

    if (!settled) raf = window.requestAnimationFrame(paint);
  }

  function kick() {
    if (!raf && layers) raf = window.requestAnimationFrame(paint);
  }

  function onPointer(e) {
    if (!layers || !visible) return;
    var r = frame.getBoundingClientRect();
    var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    target.x = Math.max(-1, Math.min(1, nx));
    target.y = Math.max(-1, Math.min(1, ny));
    kick();
  }

  function onLeave() {
    target.x = 0;
    target.y = 0;
    kick();
  }

  /* touch: drag across the photograph rather than a gyroscope prompt */
  var dragging = false;
  function onDown(e) {
    if (e.pointerType === 'mouse') return;
    dragging = true;
    onPointer(e);
  }
  function onMove(e) {
    if (e.pointerType === 'mouse') { onPointer(e); return; }
    if (dragging) onPointer(e);
  }
  function onUp() { dragging = false; onLeave(); }

  function setArch() {
    if (!layers) return;
    layers.arch.style.backgroundImage = 'url("' + archUrl() + '")';
  }

  function enable() {
    build();
    setArch();
    active = true;
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    frame.addEventListener('pointerleave', onLeave, { passive: true });
  }

  function disable() {
    if (!active) return;
    active = false;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    teardown();
  }

  function sync() {
    if (motionOn()) { if (!active) enable(); }
    else disable();
  }

  /* wait for the photograph itself, so the portal never delays the hero */
  function start() {
    if (img.complete && img.naturalWidth) sync();
    else img.addEventListener('load', sync, { once: true });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (!visible && raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: '120px' });
    io.observe(hero);
  }

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden && raf) { window.cancelAnimationFrame(raf); raf = 0; }
  });

  if ('MutationObserver' in window) {
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  }

  var rt = 0;
  window.addEventListener('resize', function () {
    if (!layers) return;
    window.clearTimeout(rt);
    rt = window.setTimeout(setArch, 220);
  });

  start();
})();

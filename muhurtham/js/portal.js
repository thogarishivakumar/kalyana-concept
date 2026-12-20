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
  var hero = doc.querySelector('.gate-media');
  if (!hero) return;

  var img = hero.querySelector('img');
  if (!img) return;

  var frame = null;
  var stage = null;
  var layers = null;
  var raf = 0;
  var visible = true;
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var active = false;

  function motionOn() {
    /* main.js owns the decision: it reads the stored choice and falls back
       to the system setting. The attribute is the answer, so an explicit
       click can override prefers-reduced-motion without the button lying. */
    var pref = root.getAttribute('data-motion');
    if (pref === 'off') return false;
    if (pref === 'on') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function build() {
    if (frame) return;
    /* a page saved after the scripts ran carries a built frame; adopt the
       existing one rather than wrapping the photograph a second time */
    if (hero.querySelector('.portal-frame')) return;
    frame = doc.createElement('div');
    frame.className = 'portal-frame';
    stage = doc.createElement('div');
    stage.className = 'portal-stage';
    img.parentNode.insertBefore(frame, img);
    frame.appendChild(stage);
    stage.appendChild(img);

    layers = {};
    ['haze', 'motes'].forEach(function (name) {
      var el = doc.createElement('div');
      el.className = 'portal-' + name;
      el.setAttribute('aria-hidden', 'true');
      stage.appendChild(el);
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
    stage = null;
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
    var tilt = coarse ? 1.3 : 1.8;
    var drift = coarse ? 7 : 10;

    /* one sharp photograph, tilted a degree or two like a head turning,
       with the haze and the motes moving against it */
    stage.style.transform = 'perspective(1100px) rotateY(' + (-current.x * tilt).toFixed(2) +
      'deg) rotateX(' + (current.y * tilt).toFixed(2) + 'deg) scale(1.15)';
    img.style.transform = 'translate3d(' + (current.x * -1.2).toFixed(2) + 'px,' +
      (current.y * -1.2).toFixed(2) + 'px,0)';
    layers.haze.style.transform = 'translate3d(' + (-current.x * drift).toFixed(2) + 'px,' +
      (-current.y * drift * 0.8).toFixed(2) + 'px,0)';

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

  function enable() {
    build();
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

  start();
})();

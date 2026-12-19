/* ============================================================
   Act two: the aisle.
   Native scrolling is never touched. The section pins with
   position: sticky, and scroll position only drives transforms
   and opacity. With this file absent, blocked or reduced motion
   asked for, the five moments stay the plain list they are in
   the HTML.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var section = doc.querySelector('.morning');
  if (!section) return;

  var list = section.querySelector('.moments');
  if (!list) return;

  var items = [].slice.call(list.children).filter(function (el) {
    return el.classList && el.classList.contains('moment');
  });
  if (items.length < 2) return;

  var parts = items.map(function (li) {
    var copy = li.querySelector('.moment-copy');
    if (copy && !copy.getAttribute('data-num')) {
      var num = li.querySelector('.moment-num');
      if (num) copy.setAttribute('data-num', num.textContent.trim());
    }
    return {
      li: li,
      type: li.querySelector('.moment-type'),
      copy: copy
    };
  });

  var track = null;
  var pin = null;
  var photoAisle = null;
  var photoFloral = null;
  var scrim = null;
  var warm = null;
  var dusk = null;
  var steps = null;
  var count = null;
  var active = false;
  var raf = 0;
  var visible = false;

  function motionOn() {
    /* main.js owns the decision: it reads the stored choice and falls back
       to the system setting. The attribute is the answer, so an explicit
       click can override prefers-reduced-motion without the button lying. */
    var pref = root.getAttribute('data-motion');
    if (pref === 'off') return false;
    if (pref === 'on') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function build() {
    if (track) return;

    track = doc.createElement('div');
    track.className = 'aisle-track';
    pin = doc.createElement('div');
    pin.className = 'aisle-pin';

    var scene = doc.createElement('div');
    scene.className = 'aisle-scene';

    photoAisle = doc.createElement('div');
    photoAisle.className = 'aisle-photo aisle-photo--aisle';
    photoAisle.setAttribute('aria-hidden', 'true');

    photoFloral = doc.createElement('div');
    photoFloral.className = 'aisle-photo aisle-photo--floral';
    photoFloral.setAttribute('aria-hidden', 'true');

    scrim = doc.createElement('div');
    scrim.className = 'aisle-scrim';
    scrim.setAttribute('aria-hidden', 'true');

    warm = doc.createElement('div');
    warm.className = 'aisle-warm';
    warm.setAttribute('aria-hidden', 'true');

    dusk = doc.createElement('div');
    dusk.className = 'aisle-dusk';
    dusk.setAttribute('aria-hidden', 'true');

    scene.appendChild(photoAisle);
    scene.appendChild(photoFloral);
    scene.appendChild(scrim);
    scene.appendChild(warm);
    scene.appendChild(dusk);

    list.parentNode.insertBefore(track, list);
    track.appendChild(pin);
    pin.appendChild(scene);
    pin.appendChild(list);

    /* the overlay composition: headline, stepper, counter */
    var head = doc.createElement('div');
    head.className = 'aisle-head';
    /* the real heading is still in the clipped .section-head; this is the
       visual copy of it, so keep it out of the accessibility tree */
    head.setAttribute('aria-hidden', 'true');
    var eyebrow = doc.createElement('p');
    eyebrow.className = 'aisle-eyebrow';
    eyebrow.textContent = 'The morning';
    var title = doc.createElement('p');
    title.className = 'aisle-title';
    title.innerHTML = 'Five moments,<br>one morning.';
    head.appendChild(eyebrow);
    head.appendChild(title);
    var lede = section.querySelector('.section-head .lede');
    if (lede) {
      var ledeCopy = doc.createElement('p');
      ledeCopy.className = 'aisle-lede';
      ledeCopy.textContent = lede.textContent;
      head.appendChild(ledeCopy);

      /* the times are the only fact in this act, so a phone keeps the first
         sentence of the lede and drops the rest */
      var times = doc.createElement('p');
      times.className = 'aisle-times';
      times.textContent = lede.textContent.split('. ')[0] + '.';
      head.appendChild(times);
    }
    pin.appendChild(head);

    steps = doc.createElement('ol');
    steps.className = 'aisle-steps';
    steps.setAttribute('aria-hidden', 'true');
    items.forEach(function (li) {
      var h3 = li.querySelector('.moment-type h3');
      var step = doc.createElement('li');
      var name = doc.createElement('span');
      name.className = 'aisle-step-name';
      name.textContent = h3 ? h3.textContent : '';
      var dot = doc.createElement('i');
      step.appendChild(name);
      step.appendChild(dot);
      steps.appendChild(step);
    });
    pin.appendChild(steps);

    count = doc.createElement('p');
    count.className = 'aisle-count';
    count.setAttribute('aria-hidden', 'true');
    pin.appendChild(count);

    /* five chapters, five screens of scroll */
    track.style.height = (items.length * 100 + 40) + 'vh';
    section.classList.add('is-aisle');
  }

  function teardown() {
    if (!track) return;
    section.classList.remove('is-aisle');
    track.parentNode.insertBefore(list, track);
    track.parentNode.removeChild(track);
    track = null;
    pin = null;
    photoAisle = photoFloral = scrim = warm = dusk = null;
    steps = null;
    count = null;
    parts.forEach(function (p) {
      if (p.type) p.type.style.cssText = '';
      if (p.copy) p.copy.style.opacity = '';
      if (p.copy) p.copy.style.transform = '';
      if (p.li) p.li.style.cssText = '';
    });
  }

  function paint() {
    raf = 0;
    if (!track) return;

    var vh = window.innerHeight;
    var rect = track.getBoundingClientRect();
    var total = track.offsetHeight - vh;
    if (total <= 0) return;
    /* 0 when the track's top reaches the top of the window, 1 when its
       bottom does; native scroll does all the work, this only reads it */
    var p = clamp(-rect.top / total, 0, 1);

    var n = items.length;
    var step = 1 / n;

    /* the photographs glide: the aisle recedes as the mandap comes up */
    var scaleA = 1.0 + p * 0.08;
    photoAisle.style.transform = 'translate3d(0,' + (-p * 3.5).toFixed(2) + '%,' + (-p * 120).toFixed(1) + 'px) scale(' + scaleA.toFixed(3) + ')';
    photoAisle.style.opacity = String(clamp(1 - Math.max(0, p - 0.62) / 0.3, 0, 1));

    var floralIn = clamp((p - 0.55) / 0.32, 0, 1);
    photoFloral.style.opacity = String(floralIn);
    photoFloral.style.transform = 'translate3d(0,0,' + (-160 + floralIn * 160).toFixed(1) + 'px) scale(' + (1.16 - floralIn * 0.10).toFixed(3) + ')';

    scrim.style.opacity = String(clamp(0.55 + p * 0.45, 0, 1));
    warm.style.opacity = String(clamp(p * 1.15, 0, 1));
    dusk.style.opacity = String(clamp((p - 0.58) / 0.42, 0, 1));

    /* each moment passes through the frame, far to near */
    var activeIndex = clamp(Math.round(p * n - 0.5), 0, n - 1);

    if (steps) {
      [].slice.call(steps.children).forEach(function (el, i) {
        el.classList.toggle('is-on', i === activeIndex);
      });
    }
    if (count) {
      count.innerHTML = '<b>' + ('0' + (activeIndex + 1)).slice(-2) + '</b> / ' + ('0' + n).slice(-2);
    }

    parts.forEach(function (part, i) {
      var t = (p - (i + 0.5) * step) / step; /* -1 before, 0 at centre, +1 after */
      var z = t * 620;
      var y = t * 7;
      var rot = t * 4;
      if (part.type) {
        part.type.style.transform = 'translate3d(0,' + y.toFixed(2) + 'vh,' + z.toFixed(1) + 'px) rotateX(' + rot.toFixed(2) + 'deg)';
        part.type.style.opacity = String(clamp(1 - Math.abs(t) * 2.2, 0, 1));
      }
      if (part.copy) {
        var on = i === activeIndex;
        part.copy.style.opacity = on ? '1' : '0';
        part.copy.style.transform = on ? 'translate3d(0,0,0)' : 'translate3d(0,10px,0)';
      }
    });
  }

  function onScroll() {
    if (!visible || raf || !track) return;
    raf = window.requestAnimationFrame(paint);
  }

  function enable() {
    build();
    active = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    visible = true;
    paint();
  }

  function disable() {
    if (!active) return;
    active = false;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    teardown();
  }

  function sync() {
    if (motionOn()) { if (!active) enable(); }
    else disable();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) onScroll();
    }, { rootMargin: '200px' }).observe(section);
  }

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden && raf) { window.cancelAnimationFrame(raf); raf = 0; }
  });

  if ('MutationObserver' in window) {
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  }

  sync();
})();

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

  /* one photograph per moment, and one move per photograph.
     Every frame is a photograph of this hall, taken from its public
     Google listing; none of them is a photograph of the ritual itself,
     which is why each one says what it shows. */
  var FRAMES = [
    { base: 'img/p12c', wide: 1920, move: 'lift',
      note: 'The way in, dressed in white drapes and red paper flowers.' },
    { panel: true, move: 'drift',
      foot: 'Ask the hall to show you the mandap dressed for a Snathakam when you visit.',
      note: null },
    { base: 'img/m1', wide: 1920, move: 'rise',
      note: 'The chairs out on the green carpet, guests finding their places.' },
    { base: 'img/aisle', wide: 1920, move: 'settle',
      note: 'The aisle, the red carpet running to the mandap.' },
    { base: 'img/m5', wide: 1920, move: 'open',
      note: 'The floral mandap, lit.' }
  ];

  var track = null;
  var pin = null;
  var frames = [];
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

    /* a page saved after the scripts ran carries a built track. Take the
       moments list back out of it and drop it, rather than nesting a second
       one inside the first and leaving 540vh of scroll behind. */
    var stale = section.querySelector('.aisle-track');
    if (stale) {
      var inner = stale.querySelector('.moments');
      if (inner) stale.parentNode.insertBefore(inner, stale);
      stale.parentNode.removeChild(stale);
      section.classList.remove('is-aisle', 'is-intro', 'is-panel');
      section.style.height = '';
      list.style.cssText = '';
    }

    track = doc.createElement('div');
    track.className = 'aisle-track';
    pin = doc.createElement('div');
    pin.className = 'aisle-pin';

    var scene = doc.createElement('div');
    scene.className = 'aisle-scene';

    frames = FRAMES.map(function (f, i) {
      var layer = doc.createElement('div');
      layer.className = 'aisle-photo aisle-photo--' + f.move;
      layer.setAttribute('aria-hidden', 'true');
      /* the closing frame opens to 1.08, so its resting width is divided by
         that much: at full open it is still exactly the file's own width */
      layer.style.setProperty('--frame-w',
        (f.move === 'open' ? Math.round(f.wide / 1.08) : f.wide) + 'px');
      /* the two portrait frames carry a lot of plastic chair along the
         bottom edge; bias the crop upward so the stage and the ceiling
         carry the frame instead */
      if (f.move === 'drift') layer.style.setProperty('--frame-y', '32%');
      if (f.move === 'rise') layer.style.setProperty('--frame-y', '44%');
      if (f.panel) {
        layer.classList.add('aisle-photo--panel');
        /* there is no photograph of this moment, so the slot is a plate:
           one hairline-framed card, ink on paper, paper as its margin.
           The name, the copy and the invitation are read off the same
           list the other four frames use, so the words live in one place. */
        var src = items[i] || {};
        var srcType = src.querySelector && src.querySelector('.moment-type h3');
        var srcTe = src.querySelector && src.querySelector('.moment-type h4');
        var srcCopy = src.querySelector && src.querySelector('.moment-copy');
        var plate = doc.createElement('div');
        plate.className = 'aisle-plate';
        if (srcType) {
          var pl3 = doc.createElement('h3');
          pl3.textContent = srcType.textContent;
          plate.appendChild(pl3);
        }
        if (srcTe) {
          var pl4 = doc.createElement('p');
          pl4.className = 'plate-te';
          pl4.lang = 'te';
          pl4.textContent = srcTe.textContent;
          plate.appendChild(pl4);
        }
        if (srcCopy) {
          var plCopy = doc.createElement('p');
          plCopy.className = 'plate-copy';
          plCopy.textContent = srcCopy.textContent;
          plate.appendChild(plCopy);
        }
        if (f.foot) {
          var foot = doc.createElement('p');
          foot.className = 'plate-foot';
          foot.textContent = f.foot;
          plate.appendChild(foot);
        }
        layer.appendChild(plate);
        scene.appendChild(layer);
        return layer;
      }
      var img = doc.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.loading = i < 2 ? 'eager' : 'lazy';
      /* one file per frame at the photograph's own width: the layer is
         capped at that width, so the browser never scales it up */
      img.srcset = f.base + '-1600.webp 1600w, ' + f.base + '-1920.webp 1920w, ' +
        f.base + '-2560.webp 2560w';
      img.sizes = 'min(100vw, ' + f.wide + 'px)';
      img.src = f.base + '-1600.webp';
      layer.appendChild(img);
      scene.appendChild(layer);
      return layer;
    });
    scrim = doc.createElement('div');
    scrim.className = 'aisle-scrim';
    scrim.setAttribute('aria-hidden', 'true');

    warm = doc.createElement('div');
    warm.className = 'aisle-warm';
    warm.setAttribute('aria-hidden', 'true');

    dusk = doc.createElement('div');
    dusk.className = 'aisle-dusk';
    dusk.setAttribute('aria-hidden', 'true');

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
    title.innerHTML = 'Five moments,<br>one day.';
    head.appendChild(eyebrow);
    head.appendChild(title);
    var lede = section.querySelector('.section-head .lede');
    if (lede) {
      var ledeCopy = doc.createElement('p');
      ledeCopy.className = 'aisle-lede';
      ledeCopy.textContent = lede.textContent;
      head.appendChild(ledeCopy);

      /* one sentence at both widths. The phone used to keep only the first
         sentence, which meant two texts to maintain and to get out of step;
         it wraps instead now. */
      var times = doc.createElement('p');
      times.className = 'aisle-times';
      times.textContent = lede.textContent; /* one sentence at both widths */
      head.appendChild(times);

    }
    pin.appendChild(head);

    steps = doc.createElement('ol');
    steps.className = 'aisle-steps';
    steps.setAttribute('aria-hidden', 'true');
    items.forEach(function (li, i) {
      var copyEl = li.querySelector('.moment-copy');
      if (copyEl && FRAMES[i] && FRAMES[i].note &&
          !copyEl.querySelector('.moment-photo-note')) {
        var pn = doc.createElement('p');
        pn.className = 'moment-photo-note';
        pn.textContent = 'The hall itself: ' + FRAMES[i].note;
        copyEl.appendChild(pn);
      }
      var h3 = li.querySelector('.moment-type h3');
      /* the name travels into the copy card, so it always sits on the
         card's own ground and never on whatever the photograph does there */
      if (copyEl && h3) {
        var nm = doc.createElement('div');
        nm.className = 'moment-name';
        var nm3 = doc.createElement('h3');
        nm3.className = 'moment-name-title';
        nm3.textContent = h3.textContent;
        nm.appendChild(nm3);
        var h4 = li.querySelector('.moment-type h4');
        if (h4) {
          var nm4 = doc.createElement('p');
          nm4.className = 'moment-name-te';
          nm4.lang = 'te';
          nm4.textContent = h4.textContent;
          nm.appendChild(nm4);
        }
        copyEl.insertBefore(nm, copyEl.firstChild);
      }
      /* the plate carries its own copy, so this slot's card stands down */
      if (FRAMES[i] && FRAMES[i].panel) li.classList.add('moment--plate');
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
    section.classList.remove('is-aisle', 'is-intro', 'is-panel');
    /* the list goes back where it came from, as a direct child of the section */
    if (list.parentNode !== section) section.insertBefore(list, track);
    track.parentNode.removeChild(track);
    list.style.cssText = '';
    section.style.height = '';
    track = null;
    pin = null;
    scrim = warm = dusk = null;
    frames = [];
    steps = null;
    count = null;
    parts.forEach(function (p) {
      if (p.type) p.type.style.cssText = '';
      if (p.copy) p.copy.style.opacity = '';
      if (p.copy) p.copy.style.transform = '';
      if (p.li) p.li.style.cssText = '';
    });
    var drop = section.querySelectorAll('.moment-name');
    for (var d = 0; d < drop.length; d++) drop[d].parentNode.removeChild(drop[d]);
    var notes = section.querySelectorAll('.moment-photo-note');
    for (var k = 0; k < notes.length; k++) notes[k].parentNode.removeChild(notes[k]);
    var plates = section.querySelectorAll('.moment--plate');
    for (var q = 0; q < plates.length; q++) plates[q].classList.remove('moment--plate');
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

    /* one frame per moment, each with its own move. The crossfade is the
       only thing they share: the movement belongs to the moment.
       The two ramps overlap by half a fade, so the incoming frame is
       already half in as the outgoing one is half out and the dark never
       shows between them. */
    var nF = frames.length;
    var fade = step * 0.5;
    frames.forEach(function (layer, i) {
      var inEdge = i / nF;
      var outEdge = (i + 1) / nF;
      var inRamp = i === 0 ? 1 : clamp((p - (inEdge - fade * 0.5)) / fade, 0, 1);
      var outRamp = i === nF - 1 ? 1 : clamp((outEdge + fade * 0.5 - p) / fade, 0, 1);
      layer.style.opacity = String(Math.min(inRamp, outRamp));

      /* u: 0 as the frame arrives, 1 once it has settled */
      var u = clamp((p - inEdge) / Math.max(0.0001, outEdge - inEdge), 0, 1);
      var move = FRAMES[i] ? FRAMES[i].move : 'rise';
      var tf = '';
      if (move === 'lift') {
        tf = 'scale(' + (1.02 - 0.02 * u).toFixed(4) + ')';
        layer.style.clipPath = 'inset(0 0 ' + (6 * (1 - u)).toFixed(2) + '% 0)';
      } else if (move === 'drift') {
        tf = 'translate3d(' + (18 * (1 - u)).toFixed(1) + 'px,0,0) scale(' + (1.03 - 0.03 * u).toFixed(4) + ')';
      } else if (move === 'rise') {
        tf = 'translate3d(0,' + (14 * (1 - u)).toFixed(1) + 'px,0) scale(' + (1.04 - 0.04 * u).toFixed(4) + ')';
      } else if (move === 'settle') {
        tf = 'rotate(' + (0.8 * (1 - u)).toFixed(3) + 'deg) scale(' + (1.05 - 0.05 * u).toFixed(4) + ')';
      } else {
        /* the closing frame: the widest move of the five */
        tf = 'scale(' + (1.00 + 0.08 * u).toFixed(4) + ')';
      }
      layer.style.transform = tf;
    });

    /* five photographs, not two: the tints have to stay light enough that
       the frame is still a photograph and not a wash */
    scrim.style.opacity = String(clamp(0.30 + p * 0.26, 0, 1));
    warm.style.opacity = String(clamp(p * 0.55, 0, 1));
    dusk.style.opacity = String(clamp((p - 0.80) / 0.20, 0, 1) * 0.6);

    /* each moment passes through the frame, far to near */
    var activeIndex = clamp(Math.round(p * n - 0.5), 0, n - 1);

    var onPanel = !!(FRAMES[activeIndex] && FRAMES[activeIndex].panel);
    if (track) track.classList.toggle('is-panel', onPanel);
    /* the lede explains the act, not the moment: it rides the first frame
       only, where it introduces the act, and leaves the other four alone */
    if (track) track.classList.toggle('is-intro', activeIndex === 0);
    /* at phone width the stepper row sits under the head block, and the head
       block changes height when the lede is present. Measure it instead of
       pinning a number: a fixed 238px put the dots on top of the last line of
       the lede on the first frame, where the lede is at its longest. */
    if (pin) {
      var headEl = pin.querySelector('.aisle-head');
      if (headEl) {
        var pr = pin.getBoundingClientRect();
        var hr = headEl.getBoundingClientRect();
        pin.style.setProperty('--head-bottom', Math.round(hr.bottom - pr.top) + 'px');
      }
    }
    if (onPanel) {
      /* a paper page is not a photograph: no tint over it */
      scrim.style.opacity = '0';
      warm.style.opacity = '0';
      dusk.style.opacity = '0';
    }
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

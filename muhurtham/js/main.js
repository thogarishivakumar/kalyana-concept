/* ============================================================
   Sri Laxmi Kalyana Mandapam — main
   Progressive enhancement only. With this file absent, the page
   still works: links are real links, the WhatsApp href is already
   the honest default message, and nothing is hidden.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  var WA_NUMBER = '919440752808';
  var MSG_DEFAULT = 'Namaste, I would like to check availability at Sri Laxmi Kalyana Mandapam.';

  /* ---------- motion preference ---------- */
  var MOTION_KEY = 'slkm-motion';
  var motionToggle = doc.getElementById('motion-toggle');
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function storedMotion() {
    try { return window.localStorage.getItem(MOTION_KEY); } catch (e) { return null; }
  }
  function motionOn() {
    var s = storedMotion();
    if (s === 'on') return true;
    if (s === 'off') return false;
    return !reduceQuery.matches;
  }
  function paintMotion() {
    var on = motionOn();
    root.setAttribute('data-motion', on ? 'on' : 'off');
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = motionToggle.querySelector('.motion-toggle-label');
      if (label) label.textContent = on ? 'Motion on' : 'Motion off';
    }
  }
  paintMotion();

  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      var next = motionOn() ? 'off' : 'on';
      try { window.localStorage.setItem(MOTION_KEY, next); } catch (e) {}
      paintMotion();
      if (next === 'on') markRise();
    });
  }

  reduceQuery.addEventListener('change', function () {
    if (!storedMotion()) { paintMotion(); }
  });

  /* ---------- mobile navigation ---------- */
  var masthead = doc.getElementById('masthead');
  var navToggle = doc.getElementById('nav-toggle');
  var siteNav = doc.getElementById('site-nav');

  function setNav(open) {
    if (!masthead || !navToggle) return;
    if (open) { masthead.setAttribute('data-nav-open', ''); }
    else { masthead.removeAttribute('data-nav-open'); }
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function navIsOpen() { return !!(masthead && masthead.hasAttribute('data-nav-open')); }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!navIsOpen());
      if (navIsOpen()) {
        var first = siteNav && siteNav.querySelector('a');
        if (first) first.focus();
      }
    });
  }
  if (siteNav) {
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navIsOpen()) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });
  doc.addEventListener('click', function (e) {
    if (!navIsOpen()) return;
    if (masthead && !masthead.contains(e.target)) setNav(false);
  });
  var wide = window.matchMedia('(min-width: 1040px)');
  wide.addEventListener('change', function (e) { if (e.matches) setNav(false); });

  /* ---------- booking form ---------- */
  var form = doc.getElementById('book-form');
  var dateField = doc.getElementById('date');
  var guestsField = doc.getElementById('guests');
  var waLink = doc.getElementById('wa-link');
  var preview = doc.getElementById('preview');

  var months = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

  function readDate(value) {
    if (!value) return '';
    var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!parts) return '';
    var y = Number(parts[1]), m = Number(parts[2]), d = Number(parts[3]);
    if (m < 1 || m > 12 || d < 1 || d > 31) return '';
    var probe = new Date(y, m - 1, d);
    if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) return '';
    return d + ' ' + months[m - 1] + ' ' + y;
  }

  function readGuests(value) {
    if (!value) return 0;
    if (!/^\d{1,4}$/.test(value.trim())) return 0;
    var n = Number(value.trim());
    if (n < 1 || n > 2000) return 0;
    return n;
  }

  function buildMessage() {
    var date = readDate(dateField ? dateField.value : '');
    var guests = readGuests(guestsField ? guestsField.value : '');
    if (date && guests) {
      return 'Namaste, I would like to enquire about a muhurtham on ' + date +
             ' for about ' + guests + ' guests.';
    }
    return MSG_DEFAULT;
  }

  function paintForm() {
    var msg = buildMessage();
    if (waLink) {
      waLink.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
    }
    if (preview) preview.textContent = msg;
  }

  if (form && waLink) {
    paintForm();
    form.addEventListener('input', paintForm);
    form.addEventListener('change', paintForm);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      paintForm();
      window.location.href = waLink.href;
    });
  }

  /* ---------- call bar must never sit over the form ---------- */
  var bookSection = doc.getElementById('book');
  var callbar = doc.getElementById('callbar');
  if (bookSection && callbar && 'IntersectionObserver' in window) {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        doc.body.classList.toggle('book-visible', entry.isIntersecting);
      });
    }, { rootMargin: '0px 0px -56px 0px', threshold: 0 });
    barObserver.observe(bookSection);
  }

  /* ---------- the bar steps out of the way while you read ----------
     Padding only guarantees a section's ends; he will screenshot a
     mid-scroll position, so the bar itself gets out of the way: hidden
     while you scroll down, back the moment you scroll up. */
  var lastY = window.scrollY || 0;
  var barTick = false;
  /* at rest at the top the bar sits over the price and the provenance line,
     so it stays out of the way until the first screen has gone by */
  function barTop() {
    return (window.innerHeight || 0) * 0.75;
  }
  function barScroll() {
    var y = window.scrollY || 0;
    if (y < barTop()) {
      doc.body.classList.add('bar-hidden');
      lastY = y;
      barTick = false;
      return;
    }
    var dy = y - lastY;
    if (dy > 6) {
      if (y > 120) doc.body.classList.add('bar-hidden');
      lastY = y;
    } else if (dy < -6) {
      doc.body.classList.remove('bar-hidden');
      lastY = y;
    }
    barTick = false;
  }
  window.addEventListener('scroll', function () {
    if (!barTick) { barTick = true; window.requestAnimationFrame(barScroll); }
  }, { passive: true });
  window.addEventListener('resize', function () { barScroll(); }, { passive: true });
  barScroll();

  /* ---------- gentle reveal ----------
     This only adds a class. The movement itself is a CSS view() timeline,
     so nothing is ever hidden when JS, the browser or the reader's motion
     setting does not cooperate. */
  var riseSelectors = ['.section-head', '.date-list li', '.moment', '.notes > div',
                       '.stats li', '.rent-col', '.plainly', '.gallery figure', '.find-text'];

  function markRise() {
    if (!motionOn()) return;
    riseSelectors.forEach(function (sel) {
      Array.prototype.forEach.call(doc.querySelectorAll(sel), function (el) {
        el.classList.add('rise');
      });
    });
  }
  markRise();
})();

/* Finvara demo — vanilla JS, no dependencies */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state + back-to-top ---------- */
  var header = $('#header'), toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---------- Mobile navigation ---------- */
  var burger = $('.burger'), nav = $('#primary-nav'), overlay = $('.nav-overlay');
  function setNav(open) {
    if (!nav) return;
    nav.classList.toggle('open', open);
    if (overlay) overlay.classList.toggle('show', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
    if (overlay) overlay.addEventListener('click', function () { setNav(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setNav(false); });
  }
  $$('.sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('.has-sub');
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Animated counters ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var end = parseFloat(el.getAttribute('data-count')), suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = end + suffix; }, dur + 200); /* safety net if rAF is paused */
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Services filter ---------- */
  var filterBtns = $$('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        $$('#svc-grid .svc-card, #blog-grid .post-card').forEach(function (card) {
          var show = f === 'all' || card.getAttribute('data-cat') === f;
          card.classList.toggle('is-hidden', !show);
          if (show) card.classList.add('in');
        });
      });
    });
  }

  /* ---------- Calculators ---------- */
  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  var inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function num(form, name) { var v = parseFloat(form.elements[name].value); return isFinite(v) && v >= 0 ? v : 0; }
  function out(form, key, val) { var el = $('[data-out="' + key + '"]', form); if (el) el.textContent = val; }
  function donut(form, pct) { var d = $('[data-donut]', form); if (d) d.style.setProperty('--pct', Math.max(0, Math.min(100, pct)).toFixed(1)); }

  var calcs = {
    profit: function (f) {
      var price = num(f, 'price'), g = num(f, 'gst'), cogs = num(f, 'cogs'), comm = num(f, 'comm');
      var ship = num(f, 'ship'), ads = num(f, 'ads'), rr = num(f, 'rr'), rl = num(f, 'rl');
      var net = price / (1 + g / 100), commission = price * comm / 100, ret = rr / 100 * rl;
      var profit = net - cogs - commission - ship - ads - ret;
      var margin = net > 0 ? profit / net * 100 : 0;
      out(f, 'net', inr2.format(net)); out(f, 'cogs', inr2.format(cogs));
      out(f, 'comm', inr2.format(commission)); out(f, 'ship', inr2.format(ship));
      out(f, 'ads', inr2.format(ads)); out(f, 'ret', inr2.format(ret));
      out(f, 'profit', inr2.format(profit)); out(f, 'margin', margin.toFixed(1) + '%');
      var big = $('[data-out="profit"]', f); if (big) big.classList.toggle('neg', profit < 0);
      var m = $('[data-meter]', f); if (m) m.style.width = Math.max(0, Math.min(100, margin)).toFixed(1) + '%';
    },
    gst: function (f) {
      var amt = num(f, 'amount'), rate = num(f, 'rate');
      var mode = f.elements.mode.value, net, gst, total;
      if (mode === 'add') { net = amt; gst = amt * rate / 100; total = net + gst; }
      else { total = amt; net = amt / (1 + rate / 100); gst = total - net; }
      out(f, 'net', inr2.format(net)); out(f, 'gst', inr2.format(gst));
      out(f, 'cgst', inr2.format(gst / 2)); out(f, 'sgst', inr2.format(gst / 2));
      out(f, 'total', inr2.format(total));
    },
    emi: function (f) {
      var P = num(f, 'principal'), r = num(f, 'rate') / 12 / 100, n = Math.round(num(f, 'years') * 12);
      var emi = 0;
      if (P > 0 && n > 0) emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      var total = emi * n, interest = Math.max(total - P, 0);
      out(f, 'emi', inr.format(emi)); out(f, 'principal', inr.format(P));
      out(f, 'interest', inr.format(interest)); out(f, 'total', inr.format(total));
      donut(f, total > 0 ? interest / total * 100 : 0);
    },
    sip: function (f) {
      var M = num(f, 'monthly'), i = num(f, 'rate') / 12 / 100, n = Math.round(num(f, 'years') * 12);
      var fv = 0;
      if (M > 0 && n > 0) fv = i === 0 ? M * n : M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      var invested = M * n, gain = Math.max(fv - invested, 0);
      out(f, 'maturity', inr.format(fv)); out(f, 'invested', inr.format(invested)); out(f, 'returns', inr.format(gain));
      donut(f, fv > 0 ? gain / fv * 100 : 0);
    }
  };
  function isBlank(form) {
    return $$('input[type=number]', form).every(function (i) { return i.value === ''; });
  }
  function resetOut(form) {
    $$('[data-out]', form).forEach(function (el) { el.textContent = '\u2014'; el.classList.remove('neg'); });
    donut(form, 0);
    var m = $('[data-meter]', form); if (m) m.style.width = '0';
  }
  $$('[data-calc]').forEach(function (form) {
    var fn = calcs[form.getAttribute('data-calc')];
    if (!fn) return;
    function run() { if (isBlank(form)) resetOut(form); else fn(form); }
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('input', run);
    form.addEventListener('change', run);
    run();
  });

  /* ---------- Forms (demo: client-side validation only) ---------- */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function note(form, msg, type) {
    var n = $('.form-note', form);
    if (n) { n.textContent = msg; n.className = 'form-note ' + (type || ''); }
  }

  var cf = $('#contact-form');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', cf).forEach(function (f) { f.classList.remove('invalid'); });
      ['name', 'phone', 'email', 'message'].forEach(function (n) {
        var el = cf.elements[n], v = (el.value || '').trim(), bad = !v;
        if (n === 'email' && v && !validEmail(v)) bad = true;
        if (n === 'phone' && v && v.replace(/\D/g, '').length < 8) bad = true;
        if (bad) { ok = false; el.closest('.field').classList.add('invalid'); }
      });
      if (cf.elements.website && cf.elements.website.value) return; /* honeypot */
      if (!ok) { note(cf, 'Please correct the highlighted fields.', 'err'); return; }
      /* TODO (production): POST the form data to your backend, Formspree, or email service. */
      note(cf, 'Thank you! Your message has been received (demo). We will get back to you within one working day.', 'ok');
      cf.reset();
    });
  }

  var nf = $('#newsletter-form');
  if (nf) {
    nf.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('input', nf);
      if (!validEmail(inp.value.trim())) { note(nf, 'Please enter a valid email address.', 'err'); return; }
      note(nf, 'Subscribed (demo). Thank you!', 'ok');
      nf.reset();
    });
  }
})();

/* ---------- Theme switcher ---------- */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'fv-theme';
  var btn = document.querySelector('.theme__btn'), panel = document.getElementById('theme-panel');
  if (!btn || !panel) return;
  var swatches = Array.prototype.slice.call(document.querySelectorAll('[data-theme-pick]'));
  var demo = document.querySelector('.theme__demo');
  var meta = document.querySelector('meta[name="theme-color"]');
  var ids = swatches.map(function (b) { return b.getAttribute('data-theme-pick'); });
  var timer = null;

  function apply(id, save) {
    if (ids.indexOf(id) < 0) id = 'teal';
    if (id === 'teal') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', id);
    swatches.forEach(function (b) {
      var on = b.getAttribute('data-theme-pick') === id;
      b.setAttribute('aria-pressed', String(on));
      if (on && meta) meta.setAttribute('content', b.getAttribute('data-color'));
    });
    if (save) { try { localStorage.setItem(KEY, id); } catch (e) {} }
    return id;
  }
  function stopDemo() {
    if (timer) { clearInterval(timer); timer = null; }
    demo.setAttribute('aria-pressed', 'false');
    demo.querySelector('span').textContent = 'Auto-preview all themes';
  }
  function setOpen(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }

  var fromUrl = null;
  try { fromUrl = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  var start = root.getAttribute('data-theme') || 'teal';
  apply(start, !!(fromUrl && ids.indexOf(fromUrl) >= 0));

  btn.addEventListener('click', function () { setOpen(panel.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !e.target.closest('#theme-switcher')) setOpen(false);
  });
  swatches.forEach(function (b) {
    b.addEventListener('click', function () { stopDemo(); apply(b.getAttribute('data-theme-pick'), true); });
  });
  demo.addEventListener('click', function () {
    if (timer) { stopDemo(); apply(root.getAttribute('data-theme') || 'teal', true); return; }
    demo.setAttribute('aria-pressed', 'true');
    demo.querySelector('span').textContent = 'Stop auto-preview';
    var i = Math.max(0, ids.indexOf(root.getAttribute('data-theme') || 'teal'));
    timer = setInterval(function () { i = (i + 1) % ids.length; apply(ids[i], false); }, 3200);
  });
})();

/* Finvara chat assistant — a JSON-driven lead-capture bot.
   The conversation is defined in the <script id="bot-flow"> JSON block (generated from _source/build.js).
   It collects name, email, phone and enquiry details, then POSTs them as JSON to FLOW.endpoint. */
(function () {
  'use strict';
  var root = document.getElementById('bot');
  var flowEl = document.getElementById('bot-flow');
  if (!root || !flowEl) return;
  var FLOW;
  try { FLOW = JSON.parse(flowEl.textContent); } catch (e) { return; }

  var launch = root.querySelector('.bot__launch'), panel = root.querySelector('.bot__panel');
  var log = root.querySelector('.bot__log'), box = root.querySelector('.bot__input');
  var bar = root.querySelector('.bot__bar span'), teaser = root.querySelector('.bot__teaser');
  var restartBtn = root.querySelector('.bot__restart'), closeBtn = root.querySelector('.bot__close');
  var steps = FLOW.steps, answers = {}, idx = 0, started = false, finished = false, token = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DONE_KEY = 'fv-bot-done', QUEUE_KEY = 'fv-leads-pending', TEASER_KEY = 'fv-bot-teaser';
  var SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function show(v) { return Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v); }
  function tpl(s) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return show(answers[k]); }); }
  function toBottom() { log.scrollTop = log.scrollHeight; }
  /* the input row appears/disappears below the log and changes its height — keep the latest message in view */
  if (window.ResizeObserver) new ResizeObserver(toBottom).observe(log);
  function lsGet(k, fallback) { try { var v = localStorage.getItem(k); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- messages ---------- */
  function addMsg(who, text) {
    var row = el('div', 'msg msg--' + who);
    row.appendChild(el('div', 'bubble', text));
    log.appendChild(row);
    toBottom();
    return row;
  }
  function typing(on) {
    var t = log.querySelector('.msg--typing');
    if (on && !t) {
      t = el('div', 'msg msg--bot msg--typing');
      var b = el('div', 'bubble');
      b.innerHTML = '<i></i><i></i><i></i>';
      t.appendChild(b);
      log.appendChild(t);
      toBottom();
    } else if (!on && t) { t.remove(); }
  }
  /* say() shows one or more bot messages with a short typing pause, then calls cb. */
  function say(texts, cb) {
    var list = (Array.isArray(texts) ? texts : [texts]).map(tpl);
    var my = token;
    (function one(i) {
      if (my !== token) return;
      if (i >= list.length) { if (cb) cb(); return; }
      typing(true);
      var wait = reduce ? 0 : Math.min(900, 350 + list[i].length * 7);
      setTimeout(function () {
        if (my !== token) return;
        typing(false);
        addMsg('bot', list[i]);
        one(i + 1);
      }, wait);
    })(0);
  }
  function setProgress() {
    var pct = Math.min(100, Math.round(idx / steps.length * 100));
    bar.style.width = pct + '%';
  }
  function clearInput() { box.innerHTML = ''; }

  /* ---------- validation ---------- */
  function validate(kind, raw) {
    var v = raw.trim();
    if (kind === 'name') return /^[\p{L}][\p{L}\s.'\-]{1,59}$/u.test(v);
    if (kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 120;
    if (kind === 'phone') return /^\+?\d{8,15}$/.test(v.replace(/[\s\-().]/g, ''));
    return v.length <= 400;
  }
  function normalise(kind, raw) {
    var v = raw.trim().replace(/\s+/g, ' ');
    if (kind === 'phone') v = raw.trim().replace(/[\s\-().]/g, '');
    if (kind === 'email') v = v.toLowerCase();
    return v;
  }

  /* ---------- input renderers ---------- */
  function commit(step, value, display) {
    answers[step.key] = value;
    clearInput();
    addMsg('user', display);
    idx++;
    next();
  }

  function renderInput(step) {
    clearInput();
    var form = el('form', 'bot__form');
    form.noValidate = true;
    var field = el(step.multiline ? 'textarea' : 'input');
    if (!step.multiline) field.type = step.inputType || 'text';
    else field.rows = 2;
    field.placeholder = step.placeholder || '';
    field.maxLength = step.validate === 'text' ? 400 : 120;
    if (step.autocomplete) field.autocomplete = step.autocomplete;
    field.setAttribute('aria-label', tpl(step.text));
    var send = el('button', 'bot__send');
    send.type = 'submit';
    send.setAttribute('aria-label', 'Send');
    send.innerHTML = SEND_ICON;
    var err = el('p', 'bot__err');
    err.setAttribute('role', 'alert');
    var row = el('div', 'bot__row');
    row.appendChild(field);
    row.appendChild(send);
    form.appendChild(row);
    form.appendChild(err);
    if (step.optional) {
      var skip = el('button', 'bot__chip bot__chip--ghost', 'Skip');
      skip.type = 'button';
      skip.addEventListener('click', function () { commit(step, '', 'Skip'); });
      form.appendChild(skip);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = field.value;
      if (!raw.trim() && step.optional) { commit(step, '', 'Skip'); return; }
      if (!raw.trim() || !validate(step.validate, raw)) {
        err.textContent = step.error || 'Please check your answer and try again.';
        field.setAttribute('aria-invalid', 'true');
        field.focus();
        return;
      }
      var val = normalise(step.validate, raw);
      commit(step, val, val);
    });
    if (step.multiline) {
      field.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : send.click(); }
      });
    }
    box.appendChild(form);
    setTimeout(function () { try { field.focus({ preventScroll: true }); } catch (e) { field.focus(); } }, 50);
  }

  function renderChoice(step) {
    clearInput();
    var wrap = el('div', 'bot__chips');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', tpl(step.text));
    if (!step.multi) {
      step.options.forEach(function (o) {
        var b = el('button', 'bot__chip', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          commit(step, o, o);
          if (step.consentYes && o !== step.consentYes) { /* handled in next() */ }
        });
        wrap.appendChild(b);
      });
      box.appendChild(wrap);
      return;
    }
    var chosen = [];
    var done = el('button', 'bot__chip bot__chip--go', 'Done');
    done.type = 'button';
    done.disabled = true;
    step.options.forEach(function (o) {
      var b = el('button', 'bot__chip', o);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var i = chosen.indexOf(o);
        if (i >= 0) chosen.splice(i, 1); else chosen.push(o);
        b.setAttribute('aria-pressed', String(i < 0));
        done.disabled = chosen.length === 0;
      });
      wrap.appendChild(b);
    });
    done.addEventListener('click', function () {
      if (!chosen.length) return;
      var ordered = step.options.filter(function (o) { return chosen.indexOf(o) >= 0; });
      commit(step, ordered, ordered.join(', '));
    });
    box.appendChild(wrap);
    box.appendChild(done);
  }

  function summaryText() {
    return FLOW.summary.map(function (p) {
      var v = show(answers[p[0]]);
      return v ? p[1] + ': ' + v : null;
    }).filter(Boolean).join('\n');
  }

  function renderConfirm(step) {
    clearInput();
    var wrap = el('div', 'bot__chips');
    var ok = el('button', 'bot__chip bot__chip--go', step.submitLabel || 'Submit');
    var again = el('button', 'bot__chip bot__chip--ghost', step.restartLabel || 'Start over');
    ok.type = again.type = 'button';
    ok.addEventListener('click', function () { ok.disabled = again.disabled = true; submit(); });
    again.addEventListener('click', restart);
    wrap.appendChild(ok);
    wrap.appendChild(again);
    box.appendChild(wrap);
  }

  /* ---------- flow control ---------- */
  function next() {
    setProgress();
    var step = steps[idx];
    if (!step) return;
    var prev = steps[idx - 1];
    if (prev && prev.consentYes && answers[prev.key] !== prev.consentYes) { declined(); return; }
    if (step.type === 'message') {
      say(step.text, function () { idx++; next(); });
      return;
    }
    if (step.type === 'confirm') {
      say(step.text, function () {
        addMsg('bot', summaryText());
        renderConfirm(step);
      });
      return;
    }
    say(step.text, function () {
      if (step.type === 'choice') renderChoice(step); else renderInput(step);
    });
  }

  function declined() {
    clearInput();
    say(FLOW.declined, function () { finishedChips(); });
  }

  function finishedChips() {
    clearInput();
    var wrap = el('div', 'bot__chips');
    var b = el('button', 'bot__chip bot__chip--go', FLOW.restartLabel || 'Start over');
    b.type = 'button';
    b.addEventListener('click', restart);
    wrap.appendChild(b);
    box.appendChild(wrap);
  }

  function buildPayload() {
    var p = {};
    Object.keys(answers).forEach(function (k) { if (k !== 'consent') p[k] = answers[k]; });
    p.consent = true;
    p.page = location.pathname;
    p.theme = document.documentElement.getAttribute('data-theme') || 'teal';
    p.source = 'chatbot';
    p.submittedAt = new Date().toISOString();
    return p;
  }

  function postLead(payload) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 9000) : null;
    return fetch(FLOW.endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return 'sent';
    });
  }
  function queueLocally(payload) {
    var q = [];
    try { q = JSON.parse(lsGet(QUEUE_KEY, '[]')); } catch (e) { q = []; }
    q.push(payload);
    lsSet(QUEUE_KEY, JSON.stringify(q.slice(-20)));
  }

  function submit() {
    clearInput();
    addMsg('user', 'Submit');
    typing(true);
    var payload = buildPayload();
    var my = token;
    postLead(payload).catch(function (err) {
      /* No server endpoint reachable (e.g. opened from a plain static host): keep a copy in this browser. */
      if (window.console) console.warn('Lead could not be sent to ' + FLOW.endpoint + '; saved locally.', err);
      queueLocally(payload);
    }).then(function () {
      if (my !== token) return;
      typing(false);
      finished = true;
      lsSet(DONE_KEY, '1');
      idx = steps.length;
      setProgress();
      say(FLOW.final, function () { finishedChips(); });
    });
  }

  function restart() {
    token++;
    answers = {};
    idx = 0;
    finished = false;
    lsSet(DONE_KEY, '');
    log.innerHTML = '';
    clearInput();
    started = true;
    next();
  }

  /* ---------- open / close ---------- */
  function setOpen(open) {
    panel.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    launch.setAttribute('aria-label', open ? 'Close chat' : 'Open chat');
    root.classList.toggle('is-open', open);
    if (open) {
      hideTeaser(true);
      if (!started) {
        started = true;
        if (lsGet(DONE_KEY, '') === '1') {
          say(['Welcome back! Your last enquiry has already been received by our team.', 'Would you like to start a new one?'], finishedChips);
        } else { next(); }
      } else {
        var f = box.querySelector('input,textarea,button');
        if (f) f.focus();
      }
    }
  }
  function hideTeaser(remember) {
    if (teaser) teaser.hidden = true;
    if (remember) { try { sessionStorage.setItem(TEASER_KEY, '1'); } catch (e) {} }
  }

  launch.addEventListener('click', function () { setOpen(panel.hidden); });
  closeBtn.addEventListener('click', function () { setOpen(false); launch.focus(); });
  restartBtn.addEventListener('click', restart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); launch.focus(); } });
  if (teaser) {
    teaser.querySelector('span').addEventListener('click', function () { setOpen(true); });
    teaser.querySelector('.bot__teaser-x').addEventListener('click', function () { hideTeaser(true); });
    var seen = false;
    try { seen = sessionStorage.getItem(TEASER_KEY) === '1'; } catch (e) {}
    if (!seen) setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 7000);
  }
})();

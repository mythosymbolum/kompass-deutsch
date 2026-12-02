/* Kompass Deutsch — движок интерактивных презентаций.
   Урок описывается объектом и запускается так: Kompass.start({...}).
   Результаты хранятся только в localStorage этого устройства. */
(function () {
  'use strict';

  var PREFIX = 'kompass:';
  var BASE_URL = 'https://mythosymbolum.github.io/kompass-deutsch/';

  /* ---------- Хранилище (может быть недоступно — тогда всё работает без сохранения) ---------- */
  var store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    keys: function () { try { return Object.keys(localStorage).filter(function (k) { return k.indexOf(PREFIX) === 0; }); } catch (e) { return []; } }
  };

  /* ---------- Хелперы ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      [].concat(kid).forEach(function (c) { e.append(c && c.nodeType ? c : document.createTextNode(String(c))); });
    }
    return e;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function strip(html) { var d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Sehr gut!', 'Prima!', 'Toll!'];
  function praise() { return PRAISE[Math.floor(Math.random() * PRAISE.length)]; }

  /* ---------- Проверка ответа ---------- */
  function norm(s) {
    return String(s).normalize('NFC').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim()
      .replace(/\s+([?!.,;:])/g, '$1').replace(/[.!?,;:]+$/, '').trim();
  }
  function translit(s) {
    return s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  }
  function check(input, answers) {
    var a = norm(input), i, b;
    for (i = 0; i < answers.length; i++) { if (a === norm(answers[i])) return { ok: true, ans: answers[i] }; }
    for (i = 0; i < answers.length; i++) {
      b = norm(answers[i]);
      if (a.toLowerCase() === b.toLowerCase()) return { ok: true, ans: answers[i], note: 'Следи за заглавными буквами: «' + answers[i] + '».' };
    }
    for (i = 0; i < answers.length; i++) {
      b = norm(answers[i]);
      if (translit(a).toLowerCase() === translit(b).toLowerCase()) return { ok: true, ans: answers[i], note: 'Засчитано. Правильное написание: «' + answers[i] + '» (ä, ö, ü, ß).' };
    }
    return { ok: false, ans: answers[0] };
  }

  var PHASES = {
    start: ['Kompass-Start', ''], warm: ['Aufwärmen · разминка', 'k-warm'], theorie: ['Theorie · правило', ''],
    ueben: ['Üben · тренировка', 'k-ueben'], festigen: ['Festigen · закрепление', 'k-festigen'],
    ziel: ['Ziel · итог', 'k-ziel'], memo: ['Merkzettel · памятка', 'k-memo']
  };
  var SCORED = { choice: 1, gap: 1, write: 1, order: 1, match: 1, diktat: 1 };

  /* =====================================================================
     Урок
     ===================================================================== */
  function start(L) {
    var part = L.part || 'stunde';
    var KEY = PREFIX + L.id + ':' + part;
    var home = L.home || '../../';
    var root = document.documentElement;
    var params = new URLSearchParams(location.search);
    if (params.get('mode') === 'show') root.classList.add('show');

    var t0 = Date.now();
    var run = { id: L.id, nr: L.nr, part: part, title: L.title, started: new Date().toISOString(), finished: null, durationSec: 0, score: 0, max: 0, blocks: {} };

    function score() {
      var s = 0, m = 0;
      Object.keys(run.blocks).forEach(function (k) {
        var b = run.blocks[k]; m += b.max;
        Object.keys(b.items).forEach(function (j) { if (b.items[j].ok) s++; });
      });
      return { score: s, max: m, pct: m ? Math.round(s * 100 / m) : 0 };
    }
    function save() {
      var answered = Object.keys(run.blocks).some(function (k) { return Object.keys(run.blocks[k].items).length; });
      if (!answered) return;
      var sc = score();
      run.score = sc.score; run.max = sc.max; run.durationSec = Math.round((Date.now() - t0) / 1000);
      var rec = store.get(KEY) || { id: L.id, nr: L.nr, part: part, title: L.title, runs: [] };
      var idx = -1;
      rec.runs.forEach(function (r, i) { if (r.started === run.started) idx = i; });
      if (idx >= 0) rec.runs[idx] = run; else rec.runs.push(run);
      rec.runs = rec.runs.slice(-10);
      store.set(KEY, rec);
    }

    /* --- Каркас страницы --- */
    var app = document.getElementById('app');
    var scoreEl = h('span', { class: 'score', title: 'Правильно с первой попытки' }, '★ 0');
    var modeBtn = h('button', { class: 'modebtn', type: 'button', title: 'Режим показа на большом экране (клавиша P)', onclick: toggleShow }, '⛶');
    var top = h('header', { class: 'top' },
      h('a', { class: 'logo', href: home }, h('img', { src: home + 'assets/kompass.svg', alt: '' }), 'Kompass'),
      h('div', { class: 'ttl' }, 'Stunde ' + L.nr + ' · ' + (part === 'ha' ? 'Hausaufgabe' : 'Unterricht') + ' · ' + L.title),
      scoreEl, modeBtn);
    var bar = h('i');
    var stage = h('main', { class: 'stage' });
    var prev = h('button', { class: 'btn ghost', type: 'button', onclick: function () { go(cur - 1); } }, '← Назад');
    var next = h('button', { class: 'btn', type: 'button', onclick: function () { go(cur + 1); } }, 'Далее →');
    var count = h('span', { class: 'count' });
    app.append(top, h('div', { class: 'progress' }, bar), stage, h('nav', { class: 'nav' }, prev, count, next));

    function toggleShow() {
      root.classList.toggle('show');
      document.querySelectorAll('details.teacher').forEach(function (d) { d.open = root.classList.contains('show'); });
    }
    function updateScore() { var s = score(); scoreEl.textContent = '★ ' + s.score + ' / ' + s.max; }

    /* --- Слайды --- */
    var slides = L.slides.map(function (s, i) {
      var el = h('section', { class: 'slide', hidden: true, 'data-type': s.type });
      var ph = PHASES[s.phase] || PHASES.theorie;
      if (s.type !== 'result') {
        el.append(h('div', { class: 'kicker ' + ph[1] }, ph[0], s.time ? h('span', { class: 'tm' }, '· ' + s.time) : null));
        if (s.title) el.append(h(i === 0 ? 'h1' : 'h2', { html: s.title }));
        if (s.task) el.append(h('p', { class: 'task', html: s.task }));
      }
      var box = h('div'); el.append(box);
      var ctx = null;
      if (SCORED[s.type]) {
        var max = s.type === 'match' ? s.pairs.length : s.items.length;
        var b = run.blocks[i] = { title: strip(s.title || ''), max: max, items: {} };
        ctx = {
          record: function (j, ok, info) {
            var it = b.items[j];
            if (it) { it.tries++; if (ok) it.solved = true; }
            else b.items[j] = { ok: ok, solved: ok, tries: 1, q: info.q, correct: info.correct, given: info.given };
            save(); updateScore();
          },
          reveal: function (j, info) {
            if (!b.items[j]) b.items[j] = { ok: false, solved: false, tries: 0, q: info.q, correct: info.correct, given: '—' };
            b.items[j].revealed = true; save(); updateScore();
          }
        };
      }
      (R[s.type] || R.text)(s, box, ctx, { L: L, home: home, el: el });
      stage.append(el);
      return { s: s, el: el, box: box };
    });

    var cur = -1;
    function go(n) {
      n = Math.max(0, Math.min(slides.length - 1, n));
      if (n === cur) return;
      if (cur >= 0) slides[cur].el.hidden = true;
      cur = n;
      var sl = slides[n];
      if (sl.s.type === 'result') { sl.box.innerHTML = ''; renderResult(sl.box); }
      sl.el.hidden = false;
      prev.disabled = n === 0;
      next.hidden = n === slides.length - 1;
      count.textContent = (n + 1) + ' / ' + slides.length;
      bar.style.width = ((n + 1) * 100 / slides.length) + '%';
      try { history.replaceState(null, '', location.pathname + location.search + '#' + (n + 1)); } catch (e) { }
      window.scrollTo(0, 0);
    }

    document.addEventListener('keydown', function (e) {
      var t = e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
      else if (e.key === 'p' || e.key === 'P') toggleShow();
    });
    var tx = null, ty = null;
    stage.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (tx == null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 45) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    /* --- Итог --- */
    function shareText() {
      var s = score();
      var lines = ['Kompass Deutsch · Stunde ' + L.nr + ' · ' + (part === 'ha' ? 'домашнее задание' : 'занятие'),
        L.title,
        'Результат: ' + s.score + ' из ' + s.max + ' (' + s.pct + ' %) · ' + Math.max(1, Math.round((Date.now() - t0) / 60000)) + ' мин'];
      var m = mistakes();
      if (m.length) { lines.push('', 'Ошибки:'); m.forEach(function (x) { lines.push('• ' + x.q + ' → ' + x.correct + (x.given && x.given !== '—' ? ' (было: ' + x.given + ')' : '')); }); }
      else lines.push('Без ошибок! 🎉');
      return lines.join('\n');
    }
    function mistakes() {
      var out = [];
      Object.keys(run.blocks).forEach(function (k) {
        var b = run.blocks[k];
        Object.keys(b.items).forEach(function (j) { var it = b.items[j]; if (!it.ok) out.push(it); });
      });
      return out;
    }
    function renderResult(box) {
      run.finished = new Date().toISOString(); save();
      var s = score();
      var msg = s.pct >= 90 ? ['Ausgezeichnet!', 'Отлично, почти без ошибок.'] : s.pct >= 75 ? ['Sehr gut!', 'Очень хорошо. Посмотри на ошибки ниже.'] :
        s.pct >= 50 ? ['Gut!', 'Есть что повторить. Ошибки ниже.'] : ['Weiter üben!', 'Повтори правило и пройди ещё раз, получится!'];
      var ring = h('div', { class: 'ring', style: '--p:' + s.pct }, h('div', null, h('span', null, s.pct + ' %', h('small', null, s.score + ' из ' + s.max))));
      var blocks = h('div', { class: 'card blocks' }, h('h3', null, 'По заданиям'));
      Object.keys(run.blocks).forEach(function (k) {
        var b = run.blocks[k], ok = Object.keys(b.items).filter(function (j) { return b.items[j].ok; }).length;
        blocks.append(h('div', { class: 'b' }, h('span', null, b.title), h('span', null, ok + '/' + b.max),
          h('div', { class: 'bar' }, h('i', { style: 'width:' + (b.max ? ok * 100 / b.max : 0) + '%' }))));
      });
      var m = mistakes();
      var mist = h('div', { class: 'card mist' }, h('h3', null, m.length ? 'Над этим поработать' : 'Ошибок нет 🎉'));
      if (m.length) {
        var ul = h('ul');
        m.forEach(function (x) { ul.append(h('li', null, x.q + ' → ', h('span', { class: 'c' }, x.correct))); });
        mist.append(ul);
      }
      var fbk = h('div', { class: 'fb' });
      var sendBtn = h('button', { class: 'btn brass', type: 'button', onclick: function () {
        var text = shareText();
        if (navigator.share) {
          navigator.share({ title: 'Kompass Deutsch · Stunde ' + L.nr, text: text }).catch(function () { });
        } else copy(text, fbk);
      } }, '📤 Отправить результат');
      var copyBtn = h('button', { class: 'btn ghost', type: 'button', onclick: function () { copy(shareText(), fbk); } }, 'Скопировать');
      var dlBtn = h('button', { class: 'btn ghost', type: 'button', onclick: function () {
        save();
        var blob = new Blob([JSON.stringify(run, null, 2)], { type: 'application/json' });
        var a = h('a', { href: URL.createObjectURL(blob), download: 'kompass-' + L.id + '-' + part + '-' + run.started.slice(0, 10) + '.json' });
        document.body.append(a); a.click(); a.remove();
      } }, 'Скачать файл');
      var again = h('button', { class: 'btn ghost', type: 'button', onclick: function () { location.href = location.pathname + location.search; } }, 'Пройти заново');
      box.append(h('div', { class: 'result' },
        h('div', { class: 'kicker k-ziel' }, 'Ziel erreicht · готово'),
        h('h2', null, msg[0]), h('p', { class: 'task' }, msg[1]), ring,
        h('div', { class: 'actions' }, sendBtn, copyBtn, dlBtn), fbk));
      if (L.next) {
        box.append(h('div', { class: 'card hero' },
          h('div', null, h('h3', null, L.next.title), h('p', { class: 'task', html: L.next.text || '' }),
            h('a', { class: 'btn', href: L.next.href }, L.next.button || 'Открыть →')),
          L.next.qr ? h('div', { class: 'qr' }, h('img', { src: L.next.qr, alt: 'QR-код' }), h('small', null, 'на телефоне')) : null));
      }
      box.append(blocks, mist, h('div', { class: 'actions' }, again, h('a', { class: 'btn ghost', href: home }, 'На главную'), h('a', { class: 'btn ghost', href: home + 'fortschritt.html' }, 'Мой прогресс')));
    }

    updateScore();
    var startAt = parseInt((location.hash || '').slice(1), 10);
    go(startAt > 0 ? startAt - 1 : 0);
  }

  function copy(text, fbk) {
    function done() { fbk.className = 'fb ok'; fbk.textContent = 'Скопировано! Вставь в WhatsApp.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() {
      var ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { fbk.textContent = 'Не получилось скопировать.'; }
      ta.remove();
    }
  }

  /* =====================================================================
     Типы слайдов
     ===================================================================== */
  var R = {};

  R.text = function (s, box) { if (s.html) box.innerHTML = s.html; };

  R.start = function (s, box) {
    var left = h('div', { html: s.html || '' });
    var hero = h('div', { class: 'hero' }, left);
    if (s.qr) hero.append(h('div', { class: 'qr' }, h('img', { src: s.qr, alt: 'QR-код этой страницы' }), h('small', null, s.qrText || 'Открой на телефоне')));
    box.append(hero);
  };

  R.speak = function (s, box) {
    if (s.html) box.append(h('div', { html: s.html }));
    if (s.hints) {
      var d = h('details', { class: 'card' }, h('summary', null, 'Подсказки'));
      var ul = h('ul'); s.hints.forEach(function (x) { ul.append(h('li', { html: x })); }); d.append(ul); box.append(d);
    }
    if (s.teacher) box.append(h('details', { class: 'teacher', open: document.documentElement.classList.contains('show') }, h('summary', null, 'Для преподавателя'), h('div', { html: s.teacher })));
  };

  R.flash = function (s, box) {
    var g = h('div', { class: 'flash' });
    s.cards.forEach(function (c) {
      var b = h('button', { class: 'fc', type: 'button' }, c[0]);
      b.addEventListener('click', function () { var f = b.classList.toggle('flip'); b.textContent = f ? c[1] : c[0]; });
      g.append(b);
    });
    box.append(g);
  };

  R.choice = function (s, box, ctx) {
    s.items.forEach(function (it, j) {
      var card = h('div', { class: 'item' }, h('div', { class: 'q' }, h('span', { class: 'num' }, (j + 1) + '.'), h('span', { html: it.q })));
      var opts = h('div', { class: 'opts' });
      var fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      shuffle(it.options).forEach(function (o) {
        var b = h('button', { class: 'opt', type: 'button' }, o);
        b.addEventListener('click', function () {
          if (card.classList.contains('done')) return;
          var ok = o === it.answer;
          ctx.record(j, ok, { q: strip(it.q), correct: it.answer, given: o });
          if (ok) {
            b.classList.add('ok'); card.classList.add('done');
            opts.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
            fb.className = 'fb ok'; fb.innerHTML = '✓ ' + praise() + (it.explain ? '<span class="why">' + it.explain + '</span>' : '');
          } else {
            b.classList.add('bad'); b.disabled = true;
            fb.className = 'fb bad'; fb.innerHTML = '✗ ' + (it.hint || 'Не совсем. Попробуй ещё раз.');
          }
        });
        opts.append(b);
      });
      card.append(opts, fb); box.append(card);
    });
  };

  function checker(card, inputs, getAns, j, ctx, info) {
    var fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    var btn = h('button', { class: 'btn', type: 'button' }, 'Проверить');
    var show = h('button', { class: 'btn ghost', type: 'button', hidden: true }, 'Показать ответ');
    function lock() { card.classList.add('done'); inputs.forEach(function (i) { i.readOnly = true; }); btn.disabled = true; show.hidden = true; }
    function run() {
      if (card.classList.contains('done')) return;
      if (inputs.some(function (i) { return !i.value.trim(); })) { fb.className = 'fb'; fb.textContent = 'Сначала впиши ответ.'; return; }
      var res = inputs.map(function (inp, k) { return check(inp.value, getAns(k)); });
      var ok = res.every(function (r) { return r.ok; });
      res.forEach(function (r, k) { inputs[k].classList.toggle('ok', r.ok); inputs[k].classList.toggle('bad', !r.ok); });
      ctx.record(j, ok, { q: info.q, correct: info.correct, given: inputs.map(function (i) { return i.value.trim(); }).join(' / ') });
      if (ok) {
        lock();
        var notes = res.map(function (r) { return r.note; }).filter(Boolean);
        fb.className = 'fb ok';
        fb.innerHTML = '✓ ' + (notes.length ? esc(notes.join(' ')) : praise()) + (info.explain ? '<span class="why">' + info.explain + '</span>' : '');
      } else {
        fb.className = 'fb bad'; fb.innerHTML = '✗ ' + (info.hint || 'Пока неверно. Исправь и проверь ещё раз.');
        show.hidden = false;
      }
    }
    btn.addEventListener('click', run);
    inputs.forEach(function (i) {
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } });
      i.addEventListener('input', function () { i.classList.remove('bad'); });
    });
    show.addEventListener('click', function () {
      inputs.forEach(function (inp, k) { inp.value = getAns(k)[0]; inp.classList.remove('bad'); inp.classList.add('shown'); });
      lock(); ctx.reveal(j, { q: info.q, correct: info.correct });
      fb.className = 'fb shown'; fb.innerHTML = 'Правильно: <b>' + esc(info.correct) + '</b>' + (info.explain ? '<span class="why">' + info.explain + '</span>' : '');
    });
    card.append(h('div', { class: 'actions' }, btn, show), fb);
  }

  var INPUT_ATTRS = { type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false' };
  function input(cls, extra) { var a = Object.assign({ class: cls }, INPUT_ATTRS, extra || {}); return h('input', a); }

  R.gap = function (s, box, ctx) {
    s.items.forEach(function (it, j) {
      var card = h('div', { class: 'item' });
      var line = h('div', { class: 'q gapline' }, h('span', { class: 'num' }, (j + 1) + '.'));
      var inputs = [];
      it.text.split(/\[([^\]]+)\]/).forEach(function (part, k) {
        if (k % 2 === 0) { line.append(h('span', { html: part })); return; }
        var ans = part.split('|');
        var inp = input('gap', { 'aria-label': 'пропуск' });
        inp.style.width = (Math.max.apply(null, ans.map(function (a) { return a.length; })) + 3) + 'ch';
        inp._ans = ans; inputs.push(inp); line.append(inp);
      });
      card.append(line);
      var full = strip(it.text.replace(/\[([^\]|]+)[^\]]*\]/g, '$1'));
      checker(card, inputs, function (k) { return inputs[k]._ans; }, j, ctx,
        { q: strip(it.text.replace(/\[[^\]]+\]/g, '…')), correct: full, hint: it.hint || s.hint, explain: it.explain });
      box.append(card);
    });
  };

  R.write = function (s, box, ctx) {
    s.items.forEach(function (it, j) {
      var card = h('div', { class: 'item' }, h('div', { class: 'q' }, h('span', { class: 'num' }, (j + 1) + '.'), h('span', { html: it.q })));
      var inp = input('write', { placeholder: it.placeholder || s.placeholder || 'Твой ответ…', inputmode: s.digits ? 'numeric' : null, 'aria-label': 'ответ' });
      card.append(inp);
      checker(card, [inp], function () { return it.answers; }, j, ctx,
        { q: strip(it.q), correct: it.answers[0], hint: it.hint || s.hint, explain: it.explain });
      box.append(card);
    });
  };

  R.diktat = function (s, box, ctx) {
    box.append(h('details', { class: 'teacher', open: document.documentElement.classList.contains('show') },
      h('summary', null, 'Для преподавателя: что диктовать'),
      h('div', { class: 'say' }, s.items.map(function (it, j) { return h('span', null, (j + 1) + ') ' + it.say); }))));
    var grid = h('div', { class: 'wgrid' });
    s.items.forEach(function (it, j) {
      var card = h('div', { class: 'item', style: 'margin:0' }, h('div', { class: 'q' }, h('span', { class: 'num' }, (j + 1) + '.'), s.label || 'Число'));
      var inp = input('write', { inputmode: s.digits === false ? null : 'numeric', placeholder: s.placeholder || 'цифрами', 'aria-label': 'ответ ' + (j + 1) });
      card.append(inp);
      checker(card, [inp], function () { return it.answers || [it.say]; }, j, ctx, { q: 'Диктант №' + (j + 1), correct: it.say, hint: 'Нет. Попроси повторить ещё раз.' });
      grid.append(card);
    });
    box.append(grid);
  };

  R.order = function (s, box, ctx) {
    s.items.forEach(function (it, j) {
      var tiles = it.tiles, punct = it.punct == null ? '?' : it.punct;
      var sols = [tiles].concat(it.alts || []).map(function (a) { return a.join(' ').toLowerCase(); });
      var correctText = cap(tiles.join(' ')) + punct;
      var order, guard = 0;
      do { order = shuffle(tiles.map(function (t, k) { return k; })); guard++; }
      while (guard < 20 && tiles.length > 1 && order.every(function (v, k) { return tiles[v] === tiles[k]; }));
      var card = h('div', { class: 'item order' });
      card.append(h('div', { class: 'q' }, h('span', { class: 'num' }, (j + 1) + '.'), h('span', { html: it.q || s.q || 'Собери вопрос' })));
      var line = h('div', { class: 'line' }), bank = h('div', { class: 'bank' });
      var chosen = [], btns = {};
      function render() {
        line.innerHTML = '';
        if (!chosen.length) line.append(h('span', { class: 'ph' }, 'Нажимай на слова по порядку…'));
        chosen.forEach(function (k, pos) {
          var b = h('button', { class: 'tile in', type: 'button' }, pos === 0 ? cap(tiles[k]) : tiles[k]);
          b.addEventListener('click', function () { if (card.classList.contains('done')) return; chosen.splice(pos, 1); btns[k].hidden = false; card.classList.remove('wrong'); render(); });
          line.append(b);
        });
        if (chosen.length === tiles.length) line.append(h('span', { class: 'punct' }, punct));
      }
      order.forEach(function (k) {
        var b = h('button', { class: 'tile', type: 'button' }, tiles[k]);
        b.addEventListener('click', function () { if (card.classList.contains('done')) return; chosen.push(k); b.hidden = true; card.classList.remove('wrong'); render(); });
        btns[k] = b; bank.append(b);
      });
      render();
      var fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      var chk = h('button', { class: 'btn', type: 'button' }, 'Проверить');
      var reset = h('button', { class: 'btn ghost', type: 'button' }, 'Сбросить');
      var show = h('button', { class: 'btn ghost', type: 'button', hidden: true }, 'Показать ответ');
      function lock() { card.classList.add('done'); chk.disabled = true; reset.hidden = true; show.hidden = true; }
      chk.addEventListener('click', function () {
        if (card.classList.contains('done')) return;
        if (chosen.length < tiles.length) { fb.className = 'fb'; fb.textContent = 'Используй все слова.'; return; }
        var given = chosen.map(function (k) { return tiles[k]; }).join(' ');
        var ok = sols.indexOf(given.toLowerCase()) >= 0;
        ctx.record(j, ok, { q: 'Собери: ' + tiles.join(' / '), correct: correctText, given: cap(given) + punct });
        if (ok) { lock(); fb.className = 'fb ok'; fb.innerHTML = '✓ ' + praise() + (it.explain ? '<span class="why">' + it.explain + '</span>' : ''); }
        else { card.classList.remove('wrong'); void card.offsetWidth; card.classList.add('wrong'); fb.className = 'fb bad'; fb.innerHTML = '✗ ' + (it.hint || s.hint || 'Порядок слов неверный.'); show.hidden = false; }
      });
      reset.addEventListener('click', function () { if (card.classList.contains('done')) return; chosen = []; Object.keys(btns).forEach(function (k) { btns[k].hidden = false; }); card.classList.remove('wrong'); fb.textContent = ''; render(); });
      show.addEventListener('click', function () {
        chosen = tiles.map(function (t, k) { return k; }); Object.keys(btns).forEach(function (k) { btns[k].hidden = true; });
        render(); card.classList.remove('wrong'); lock(); ctx.reveal(j, { q: 'Собери: ' + tiles.join(' / '), correct: correctText });
        fb.className = 'fb shown'; fb.innerHTML = 'Правильно: <b>' + esc(correctText) + '</b>';
      });
      card.append(line, bank, h('div', { class: 'actions' }, chk, reset, show), fb);
      box.append(card);
    });
  };

  R.match = function (s, box, ctx) {
    var pairs = s.pairs, sel = null, done = 0;
    var card = h('div', { class: 'item match' });
    var Lc = h('div', { class: 'col' }), Rc = h('div', { class: 'col' });
    var fb = h('div', { class: 'fb', 'aria-live': 'polite' }, 'Нажми слово слева, потом его перевод справа.');
    var left = {};
    shuffle(pairs.map(function (p, i) { return i; })).forEach(function (i) {
      var b = h('button', { class: 'mt', type: 'button' }, pairs[i][0]);
      b.addEventListener('click', function () {
        if (b.classList.contains('ok')) return;
        Lc.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); });
        sel = i; b.classList.add('sel');
      });
      left[i] = b; Lc.append(b);
    });
    shuffle(pairs.map(function (p, i) { return i; })).forEach(function (i) {
      var b = h('button', { class: 'mt', type: 'button' }, pairs[i][1]);
      b.addEventListener('click', function () {
        if (b.classList.contains('ok')) return;
        if (sel == null) { fb.className = 'fb'; fb.textContent = 'Сначала выбери слово слева.'; return; }
        var ok = sel === i;
        ctx.record(sel, ok, { q: pairs[sel][0], correct: pairs[sel][0] + ' — ' + pairs[sel][1], given: pairs[i][1] });
        if (ok) {
          left[sel].classList.remove('sel'); left[sel].classList.add('ok'); b.classList.add('ok');
          left[sel].disabled = b.disabled = true; sel = null; done++;
          fb.className = 'fb ok'; fb.textContent = done === pairs.length ? '✓ Все пары найдены!' : '✓ ' + praise();
        } else {
          b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad');
          fb.className = 'fb bad'; fb.textContent = '✗ Это не пара. Попробуй ещё.';
        }
      });
      Rc.append(b);
    });
    card.append(Lc, Rc, fb); box.append(card);
  };

  /* =====================================================================
     Главная и прогресс
     ===================================================================== */
  function records() {
    var out = {};
    store.keys().forEach(function (k) { var r = store.get(k); if (r && r.runs) out[k.slice(PREFIX.length)] = r; });
    return out;
  }
  function best(rec) {
    if (!rec || !rec.runs || !rec.runs.length) return null;
    var fin = rec.runs.filter(function (r) { return r.finished && r.max; });
    if (!fin.length) return { pct: null, last: rec.runs[rec.runs.length - 1] };
    var b = fin.reduce(function (a, r) { return r.score / r.max > a.score / a.max ? r : a; });
    return { pct: Math.round(b.score * 100 / b.max), runs: fin.length, last: fin[fin.length - 1] };
  }
  function badge(rec) {
    var b = best(rec);
    if (!b) return h('span', { class: 'badge todo' }, 'не начато');
    if (b.pct == null) return h('span', { class: 'badge todo' }, 'начато');
    return h('span', { class: 'badge' }, '✓ ' + b.pct + ' %');
  }

  function home(kurs) {
    var app = document.getElementById('app'); app.className = 'home';
    var recs = records();
    var stage = h('main', { class: 'stage' });
    stage.append(h('div', { class: 'hero-home' }, h('img', { src: 'assets/kompass.svg', alt: '' }), h('h1', null, 'Kompass Deutsch'),
      h('p', { class: 'sub' }, 'Немецкий шаг за шагом: занятия и домашние задания.')));
    stage.append(h('div', { class: 'actions', style: 'justify-content:center' }, h('a', { class: 'btn ghost', href: 'fortschritt.html' }, '📈 Мой прогресс')));
    kurs.slice().reverse().forEach(function (k) {
      var base = 'stunden/' + k.id + '/';
      stage.append(h('article', { class: 'card lesson' },
        h('div', { class: 'nr' }, k.nr),
        h('div', null, h('h3', null, k.title), h('div', { class: 'lk' }, k.lektion),
          h('div', { class: 'tags' }, (k.themen || []).map(function (t) { return h('span', null, t); }))),
        h('div', { class: 'actions' },
          h('a', { class: 'btn', href: base }, 'Занятие'), badge(recs[k.id + ':stunde']),
          h('a', { class: 'btn ghost', href: base + 'hausaufgabe.html' }, 'Домашнее задание'), badge(recs[k.id + ':ha']))));
    });
    stage.append(h('p', { class: 'note' }, 'Результаты сохраняются только на этом устройстве.'));
    app.append(stage);
  }

  function progress(kurs) {
    var app = document.getElementById('app'); app.className = 'home';
    var recs = records();
    var stage = h('main', { class: 'stage' });
    stage.append(h('a', { class: 'logo', href: './', style: 'display:inline-flex;gap:.4rem;align-items:center;text-decoration:none;font-family:var(--serif);font-weight:700' },
      h('img', { src: 'assets/kompass.svg', alt: '', style: 'width:28px' }), 'Kompass Deutsch'));
    stage.append(h('h1', null, 'Мой прогресс'));
    var all = [];
    kurs.forEach(function (k) { ['stunde', 'ha'].forEach(function (p) { var b = best(recs[k.id + ':' + p]); if (b && b.pct != null) all.push(b.pct); }); });
    var avg = all.length ? Math.round(all.reduce(function (a, b) { return a + b; }, 0) / all.length) : 0;
    var doneSt = kurs.filter(function (k) { var b = best(recs[k.id + ':stunde']); return b && b.pct != null; }).length;
    var doneHa = kurs.filter(function (k) { var b = best(recs[k.id + ':ha']); return b && b.pct != null; }).length;
    stage.append(h('div', { class: 'stats' },
      h('div', null, h('b', null, doneSt + '/' + kurs.length), h('small', null, 'занятий')),
      h('div', null, h('b', null, doneHa + '/' + kurs.length), h('small', null, 'домашних')),
      h('div', null, h('b', null, all.length ? avg + ' %' : '—'), h('small', null, 'средний балл'))));
    var tb = h('tbody');
    kurs.forEach(function (k) {
      function cell(p) {
        var b = best(recs[k.id + ':' + p]);
        if (!b || b.pct == null) return h('td', null, '—');
        return h('td', null, b.pct + ' %', h('br'), h('small', { style: 'color:var(--muted)' }, new Date(b.last.finished).toLocaleDateString('ru-RU') + ' · попыток: ' + b.runs));
      }
      tb.append(h('tr', null, h('td', null, h('b', null, k.nr + ' '), k.title), cell('stunde'), cell('ha')));
    });
    stage.append(h('table', { class: 't' }, h('thead', null, h('tr', null, h('th', null, 'Stunde'), h('th', null, 'Занятие'), h('th', null, 'Домашка'))), tb));
    var fbk = h('div', { class: 'fb' });
    function summary() {
      var lines = ['Kompass Deutsch · мой прогресс', 'Занятий: ' + doneSt + '/' + kurs.length + ' · домашних: ' + doneHa + '/' + kurs.length + (all.length ? ' · средний балл ' + avg + ' %' : '')];
      kurs.forEach(function (k) {
        var a = best(recs[k.id + ':stunde']), b = best(recs[k.id + ':ha']);
        lines.push('Stunde ' + k.nr + ': занятие ' + (a && a.pct != null ? a.pct + ' %' : '—') + ', домашка ' + (b && b.pct != null ? b.pct + ' %' : '—'));
      });
      return lines.join('\n');
    }
    stage.append(h('div', { class: 'actions' },
      h('button', { class: 'btn brass', type: 'button', onclick: function () { var t = summary(); if (navigator.share) navigator.share({ title: 'Kompass Deutsch', text: t }).catch(function () { }); else copy(t, fbk); } }, '📤 Отправить прогресс'),
      h('button', { class: 'btn ghost', type: 'button', onclick: function () {
        var blob = new Blob([JSON.stringify(recs, null, 2)], { type: 'application/json' });
        var a = h('a', { href: URL.createObjectURL(blob), download: 'kompass-fortschritt-' + new Date().toISOString().slice(0, 10) + '.json' });
        document.body.append(a); a.click(); a.remove();
      } }, 'Скачать всё (файл)')), fbk);
    stage.append(h('p', { class: 'note' }, 'Данные хранятся только в этом браузере. Если очистить историю Safari, они пропадут.'));
    app.append(stage);
  }

  window.Kompass = { start: start, home: home, progress: progress, check: check, BASE_URL: BASE_URL };
})();

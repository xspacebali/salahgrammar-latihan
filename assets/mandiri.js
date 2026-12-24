/* Belajar Mandiri: unified self-study programs (lessons + exam and interview simulators). Used by app.js; the content comes from the server after a valid code. */
(function () {
  'use strict';
  var app, B, E, code, H, timers = [], live = null, snd = new Audio(), rec = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(s, r) { return (r || app).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || app).querySelectorAll(s)); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var LG = '', BCP = { fr: 'fr-FR', nl: 'nl-NL', ru: 'ru-RU', es: 'es-ES', de: 'de-DE', ar: 'ar-SA', ko: 'ko-KR', zh: 'zh-CN', ja: 'ja-JP' };   // language of the exam; '' = English programs
  function words(s) { if (LG === 'ko') return String(s || '').trim().replace(/\s+/g, ' ').length; return /^(zh|ja|ko)$/.test(LG) ? String(s || '').replace(/\s/g, '').length : (String(s || '').trim().match(/\S+/g) || []).length; }
  function unitW() { return LG === 'ko' ? 'karakter dengan spasi' : /^(zh|ja|ko)$/.test(LG) ? 'karakter' : 'kata'; }
  function norm(s) { if (LG) return String(s == null ? '' : s).toLowerCase().normalize('NFC').replace(/[’‘]/g, "'").replace(/[\s.,!?;:。、！？«»"]+/g, ' ').trim(); return String(s == null ? '' : s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9%$£€'./-]+/g, ' ').replace(/[.]+(?=\s|$)/g, '').replace(/^(the|a|an) /, '').replace(/\s+/g, ' ').trim(); }
  function plain(h) { var t = document.createElement('template'); t.innerHTML = h || ''; return t.content.textContent; }
  function later(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function every(f, ms) { var t = setInterval(f, ms); timers.push(t); return t; }
  function stop() {
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; snd.pause(); snd.onended = snd.onerror = null;
    if (window.speechSynthesis) speechSynthesis.cancel(); if (rec) { try { rec.cancel(); } catch (e) {} rec = null; } document.onkeydown = null; window.onbeforeunload = null; live = null;
  }

  // ---------- sound: recorded clip first, device voice when there is none ----------
  function voice(g) {
    if (LG) { var a = speechSynthesis.getVoices().filter(function (x) { return x.lang.slice(0, 2).toLowerCase() === LG; }); return a.length > 1 && g === 'm' ? a[1] : a[0]; }
    var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); });
    var f = /female|samantha|karen|serena|zira|susan|hazel|sonia|jenny|aria|libby|moira|tessa/i, m = /\bmale|daniel|david|george|ryan|guy|alex|fred|oliver|arthur|thomas/i;
    return v.filter(function (x) { return (g === 'm' ? m : f).test(x.name); })[0] || v.filter(function (x) { return /US|GB/.test(x.lang); })[0] || v[0];
  }
  function sayAll(lines, rate, done) {
    if (!window.speechSynthesis) { done && done(); return; }
    speechSynthesis.cancel(); var i = 0;
    (function next() {
      if (i >= lines.length) { done && done(); return; }
      var l = lines[i++], u = new SpeechSynthesisUtterance(l[1]); u.lang = BCP[LG] || 'en-US'; var v = voice(l[0]); if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = rate || .95; if (l[0] === 'm') u.pitch = .9; u.onend = next; u.onerror = function () { next(); }; speechSynthesis.speak(u);
    })();
  }
  // au: {f: file id (optional), s: [[g, text], …]}
  function playAu(au, done, rate) {
    snd.pause(); if (window.speechSynthesis) speechSynthesis.cancel();
    if (!au) { done && done(); return; }
    var once = false, fin = function () { if (once) return; once = true; done && done(); };
    if (!au.f) return sayAll(au.s, rate, fin);
    snd.src = H.base + (LG ? 'audio/ujian/' : 'audio/mandiri/') + au.f + '.mp3'; snd.playbackRate = rate || 1; snd.onended = fin;
    snd.onerror = function () { snd.onerror = null; sayAll(au.s, rate, fin); };
    var p = snd.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') fin(); });
  }

  // ---------- microphone ----------
  function Mic(maxSecs, onTick, onDone) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, chunks = [], mr, sr, stream, t0, tick, text = '', off = false, self = this;
    function end() {
      if (off) return; off = true; clearInterval(tick); if (sr) try { sr.stop(); } catch (e) {}
      if (mr && mr.state !== 'inactive') mr.stop(); else fin();
    }
    function fin(url) { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); setTimeout(function () { onDone({ url: url || '', text: text.trim(), secs: t0 ? (Date.now() - t0) / 1000 : 0 }); }, 250); }
    self.stop = end; self.cancel = function () { off = true; clearInterval(tick); if (sr) try { sr.abort(); } catch (e) {} if (mr && mr.state !== 'inactive') { mr.onstop = null; mr.stop(); } if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
    function run() {
      t0 = Date.now(); onTick(0); tick = setInterval(function () { var s = (Date.now() - t0) / 1000; onTick(s); if (s >= maxSecs) end(); }, 200); timers.push(tick);
      if (SR && !/Android/i.test(navigator.userAgent)) try {
        sr = new SR(); sr.lang = BCP[LG] || 'en-US'; sr.continuous = true; sr.interimResults = false;
        sr.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += ' ' + e.results[i][0].transcript; }; sr.onerror = function () {}; sr.start();
      } catch (e) {}
    }
    if (navigator.mediaDevices && window.MediaRecorder) navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      if (off) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = st; mr = new MediaRecorder(st); mr.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      mr.onstop = function () { fin(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })) : ''); }; mr.start(); run();
    }).catch(function () { self.nomic = true; run(); }); else { self.nomic = true; run(); }
    rec = self;
  }

  // ---------- the private-class label (quiet, at the end of a lesson or a simulation) ----------
  var NOTE = {
    writing: 'Tulisanmu perlu mata kedua. Di kelas privat, tutor mengoreksi setiap kalimat dan menjelaskan alasannya.',
    speaking: 'Speaking paling baik dilatih dengan lawan bicara. Di kelas privat, kamu berlatih langsung dan dikoreksi saat itu juga.',
    any: ['Hasil terbaik datang dari dua hal: latihan mandiri setiap hari, dan koreksi langsung di kelas privat.', 'Ada bagian yang belum jelas? Bawa ke kelas privat, lalu bahas satu per satu dengan tutor.', 'Belajar mandiri membangun kebiasaan. Kelas privat membuat hasilnya lebih baik, karena materinya disesuaikan dengan targetmu.', 'Punya tenggat tes atau interview? Kelas privat membantu kamu fokus ke bagian yang paling lemah.']
  };
  function pv(kind, i) { if (LG) return ''; var t = NOTE[kind]; if (typeof t !== 'string') t = NOTE.any[(i || 0) % 4]; return '<aside class="m-pv"><div><b>Kelas privat</b><p>' + t + '</p></div><a href="#privat">Daftar kelas privat di sini</a></aside>'; }

  // ---------- program home ----------
  function flat() { var a = []; B.modules.forEach(function (M, mi) { M.lessons.forEach(function (L, li) { a.push({ L: L, m: mi, l: li }); }); }); return a; }
  function done() { return get('sg_md_' + code, {}); }
  // new lessons were added in the middle: carry the finished marks over to the new numbers, once
  function moveProgress() {
    var v = B.mv, k = 'sg_mv_' + code; if (!v || get(k, '') === v.id) return;
    var D = done(), N = {}, last = get('sg_ml_' + code, -1);
    Object.keys(D).forEach(function (i) { if (D[i] && v.map[i] != null) N[v.map[i]] = 1; }); if (Object.keys(D).length) set('sg_md_' + code, N);
    if (last >= 0 && v.map[last] != null) set('sg_ml_' + code, v.map[last]); set(k, v.id);
  }
  function home() {
    var F = flat(), D = done(), n = F.filter(function (x, i) { return D[i]; }).length, nx = 0; while (nx < F.length - 1 && D[nx]) nx++;
    var last = get('sg_ml_' + code, -1), idx = 0;
    var h = '<a class="crumb" href="#mandiri">← Belajar mandiri</a><section class="bh lang-en"><div class="grow"><h1>' + esc(B.title) + '</h1><p>' + esc(B.sub) + '</p><div class="bar m-bar"><i style="width:' + Math.round(n / F.length * 100) + '%"></i></div><p class="lv">' + n + ' dari ' + F.length + ' pelajaran selesai</p><div class="ans"><a class="btn" href="#' + code + '/l/' + nx + '">' + (n ? 'Lanjut belajar' : 'Mulai dari awal') + '</a><a class="btn outl" href="#' + code + '/sim">Buka simulator</a>' + H.pdfBtn(B, 'outl') + '</div></div></section>';
    h += '<h2 class="sec">Pelajaran</h2><div class="m-mods">';
    B.modules.forEach(function (M, mi) {
      var s = idx, dn = 0; M.lessons.forEach(function (L, i) { if (D[s + i]) dn++; });
      var open = nx >= s && nx < s + M.lessons.length || last >= s && last < s + M.lessons.length;
      h += '<details' + (open ? ' open' : '') + '><summary><span class="num">' + (mi + 1) + '</span><span class="t"><b>' + esc(M.t) + '</b><small>' + M.lessons.length + ' pelajaran' + (dn ? ' · ' + dn + ' selesai' : '') + '</small></span></summary><ol>' +
        M.lessons.map(function (L, i) { return '<li' + (D[s + i] ? ' class="ok"' : '') + '><a href="#' + code + '/l/' + (s + i) + '">' + esc(L.t) + '</a></li>'; }).join('') + '</ol></details>';
      idx += M.lessons.length;
    });
    app.innerHTML = h + '</div>' + simCards() + pv('any', n); H.wirePdf(B);
  }
  var BK = false;   // question bank of a language level (same player, other addresses and words)
  function simCards() {
    var R = get('sg_ms_' + code, {});
    if (BK) return '<h1 class="m-h1">Bank soal</h1><p class="m-lead">Latihan gabungan dari seluruh level ini. Pembahasan langsung muncul setelah kamu menjawab.</p><div class="m-sims">' + B.sims.map(function (S, i) { var r = R[S.id]; return '<a class="m-sim ex" href="#' + code + '/b/' + i + '"><span class="tag">' + S.sections.reduce(function (a, s) { return a + count(s); }, 0) + ' soal</span><b>' + esc(S.t) + '</b><p>' + esc(S.sub) + '</p>' + (r ? '<small>Terakhir: ' + esc(r) + '</small>' : '') + '</a>'; }).join('') + '</div>';
    return '<h2 class="sec first" id="m-sim">' + (LG ? 'Simulasi ujian' : 'Simulator') + '</h2><div class="m-sims">' + B.sims.map(function (S, i) {
      var r = R[S.id], iv = S.kind === 'iv';
      return '<a class="m-sim ' + (iv ? 'iv' : 'ex') + '" href="#' + code + '/s/' + i + '"><span class="tag">' + (iv ? 'Simulasi interview' : 'Simulasi ujian') + '</span><b>' + esc(S.t) + '</b><p>' + esc(S.sub) + '</p><small>' + (iv ? (S.n || S.qs.length) + ' pertanyaan, dijawab dengan suara' : 'Sekitar ' + mins(S) + ' menit') + (r ? ' · terakhir: ' + esc(r) : '') + '</small></a>';
    }).join('') + '</div>';
  }
  function mins(S) { return S.mins || S.sections.reduce(function (a, s) { return a + (s.mins || 0); }, 0); }
  function crumb() { if (BK) return '<a class="crumb" href="#' + code + (B.sims.length === 1 ? '">← ' + esc(B.title) : '/soal">← Bank soal') + '</a>'; return LG && B.sims.length === 1 ? '<a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a>' : '<a class="crumb" href="#' + code + '/sim">← ' + (LG ? 'Simulasi ujian' : 'Simulator') + '</a>'; }
  function simList() { LG = (B.sims[0] || {}).lang || ''; if (LG && B.sims.length === 1) return sim(0); app.innerHTML = '<a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a>' + simCards() + pv('speaking'); }

  // ---------- lesson ----------
  var SPK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9z"/><path d="M17.5 8.5a5 5 0 0 1 0 7"/></svg>';
  function sayBtn(t, g) { return '<button class="m-say" data-say="' + esc(plain(t)) + '" data-g="' + (g || 'f') + '" aria-label="Dengarkan">' + SPK + '</button>'; }
  function block(b, bi) {
    var k = b[0], d = b[1];
    if (k === 'h') return '<div class="m-tx">' + d + '</div>';
    if (k === 'tip') return '<div class="m-tip">' + d + '</div>';
    if (k === 'm') return '<div class="m-model"><h4>' + esc(d) + '</h4>' + b[2] + '</div>';
    if (k === 'v') return '<div class="m-scr"><table class="m-v">' + d.map(function (r) { return '<tr><td>' + sayBtn(r[0]) + '<b>' + esc(r[0]) + '</b>' + (r[4] ? '<small>' + esc(r[4]) + '</small>' : '') + '</td><td>' + esc(r[1]) + '</td><td>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + (r[3] ? '<small>' + esc(r[3]) + '</small>' : '') + '</td></tr>'; }).join('') + '</table></div>' + (d.length >= 6 ? '<button class="btn sm ghost" data-vq="' + bi + '">Kuis kosakata ini</button><div class="m-vq"></div>' : '');
    if (k === 'e') return d.map(function (r) { return '<div class="m-err"><p class="no"><span>Salah</span>' + esc(r[0]) + '</p><p class="ok"><span>Benar</span>' + esc(r[1]) + ' ' + sayBtn(r[1]) + '</p><p>' + r[2] + '</p>' + (r[3] || []).map(function (x) { return '<p class="ex"><b>' + esc(x[0]) + '</b> ' + esc(x[1]) + '</p>'; }).join('') + '</div>'; }).join('');
    if (k === 'qa') return d.map(function (x, i) { return '<details class="m-qa"><summary><span>' + esc(x.q) + (x.qi ? '<small>' + esc(x.qi) + '</small>' : '') + '</span></summary><div><p class="a">' + sayBtn(x.a) + esc(x.a) + '</p>' + (x.ai ? '<p class="id">' + esc(x.ai) + '</p>' : '') + (x.t ? '<p class="m-tip">' + esc(x.t) + '</p>' : '') + '</div></details>'; }).join('');
    if (k === 'd') return d.map(function (x) { return '<div class="m-dlg"><h4>' + esc(x.t) + ' <button class="btn sm ghost" data-dlg="' + esc(JSON.stringify(x.en.map(function (l, i) { return [i % 2 ? 'm' : 'f', l[1]]; }))) + '">Dengarkan</button></h4>' + (x.c ? '<p class="small">' + esc(x.c) + '</p>' : '') + x.en.map(function (l, i) { return '<p><b>' + esc(l[0]) + '</b> ' + esc(l[1]) + (x.id && x.id[i] ? '<small>' + esc(x.id[i][1]) + '</small>' : '') + '</p>'; }).join('') + '</div>'; }).join('');
    if (k === 'sh') return '<ol class="m-sh">' + d.map(function (l) { return '<li>' + sayBtn(l[0]) + '<div><b>' + esc(l[0]) + '</b><small>' + esc(l[1]) + '</small></div></li>'; }).join('') + '</ol><button class="btn sm" data-shall="' + bi + '">Putar semua dengan jeda menirukan</button>';
    if (k === 'q') return '<div class="m-quiz" data-q="' + bi + '">' + (b[2] ? '<div class="m-pass">' + b[2] + '</div>' : '') + d.map(function (q, i) { return item(q, 'b' + bi + '_' + i, i + 1, true); }).join('') + '<p class="m-qs" aria-live="polite"></p></div>';
    if (k === 'x') return '<div class="m-quiz" data-q="' + bi + '">' + item(d, 'b' + bi + '_0', 0, true) + '</div>';
    return '';
  }
  function lesson(i) {
    var F = flat(); i = Math.max(0, Math.min(F.length - 1, i | 0)); var X = F[i], L = X.L; set('sg_ml_' + code, i);
    document.title = L.t + ' · ' + B.title;
    app.innerHTML = '<a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a><p class="m-eb">' + esc(B.modules[X.m].t) + ' · pelajaran ' + (X.l + 1) + '</p><h1 class="m-h1">' + esc(L.t) + '</h1><article class="m-les">' + L.b.map(block).join('') + '</article>' + pv(L.k || (/writ|essay|email|tulis/i.test(L.t) ? 'writing' : /speak|interview|bicara|wawancara/i.test(L.t + B.modules[X.m].t) ? 'speaking' : 'any'), i) +
      '<nav class="m-nav">' + (i ? '<a class="btn ghost" href="#' + code + '/l/' + (i - 1) + '">Sebelumnya</a>' : '<span></span>') + (i < F.length - 1 ? '<a class="btn" id="mnx" href="#' + code + '/l/' + (i + 1) + '">Selesai, lanjut</a>' : '<a class="btn" id="mnx" href="#' + code + '/sim">Selesai, buka simulator</a>') + '</nav>';
    $$('.m-tx table').forEach(function (t) {   // phones: a table with 4+ columns, or one that does not fit, becomes one card per row
      var R = t.rows, hd = R[0] ? Array.from(R[0].cells) : []; if (hd.length < 4 && t.offsetWidth <= t.parentNode.clientWidth + 1) return; t.classList.add('wide');
      Array.from(R).slice(1).forEach(function (x) { Array.from(x.cells).forEach(function (c, k) { if (k && hd[k]) c.dataset.l = hd[k].textContent; }); });
    });
    $('#mnx').onclick = function () { var D = done(); D[i] = 1; set('sg_md_' + code, D); };
    var st = {};
    $$('.m-quiz').forEach(function (box) { var b = L.b[+box.dataset.q], qs = b[0] === 'x' ? [b[1]] : b[1]; qs.forEach(function (q, j) { wire(q, 'b' + box.dataset.q + '_' + j, st, true, function () { var n = 0, ok = 0; qs.forEach(function (z, y) { var s = st['b' + box.dataset.q + '_' + y]; if (s && s.sc) { n++; ok += s.sc[0] / s.sc[1]; } }); var p = $('.m-qs', box); if (p && n) p.textContent = 'Nilai sementara: ' + Math.round(ok * 10) / 10 + ' dari ' + n + ' soal yang dikerjakan (' + qs.length + ' soal).'; }); }); });
    $$('[data-dlg]').forEach(function (b) { b.onclick = function () { sayAll(JSON.parse(b.dataset.dlg)); }; });
    $$('[data-shall]').forEach(function (b) { b.onclick = function () { var l = L.b[+b.dataset.shall][1], li = $$('li', b.previousElementSibling), j = 0; stop(); (function nx() { li.forEach(function (x) { x.classList.remove('on'); }); if (j >= l.length) return; li[j].classList.add('on'); li[j].scrollIntoView({ block: 'center', behavior: 'smooth' }); var w = words(l[j][0]); sayAll([['f', l[j][0]]], .9, function () { j++; later(nx, 900 + w * 380); }); })(); }; });
    $$('[data-vq]').forEach(function (b) { b.onclick = function () { vquiz(L.b[+b.dataset.vq][1], b.nextElementSibling); b.hidden = true; }; });
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function vquiz(rows, box) {
    var Q = shuf(rows).slice(0, 10).map(function (r) { var o = shuf(rows.filter(function (x) { return x[1] !== r[1]; })).slice(0, 3).map(function (x) { return x[1]; }); o = shuf(o.concat([r[1]])); return { k: 'mc', q: 'Arti <b>' + esc(r[0]) + '</b>', o: o.map(esc), a: o.indexOf(r[1]) }; }), st = {}, id = 'v' + Math.random().toString(36).slice(2, 7);
    box.innerHTML = Q.map(function (q, i) { return item(q, id + '_' + i, i + 1, true); }).join(''); Q.forEach(function (q, i) { wire(q, id + '_' + i, st, true, function () {}); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-say]'); if (b) { snd.pause(); sayAll([[b.dataset.g, b.dataset.say]]); } });

  // ---------- question types ----------
  // mc one answer · mm several · f fill · cw complete the words · dd drop-down gaps · bk word bank · od order · dt dictation · yn real word · hi wrong words · sp speaking · wr writing · in information
  var LET = 'ABCDEFGHIJ';
  function gaps(t) { return t.split(/(\[[^\]]+\]|\{[^}]+\})/); }
  function item(q, id, n, learn) {
    var h = '<div class="m-it k-' + q.k + '" id="i-' + id + '">', no = n ? '<span class="n">' + n + '</span>' : '';
    if (q.q && q.k !== 'sp' && q.k !== 'wr') h += '<div class="m-q">' + no + '<div>' + (q.k === 'f' && /___/.test(q.q) ? q.q.replace('___', '<input class="m-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jawaban ' + (n || '') + '">') : q.q) + '</div></div>';
    else if (no && q.k !== 'in') h += no;
    if (q.au) h += auBtn(q, id, learn);
    if (q.k === 'mc' || q.k === 'mm') h += '<div class="m-op">' + q.o.map(function (o, i) { return '<label><input type="' + (q.k === 'mc' ? 'radio' : 'checkbox') + '" name="' + id + '" value="' + i + '"><i>' + LET[i] + '</i><span>' + o + '</span></label>'; }).join('') + '</div>';
    if (q.k === 'f' && !/___/.test(q.q)) h += '<input class="m-in w" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jawaban">';
    if (q.k === 'cw') h += '<p class="m-gap">' + gaps(q.t).map(function (p) { return p[0] === '[' ? '<input class="m-cw" size="' + (p.length - 2) + '" style="width:' + (p.length * .68 + .6) + 'em" maxlength="' + (p.length - 2) + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lanjutan kata">' : esc(p); }).join('') + '</p>';
    if (q.k === 'dd') h += '<p class="m-gap">' + gaps(q.t).map(function (p) { return p[0] === '{' ? '<select class="m-dd" aria-label="Pilih kata"><option value="">…</option>' + p.slice(1, -1).split('|').map(function (o) { return '<option>' + esc(o.replace(/^\*/, '')) + '</option>'; }).join('') + '</select>' : esc(p); }).join('') + '</p>';
    if (q.k === 'bk') { var w = bank(q); h += '<p class="m-gap">' + gaps(q.t).map(function (p) { return p[0] === '[' ? '<select class="m-dd" aria-label="Pilih kata"><option value="">…</option>' + w.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>' : esc(p); }).join('') + '</p><p class="m-bank">' + w.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>'; }
    if (q.k === 'od') h += '<div class="m-od' + (q.p ? ' par' : '') + '"><div class="to" aria-label="Jawaban"></div><div class="from"></div></div>';
    if (q.k === 'dt') h += '<textarea class="m-ta" rows="2" placeholder="Ketik yang kamu dengar" autocapitalize="off" spellcheck="false"></textarea>';
    if (q.k === 'yn') h += '<div class="m-yn"><b>' + esc(q.w) + '</b><button class="btn sm ghost" data-y="1">Ya, ini kata bahasa Inggris</button><button class="btn sm ghost" data-y="0">Bukan</button></div>';
    if (q.k === 'hi') h += '<p class="m-hi">' + q.t.split(/\s+/).map(function (x) { var m = x.match(/^\[(.+?)\|(.+?)\](.*)$/); return '<button data-w="' + (m ? 1 : 0) + '">' + esc(m ? m[1] + m[3] : x) + '</button>'; }).join(' ') + '</p>';
    if (q.k === 'wr') h += '<div class="m-pr">' + q.q + '</div><textarea class="m-ta" rows="' + (q.min > 100 ? 14 : 7) + '" placeholder="Tulis jawabanmu di sini" aria-label="Jawaban tulisan"></textarea><p class="m-wc"><b>0</b> ' + unitW() + (q.min ? ' · target ' + (q.max ? q.min + '–' + q.max : 'minimal ' + q.min) : '') + (q.mins ? ' · saran waktu ' + q.mins + ' menit' : '') + '</p>';
    if (q.k === 'sp') h += '<div class="m-pr">' + (q.q || '') + '</div><div class="m-mic"><span class="st">' + (q.prep ? 'Persiapan ' + q.prep + ' detik, lalu bicara ' : 'Bicara ') + 'sampai ' + q.secs + ' detik.</span><button class="btn blue" data-mic>Mulai</button></div><div class="m-play"></div>';
    if (q.k === 'in') h += '<div class="m-pr">' + q.q + '</div>';
    if (learn && ['f', 'cw', 'dd', 'bk', 'od', 'dt', 'hi', 'wr'].indexOf(q.k) >= 0) h += '<button class="btn sm blue m-ck" data-ck>' + (q.k === 'wr' ? 'Lihat contoh jawaban' : 'Periksa') + '</button>';
    return h + '<div class="m-fb"></div></div>';
  }
  function bank(q) { var w = []; q.t.replace(/\[([^\]]+)\]/g, function (m, x) { w.push(x); }); return w.concat(q.x || []).sort(); }
  function auBtn(q, id, learn) { return '<div class="m-au"><button class="btn sm" data-au>' + SPK + ' ' + (learn ? 'Putar audio' : q.pl > 1 ? 'Putar audio (maks. ' + q.pl + '×)' : 'Putar audio') + '</button><span></span></div>'; }
  function wireAu(q, root, learn, after, used) {
    var b = $('[data-au]', root); if (!b) return; var left = learn ? 999 : (q.pl || 1) - (used || 0);
    b.onclick = function () { if (left < 1) return; left--; b.disabled = true; b.nextElementSibling.textContent = 'Sedang diputar…'; playAu(q.au, function () { if (left > 0) b.disabled = false; b.nextElementSibling.textContent = left > 0 ? '' : 'Audio sudah diputar.'; after && after(); }); };
  }
  function wire(q, id, st, learn, changed, noAu) {
    var R = document.getElementById('i-' + id); if (!R) return; var s = st[id] = st[id] || {};
    function upd() { s.sc = score(q, s); changed && changed(); }
    function fb() { $('.m-fb', R).innerHTML = feedback(q, s); R.classList.add('ck'); }
    if (!noAu) wireAu(q, R, learn);
    if (q.k === 'mc') $$('input', R).forEach(function (r) { r.checked = s.v === +r.value; r.onchange = function () { if (learn && s.lock) return; s.v = +r.value; upd(); if (learn) { s.lock = 1; $$('label', R).forEach(function (l, i) { l.classList.toggle('ok', i === q.a); l.classList.toggle('no', i === s.v && i !== q.a); }); $$('input', R).forEach(function (x) { x.disabled = true; }); fb(); } }; });
    if (q.k === 'mm') { $$('input', R).forEach(function (r) { r.checked = (s.v || []).indexOf(+r.value) >= 0; r.onchange = function () { s.v = $$('input:checked', R).map(function (x) { return +x.value; }); if (!learn) upd(); }; }); if (learn) { $('.m-fb', R).insertAdjacentHTML('beforebegin', '<button class="btn sm blue m-ck" data-ck>Periksa</button>'); } }
    if (q.k === 'f') { var I = $('.m-in', R); I.value = s.v || ''; I.oninput = function () { s.v = I.value; if (!learn) upd(); }; }
    if (/^(cw|dd|bk)$/.test(q.k)) { var G = $$('.m-cw,.m-dd', R); s.v = s.v || []; G.forEach(function (g, i) { g.value = s.v[i] || ''; g.oninput = g.onchange = function () { s.v[i] = g.value; if (q.k === 'cw' && g.value.length >= g.maxLength && G[i + 1]) G[i + 1].focus(); if (!learn) upd(); }; }); }
    if (q.k === 'dt') { var T = $('.m-ta', R); T.value = s.v || ''; T.oninput = function () { s.v = T.value; if (!learn) upd(); }; }
    if (q.k === 'wr') { var W = $('.m-ta', R), c = $('.m-wc b', R); W.value = s.v || ''; c.textContent = words(W.value); W.oninput = function () { s.v = W.value; c.textContent = words(W.value); changed && changed(); }; }
    if (q.k === 'yn') $$('[data-y]', R).forEach(function (b) { b.classList.toggle('blue', s.v === +b.dataset.y); b.onclick = function () { s.v = +b.dataset.y; $$('[data-y]', R).forEach(function (x) { x.classList.toggle('blue', x === b); x.classList.toggle('ghost', x !== b); }); upd(); if (learn) fb(); }; });
    if (q.k === 'hi') { s.v = s.v || []; var HB = $$('.m-hi button', R); HB.forEach(function (b, i) { b.classList.toggle('on', s.v.indexOf(i) >= 0); b.onclick = function () { var p = s.v.indexOf(i); if (p < 0) s.v.push(i); else s.v.splice(p, 1); b.classList.toggle('on', p < 0); if (!learn) upd(); }; }); }
    if (q.k === 'od') {
      if (!s.ord) { s.ord = shuf(q.o.map(function (x, i) { return i; })); if (s.ord.length > 2 && s.ord.every(function (x, i) { return x === i; })) s.ord.reverse(); } s.v = s.v || [];
      var to = $('.to', R), fr = $('.from', R);
      var draw = function () {
        to.innerHTML = s.v.map(function (i) { return '<button data-i="' + i + '">' + q.o[i] + '</button>'; }).join('') || '<em>Tekan potongan di bawah sesuai urutan</em>';
        fr.innerHTML = s.ord.filter(function (i) { return s.v.indexOf(i) < 0; }).map(function (i) { return '<button data-i="' + i + '">' + q.o[i] + '</button>'; }).join('');
        $$('button', to).forEach(function (b) { b.onclick = function () { if (s.lock) return; s.v.splice(s.v.indexOf(+b.dataset.i), 1); draw(); if (!learn) upd(); }; });
        $$('button', fr).forEach(function (b) { b.onclick = function () { if (s.lock) return; s.v.push(+b.dataset.i); draw(); if (!learn) upd(); }; });
      }; draw();
    }
    if (q.k === 'sp') wireMic(q, R, s, learn, changed);
    var ck = $('[data-ck]', R); if (ck) ck.onclick = function () { if (q.k !== 'wr') { upd(); s.lock = 1; } fb(); ck.remove(); };
  }
  function wireMic(q, R, s, learn, changed) {
    var b = $('[data-mic]', R), st = $('.st', R), out = $('.m-play', R);
    function show() { if (s.v) out.innerHTML = (s.v.url ? '<audio controls src="' + s.v.url + '"></audio>' : '<p class="small">Rekaman suara tidak tersedia di browser ini.</p>') + (s.v.text ? '<p class="m-tr"><b>Yang terdengar:</b> ' + esc(s.v.text) + '</p>' : ''); }
    show();
    function speak() {
      R.classList.add('rec'); b.textContent = 'Selesai bicara'; b.disabled = false;
      var m = new Mic(q.secs, function (t) { st.textContent = 'Merekam… sisa ' + mmss(q.secs - t); }, function (r) { rec = null; R.classList.remove('rec'); s.v = r; s.sc = score(q, s); st.textContent = 'Jawaban tersimpan (' + Math.round(r.secs) + ' detik).'; b.textContent = learn || q.re ? 'Rekam ulang' : 'Sudah dijawab'; b.disabled = !(learn || q.re); b.onclick = begin; if (learn) { show(); $('.m-fb', R).innerHTML = feedback(q, s); } changed && changed(); });
      b.onclick = function () { m.stop(); };
    }
    function prep() { if (!q.prep) return speak(); var t = q.prep; b.textContent = 'Mulai bicara sekarang'; b.disabled = false; st.textContent = 'Persiapan: ' + mmss(t); var iv = every(function () { t--; st.textContent = 'Persiapan: ' + mmss(t); if (t <= 0) { clearInterval(iv); speak(); } }, 1000); b.onclick = function () { clearInterval(iv); speak(); }; }
    function begin() { if (rec) return; out.innerHTML = ''; if (q.au) { b.disabled = true; st.textContent = 'Dengarkan…'; playAu(q.au, prep); } else prep(); }
    b.onclick = begin; if (s.v && !learn && !q.re) { b.disabled = true; b.textContent = 'Sudah dijawab'; }
    var ab = $('[data-au]', R); if (ab && !learn) ab.parentNode.remove();
  }
  function match(target, said) { var a = norm(target).split(' '), b = norm(said).split(' '), m = [], i, j; for (i = 0; i <= a.length; i++) { m[i] = [0]; for (j = 1; j <= b.length; j++) m[i][j] = i ? (a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1])) : 0; } return m[a.length][b.length] / Math.max(a.length, b.length); }
  function key(q) { var o = []; if (q.k === 'dd') q.t.replace(/\{([^}]+)\}/g, function (m, x) { o.push(x.split('|').filter(function (y) { return y[0] === '*'; })[0].slice(1)); }); else q.t.replace(/\[([^\]]+)\]/g, function (m, x) { o.push(x); }); return o; }
  function score(q, s) {
    var v = s.v, k;
    if (q.k === 'mc') return [v === q.a ? 1 : 0, 1];
    if (q.k === 'yn') return [v === q.a ? 1 : 0, 1];
    if (q.k === 'mm') { var g = 0; (v || []).forEach(function (x) { g += q.a.indexOf(x) >= 0 ? 1 : -1; }); return [Math.max(0, g), q.a.length]; }
    if (q.k === 'f') return [q.a.some(function (x) { return norm(x).replace(/,/g, '') === norm(String(v || '').replace(/(\d),(\d)/g, '$1$2')); }) ? 1 : 0, 1];
    if (/^(cw|dd|bk)$/.test(q.k)) { k = key(q); return [k.filter(function (x, i) { return norm((v || [])[i]) === norm(x) && (v || [])[i]; }).length, k.length]; }
    if (q.k === 'od') { if (!q.p) return [(v || []).length === q.o.length && (v || []).map(function (i) { return q.o[i]; }).join(' ') === q.o.join(' ') ? 1 : 0, 1]; var c = 0; (v || []).forEach(function (x, i) { if (i && x === v[i - 1] + 1) c++; }); return [c, q.o.length - 1]; }
    if (q.k === 'dt') return [Math.round(match(q.a, v || '') * 10) / 10, 1];
    if (q.k === 'hi') { var ok = 0, tot = 0; q.t.split(/\s+/).forEach(function (x, i) { var w = /^\[/.test(x), on = (v || []).indexOf(i) >= 0; if (w) tot++; if (on) ok += w ? 1 : -1; }); return [Math.max(0, ok), tot]; }
    if (q.k === 'sp' && q.say && v && v.text) return [Math.round(match(q.say, v.text) * 10) / 10, 1];
    return null;
  }
  function feedback(q, s) {
    var sc = s.sc || score(q, s), h = '', full = sc && sc[0] >= sc[1];
    if (sc) h += '<p class="' + (full ? 'g' : 'r') + '"><b>' + (full ? 'Benar.' : sc[0] ? 'Nilai ' + sc[0] + ' dari ' + sc[1] + '.' : 'Belum tepat.') + '</b> ';
    if (q.k === 'mc' && !full) h += 'Jawaban: <b>' + LET[q.a] + '. ' + q.o[q.a] + '</b>';
    if (q.k === 'mm' && !full) h += 'Jawaban: <b>' + q.a.map(function (i) { return LET[i]; }).join(', ') + '</b>';
    if (q.k === 'f' && !full) h += 'Jawaban: <b>' + esc(q.a[0]) + '</b>';
    if (q.k === 'yn' && !full) h += q.a ? 'Ini kata bahasa Inggris.' : 'Kata ini tidak ada dalam bahasa Inggris.';
    if (/^(cw|dd|bk)$/.test(q.k) && !full) h += 'Jawaban: <b>' + (q.k === 'cw' ? (q.t.match(/[A-Za-z]*\[[^\]]+\]/g) || []).map(function (x) { return esc(x.replace(/[\[\]]/g, '')); }) : key(q).map(esc)).join(', ') + '</b>';
    if (q.k === 'od' && !full) h += 'Urutan yang benar: <b>' + (q.p ? '<br>' + q.o.map(function (x, i) { return (i + 1) + '. ' + x; }).join('<br>') : q.o.join(' ')) + '</b>';
    if (q.k === 'dt') h += 'Kalimatnya: <b>' + esc(q.a) + '</b>';
    if (q.k === 'hi') h += 'Kata yang berbeda: <b>' + (q.t.match(/\[[^\]]+\]/g) || []).map(function (x) { return x.slice(1, -1).split('|'); }).map(function (x) { return esc(x[0]) + ' (audio: ' + esc(x[1]) + ')'; }).join(', ') + '</b>';
    if (sc) h += '</p>';
    if (q.say) h += '<p>Kalimat asli: <b>' + esc(q.say) + '</b></p>';
    if (q.e) h += '<p>' + q.e + '</p>';
    if (q.m) h += '<div class="m-model"><h4>Contoh jawaban</h4>' + (/</.test(q.m) ? q.m : '<p>' + esc(q.m) + '</p>') + '</div>';
    if (q.cl) h += '<div class="m-cl"><b>Periksa sendiri</b>' + q.cl.map(function (c) { return '<label><input type="checkbox"> ' + esc(c) + '</label>'; }).join('') + '</div>';
    if (q.au && q.tr !== 0 && !q.say && q.k !== 'dt') h += '<details class="m-trn"><summary>Teks audio</summary>' + script(q.au) + '</details>';
    return h;
  }
  function script(au) { return au.s.map(function (l) { return '<p>' + esc(l[1]) + '</p>'; }).join(''); }

  // ---------- exam simulator ----------
  function sim(i) {
    var S = B.sims[i]; if (!S) return simList(); LG = S.lang || ''; document.title = S.t + ' · ' + B.title; if (BK) return bankStart(S, i);
    if (S.kind === 'iv') return interviewStart(S, i);
    var K = 'sg_mr_' + code + '_' + S.id, sv = get(K, null);
    app.innerHTML = crumb() + '<h1 class="m-h1">' + esc(S.t) + '</h1><p class="m-lead">' + esc(S.sub) + '</p>' + (S.note ? '<div class="m-tip">' + S.note + '</div>' : '') +
      '<div class="m-scr"><table class="m-tb"><tr><th>Bagian</th><th>Soal</th><th>Waktu</th></tr>' + S.sections.map(function (s) { return '<tr><td>' + esc(s.t) + '</td><td>' + count(s) + '</td><td>' + (s.mins ? s.mins + ' menit' : 'per soal') + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="ans m-go">' + (sv ? '<button class="btn" data-go="r">Lanjutkan simulasi</button>' : '') + '<button class="btn' + (sv ? ' ghost' : '') + '" data-go="x">Mulai simulasi penuh</button><button class="btn ghost" data-go="l">Mode latihan</button></div><p class="small">Simulasi penuh: ada batas waktu, ' + (LG ? 'jumlah putar audio seperti di ujian asli' : 'audio diputar sekali') + ', pembahasan di akhir. Mode latihan: tanpa batas waktu, dan pembahasan langsung muncul.</p>' +
      '<details class="m-sec"><summary>Kerjakan satu bagian saja</summary><div class="ans">' + S.sections.map(function (s, j) { return '<button class="btn sm ghost" data-one="' + j + '">' + esc(s.t) + '</button>'; }).join('') + '</div></details><p class="small">Siapkan headset. Untuk bagian speaking, izinkan browser memakai mikrofon. Rekaman hanya ada di perangkatmu dan tidak dikirim ke mana pun.</p>';
    $$('[data-go]').forEach(function (b) { b.onclick = function () { var m = b.dataset.go; if (m !== 'r') set(K, null); run(S, i, m === 'r' ? sv : { m: m, s: 0, g: 0, a: {}, secs: S.sections.map(function (x, j) { return j; }) }, K); }; });
    $$('[data-one]').forEach(function (b) { b.onclick = function () { set(K, null); run(S, i, { m: 'x', s: 0, g: 0, a: {}, secs: [+b.dataset.one] }, K); }; });
  }
  function bankStart(S, i) {
    var K = 'sg_mr_' + code + '_' + S.id, sv = get(K, null);
    app.innerHTML = crumb() + '<h1 class="m-h1">' + esc(S.t) + '</h1><p class="m-lead">' + esc(S.sub) + '</p>' + (S.note ? '<div class="m-tip">' + S.note + '</div>' : '') + (sv ? '<div class="ans m-go"><button class="btn" id="bgo">Lanjutkan: ' + esc((S.sections[sv.secs[sv.s]] || S.sections[0]).t) + '</button></div>' : '') +
      '<div class="ways menu">' + S.sections.map(function (s, j) { return '<button type="button" class="way" data-b="' + j + '"><span class="t"><b>' + esc(s.t) + '</b><small>' + count(s) + ' soal</small></span><span class="go">Mulai →</span></button>'; }).join('') + '</div><p class="small">Tanpa batas waktu. Kerjakan satu bagian sampai selesai, lalu ulangi soal yang salah besok.</p>';
    $$('[data-b]').forEach(function (b) { b.onclick = function () { set(K, null); run(S, i, { m: 'l', s: 0, g: 0, a: {}, secs: [+b.dataset.b] }, K); }; });
    if (sv) $('#bgo').onclick = function () { run(S, i, sv, K); };
  }
  function qOf(it) { return it.k === 'in' ? 0 : /^(cw|dd|bk)$/.test(it.k) ? key(it).length : it.k === 'mm' && it.n2 ? it.a.length : 1; }
  function count(s) { return s.groups.reduce(function (a, g) { return a + g.items.reduce(function (x, y) { return x + qOf(y); }, 0); }, 0); }
  function run(S, si, st, K) {
    stop(); live = st; var learn = st.m === 'l';
    window.onbeforeunload = function () { return learn ? undefined : 'Simulasi sedang berjalan'; };
    function save() { var a = {}; Object.keys(st.a).forEach(function (k) { var x = st.a[k]; a[k] = { v: x.v && x.v.secs != null ? { text: x.v.text, secs: x.v.secs, url: '' } : x.v, ord: x.ord, sc: x.sc, lock: x.lock }; }); set(K, { m: st.m, s: st.s, g: st.g, a: a, secs: st.secs, left: st.left, pl: st.pl }); }
    function sec() { return S.sections[st.secs[st.s]]; }
    function numBefore() { var n = 1, s = sec(); for (var j = 0; j < st.g; j++) n += s.groups[j].items.reduce(function (x, y) { return x + qOf(y); }, 0); return n; }
    function finSec() { stopSec(); if (st.s < st.secs.length - 1) { st.s++; st.g = 0; st.left = null; save(); between(); } else { set(K, null); result(S, st); } }
    var clk; function stopSec() { stop(); live = st; clk = null; }
    function between() { var s = sec(); app.innerHTML = '<div class="m-btw"><p class="m-eb">Bagian ' + (st.s + 1) + ' dari ' + st.secs.length + '</p><h1 class="m-h1">' + esc(s.t) + '</h1><div class="m-tx">' + (s.h || '') + '</div><p class="small">' + count(s) + ' soal' + (s.mins ? ' · ' + s.mins + ' menit' : '') + '</p><button class="btn" id="go">Mulai bagian ini</button></div>'; $('#go').onclick = paint; window.scrollTo(0, 0); }
    function clock() {
      if (learn || clk || !sec().mins) return; if (st.left == null) st.left = sec().mins * 60;
      clk = every(function () { st.left--; var c = $('#mclk'); if (c) { c.textContent = mmss(st.left); c.classList.toggle('low', st.left < 300); } if (st.left % 10 === 0) save(); if (st.left <= 0) finSec(); }, 1000);
    }
    function paint() {
      snd.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); if (rec) { rec.cancel(); rec = null; }
      var s = sec(), g = s.groups[st.g], n = numBefore(), sid = st.secs[st.s] + '_' + st.g + '_', last = st.g === s.groups.length - 1, two = !!g.p;
      app.innerHTML = '<div class="m-xb"><div><b>' + esc(s.t) + '</b><small>' + esc(S.t) + (learn && !BK ? ' · mode latihan' : '') + '</small></div>' + (s.mins && !learn ? '<span id="mclk">' + mmss(st.left == null ? s.mins * 60 : st.left) + '</span>' : '') + '<button class="btn sm ghost" id="mend">' + (st.s < st.secs.length - 1 ? 'Akhiri bagian' : 'Akhiri') + '</button></div>' +
        '<div class="m-gr' + (two ? ' two' : '') + '">' + (g.h || g.au ? '<div class="m-gh">' + (g.h || '') + (g.au ? auBtn(g, '', learn) : '') + (g.au && learn ? '<details class="m-trn"><summary>Teks audio</summary>' + script(g.au) + '</details>' : '') + '</div>' : '') + (two ? '<div class="m-pass">' + g.p + '</div>' : '') + '<div class="m-its">' +
        g.items.map(function (q, i) { var x = item(q, sid + i, q.k === 'in' ? 0 : n, learn); n += qOf(q); return x; }).join('') + '</div></div>' +
        '<nav class="m-nav">' + (st.g && !s.lin ? '<button class="btn ghost" id="mpv">Sebelumnya</button>' : '<span></span>') + '<span class="small">' + (st.g + 1) + ' / ' + s.groups.length + '</span><button class="btn" id="mnx">' + (last ? (st.s < st.secs.length - 1 ? 'Bagian berikutnya' : 'Selesai dan lihat hasil') : 'Berikutnya') + '</button></nav>' + (!s.lin && s.groups.length > 1 ? '<div class="m-dots">' + s.groups.map(function (x, j) { return '<button data-j="' + j + '" class="' + (j === st.g ? 'on' : answered(x, j) ? 'ok' : '') + '">' + (j + 1) + '</button>'; }).join('') + '</div>' : '');
      function answered(x, j) { return x.items.every(function (q, i) { var a = st.a[st.secs[st.s] + '_' + j + '_' + i]; return q.k === 'in' || a && a.v != null && (a.v.length == null || a.v.length); }); }
      g.items.forEach(function (q, i) { if (learn && st.a[sid + i]) delete st.a[sid + i]; if (q.k !== 'in') wire(q, sid + i, st.a, learn, save); });
      if (g.au) { st.pl = st.pl || {}; var gh = $('.m-gh'); if (!learn && st.pl[sid] >= (g.pl || 1)) { $('[data-au]', gh).disabled = true; $('.m-au span', gh).textContent = 'Audio sudah diputar.'; } else { wireAu(g, gh, learn, null, +st.pl[sid] || 0); $('[data-au]', gh).addEventListener('click', function () { st.pl[sid] = (+st.pl[sid] || 0) + 1; save(); }); } }
      $('#mnx').onclick = function () { if (last) finSec(); else { st.g++; save(); paint(); } };
      if ($('#mpv')) $('#mpv').onclick = function () { st.g--; save(); paint(); };
      $$('.m-dots button').forEach(function (b) { b.onclick = function () { st.g = +b.dataset.j; save(); paint(); }; });
      var end = $('#mend'); end.onclick = function () { if (end.dataset.s) return finSec(); end.dataset.s = 1; end.textContent = 'Yakin? Tekan lagi'; later(function () { end.dataset.s = ''; end.textContent = 'Akhiri'; }, 4000); };
      if (LG) $$('.m-pass,.m-q>div,.m-op span,.m-od,.m-ta').forEach(function (x) { x.lang = LG; if (LG === 'ar') x.dir = /[a-z]/i.test(x.textContent.replace(/\([^)]*\)/g, '')) || !/[\u0600-\u06ff]/.test(x.textContent) ? 'ltr' : 'rtl'; });
      clock(); window.scrollTo(0, 0);
      if (g.secs && !learn) { var t = g.secs, bx = $('.m-xb'); bx.insertAdjacentHTML('beforeend', '<i class="m-tk" style="animation-duration:' + t + 's"></i>'); var here = st.g; later(function () { if (live === st && st.g === here && s === sec()) $('#mnx').click(); }, t * 1000); }
    }
    if (BK) paint(); else between();   // a question bank section starts at once
  }
  function band(tab, raw) { for (var i = 0; i < tab.length; i++) if (raw >= tab[i][0]) return tab[i][1]; return tab[tab.length - 1][1]; }
  function result(S, st) {
    stop(); var tot = 0, max = 0, sum = [], h = '', bands = [], pts = [];
    st.secs.forEach(function (k) {
      var s = S.sections[k], got = 0, m = 0, self = 0;
      s.groups.forEach(function (g, j) { g.items.forEach(function (q, i) { var a = st.a[k + '_' + j + '_' + i] || {}; if (q.k === 'in') return; if (q.k === 'wr' || q.k === 'sp') { self++; if (!(q.k === 'sp' && q.say && a.v && a.v.text)) return; } var c = score(q, a); if (c) { got += c[0]; m += c[1]; } }); });
      got = Math.round(got * 10) / 10; if (s.max) pts.push({ k: k, t: s.t, max: s.max, min: s.min != null ? s.min : (S.pass || {}).min || 0, got: got, m: m, self: self, at: m ? got / m * s.max * (self ? .5 : 1) : 0 }); var b = s.scale ? band(s.scale, got) : null; if (b != null) bands.push(b); tot += got; max += m;
      sum.push('<tr><td>' + esc(s.t) + '</td><td>' + (m ? '<b>' + got + '</b> / ' + m : 'dinilai sendiri') + '</td><td' + (s.max ? ' data-pt="' + k + '"' : '') + '>' + (s.max ? '' : b != null ? '<b>' + b + '</b>' : m ? Math.round(got / m * 100) + '%' : '') + '</td></tr>');
    });
    var pct = max ? Math.round(tot / max * 100) : null, over = '';
    if (S.total === 'itp' && bands.length === 3) over = '<p class="m-big">' + Math.round(bands.reduce(function (a, b) { return a + b; }, 0) * 10 / 3) + '<small>perkiraan skor total TOEFL ITP (310–677)</small></p>';
    else if (pct != null) over = '<p class="m-big">' + pct + '%<small>jawaban benar di soal yang dinilai otomatis</small></p>';
    var R = get('sg_ms_' + code, {}); R[S.id] = over ? plain(over).replace(/(\d+%?)(.*)/, '$1') : 'selesai'; set('sg_ms_' + code, R);
    st.secs.forEach(function (k) {
      var s = S.sections[k], n = 1; h += '<details class="m-rv" data-sec="' + k + '"><summary>' + esc(s.t) + '</summary>';
      s.groups.forEach(function (g, j) {
        if (g.p) h += '<details class="m-trn"><summary>Teks bacaan</summary><div class="m-pass">' + g.p + '</div></details>'; if (g.au) h += '<details class="m-trn"><summary>Teks audio</summary>' + script(g.au) + '</details>';
        g.items.forEach(function (q, i) {
          if (q.k === 'in') return; var a = st.a[k + '_' + j + '_' + i] || {}; h += '<div class="m-ri"><div class="m-q"><span class="n">' + n + '</span><div>' + (q.q || q.w || '') + '</div></div>'; n += qOf(q);
          if (q.k === 'mc') h += '<p class="small">Jawabanmu: ' + (a.v != null ? LET[a.v] + '. ' + q.o[a.v] : 'kosong') + '</p>'; else if (q.k === 'wr') h += '<p class="small">Tulisanmu (' + words(a.v) + ' ' + unitW() + '):</p><div class="m-mine">' + esc(a.v || 'kosong').replace(/\n/g, '<br>') + '</div>'; else if (q.k === 'sp') h += a.v ? (a.v.url ? '<audio controls src="' + a.v.url + '"></audio>' : '') + (a.v.text ? '<p class="m-tr"><b>Yang terdengar:</b> ' + esc(a.v.text) + '</p>' : '') : '<p class="small">Tidak dijawab.</p>'; else if (q.k === 'f' || q.k === 'dt') h += '<p class="small">Jawabanmu: ' + esc(a.v || 'kosong') + '</p>';
          h += '<div class="m-fb">' + feedback(q, { v: a.v }) + '</div></div>';
        });
      }); h += '</details>';
    });
    app.innerHTML = crumb() + '<h1 class="m-h1">Hasil: ' + esc(S.t) + '</h1>' + (pts.length ? '<div id="mpt" aria-live="polite"></div>' : over) + '<div class="m-scr"><table class="m-tb"><tr><th>Bagian</th><th>Benar</th><th>' + (pts.length ? 'Poin' : bands.length ? 'Perkiraan skor' : 'Persentase') + '</th></tr>' + sum.join('') + '</table></div><p class="small">' + (S.rn || 'Ini nilai latihan, bukan skor resmi. Writing dan speaking dibandingkan dengan contoh jawaban dan daftar periksa.') + '</p>' + pv(S.sections.some(function (s) { return /writ|speak/i.test(s.t); }) ? 'speaking' : 'any', 3) + '<h2 class="sec">Pembahasan</h2>' + h + '<div class="ans m-go"><button class="btn" id="ag">' + (BK ? 'Pilih bagian lain' : 'Ulangi simulasi') + '</button><a class="btn ghost" href="#' + code + '">Kembali ke pelajaran</a></div>';
    $('#ag').onclick = function () { sim(B.sims.indexOf(S)); }; window.scrollTo(0, 0);
    if (LG) $$('.m-pass,.m-ri .m-q>div,.m-model,.m-trn p').forEach(function (x) { x.lang = LG; if (LG === 'ar') x.dir = /[a-z]/i.test(x.textContent.replace(/\([^)]*\)/g, '')) || !/[\u0600-\u06ff]/.test(x.textContent) ? 'ltr' : 'rtl'; });
    if (pts.length) { app.addEventListener('change', function (e) { if (e.target.closest('.m-cl')) points(); }); points(); }
    // points per part: automatic for listening and reading; writing and speaking come from the self-check list (half of the part when it also has automatic questions)
    function points() {
      if (!$('#mpt')) return; var sumP = 0, of = 0, low = [], open = 0, P = S.pass;
      pts.forEach(function (p) {
        var v = p.at; if (p.self) { var bx = $$('.m-rv[data-sec="' + p.k + '"] .m-cl input'), on = bx.filter(function (x) { return x.checked; }).length; if (!on) open++; v += bx.length ? on / bx.length * p.max * (p.m ? .5 : 1) : 0; }
        v = Math.round(v * 10) / 10; sumP += v; of += p.max; if (P && v < p.min) low.push(p.t);
        var c = $('[data-pt="' + p.k + '"]'); if (c) c.innerHTML = '<b>' + String(v).replace('.', ',') + '</b> / ' + p.max + (p.self ? ' <small>nilai sendiri</small>' : '');
      });
      sumP = Math.round(sumP * 10) / 10; var full = st.secs.length === S.sections.length, need = P && full ? P.total : 0, ok = need && sumP >= need && !low.length;
      $('#mpt').innerHTML = '<p class="m-big">' + String(sumP).replace('.', ',') + '<small>dari ' + of + ' poin' + (need ? ' · batas lulus ' + P.total + (P.min ? ', minimal ' + P.min + ' per bagian' : low.length ? ', ada nilai minimum per bagian' : '') : '') + '</small></p>' +
        (open ? '<p class="msg">Bagian menulis atau berbicara belum dinilai. Buka pembahasannya di bawah, bandingkan dengan contoh jawaban, lalu centang daftar periksa. Poinnya langsung dihitung.</p>' : need ? '<p class="msg">' + (ok ? 'Di latihan ini nilaimu mencapai batas lulus.' : 'Nilaimu belum mencapai batas lulus' + (low.length ? '. Yang masih di bawah minimum: ' + low.map(esc).join(', ') : '') + '.') + '</p>' : '');
      if (full) { var R2 = get('sg_ms_' + code, {}); R2[S.id] = String(sumP).replace('.', ',') + ' dari ' + of; set('sg_ms_' + code, R2); }
    }
  }

  // ---------- interview simulator ----------
  function face(g) {
    var f = g !== 'm', hair = f ? '#3A2A22' : '#2B2B33', coat = f ? '#1B37B8' : '#0E1A5C';
    return '<svg class="m-face" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="26" fill="#DDE4FF"/><rect x="0" y="0" width="200" height="200" rx="26" fill="url(#mg)" opacity=".25"/>' + (f ? '<path d="M58 92c0-34 18-54 42-54s42 20 42 54v44H58z" fill="' + hair + '"/>' : '') +
      '<path d="M28 200c4-36 30-50 72-50s68 14 72 50z" fill="' + coat + '"/><path d="M82 150l18 26 18-26-6-14H88z" fill="#fff"/>' + (f ? '' : '<path d="M96 166h8l5 34h-18z" fill="#E04646"/>') + '<path d="M86 122h28v24c-6 10-22 10-28 0z" fill="#E9B28F"/><ellipse cx="100" cy="94" rx="31" ry="38" fill="#F3C4A3"/>' +
      (f ? '<path d="M67 92c2-28 20-40 40-38 16 2 26 16 27 38-10-6-18-16-22-26-8 14-26 22-45 26z" fill="' + hair + '"/>' : '<path d="M68 84c-2-28 14-42 34-42s34 14 31 42c-4-12-8-18-14-20-14 4-32 4-41 0-6 4-9 10-10 20z" fill="' + hair + '"/>') +
      '<g class="eye"><ellipse cx="88" cy="95" rx="3.4" ry="4.4" fill="#22253A"/><ellipse cx="112" cy="95" rx="3.4" ry="4.4" fill="#22253A"/></g><path d="M81 86q7-4 13 0M106 86q7-4 13 0" stroke="' + hair + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M100 98l-3 11h6" stroke="#D59A78" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse class="mouth" cx="100" cy="118" rx="9" ry="2.4" fill="#A8433F"/></svg>';
  }
  function interviewStart(S, i) {
    app.innerHTML = '<a class="crumb" href="#' + code + '/sim">← Simulator</a><div class="m-ivs">' + face(S.g) + '<div><p class="m-eb">Simulasi interview</p><h1 class="m-h1">' + esc(S.t) + '</h1><p class="m-lead">' + esc(S.sub) + '</p><p><b>Pewawancara:</b> ' + esc(S.who) + '</p></div></div>' + (S.note ? '<div class="m-tip">' + S.note + '</div>' : '') +
      '<div class="ans m-go"><button class="btn" data-iv="x">Mulai interview</button><button class="btn ghost" data-iv="l">Latihan dengan bantuan</button></div><p class="small">Interview: pertanyaan hanya terdengar, seperti aslinya. Latihan dengan bantuan: teks pertanyaan dan tips terlihat. Jawabanmu direkam di perangkatmu saja, lalu dibandingkan dengan contoh jawaban di akhir.</p>';
    $$('[data-iv]').forEach(function (b) { b.onclick = function () { interview(S, i, b.dataset.iv === 'l'); }; });
  }
  function pick(S) { if (!S.n || S.n >= S.qs.length) return S.qs; var fix = S.qs.filter(function (q) { return q.fix; }), rest = shuf(S.qs.filter(function (q) { return !q.fix; })).slice(0, S.n - fix.length); return S.qs.filter(function (q) { return fix.indexOf(q) >= 0 || rest.indexOf(q) >= 0; }); }
  function interview(S, si, help) {
    stop(); live = S; var Q = pick(S), A = [], i = 0, secs = S.secs || 60;
    app.innerHTML = '<div class="m-xb"><div><b>' + esc(S.t) + '</b><small>' + esc(S.who) + '</small></div><button class="btn sm ghost" id="mend">Akhiri</button></div><div class="m-room">' + face(S.g) + '<p class="m-qn"></p><div class="m-qt" aria-live="polite"></div><div class="m-mic"><span class="st"></span><button class="btn blue" id="mm" disabled>Selesai menjawab</button></div><div class="ans"><button class="btn sm ghost" id="mrp">Ulangi pertanyaan</button></div></div>';
    var room = $('.m-room'), st = $('.st'), bt = $('#mm'), rp = $('#mrp');
    $('#mend').onclick = function () { report(); };
    function ask(again) {
      if (rec) { rec.cancel(); rec = null; } room.className = 'm-room talk'; bt.disabled = true; bt.textContent = 'Selesai menjawab'; st.textContent = (again ? 'Mengulang pertanyaan…' : 'Pewawancara sedang bertanya…');
      var q = Q[i]; $('.m-qn').textContent = 'Pertanyaan ' + (i + 1) + ' dari ' + Q.length; $('.m-qt').innerHTML = help ? '<p>' + esc(q.q) + '</p>' + (q.qi ? '<small>' + esc(q.qi) + '</small>' : '') + (q.t ? '<div class="m-tip">' + esc(q.t) + '</div>' : '') : '';
      playAu(q.au || { s: [[S.g, q.q]] }, function () { if (live !== S) return; room.className = 'm-room hear'; listen(); });
    }
    function listen() {
      var m = new Mic(q_secs(), function (t) { bt.disabled = false; st.textContent = 'Giliranmu. Sisa ' + mmss(q_secs() - t); }, function (r) { rec = null; if (live !== S) return; A[i] = r; room.className = 'm-room'; if (++i < Q.length) { st.textContent = 'Baik, pertanyaan berikutnya…'; later(ask, 900); } else report(); });
      bt.onclick = function () { bt.disabled = true; m.stop(); };
    }
    function q_secs() { return Q[i].secs || secs; }
    rp.onclick = function () { ask(true); };
    function report() {
      stop(); var R = get('sg_ms_' + code, {}); R[S.id] = A.filter(Boolean).length + ' dijawab'; set('sg_ms_' + code, R);
      app.innerHTML = '<a class="crumb" href="#' + code + '/sim">← Simulator</a><h1 class="m-h1">Hasil interview</h1><p class="m-lead">Putar rekamanmu, bandingkan dengan contoh jawaban, lalu centang yang sudah kamu lakukan.</p>' + Q.map(function (q, j) {
        var a = A[j]; return '<div class="m-ri"><div class="m-q"><span class="n">' + (j + 1) + '</span><div><b>' + esc(q.q) + '</b>' + (q.qi ? '<br><small>' + esc(q.qi) + '</small>' : '') + '</div></div>' + (a ? (a.url ? '<audio controls src="' + a.url + '"></audio>' : '') + '<p class="small">' + Math.round(a.secs) + ' detik' + (a.text ? ' · sekitar ' + words(a.text) + ' kata' : '') + (a.secs < 6 ? '. Jawaban ini terlalu pendek. Tambahkan alasan dan satu contoh.' : '') + '</p>' + (a.text ? '<p class="m-tr"><b>Yang terdengar:</b> ' + esc(a.text) + '</p>' : '') : '<p class="small">Belum dijawab.</p>') + '<div class="m-model"><h4>Contoh jawaban ' + sayBtn(q.a, S.g === 'm' ? 'f' : 'm') + '</h4><p>' + esc(q.a) + '</p>' + (q.ai ? '<p class="id">' + esc(q.ai) + '</p>' : '') + '</div>' + (q.t ? '<div class="m-tip">' + esc(q.t) + '</div>' : '') + '</div>';
      }).join('') + '<div class="m-cl"><b>Periksa sendiri</b>' + (S.cl || ['Jawaban langsung ke inti dalam kalimat pertama', 'Ada alasan atau contoh nyata', 'Tidak menghafal kata per kata', 'Suara jelas dan tidak terburu-buru', 'Tata bahasa dasar benar: tenses, he/she, bentuk jamak']).map(function (c) { return '<label><input type="checkbox"> ' + esc(c) + '</label>'; }).join('') + '</div>' + pv('speaking') + '<div class="ans m-go"><button class="btn" id="ag">Ulangi interview</button><a class="btn ghost" href="#' + code + '/sim">Simulator lain</a></div>';
      $('#ag').onclick = function () { interviewStart(S, si); }; window.scrollTo(0, 0);
    }
    ask(); window.scrollTo(0, 0);
  }

  window.SG_MANDIRI = {
    /** real-exam simulations of a language level: '#fr1/sim', '#fr1/s/0' */
    exam: function (root, book, path, helpers) {
      stop(); BK = !!book.bank; app = root; B = { code: book.code, title: book.title, sims: book.sims || [], modules: [] }; E = {}; code = book.code; H = helpers; document.title = (BK ? 'Bank soal · ' : 'Simulasi ujian · ') + B.title; window.scrollTo(0, 0);
      LG = (B.sims[0] || {}).lang || ''; var m = path.match(/^[sb]\/(\d+)$/); if (m) sim(+m[1]); else simList();
    },
    stop: stop,
    open: function (root, book, info, path, helpers) {
      LG = ''; BK = false; stop(); app = root; B = book; E = info; code = book.code; H = helpers; document.title = B.title + ' · salahgrammar'; window.scrollTo(0, 0);
      moveProgress();
      var m; if ((m = (path || '').match(/^l\/(\d+)$/))) return lesson(+m[1]); if ((m = (path || '').match(/^s\/(\d+)$/))) return sim(+m[1]); if (path === 'sim') return simList(); home();
    }
  };
})();

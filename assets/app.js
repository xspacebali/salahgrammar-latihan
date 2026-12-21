/* salahgrammar latihan – static practice site (GitHub Pages). Content for paid books comes from the Apps Script server after a valid access code. */
(function () {
  'use strict';
  // ---------- settings ----------
  var API = 'https://script.google.com/macros/s/AKfycbxyNbUS8EIW5HF_aCIhpeW7yPj-51KRi4984FAI_4TF8sSe7sEmViCz4RBMZnzvPW0Z/exec';   // Apps Script web-app URL (server/SETUP.md step 4). Empty = only the free sample works.
  try { if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = localStorage.getItem('sg_api_dev') || API; } catch (e) {}
  var SHOP = 'https://salahgrammar.bahasalittleproject.com/';   // where the books are sold
  var PASS = 70;  // % needed to mark a lesson as done
  var RECHECK_DAYS = 7;

  var CATALOG = [
    { lang: 'Bahasa Jepang', flag: '日', blurb: 'Untuk kerja, magang, dan kuliah di Jepang. Huruf kana, percakapan kerja, dan budaya.',
      books: [
        { code: 'jp1', title: 'Bahasa Jepang Dasar', level: 'setara N5–N4', ready: true },
        { code: 'jp2', title: 'Bahasa Jepang Menengah', level: 'setara N3', ready: true },
        { code: 'jp3', title: 'Bahasa Jepang Lanjut', level: 'setara N2', ready: false }
      ] },
    { lang: 'Bahasa Korea', flag: '한', blurb: 'Untuk EPS-TOPIK, kerja, dan kuliah di Korea.', books: [] },
    { lang: 'Bahasa Inggris', flag: 'En', blurb: 'TOEFL, IELTS, dan bahasa Inggris sehari-hari.', books: [] }
  ];
  function bookInfo(code) {
    for (var i = 0; i < CATALOG.length; i++) for (var j = 0; j < CATALOG[i].books.length; j++) if (CATALOG[i].books[j].code === code) return CATALOG[i].books[j];
    return null;
  }

  // ---------- storage ----------
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function device() {
    var d = lsGet('sg_dev', null);
    if (!d) { d = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); lsSet('sg_dev', d); }
    return d;
  }
  var pref = lsGet('sg_pref', { furi: true, rom: true });
  function applyPref() { document.body.classList.toggle('nofuri', !pref.furi); document.body.classList.toggle('noromaji', !pref.rom); }
  applyPref();

  var mem = {};   // book code -> content
  function access(code) { return lsGet('sg_acc_' + code, null); }

  // ---------- helpers ----------
  var app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function playBtn(book, a, label) { return a ? '<button class="play" data-a="' + esc(a) + '" data-b="' + esc(book) + '" aria-label="' + esc(label || 'Putar audio') + '">' + ICON + '</button>' : ''; }

  var player = new Audio(), playing = null, queue = [];
  function play(book, a, btn, done) {
    player.pause();
    if (playing) playing.classList.remove('on');
    playing = btn || null;
    if (btn) btn.classList.add('on');
    player.src = 'audio/' + book + '/' + a + '.mp3';
    player.onended = function () { if (btn) btn.classList.remove('on'); playing = null; if (done) done(); };
    player.onerror = player.onended;
    var p = player.play(); if (p && p.catch) p.catch(function () { if (btn) btn.classList.remove('on'); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.play');
    if (b && b.dataset.a) { queue = []; play(b.dataset.b, b.dataset.a, b); }
  });

  // ---------- server ----------
  function call(data) {
    if (!API) return Promise.resolve({ ok: false, error: 'noserver' });
    return fetch(API, { method: 'POST', body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }
  function loadBook(code) {
    if (mem[code]) return Promise.resolve(mem[code]);
    var acc = access(code);
    if (acc) {
      var cached = lsGet('sg_cnt_' + code, null);
      var fresh = acc.checked && (Date.now() - acc.checked) < RECHECK_DAYS * 864e5;
      if (cached && fresh) { mem[code] = cached; return Promise.resolve(cached); }
      return call({ action: 'open', code: acc.code, device: device(), book: code, light: !!cached }).then(function (r) {
        if (r.ok) {
          var c = r.content || cached;
          lsSet('sg_cnt_' + code, c); acc.checked = Date.now(); lsSet('sg_acc_' + code, acc);
          mem[code] = c; return c;
        }
        if (r.error === 'noserver' && cached) { mem[code] = cached; return cached; }
        if (['invalid', 'disabled', 'expired', 'devices'].indexOf(r.error) >= 0) { lsDel('sg_acc_' + code); lsDel('sg_cnt_' + code); }
        return sample(code);
      }).catch(function () { if (cached) { mem[code] = cached; return cached; } return sample(code); });
    }
    return sample(code);
  }
  var samples = {};
  function sample(code) {
    if (samples[code]) return Promise.resolve(samples[code]);
    return fetch('data/' + code + '-sample.json').then(function (r) { if (!r.ok) throw new Error('nosample'); return r.json(); }).then(function (j) { samples[code] = j; return j; });
  }

  // ---------- progress ----------
  function prog(code) { return lsGet('sg_prog_' + code, {}); }
  function saveScore(code, n, pct) {
    var p = prog(code); var old = p[n] || 0;
    if (pct > old) { p[n] = pct; lsSet('sg_prog_' + code, p); }
  }
  function doneCount(code, total) { var p = prog(code), c = 0; for (var i = 1; i <= total; i++) if ((p[i] || 0) >= PASS) c++; return c; }

  // ---------- router ----------
  function route() {
    player.pause(); queue = [];
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    window.scrollTo(0, 0);
    var m;
    if (!h) return home();
    if (h === 'kode') return codePage();
    if (h === 'tes') return testPage();
    if ((m = h.match(/^sertifikat-(\w+)$/))) return certPage(m[1]);
    if ((m = h.match(/^(\w+)\/(\d+)$/))) return lessonPage(m[1], +m[2]);
    if ((m = h.match(/^(jp\d)$/))) return bookPage(m[1]);
    home();
  }
  window.addEventListener('hashchange', route);

  // ---------- pages ----------
  function home() {
    document.title = 'Latihan salahgrammar · Buku + audio + latihan online';
    var langs = CATALOG.map(function (L) {
      var books = L.books.length ? L.books.map(function (b) {
        var acc = access(b.code);
        return b.ready
          ? '<a class="book" href="#' + b.code + '"><span><b>' + esc(b.title) + '</b><br><small>' + esc(b.level) + '</small></span>' + (acc ? '<span class="tag ok">Terbuka</span>' : '<span class="tag">Coba gratis</span>') + '</a>'
          : '<div class="book"><span><b>' + esc(b.title) + '</b><br><small>' + esc(b.level) + '</small></span><span class="tag soon">Segera</span></div>';
      }).join('') : '<div class="book"><span>Seri baru</span><span class="tag soon">Segera</span></div>';
      return '<div class="card"><div class="lang"><div class="flag">' + esc(L.flag) + '</div><div><h3>' + esc(L.lang) + '</h3></div></div><p class="meta">' + esc(L.blurb) + '</p><div class="books">' + books + '</div></div>';
    }).join('');
    app.innerHTML =
      '<section class="hero"><div class="kanji">学</div>' +
      '<h1>Belajar dari buku,<br><em>latihan di sini.</em></h1>' +
      '<p>Setiap buku salahgrammar punya halaman latihan: kosakata dengan suara penutur asli, percakapan, soal dengan nilai langsung, dan dikte. Boleh ketik huruf Jepang atau romaji.</p>' +
      '<div class="acts"><a class="btn" href="#jp1/1">Coba gratis Pelajaran 1</a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 2px #fff" href="#tes">Tes penempatan (5 menit)</a></div>' +
      '<div class="pills"><span class="pill">Audio di setiap kalimat</span><span class="pill">Nilai langsung keluar</span><span class="pill">Sertifikat selesai</span></div></section>' +
      '<h2 class="sec">Pilih bahasa</h2><div class="grid">' + langs + '</div>' +
      '<h2 class="sec">Sudah punya buku?</h2><div class="card"><p style="margin-top:0">Kode akses ada di email pembelian dan di halaman depan buku. Satu kode untuk 2 perangkat (misalnya HP dan laptop), berlaku 12 bulan sejak pertama dipakai.</p><a class="btn blue" href="#kode">Masukkan kode akses</a></div>' +
      '<h2 class="sec">Kenapa buku + latihan online?</h2><div class="card"><ul class="why">' +
      '<li><b>Dengar, bukan hanya baca.</b> Semua kosakata, contoh, dan percakapan ada audionya.</li>' +
      '<li><b>Langsung tahu salahnya.</b> Setiap jawaban dinilai, lengkap dengan jawaban yang benar.</li>' +
      '<li><b>Dikte.</b> Latihan yang tidak bisa dilakukan di buku kertas: dengarkan, lalu ketik.</li>' +
      '<li><b>Hasil terbaik:</b> buku + latihan ini + kelas privat salahgrammar.</li></ul>' +
      '<a class="btn" href="' + SHOP + '" target="_blank" rel="noopener">Lihat buku di toko salahgrammar</a></div>';
  }

  function codePage() {
    document.title = 'Masukkan kode akses · salahgrammar';
    app.innerHTML = '<div class="panel"><h2>Masukkan kode akses</h2><p class="small">Contoh: JP1-AB12-CD34. Kode ada di email pembelian Anda.</p>' +
      '<form class="field" id="f"><input id="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="JP1-XXXX-XXXX" aria-label="Kode akses"><button class="btn blue">Buka</button></form>' +
      '<div id="m"></div><p class="small mt">Satu kode berlaku untuk 2 perangkat, selama 12 bulan sejak pertama dipakai. Jangan pakai mode penyamaran (incognito), supaya perangkat Anda tetap dikenali.</p></div>';
    var f = document.getElementById('f'), m = document.getElementById('m');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('c').value.trim().toUpperCase().replace(/\s+/g, '');
      var book = (code.match(/^(JP\d)/) || [])[1];
      if (!book) { m.innerHTML = '<p class="msg err">Kode tidak dikenali. Periksa lagi huruf dan angkanya.</p>'; return; }
      book = book.toLowerCase();
      m.innerHTML = '<p class="msg">Memeriksa kode…</p>';
      call({ action: 'open', code: code, device: device(), book: book }).then(function (r) {
        if (r.ok) {
          lsSet('sg_acc_' + book, { code: code, checked: Date.now() });
          lsSet('sg_cnt_' + book, r.content); mem[book] = r.content;
          location.hash = book;
          return;
        }
        var t = { invalid: 'Kode tidak ditemukan. Periksa lagi huruf dan angkanya.', disabled: 'Kode ini sudah dinonaktifkan. Hubungi kami lewat DM.',
          devices: 'Kode ini sudah dipakai di 2 perangkat. Kalau Anda ganti HP, DM kami untuk mereset kode.', expired: 'Masa akses 12 bulan untuk kode ini sudah habis. DM @salahgrammar untuk perpanjangan.',
          noserver: 'Server latihan belum aktif. Coba lagi nanti.' }[r.error] || 'Ada gangguan. Coba lagi sebentar lagi.';
        m.innerHTML = '<p class="msg err">' + t + '</p>';
      }).catch(function () { m.innerHTML = '<p class="msg err">Tidak bisa terhubung. Periksa internet Anda lalu coba lagi.</p>'; });
    });
  }

  function bookPage(code) {
    var info = bookInfo(code);
    if (!info || !info.ready) return home();
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      document.title = B.title + ' · Latihan salahgrammar';
      var total = B.total || B.lessons.length, full = !B.sample;
      var outline = B.outline || B.lessons.map(function (L) { return { n: L.n, title: L.title, unit: L.unit }; });
      var open = {}; B.lessons.forEach(function (L) { open[L.n] = 1; });
      var p = prog(code), dc = doneCount(code, total), unit = 0, html = '';
      outline.forEach(function (L) {
        if (L.unit !== unit) { unit = L.unit; html += (html ? '</div>' : '') + '<div class="unit">Unit ' + unit + '</div><div class="lessons">'; }
        var sc = p[L.n] || 0, cls = 'lesson' + (sc >= PASS ? ' done' : '') + (open[L.n] ? '' : ' locked');
        html += '<a class="' + cls + '" href="#' + code + '/' + L.n + '"><span class="num">' + (sc >= PASS ? '✓' : L.n) + '</span><span class="t"><b>' + esc(L.title) + '</b><small>' + (open[L.n] ? (sc ? 'Nilai terbaik ' + sc + '%' : 'Belum dikerjakan') : 'Perlu kode akses') + '</small></span></a>';
      });
      html += '</div>';
      app.innerHTML = '<div class="bookhead"><div><a class="small" href="#">← Semua buku</a><h1>' + esc(B.title) + '</h1><p class="small" style="margin:4px 0 0">' + esc(info.level) + ' · ' + total + ' pelajaran</p></div>' +
        (full ? (dc >= total ? '<a class="btn" href="#sertifikat-' + code + '">Ambil sertifikat</a>' : '') : '<a class="btn blue" href="#kode">Masukkan kode</a>') + '</div>' +
        '<div class="bar" aria-label="Kemajuan"><i style="width:' + Math.round(dc / total * 100) + '%"></i></div><p class="small">' + dc + ' dari ' + total + ' pelajaran selesai (nilai ≥ ' + PASS + '%).</p>' +
        (full ? '' : '<div class="cta"><h3>Ini versi coba gratis</h3><p style="margin:0 0 10px">Pelajaran ' + B.lessons.map(function (L) { return L.n; }).join(' dan ') + ' terbuka untuk semua orang. Buka semua ' + total + ' pelajaran dengan kode akses dari buku.</p><a class="btn" href="' + SHOP + '" target="_blank" rel="noopener">Dapatkan bukunya</a> <a class="btn ghost" href="#kode">Saya punya kode</a></div>') + html;
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat buku. Coba muat ulang halaman.</p>'; });
  }

  function lessonPage(code, n) {
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var L = null; B.lessons.forEach(function (x) { if (x.n === n) L = x; });
      if (!L) {
        app.innerHTML = '<div class="panel"><h2>Pelajaran ' + n + ' terkunci</h2><p>Pelajaran ini bisa dibuka dengan kode akses dari buku <b>' + esc(B.title) + '</b>.</p><a class="btn blue" href="#kode">Masukkan kode</a> <a class="btn ghost" href="' + SHOP + '" target="_blank" rel="noopener">Dapatkan bukunya</a><p class="mt"><a href="#' + code + '">← Kembali ke daftar pelajaran</a></p></div>';
        return;
      }
      document.title = 'Pelajaran ' + n + ': ' + L.title + ' · ' + B.title;
      var tabs = [['kosakata', 'Kosakata'], ['percakapan', 'Percakapan'], ['contoh', 'Contoh'], ['latihan', 'Latihan'], ['dikte', 'Dikte']];
      app.innerHTML = '<div class="lhead"><a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a><h1>' + n + '. ' + esc(L.title) + '</h1><p class="small" style="margin:0">' + esc(L.gram || '') + '</p></div>' +
        '<div class="toggles"><label><input type="checkbox" id="tf"' + (pref.furi ? ' checked' : '') + '> Furigana</label><label><input type="checkbox" id="tr"' + (pref.rom ? ' checked' : '') + '> Romaji + cara baca</label></div>' +
        '<div class="tabs" role="tablist">' + tabs.map(function (t, i) { return '<button role="tab" data-t="' + t[0] + '"' + (i ? '' : ' class="on"') + '>' + t[1] + '</button>'; }).join('') + '</div><div id="pane"></div>' +
        '<div class="center mt" id="nav"></div>';
      document.getElementById('tf').onchange = function () { pref.furi = this.checked; lsSet('sg_pref', pref); applyPref(); };
      document.getElementById('tr').onchange = function () { pref.rom = this.checked; lsSet('sg_pref', pref); applyPref(); };
      var pane = document.getElementById('pane');
      function show(t) {
        player.pause(); queue = [];
        [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
        ({ kosakata: vocabTab, percakapan: dialogTab, contoh: exampleTab, latihan: exTab, dikte: dictTab })[t](pane, code, L, B);
      }
      [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { show(b.dataset.t); }; });
      show('kosakata');
      var nav = '';
      if (n > 1) nav += '<a class="btn ghost sm" href="#' + code + '/' + (n - 1) + '">← Pelajaran ' + (n - 1) + '</a> ';
      if (n < (B.total || B.lessons.length)) nav += '<a class="btn sm" href="#' + code + '/' + (n + 1) + '">Pelajaran ' + (n + 1) + ' →</a>';
      document.getElementById('nav').innerHTML = nav;
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat pelajaran.</p>'; });
  }

  function vrow(code, v) {
    return '<div class="vrow">' + playBtn(code, v.a) + '<div><div class="w jp">' + v.jp + '</div><div class="rom">' + esc(v.r || '') + (v.cb ? ' · <span class="cb">' + esc(v.cb) + '</span>' : '') + '</div><div class="id">' + esc(v.id || '') + '</div></div></div>';
  }
  function vocabTab(pane, code, L) {
    var kana = (L.kana || []).length ? '<h3>Huruf</h3><div class="vlist" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr));margin-bottom:18px">' +
      L.kana.map(function (k) { return '<div class="vrow">' + playBtn(code, k.a) + '<div><div class="w jp">' + esc(k.k) + '</div><div class="rom">' + esc(k.r) + '</div></div></div>'; }).join('') + '</div>' : '';
    pane.innerHTML = kana + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><button class="btn sm" id="fc">Mode kartu</button><button class="btn ghost sm" id="pa">Putar semua</button></div><div class="vlist">' + L.vocab.map(function (v) { return vrow(code, v); }).join('') + '</div>';
    document.getElementById('pa').onclick = function () { playAll(code, L.vocab.map(function (v) { return v.a; }), pane); };
    document.getElementById('fc').onclick = function () { flash(pane, code, L); };
  }
  function playAll(code, ids, scope) {
    var btns = [].slice.call(scope.querySelectorAll('.play'));
    queue = ids.filter(Boolean).slice();
    (function next() {
      if (!queue.length) return;
      var a = queue.shift();
      var b = btns.filter(function (x) { return x.dataset.a === a; })[0];
      var bub = b && b.closest('.bub'); [].forEach.call(scope.querySelectorAll('.bub.cur'), function (x) { x.classList.remove('cur'); });
      if (bub) { bub.classList.add('cur'); bub.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      play(code, a, b, function () { setTimeout(next, 450); });
    })();
  }
  function flash(pane, code, L) {
    var cards = shuffle(L.vocab), i = 0, known = 0;
    function draw() {
      if (i >= cards.length) {
        pane.innerHTML = '<div class="card flash"><h3>Selesai!</h3><p>Anda tahu ' + known + ' dari ' + cards.length + ' kata.</p><div class="acts"><button class="btn" id="again">Ulangi</button></div></div>';
        document.getElementById('again').onclick = function () { flash(pane, code, L); }; return;
      }
      var v = cards[i];
      pane.innerHTML = '<div class="card flash"><p class="small">Kartu ' + (i + 1) + ' / ' + cards.length + '</p><div class="w jp">' + v.jp + '</div>' +
        '<div class="back" id="bk"><button class="btn ghost" id="sh">Lihat arti</button></div></div>';
      document.getElementById('sh').onclick = function () {
        document.getElementById('bk').innerHTML = '<div class="rom">' + esc(v.r) + '</div><p style="font-size:19px;margin:6px 0">' + esc(v.id) + '</p>' + playBtn(code, v.a) +
          '<div class="acts"><button class="btn ghost" id="no">Belum hafal</button><button class="btn" id="yes">Sudah hafal</button></div>';
        play(code, v.a);
        document.getElementById('no').onclick = function () { cards.push(v); i++; draw(); };
        document.getElementById('yes').onclick = function () { known++; i++; draw(); };
      };
    }
    draw();
  }
  function dialogTab(pane, code, L) {
    var lines = L.dialogue || [], firstWho = null;
    lines.forEach(function (d) { if (d.who && !firstWho) firstWho = d.who; });
    pane.innerHTML = '<div style="margin-bottom:12px"><button class="btn sm" id="pa">Putar seluruh percakapan</button></div><div class="dlg">' + lines.map(function (d) {
      if (d.scene) return '<p class="scene">' + esc(d.scene) + '</p>';
      return '<div class="line' + (d.who === 'Rina' || d.who === 'Dimas' ? ' me' : '') + '"><div class="who">' + esc(d.who) + '</div><div class="bub">' + playBtn(code, d.a) + '<div style="min-width:0"><div class="jp">' + d.jp + '</div><div class="rom">' + esc(d.r) + '</div><div class="id">' + esc(d.id) + '</div></div></div></div>';
    }).join('') + '</div>';
    document.getElementById('pa').onclick = function () { playAll(code, lines.map(function (d) { return d.a; }), pane); };
  }
  function exampleTab(pane, code, L) {
    pane.innerHTML = '<div style="margin-bottom:12px"><button class="btn sm" id="pa">Putar semua</button></div><div class="dlg">' + (L.examples || []).map(function (x, i) {
      return '<div class="bub">' + playBtn(code, x.a) + '<div style="min-width:0"><div class="jp">' + (i + 1) + '. ' + x.jp + '</div><div class="rom">' + esc(x.r) + '</div><div class="id">' + esc(x.id) + '</div></div></div>';
    }).join('') + '</div>';
    document.getElementById('pa').onclick = function () { playAll(code, (L.examples || []).map(function (x) { return x.a; }), pane); };
  }

  // ---------- exercises ----------
  function anyMatch(input, lists) {
    var k = Kana.key(input); if (!k) return false;
    for (var i = 0; i < lists.length; i++) for (var j = 0; j < (lists[i] || []).length; j++) {
      var a = lists[i][j]; if (!a) continue;
      if (Kana.key(a) === k || Kana.plain(a) === Kana.plain(input)) return true;
    }
    return false;
  }
  function arr(x) { return x == null ? [] : (Array.isArray(x) ? x : [x]); }
  function exTab(pane, code, L) {
    var total = 0, right = 0, answered = 0;
    var blocks = (L.ex || []).map(function (e, ei) {
      var items = e.items || [];
      total += items.length;
      var qs = items.map(function (it, qi) {
        var id = 'q' + ei + '_' + qi;
        if (e.type === 'pilih') {
          var order = shuffle(it.opts.map(function (o, k) { return k; }));
          return '<div class="q" data-k="pilih" data-ans="' + it.ans + '"><div class="stem jp">' + (qi + 1) + '. ' + it.q + '</div><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '">' + it.opts[k] + '</button>'; }).join('') + '</div><div class="fb"></div></div>';
        }
        if (e.type === 'susun') {
          var tiles = shuffle(it.tiles.map(function (t, k) { return k; }));
          return '<div class="q" data-k="susun" id="' + id + '"><div class="stem">' + (qi + 1) + '. ' + esc(it.id) + '</div><div class="tiles target"></div><div class="tiles src">' + tiles.map(function (k) { return '<button class="tile" data-k="' + k + '">' + it.tiles[k] + '</button>'; }).join('') + '</div><div class="ans" style="margin-top:8px"><button class="btn sm chk">Periksa</button><button class="btn ghost sm rst">Ulang</button></div><div class="fb"></div></div>';
        }
        var stem = e.type === 'dengar' ? playBtn(code, it.a, 'Putar soal') + ' <span class="small">Dengarkan, lalu ketik (hiragana atau romaji)</span>' : '<span class="jp">' + (it.q || '') + '</span>';
        return '<div class="q" data-k="' + e.type + '" id="' + id + '"><div class="stem" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' + (qi + 1) + '. ' + stem + '</div><form class="ans"><input autocomplete="off" autocapitalize="off" spellcheck="false" lang="ja" placeholder="Ketik jawaban…"><button class="btn sm">Periksa</button></form><div class="fb"></div></div>';
      }).join('');
      return '<div class="ex" data-ei="' + ei + '"><h3>' + esc(e.instr) + '</h3>' + qs + '</div>';
    }).join('');
    pane.innerHTML = '<p class="small">Boleh menjawab dengan huruf Jepang atau romaji (misalnya <i>tabemasu</i>). Nilai tersimpan di perangkat ini.</p>' + blocks + '<div class="score" id="sc"><b>0%</b><span>Jawab semua soal untuk menyimpan nilai. Lulus: ' + PASS + '%.</span></div>';
    var sc = document.getElementById('sc');
    function mark(q, ok, correctHtml) {
      if (q.dataset.done) return; q.dataset.done = 1; answered++; if (ok) right++;
      var fb = q.querySelector('.fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? 'Benar!' : 'Belum tepat. Jawaban: <span class="jp">' + correctHtml + '</span>';
      var pct = Math.round(right / total * 100);
      sc.innerHTML = '<b>' + Math.round(right / Math.max(answered, 1) * 100) + '%</b><span>' + right + ' benar dari ' + answered + ' soal dijawab (' + total + ' soal).' + (answered === total ? (pct >= PASS ? ' Lulus! Nilai disimpan.' : ' Belum lulus (' + PASS + '%). Coba lagi.') + ' <button class="btn sm" id="again">Ulangi latihan</button>' : '') + '</span>';
      if (answered === total) { saveScore(code, L.n, pct); var ag = document.getElementById('again'); if (ag) ag.onclick = function () { exTab(pane, code, L); }; }
    }
    var exs = L.ex || [];
    [].forEach.call(pane.querySelectorAll('.ex'), function (box) {
      var e = exs[+box.dataset.ei];
      [].forEach.call(box.querySelectorAll('.q'), function (q, qi) {
        var it = e.items[qi];
        if (e.type === 'pilih') {
          [].forEach.call(q.querySelectorAll('.opt'), function (b) {
            b.onclick = function () {
              if (q.dataset.done) return;
              var ok = +b.dataset.k === it.ans;
              b.classList.add(ok ? 'ok' : 'no');
              if (!ok) q.querySelector('.opt[data-k="' + it.ans + '"]').classList.add('ok');
              mark(q, ok, it.opts[it.ans]);
            };
          });
        } else if (e.type === 'susun') {
          var tgt = q.querySelector('.target'), src = q.querySelector('.src');
          q.addEventListener('click', function (ev) {
            var t = ev.target.closest('.tile'); if (!t || q.dataset.done) return;
            (t.parentNode === src ? tgt : src).appendChild(t);
          });
          q.querySelector('.rst').onclick = function () { if (q.dataset.done) return; [].slice.call(tgt.children).forEach(function (t) { src.appendChild(t); }); };
          q.querySelector('.chk').onclick = function () {
            if (q.dataset.done) return;
            if (src.children.length) { q.querySelector('.fb').textContent = 'Pakai semua potongan dulu.'; return; }
            var got = [].map.call(tgt.children, function (t) { return Kana.plain(t.innerHTML); }).join('');
            mark(q, got === Kana.plain(it.ans), it.tiles.join(' '));
          };
        } else {
          var f = q.querySelector('form'), inp = q.querySelector('input');
          f.onsubmit = function (ev) {
            ev.preventDefault(); if (q.dataset.done || !inp.value.trim()) return;
            var ok = anyMatch(inp.value, [arr(it.ans), arr(it.kana), arr(it.r)]);
            inp.classList.add(ok ? 'ok' : 'no'); inp.readOnly = true;
            var show = arr(it.ans)[0]; var rom = arr(it.r)[0];
            mark(q, ok, esc(show) + (rom ? ' <span class="rom">(' + esc(rom) + ')</span>' : ''));
          };
        }
      });
    });
  }
  function dictTab(pane, code, L) {
    var items = (L.examples || []).filter(function (x) { return x.a; });
    var dlg = (L.dialogue || []).filter(function (d) { return d.a && d.plain && d.plain.length <= 22; });
    items = items.concat(dlg).slice(0, 8);
    var right = 0, done = 0;
    pane.innerHTML = '<p class="small">Dengarkan kalimatnya, lalu ketik apa yang Anda dengar dengan hiragana atau romaji. Kanji tidak wajib.</p>' + items.map(function (x, i) {
      return '<div class="ex"><div class="q" style="border:0"><div class="stem" style="display:flex;gap:10px;align-items:center">' + (i + 1) + '. ' + playBtn(code, x.a, 'Putar kalimat') + ' <span class="small">' + esc(x.id) + '</span></div><form class="ans"><input autocomplete="off" autocapitalize="off" spellcheck="false" lang="ja" placeholder="Ketik yang Anda dengar…"><button class="btn sm">Periksa</button></form><div class="fb"></div></div></div>';
    }).join('') + '<div class="score" id="ds"><b>0/' + items.length + '</b><span>kalimat benar</span></div>';
    [].forEach.call(pane.querySelectorAll('.ex'), function (box, i) {
      var x = items[i], f = box.querySelector('form'), inp = box.querySelector('input'), fb = box.querySelector('.fb');
      f.onsubmit = function (ev) {
        ev.preventDefault(); if (inp.readOnly || !inp.value.trim()) return;
        var ok = anyMatch(inp.value, [[x.r], [x.kana], [x.plain]]);
        inp.readOnly = true; inp.classList.add(ok ? 'ok' : 'no'); done++; if (ok) right++;
        fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? 'Benar! ' : 'Hampir. ') + '<span class="jp">' + x.jp + '</span> <span class="rom">(' + esc(x.r) + ')</span>';
        document.getElementById('ds').innerHTML = '<b>' + right + '/' + items.length + '</b><span>kalimat benar' + (done === items.length ? ' · <button class="btn sm" id="dag">Ulangi</button>' : '') + '</span>';
        var dag = document.getElementById('dag'); if (dag) dag.onclick = function () { dictTab(pane, code, L); };
      };
    });
  }

  // ---------- placement test ----------
  var TEST = [
    { q: 'Bagaimana membaca: <span class="jp">ありがとう</span>?', o: ['arigatō', 'arikatō', 'aragitō'], a: 0, lv: 1 },
    { q: 'Pilih katakana untuk "kopi":', o: ['<span class="jp">コーヒー</span>', '<span class="jp">こーひー</span>', '<span class="jp">ユーヒー</span>'], a: 0, lv: 1 },
    { q: '<span class="jp">わたしは インドネシア( )です。</span>', o: ['<span class="jp">じん</span>', '<span class="jp">ご</span>', '<span class="jp">の</span>'], a: 0, lv: 1 },
    { q: '<span class="jp">これは だれ( ) かばんですか。</span>', o: ['<span class="jp">の</span>', '<span class="jp">を</span>', '<span class="jp">に</span>'], a: 0, lv: 1 },
    { q: '<span class="jp">まいあさ コーヒー( ) のみます。</span>', o: ['<span class="jp">を</span>', '<span class="jp">が</span>', '<span class="jp">で</span>'], a: 0, lv: 1 },
    { q: '"Kemarin saya tidak pergi." =', o: ['<span class="jp">きのう いきませんでした。</span>', '<span class="jp">きのう いきません。</span>', '<span class="jp">きのう いきました。</span>'], a: 0, lv: 2 },
    { q: '<span class="jp">ここで しゃしんを とって( )ですか。</span>', o: ['<span class="jp">も いい</span>', '<span class="jp">は いけない</span>', '<span class="jp">ください</span>'], a: 0, lv: 2 },
    { q: 'Bentuk -te dari <span class="jp">のむ</span>:', o: ['<span class="jp">のんで</span>', '<span class="jp">のみて</span>', '<span class="jp">のって</span>'], a: 0, lv: 2 },
    { q: '<span class="jp">ふじさんに のぼった( )が あります。</span>', o: ['<span class="jp">こと</span>', '<span class="jp">もの</span>', '<span class="jp">ところ</span>'], a: 0, lv: 2 },
    { q: '<span class="jp">あめが ふった( )、いきません。</span>', o: ['<span class="jp">ら</span>', '<span class="jp">ば</span>', '<span class="jp">と</span>'], a: 0, lv: 2 },
    { q: '<span class="jp">せんせいに にほんごを おしえて( )。</span> (saya diajari)', o: ['<span class="jp">もらいました</span>', '<span class="jp">あげました</span>', '<span class="jp">くれました</span>'], a: 0, lv: 3 },
    { q: '<span class="jp">でんきを つけた( ) ねて しまいました。</span> (lampu dibiarkan menyala)', o: ['<span class="jp">まま</span>', '<span class="jp">ながら</span>', '<span class="jp">ばかり</span>'], a: 0, lv: 3 },
    { q: '<span class="jp">しゅくだいを わすれて、せんせいに しかられ( )。</span>', o: ['<span class="jp">ました</span>', '<span class="jp">させました</span>', '<span class="jp">させられました</span>'], a: 0, lv: 3 },
    { q: '<span class="jp">けいけんが ない( )、この しごとは むずかしい。</span> (tanpa pengalaman)', o: ['<span class="jp">と</span>', '<span class="jp">のに</span>', '<span class="jp">ように</span>'], a: 0, lv: 4 },
    { q: '<span class="jp">かれは にほんに 10ねん すんでいる( )、にほんごが うまい。</span>', o: ['<span class="jp">だけあって</span>', '<span class="jp">わりに</span>', '<span class="jp">くせに</span>'], a: 0, lv: 4 }
  ];
  function testPage() {
    document.title = 'Tes penempatan bahasa Jepang · salahgrammar';
    var qs = TEST.map(function (t) { var order = shuffle([0, 1, 2]); return { t: t, order: order }; });
    app.innerHTML = '<div class="lhead"><h1>Tes penempatan Bahasa Jepang</h1><p class="small">15 soal, sekitar 5 menit. Hasilnya: buku mana yang cocok untuk Anda. Kalau tidak tahu, pilih saja "Belum tahu" supaya hasilnya jujur.</p></div><div class="ex test">' +
      qs.map(function (x, i) {
        return '<div class="q" data-i="' + i + '"><div class="stem">' + (i + 1) + '. ' + x.t.q + '</div><div class="opts">' + x.order.map(function (k) { return '<button class="opt" data-k="' + k + '">' + x.t.o[k] + '</button>'; }).join('') + '<button class="opt" data-k="-1" style="font-family:var(--ui);font-size:15px;color:var(--muted)">Belum tahu</button></div></div>';
      }).join('') + '</div><div class="center"><button class="btn blue" id="fin">Lihat hasil</button></div><div id="res"></div>';
    var pick = {};
    [].forEach.call(app.querySelectorAll('.q'), function (q) {
      [].forEach.call(q.querySelectorAll('.opt'), function (b) {
        b.onclick = function () { [].forEach.call(q.querySelectorAll('.opt'), function (x) { x.style.borderColor = ''; }); b.style.borderColor = 'var(--blue)'; pick[q.dataset.i] = +b.dataset.k; };
      });
    });
    document.getElementById('fin').onclick = function () {
      var lv = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0] }, score = 0;
      qs.forEach(function (x, i) { lv[x.t.lv][1]++; if (pick[i] === x.t.a) { lv[x.t.lv][0]++; score++; } });
      var rec, why;
      if (lv[1][0] < 4) { rec = 'Bahasa Jepang Dasar'; why = 'Mulai dari awal: huruf hiragana dan katakana, salam, dan kalimat pertama. Buku Dasar dibuat untuk Anda.'; }
      else if (lv[2][0] < 4) { rec = 'Bahasa Jepang Dasar'; why = 'Dasar Anda sudah ada. Buku Dasar akan merapikan tata bahasa N5–N4 (bentuk -te, bentuk biasa, ～たら) yang belum kuat.'; }
      else if (lv[3][0] < 2) { rec = 'Bahasa Jepang Menengah'; why = 'Anda sudah menguasai level N4. Lanjutkan ke buku Menengah (setara N3).'; }
      else { rec = 'Bahasa Jepang Lanjut'; why = 'Kemampuan Anda sudah di atas N3. Buku Lanjut (setara N2) cocok untuk Anda.'; }
      var res = document.getElementById('res');
      res.innerHTML = '<div class="card result mt"><p class="small">Nilai Anda: ' + score + ' / ' + TEST.length + '</p><p style="margin:0">Buku yang cocok:</p><div class="lvl">' + rec + '</div><p>' + why + '</p>' +
        (function () { var c = { 'Bahasa Jepang Dasar': 'jp1', 'Bahasa Jepang Menengah': 'jp2', 'Bahasa Jepang Lanjut': 'jp3' }[rec], bi = bookInfo(c); return bi && bi.ready ? '<a class="btn" href="#' + c + '/1">Coba Pelajaran 1 gratis</a> ' : '<p class="small">Buku ini segera terbit. DM <b>@salahgrammar</b> untuk masuk daftar tunggu.</p>'; })() +
        '<a class="btn ghost" href="' + SHOP + '" target="_blank" rel="noopener">Lihat buku</a><p class="small mt">Ingin lebih cepat? Belajar dengan buku sambil ikut kelas privat salahgrammar. DM Instagram @xspacebali atau TikTok @salahgrammar.</p></div>';
      res.scrollIntoView({ behavior: 'smooth' });
    };
  }

  // ---------- certificate ----------
  function certPage(code) {
    loadBook(code).then(function (B) {
      var total = B.total || B.lessons.length, dc = doneCount(code, total);
      if (B.sample || dc < total) {
        app.innerHTML = '<div class="panel"><h2>Sertifikat</h2><p>Sertifikat terbuka setelah semua ' + total + ' pelajaran selesai dengan nilai minimal ' + PASS + '%. Sekarang: <b>' + dc + ' / ' + total + '</b>.</p><a class="btn" href="#' + code + '">Lanjut belajar</a></div>';
        return;
      }
      app.innerHTML = '<div class="panel cert"><h2>Selamat!</h2><p>Anda menyelesaikan semua pelajaran <b>' + esc(B.title) + '</b>. Tulis nama Anda untuk sertifikat.</p><div class="field"><input id="nm" maxlength="40" placeholder="Nama lengkap" style="text-transform:none;letter-spacing:0;font-family:var(--ui)"><button class="btn blue" id="mk">Buat</button></div><canvas id="cv" width="1600" height="1130" class="hide"></canvas><div id="dl" class="mt"></div></div>';
      document.getElementById('mk').onclick = function () {
        var name = document.getElementById('nm').value.trim(); if (!name) return;
        var cv = document.getElementById('cv'), x = cv.getContext('2d'); cv.classList.remove('hide');
        x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 1600, 1130);
        x.fillStyle = '#0E1A5C'; x.fillRect(0, 0, 1600, 150); x.fillRect(0, 1060, 1600, 70);
        x.fillStyle = '#FFD23F'; x.fillRect(0, 150, 1600, 12);
        x.fillStyle = '#FFFFFF'; x.font = '44px "Archivo Black", sans-serif'; x.fillText('salah', 80, 95); var w = x.measureText('salah').width;
        x.fillStyle = '#FFD23F'; x.fillText('grammar', 80 + w, 95);
        x.fillStyle = 'rgba(14,26,92,.06)'; x.font = '700 520px "Noto Sans JP", sans-serif'; x.fillText('修', 1020, 900);
        x.textAlign = 'center'; x.fillStyle = '#5B6386'; x.font = '500 30px "Space Grotesk", sans-serif'; x.fillText('SERTIFIKAT PENYELESAIAN', 800, 290);
        x.fillStyle = '#0E1A5C'; x.font = '74px "Archivo Black", sans-serif'; x.fillText(name, 800, 430, 1400);
        x.fillStyle = '#121A3A'; x.font = '400 34px "Space Grotesk", sans-serif'; x.fillText('telah menyelesaikan semua ' + total + ' pelajaran dan latihan online', 800, 520);
        x.fillStyle = '#1B37B8'; x.font = '700 54px "Space Grotesk", sans-serif'; x.fillText(B.title, 800, 610);
        x.fillStyle = '#5B6386'; x.font = '400 28px "Space Grotesk", sans-serif'; x.fillText((bookInfo(code) || {}).level + ' · nilai minimal ' + PASS + '% di setiap pelajaran', 800, 665);
        var d = new Date(); var tgl = d.getDate() + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][d.getMonth()] + ' ' + d.getFullYear();
        x.fillStyle = '#121A3A'; x.font = '500 30px "Space Grotesk", sans-serif'; x.fillText(tgl, 800, 820);
        x.fillStyle = '#5B6386'; x.font = '400 24px "Space Grotesk", sans-serif'; x.fillText('Bahasa Little Project · salahgrammar · latihan.bahasalittleproject.com', 800, 870);
        x.fillStyle = '#FFFFFF'; x.font = '500 24px "Space Grotesk", sans-serif'; x.fillText('IG @xspacebali · TikTok @salahgrammar', 800, 1105);
        x.textAlign = 'left';
        var url = cv.toDataURL('image/png');
        document.getElementById('dl').innerHTML = '<a class="btn" download="sertifikat-' + code + '.png" href="' + url + '">Simpan gambar sertifikat</a><p class="small">Bagikan di Instagram atau TikTok dan tag <b>@salahgrammar</b>!</p>';
      };
    });
  }

  route();
})();

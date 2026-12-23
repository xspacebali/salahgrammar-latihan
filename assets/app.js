/* salahgrammar latihan – static practice site (GitHub Pages). Content for paid books comes from the Apps Script server after a valid access code. */
(function () {
  'use strict';
  // ---------- settings ----------
  var API = 'https://script.google.com/macros/s/AKfycbxyNbUS8EIW5HF_aCIhpeW7yPj-51KRi4984FAI_4TF8sSe7sEmViCz4RBMZnzvPW0Z/exec';   // Apps Script web-app URL (server/SETUP.md step 4). Empty = only the free sample works.
  try { if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = localStorage.getItem('sg_api_dev') || API; } catch (e) {}
  // Newer languages keep audio and PDF in a second repository (the first one is near GitHub's 1 GB limit).
  var MEDIA = window.SG_BASE ? 'https://xspacebali.github.io/salahgrammar-media/' : '', IN2 = { zh: 1, ko: 1, ar: 1, es: 1, de: 1 };
  function media(c) { return MEDIA && IN2[String(c).slice(0, 2).toLowerCase()] ? MEDIA : BASE; }
  var BASE = window.SG_BASE || '';   // where assets, audio and samples are stored; the page itself is salahgrammar.bahasalittleproject.com (blog-theme/sg_home.py)
  var PASS = 70;  // % needed to mark a lesson as done
  var RECHECK_DAYS = 7;

  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var EN = window.SG_EN || {};   // assets/programs.js: English self-study programs
  function isP(code) { return !!EN[code]; }
  var LX = window.SG_LANGS || {};   // assets/langs.js: every language except Japanese; ready:true there = on sale
  function lx(code) { return LX[String(code || '').slice(0, 2)]; }
  function master() { try { return JSON.parse(localStorage.getItem('sg_master') || 'null'); } catch (e) { return null; } }   // one code for every book (creator only)
  function isOn(k) { return !!LX[k] && (LX[k].ready || LOCAL || !!master()); }
  function isFr(code) { return !!lx(code); }   // not Japanese: answers are compared with frMatch
  function card(k) {
    var L = LX[k];
    return { k: k, lang: L.name, flag: L.flag, on: isOn(k), test: isOn(k) ? 'tes-' + k : '', blurb: L.blurb, books: ['Dasar', 'Menengah', 'Lanjut'].map(function (b, i) {
      return { code: k + (i + 1), title: L.name + ' ' + b, level: L.levels[i], ready: isOn(k) }; }) };
  }
  var CATALOG = [
    { k: 'en', lang: 'Bahasa Inggris', flag: 'En', on: true, blurb: 'Kelas privat, ebook, TOEFL, IELTS, dan interview kerja.', books: [], ext: '#inggris' },
    card('fr'),
    { k: 'jp', lang: 'Bahasa Jepang', flag: '日', on: true, test: 'tes-jp', blurb: 'Untuk kerja, magang, dan kuliah di Jepang. Huruf kana, percakapan kerja, dan budaya.',
      books: [
        { code: 'jp1', title: 'Bahasa Jepang Dasar', level: 'setara N5–N4', ready: true },
        { code: 'jp2', title: 'Bahasa Jepang Menengah', level: 'setara N3', ready: true },
        { code: 'jp3', title: 'Bahasa Jepang Lanjut', level: 'setara N2', ready: true }
      ] },
    card('nl'),
    card('ru'),
    card('zh'),
    card('ko'),
    card('ar'),
    card('es'),
    card('de')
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
  var CONTENT_V = 3;   // raise when the book content changes: buyers' browsers then download it again
  function access(code) {
    var a = lsGet('sg_acc_' + code, null), m = a ? null : master();
    return a || (m ? { code: m.code, master: 1, checked: (m.seen || {})[code], v: (m.ver || {})[code] } : null);
  }
  function saveAccess(code, a) {
    a.checked = Date.now(); a.v = CONTENT_V;
    if (!a.master) return lsSet('sg_acc_' + code, a);
    var m = master() || { code: a.code }; m.seen = m.seen || {}; m.ver = m.ver || {}; m.seen[code] = a.checked; m.ver[code] = a.v; lsSet('sg_master', m);
  }
  // book content is kept in IndexedDB (localStorage is too small for several books)
  var dbp = null;
  function db() {
    if (!dbp) dbp = new Promise(function (ok, no) {
      var r = indexedDB.open('salahgrammar', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('books'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = no;
    });
    return dbp;
  }
  function cGet(code) {
    return db().then(function (d) { return new Promise(function (ok) { var q = d.transaction('books').objectStore('books').get(code); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); })
      .catch(function () { return null; }).then(function (c) { return c || lsGet('sg_cnt_' + code, null); });
  }
  function cSet(code, c) {
    lsDel('sg_cnt_' + code);
    return db().then(function (d) { var t = d.transaction('books', 'readwrite').objectStore('books'); if (c) t.put(c, code); else t.delete(code); }).catch(function () {});
  }

  // ---------- helpers ----------
  var app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function playBtn(book, a, label) { return a ? '<button class="play" data-a="' + esc(a) + '" data-b="' + esc(book) + '" aria-label="' + esc(label || 'Putar audio') + '">' + ICON + '</button>' : ''; }

  var player = new Audio(), playing = null, queue = [];
  function play(book, a, btn, done) {
    player.pause(); if (window.speechSynthesis) speechSynthesis.cancel();
    if (playing) playing.classList.remove('on');
    playing = btn || null;
    if (btn) btn.classList.add('on');
    player.src = media(book) + 'audio/' + book + '/' + a + '.mp3';
    player.onended = function () { if (btn) btn.classList.remove('on'); playing = null; if (done) done(); };
    var fin = player.onended; player.onerror = function () { speak(book, a, fin); };
    var p = player.play(); if (p && p.catch) p.catch(function () { if (!player.error && btn) btn.classList.remove('on'); });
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
    if (!acc) return sample(code);
    return cGet(code).then(function (cached) {
      var cur = cached && acc.v === CONTENT_V && cached.pdf;
      if (cur && acc.checked && (Date.now() - acc.checked) < RECHECK_DAYS * 864e5) return keep(code, cached);
      return call({ action: 'open', code: acc.code, device: device(), book: code, light: !!cur }).then(function (r) {
        if (r.ok && r.book === code) { var c = r.content || cached; saveAccess(code, acc); cSet(code, c); return keep(code, c); }
        if (['invalid', 'disabled', 'expired', 'devices'].indexOf(r.error) >= 0) { lsDel(acc.master ? 'sg_master' : 'sg_acc_' + code); cSet(code, null); return sample(code); }
        return cached ? keep(code, cached) : sample(code);
      }).catch(function () { return cached ? keep(code, cached) : sample(code); });
    });
  }
  function keep(code, c) { mem[code] = c; texts(code, c); return c; }
  // text of every clip, for the device voice when a recording is not there yet
  var TXT = {};
  function texts(code, B) {
    if (!B || !B.lessons) return;
    var t = TXT[code] = TXT[code] || {};
    B.lessons.forEach(function (L) {
      ['vocab', 'examples', 'dialogue'].forEach(function (k) { (L[k] || []).forEach(function (x) { if (x.a) t[x.a] = x.kana || x.plain; }); });
      (L.kana || []).forEach(function (x) { t[x.a] = x.r.indexOf(' · ') > 0 ? x.r.split(' · ').pop() : x.k; });
      (L.ex || []).forEach(function (e) { e.items.forEach(function (x) { if (x.a) t[x.a] = arr(x.ans)[0]; }); });
    });
  }
  function bcp(code) { return isFr(code) ? lx(code).bcp : 'ja-JP'; }
  function speak(code, a, done) {
    var t = (TXT[code] || {})[a], sy = window.speechSynthesis;
    if (!t || !sy) return done();
    sy.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = bcp(code); u.rate = .9; u.onend = u.onerror = function () { done(); }; sy.speak(u);
  }
  // ---------- what is free, and the pop-up for everything else (Alit, 23 Dec 2026) ----------
  /** free without a code: the introduction and lesson 1 of level Dasar */
  function isFree(code, path) { return code[2] === '1' && /^(0|1|1\/.*|buku|buku\/1)$/.test(path); }
  function needsCode(code, path) { return !!path && !!bookInfo(code) && !access(code) && !isFree(code, path); }
  function hasKen(code) { return code[2] === '1' && !!window.SG_KENALAN && SG_KENALAN.has(code.slice(0, 2)); }
  function closePop() { [].forEach.call(document.querySelectorAll('dialog.buy'), function (x) { x.remove(); }); }
  function buyPop(code, path) {
    var info = bookInfo(code), LG = langOf(code), pack = (window.SG_PACK || {})[code.slice(0, 2)], n = (String(path || '').match(/^(?:buku\/)?([1-9]\d*)/) || [])[1]; closePop();
    var what = n ? 'Pelajaran ' + n : /ujian|harian/.test(path) ? 'Bagian ujian ini' : path === 'pdf' ? 'Buku PDF' : 'Bagian ini';
    var d = el('<dialog id="buy" class="buy" aria-labelledby="buy-t"><button type="button" class="buy-x" aria-label="Tutup">×</button><h2 id="buy-t">Perlu kode akses</h2><p>' + what + ' ada di <b>' + esc(info.title) + '</b>. Kamu perlu membeli kode akses untuk melanjutkan belajar. Langsung beli di sini:</p>' +
      '<a class="buy-o main" href="' + buyUrl(code) + '" target="_blank" rel="noopener"><span><b>' + esc(info.title) + '</b><small>60 pelajaran, latihan, ujian, dan buku PDF. Akses 30 hari.</small></span><strong>Rp 110.000</strong></a>' +
      (pack ? '<a class="buy-o" href="' + pack + '" target="_blank" rel="noopener"><span><b>Paket 3 level ' + esc(LG.lang) + '</b><small>Satu kode untuk Dasar, Menengah, dan Lanjut. Akses 30 hari.</small></span><strong>Rp 297.000</strong></a>' : '') +
      '<p class="small">Kode dikirim ke email kamu setelah pembayaran di Lynk.</p><div class="ans"><a class="btn ghost" href="#kode">Saya sudah punya kode</a></div></dialog>');
    document.body.appendChild(d);
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.buy-x') || e.target.closest('a[href="#kode"]')) d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    d.showModal();
  }
  document.addEventListener('click', function (e) {   // a locked link never leaves the page: the pop-up opens on top of it
    if (!e.target.closest) return; var p = e.target.closest('[data-need]'), a = p ? null : e.target.closest('a[href^="#"]'), m = a && a.getAttribute('href').match(/^#([a-z]{2}\d)\/(.+)$/);
    if (p) m = [0, p.dataset.need, 'pdf']; if (!m || !(p || needsCode(m[1], m[2]))) return;
    e.preventDefault(); e.stopImmediatePropagation(); buyPop(m[1], m[2]);
  }, true);
  var samples = {};
  function sample(code) {
    if (isP(code)) return Promise.resolve(null);
    if (samples[code]) return Promise.resolve(samples[code]);
    return fetch(BASE + 'data/' + code + '-sample.json').then(function (r) { if (!r.ok) throw new Error('nosample'); return r.json(); }).then(function (j) { texts(code, j); j.lessons = j.lessons.filter(function (L) { return isFree(code, String(L.n)); }); samples[code] = j; return j; });
  }

  // ---------- progress ----------
  function prog(code) { return lsGet('sg_prog_' + code, {}); }
  function saveScore(code, n, pct) {
    var p = prog(code); var old = p[n] || 0;
    if (pct > old) { p[n] = pct; lsSet('sg_prog_' + code, p); }
  }
  function doneCount(code, total) { var c = 0; for (var i = 1; i <= total; i++) if (lesDone(code, i)) c++; return c; }

  // ---------- router ----------
  function route() {
    closePop();
    player.pause(); queue = []; if (window.SG_MANDIRI) SG_MANDIRI.stop();
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    document.body.classList.toggle('fr', isFr(h.replace(/^(tes-|sertifikat-)/, ''))); document.body.classList.toggle('zh', /^(tes-|sertifikat-)?zh/.test(h)); document.body.classList.toggle('ko', /^(tes-|sertifikat-)?ko/.test(h));
    if (/^(tes-|sertifikat-)?ar/.test(h)) { document.body.classList.add('ar'); arFont(); } else document.body.classList.remove('ar');
    var lk = (h.replace(/^(tes-|sertifikat-)/, '').match(/^([a-z]{2})(\d|$)/) || [])[1];
    document.body.className = document.body.className.replace(/\s*\bpl-\w+/g, '') + (lk ? ' pl-' + lk : '');
    var m;
    if (!/^(kode|master|tes(-\w\w)?|sertifikat-\w+|[a-z]{2}\d.*)$/.test(h)) return home();
    window.scrollTo(0, 0);
    if ((m = h.match(/^([a-z]{2}\d)\/(.+)$/)) && needsCode(m[1], m[2])) return lockedPage(m[1], m[2]);
    if (h === 'kode') return codePage();
    if (h === 'master') return master() ? masterPage() : codePage();
    if (h === 'tes') return testList();
    if (h === 'tes-jp') return testPage('jp');
    if ((m = h.match(/^tes-(\w\w)$/)) && isOn(m[1])) return testPage(m[1]);
    if ((m = h.match(/^sertifikat-([a-z]{2}\d)$/))) { history.replaceState(null, '', '#' + m[1] + '/hasil'); return route(); }   // old links: there are no certificates, only exam results
    if ((m = h.match(/^([a-z]{2}\d)\/hasil$/)) && bookInfo(m[1])) return resultPage(m[1]);
    if ((m = h.match(/^([a-z]{2}\d)(?:\/(.*))?$/)) && isP(m[1])) return programPage(m[1], m[2] || '');
    if ((m = h.match(/^([a-z]{2}\d)\/buku(?:\/(\d+))?$/))) return readPage(m[1], +m[2] || 0);
    if ((m = h.match(/^([a-z]{2}\d)\/(?:harian|workout)$/)) && bookInfo(m[1])) return dailyPage(m[1]);
    if ((m = h.match(/^([a-z]{2}\d)\/ujian\/([1-6]|akhir)$/)) && bookInfo(m[1])) return unitExam(m[1], m[2]);
    if ((m = h.match(/^([a-z]{2}\d)\/(\d+)\/(latihan|ujian)$/)) && +m[2] && bookInfo(m[1])) return (m[3] === 'ujian' ? lessonExam : exercisePage)(m[1], +m[2]);
    if ((m = h.match(/^(\w+)\/(\d+)(?:\/(\w+))?$/))) return lessonPage(m[1], +m[2], m[3]);
    if ((m = h.match(/^([a-z]{2}\d)$/))) return bookPage(m[1]);
    home();
  }
  window.addEventListener('hashchange', route);

  function nextLesson(code, total) { var n = 1; while (n < total && lesDone(code, n)) n++; return n; }
  function langOf(code) { return CATALOG.filter(function (L) { return L.k === code.slice(0, 2); })[0]; }
  function unitName(code, u) { var x = (window.SG_UNITS || {})[code]; return x && x.units[u - 1] || ''; }
  function myBooks() {   // books opened with a code on this device (not the master code)
    if (master()) return '';
    var h = ''; CATALOG.forEach(function (L) { L.books.forEach(function (b) {
      if (!b.ready || !access(b.code)) return;
      var x = nextStep(b.code, 60), dc = doneCount(b.code, 60);
      h += '<div class="mine lang-' + L.k + '"><span class="flag">' + esc(L.flag) + '</span><div class="grow"><b>' + esc(b.title) + '</b><small>' + dc + ' dari 60 pelajaran selesai</small><div class="bar"><i style="width:' + Math.round(dc / .6) + '%"></i></div></div><a class="btn" href="' + x.href + '">' + (dc || x.s ? 'Lanjut ' : 'Mulai ') + x.label + '</a></div>';
    }); });
    Object.keys(EN).forEach(function (c) { if (access(c)) h += '<div class="mine lang-en"><span class="flag">En</span><div class="grow"><b>' + esc(EN[c].t) + '</b><small>Program Belajar Mandiri</small></div><a class="btn" href="#' + c + '">Buka</a></div>'; });
    return h ? '<h2 class="sec first">Milik kamu</h2>' + h : '';
  }

  // ---------- pages ----------
  function page(L) { return '#' + L.lang.replace('Bahasa ', '').toLowerCase(); }   // explanation page of a language
  function home() {   // the explanation pages are in the Blogger theme; here only the books already opened on this device
    app.innerHTML = '';
    var box = document.getElementById('sg-mine');
    if (box) box.innerHTML = (master() ? '<div class="cta" style="margin:0 0 16px"><h3>Mode master aktif</h3><p style="margin:0 0 10px">Semua bahasa dan semua level terbuka.</p><a class="btn" href="#master">Buka situs master</a></div>' : '') + myBooks();
    if (window.SG_ONE && document.documentElement.getAttribute('data-view') === 'app') location.replace('#');
  }

  function codePage() {
    document.title = 'Masukkan kode akses · salahgrammar';
    app.innerHTML = '<div class="panel"><h2>Masukkan kode akses</h2><p class="small">Contoh: JP1-AB12-CD34. Kode paket 3 level: JP-AB12-CD34. Kode ada di email pembelian kamu.</p>' +
      '<form class="field" id="f"><input id="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="JP1-XXXX-XXXX" aria-label="Kode akses"><button class="btn blue">Buka</button></form>' +
      '<div id="m"></div><p class="small mt">Satu kode berlaku untuk 2 perangkat. Masa aktifnya dihitung sejak kode pertama dipakai: 30 hari (kode yang dibeli sebelum 22 Desember 2026: sesuai masa akses di email kamu). Jangan pakai mode penyamaran (incognito), supaya perangkat kamu tetap dikenali.</p></div>';
    var f = document.getElementById('f'), m = document.getElementById('m');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('c').value.trim().toUpperCase().replace(/\s+/g, '').replace(/^SEMUA-?/, 'SEMUA-');
      var isM = /^SEMUA-/.test(code), pk = isM ? null : (code.match(/^([A-Z]{2})-/) || [])[1], book = isM ? 'JP1' : pk ? bookInfo(pk.toLowerCase() + '1') && pk + '1' : (code.match(/^([A-Z]{2}\d)-/) || [])[1];
      if (!book) { m.innerHTML = '<p class="msg err">Kode tidak dikenali. Periksa lagi huruf dan angkanya.</p>'; return; }
      book = book.toLowerCase();
      m.innerHTML = '<p class="msg">Memeriksa kode…</p>';
      call({ action: 'open', code: code, device: device(), book: book, light: isM }).then(function (r) {
        if (r.ok) {
          if (isM && r.master) { lsSet('sg_master', { code: code }); location.hash = 'master'; location.reload(); return; }
          saveAccess(book, { code: code }); cSet(book, r.content); keep(book, r.content);
          (r.books || []).forEach(function (b) { if (b !== book) { delete mem[b]; saveAccess(b, { code: code }); cSet(b, null); } });   // a bundle code opens all three levels
          location.hash = book;
          return;
        }
        var t = { invalid: 'Kode tidak ditemukan. Periksa lagi huruf dan angkanya.', disabled: 'Kode ini sudah dinonaktifkan. Hubungi kami lewat DM.',
          devices: 'Kode ini sudah dipakai di 2 perangkat. Kalau kamu ganti HP, DM kami untuk mereset kode.', expired: 'Masa akses kode ini sudah habis. Beli lagi di Lynk untuk mendapat kode baru.',
          noserver: 'Server latihan belum aktif. Coba lagi nanti.' }[r.error] || 'Ada gangguan. Coba lagi sebentar lagi.';
        m.innerHTML = '<p class="msg err">' + t + '</p>';
      }).catch(function () { m.innerHTML = '<p class="msg err">Tidak bisa terhubung. Periksa internet kamu lalu coba lagi.</p>'; });
    });
  }

  // ---------- PDF: stored encrypted, the key comes with the paid content ----------
  function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function pdfBtn(B, cls) { return B && B.pdf && B.pdf.f ? '<button class="btn ' + (cls || 'outl') + '" data-pdf>Unduh PDF <small>' + String(B.pdf.mb).replace('.', ',') + ' MB</small></button>' : ''; }
  function wirePdf(B) {
    app.querySelectorAll('[data-pdf]').forEach(function (btn) {
      var lb = btn.querySelector('[data-lbl]') || btn, label = lb.innerHTML;
      btn.onclick = function () {
        btn.disabled = true; lb.textContent = lb === btn ? 'Menyiapkan PDF…' : 'Menyiapkan…';
        fetch(media(B.code) + 'pdf/' + B.pdf.f).then(function (r) { if (!r.ok) throw new Error('pdf'); return r.arrayBuffer(); })
          .then(function (buf) { return crypto.subtle.importKey('raw', b64(B.pdf.k), 'AES-GCM', false, ['decrypt']).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(B.pdf.iv) }, k, buf); }); })
          .then(function (pdf) {
            var a = document.createElement('a'), u = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
            a.href = u; a.download = B.pdf.n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
            btn.disabled = false; lb.innerHTML = label;
          }).catch(function () { btn.disabled = false; lb.textContent = 'Gagal, coba lagi'; });
      };
    });
  }

  // ---------- English self-study programs ----------
  function programPage(code, path) {
    var E = EN[code]; if (!E) return home();
    document.title = E.t + ' · salahgrammar';
    if (!mem[code]) app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      if (location.hash.slice(1, 4) !== code) return;
      if (B && B.type === 'prog2') return SG_MANDIRI.open(app, B, E, path, { base: BASE, pdfBtn: pdfBtn, wirePdf: wirePdf });
      if (!B || !B.parts) {
        app.innerHTML = '<a class="crumb" href="#mandiri">← Belajar mandiri</a><section class="bh lang-en"><span class="flag">En</span><div class="grow"><h1>' + esc(E.t) + '</h1><p>' + esc(E.sub) + '</p><p class="lv">Belajar Mandiri · web + PDF ' + E.pages + ' halaman · akses ' + (E.days > 60 ? '12 bulan' : E.days + ' hari') + '</p><div class="ans"><a class="btn" href="' + E.buy + '" target="_blank" rel="noopener">Beli kode akses ' + E.price + '</a><a class="btn outl" href="#kode">Saya punya kode</a></div></div></section>' +
          '<div class="panel"><h3>Isinya</h3><ul class="has">' + E.has.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '<li>PDF untuk diunduh dan dibaca tanpa internet</li></ul></div>' +
          '<div class="tipbox"><b>Hasil terbaik: gabungkan dengan kelas privat.</b> Kamu latihan sendiri di sini setiap hari, lalu tutor mengoreksi langsung di kelas. <a href="#privat">Lihat kelas privat</a></div>';
        return;
      }
      var part = B.parts[+path] ? +path : 0;
      app.innerHTML = '<div class="ptop"><div><a class="crumb" href="#inggris">← Bahasa Inggris</a><h1>' + esc(E.t) + '</h1></div><div class="ans">' + pdfBtn(B, 'ghost') + '<button class="btn" id="pf">Layar penuh</button></div></div>' +
        (B.parts.length > 1 ? '<nav class="ptabs">' + B.parts.map(function (p, i) { return '<a href="#' + code + '/' + i + '"' + (i === part ? ' class="on" aria-current="page"' : '') + '>' + esc(p.t) + '</a>'; }).join('') + '</nav>' : '') +
        '<div class="pbox"><iframe title="' + esc(E.t) + '" allow="microphone; autoplay"></iframe><button class="btn sm" id="px">Tutup layar penuh</button></div>';
      app.querySelector('iframe').srcdoc = B.parts[part].html;
      var box = app.querySelector('.pbox');
      document.getElementById('pf').onclick = function () { box.classList.add('full'); }; document.getElementById('px').onclick = function () { box.classList.remove('full'); };
      wirePdf(B);
    });
  }
  window.addEventListener('message', function (e) { if (e.data && e.data.sgPart != null && /^#en\d/.test(location.hash)) location.hash = location.hash.slice(1, 4) + '/' + (+e.data.sgPart || 0); });

  function buyUrl(code) { return (window.SG_BUY || {})[code] || '#'; }
  // ---------- learning path (23 Dec 2026): every lesson is 1 Baca -> 2 Latihan -> 3 Ujian; units and the level end with an exam ----------
  var STEP = [['buku', 'Baca', 'Baca buku'], ['latihan', 'Latihan', 'Latihan soal'], ['ujian', 'Ujian', 'Ujian pelajaran']];
  function exScores(code) { return lsGet('sg_ex_' + code, {}); }
  function wasRead(code) { return lsGet('sg_done_' + code, {}); }
  function markRead(code, n) { var r = wasRead(code); if (!r[n]) { r[n] = 1; lsSet('sg_done_' + code, r); } }
  /** lessons passed before exams existed stay finished */
  function oldDone(code) {
    var o = lsGet('sg_old_' + code, null);
    if (!o) { o = {}; if (!localStorage.getItem('sg_ex_' + code) && !localStorage.getItem('sg_done_' + code)) { var p = prog(code); Object.keys(p).forEach(function (n) { if (p[n] >= PASS) o[n] = 1; }); } lsSet('sg_old_' + code, o); }
    return o;
  }
  function stepDone(code, n) { var o = oldDone(code)[n], l = prog(code)[n] || 0, e = exScores(code)[n] || 0; return [!!(o || wasRead(code)[n]), l >= PASS, !!(o || e >= PASS)]; }
  function lesDone(code, n) { var d = stepDone(code, n); return d[1] && d[2]; }
  function stepHref(code, n, s) { return '#' + code + '/' + (s ? n + '/' + STEP[s][0] : 'buku/' + n); }
  function nextStep(code, total) {
    var n = nextLesson(code, total), d = stepDone(code, n), s = !d[0] && !d[1] ? 0 : !d[1] ? 1 : 2;
    return { n: n, s: s, href: stepHref(code, n, s), label: 'pelajaran ' + n + ': ' + STEP[s][2].toLowerCase() };
  }
  function pathBar(code, n, cur) {
    var d = stepDone(code, n), k = n === 1 && hasKen(code), kd = k && lsGet('sg_kend_' + code.slice(0, 2), 0);
    return '<nav class="path' + (k ? ' four' : '') + '" aria-label="Langkah pelajaran ' + n + '">' + (k ? '<a href="#' + code + '/0" class="' + (cur < 0 ? 'on' : '') + (kd ? ' ok' : '') + '"' + (cur < 0 ? ' aria-current="step"' : '') + '><i>' + (kd ? '✓' : 1) + '</i><span>Kenalan</span></a>' : '') + STEP.map(function (x, i) { return '<a href="' + stepHref(code, n, i) + '" class="' + (i === cur ? 'on' : '') + (d[i] ? ' ok' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '><i>' + (d[i] ? '✓' : i + (k ? 2 : 1)) + '</i><span>' + x[1] + '</span></a>'; }).join('') + '</nav>';
  }
  function isOpen(B, n) { return !B.sample || B.lessons.some(function (l) { return l.n === n; }); }
  /** the frame around reading, exercises and exam: contents of all three levels on the left (behind a button on phones), path on top. cur: -1 = introduction */
  function sideUnits(code, O, L, cur) {
    var h = '', unit = 0, c = Math.max(cur, 0), own = !!access(code);
    O.forEach(function (x) {
      if (x.unit !== unit) {
        h += (unit ? '</div></details>' : '') + '<details' + (L && x.unit === L.unit ? ' open' : '') + '><summary><small>Unit ' + x.unit + '</small>' + esc(unitName(code, x.unit)) + '</summary><div>'; unit = x.unit;
        if (unit === 1 && hasKen(code)) h += '<a href="#' + code + '/0" class="' + (L && cur < 0 ? 'on' : '') + (lsGet('sg_kend_' + code.slice(0, 2), 0) ? ' ok' : '') + '"' + (L && cur < 0 ? ' aria-current="page"' : '') + '><i>' + (lsGet('sg_kend_' + code.slice(0, 2), 0) ? '✓' : '★') + '</i><span>Kenalan dengan ' + esc(langOf(code).lang.replace('Bahasa', 'bahasa')) + (own ? '' : ' <em>Gratis</em>') + '</span></a>';
      }
      var op = own || isFree(code, String(x.n)), dn = lesDone(code, x.n), on = L && cur >= 0 && x.n === L.n;
      h += '<a href="' + stepHref(code, x.n, op && L ? c : 0) + '" class="' + (on ? 'on' : '') + (dn ? ' ok' : '') + (op ? '' : ' lk') + '"' + (on ? ' aria-current="page"' : '') + '><i>' + (dn ? '✓' : x.n) + '</i><span>' + esc(x.title) + (op && !own ? ' <em>Gratis</em>' : '') + (op ? '' : '<span class="vh"> (perlu kode)</span>') + '</span></a>';
    });
    return h + (unit ? '</div></details>' : '');
  }
  function frame(code, B, L, cur, extra) {
    var LG = langOf(code), n = L.n, ken = cur < 0;
    var side = LG.books.map(function (b) {
      var me = b.code === code, own = !!access(b.code);
      return '<details class="lv" data-c="' + b.code + '"' + (me ? ' open' : '') + '><summary><b>' + esc(b.title.split(' ').pop()) + '</b><small>' + esc(b.level) + '</small><span class="tag' + (own ? ' ok' : '') + '">' + (own ? 'Terbuka' : b.code[2] === '1' ? 'Coba gratis' : 'Perlu kode') + '</span></summary><div class="us">' + (me ? sideUnits(code, B.outline || B.lessons, L, cur) : '<p class="small">Memuat…</p>') + '</div></details>';
    }).join('');
    app.innerHTML = '<div class="lay"><aside class="side" aria-label="Daftar isi"><div class="side-h"><a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a><button type="button" class="side-x">Tutup</button></div><p class="side-t">Daftar isi ' + esc(LG.lang) + '</p>' + side + '</aside><div class="rd"><div class="fl-r"><a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a>' + togglesHtml(code) + '</div>' +
      '<div class="rd-b"><button type="button" class="rd-s" id="rs" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>Daftar isi</button>' + (extra || '') + '</div>' + pathBar(code, n, cur) +
      '<header class="rd-h"><p>Unit ' + L.unit + (unitName(code, L.unit) ? ': ' + esc(unitName(code, L.unit)) : '') + '</p><h1>' + (ken ? 'Kenalan dengan ' + esc(LG.lang.replace('Bahasa', 'bahasa')) : n + '. ' + esc(L.title)) + '</h1></header><div id="pane"></div><div id="nav"></div></div></div>';
    var hd = [].filter.call(document.querySelectorAll('header'), function (x) { return !app.contains(x) && /sticky|fixed/.test(getComputedStyle(x).position); })[0], top = hd ? hd.offsetHeight : 0;
    app.querySelector('.rd-b').style.top = top + 'px'; var sd = app.querySelector('.side'); sd.style.top = top + 12 + 'px'; sd.style.maxHeight = 'calc(100vh - ' + (top + 24) + 'px)';
    function toOn() { var on = sd.querySelector('.on'); if (on && sd.offsetHeight) { var dy = on.getBoundingClientRect().bottom - sd.getBoundingClientRect().top; if (dy > sd.offsetHeight - 40) sd.scrollTop = dy - sd.offsetHeight / 2; } }
    toOn();
    var rs = document.getElementById('rs'), side1 = function (o) { sd.classList.toggle('open', o); rs.setAttribute('aria-expanded', o); if (o) { toOn(); sd.querySelector('.side-x').focus(); } else rs.focus(); };
    rs.onclick = function () { side1(true); }; sd.querySelector('.side-x').onclick = function () { side1(false); }; sd.onkeydown = function (e) { if (e.key === 'Escape' && sd.classList.contains('open')) side1(false); };
    [].forEach.call(sd.querySelectorAll('.lv'), function (d) {   // the other levels are filled in when they are opened
      if (d.dataset.c !== code) d.addEventListener('toggle', function () {
        if (!d.open || d.dataset.ok) return; d.dataset.ok = 1; var u = d.querySelector('.us');
        sample(d.dataset.c).then(function (S) { u.innerHTML = sideUnits(d.dataset.c, S.outline || S.lessons, null, 0); }).catch(function () { delete d.dataset.ok; u.innerHTML = '<p class="small">Tidak bisa memuat. Tutup lalu buka lagi.</p>'; });
      });
    });
    wireToggles();
    return document.getElementById('pane');
  }
  function findL(B, n) { return B.lessons.filter(function (x) { return x.n === n; })[0]; }

  function exercisePage(code, n) {
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var L = findL(B, n); if (!L) return lockedPage(code, n, B);
      document.title = 'Latihan pelajaran ' + n + ' · ' + B.title;
      var pane = frame(code, B, L, 1); pane.dataset.one = 1; exTab(pane, code, L);
      document.getElementById('nav').innerHTML = '<div class="rd-n"><a class="btn ghost" href="' + stepHref(code, n, 0) + '">← Baca lagi</a><a class="btn blue" href="' + stepHref(code, n, 2) + '">Lanjut: ujian pelajaran →</a></div><p class="alt">Mau dipandu selangkah demi selangkah? <a href="#' + code + '/' + n + '">Buka kelas interaktif</a></p>';
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat pelajaran.</p>'; });
  }

  // ---------- exams: no answer is shown before the end ----------
  function missGet(code) { return lsGet('sg_miss_' + code, {}); }
  /** takes k items, spread over the lessons */
  function spread(a, k) {
    var g = {}, out = []; shuffle(a).forEach(function (x) { (g[x.n] = g[x.n] || []).push(x); });
    var ks = shuffle(Object.keys(g)); while (out.length < k && ks.length) ks = ks.filter(function (i) { if (out.length < k) out.push(g[i].pop()); return g[i].length; });
    return out;
  }
  function makeExam(code, Ls, N, miss) {
    var V = [], T = { pilih: [], susun: [], isi: [] };
    Ls.forEach(function (L) {
      (L.vocab || []).forEach(function (v) { V.push({ n: L.n, v: v }); });
      (L.ex || []).forEach(function (e) { if (T[e.type]) (e.items || []).forEach(function (it) { T[e.type].push({ n: L.n, it: it, instr: e.instr }); }); });
    });
    V = uniq(V, function (x) { return x.v.plain; });
    var all = V.map(function (x) { return x.v; }), pool = all, w = function (v) { return '<span class="jp">' + v.jp + '</span>'; }, id = function (v) { return esc(v.id); };
    var nI = Math.min(T.isi.length, Math.round(N * .2)), nS = Math.min(T.susun.length, Math.round(N * .2)), nP = Math.min(T.pilih.length, Math.round(N * .3)), nV = N - nI - nS - nP;
    var bad = miss ? shuffle(V.filter(function (x) { return miss[x.n + ':' + x.v.plain]; })).slice(0, Math.ceil(nV / 2)) : [];
    var pick = bad.concat(spread(V.filter(function (x) { return bad.indexOf(x) < 0; }), nV - bad.length));
    var qs = pick.map(function (x, i) {
      var v = x.v, t = v.a ? ['a', 'm', 'w'][i % 3] : ['m', 'w'][i % 2], c = choices(pool, v, t === 'w' ? w : id, 4);
      return { k: 'opt', g: t === 'a' ? 'Listening' : 'Kosakata', n: x.n, key: x.n + ':' + v.plain, a: t === 'a' ? v.a : '', instr: t === 'a' ? 'Dengarkan. Apa artinya?' : t === 'm' ? 'Apa artinya?' : 'Yang mana artinya ini?',
        stem: t === 'a' ? playBtn(code, v.a, 'Putar soal') : t === 'm' ? w(v) : '"' + id(v) + '"', opts: c.opts, ans: c.ans, right: w(v) + ' = ' + id(v) };
    });
    spread(T.pilih, nP).forEach(function (x) { var o = shuffle(x.it.opts.map(function (y, i) { return i; })); qs.push({ k: 'opt', g: 'Tata bahasa', n: x.n, instr: 'Pilih jawaban yang tepat.', stem: '<span class="jp">' + x.it.q + '</span>', opts: o.map(function (i) { return '<span class="jp">' + x.it.opts[i] + '</span>'; }), ans: o.indexOf(x.it.ans), right: '<span class="jp">' + x.it.opts[x.it.ans] + '</span>' }); });
    spread(T.susun, nS).forEach(function (x) { qs.push({ k: 'susun', g: 'Kalimat', n: x.n, instr: 'Susun menjadi kalimat.', stem: esc(x.it.id), it: x.it, order: shuffle(x.it.tiles.map(function (y, i) { return i; })), right: '<span class="jp">' + (isFr(code) ? tilesAns(x.it) : x.it.tiles.join(' ')) + '</span>' }); });
    spread(T.isi, nI).forEach(function (x) { var r = arr(x.it.r)[0]; qs.push({ k: 'isi', g: 'Tata bahasa', n: x.n, instr: x.instr || 'Lengkapi.', stem: '<span class="jp">' + (x.it.q || '') + '</span>', it: x.it, right: '<span class="jp">' + esc(arr(x.it.ans)[0]) + '</span>' + (r ? ' <span class="rom">(' + esc(r) + ')</span>' : '') }); });
    return shuffle(qs);
  }
  /** tiles are compared without stress marks (Russian) and spaces */
  function sameTiles(a, b) { var k = function (x) { return arKey(String(x || '').normalize('NFC').replace(/\u0301/g, '')); }; return k(a) === k(b); }
  function tilesAns(it) { return isCyr(it.ans) ? it.tiles.join(' ') : esc(it.ans); }
  function answered(q) { return q.k === 'opt' ? q.u != null : q.k === 'susun' ? (q.u || []).length === q.it.tiles.length : !!(q.u || '').trim(); }
  function isRight(code, q) {
    if (!answered(q)) return false;
    if (q.k === 'opt') return q.u === q.ans;
    if (q.k === 'susun') { var h = q.u.map(function (i) { return q.it.tiles[i]; }); return isFr(code) ? sameTiles(h.join(' '), q.it.ans) : Kana.plain(h.join('')) === Kana.plain(q.it.ans); }
    return isFr(code) ? frMatch(q.u, arr(q.it.ans), arr(q.it.r)) > 0 : anyMatch(q.u, [arr(q.it.ans), arr(q.it.kana), arr(q.it.r)]);
  }
  function said(q) {
    if (!answered(q)) return '<i>kosong</i>';
    return q.k === 'opt' ? q.opts[q.u] : q.k === 'susun' ? '<span class="jp">' + q.u.map(function (i) { return q.it.tiles[i]; }).join(' ') + '</span>' : esc(q.u);
  }
  /** o: {title, rules:[..], best, mins, make(), save(pct, qs), after(pct) -> html} */
  function exam(pane, code, o) {
    clearInterval(wkTimer);
    pane.innerHTML = '<div class="exi"><h2>' + o.title + '</h2><ul>' + o.rules.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (o.best ? '<p class="small">Nilai terbaik kamu: <b>' + o.best + '</b></p>' : '') + '<button class="btn" id="go" type="button">Mulai ujian</button></div>';
    document.getElementById('go').onclick = start;
    function start() {
      var qs = o.make(), i = 0, end = o.mins ? Date.now() + o.mins * 6e4 : 0, asked = false, nav = document.getElementById('nav'); if (nav) nav.classList.add('hide');
      pane.innerHTML = '<div class="exh"><span id="xn"></span><span id="xt"></span></div><div class="exd" id="xd"></div><div id="xq"></div><div id="xw"></div><div class="rd-n"><button class="btn ghost" id="xb" type="button">← Kembali</button><button class="btn" id="xx" type="button"></button></div>';
      delete pane.dataset.kb; kbd(pane, code);
      var box = document.getElementById('xq'), xt = document.getElementById('xt');
      function tick() { if (!document.body.contains(xt)) return clearInterval(wkTimer); var s = Math.max(0, Math.round((end - Date.now()) / 1000)); xt.textContent = 'Sisa ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) finish(); }
      if (end) { tick(); wkTimer = setInterval(tick, 1000); }
      var dots = document.getElementById('xd'); dots.innerHTML = qs.map(function (q, k) { return '<button type="button" data-i="' + k + '" aria-label="Soal ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('');
      dots.onclick = function (e) { var b = e.target.closest('button'); if (b) { i = +b.dataset.i; draw(); } };
      function mark() { [].forEach.call(dots.children, function (b, k) { b.className = (k === i ? 'on' : '') + (answered(qs[k]) ? ' ok' : ''); }); }
      function draw() {
        var q = qs[i]; player.pause(); document.getElementById('xw').innerHTML = ''; asked = false;
        document.getElementById('xn').textContent = 'Soal ' + (i + 1) + ' dari ' + qs.length;
        document.getElementById('xb').style.visibility = i ? '' : 'hidden'; document.getElementById('xx').textContent = i < qs.length - 1 ? 'Berikutnya →' : 'Kumpulkan jawaban';
        var h = '<p class="small">' + q.instr + '</p><div class="stem row big">' + q.stem + '</div>';
        if (q.k === 'opt') h += '<div class="opts">' + q.opts.map(function (x, k) { return '<button type="button" class="opt ui' + (q.u === k ? ' sel' : '') + '" aria-pressed="' + (q.u === k) + '" data-k="' + k + '">' + x + '</button>'; }).join('') + '</div>';
        else if (q.k === 'susun') h += '<div class="tiles target"></div><div class="tiles src"></div><p class="small">Ketuk potongan untuk memindahkannya.</p>';
        else h += '<div class="ans"><input id="xi" autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto" lang="' + (isFr(code) ? code.slice(0, 2) : 'ja') + '" placeholder="Ketik jawaban…"></div>';
        box.innerHTML = '<div class="ex">' + h + '</div>';
        if (q.k === 'susun') {
          var tg = box.querySelector('.target'), sr = box.querySelector('.src');
          var put = function () { var u = q.u || []; tg.innerHTML = u.map(tile).join(''); sr.innerHTML = q.order.filter(function (k) { return u.indexOf(k) < 0; }).map(tile).join(''); }, tile = function (k) { return '<button type="button" class="tile" data-k="' + k + '">' + q.it.tiles[k] + '</button>'; };
          put(); box.firstChild.onclick = function (e) { var t = e.target.closest('.tile'); if (!t) return; var k = +t.dataset.k; q.u = q.u || []; if (t.parentNode === sr) q.u.push(k); else q.u.splice(q.u.indexOf(k), 1); put(); mark(); };
        } else if (q.k === 'opt') [].forEach.call(box.querySelectorAll('.opt'), function (b) { b.onclick = function () { q.u = +b.dataset.k; [].forEach.call(box.querySelectorAll('.opt'), function (y) { var on = y === b; y.classList.toggle('sel', on); y.setAttribute('aria-pressed', on); }); mark(); }; });
        else { var inp = document.getElementById('xi'); inp.value = q.u || ''; inp.oninput = function () { q.u = inp.value; mark(); }; inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; }
        if (q.a) play(code, q.a, box.querySelector('.play'));
        mark();
      }
      function go() {
        if (i < qs.length - 1) { i++; draw(); return; }
        var no = qs.filter(function (q) { return !answered(q); }).length;
        if (no && !asked) { asked = true; document.getElementById('xw').innerHTML = '<p class="msg">Masih ada ' + no + ' soal kosong. Ketuk nomornya di atas untuk mengisi, atau tekan "Kumpulkan jawaban" sekali lagi.</p>'; return; }
        finish();
      }
      document.getElementById('xx').onclick = go; document.getElementById('xb').onclick = function () { if (i) { i--; draw(); } };
      function finish() {
        clearInterval(wkTimer); player.pause(); streak(true);
        var ok = 0, G = {}, ms = missGet(code);
        qs.forEach(function (q) { q.ok = isRight(code, q); if (q.ok) ok++; var g = G[q.g] = G[q.g] || [0, 0]; g[1]++; if (q.ok) g[0]++; if (q.key) { if (q.ok) delete ms[q.key]; else ms[q.key] = 1; } });
        lsSet('sg_miss_' + code, ms);
        var pct = Math.round(ok / qs.length * 100), pass = pct >= PASS, bad = qs.filter(function (q) { return !q.ok; }); o.save(pct);
        pane.innerHTML = '<div class="exr' + (pass ? ' ok' : '') + '"><div class="big">' + pct + '</div><div><h2>' + (pass ? 'Lulus' : 'Belum lulus') + '</h2><p>' + ok + ' benar dari ' + qs.length + ' soal. ' + (pass ? 'Kamu sudah menguasai materinya.' : 'Nilai lulus ' + PASS + '. Baca lagi bagian yang salah, lalu coba sekali lagi.') + '</p></div></div>' +
          '<div class="exg">' + Object.keys(G).map(function (k) { var p = Math.round(G[k][0] / G[k][1] * 100); return '<div><b>' + k + '</b><span>' + G[k][0] + '/' + G[k][1] + '</span><div class="bar"><i style="width:' + p + '%"></i></div></div>'; }).join('') + '</div>' +
          '<div class="rd-n">' + o.after(pass) + '</div>' +
          (bad.length ? '<h3>Yang perlu diulang</h3><div class="exw">' + bad.map(function (q) { return '<div><p class="small">' + q.instr + '</p><p class="s">' + q.stem + '</p><p>Jawabanmu: ' + said(q) + '</p><p class="r">Jawaban benar: ' + q.right + '</p><a href="' + stepHref(code, q.n, 0) + '">Baca lagi pelajaran ' + q.n + '</a></div>'; }).join('') + '</div>' : '<p class="msg">Semua jawabanmu benar.</p>');
        var ag = document.getElementById('xag'); if (ag) ag.onclick = start;
        if (nav) nav.innerHTML = ''; var pb = app.querySelector('.path'); if (pb && o.bar) pb.outerHTML = o.bar();
        window.scrollTo(0, 0);
      }
      draw();
    }
  }
  if (LOCAL) window.SG_T = { make: makeExam, right: isRight, load: loadBook, codes: function () { return [].concat.apply([], CATALOG.map(function (L) { return L.books.map(function (b) { return b.code; }); })); } };
  var AGAIN = '<button class="btn ghost" id="xag" type="button">Ulangi ujian</button>';
  function exSave(code, key) { return function (pct) { var s = exScores(code); if (pct > (s[key] || 0)) { s[key] = pct; lsSet('sg_ex_' + code, s); } }; }
  function lessonExam(code, n) {
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var L = findL(B, n); if (!L) return lockedPage(code, n, B); var total = B.total || B.lessons.length;
      document.title = 'Ujian pelajaran ' + n + ' · ' + B.title;
      var pane = frame(code, B, L, 2);
      document.getElementById('nav').innerHTML = '<div class="rd-n"><a class="btn ghost" href="' + stepHref(code, n, 1) + '">← Latihan soal</a></div>';
      exam(pane, code, { title: 'Ujian pelajaran ' + n, rules: ['10 soal dari pelajaran ini: kosakata, listening, dan tata bahasa.', 'Jawaban baru dibahas setelah semua soal dikumpulkan.', 'Nilai lulus ' + PASS + '. Boleh diulang, soalnya berganti.'], best: exScores(code)[n], make: function () { return makeExam(code, [L], 10); }, save: exSave(code, n), bar: function () { return pathBar(code, n, 2); },
        after: function (pass) {
          if (!pass) return '<a class="btn blue" href="' + stepHref(code, n, 0) + '">Baca lagi pelajaran ini</a>' + AGAIN;
          var end = n % 10 === 0 && !B.sample;
          return (end ? '<a class="btn blue" href="#' + code + '/ujian/' + L.unit + '">Lanjut: ujian unit ' + L.unit + ' →</a>' : n < total ? '<a class="btn blue" href="' + stepHref(code, n + 1, 0) + '">Lanjut: pelajaran ' + (n + 1) + ' →</a>' : '<a class="btn blue" href="#' + code + '">Kembali ke daftar pelajaran</a>') + AGAIN;
        } });
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat ujian.</p>'; });
  }
  function examShell(code, B, h1, sub) {
    app.innerHTML = '<div class="rd"><a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a><header class="rd-h"><h1>' + h1 + '</h1><p class="d">' + sub + '</p></header><div id="pane"></div></div>'; document.title = h1 + ' · ' + B.title;
    return document.getElementById('pane');
  }
  function needCode(code, B, t) {
    app.innerHTML = '<a class="crumb" href="#' + code + '">← ' + esc(B.title) + '</a><div class="fc"><h2>' + t + '</h2><p>Bagian ini terbuka dengan kode akses <b>' + esc(B.title) + '</b>. Pelajaran 1 level Dasar, termasuk latihan dan ujiannya, bisa kamu coba gratis.</p><div class="ans"><a class="btn" href="' + buyUrl(code) + '" target="_blank" rel="noopener">Beli akses 1 bulan</a><a class="btn ghost" href="#kode">Saya punya kode</a></div></div>';
  }
  function unitExam(code, u) {   // u: 1-6 or 'akhir'
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var fin = u === 'akhir', t = fin ? 'Ujian akhir level' : 'Ujian unit ' + u; if (B.sample) return needCode(code, B, t);
      var Ls = fin ? B.lessons : B.lessons.filter(function (L) { return L.unit === +u; }); if (!Ls.length) { location.replace('#' + code); return; }
      var N = fin ? 50 : 25, M = fin ? 45 : 25, key = fin ? 'akhir' : 'u' + u;
      var pane = examShell(code, B, t, fin ? 'Materi dari semua ' + Ls.length + ' pelajaran.' : esc(unitName(code, +u)) + ' · pelajaran ' + Ls[0].n + ' sampai ' + Ls[Ls.length - 1].n);
      exam(pane, code, { title: N + ' soal, ' + M + ' menit', rules: ['Soal diambil dari ' + (fin ? 'semua unit' : 'semua pelajaran di unit ini') + '.', 'Kamu bisa kembali ke soal sebelumnya selama waktu masih ada.', 'Nilai lulus ' + PASS + (fin ? '. Boleh diulang, soalnya berganti.' : '. Boleh diulang, soalnya berganti.')], mins: M, best: exScores(code)[key], make: function () { return makeExam(code, Ls, N); }, save: exSave(code, key),
        after: function (pass) { return (pass ? fin ? '<a class="btn blue" href="#' + code + '/hasil">Lihat hasil ujian</a>' : +u < 6 ? '<a class="btn blue" href="' + stepHref(code, Ls[Ls.length - 1].n + 1, 0) + '">Lanjut: unit ' + (+u + 1) + ' →</a>' : '<a class="btn blue" href="#' + code + '/ujian/akhir">Lanjut: ujian akhir level →</a>' : '<a class="btn blue" href="#' + code + '">Kembali ke daftar pelajaran</a>') + AGAIN; } });
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat ujian.</p>'; });
  }
  function dayKey(o) { var t = new Date(Date.now() - o * 864e5); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); }
  function weekDots(code) {
    var D = lsGet('sg_day_' + code, {}), h = ''; for (var i = 6; i >= 0; i--) { var k = dayKey(i), v = D[k], d = new Date(Date.now() - i * 864e5); h += '<span class="' + (v != null ? 'ok' : '') + (i ? '' : ' now') + '"><i>' + (v != null ? v : '') + '</i>' + ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] + '</span>'; }
    return '<div class="week" aria-label="Nilai ujian harian 7 hari terakhir">' + h + '</div>';
  }
  function dailyPage(code) {
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      if (B.sample) return needCode(code, B, 'Ujian harian');
      var p = prog(code), r = wasRead(code), Ls = B.lessons.filter(function (L) { return p[L.n] || r[L.n] || exScores(code)[L.n]; }), none = !Ls.length; if (none) Ls = B.lessons.slice(0, 1);
      var D = lsGet('sg_day_' + code, {}), td = D[dayKey(0)];
      var pane = examShell(code, B, 'Ujian harian', none ? 'Kamu belum mulai belajar, jadi soal hari ini dari pelajaran 1.' : 'Soal dari ' + Ls.length + ' pelajaran yang sudah kamu pelajari. Kata yang pernah salah muncul lagi.');
      pane.insertAdjacentHTML('beforebegin', '<div class="dayb">' + weekDots(code) + '<p>Hari beruntun: <b>' + streak() + '</b></p></div>');
      exam(pane, code, { title: td == null ? 'Ujian hari ini' : 'Ujian hari ini sudah selesai', rules: ['10 soal, 8 menit.', 'Jawaban dibahas setelah dikumpulkan.', td == null ? 'Satu kali sehari sudah cukup supaya materinya tidak lupa.' : 'Nilai hari ini: ' + td + '. Boleh diulang untuk latihan.'], mins: 8, make: function () { return makeExam(code, Ls, 10, missGet(code)); },
        save: function (pct) { var d = lsGet('sg_day_' + code, {}), k = dayKey(0); d[k] = Math.max(d[k] || 0, pct); lsSet('sg_day_' + code, d); app.querySelector('.dayb').innerHTML = weekDots(code) + '<p>Hari beruntun: <b>' + streak() + '</b></p>'; },
        after: function () { var x = nextStep(code, B.total || B.lessons.length); return '<a class="btn blue" href="' + x.href + '">Lanjut belajar ' + x.label + '</a>' + AGAIN; } });
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat ujian.</p>'; });
  }

  /** level page: how it works, then the extras in Alit's order (interactive class, daily exam, download) */
  function howTo(code, nx, full) {
    var T = ['Penjelasan lengkap dengan audio, langsung di web.', 'Soal dari bacaan tadi. Nilainya langsung keluar.', '10 soal tanpa bantuan, untuk memastikan kamu paham.'], n = full ? nx.n : 1, d = stepDone(code, n);
    return '<h2 class="sec">Setiap pelajaran, tiga langkah</h2><ol class="how">' + STEP.map(function (x, i) { return '<li><a href="' + stepHref(code, n, i) + '"' + ((full ? nx.s : 0) === i ? ' class="on"' : '') + '><i>' + (d[i] ? '✓' : i + 1) + '</i><b>' + x[2] + '</b><small>' + T[i] + '</small></a></li>'; }).join('') + '</ol>';
  }
  function extras(code, B, full, nx) {
    var mb = B.pdf && B.pdf.f ? String(B.pdf.mb).replace('.', ',') + ' MB' : '';
    function row(href, t, d, act, attr) { return (href ? '<a href="' + href + '"' : '<button type="button"') + ' class="way' + (act === 'Perlu kode' ? ' locked' : '') + '"' + (attr || '') + '><span class="t"><b>' + t + '</b><small>' + d + '</small></span><span class="go">' + act + '</span></' + (href ? 'a' : 'button') + '>'; }
    var td = lsGet('sg_day_' + code, {})[dayKey(0)];
    return '<h2 class="sec">Pelengkap belajar</h2><div class="ways three">' +
      row('#' + code + '/' + (full ? nx.n : 1), 'Kelas interaktif', 'Dipandu langkah demi langkah: cerita, kata, pola, bicara.', full || isFree(code, '1') ? 'Buka' : 'Perlu kode') +
      row('#' + code + '/harian', 'Ujian harian', '10 soal ulangan dari yang sudah kamu pelajari.', !full ? 'Perlu kode' : td == null ? 'Mulai' : 'Nilai hari ini ' + td) +
      (full ? mb ? row('', 'Unduh buku (PDF)', 'Untuk dibaca offline, tanpa internet.', '<span data-lbl>' + mb + '</span>', ' data-pdf') : '' : row('', 'Unduh buku (PDF)', 'Untuk dibaca offline, tanpa internet.', 'Perlu kode', ' data-need="' + code + '"')) + '</div>';
  }
  function lessonList(code, B, full, nx, total) {
    var O = B.outline || B.lessons, X = exScores(code), p = prog(code), U = {}, order = [], html = '', dc0 = doneCount(code, total) || lsGet('sg_kend_' + code.slice(0, 2), 0);
    O.forEach(function (L) { if (!U[L.unit]) { U[L.unit] = []; order.push(L.unit); } U[L.unit].push(L); });
    order.forEach(function (u) {
      var dn = U[u].filter(function (L) { return lesDone(code, L.n); }).length, cur = U[u].some(function (L) { return L.n === (full ? nx.n : 1); }), ue = X['u' + u];
      html += '<details class="un"' + (cur ? ' open' : '') + '><summary><span class="u">Unit ' + u + '</span><b>' + esc(unitName(code, u)) + '</b><small>' + dn + ' / ' + U[u].length + '</small></summary><div class="ll">' + (u === 1 && hasKen(code) ? '<div class="lr ken' + (lsGet('sg_kend_' + code.slice(0, 2), 0) ? ' done' : '') + '"><span class="num">' + (lsGet('sg_kend_' + code.slice(0, 2), 0) ? '✓' : '★') + '</span><a class="t" href="#' + code + '/0">Kenalan dengan ' + esc(langOf(code).lang.replace('Bahasa', 'bahasa')) + '</a><span class="st"><a href="#' + code + '/0" class="' + (dc0 ? '' : 'nx') + '">Mulai</a></span></div>' : '') + U[u].map(function (L) {
        var op = isOpen(B, L.n), d = stepDone(code, L.n), sc = [0, p[L.n], X[L.n]];
        return '<div class="lr' + (lesDone(code, L.n) ? ' done' : '') + (op ? '' : ' locked') + '"><span class="num">' + (lesDone(code, L.n) ? '✓' : L.n) + '</span><a class="t" href="' + stepHref(code, L.n, 0) + '">' + esc(L.title) + '</a>' + (op ? '<span class="st">' + STEP.map(function (x, i) { return '<a href="' + stepHref(code, L.n, i) + '" class="' + (d[i] ? 'ok' : full && L.n === nx.n && i === nx.s ? 'nx' : '') + '" aria-label="' + x[2] + ' ' + L.n + (d[i] ? ', selesai' : '') + '">' + x[1] + (sc[i] ? ' ' + sc[i] : d[i] ? ' ✓' : '') + '</a>'; }).join('') + '</span>' : '<span class="st"><a href="' + stepHref(code, L.n, 0) + '">Perlu kode</a></span>') + '</div>';
      }).join('') + '<div class="lr ue' + (ue >= PASS ? ' done' : '') + '"><span class="num">' + (ue >= PASS ? '✓' : 'U') + '</span><a class="t" href="#' + code + '/ujian/' + u + '">Ujian unit ' + u + '<small>25 soal, 25 menit</small></a><span class="st"><a href="#' + code + '/ujian/' + u + '" class="' + (ue >= PASS ? 'ok' : '') + '">' + (full ? ue ? 'Nilai ' + ue : 'Mulai ujian' : 'Perlu kode') + '</a></span></div></div></details>';
    });
    var fa = X.akhir || 0, dc = doneCount(code, total);
    return '<h2 class="sec">Daftar pelajaran</h2>' + html + '<div class="fin"><div><b>Ujian akhir level</b><small>50 soal dari semua unit, 45 menit.' + (fa ? ' Nilai terbaik kamu: ' + fa + '.' : '') + '</small></div><div class="ans"><a class="btn" href="#' + code + '/ujian/akhir">' + (fa ? 'Ulangi ujian' : 'Ujian akhir') + '</a><a class="btn outl" href="#' + code + '/hasil">Hasil ujian</a></div></div>';
  }
  function bookPage(code) {
    var info = bookInfo(code);
    if (!info || !info.ready) return home();
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      document.title = B.title + ' · salahgrammar';
      var total = B.total || B.lessons.length, full = !B.sample;
      var dc = doneCount(code, total), nx = nextStep(code, total), free = !full && isFree(code, '1');
      var LG = langOf(code), sub = ((window.SG_UNITS || {})[code] || {}).sub || '';
      app.innerHTML = '<a class="crumb" href="' + page(LG) + '">← ' + esc(LG.lang) + '</a><section class="bh lang-' + LG.k + '"><span class="flag">' + esc(LG.flag) + '</span><div class="grow"><h1>' + esc(B.title) + '</h1><p>' + esc(sub) + '</p><p class="lv">' + esc(info.level) + ' · ' + total + ' pelajaran · 6 unit</p>' +
        (full ? '<div class="bar" aria-label="Kemajuan"><i style="width:' + Math.round(dc / total * 100) + '%"></i></div><p class="lv">' + dc + ' dari ' + total + ' pelajaran selesai</p>' : '') +
        '<div class="ans">' + (full ? '<a class="btn" href="' + (dc >= total ? '#' + code + '/ujian/akhir' : nx.href) + '">' + (dc >= total ? 'Ujian akhir level' : (dc || nx.s ? 'Lanjut ' : 'Mulai ') + nx.label) + '</a>'
          : (free ? '<a class="btn" href="#' + code + '/0">Coba gratis</a>' : '') + '<a class="btn' + (free ? ' outl' : '') + '" href="' + buyUrl(code) + '" target="_blank" rel="noopener">Beli akses 1 bulan</a><a class="btn outl" href="#kode">Saya punya kode</a>') + '</div></div></section>' +
        '<nav class="lvls" aria-label="Level lain">' + LG.books.map(function (b) { return '<a href="#' + b.code + '"' + (b.code === code ? ' class="on" aria-current="page"' : '') + '><b>' + esc(b.title.split(' ').pop()) + '</b><small>' + esc(b.level) + '</small></a>'; }).join('') + '</nav>' +
        howTo(code, nx, full) + (full ? '' : '<p class="msg">' + (free ? 'Kenalan dan pelajaran 1 gratis: baca, latihan, dan ujiannya. ' : '') + 'Satu kode membuka semua ' + total + ' pelajaran level ini selama 30 hari, plus buku PDF untuk diunduh. Kode paket membuka Dasar, Menengah, dan Lanjut sekaligus.</p>')  + extras(code, B, full, nx) + lessonList(code, B, full, nx, total);
      wirePdf(B);
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat pelajaran. Coba muat ulang halaman.</p>'; });
  }

  // ---------- lesson as one guided path (22 Dec 2026): one step per screen, one "Lanjut" button; the old tabs are extras at the end ----------
  var OLDTAB = { buku: 0, kosakata: 'kata', percakapan: 'cerita', latihan: 'latihan' };
  function flowTo(code, n) { return lsGet('sg_step_' + code, {})[n] || 0; }
  function flowSave(code, n, i) { var s = lsGet('sg_step_' + code, {}); s[n] = i; lsSet('sg_step_' + code, s); }
  /** o: {code, n, crumb, h1, sub, toggles, steps:[{t,r(pane)}], start, end:{label, href}} */
  function flow(o) {
    var N = o.steps.length;
    (o.into || app).innerHTML = '<div class="fl"><div class="fl-top">' + (o.into ? '' : '<div class="fl-r"><a class="crumb" href="' + o.crumb[0] + '">← ' + esc(o.crumb[1]) + '</a>' + (o.toggles || '') + '</div>') + '<div class="fl-p" role="group" aria-label="Langkah pelajaran">' + o.steps.map(function (s, i) { return '<button type="button" data-i="' + i + '" aria-label="Langkah ' + (i + 1) + ': ' + esc(s.t) + '"><i></i></button>'; }).join('') + '</div><p class="fl-n" id="fln"></p></div>' +
      (o.h1 ? '<div class="lhead"><h1>' + o.h1 + '</h1>' + (o.sub ? '<p class="small" style="margin:0">' + o.sub + '</p>' : '') + '</div>' : '') + '<div class="fl-pane"></div><div class="fl-nav"><button class="btn ghost" id="fb" type="button">Kembali</button><span id="fx"></span></div></div>';
    var pane = app.querySelector('.fl-pane'), btns = [].slice.call(app.querySelectorAll('.fl-p button')), head = app.querySelector('.lhead');
    function go(i, first) {
      player.pause(); queue = []; if (rec) rec.stop(); clearInterval(wkTimer);
      var s = o.steps[i]; btns.forEach(function (b, k) { b.className = k < i ? 'ok' : k === i ? 'on' : ''; if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      document.getElementById('fln').innerHTML = 'Langkah ' + (i + 1) + ' dari ' + N + ': <b>' + esc(s.t) + '</b>';
      if (head) head.classList.toggle('hide', i > 0);
      pane.innerHTML = ''; pane.removeAttribute('data-one'); s.r(pane, i);
      var b = document.getElementById('fb'), x = document.getElementById('fx'); b.style.visibility = i ? '' : 'hidden'; b.onclick = function () { go(i - 1); };
      if (i < N - 1) { x.innerHTML = '<button class="btn" type="button">Lanjut<span class="lb">: ' + esc(o.steps[i + 1].t) + '</span>\u00a0→</button>'; x.firstChild.onclick = function () { go(i + 1); }; }
      else x.innerHTML = o.end ? '<a class="btn" href="' + o.end.href + '">' + esc(o.end.label) + ' →</a>' : '';
      if (o.n) flowSave(o.code, o.n, i === N - 1 ? 0 : i); if (i === N - 1 && o.last) o.last();
      if (!first) window.scrollTo(0, 0);
    }
    btns.forEach(function (b) { b.onclick = function () { go(+b.dataset.i); }; });
    go(Math.min(o.start || 0, N - 1), true);
  }
  /** shows the questions in root one at a time; the next one opens after the answer */
  function oneByOne(root, doneMsg, onEnd) {
    var q = [].slice.call(root.querySelectorAll('.q')), i = 0; if (!q.length) return;
    root.classList.add('one');
    var bar = el('<div class="one-b"><span></span><button class="btn blue sm" type="button">Soal berikutnya</button></div>'); (root.querySelector('.score') ? root.insertBefore(bar, root.querySelector('.score')) : root.appendChild(bar));
    var nx = bar.querySelector('button'), sp = bar.querySelector('span');
    function draw() {
      q.forEach(function (x, k) { x.classList.toggle('cur', k === i); var b = x.closest('.ex'); if (b && b !== root && k === i) { [].forEach.call(root.querySelectorAll('.ex.cur'), function (y) { y.classList.remove('cur'); }); b.classList.add('cur'); } });
      sp.textContent = 'Soal ' + (i + 1) + ' dari ' + q.length; nx.classList.add('hide');
      if (q[i].dataset.done) answered();
    }
    function answered() {
      if (i < q.length - 1) { nx.classList.remove('hide'); return; }
      sp.innerHTML = doneMsg || ''; nx.classList.add('hide'); root.classList.add('end'); if (onEnd) onEnd();
    }
    q.forEach(function (x, k) { new MutationObserver(function () { if (k === i && x.dataset.done) answered(); }).observe(x, { attributes: true, attributeFilter: ['data-done'] }); });
    nx.onclick = function () { i++; draw(); };
    draw();
  }
  function quiz1(box, items, msg, onEnd) { quiz(box, items); oneByOne(box, msg, onEnd); }

  function openerPage(code) {
    var k = code.slice(0, 2), LG = langOf(code); if (!LG || !window.SG_KENALAN || !SG_KENALAN.has(k)) return go1();
    function go1() { location.replace('#' + code + '/1'); }
    lsSet('sg_ken_' + k, 1); app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      document.title = 'Kenalan dengan ' + LG.lang + ' · salahgrammar';
      var L = findL(B, 1), pane = frame(code, B, L, -1);
      flow({ code: code, into: pane, last: function () { lsSet('sg_kend_' + k, 1); },
        steps: SG_KENALAN.steps(k, { esc: esc, icon: ICON, shuffle: shuffle, btn: playBtn, play: function (b, a) { queue = []; play(b, a); }, quiz: quiz1 }), end: { label: 'Baca pelajaran 1', href: stepHref(code, 1, 0) } });
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat pelajaran. Coba muat ulang halaman.</p>'; });
  }

  function togglesHtml(code) { return '<div class="toggles">' + (isFr(code) ? '' : '<label><input type="checkbox" id="tf"' + (pref.furi ? ' checked' : '') + '> Furigana</label>') + '<label><input type="checkbox" id="tr"' + (pref.rom ? ' checked' : '') + '> Cara baca</label></div>'; }
  function wireToggles() {
    var f = document.getElementById('tf'), r = document.getElementById('tr');
    if (f) f.onchange = function () { pref.furi = this.checked; lsSet('sg_pref', pref); applyPref(); };
    if (r) r.onchange = function () { pref.rom = this.checked; lsSet('sg_pref', pref); applyPref(); };
  }

  // ---------- "Baca buku online": the whole book on the site, one lesson per page, same content as the PDF ----------
  function readAt(code) { return lsGet('sg_read_' + code, 0); }
  function readPage(code, n) {
    var info = bookInfo(code); if (!info || !info.ready) return home();
    if (!n) { location.replace('#' + code + '/buku/' + (readAt(code) || 1)); return; }
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var total = B.total || B.lessons.length, L = findL(B, n);
      if (!L) return lockedPage(code, n, B);
      lsSet('sg_read_' + code, n); document.title = 'Buku ' + B.title + ', pelajaran ' + n + ' · salahgrammar';
      var to = function (k) { return '#' + code + '/buku/' + k; };
      var pane = frame(code, B, L, 0, '<div class="rd-z" role="group" aria-label="Ukuran huruf"><button type="button" data-z="-1" aria-label="Perkecil huruf">A−</button><button type="button" data-z="1" aria-label="Perbesar huruf">A+</button></div>'); bookTab(pane, code, L);
      document.getElementById('nav').innerHTML = '<div class="nxt"><div><b>Sudah paham bacaannya?</b><small>Kerjakan soalnya sekarang, selagi masih ingat.</small></div><a class="btn" href="' + stepHref(code, n, 1) + '">Lanjut: latihan soal →</a></div><div class="rd-n">' + (n > 1 ? '<a class="btn ghost sm" href="' + to(n - 1) + '">← Baca pelajaran ' + (n - 1) + '</a>' : '<span></span>') + (n < total ? '<a class="btn ghost sm" href="' + to(n + 1) + '">Baca pelajaran ' + (n + 1) + ' →</a>' : '<span></span>') + '</div>';
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { markRead(code, n); io.disconnect(); } }); io.observe(app.querySelector('.nxt')); } else markRead(code, n);
      var Z = [.9, 1, 1.12, 1.25, 1.4]; function z() { pane.style.zoom = Z[pref.z == null ? 1 : pref.z]; } z();
      [].forEach.call(app.querySelectorAll('[data-z]'), function (b) { b.onclick = function () { pref.z = Math.max(0, Math.min(Z.length - 1, (pref.z == null ? 1 : pref.z) + (+b.dataset.z))); lsSet('sg_pref', pref); z(); }; });
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat buku. Coba muat ulang halaman.</p>'; });
  }

  function lessonPage(code, n, tab) {
    if (n === 0) return openerPage(code);
    if (n === 1 && code[2] === '1' && !tab && window.SG_KENALAN && SG_KENALAN.has(code.slice(0, 2)) && !lsGet('sg_ken_' + code.slice(0, 2), 0) && !prog(code)[1]) { location.replace('#' + code + '/0'); return; }
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      var L = null; B.lessons.forEach(function (x) { if (x.n === n) L = x; });
      if (!L) return lockedPage(code, n, B);
      document.title = 'Pelajaran ' + n + ': ' + L.title + ' · ' + B.title;
      var EX = { buku: ['Pelajaran ini dalam satu halaman', bookTab], kartu: ['Kartu kata', flash], listening: ['Listening dan dikte', listenTab], speaking: ['Speaking dan main peran', speakTab], workout: ['Kuis kilat 90 detik', function (p, c, l) { workout(p, c, [l], 'pelajaran ' + l.n, wkKey(c, l.n)); }] };
      if (!isFr(code)) EX.menulis = ['Menulis huruf', writeTab];
      var tg = togglesHtml(code), wireTg = wireToggles;
      if (EX[tab]) {
        app.innerHTML = '<div class="fl-r"><a class="crumb" href="#' + code + '/' + n + '">← Pelajaran ' + n + '</a>' + tg + '</div><div class="lhead"><h1>' + EX[tab][0] + '</h1><p class="small" style="margin:0">Pelajaran ' + n + ': ' + esc(L.title) + '</p></div><div id="pane"></div>';
        wireTg(); EX[tab][1](document.getElementById('pane'), code, L, B); return;
      }
      var steps = lessonSteps(code, L, B, EX), at = steps.map(function (s) { return s.k; }).indexOf(OLDTAB[tab]);
      flow({ code: code, n: n, crumb: ['#' + code, B.title], toggles: tg, h1: n + '. ' + esc(L.title), sub: unitName(code, L.unit) ? 'Unit ' + L.unit + ': ' + esc(unitName(code, L.unit)) : '', steps: steps, start: at >= 0 ? at : flowTo(code, n), end: { label: 'Ujian pelajaran', href: stepHref(code, n, 2) } });
      wireTg();
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat pelajaran.</p>'; });
  }
  function lockedPage(code, n) { history.replaceState(null, '', '#' + code); route(); buyPop(code, String(n)); }   // no (or an expired) code
  /** book blocks of the given kinds */
  function blocks(L, f) { return (L.book || []).filter(f).map(function (b) { return b[1] || ''; }).join(''); }
  /** long grammar text -> short cards: a new card starts at every paragraph that begins with a bold heading */
  function cards(html) {
    var t = document.createElement('div'); t.innerHTML = html; var out = [], cur = null;
    [].slice.call(t.childNodes).forEach(function (e) {
      if (e.nodeType === 3 && !e.textContent.trim()) return;
      if (/^H\d$/.test(e.nodeName) && !out.length && !cur && /tata bahasa/i.test(e.textContent)) return;
      var head = e.nodeName === 'P' && e.firstChild && (e.firstChild.nodeName === 'STRONG' || (e.firstChild.nodeType === 3 && !e.firstChild.textContent.trim() && e.firstChild.nextSibling && e.firstChild.nextSibling.nodeName === 'STRONG'));
      if (!cur || head || /^H\d$/.test(e.nodeName)) { cur = document.createElement('div'); out.push(cur); }
      cur.appendChild(e);
    });
    return out.map(function (c) { return '<div class="fc read">' + c.innerHTML + '</div>'; }).join('');
  }
  function lessonSteps(code, L, B, EX) {
    var dl = (L.dialogue || []), ids = dl.map(function (d) { return d.a; }).filter(Boolean), scene = dl.filter(function (d) { return d.scene; })[0], mean = function (x) { return esc(x.id); };
    var goal = blocks(L, function (b) { return b[0] === 'goal'; }).replace(/<b>\s*Tujuan:?\s*<\/b>:?\s*/i, '');
    var steps = [];
    steps.push({ k: 'cerita', t: 'Ceritanya', r: function (p) {
      p.innerHTML = '<div class="fc go"><h2>Yang akan kamu bisa</h2>' + goal + '</div><div class="fc"><h2>Dengar dulu percakapannya</h2>' + (scene ? '<p>' + scene.scene + '</p>' : '') + '<p class="small">Belum paham semuanya itu wajar. Ikuti artinya di bawah setiap kalimat, lalu dengarkan sekali lagi.</p><button class="btn" id="pa">' + ICON + ' Putar percakapan</button><div class="dlg chat mt">' + dlgHtml(code, dl.filter(function (d) { return d !== scene; })) + '</div></div>';
      document.getElementById('pa').onclick = function () { playAll(code, ids, p); };
    } });
    if ((L.kana || []).length) steps.push({ k: 'bunyi', t: isFr(code) ? 'Bunyinya' : 'Hurufnya', r: function (p) {
      p.innerHTML = '<div class="fc"><h2>' + (isFr(code) ? 'Bunyi di pelajaran ini' : 'Huruf di pelajaran ini') + '</h2><p>Putar satu per satu, lalu tirukan dengan suara keras.</p><div class="kgrid">' + L.kana.map(function (k) { return '<div class="vrow">' + playBtn(code, k.a) + '<div><div class="w jp">' + esc(k.k) + '</div><div class="rom">' + esc(k.r) + '</div></div></div>'; }).join('') + '</div>' + (isFr(code) ? '' : '<p class="mt"><a class="btn ghost sm" href="#' + code + '/' + L.n + '/menulis">Latihan menulis huruf ini</a></p>') + '</div>' + blocks(L, function (b) { return b[0] === 'tip' && /class="box pron/.test(b[1]); }).replace(/^/, '<div class="read bare">') + '</div>' +
        (L.kana.length > 2 ? '<div class="fc"><h3>Cek telinga</h3><div id="q"></div></div>' : '');
      if (L.kana.length > 2) quiz1(p.querySelector('#q'), shuffle(L.kana).slice(0, 3).map(function (k) { var c = choices(L.kana, k, function (y) { return '<span class="jp">' + esc(y.k) + '</span>' + (isFr(code) && y.r.indexOf(' · ') > 0 ? ' <small>' + esc(y.r.split(' · ').pop()) + '</small>' : ''); }, 3); return { stem: playBtn(code, k.a, 'Putar soal') + '<span>Yang mana?</span>', opts: c.opts, ans: c.ans, show: esc(k.r) }; }), 'Bagus, telingamu mulai terbiasa.');
    } });
    steps.push({ k: 'kata', t: 'Kata barunya', r: function (p) {
      var V = L.vocab, sz = V.length > 12 ? 5 : 4, G = [], i = 0; for (var a = 0; a < V.length; a += sz) G.push(V.slice(a, a + sz)); if (G.length > 1 && G[G.length - 1].length < 3) { var z = G.pop(); G[G.length - 1] = G[G.length - 1].concat(z); }
      (function draw() {
        var g = G[i]; p.innerHTML = '<div class="fc"><h2>' + V.length + ' kata, dibagi ' + G.length + ' kelompok kecil</h2><p class="small">Kelompok ' + (i + 1) + ' dari ' + G.length + '. Putar, tirukan, lalu cek.</p><div class="vlist">' + g.map(function (v) { return vrow(code, v); }).join('') + '</div><p class="mt"><button class="btn ghost sm" id="pg">Putar semua</button></p></div><div class="fc"><h3>Masih ingat?</h3><div id="q"></div></div>';
        p.querySelector('#pg').onclick = function () { playAll(code, g.map(function (v) { return v.a; }), p); };
        quiz1(p.querySelector('#q'), shuffle(g).slice(0, 3).map(function (v, j) { var w = j === 1, c = choices(g, v, w ? function (y) { return '<span class="jp">' + y.jp + '</span>'; } : mean, 3); return { stem: w ? '<span>Mana yang berarti "' + esc(v.id) + '"?</span>' : playBtn(code, v.a, 'Putar soal') + '<span>Apa artinya?</span>', opts: c.opts, ans: c.ans, show: '<span class="jp">' + v.jp + '</span> = ' + esc(v.id) }; }),
          i < G.length - 1 ? '<button class="btn blue sm" id="ng" type="button">Kelompok berikutnya</button>' : 'Semua ' + V.length + ' kata sudah kamu kenal. Lanjut ke langkah berikutnya.', function () { var b = p.querySelector('#ng'); if (b) b.onclick = function () { i++; draw(); window.scrollTo(0, 0); }; });
      })();
    } });
    steps.push({ k: 'pola', t: 'Polanya', r: function (p) {
      p.innerHTML = cards(blocks(L, function (b) { return b[0] === 'grammar'; })) + blocks(L, function (b) { return b[0] === 'compare'; }).replace(/^/, '<div class="fc read">') + '</div>' +
        '<div class="fc"><h2>Pola itu dalam kalimat</h2><div class="dlg">' + L.examples.map(function (x) { return exRow(code, x); }).join('') + '</div></div><div class="read bare">' + blocks(L, function (b) { return b[0] === 'salah'; }) + '</div><div class="fc"><h3>Cek paham</h3><div id="q"></div></div>';
      quiz1(p.querySelector('#q'), shuffle(L.examples).slice(0, 3).map(function (x) { var c = choices(L.examples, x, function (y) { return '<span class="jp">' + y.jp + '</span>'; }, 3); return { stem: '<span>"' + esc(x.id) + '"</span>', opts: c.opts, ans: c.ans, show: '<span class="jp">' + x.jp + '</span>' }; }), 'Polanya sudah masuk. Sekarang giliran mulutmu.');
    } });
    steps.push({ k: 'bicara', t: 'Giliranmu bicara', r: function (p) { speakTab(p, code, L, 4); } });
    steps.push({ k: 'latihan', t: 'Latihan', r: function (p) { p.dataset.one = 1; exTab(p, code, L); } });
    steps.push({ k: 'selesai', t: 'Selesai', r: function (p) {
      var sc = prog(code)[L.n] || 0, full = !B.sample, O = B.outline || [], nx = O.filter(function (x) { return x.n > L.n && !B.lessons.some(function (l) { return l.n === x.n; }); }).slice(0, 4), lastFree = B.sample && L.n === B.lessons[B.lessons.length - 1].n, keepW = L.vocab.slice(0, 5);
      p.innerHTML = '<div class="fc go"><h2>' + (sc >= PASS ? 'Pelajaran ' + L.n + ' selesai!' : 'Sedikit lagi') + '</h2>' + (sc >= PASS ? '<p>Nilai terbaikmu <b>' + sc + '%</b>. Kamu membawa pulang ' + L.vocab.length + ' kata, satu percakapan utuh, dan pola barunya.</p>' : '<p>' + (sc ? 'Nilai terbaikmu ' + sc + '%.' : 'Latihannya belum dikerjakan sampai habis.') + ' Pelajaran dihitung selesai kalau nilainya minimal ' + PASS + '%.</p><button class="btn blue sm" id="rt" type="button">Kerjakan latihan</button>') + '</div>' +
        '<div class="fc"><h2>Simpan lima kata ini</h2><p class="small">Ucapkan sekali lagi hari ini sebelum tidur, dan sekali lagi besok pagi.</p><div class="vlist two">' + keepW.map(function (v) { return vrow(code, v); }).join('') + '</div></div>' +
        '<div class="read bare">' + blocks(L, function (b) { return b[0] === 'tip' && (!(L.kana || []).length || !/class="box pron/.test(b[1])); }) + '</div>' +
        (B.sample ? '<div class="cta"><h3>' + (lastFree ? 'Pelajaran gratis sudah selesai. Lanjutkan?' : 'Berikutnya di level ini') + '</h3><ul class="nxl">' + (lastFree ? nx : O.filter(function (x) { return x.n > L.n; }).slice(0, 4)).map(function (x) { return '<li><b>' + x.n + '</b> ' + esc(x.title) + '</li>'; }).join('') + '</ul><p>Satu kode membuka ' + (B.total || 60) + ' pelajaran selama 30 hari. Dengan dua pelajaran sehari, satu level selesai dalam sebulan. PDF materinya jadi milikmu.</p><div class="ans"><a class="btn" href="' + buyUrl(code) + '" target="_blank" rel="noopener">Beli akses 1 bulan, Rp 110.000</a></div></div>' : '') +
        '<div class="fc"><h3>Masih mau latihan?</h3><p class="small">Tidak wajib. Pilih satu kalau masih punya waktu.</p><div class="exs">' + Object.keys(EX).map(function (k) { return '<a class="btn ghost sm" href="#' + code + '/' + L.n + '/' + k + '">' + EX[k][0] + '</a>'; }).join('') + '</div></div>';
      var rt = p.querySelector('#rt'); if (rt) rt.onclick = function () { app.querySelectorAll('.fl-p button')[steps.length - 2].click(); };
    } });
    return steps;
  }

  function vrow(code, v) {
    return '<div class="vrow">' + playBtn(code, v.a) + '<div><div class="w jp">' + v.jp + '</div><div class="rom">' + esc(v.r || '') + (v.cb ? ' · <span class="cb">' + esc(v.cb) + '</span>' : '') + '</div><div class="id">' + esc(v.id || '') + '</div></div></div>';
  }
  function vocabTab(pane, code, L) {
    var kana = (L.kana || []).length ? '<h3>' + (isFr(code) ? 'Tulisan dan bunyi' : 'Huruf') + '</h3><div class="vlist" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr));margin-bottom:18px">' +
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
        pane.innerHTML = '<div class="card flash"><h3>Selesai!</h3><p>Kamu tahu ' + known + ' dari ' + cards.length + ' kata.</p><div class="acts"><button class="btn" id="again">Ulangi</button></div></div>';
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
  function dlgHtml(code, lines) {
    return lines.map(function (d) {
      if (d.scene) return '<p class="scene">' + d.scene + '</p>';
      return '<div class="line' + (/^(Rina|Dimas|Sari|Bayu|Ayu|Raka)$/.test(d.who) ? ' me' : '') + '"><div class="who">' + esc(d.who) + '</div>' + exRow(code, d) + '</div>';
    }).join('');
  }
  function dialogTab(pane, code, L) {
    var lines = L.dialogue || [];
    pane.innerHTML = '<div style="margin-bottom:12px"><button class="btn sm" id="pa">Putar seluruh percakapan</button></div><div class="dlg">' + dlgHtml(code, lines) + '</div>';
    document.getElementById('pa').onclick = function () { playAll(code, lines.map(function (d) { return d.a; }), pane); };
  }
  // ---------- book reader ----------
  function exRow(code, x, i) {
    return '<div class="bub">' + playBtn(code, x.a) + '<div style="min-width:0"><div class="jp">' + (i == null ? '' : (i + 1) + '. ') + x.jp + '</div><div class="rom">' + esc(x.r) + '</div><div class="id">' + esc(x.id) + '</div></div></div>';
  }
  function bookTab(pane, code, L) {
    var list = L.book || [['kana'], ['vocab'], ['examples'], ['dialogue']];
    pane.innerHTML = '<article class="read">' + list.map(function (b) {
      if (b[1]) return b[1];
      if (b[0] === 'kana' || b[0] === 'sound') return (L.kana || []).length ? '<h3>' + (isFr(code) ? 'Tulisan dan bunyi' : 'Huruf baru') + '</h3><div class="kgrid">' + L.kana.map(function (k) { return '<div class="vrow">' + playBtn(code, k.a) + '<div><div class="w jp">' + esc(k.k) + '</div><div class="rom">' + esc(k.r) + '</div></div></div>'; }).join('') + '</div>' : '';
      if (b[0] === 'vocab') return '<h3>Kosakata</h3><table class="vt"><tbody>' + L.vocab.map(function (v) { return '<tr><td>' + playBtn(code, v.a) + '</td><td class="jp">' + v.jp + '<span class="rom">' + esc(v.cb || v.r || '') + '</span></td><td>' + esc(v.id) + '</td></tr>'; }).join('') + '</tbody></table>';
      if (b[0] === 'examples') return '<h3>Contoh kalimat</h3><div class="dlg">' + L.examples.map(function (x, i) { return exRow(code, x, i); }).join('') + '</div>';
      if (b[0] === 'dialogue') return '<h3>Percakapan</h3><button class="btn sm" id="pd">Putar percakapan</button><div class="dlg mt">' + dlgHtml(code, L.dialogue || []) + '</div>';
      return '';
    }).join('') + '</article>';
    var pd = document.getElementById('pd'); if (pd) pd.onclick = function () { playAll(code, (L.dialogue || []).map(function (d) { return d.a; }), pane); };
  }

  // ---------- quiz helper ----------
  function uniq(a, f) { var s = {}; return a.filter(function (x) { var k = f(x); if (!k || s[k]) return false; s[k] = 1; return true; }); }
  /** items: [{stem, opts:[html], ans, show}] -> renders questions and reports the score */
  function quiz(box, items, done) {
    var right = 0, n = 0;
    box.innerHTML = items.map(function (x, i) { return '<div class="q"><div class="stem row">' + (i + 1) + '. ' + x.stem + '</div><div class="opts">' + x.opts.map(function (o, k) { return '<button class="opt ui" data-k="' + k + '">' + o + '</button>'; }).join('') + '</div><div class="fb"></div></div>'; }).join('');
    [].forEach.call(box.querySelectorAll('.q'), function (q, i) {
      [].forEach.call(q.querySelectorAll('.opt'), function (b) {
        b.onclick = function () {
          if (q.dataset.done) return; q.dataset.done = 1; n++;
          var ok = +b.dataset.k === items[i].ans; if (ok) right++;
          b.classList.add(ok ? 'ok' : 'no'); if (!ok) q.querySelector('.opt[data-k="' + items[i].ans + '"]').classList.add('ok');
          var fb = q.querySelector('.fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = (ok ? 'Benar! ' : 'Belum tepat. ') + (items[i].show || '');
          if (done) done(right, n);
        };
      });
    });
  }
  function choices(pool, x, f, k) {   // right answer + k-1 different wrong ones, shuffled
    var wrong = shuffle(uniq(pool, f).filter(function (y) { return f(y) !== f(x); })).slice(0, k - 1);
    var o = shuffle(wrong.concat([x])); return { opts: o.map(f), ans: o.indexOf(x) };
  }

  // ---------- listening ----------
  function listenTab(pane, code, L) {
    var ex = (L.examples || []).filter(function (x) { return x.a; }), dl = (L.dialogue || []).filter(function (x) { return x.a; }), id = function (x) { return esc(x.id); };
    pane.innerHTML = '<div class="ex"><h3>A. Dengarkan, lalu pilih artinya</h3><div id="la"></div></div>' +
      '<div class="ex"><h3>B. Dengarkan percakapan tanpa melihat teks</h3><p class="small">Putar sampai selesai (boleh diulang), lalu jawab tanpa melihat teksnya.</p><button class="btn sm" id="lp">Putar percakapan</button> <button class="btn ghost sm" id="lt">Tampilkan teks</button><div class="dlg mt hide" id="lx">' + dlgHtml(code, L.dialogue || []) + '</div><div id="lb"></div></div>' +
      '<div class="ex"><h3>C. Dikte</h3><div id="lc"></div></div>';
    var pool = L.vocab.concat(ex);
    quiz(document.getElementById('la'), shuffle(L.vocab.filter(function (v) { return v.a; })).slice(0, 5).concat(shuffle(ex).slice(0, 3)).map(function (x) {
      var c = choices(ex.indexOf(x) >= 0 ? ex : pool.slice(0, L.vocab.length), x, id, 3); return { stem: playBtn(code, x.a, 'Putar soal'), opts: c.opts, ans: c.ans, show: '<span class="jp">' + x.jp + '</span>' };
    }));
    quiz(document.getElementById('lb'), shuffle(dl).slice(0, 4).map(function (x) {
      var c = choices(dl, x, id, 3); return { stem: '<span>Apa yang dikatakan ' + esc(x.who) + '? ' + '</span>' + playBtn(code, x.a, 'Putar kalimat'), opts: c.opts, ans: c.ans, show: '<span class="jp">' + x.jp + '</span>' };
    }));
    document.getElementById('lp').onclick = function () { playAll(code, dl.map(function (d) { return d.a; }), document.getElementById('lx')); };
    document.getElementById('lt').onclick = function () { document.getElementById('lx').classList.toggle('hide'); };
    dictTab(document.getElementById('lc'), code, L);
  }

  // ---------- speaking ----------
  var rec = null, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function lcs(a, b) { var p = []; for (var i = 0; i <= a.length; i++) { var c = [0]; for (var j = 1; j <= b.length; j++) c[j] = i && a[i - 1] === b[j - 1] ? p[j - 1] + 1 : Math.max(i ? p[j] : 0, c[j - 1]); p = c; } return p[b.length] || 0; }
  function sayScore(code, said, x) {
    if (isAr(x.plain)) { var ah = arKey(said, 1), ag = arKey(x.plain, 1); return Math.round(lcs(ah, ag) / Math.max(ag.length, 1) * 100); }
    if (isKo(x.plain)) { var kh = koKey(said), kg = koKey(x.plain); return Math.round(lcs(kh, kg) / Math.max(kg.length, 1) * 100); }
    if (isHan(x.plain)) { var h = hanKey(said), g = hanKey(x.plain); return Math.round(lcs(h, g) / Math.max(g.length, 1) * 100); }
    if (isFr(code)) { var a = frKey(said, 1).split(' '), b = frKey(x.plain, 1).split(' '); return Math.round(lcs(a, b) / Math.max(b.length, 1) * 100); }
    var s = Kana.plain(said), t = [Kana.plain(x.plain), Kana.plain(x.kana || x.plain)];
    return Math.max.apply(null, t.map(function (y) { return Math.round(lcs(s, y) / Math.max(y.length, 1) * 100); }));
  }
  function speakTab(pane, code, L, few) {
    few = few > 0 ? few : 0; var items = few ? (L.examples || []).slice(0, few) : (L.examples || []).concat((L.dialogue || []).filter(function (d) { return d.a; })), dl = (L.dialogue || []).filter(function (d) { return d.a; });
    var who = uniq(dl, function (d) { return d.who; }).map(function (d) { return d.who; });
    pane.innerHTML = '<div class="ex"><h3>A. Dengar, tirukan, bandingkan</h3><p class="small">Putar contoh, tekan Rekam, ucapkan, lalu dengarkan suaramu sendiri. Rekaman tidak dikirim ke mana pun.' + (SR ? ' Tombol "Nilai ucapan" memakai pengenal suara browsermu, jadi suaranya diproses oleh pembuat browser.' : '') + '</p><div class="dlg">' +
      items.slice(0, 10).map(function (x, i) { return '<div class="sp" data-i="' + i + '">' + exRow(code, x) + '<div class="spb"><button class="btn sm rc">● Rekam</button><button class="btn ghost sm pl hide">Putar suara saya</button>' + (SR ? '<button class="btn ghost sm nl">Nilai ucapan</button>' : '') + '<span class="fb"></span></div></div>'; }).join('') + '</div></div>' +
      (who.length > 1 ? '<div class="ex"><h3>B. Main peran</h3><p class="small">Pilih peranmu. Lawan bicara akan bersuara; giliran kamu, ucapkan kalimatnya dari arti bahasa Indonesia.</p><div class="ans">' + who.map(function (w) { return '<button class="btn sm role">' + esc(w) + '</button>'; }).join('') + '</div><div class="dlg mt" id="rp"></div></div>' : '');
    [].forEach.call(pane.querySelectorAll('.sp'), function (box) {
      var x = items[+box.dataset.i], rc = box.querySelector('.rc'), pl = box.querySelector('.pl'), nl = box.querySelector('.nl'), fb = box.querySelector('.fb'), url = null;
      rc.onclick = function () {
        if (rec) { rec.stop(); return; }
        player.pause();
        if (!navigator.mediaDevices || !window.MediaRecorder) { fb.textContent = 'Browser ini tidak bisa merekam.'; return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
          var parts = [], r = rec = new MediaRecorder(st); rc.textContent = '■ Berhenti'; rc.classList.add('blue');
          r.ondataavailable = function (e) { parts.push(e.data); };
          r.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); rec = null; rc.textContent = '● Rekam lagi'; rc.classList.remove('blue'); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts, { type: r.mimeType })); pl.classList.remove('hide'); fb.textContent = ''; };
          r.start(); setTimeout(function () { if (rec === r) r.stop(); }, 15000);
        }).catch(function () { fb.textContent = 'Izinkan mikrofon dulu di browser kamu.'; });
      };
      pl.onclick = function () { player.pause(); new Audio(url).play(); };
      if (nl) nl.onclick = function () {
        player.pause(); var r = new SR(), got = false; r.lang = bcp(code); r.maxAlternatives = 3; fb.className = 'fb'; fb.textContent = 'Silakan bicara…'; nl.disabled = true;
        r.onresult = function (e) {
          got = true; var best = 0, txt = ''; [].forEach.call(e.results[0], function (alt) { var p = sayScore(code, alt.transcript, x); if (p >= best) { best = p; txt = alt.transcript; } });
          fb.className = 'fb ' + (best >= 70 ? 'ok' : 'no'); fb.innerHTML = '<b>' + best + '%</b> ' + (best >= 90 ? 'Bagus sekali!' : best >= 70 ? 'Sudah jelas.' : 'Coba lagi pelan-pelan.') + ' Terdengar: <span class="jp">' + esc(txt) + '</span>';
        };
        r.onerror = function (e) { got = true; fb.textContent = e.error === 'not-allowed' ? 'Izinkan mikrofon dulu di browser kamu.' : 'Suara tidak tertangkap. Coba lagi.'; };
        r.onend = function () { nl.disabled = false; if (!got) fb.textContent = 'Suara tidak tertangkap. Coba lagi.'; };
        r.start();
      };
    });
    [].forEach.call(pane.querySelectorAll('.role'), function (b, wi) {
      b.onclick = function () {
        var me = who[wi], i = 0, box = document.getElementById('rp'); box.innerHTML = '';
        (function step() {
          if (i >= dl.length) { box.appendChild(el('<p class="msg">Selesai! Coba lagi dengan peran lain.</p>')); return; }
          var d = dl[i++];
          if (d.who !== me) { var r1 = el('<div class="line">' + '<div class="who">' + esc(d.who) + '</div>' + exRow(code, d) + '</div>'); box.appendChild(r1); r1.scrollIntoView({ block: 'center', behavior: 'smooth' }); play(code, d.a, r1.querySelector('.play'), function () { setTimeout(step, 400); }); return; }
          var r2 = el('<div class="line me"><div class="who">Kamu</div><div class="bub"><div style="min-width:0"><div class="id">' + esc(d.id) + '</div><div class="rv hide"><div class="jp">' + d.jp + '</div><div class="rom">' + esc(d.r) + '</div></div><div class="ans mt"><button class="btn ghost sm a">Lihat jawaban</button><button class="btn sm b">Lanjut</button></div></div></div></div>');
          box.appendChild(r2); r2.scrollIntoView({ block: 'center', behavior: 'smooth' });
          r2.querySelector('.a').onclick = function () { r2.querySelector('.rv').classList.remove('hide'); play(code, d.a); };
          r2.querySelector('.b').onclick = function () { r2.querySelector('.rv').classList.remove('hide'); r2.querySelector('.ans').remove(); step(); };
        })();
      };
    });
  }

  // ---------- writing (stroke order from KanjiVG, CC BY-SA 3.0) ----------
  var KVG = 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@r20240807/kanji/', kvg = {};
  function strokes(ch) {
    if (!kvg[ch]) kvg[ch] = fetch(KVG + ('0000' + ch.codePointAt(0).toString(16)).slice(-5) + '.svg').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'image/svg+xml'); return [].map.call(d.querySelectorAll('path'), function (p) { return p.getAttribute('d'); });
    });
    return kvg[ch];
  }
  function letters(L) {
    var s = (L.kana || []).map(function (k) { return k.k; }).join('') + L.vocab.map(function (v) { return v.plain; }).join('') , kj = [], kn = [];
    Array.from(s).forEach(function (c) { if (/[\u4e00-\u9fff]/.test(c)) { if (kj.indexOf(c) < 0) kj.push(c); } else if (/[\u3041-\u3096\u30a1-\u30fa]/.test(c) && kn.indexOf(c) < 0) kn.push(c); });
    return (L.kana || []).length ? kn.concat(kj) : kj.concat(kn);
  }
  function writeTab(pane, code, L) {
    var set = letters(L).slice(0, 40), cur = 0, okAll = lsGet('sg_write_' + code, {});
    pane.innerHTML = '<p class="small">Pilih huruf, lihat urutan goresannya, lalu tulis dengan jari, stilus, atau mouse. Setiap goresan diperiksa: urutan, arah, dan letaknya.</p><div class="wl" id="wl"></div><div class="wbox"><svg id="wv" viewBox="0 0 109 109" aria-label="Kotak menulis"></svg><div class="ws"><div id="wi"></div><div class="ans"><button class="btn sm" id="w1">Lihat caranya</button><button class="btn blue sm" id="w2">Tulis dengan contoh</button><button class="btn ghost sm" id="w3">Tulis tanpa contoh</button></div><p class="fb" id="wf"></p><div class="ans"><button class="btn ghost sm" id="wn">Huruf berikutnya →</button></div></div></div><p class="small">Data goresan: KanjiVG © Ulrich Apel, lisensi CC BY-SA 3.0.</p>';
    var sv = document.getElementById('wv'), fb = document.getElementById('wf'), NS = 'http://www.w3.org/2000/svg', run = 0, ds = [], at = 0, guide = true, on = false;
    function add(d, cls, par) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); (par || sv).appendChild(p); return p; }
    function base() { sv.innerHTML = '<path class="gr" d="M54.5 2V107M2 54.5H107"/>'; }
    function list() { document.getElementById('wl').innerHTML = set.map(function (c, i) { return '<button class="jp' + (i === cur ? ' on' : '') + (okAll[c] ? ' ok' : '') + '" data-i="' + i + '">' + c + '</button>'; }).join(''); }
    document.getElementById('wl').onclick = function (e) { var b = e.target.closest('button'); if (b) { cur = +b.dataset.i; open(); } };
    function open() {
      list(); run++; on = false; fb.textContent = ''; base();
      var c = set[cur], v = L.vocab.filter(function (x) { return x.plain.indexOf(c) >= 0; })[0];
      document.getElementById('wi').innerHTML = '<div class="wc jp">' + c + '</div>' + (v ? '<p class="small">Dipakai di: <span class="jp">' + v.jp + '</span> = ' + esc(v.id) + ' ' + playBtn(code, v.a) + '</p>' : '');
      strokes(c).then(function (x) { if (set[cur] !== c) return; ds = x; demo(); }).catch(function () { fb.textContent = 'Data goresan huruf ini tidak bisa dimuat. Periksa internet kamu.'; ds = []; });
    }
    function demo() {
      var my = ++run, i = 0; on = false; base(); ds.forEach(function (d) { add(d, 'g'); }); fb.className = 'fb'; fb.textContent = ds.length + ' goresan';
      (function nx() {
        if (my !== run || i >= ds.length) return;
        var p = add(ds[i], 's'), n = p.getTotalLength(), a = p.getPointAtLength(0), t = document.createElementNS(NS, 'text');
        t.setAttribute('x', a.x - 5); t.setAttribute('y', a.y - 1); t.textContent = i + 1; sv.appendChild(t);
        p.style.strokeDasharray = n; p.style.strokeDashoffset = n; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset ' + (n * 9 + 180) + 'ms linear'; p.style.strokeDashoffset = 0; i++;
        setTimeout(nx, n * 9 + 330);
      })();
    }
    function start(g) { if (!ds.length) return; run++; guide = g; at = 0; on = true; base(); if (g) ds.forEach(function (d) { add(d, 'g'); }); hint(); fb.className = 'fb'; fb.textContent = 'Goresan 1 dari ' + ds.length; }
    function hint() { var o = sv.querySelector('circle'); if (o) o.remove(); if (!guide || at >= ds.length) return; var p = add(ds[at], 'g'), a = p.getPointAtLength(0), c = document.createElementNS(NS, 'circle'); p.remove(); c.setAttribute('cx', a.x); c.setAttribute('cy', a.y); c.setAttribute('r', 3); sv.appendChild(c); }
    var pts = null, ink = null, miss = 0, bad = 0;
    function pos(e) { var r = sv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; }
    sv.onpointerdown = function (e) { if (!on) start(true); if (!on) return; e.preventDefault(); sv.setPointerCapture(e.pointerId); pts = [pos(e)]; ink = add('M' + pts[0], 'ink'); };
    sv.onpointermove = function (e) { if (!pts) return; pts.push(pos(e)); ink.setAttribute('d', 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L')); };
    sv.onpointerup = sv.onpointercancel = function () {
      if (!pts) return; var P = pts, I = ink; pts = null; I.remove();
      var ref = add(ds[at], 'g'), n = ref.getTotalLength(), R = [], U = [], len = 0, k; for (k = 0; k <= 12; k++) { var q = ref.getPointAtLength(n * k / 12); R.push([q.x, q.y]); } ref.remove();
      var acc = [0]; for (k = 1; k < P.length; k++) { len += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); acc.push(len); }
      for (k = 0; k <= 12; k++) { var t = len * k / 12, j = 0; while (j < acc.length - 1 && acc[j] < t) j++; U.push(P[j]); }
      var D = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }, av = 0, rv = 0; for (k = 0; k <= 12; k++) { av += D(R[k], U[k]) / 13; rv += D(R[12 - k], U[k]) / 13; }
      var lim = guide ? 13 : 19;
      if (av <= lim && len > n * .45) { add(ds[at], 's'); at++; miss = 0; hint();
        if (at >= ds.length) { on = false; fb.className = 'fb ok'; fb.textContent = bad ? 'Selesai. Ulangi sampai tanpa salah.' : 'Bagus, semua goresan benar!'; if (!bad) { okAll[set[cur]] = 1; lsSet('sg_write_' + code, okAll); list(); } bad = 0; }
        else { fb.className = 'fb'; fb.textContent = 'Benar. Goresan ' + (at + 1) + ' dari ' + ds.length; } }
      else { bad++; miss++; fb.className = 'fb no'; fb.textContent = rv < av && rv <= lim ? 'Arahnya terbalik.' : len <= n * .45 ? 'Terlalu pendek.' : 'Belum tepat. Mulai dari titik kuning.'; if (miss >= 2) { var h = add(ds[at], 'h'); setTimeout(function () { h.remove(); }, 900); } }
    };
    document.getElementById('w1').onclick = demo;
    document.getElementById('w2').onclick = function () { bad = 0; start(true); }; document.getElementById('w3').onclick = function () { bad = 0; start(false); };
    document.getElementById('wn').onclick = function () { cur = (cur + 1) % set.length; open(); };
    if (set.length) open(); else pane.innerHTML = '<p class="msg">Tidak ada huruf baru di pelajaran ini.</p>';
  }

  // ---------- workout ----------
  var wkTimer = 0;
  function wkKey(code, n) { return 'sg_wk_' + code + (n ? '_' + n : ''); }
  function streak(add) {
    var d = function (o) { var t = new Date(Date.now() - o * 864e5); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };
    var s = lsGet('sg_streak', { day: '', n: 0 });
    if (add && s.day !== d(0)) { s = { day: d(0), n: s.day === d(1) ? s.n + 1 : 1 }; lsSet('sg_streak', s); }
    return s.day === d(0) || s.day === d(1) ? s.n : 0;
  }
  function workout(pane, code, Ls, label, key) {
    var best = lsGet(key, 0);
    clearInterval(wkTimer);
    pane.innerHTML = '<div class="card flash"><h3>Kuis kilat: ' + esc(label) + '</h3><p>12 soal campuran, 90 detik: arti, kata, listening, dan susun kalimat. Jawaban beruntun memberi poin lebih.</p><p class="small">Rekor kamu: <b>' + best + '</b> poin · Hari beruntun: <b>' + streak() + '</b></p><button class="btn" id="go">Mulai</button></div>';
    document.getElementById('go').onclick = function () {
      var V = [], S = [];
      Ls.forEach(function (L) { V = V.concat(L.vocab); (L.ex || []).forEach(function (e) { if (e.type === 'susun') S = S.concat(e.items); }); });
      V = uniq(V, function (v) { return v.plain; });
      var id = function (v) { return esc(v.id); }, w = function (v) { return '<span class="jp">' + v.jp + '</span>'; };
      S = shuffle(S).slice(0, 2);
      var q = shuffle(V).slice(0, 12 - S.length).map(function (v, i) {
        var t = ['m', 'w', 'a'][i % 3], c = choices(V, v, t === 'w' ? w : id, 4);
        return { t: t, v: v, c: c, stem: t === 'm' ? w(v) : t === 'w' ? '<span>"' + id(v) + '"</span>' : playBtn(code, v.a, 'Putar soal') + '<span class="small">Apa artinya?</span>', show: w(v) + ' = ' + id(v) };
      }).concat(S.map(function (x) { return { t: 's', x: x }; }));
      q = shuffle(q);
      var i = 0, pts = 0, combo = 0, ok = 0, left = 90, wrong = [];
      wkTimer = setInterval(function () { left--; var b = document.getElementById('wt'); if (!b) return clearInterval(wkTimer); b.textContent = left + ' dtk'; if (left <= 0) end(); }, 1000);
      function head() { return '<div class="wk"><span>' + (i + 1) + ' / ' + q.length + '</span><span id="wt">' + left + ' dtk</span><span>' + pts + ' poin' + (combo > 1 ? ' · ' + combo + 'x beruntun' : '') + '</span></div>'; }
      function score(good, html) { if (good) { combo++; ok++; pts += 10 + Math.min(combo - 1, 5) * 2; } else { combo = 0; wrong.push(html); } }
      function draw() {
        if (i >= q.length) return end();
        var x = q[i];
        if (x.t === 's') {
          var tl = shuffle(x.x.tiles.map(function (t, k) { return k; }));
          pane.innerHTML = head() + '<div class="ex"><div class="stem">Susun: ' + x.x.id + '</div><div class="tiles target"></div><div class="tiles src">' + tl.map(function (k) { return '<button class="tile">' + x.x.tiles[k] + '</button>'; }).join('') + '</div><div class="fb"></div></div>';
          var tg = pane.querySelector('.target'), sr = pane.querySelector('.src'), over = false;
          pane.querySelector('.ex').onclick = function (e) {
            var t = e.target.closest('.tile'); if (!t || over) return; (t.parentNode === sr ? tg : sr).appendChild(t);
            if (sr.children.length) return; over = true;
            var got = [].map.call(tg.children, function (y) { return y.innerHTML; }).join(isFr(code) ? ' ' : '');
            var good = isFr(code) ? sameTiles(got, x.x.ans) : Kana.plain(got) === Kana.plain(x.x.ans);
            after(good, '<span class="jp">' + (isFr(code) ? tilesAns(x.x) : x.x.tiles.join(' ')) + '</span>');
          };
          return;
        }
        pane.innerHTML = head() + '<div class="ex"><div class="stem row big">' + x.stem + '</div><div class="opts">' + x.c.opts.map(function (o, k) { return '<button class="opt ui" data-k="' + k + '">' + o + '</button>'; }).join('') + '</div><div class="fb"></div></div>';
        if (x.t === 'a') play(code, x.v.a, pane.querySelector('.play'));
        var used = false;
        [].forEach.call(pane.querySelectorAll('.opt'), function (b) { b.onclick = function () { if (used) return; used = true; var good = +b.dataset.k === x.c.ans; b.classList.add(good ? 'ok' : 'no'); if (!good) pane.querySelectorAll('.opt')[x.c.ans].classList.add('ok'); after(good, x.show); }; });
      }
      function after(good, html) { score(good, html); var fb = pane.querySelector('.fb'); fb.className = 'fb ' + (good ? 'ok' : 'no'); fb.innerHTML = good ? 'Benar!' : html; setTimeout(function () { if (left > 0 && document.body.contains(fb)) { i++; draw(); } }, good ? 550 : 1700); }
      function end() {
        clearInterval(wkTimer); left = 0; player.pause(); var nb = pts > best; if (nb) lsSet(key, pts); var st = streak(true);
        pane.innerHTML = '<div class="card flash"><h3>' + (nb ? 'Rekor baru!' : 'Selesai!') + '</h3><div class="lvl">' + pts + ' poin</div><p>' + ok + ' dari ' + q.length + ' benar · Hari beruntun: ' + st + '</p>' + (wrong.length ? '<p class="small">Ulangi ini:</p><p>' + uniq(wrong, String).join('<br>') + '</p>' : '') + '<div class="acts"><button class="btn" id="ag">Main lagi</button></div></div>';
        document.getElementById('ag').onclick = function () { workout(pane, code, Ls, label, key); };
      }
      draw();
    };
  }

  // ---------- master (one code, every book) ----------
  function masterPage() {
    document.title = 'Situs master · salahgrammar';
    var cards = CATALOG.filter(function (L) { return L.books.length; }).map(function (L) {
      return '<div class="card lang-' + L.k + '"><div class="lang"><div class="flag">' + esc(L.flag) + '</div><h3>' + esc(L.lang) + '</h3></div><div class="books">' + L.books.map(function (b) {
        var p = prog(b.code), dc = doneCount(b.code, 60), nx = nextStep(b.code, 60);
        return '<div class="mb"><a href="#' + b.code + '"><b>' + esc(b.title) + '</b><small>' + dc + ' / 60 selesai · ' + esc(b.level) + '</small></a><div class="bar"><i style="width:' + Math.round(dc / .6) + '%"></i></div><div class="ans"><a class="btn sm" href="' + nx.href + '">' + (dc || nx.s ? 'Lanjut ' : 'Mulai ') + nx.label + '</a><a class="btn ghost sm" href="#' + b.code + '/harian">Ujian harian</a></div></div>';
      }).join('') + '</div></div>';
    }).join('');
    cards += '<div class="card lang-en"><div class="lang"><div class="flag">En</div><h3>Bahasa Inggris</h3></div><div class="books">' + Object.keys(EN).filter(function (c) { return !EN[c].old; }).map(function (c) { return '<div class="mb"><a href="#' + c + '"><b>' + esc(EN[c].t) + '</b><small>Belajar Mandiri</small></a></div>'; }).join('') + '</div></div>';
    app.innerHTML = '<div class="lhead"><h1>Situs master</h1><p class="small">Satu kode untuk semua bahasa dan semua level. Hari beruntun: <b>' + streak() + '</b></p></div><div class="grid wide">' + cards + '</div><p class="center mt"><button class="btn ghost sm" id="mo">Keluar dari mode master di perangkat ini</button></p>';
    document.getElementById('mo').onclick = function () { lsDel('sg_master'); CATALOG.forEach(function (L) { L.books.forEach(function (b) { if (!lsGet('sg_acc_' + b.code, null)) cSet(b.code, null); }); }); Object.keys(EN).forEach(function (c) { if (!lsGet('sg_acc_' + c, null)) cSet(c, null); }); setTimeout(function () { location.hash = ''; location.reload(); }, 300); };
  }

  // ---------- exercises ----------
  // French answers: ignore case, punctuation and apostrophe style; missing accents still count, with a reminder.
  function frKey(x, strip) {
    x = String(x || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').toLowerCase().normalize('NFC')
      .replace(/[\u2018\u2019\u201B`\u00B4]/g, "'").replace(/\u0153/g, 'oe').replace(/\u00E6/g, 'ae').replace(/[^\p{L}\p{M}\p{N}']+/gu, ' ').replace(/'/g, ' ').replace(/ +/g, ' ').trim();
    return strip ? x.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : x;
  }
  // Cyrillic answers may also be typed with Latin letters (spasibo); both sides are reduced to one loose spelling.
  var CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  function isCyr(x) { return /[\u0400-\u04ff]/.test(x); }
  function latin(x) {
    return frKey(x).replace(/[\u0400-\u04ff]/g, function (c) { return CYR[c] === undefined ? c : CYR[c]; })
      .replace(/shch|sch|syy/g, 'sh').replace(/sy/g, 'sh').replace(/ch/g, 'c').replace(/kh|x/g, 'h').replace(/eu/g, 'y').replace(/w/g, 'v').replace(/j/g, 'y').replace(/ye/g, 'e').replace(/y/g, 'i').replace(/i+/g, 'i').replace(/ /g, '');
  }
  // Mandarin: characters (他/她/它 sound the same, so all three count) or pinyin, with or without tone marks and spaces.
  function isHan(x) { return /[\u4e00-\u9fff]/.test(x); }
  function hanKey(x) { return frKey(x).replace(/ /g, '').replace(/[\u5979\u5b83]/g, '\u4ed6'); }
  function pyKey(x) { return frKey(String(x || '').replace(/u:/gi, 'v'), 1).replace(/[ \d]/g, '').replace(/v/g, 'u'); }
  function hanMatch(input, list, pin) {
    if (!frKey(input)) return 0;
    if (isHan(input)) return list.some(function (a) { return a && hanKey(a) === hanKey(input); }) ? 2 : 0;
    return (pin || []).some(function (p) { return p && pyKey(p) === pyKey(input); }) ? 1 : 0;
  }
  // Korean: hangul (spaces are not judged) or Latin letters, in our Indonesian spelling or the usual one (gamsahamnida).
  var KL = 'g gg n d dd l m b bb s ss  j jj c k t p h'.split(' '), KV = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' '), KT = ' g gg gs n nj nh d l lg lm lb ls lt lp lh m b bs s ss ng j c k t p h'.split(' ');
  function isKo(x) { return /[\uac00-\ud7a3\u3131-\u318e]/.test(x); }
  function koKey(x) { return frKey(String(x || '').normalize('NFC')).replace(/ /g, ''); }
  function koLat(x) {
    return frKey(x).replace(/[\uac00-\ud7a3]/g, function (c) { var n = c.charCodeAt(0) - 0xac00; return KL[n / 588 | 0] + KV[(n % 588) / 28 | 0] + KT[n % 28]; }).replace(/ /g, '')
      .replace(/sh|sy/g, 's').replace(/ch/g, 'c').replace(/kh/g, 'k').replace(/th/g, 't').replace(/ph/g, 'p').replace(/eui/g, 'ui').replace(/eo/g, 'O').replace(/eu/g, 'U').replace(/wO/g, 'wo').replace(/oe|wae/g, 'we').replace(/ae/g, 'e')
      .replace(/r/g, 'l').replace(/[ck]/g, function (c) { return c === 'c' ? 'j' : 'g'; }).replace(/t/g, 'd').replace(/p/g, 'b').replace(/(.)\1+/g, '$1');
  }
  // Arabic: harakat are never judged; hamza seats, final ya and ta marbutah are forgiven with a note; Latin letters in our spelling (syukran) or the English one (shukran).
  function isAr(x) { return /[\u0600-\u06ff]/.test(x); }
  function arKey(x, loose) {
    x = frKey(String(x || '').replace(/[\u064b-\u0655\u0670\u0640]/g, '')).replace(/ /g, '');
    return loose ? x.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/[\u0649\u0626]/g, '\u064a').replace(/\u0624/g, '\u0648').replace(/\u0629/g, '\u0647').replace(/\u0621/g, '') : x;
  }
  function arLat(x, d) {   // d: dh, dz and th written as plain d (fadlik, ustad)
    return frKey(String(x || '').replace(/[-'\u2018\u2019\u02bc\u02bb`]/g, ''), 1).replace(/ah\b/g, 'a').replace(/ /g, '').replace(/sy|sh/g, 's').replace(/kh/g, 'h').replace(/gh/g, 'g').replace(/ts|th/g, 't').replace(/dz|dh|zh/g, d ? 'd' : 'z')
      .replace(/q/g, 'k').replace(/[ey]/g, 'i').replace(/[ow]/g, 'u').replace(/(.)\1+/g, '$1');
  }
  function arMatch(input, list, pin) {
    if (!frKey(input)) return 0;
    if (isAr(input)) return list.some(function (a) { return a && arKey(a) === arKey(input); }) ? 2 : list.some(function (a) { return a && arKey(a, 1) === arKey(input, 1); }) ? 1 : 0;
    return arLat(input) && (pin || []).some(function (p) { return p && (arLat(p) === arLat(input) || arLat(p, 1) === arLat(input, 1)); }) ? 1 : 0;
  }
  window.SG_AR = { lat: arLat, key: arKey, match: arMatch };
  function arFont() {
    if (document.getElementById('arf')) return; var l = document.createElement('link'); l.id = 'arf'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;700&display=swap'; document.head.appendChild(l);
  }
  function koMatch(input, list, pin) {
    if (!frKey(input)) return 0;
    if (isKo(input)) return list.some(function (a) { return a && koKey(a) === koKey(input); }) ? 2 : 0;
    var k = koLat(input); return k && list.concat(pin || []).some(function (p) { return p && koLat(p) === k; }) ? 1 : 0;
  }
  // hangul typed letter by letter on the on-screen keyboard: split into letters, then put the syllables together again
  var HL = '\u3131\u3132\u3134\u3137\u3138\u3139\u3141\u3142\u3143\u3145\u3146\u3147\u3148\u3149\u314a\u314b\u314c\u314d\u314e', HT = ' \u3131\u3132\u3133\u3134\u3135\u3136\u3137\u3139\u313a\u313b\u313c\u313d\u313e\u313f\u3140\u3141\u3142\u3144\u3145\u3146\u3147\u3148\u314a\u314b\u314c\u314d\u314e',
    HX = { '\u3157\u314f': '\u3158', '\u3157\u3150': '\u3159', '\u3157\u3163': '\u315a', '\u315c\u3153': '\u315d', '\u315c\u3154': '\u315e', '\u315c\u3163': '\u315f', '\u3161\u3163': '\u3162',
      '\u3131\u3145': '\u3133', '\u3134\u3148': '\u3135', '\u3134\u314e': '\u3136', '\u3139\u3131': '\u313a', '\u3139\u3141': '\u313b', '\u3139\u3142': '\u313c', '\u3139\u3145': '\u313d', '\u3139\u314c': '\u313e', '\u3139\u314d': '\u313f', '\u3139\u314e': '\u3140', '\u3142\u3145': '\u3144' }, HY = {};
  Object.keys(HX).forEach(function (k) { HY[HX[k]] = k; });
  function jamo(s) {
    return Array.from(s).map(function (c) {
      var n = c.charCodeAt(0) - 0xac00, t; if (n < 0 || n > 11171) return HY[c] || c;
      t = HT[n % 28]; var v = String.fromCharCode(0x314f + ((n % 588) / 28 | 0)); return HL[n / 588 | 0] + (HY[v] || v) + (t === ' ' ? '' : HY[t] || t);
    }).join('');
  }
  function isV(c) { return c >= '\u314f' && c <= '\u3163'; }
  function join(s) {
    var o = '', i = 0, l, v, t, two;
    while (i < s.length) {
      if (HL.indexOf(s[i]) >= 0 && i + 1 < s.length && isV(s[i + 1])) {
        l = s[i]; v = s[i + 1]; i += 2; if (i < s.length && HX[v + s[i]]) { v = HX[v + s[i]]; i++; }
        t = ''; if (i < s.length && HT.indexOf(s[i]) > 0 && !(i + 1 < s.length && isV(s[i + 1]))) { t = s[i]; i++; two = i < s.length && HX[t + s[i]]; if (two && !(i + 1 < s.length && isV(s[i + 1]))) { t = two; i++; } }
        o += String.fromCharCode(0xac00 + HL.indexOf(l) * 588 + (v.charCodeAt(0) - 0x314f) * 28 + (t ? HT.indexOf(t) : 0));
      } else { o += s[i]; i++; }
    }
    return o;
  }
  window.SG_KO = { lat: koLat, match: koMatch, jamo: jamo, join: join };
  function frMatch(input, list, pin) {   // 2 = exact, 1 = only the accents differ, 0 = wrong
    var best = 0;
    if (list.some(function (a) { return a && isAr(a); })) return arMatch(input, list, pin);
    if (list.some(function (a) { return a && isKo(a); })) return koMatch(input, list, pin);
    if (list.some(function (a) { return a && isHan(a); })) return hanMatch(input, list, pin);
    list.forEach(function (a) {
      if (!a || !frKey(input)) return;
      if (frKey(a) === frKey(input)) best = 2; else if (frKey(a, 1) === frKey(input, 1)) best = Math.max(best, 1);
      else if (isCyr(a) && !isCyr(input) && latin(a) === latin(input)) best = Math.max(best, 1);
    });
    if (!best && /[äöüß]/i.test(list.join(''))) { var um = function (x) { return frKey(x).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); }; if (list.some(function (a) { return a && (um(a) === um(input) || frKey(String(a).replace(/ß/g, 'ss'), 1) === frKey(String(input).replace(/ß/g, 'ss'), 1)); })) best = 1; }
    return best;
  }
  function anyMatch(input, lists) {
    var k = Kana.key(input); if (!k) return false;
    for (var i = 0; i < lists.length; i++) for (var j = 0; j < (lists[i] || []).length; j++) {
      var a = lists[i][j]; if (!a) continue;
      if (Kana.key(a) === k || Kana.plain(a) === Kana.plain(input)) return true;
    }
    return false;
  }
  function arr(x) { return x == null ? [] : (Array.isArray(x) ? x : [x]); }
  // On-screen keyboard for scripts most phones and laptops here do not have (lx(code).keys)
  function kbd(pane, code) {
    var K = isFr(code) && lx(code).keys, touch = window.matchMedia && matchMedia('(pointer: coarse)').matches, box, cur; if (!K || pane.dataset.kb) return; pane.dataset.kb = 1;
    function own() { try { return localStorage.getItem('sg_kb') !== 'hp'; } catch (e) { return true; } }
    function set(v) { try { localStorage.setItem('sg_kb', v); } catch (e) {} }
    function draw() {
      var on = own(); if (cur) cur.inputMode = touch && on ? 'none' : 'text';
      box.innerHTML = (on ? K.split('|').map(function (r) { return '<div>' + r.split(' ').map(function (c) { return '<button type="button" data-c="' + c + '">' + c + '</button>'; }).join('') + '</div>'; }).join('') + '<div><button type="button" class="wide" data-c=" ">spasi</button><button type="button" class="mid" data-del="1" aria-label="Hapus">\u232b</button></div>' : '') + '<button type="button" class="kbt" data-tg="1">' + (on ? 'Sembunyikan keyboard ini' : 'Tampilkan keyboard ' + lx(code).name.replace('Bahasa ', '')) + '</button>';
    }
    pane.addEventListener('focusin', function (ev) {
      var i = ev.target; if (!i.matches || !i.matches('form.ans input') || i.readOnly) return;
      if (!box) { box = document.createElement('div'); box.className = 'kb'; box.addEventListener('mousedown', function (e) { e.preventDefault(); }); box.addEventListener('click', press); }
      cur = i; draw(); i.closest('form').insertAdjacentElement('afterend', box);
    });
    function press(e) {
      var b = e.target.closest('button'); if (!b || !cur) return;
      if (b.dataset.tg) { set(own() ? 'hp' : 'web'); draw(); cur.blur(); return cur.focus(); }
      if (cur.readOnly) return;
      var s = cur.selectionStart, t = cur.selectionEnd, v = cur.value;
      if (/^ko/.test(code)) {
        var pre = jamo(v.slice(0, s)); if (b.dataset.del) { if (s === t) pre = pre.slice(0, -1); } else pre += b.dataset.c;
        pre = join(pre); cur.value = pre + v.slice(t); s = pre.length;
      } else if (b.dataset.del) { if (s === t && s > 0) s--; cur.value = v.slice(0, s) + v.slice(t); }
      else { cur.value = v.slice(0, s) + b.dataset.c + v.slice(t); s += b.dataset.c.length; }
      cur.focus(); cur.setSelectionRange(s, s);
    }
  }
  function exTab(pane, code, L) {
    kbd(pane, code);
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
        var stem = e.type === 'dengar' ? playBtn(code, it.a, 'Putar soal') + ' <span class="small">Dengarkan, lalu ketik' + (isFr(code) ? '' : ' (hiragana atau romaji)') + '</span>' : '<span class="jp">' + (it.q || '') + '</span>';
        return '<div class="q" data-k="' + e.type + '" id="' + id + '"><div class="stem" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' + (qi + 1) + '. ' + stem + '</div><form class="ans"><input autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto" lang="' + (isFr(code) ? code.slice(0, 2) : 'ja') + '" placeholder="Ketik jawaban…"><button class="btn sm">Periksa</button></form><div class="fb"></div></div>';
      }).join('');
      return '<div class="ex" data-ei="' + ei + '"><h3>' + e.instr + '</h3>' + qs + '</div>';
    }).join('');
    pane.innerHTML = (isFr(code) ? '<p class="small">' + lx(code).hint + ' Nilai tersimpan di perangkat ini.</p>' : '<p class="small">Boleh menjawab dengan huruf Jepang atau romaji (misalnya <i>tabemasu</i>). Nilai tersimpan di perangkat ini.</p>') + blocks + '<div class="score" id="sc"><b>0%</b><span>Jawab semua soal untuk menyimpan nilai. Lulus: ' + PASS + '%.</span></div>';
    var sc = document.getElementById('sc');
    function mark(q, ok, correctHtml, note) {
      if (q.dataset.done) return; q.dataset.done = 1; answered++; if (ok) right++;
      var fb = q.querySelector('.fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? 'Benar!' + (note ? (isCyr(correctHtml) || isHan(correctHtml) || isKo(correctHtml) || isAr(correctHtml) ? ' Tulisannya: ' : ' Perhatikan aksennya: ') + '<span class="jp">' + correctHtml + '</span>' : '') : 'Belum tepat. Jawaban: <span class="jp">' + correctHtml + '</span>';
      var pct = Math.round(right / total * 100);
      sc.innerHTML = '<b>' + Math.round(right / Math.max(answered, 1) * 100) + '%</b><span>' + right + ' benar dari ' + answered + ' soal dijawab (' + total + ' soal).' + (answered === total ? (pct >= PASS ? ' Lulus! Nilai disimpan.' : ' Belum lulus (' + PASS + '%). Coba lagi.') + ' <button class="btn sm" id="again">Ulangi latihan</button>' : '') + '</span>';
      if (answered === total) { saveScore(code, L.n, pct); var ag = document.getElementById('again'); if (ag) ag.onclick = function () { exTab(pane, code, L); }; }
    }
    if (pane.dataset.one) oneByOne(pane, 'Semua soal selesai.');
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
            if (isFr(code)) {
              var gf = [].map.call(tgt.children, function (t) { return t.innerHTML; }).join(' ');
              return mark(q, sameTiles(gf, it.ans), tilesAns(it));
            }
            var got = [].map.call(tgt.children, function (t) { return Kana.plain(t.innerHTML); }).join('');
            mark(q, got === Kana.plain(it.ans), it.tiles.join(' '));
          };
        } else {
          var f = q.querySelector('form'), inp = q.querySelector('input');
          f.onsubmit = function (ev) {
            ev.preventDefault(); if (q.dataset.done || !inp.value.trim()) return;
            var fm = isFr(code) ? frMatch(inp.value, arr(it.ans), arr(it.r)) : 0;
            var ok = isFr(code) ? fm > 0 : anyMatch(inp.value, [arr(it.ans), arr(it.kana), arr(it.r)]);
            inp.classList.add(ok ? 'ok' : 'no'); inp.readOnly = true;
            var show = arr(it.ans)[0]; var rom = arr(it.r)[0];
            mark(q, ok, esc(show) + (rom ? ' <span class="rom">(' + esc(rom) + ')</span>' : ''), fm === 1);
          };
        }
      });
    });
  }
  function dictTab(pane, code, L) {
    kbd(pane, code);
    var items = (L.examples || []).filter(function (x) { return x.a; });
    var dlg = (L.dialogue || []).filter(function (d) { return d.a && d.plain && d.plain.length <= (/^ko/.test(code) ? 28 : isFr(code) && !/^zh/.test(code) ? 45 : 22); });
    items = items.concat(dlg).slice(0, 8);
    var right = 0, done = 0;
    pane.innerHTML = '<p class="small">Dengarkan kalimatnya, lalu ketik apa yang kamu dengar' + (isFr(code) ? (/^zh/.test(code) ? '. Boleh hanzi, boleh pinyin tanpa nada.' : /^ar/.test(code) ? '. Boleh huruf Arab, boleh huruf Latin. Harakat tidak dinilai.' : /^ko/.test(code) ? '. Boleh hangul, boleh huruf Latin.' : '. Huruf besar dan tanda baca tidak dinilai.') : ' dengan hiragana atau romaji. Kanji tidak wajib.') + '</p>' + items.map(function (x, i) {
      return '<div class="ex"><div class="q" style="border:0"><div class="stem" style="display:flex;gap:10px;align-items:center">' + (i + 1) + '. ' + playBtn(code, x.a, 'Putar kalimat') + ' <span class="small">' + esc(x.id) + '</span></div><form class="ans"><input autocomplete="off" autocapitalize="off" spellcheck="false" dir="auto" lang="' + (isFr(code) ? code.slice(0, 2) : 'ja') + '" placeholder="Ketik yang kamu dengar…"><button class="btn sm">Periksa</button></form><div class="fb"></div></div></div>';
    }).join('') + '<div class="score" id="ds"><b>0/' + items.length + '</b><span>kalimat benar</span></div>';
    [].forEach.call(pane.querySelectorAll('.ex'), function (box, i) {
      var x = items[i], f = box.querySelector('form'), inp = box.querySelector('input'), fb = box.querySelector('.fb');
      f.onsubmit = function (ev) {
        ev.preventDefault(); if (inp.readOnly || !inp.value.trim()) return;
        var ok = isFr(code) ? frMatch(inp.value, [x.plain], [x.r]) > 0 : anyMatch(inp.value, [[x.r], [x.kana], [x.plain]]);
        inp.readOnly = true; inp.classList.add(ok ? 'ok' : 'no'); done++; if (ok) right++;
        fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? 'Benar! ' : 'Hampir. ') + '<span class="jp">' + x.jp + '</span> <span class="rom">(' + esc(x.r) + ')</span>';
        document.getElementById('ds').innerHTML = '<b>' + right + '/' + items.length + '</b><span>kalimat benar' + (done === items.length ? ' · <button class="btn sm" id="dag">Ulangi</button>' : '') + '</span>';
        var dag = document.getElementById('dag'); if (dag) dag.onclick = function () { dictTab(pane, code, L); };
      };
    });
  }

  // ---------- placement test ----------
  var TEST_JP = [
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
  function testList() {
    document.title = 'Tes penempatan · salahgrammar';
    app.innerHTML = '<div class="lhead"><h1>Tes penempatan</h1><p class="small">Sekitar 5 menit, gratis. Hasilnya: level mana yang cocok untuk kamu.</p></div><section class="hero"><div class="lcs">' + CATALOG.filter(function (L) { return L.on && L.test; }).map(function (L) {
      return '<a class="lc lang-' + L.k + '" href="#' + L.test + '"><span class="flag">' + esc(L.flag) + '</span><b>' + esc(L.lang.replace('Bahasa ', '')) + '</b><small>Mulai tes</small></a>'; }).join('') + '</div></section>';
  }
  function testPage(which) {
    var FR = LX[which], TEST = FR ? FR.test : TEST_JP, NAME = FR ? FR.name : 'Bahasa Jepang';
    document.title = 'Tes penempatan ' + NAME + ' · salahgrammar';
    var qs = TEST.map(function (t) { var order = shuffle([0, 1, 2]); return { t: t, order: order }; });
    app.innerHTML = '<div class="lhead"><h1>Tes penempatan ' + NAME + '</h1><p class="small">15 soal, sekitar 5 menit. Hasilnya: level mana yang cocok untuk kamu. Kalau tidak tahu, pilih saja "Belum tahu" supaya hasilnya jujur.</p></div><div class="ex test">' +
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
      if (lv[1][0] < 4) { rec = 'Bahasa Jepang Dasar'; why = 'Mulai dari awal: huruf hiragana dan katakana, salam, dan kalimat pertama. Level Dasar dibuat untuk kamu.'; }
      else if (lv[2][0] < 4) { rec = 'Bahasa Jepang Dasar'; why = 'Dasar kamu sudah ada. Level Dasar akan merapikan tata bahasa N5–N4 (bentuk -te, bentuk biasa, ～たら) yang belum kuat.'; }
      else if (lv[3][0] < 2) { rec = 'Bahasa Jepang Menengah'; why = 'Kamu sudah menguasai level N4. Lanjutkan ke level Menengah (setara N3).'; }
      else { rec = 'Bahasa Jepang Lanjut'; why = 'Kemampuan kamu sudah di atas N3. Level Lanjut (setara N2) cocok untuk kamu.'; }
      if (FR) {
        var wi = lv[1][0] < 4 ? 0 : lv[2][0] < 4 ? 1 : lv[3][0] < 3 ? 2 : 3;
        rec = FR.name + ' ' + ['Dasar', 'Dasar', 'Menengah', 'Lanjut'][wi]; why = FR.why[wi];
      }
      var res = document.getElementById('res');
      res.innerHTML = '<div class="card result mt"><p class="small">Nilai kamu: ' + score + ' / ' + TEST.length + '</p><p style="margin:0">Level yang cocok:</p><div class="lvl">' + rec + '</div><p>' + why + '</p>' +
        (function () { var c = (FR ? which : 'jp') + (/Dasar/.test(rec) ? 1 : /Menengah/.test(rec) ? 2 : 3), bi = bookInfo(c); return bi && bi.ready ? '<a class="btn" href="#' + c + (isFree(c, '1') ? '/0">Coba gratis' : '">Lihat isi level ini') + '</a> ' : '<p class="small">Level ini segera terbit. DM <b>@salahgrammar</b> untuk masuk daftar tunggu.</p>'; })() +
        '<a class="btn ghost" href="' + page(langOf(FR ? which : 'jp')) + '">Lihat level dan harga</a><p class="small mt">Ingin hasil lebih baik? Belajar mandiri sambil ikut kelas privat salahgrammar. DM Instagram @xspacebali atau TikTok @salahgrammar.</p></div>';
      res.scrollIntoView({ behavior: 'smooth' });
    };
  }

  // ---------- exam results (no certificates: Alit, 23 Dec 2026) ----------
  function resultPage(code) {
    app.innerHTML = '<p class="small">Memuat…</p>';
    loadBook(code).then(function (B) {
      if (B.sample) return lockedPage(code, 'hasil');
      var O = B.outline || B.lessons, X = exScores(code), total = B.total || O.length, us = [], cell = function (v) { return v ? '<b class="' + (v >= PASS ? 'ok' : 'no') + '">' + v + '</b> <small>' + (v >= PASS ? 'lulus' : 'belum lulus') + '</small>' : '<small>belum dikerjakan</small>'; };
      O.forEach(function (x) { if (us.indexOf(x.unit) < 0) us.push(x.unit); });
      var pane = examShell(code, B, 'Hasil ujian', doneCount(code, total) + ' dari ' + total + ' pelajaran selesai. Nilai lulus ' + PASS + '. Yang tampil adalah nilai terbaik kamu.');
      pane.innerHTML = '<table class="m-tb res"><tr><th>Unit</th><th>Ujian pelajaran</th><th>Ujian unit</th></tr>' + us.map(function (u) {
        var L = O.filter(function (x) { return x.unit === u; }), s = L.map(function (x) { return X[x.n]; }).filter(Boolean), av = s.length ? Math.round(s.reduce(function (a, b) { return a + b; }, 0) / s.length) : 0;
        return '<tr><td><b>' + u + '.</b> ' + esc(unitName(code, u)) + '</td><td>' + (s.length ? 'rata-rata <b>' + av + '</b> <small>' + s.length + ' dari ' + L.length + ' ujian</small>' : '<small>belum dikerjakan</small>') + '</td><td><a href="#' + code + '/ujian/' + u + '">' + cell(X['u' + u]) + '</a></td></tr>'; }).join('') +
        '<tr><td colspan="2"><b>Ujian akhir level</b></td><td><a href="#' + code + '/ujian/akhir">' + cell(X.akhir) + '</a></td></tr></table><p class="small">Nilai ini tersimpan di perangkat ini, sebagai catatan belajar kamu sendiri.</p><div class="ans mt"><a class="btn blue" href="' + nextStep(code, total).href + '">Lanjut belajar</a><a class="btn ghost" href="#' + code + '">Daftar pelajaran</a></div>';
    }).catch(function () { app.innerHTML = '<p class="msg err">Tidak bisa memuat hasil ujian.</p>'; });
  }

  // 22 Dec 2026: the practice site moved to salahgrammar.bahasalittleproject.com; bring codes and scores from the old address once
  if (window.SG_ONE && !LOCAL && !lsGet('sg_moved', 0)) (function () {
    var OLD = BASE.replace(/\/$/, ''), f = document.createElement('iframe');
    window.addEventListener('message', function (e) {
      if (e.origin !== OLD || !e.data || !e.data.sgMove) return;
      var had = false, i, k;
      for (i = 0; i < localStorage.length; i++) if (/^sg_(acc_|master)/.test(localStorage.key(i))) had = true;
      for (k in e.data.sgMove) if (/^sg_/.test(k) && (localStorage.getItem(k) === null || (k === 'sg_dev' && !had))) try { localStorage.setItem(k, e.data.sgMove[k]); } catch (x) {}
      lsSet('sg_moved', 1); f.remove(); route();
    });
    f.hidden = true; f.src = BASE + 'pindah.html'; document.body.appendChild(f);
  })();

  route();
})();

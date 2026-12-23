/* Kelas gratis bahasa Inggris, tiga layar: #gratis = peta 10 level, #gratis-L = peta pelajaran di level itu, #gratis-L-P = isi pelajaran (video, penjelasan, kuis). Isi: data/gratis-<level>.json (publik, gratis). */
(function () {
  var box = document.getElementById('gvid'); if (!box) return;
  var BASE = window.SG_BASE || '/', KEY = 'sg_gratis', PRIV = '<p class="gpriv">Pengen belajar lebih intensif dan privat? <a href="#privat">Klik di sini untuk ikut kelas privat kami</a>.</p>', IX = window.SG_GRATIS, cache = {}, pass = 1;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i lang="en">$1</i>'); }
  function get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function set(id, v) { var o = get(); o[id] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function norm(s) { return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"“”]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function mm(s) { return Math.max(1, Math.round(s / 60)) + ' menit'; }
  function lulus(id) { var r = get()[id]; return r && r.ok; }
  function count(L) { var n = 0; L.v.forEach(function (x, i) { if (lulus(L.n + '-' + (i + 1))) n++; }); return n; }
  function total() { var n = 0; IX.forEach(function (L) { n += count(L); }); return n; }
  function nextOf(l, p) { var L = IX[l - 1]; if (p < L.v.length) return [l, p + 1]; return l < IX.length ? [l + 1, 1] : null; }

  var sec = document.getElementById('gratis'), CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h11l-2 4 2 4H6"/></svg>';
  function now() { for (var l = 1; l <= IX.length; l++) for (var p = 1; p <= IX[l - 1].v.length; p++) if (!lulus(l + '-' + p)) return [l, p]; return null; }
  function top() { window.scrollTo(0, 0); }
  function view(v) { sec.setAttribute('data-g', v); }
  /* Jalur berkelok: tiap baris = satu perhentian. st: ok = selesai, now = posisimu, '' = nanti */
  var X = [40, 76, 96, 76], RH = 92;
  function trail(rows, small) {
    var h = rows.length * RH, seg = '', done = '';
    rows.forEach(function (r, i) {
      if (!i) return; var x0 = X[(i - 1) % 4], x1 = X[i % 4], y0 = (i - .5) * RH, y1 = (i + .5) * RH, m = (y0 + y1) / 2, d = 'M' + x0 + ' ' + y0 + 'C' + x0 + ' ' + m + ' ' + x1 + ' ' + m + ' ' + x1 + ' ' + y1;
      if (rows[i - 1].st === 'ok') done += d; else seg += d;
    });
    return '<div class="gmap' + (small ? ' sm' : '') + '"><svg class="gln" width="140" height="' + h + '" viewBox="0 0 140 ' + h + '" aria-hidden="true"><path class="a" d="' + seg + '"/><path class="b" d="' + done + '"/></svg><ol>' + rows.map(function (r, i) {
      var t = '<span class="gnd" style="margin-left:' + (X[i % 4] - 32) + 'px">' + (r.fin ? FL : r.st === 'ok' ? CK : r.n) + '</span><span class="gtx">' + (r.tag ? '<em>' + r.tag + '</em>' : '') + '<b>' + r.t + '</b>' + (r.s ? '<small>' + r.s + '</small>' : '') + '</span>';
      return '<li class="' + (r.fin ? 'fin' : r.st) + '">' + (r.href ? '<a href="' + r.href + '"' + (r.st === 'now' ? ' aria-current="step"' : '') + '>' + t + '</a>' : '<div>' + t + '</div>') + '</li>';
    }).join('') + '</ol></div>';
  }
  function peta() {
    view('peta'); var w = now(), n = total();
    box.innerHTML = (n ? '<div class="gpr"><b>' + n + ' dari 105 pelajaran selesai</b><span class="gbar"><i style="width:' + (n / 105 * 100) + '%"></i></span></div>' : '') +
      trail(IX.map(function (L) {
        var c = count(L), all = c === L.v.length, cur = w && w[0] === L.n;
        return { n: L.n, st: all ? 'ok' : cur ? 'now' : '', tag: cur ? (n ? 'Lanjut di sini' : 'Mulai dari sini') : '', t: 'Level ' + L.n, s: esc(L.d) + '<i>' + (c && !all ? c + ' dari ' : '') + L.v.length + ' video' + (c && !all ? ' selesai' : '') + '</i>', href: '#gratis-' + L.n };
      }).concat([{ fin: 1, st: '', t: w ? 'Selesai' : 'Kamu sudah selesai!' }]));
  }
  function load(l, cb) {
    if (cache[l]) return cb();
    box.innerHTML = '<p class="mnote">Memuat pelajaran…</p>';
    fetch(BASE + 'data/gratis-' + l + '.json?v=' + (window.SG_GV || 1)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { cache[l] = j; cb(); })
      .catch(function () { box.innerHTML = '<p class="mnote">Pelajaran belum bisa dimuat. Periksa internetmu, lalu <button type="button" class="btn sm">Coba lagi</button></p>'; box.querySelector('button').onclick = function () { load(l, cb); }; });
  }
  function warn(w) { return '<div class="gjump"><b>Kamu melompat.</b> Pelajaran sebelumnya belum selesai. <a class="btn sm" href="#gratis-' + w[0] + '-' + w[1] + '">Kembali ke ' + (w[0] === 1 && w[1] === 1 ? 'awal' : 'Level ' + w[0] + ' Pelajaran ' + w[1]) + '</a></div>'; }
  function level(l) {
    var L = IX[l - 1], w = now(), f = 0, c = count(L); view('level');
    L.v.some(function (v, i) { if (!lulus(l + '-' + (i + 1))) { f = i + 1; return true; } });
    var early = w && w[0] < l;
    box.innerHTML = '<a class="crumb" href="#gratis">&#8592; Peta level</a><h1 class="gh">Level ' + l + '<span>' + esc(L.d) + '</span></h1>' + (early ? warn(w) : '<p class="gpick">Mulai dari Pelajaran 1. Lanjut kalau semua jawaban kuisnya sudah benar.</p>') +
      trail(cache[l].map(function (x, i) {
        var p = i + 1, ok = lulus(l + '-' + p), cur = p === f && !early;
        return { n: p, st: ok ? 'ok' : cur ? 'now' : '', tag: cur ? (c ? 'Lanjut di sini' : 'Mulai dari sini') : '', t: esc(x.t), s: esc((L.s || [])[i] || ''), href: '#gratis-' + l + '-' + p };
      }).concat([{ fin: 1, st: '', t: l < IX.length ? 'Lanjut ke Level ' + (l + 1) : 'Selesai', href: f || l === IX.length ? '' : '#gratis-' + (l + 1) }]), 1);
  }
  function lesson(l, p) {
    var x = cache[l][p - 1], v = IX[l - 1].v[p - 1], id = l + '-' + p, w = now(); view('isi');
    var skip = w && (w[0] < l || (w[0] === l && w[1] < p)) && !lulus(id);
    box.innerHTML = '<a class="crumb" href="#gratis-' + l + '">&#8592; Level ' + l + '</a><p class="gno">Pelajaran ' + p + ' dari ' + IX[l - 1].v.length + (lulus(id) ? ' <span class="gok">Lulus</span>' : '') + '</p><h1 class="gh">' + esc(x.t) + '</h1>' + (skip ? warn(w) : '') +
      '<div class="gles"><h2 class="gst1"><i>1</i>Tonton videonya</h2><div class="gyt" style="background:#0E1A5C url(https://i.ytimg.com/vi/' + v[0] + '/mqdefault.jpg) center/cover"><iframe src="https://www.youtube.com/embed/' + v[0] + '?rel=0&amp;playsinline=1&amp;hl=id" title="Video Level ' + l + ' Pelajaran ' + p + ': ' + esc(x.t) + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
      '<details class="gex"><summary><i>2</i>Baca penjelasannya</summary><div><p>' + rich(x.s) + '</p><ul>' + x.p.map(function (q) { return '<li>' + rich(q) + '</li>'; }).join('') + '</ul>' +
      (x.e.length ? '<table><tbody>' + x.e.map(function (e) { return '<tr><td lang="en">' + rich(e[0]) + '</td><td>' + rich(e[1]) + '</td></tr>'; }).join('') + '</tbody></table>' : '') + '</div></details>' +
      '<details class="gqz" data-id="' + id + '"><summary><i>3</i>Kerjakan kuisnya</summary><form novalidate></form></details>' + PRIV + '</div>';
    var d = box.querySelector('.gqz'); d.addEventListener('toggle', function () { if (d.open && !d.dataset.on) quiz(d); });
  }
  function quiz(d) {
    d.dataset.on = 1;
    var id = d.dataset.id, l = +id.split('-')[0], p = +id.split('-')[1], x = cache[l][p - 1], f = d.querySelector('form');
    f.innerHTML = '<p class="mnote">Jawab tanpa melihat penjelasan dulu. Lulus kalau semua (' + x.q.length + ' soal) benar.</p>' + x.q.map(function (q, i) {
      var nm = 'g' + id + '_' + i;
      if (q.o) return '<fieldset data-i="' + i + '"><legend>' + (i + 1) + '. ' + rich(q.q) + '</legend>' + q.o.map(function (o, k) { return '<label><input type="radio" name="' + nm + '" value="' + k + '"/><span>' + rich(o) + '</span></label>'; }).join('') + '<p class="gwhy" hidden></p></fieldset>';
      return '<fieldset data-i="' + i + '"><legend>' + (i + 1) + '. ' + rich(q.q) + '</legend><input type="text" name="' + nm + '" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jawaban nomor ' + (i + 1) + '" placeholder="Ketik jawabanmu"/><p class="gwhy" hidden></p></fieldset>';
    }).join('') + '<div class="gact"><button type="submit" class="btn">Periksa jawaban</button></div><div class="gres" role="status" tabindex="-1"></div>';
    f.onsubmit = function (e) {
      e.preventDefault(); var ok = 0, empty = 0;
      var A = x.q.map(function (q, i) { var el = q.o ? f.querySelector('[data-i="' + i + '"] input:checked') : f.querySelector('[data-i="' + i + '"] input'); var v = el ? el.value : ''; if (!v.trim()) empty++; return v; });
      var res = f.querySelector('.gres');
      if (empty) { res.innerHTML = '<p class="gwarn">Masih ada ' + empty + ' soal yang kosong.</p>'; return; }
      x.q.forEach(function (q, i) {
        var fs = f.querySelector('[data-i="' + i + '"]'), good = q.o ? +A[i] === q.a : q.a.some(function (a) { return norm(a) === norm(A[i]); }); if (good) ok++;
        fs.className = good ? 'yes' : 'no'; var w = fs.querySelector('.gwhy'); w.hidden = false;
        w.innerHTML = '<b>' + (good ? 'Benar.' : 'Belum tepat. Jawabannya: ' + rich(q.o ? q.o[q.a] : q.a[0]) + '.') + '</b> ' + rich(q.w || '');
        [].forEach.call(fs.querySelectorAll('input'), function (n) { n.disabled = true; });
      });
      var good = ok / x.q.length >= pass, was = lulus(id), nx = nextOf(l, p), n = nx ? '<a class="btn' + (good ? '' : ' outl') + '" href="#gratis-' + nx[0] + (nx[0] === l || !good ? '-' + nx[1] : '') + '">' + (good ? 'Lanjut ke ' : 'Tetap buka ') + (nx[0] === l ? 'Pelajaran ' + nx[1] : 'Level ' + nx[0]) + '</a>' : '';
      set(id, { ok: good || !!was, s: ok, n: x.q.length });
      f.querySelector('.gact').hidden = true;
      res.innerHTML = '<div class="' + (good ? 'gyes' : 'gnot') + '"><b>' + ok + ' dari ' + x.q.length + ' benar. ' + (good ? 'Kamu lulus!' : 'Belum lulus.') + '</b><p>' + (good ? (nx ? 'Kamu sudah paham materinya. Silakan lanjut.' : 'Kamu sudah menyelesaikan pelajaran terakhir. Selamat!') : 'Jangan lanjut dulu. Semua jawaban harus benar dulu. Tonton ulang videonya, baca penjelasannya, lalu coba kuisnya lagi.') + '</p><div class="ans">' +
        (good ? n : '<button type="button" class="btn" data-re="1">Tonton ulang video</button>') + '<button type="button" class="btn outl" data-ag="1">Ulangi kuis</button>' + (good ? '' : n) + '</div></div>';
      var re = res.querySelector('[data-re]'); if (re) re.onclick = function () { quiz(d); d.open = false; top(); };
      res.querySelector('[data-ag]').onclick = function () { quiz(d); d.scrollIntoView(); };
      res.focus();
    };
  }
  function route() {
    var m = location.hash.match(/^#gratis(?:-(\d+))?(?:-(\d+))?$/); if (!m) { if (sec.getAttribute('data-g') === 'isi') peta(); return; }
    var l = +m[1], p = +m[2]; if (!l || !IX[l - 1]) { peta(); return top(); }
    load(l, function () { if (location.hash !== m[0]) return; if (p && cache[l][p - 1]) lesson(l, p); else level(l); top(); });
  }
  peta(); route(); window.addEventListener('hashchange', function () { setTimeout(route, 0); });
})();

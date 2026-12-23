/* Kelas gratis bahasa Inggris: 105 video (YouTube embed) per level + penjelasan + kuis teks. Isi: data/gratis-<level>.json (publik, gratis). */
(function () {
  var box = document.getElementById('gvid'); if (!box) return;
  var BASE = window.SG_BASE || '/', KEY = 'sg_gratis', PRIV = '<p class="gpriv">Pengen belajar lebih intensif dan privat? <a href="#privat">Klik di sini untuk ikut kelas privat kami</a>.</p>', IX = window.SG_GRATIS, cache = {}, pass = .8;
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

  function paint() {
    var n = total();
    box.innerHTML = '<div class="gpr" role="status"><b id="gn">' + n + ' dari 105 pelajaran lulus kuis</b><span class="gbar"><i style="width:' + (n / 105 * 100) + '%"></i></span><small>Kemajuanmu tersimpan di perangkat ini.</small></div>' +
      IX.map(function (L) {
        var c = count(L);
        return '<details class="glev" data-l="' + L.n + '"><summary><span class="sn">' + L.n + '</span><span class="gt"><b>Level ' + L.n + ': ' + esc(L.t) + '</b><span>' + esc(L.d) + '</span></span><small class="gc">' + (c ? c + '/' + L.v.length + ' lulus' : L.v.length + ' pelajaran') + '</small></summary><div class="gls"></div></details>';
      }).join('');
    [].forEach.call(box.querySelectorAll('.glev'), function (d) { d.addEventListener('toggle', function () { if (!d.open) return; one('.glev', d, box); load(+d.dataset.l); }); });
  }
  function one(sel, d, root) { [].forEach.call(root.querySelectorAll(sel + '[open]'), function (o) { if (o !== d) o.open = false; }); }
  function load(l, cb) {
    var host = box.querySelector('.glev[data-l="' + l + '"] .gls');
    if (host.dataset.ok) { if (cb) cb(); return; }
    if (cache[l]) return draw(l, host, cb);
    host.innerHTML = '<p class="mnote">Memuat pelajaran…</p>';
    fetch(BASE + 'data/gratis-' + l + '.json?v=' + (window.SG_GV || 1)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { cache[l] = j; draw(l, host, cb); })
      .catch(function () { host.innerHTML = '<p class="mnote">Pelajaran belum bisa dimuat. Periksa internetmu, lalu <button type="button" class="btn sm">Coba lagi</button></p>'; host.querySelector('button').onclick = function () { load(l, cb); }; });
  }
  function draw(l, host, cb) {
    if (host.dataset.ok) { if (cb) cb(); return; }
    host.dataset.ok = 1;
    host.innerHTML = '<p class="gpick">Pilih pelajaran. Kerjakan berurutan dari Pelajaran 1.</p>' + cache[l].map(function (x, i) {
      var id = l + '-' + (i + 1), v = IX[l - 1].v[i];
      return '<details class="gles' + (lulus(id) ? ' ok' : '') + '" id="gratis-' + id + '"><summary><span class="gno">Pelajaran ' + (i + 1) + '</span><h3>' + esc(x.t) + '</h3><small>' + mm(v[1]) + '</small><span class="gok">Lulus</span></summary><div class="gbd">' +
        '<div class="gyt" style="background:#0E1A5C url(https://i.ytimg.com/vi/' + v[0] + '/mqdefault.jpg) center/cover"><iframe data-src="https://www.youtube.com/embed/' + v[0] + '?rel=0&amp;playsinline=1&amp;hl=id" title="Video Level ' + l + ' Pelajaran ' + (i + 1) + ': ' + esc(x.t) + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
        '<p class="gsum">' + rich(x.s) + '</p>' +
        '<details class="gex"><summary>Penjelasan materi</summary><div><ul>' + x.p.map(function (p) { return '<li>' + rich(p) + '</li>'; }).join('') + '</ul>' +
        (x.e.length ? '<table><tbody>' + x.e.map(function (e) { return '<tr><td lang="en">' + rich(e[0]) + '</td><td>' + rich(e[1]) + '</td></tr>'; }).join('') + '</tbody></table>' : '') + '</div></details>' +
        '<details class="gqz" data-id="' + id + '"><summary>Kuis: ' + x.q.length + ' soal</summary><form novalidate></form></details>' + PRIV + '</div></details>';
    }).join('');
    [].forEach.call(host.querySelectorAll('.gqz'), function (d) { d.addEventListener('toggle', function () { if (d.open && !d.dataset.on) quiz(d); }); });
    [].forEach.call(host.querySelectorAll('.gles'), function (d) { d.addEventListener('toggle', function () { var v = d.querySelector('iframe'); if (d.open) { one('.gles', d, host); if (!v.src) v.src = v.dataset.src; } else if (v.src) v.src = v.dataset.src; }); });
    if (cb) cb();
  }
  function quiz(d) {
    d.dataset.on = 1;
    var id = d.dataset.id, l = +id.split('-')[0], p = +id.split('-')[1], x = cache[l][p - 1], f = d.querySelector('form');
    f.innerHTML = '<p class="mnote">Jawab tanpa melihat penjelasan dulu. Lulus kalau minimal ' + Math.ceil(x.q.length * pass) + ' dari ' + x.q.length + ' benar.</p>' + x.q.map(function (q, i) {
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
      var good = ok / x.q.length >= pass, was = lulus(id), nx = nextOf(l, p), n = nx ? '<a class="btn' + (good ? '' : ' outl') + '" href="#gratis-' + nx[0] + '-' + nx[1] + '">' + (good ? 'Lanjut ke ' : 'Tetap buka ') + (nx[0] === l ? '' : 'Level ' + nx[0] + ' ') + 'Pelajaran ' + nx[1] + '</a>' : '';
      set(id, { ok: good || !!was, s: ok, n: x.q.length });
      f.querySelector('.gact').hidden = true;
      res.innerHTML = '<div class="' + (good ? 'gyes' : 'gnot') + '"><b>' + ok + ' dari ' + x.q.length + ' benar. ' + (good ? 'Kamu lulus!' : 'Belum lulus.') + '</b><p>' + (good ? (nx ? 'Kamu sudah paham materinya. Silakan lanjut.' : 'Kamu sudah menyelesaikan pelajaran terakhir. Selamat!') : 'Jangan lanjut dulu. Tonton ulang video ini dan baca penjelasannya, lalu coba kuisnya lagi. Pelajaran berikutnya memakai materi ini.') + '</p><div class="ans">' +
        (good ? n : '<button type="button" class="btn" data-re="1">Tonton ulang video</button>') + '<button type="button" class="btn outl" data-ag="1">Ulangi kuis</button>' + (good ? '' : n) + '</div></div>';
      var art = document.getElementById('gratis-' + id); if (good) art.classList.add('ok');
      var re = res.querySelector('[data-re]'); if (re) re.onclick = function () { d.open = false; d.dataset.on = ''; art.scrollIntoView(); };
      res.querySelector('[data-ag]').onclick = function () { quiz(d); d.scrollIntoView(); };
      var t = total(), L = IX[l - 1]; box.querySelector('#gn').textContent = t + ' dari 105 pelajaran lulus kuis'; box.querySelector('.gbar i').style.width = (t / 105 * 100) + '%';
      box.querySelector('.glev[data-l="' + l + '"] .gc').textContent = count(L) ? count(L) + '/' + L.v.length + ' lulus' : L.v.length + ' pelajaran';
      res.focus();
    };
  }
  function hash() {
    var m = location.hash.match(/^#gratis-(\d+)-(\d+)$/); if (!m || !IX[m[1] - 1]) return;
    var d = box.querySelector('.glev[data-l="' + (+m[1]) + '"]'); d.open = true;
    load(+m[1], function () { var a = document.getElementById('gratis-' + (+m[1]) + '-' + (+m[2])); if (a) { a.open = true; setTimeout(function () { a.scrollIntoView(); }, 60); } });
  }
  paint(); hash(); window.addEventListener('hashchange', function () { setTimeout(hash, 0); });
})();

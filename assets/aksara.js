/* Stroke data for the writing practice, 109 x 109 box (same as KanjiVG).
   Hangul: strokes and order drawn here, order as in the UNSW Korean course (G. Shin). Arabic (isolated naskh) and Cyrillic (print) drawn here.
   Mandarin: centre lines from hanzi-writer-data / Make Me a Hanzi (Arphic Public License). */
(function (W) {
  // ---------- helpers ----------
  function r1(n) { return Math.round(n * 10) / 10; }
  function smooth(p) {   // Catmull-Rom through the points
    var d = 'M' + p[0].map(r1).join(' '), i;
    for (i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(' '); }
    return d;
  }
  function pts(s) { return s.trim().split(/\s+/).map(function (x) { return x.split(',').map(Number); }); }
  function map(d, f) { return d.replace(/(-?[\d.]+)[ ,](-?[\d.]+)/g, function (_, x, y) { return f(+x, +y).map(r1).join(' '); }); }

  // ---------- Hangul: each letter in a 0-100 box ----------
  var C = {
    'ㄱ': ['M8 12L88 12C88 45 82 72 62 94'], 'ㄴ': ['M14 8L14 86L92 86'], 'ㄷ': ['M10 12L90 12', 'M14 12L14 88L92 88'],
    'ㄹ': ['M10 10L86 10L86 48', 'M12 48L86 48', 'M12 48L12 90L92 90'], 'ㅁ': ['M14 10L14 90', 'M14 10L86 10L86 90', 'M14 90L86 90'],
    'ㅂ': ['M14 8L14 90', 'M86 8L86 90', 'M14 46L86 46', 'M14 90L86 90'], 'ㅅ': ['M50 8C48 45 34 74 8 92', 'M46 44C56 66 72 82 94 92'],
    'ㅇ': ['M50 8C-6 8 -6 92 50 92C106 92 106 8 50 8'], 'ㅈ': ['M12 14L86 14C76 50 46 78 8 92', 'M56 52C66 70 78 82 94 92'],
    'ㅊ': ['M36 4L64 4', 'M12 28L86 28C76 58 46 80 8 94', 'M56 60C66 76 78 86 94 94'], 'ㅋ': ['M8 10L88 10C88 45 82 72 62 94', 'M10 48L82 48'],
    'ㅌ': ['M10 10L90 10', 'M12 49L86 49', 'M12 10L12 90L92 90'], 'ㅍ': ['M8 12L92 12', 'M34 12L34 86', 'M66 12L66 86', 'M6 88L94 88'],
    'ㅎ': ['M36 4L64 4', 'M8 28L92 28', 'M50 44C10 44 10 96 50 96C90 96 90 44 50 44'] };
  var DBL = { 'ㄲ': 'ㄱㄱ', 'ㄸ': 'ㄷㄷ', 'ㅃ': 'ㅂㅂ', 'ㅆ': 'ㅅㅅ', 'ㅉ': 'ㅈㅈ', 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
  var V = {   // vertical vowels in the right column, horizontal ones in the bottom row
    'ㅏ': ['M40 0L40 100', 'M40 48L92 48'], 'ㅐ': ['M20 4L20 96', 'M20 48L72 48', 'M72 0L72 100'], 'ㅑ': ['M40 0L40 100', 'M40 34L92 34', 'M40 62L92 62'], 'ㅒ': ['M20 4L20 96', 'M20 34L72 34', 'M20 62L72 62', 'M72 0L72 100'],
    'ㅓ': ['M10 48L64 48', 'M64 0L64 100'], 'ㅔ': ['M0 48L42 48', 'M42 4L42 96', 'M80 0L80 100'], 'ㅕ': ['M10 34L64 34', 'M10 62L64 62', 'M64 0L64 100'], 'ㅖ': ['M0 34L42 34', 'M0 62L42 62', 'M42 4L42 96', 'M80 0L80 100'], 'ㅣ': ['M56 0L56 100'],
    'ㅗ': ['M50 8L50 70', 'M0 70L100 70'], 'ㅛ': ['M34 8L34 70', 'M66 8L66 70', 'M0 70L100 70'], 'ㅜ': ['M0 30L100 30', 'M50 30L50 100'], 'ㅠ': ['M0 30L100 30', 'M34 30L34 100', 'M66 30L66 100'], 'ㅡ': ['M0 50L100 50'] };
  var MIX = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
  var L1 = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V1 = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', T1 = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  function box(a, x, y, w, h) { return a.map(function (d) { return map(d, function (p, q) { return [x + p * w / 100, y + q * h / 100]; }); }); }
  function cons(c, x, y, w, h) { var t = DBL[c]; return t ? cons(t[0], x, y, w * .46, h).concat(cons(t[1], x + w * .54, y, w * .46, h)) : box(C[c], x, y, w, h); }
  function parts(ch) { var n = ch.charCodeAt(0) - 0xAC00; return [L1[Math.floor(n / 588)], V1[Math.floor(n % 588 / 28)], T1[n % 28].trim()]; }
  function hangul(ch) {
    var p = parts(ch), l = p[0], v = p[1], t = p[2], H = t ? 52 : 86, o, tv = 'ㅐㅒㅔㅖ'.indexOf(v) >= 0;
    if (MIX[v]) { var a = MIX[v][0], b = MIX[v][1], tw = 'ㅐㅔ'.indexOf(b) >= 0, w = tw ? 46 : 52; o = cons(l, 16, 13, w - 6, H * .46).concat(box(V[a], 10, 13 + H * .52, w + 6, H * (t ? .46 : .44)), box(V[b], tw ? 68 : 70, 10, tw ? 32 : 28, t ? H + 4 : H + 4)); }
    else if ('ㅗㅛㅜㅠㅡ'.indexOf(v) >= 0) o = cons(l, 30, t ? 9 : 13, 50, t ? 26 : 40).concat(box(V[v], 10, t ? 37 : 58, 89, t ? 26 : 38));
    else o = cons(l, 12, t ? 14 : 24, tv ? 44 : 48, t ? 40 : 54).concat(box(V[v], tv ? 60 : 64, 10, tv ? 40 : 34, H + (t ? 0 : 4)));
    return t ? o.concat(cons(t, 28, 69, 58, 30)) : o;
  }

  // ---------- Arabic, isolated naskh; dots last ----------
  var BA = '94,40 95,54 86,64 68,69 48,70 28,67 16,58 15,42', HA = '30,38 44,29 60,33 78,33 58,40 40,52 32,68 40,86 60,95 82,90', SIN = '96,40 95,53 87,58 80,52 79,42 78,53 71,58 64,52 63,40 63,60 58,78 42,87 24,82 15,68 18,52', SAD = '50,62 62,46 78,36 92,42 92,55 78,62 52,62 48,50 50,66 44,82 30,88 17,80 13,64 17,52', TA = '42,66 56,50 72,41 86,46 87,58 74,66 50,68 20,68', AIN = '74,30 62,22 48,28 45,40 56,47 72,43 50,52 36,66 38,84 54,95 78,91', DAL = '58,30 70,44 75,60 66,70 48,72 34,67', RA = '66,40 69,56 62,72 48,84 32,90', AR = {
    'ا': ['54,14 54,92'], 'ب': [BA, 54, 88], 'ت': [BA, 64, 36, 46, 36], 'ث': [BA, 64, 40, 46, 40, 55, 26], 'ج': [HA, 60, 68], 'ح': [HA], 'خ': [HA, 54, 14], 'د': [DAL], 'ذ': [DAL, 54, 14], 'ر': [RA], 'ز': [RA, 63, 22],
    'س': [SIN], 'ش': [SIN, 80, 26, 62, 26, 71, 13], 'ص': [SAD], 'ض': [SAD, 76, 20], 'ط': ['40,14 42,64', TA], 'ظ': ['40,14 42,64', TA, 66, 26], 'ع': [AIN], 'غ': [AIN, 58, 7],
    'ف': ['89,44 77,48 69,41 75,31 85,32 90,44 91,57 82,66 62,69 38,69 20,64 13,52 15,42', 78, 14], 'ق': ['80,46 68,50 60,42 66,32 76,34 81,47 82,64 72,84 52,92 32,86 23,70 26,52', 78, 17, 62, 17],
    'ك': ['84,14 85,40 84,60 74,70 52,72 28,70 18,60 19,46', '60,30 46,36 57,44 42,52'], 'ل': ['74,12 74,40 74,64 66,82 48,90 30,82 24,66 27,50'], 'م': ['46,46 54,35 65,36 75,48 58,50 44,56 39,74 38,98'],
    'ن': ['84,40 88,58 80,76 60,86 38,82 24,68 24,46', 55, 42], 'ه': ['50,30 66,42 74,58 66,72 50,75 38,66 40,50 54,34'], 'و': ['72,48 60,52 51,44 56,34 67,35 73,48 72,64 60,80 42,88 28,88'], 'ي': ['88,42 78,29 63,31 60,43 74,51 85,60 76,75 52,81 28,74 18,60 22,44', 62, 98, 46, 98],
    'ء': ['68,44 56,34 44,42 48,54 68,56 40,68'], 'ة': ['50,38 66,50 74,64 66,78 50,81 38,72 40,57 54,42', 62, 22, 46, 22] };
  function arab(ch) { var a = AR[ch], o = [], i; if (!a) return null; for (i = 0; i < a.length; i++) if (typeof a[i] === 'string') o.push(smooth(pts(a[i]))); else { o.push('M' + (a[i] + 1) + ' ' + a[i + 1] + 'L' + (a[i] - 1) + ' ' + a[i + 1]); i++; } return o; }
  var ALIAS = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و', 'ئ': 'ي', 'ى': 'ي' };

  // ---------- Cyrillic, print ----------
  var RU = {
    'А': 'M54 16L24 92|M54 16L84 92|M35 64L73 64', 'Б': 'M32 16L32 92|M32 16L78 16|M32 52L56 52C86 52 86 92 56 92L32 92', 'В': 'M32 16L32 92|M32 16L54 16C80 16 80 52 54 52L32 52|M32 52L58 52C88 52 88 92 58 92L32 92', 'Г': 'M32 16L32 92|M32 16L78 16',
    'Д': 'M42 18C42 50 38 66 28 78|M42 18L74 18L74 78|M20 78L88 78|M20 78L20 94|M88 78L88 94', 'Е': 'M34 16L34 92|M34 16L78 16|M34 53L72 53|M34 92L78 92', 'Ё': 'M34 18L34 92|M34 18L78 18|M34 54L72 54|M34 92L78 92|M44 6L46 6|M66 6L68 6',
    'Ж': 'M54 16L54 92|M24 16L54 54|M54 54L22 92|M84 16L54 54|M54 54L86 92', 'З': 'M28 26C40 10 78 12 76 34C75 50 60 53 48 53C66 53 82 58 82 74C82 96 40 98 26 80', 'И': 'M28 16L28 92|M28 92L80 16|M80 16L80 92', 'Й': 'M28 20L28 92|M28 92L80 20|M80 20L80 92|M42 4C46 13 62 13 66 4',
    'К': 'M32 16L32 92|M80 16L32 56|M46 45L84 92', 'Л': 'M42 16C42 56 40 88 22 92|M42 16L80 16L80 92', 'М': 'M24 16L24 92|M24 16L54 70L84 16|M84 16L84 92', 'Н': 'M28 16L28 92|M80 16L80 92|M28 54L80 54', 'О': 'M54 16C14 16 14 92 54 92C94 92 94 16 54 16', 'П': 'M28 16L28 92|M28 16L80 16L80 92',
    'Р': 'M34 16L34 92|M34 16L56 16C86 16 86 58 56 58L34 58', 'С': 'M82 32C64 6 20 14 20 54C20 94 64 102 82 76', 'Т': 'M24 16L84 16|M54 16L54 92', 'У': 'M26 16L54 62|M82 16L54 62C46 80 40 92 26 90', 'Ф': 'M54 10L54 98|M54 26C12 26 12 76 54 76|M54 26C96 26 96 76 54 76', 'Х': 'M26 16L82 92|M82 16L26 92',
    'Ц': 'M26 16L26 82|M74 16L74 82|M26 82L86 82L86 96', 'Ч': 'M28 16L28 40C28 60 50 62 78 52|M78 16L78 92', 'Ш': 'M20 16L20 92|M54 16L54 92|M88 16L88 92|M20 92L88 92', 'Щ': 'M18 16L18 82|M48 16L48 82|M78 16L78 82|M18 82L90 82L90 96', 'Ъ': 'M18 16L40 16L40 92|M40 50L62 50C92 50 92 92 62 92L40 92',
    'Ы': 'M24 16L24 92|M24 50L42 50C66 50 66 92 42 92L24 92|M84 16L84 92', 'Ь': 'M34 16L34 92|M34 50L58 50C88 50 88 92 58 92L34 92', 'Э': 'M26 30C44 8 86 16 86 54C86 92 44 100 26 78|M44 54L86 54', 'Ю': 'M22 16L22 92|M22 54L42 54|M64 16C36 16 36 92 64 92C94 92 94 16 64 16', 'Я': 'M76 16L76 92|M76 16L52 16C22 16 22 56 52 56L76 56|M52 56L26 92',
    'а': 'M74 56C62 36 30 40 30 66C30 92 62 98 74 78|M74 42L74 92', 'б': 'M74 18C44 20 32 36 32 66C32 98 80 100 80 68C80 42 40 42 33 64', 'е': 'M32 66L78 66C78 36 32 34 32 68C32 96 64 98 78 84', 'ё': 'M32 66L78 66C78 36 32 34 32 68C32 96 64 98 78 84|M44 26L46 26|M64 26L66 26', 'р': 'M34 42L34 106|M34 54C46 34 82 38 82 66C82 94 46 98 34 80',
    'у': 'M30 42L54 86|M80 42L54 86C46 102 40 106 30 104', 'ф': 'M54 20L54 106|M54 46C20 36 20 96 54 88|M54 46C88 36 88 96 54 88', 'й': 'M34 42L34 92|M34 92L74 42|M74 42L74 92|M44 24C47 33 61 33 64 24' };
  function rus(ch) {
    if (RU[ch]) return RU[ch].split('|');
    var u = RU[ch.toUpperCase()]; if (!u) return null;
    return u.split('|').map(function (d) { return map(d, function (x, y) { return [54 + (x - 54) * .74, 92 - (92 - y) * .66]; }); });
  }

  // ---------- which characters a lesson practises ----------
  var HAN = /[\u4e00-\u9fff]/, HANG = /[\uac00-\ud7a3]/;
  function letters(code, L) {
    var k = code.slice(0, 2), K = L.kana || [], a = [], b = [], voc = L.vocab.map(function (v) { return v.plain; }).join(''), hd = K.map(function (x) { return x.k; }).join('');
    function put(t, c) { if (a.indexOf(c) < 0 && b.indexOf(c) < 0) t.push(c); }
    if (k === 'jp') Array.from(hd + voc).forEach(function (c) { if (HAN.test(c)) put(a, c); else if (/[\u3041-\u3096\u30a1-\u30fa]/.test(c)) put(b, c); });
    else if (k === 'zh') Array.from(hd + voc).forEach(function (c) { if (HAN.test(c)) put(a, c); });
    else if (k === 'ko') Array.from(hd + voc).forEach(function (c) { if (HANG.test(c)) put(a, c); });
    else if (k === 'ru') { Array.from(hd).forEach(function (c) { if (!RU[c.toUpperCase()]) return; put(a, c.toUpperCase()); put(a, c.toLowerCase()); }); Array.from(voc.toLowerCase()).forEach(function (c) { if (RU[c.toUpperCase()]) put(b, c); }); return a.concat(b).slice(0, 40); }
    else if (k === 'ar') Array.from(hd + voc).forEach(function (c) { c = ALIAS[c] || c; if (AR[c]) put(a, c); });
    return (k === 'jp' && K.length ? b.concat(a) : a.concat(b)).slice(0, 40);
  }

  // ---------- strokes ----------
  var kept = {}, shard = {};
  function hanzi(j) { return j.medians.map(function (m) { return smooth(m.map(function (p) { return [3 + p[0] * 103 / 1024, 3 + (900 - p[1]) * 103 / 1024]; })); }); }
  function load(k, n) { var f = k + n; if (!shard[f]) { shard[f] = fetch((W.SG_BASE || '') + 'data/goresan/' + f + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); shard[f].catch(function () { delete shard[f]; }); } return shard[f]; }
  function strokes(code, ch) {
    var k = code.slice(0, 2), id = k + ch;
    if (!kept[id]) kept[id] = k === 'ko' ? Promise.resolve(hangul(ch)) : k === 'ar' ? Promise.resolve(arab(ch)) : k === 'ru' ? Promise.resolve(rus(ch))
      : load(k, ch.codePointAt(0) % 16).then(function (o) { if (!o[ch]) throw 0; return k === 'zh' ? hanzi({ medians: o[ch] }) : o[ch]; });
    kept[id].catch(function () { delete kept[id]; });
    return kept[id];
  }
  /** is the vocabulary word written with this letter? */
  function uses(code, word, ch) { var w = code.slice(0, 2) === 'ar' ? Array.from(word).map(function (c) { return ALIAS[c] || c; }).join('') : word.toLowerCase(); return w.indexOf(ch.toLowerCase()) >= 0; }
  W.Aksara = { has: function (code) { return /^(jp|zh|ko|ru|ar)/.test(code); }, letters: letters, strokes: strokes, uses: uses, parts: parts, local: { hangul: hangul, arab: arab, rus: rus, AR: Object.keys(AR) } };
})(typeof window === 'undefined' ? globalThis : window);

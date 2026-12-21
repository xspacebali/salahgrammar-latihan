/**
 * salahgrammar latihan – access codes for the online practice books (Google Apps Script, bound to a Google Sheet)
 *
 * 1. Lynk.id emails a "Sales notification" for every order.
 *    processLynkOrders() runs every 5 minutes, finds orders for the books in BOOKS,
 *    creates one code per book (a bundle gives one code per book in it) and emails the codes.
 * 2. The practice site (latihan.bahasalittleproject.com, GitHub Pages) sends {action:'open', code, device}.
 *    A valid code returns the book content. The content is never in the public site.
 *    One code = MAX_DEVICES devices. EXPIRE_DAYS = 365: access ends 12 months after first use.
 * 3. Everything is logged in the "Codes" sheet. Reset a buyer's devices with resetDevices('JP1-XXXX-XXXX').
 *
 * Setup: see SETUP.md.
 */

var BOOKS = {
  JP1: { match: 'Bahasa Jepang Dasar', file: 'latihan-jp1-content.json', title: 'Bahasa Jepang Dasar' }
  // JP2: { match: 'Bahasa Jepang Menengah', file: 'latihan-jp2-content.json', title: 'Bahasa Jepang Menengah' },
  // JP3: { match: 'Bahasa Jepang Lanjut', file: 'latihan-jp3-content.json', title: 'Bahasa Jepang Lanjut' }
};
// Lynk bundle names -> the book codes they contain
var BUNDLES = {
  'Paket Bahasa Jepang': ['JP1', 'JP2', 'JP3']
};
var SITE_URL = 'https://latihan.bahasalittleproject.com/';
var MAX_DEVICES = 2;
var EXPIRE_DAYS = 365;          // 12 months from first use (0 = lifetime)
var DONE_LABEL = 'Lynk/latihan-terkirim';
var SENDER_NAME = 'Salah Grammar';

var HEAD = ['code', 'book', 'source', 'status', 'devices', 'first_used', 'last_used', 'buyer_email', 'trx_id', 'created', 'emailed', 'note'];
var C = { code: 0, book: 1, source: 2, status: 3, devices: 4, first: 5, last: 6, email: 7, trx: 8, created: 9, emailed: 10, note: 11 };

function doGet() {
  return ContentService.createTextOutput('salahgrammar latihan server is running.');
}

function doPost(e) {
  var req = {};
  try { req = JSON.parse(e.postData.contents); } catch (x) {}
  var out;
  try {
    out = req.action === 'open' ? open_(req) : { ok: false, error: 'action' };
  } catch (err) {
    console.error(err);
    out = { ok: false, error: 'server' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------- sheet ----------------
function sheet_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Codes');
  if (!sh) {
    sh = ss.insertSheet('Codes');
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}
function findRow_(data, col, value) {
  var v = String(value).trim().toUpperCase();
  if (!v) return -1;
  for (var i = 1; i < data.length; i++) if (String(data[i][col]).trim().toUpperCase() === v) return i;
  return -1;
}
function newCode_(book) {
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 8; i++) s += abc.charAt(Math.floor(Math.random() * abc.length));
  return book + '-' + s.slice(0, 4) + '-' + s.slice(4);
}

// ---------------- site call ----------------
function open_(req) {
  var code = String(req.code || '').trim().toUpperCase();
  var dev = String(req.device || '').slice(0, 60);
  if (!code || code.length > 40 || !dev) return { ok: false, error: 'invalid' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_();
    var data = sh.getDataRange().getValues();
    var row = findRow_(data, C.code, code);
    if (row < 0) return { ok: false, error: 'invalid' };
    var r = data[row], status = String(r[C.status]), book = String(r[C.book]).toUpperCase();
    if (!BOOKS[book]) return { ok: false, error: 'invalid' };
    if (status === 'disabled') return { ok: false, error: 'disabled' };
    var now = new Date();
    if (status !== 'creator') {
      if (EXPIRE_DAYS && r[C.first] && (now - new Date(r[C.first])) / 864e5 > EXPIRE_DAYS) return { ok: false, error: 'expired' };
      var devs = String(r[C.devices] || '').split(',').filter(String);
      if (devs.indexOf(dev) < 0) {
        if (devs.length >= MAX_DEVICES) return { ok: false, error: 'devices' };
        devs.push(dev);
        sh.getRange(row + 1, C.devices + 1).setValue(devs.join(','));
      }
      if (!r[C.first]) sh.getRange(row + 1, C.first + 1).setValue(now);
      if (status === 'unused') sh.getRange(row + 1, C.status + 1).setValue('active');
    }
    sh.getRange(row + 1, C.last + 1).setValue(now);
    var out = { ok: true, book: book.toLowerCase() };
    if (!req.light) out.content = content_(book);
    return out;
  } finally {
    lock.releaseLock();
  }
}

var cache_ = {};
function content_(book) {
  if (cache_[book]) return cache_[book];
  var files = DriveApp.getFilesByName(BOOKS[book].file);
  if (!files.hasNext()) throw new Error('Content file not found in Drive: ' + BOOKS[book].file);
  cache_[book] = JSON.parse(files.next().getBlob().getDataAsString());
  return cache_[book];
}

// ---------------- Lynk orders -> codes by email ----------------
function processLynkOrders() {
  var label = GmailApp.getUserLabelByName(DONE_LABEL) || GmailApp.createLabel(DONE_LABEL);
  var names = Object.keys(BOOKS).map(function (b) { return '"' + BOOKS[b].match + '"'; }).concat(Object.keys(BUNDLES).map(function (n) { return '"' + n + '"'; }));
  var q = 'from:notification@lynk.id subject:"Sales notification" {' + names.join(' ') + '} -label:' + DONE_LABEL.replace('/', '-') + ' newer_than:14d';
  var threads = GmailApp.search(q, 0, 30);
  if (!threads.length) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = sheet_();
    threads.forEach(function (th) {
      th.getMessages().forEach(function (m) {
        var order = parseOrder_(m.getPlainBody() || '');
        if (!order) return;
        var data = sh.getDataRange().getValues();
        if (findRow_(data, C.trx, order.trx) >= 0) return; // already done
        var now = new Date(), made = [];
        order.books.forEach(function (b) {
          var c = newCode_(b);
          sh.appendRow([c, b, 'lynk', 'unused', '', '', '', order.email, order.trx, now, '', '']);
          made.push({ code: c, book: b });
        });
        if (!made.length) return;
        sendCodes_(order.email, made);
        var last = sh.getLastRow();
        sh.getRange(last - made.length + 1, C.emailed + 1, made.length, 1).setValue(new Date());
      });
      th.addLabel(label);
    });
  } finally {
    lock.releaseLock();
  }
}

/** Reads a Lynk "Sales notification" email. Returns {email, trx, books:[...]} or null. */
function parseOrder_(body) {
  var t = body.replace(/\r/g, '');
  var em = t.match(/Order from[\s,]*([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})/);
  var trx = t.match(/TRX ID:\s*([A-Za-z0-9]+)/);
  if (!em || !trx) return null;
  var books = [];
  function qtyOf(name) {
    var n = 0, re = new RegExp(escapeRe_(name) + '[^\\n]*?(\\d+)\\s*x\\s*Rp', 'gi'), mm;
    while ((mm = re.exec(t))) n += Number(mm[1]) || 1;
    if (!n && t.indexOf(name) >= 0) n = 1;
    return Math.min(n, 20);
  }
  Object.keys(BUNDLES).forEach(function (name) {
    var n = qtyOf(name);
    for (var i = 0; i < n; i++) BUNDLES[name].forEach(function (b) { if (BOOKS[b]) books.push(b); });
    if (n) t = t.split(name).join('');   // so the bundle line is not counted again as a single book
  });
  Object.keys(BOOKS).forEach(function (b) {
    var n = qtyOf(BOOKS[b].match);
    for (var i = 0; i < n; i++) books.push(b);
  });
  if (!books.length) return null;
  return { email: em[1].toLowerCase(), trx: trx[1], books: books };
}
function escapeRe_(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function sendCodes_(to, made) {
  var many = made.length > 1;
  var subject = 'Kode akses latihan online salahgrammar';
  var lines = made.map(function (x) { return BOOKS[x.book].title + ': ' + x.code; }).join('\n');
  var plain =
    'Halo,\n\nTerima kasih sudah membeli buku salahgrammar.\n\n' + (many ? 'Kode akses Anda:\n' : 'Kode akses Anda:\n') + lines + '\n\n' +
    'Cara mulai:\n1. Buka ' + SITE_URL + '\n2. Klik "Masukkan kode", ketik kode di atas, lalu klik Buka.\n\n' +
    'Isi latihan online: kosakata dengan audio, percakapan, latihan soal dengan nilai langsung, dikte, dan sertifikat setelah semua pelajaran selesai.\n\n' +
    'Penting:\n- Satu kode untuk ' + MAX_DEVICES + ' perangkat (misalnya HP dan laptop). Jangan pakai mode penyamaran.\n' +
    '- Akses latihan online berlaku 12 bulan sejak kode pertama kali dipakai. Buku PDF tetap milik Anda selamanya.\n' +
    '- Kode, buku, dan audio hanya untuk Anda. Dilarang dibagikan atau dijual ulang.\n\n' +
    'Hasil terbaik: belajar dengan buku ini sambil ikut kelas privat salahgrammar.\n' +
    'Ada kendala? DM Instagram @xspacebali atau TikTok @salahgrammar.\n\nSalam,\nSalah Grammar';
  var html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0E1A5C;max-width:560px">' +
    '<p>Halo,</p><p>Terima kasih sudah membeli buku <b>salahgrammar</b>.</p><p style="margin:18px 0 6px">Kode akses Anda:</p>' +
    made.map(function (x) { return '<div style="margin:6px 0"><div style="font-size:13px;color:#5B6386">' + BOOKS[x.book].title + '</div><div style="font:700 22px monospace;letter-spacing:2px;background:#FFD23F;color:#0E1A5C;display:inline-block;padding:8px 14px;border-radius:8px">' + x.code + '</div></div>'; }).join('') +
    '<p style="margin-top:18px"><b>Cara mulai:</b><br>1. Buka <a href="' + SITE_URL + '">' + SITE_URL.replace('https://', '').replace(/\/$/, '') + '</a><br>2. Klik <b>Masukkan kode</b>, ketik kode di atas, lalu klik <b>Buka</b>.</p>' +
    '<p>Isi latihan online: kosakata dengan audio, percakapan, latihan soal dengan nilai langsung, dikte, dan sertifikat setelah semua pelajaran selesai.</p>' +
    '<p><b>Penting:</b><br>• Satu kode untuk ' + MAX_DEVICES + ' perangkat (misalnya HP dan laptop). Jangan pakai mode penyamaran.<br>• Akses latihan online berlaku 12 bulan sejak kode pertama kali dipakai. Buku PDF tetap milik Anda selamanya.<br>• Kode, buku, dan audio hanya untuk Anda. Dilarang dibagikan atau dijual ulang.</p>' +
    '<p>Hasil terbaik: belajar dengan buku ini sambil ikut <b>kelas privat salahgrammar</b>.</p>' +
    '<p>Ada kendala? DM Instagram <b>@xspacebali</b> atau TikTok <b>@salahgrammar</b>.</p><p>Salam,<br>Salah Grammar</p></div>';
  GmailApp.sendEmail(to, subject, plain, { htmlBody: html, name: SENDER_NAME });
}

// ---------------- run these from the editor ----------------
/** Run once: creates the 5-minute trigger that checks Lynk orders. */
function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'processLynkOrders') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('processLynkOrders').timeBased().everyMinutes(5).create();
  console.log('Trigger set: processLynkOrders every 5 minutes.');
}

/** Your own reusable code for each book (no device limit). */
function makeCreatorCodes() {
  var sh = sheet_();
  Object.keys(BOOKS).forEach(function (b) {
    var c = b + '-ADMIN-' + Utilities.getUuid().slice(0, 4).toUpperCase();
    sh.appendRow([c, b, 'manual', 'creator', '', '', '', '', '', new Date(), '', 'creator']);
    console.log('Creator code ' + b + ': ' + c);
  });
}

/** 5 codes for the first book in BOOKS, for giveaways or manual sales (not emailed). */
function makeFreeCodes() {
  var sh = sheet_(), now = new Date(), b = Object.keys(BOOKS)[0];
  for (var i = 0; i < 5; i++) sh.appendRow([newCode_(b), b, 'manual', 'unused', '', '', '', '', '', now, '', 'manual']);
  console.log('5 codes added to the sheet for ' + b + '.');
}

/** A buyer changed phones: clears the devices of one code. Edit the code below, then run. */
function resetDevices() {
  var code = 'JP1-XXXX-XXXX';
  var sh = sheet_(), data = sh.getDataRange().getValues(), row = findRow_(data, C.code, code);
  if (row < 0) { console.log('Code not found: ' + code); return; }
  sh.getRange(row + 1, C.devices + 1).setValue('');
  console.log('Devices cleared for ' + code);
}

/** Checks the setup and tests the Lynk email reader on samples. Sends nothing. */
function checkSetup() {
  sheet_();
  Object.keys(BOOKS).forEach(function (b) {
    var c = content_(b);
    console.log(b + ' content OK: ' + c.lessons.length + ' lessons');
  });
  var s1 = 'Yaay, You Have New Order!\nOrder from ,\nbuyer@example.com\nITEMS\nBahasa Jepang Dasar 1x Rp 99.000\nTotal Order\nRp 99,000\nTRX ID: abc123def';
  var s2 = 'Order from ,\nbuyer@example.com\nITEMS\nPaket Bahasa Jepang 1x Rp 320.000\nTRX ID: xyz789';
  console.log('Parser test (book): ' + JSON.stringify(parseOrder_(s1)));
  console.log('Parser test (bundle): ' + JSON.stringify(parseOrder_(s2)));
  console.log('Triggers: ' + ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); }).join(', '));
}

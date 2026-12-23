/* "Kenalan dulu": the opening of every language, shown before lesson 1. One drawn animation (SVG + CSS, no paid voice or video) and five short steps.
   Clips come from the book itself (audio/<book>/<id>.mp3); a few extra words are in audio/kenal/. */
(function () {
  'use strict';
  var S = {};
  // ---------- drawings ----------
  function person(o) {   // walking figure, feet on y=0, about 150 high
    return '<g class="kn-p"><g class="kn-leg a"><rect x="-13" y="-52" width="12" height="50" rx="5" fill="' + o.leg + '"/><path d="M-14-6h16a4 4 0 0 1 4 6h-20z" fill="#22264A"/></g><g class="kn-leg b"><rect x="1" y="-52" width="12" height="50" rx="5" fill="' + o.leg + '"/><path d="M0-6h16a4 4 0 0 1 4 6H0z" fill="#22264A"/></g>' +
      '<g class="kn-up"><path d="M-22-96q-14 4-13 24v22q0 6 7 6h10z" fill="' + o.bag + '"/>' + (o.long ? '<path d="M-19-128q-9 26-3 44h26v-44z" fill="#2A1A17"/>' : '') +
      '<path d="M-20-50v-34q0-18 18-18h4q18 0 18 18v34z" fill="' + o.top + '"/><rect x="-5" y="-112" width="11" height="14" fill="#C98B63"/><circle cx="1" cy="-126" r="18" fill="#D69A70"/><path d="M-18-124q-2-24 20-24 18 0 18 17-10-3-16-9-4 9-14 10-4 2-4 9z" fill="#2A1A17"/><circle cx="11" cy="-125" r="2.1" fill="#22264A"/><path d="M8-116q4 3 8 0" fill="none" stroke="#22264A" stroke-width="2" stroke-linecap="round"/>' +
      '<g class="kn-arm"><rect x="-5" y="-94" width="11" height="42" rx="5.5" fill="' + o.top + '"/><circle cx=".5" cy="-50" r="6" fill="#D69A70"/></g></g></g>';
  }
  function tree(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-4" y="-34" width="8" height="34" fill="#8A6246"/><circle cy="-58" r="30" fill="' + c + '"/><circle cx="-18" cy="-44" r="20" fill="' + c + '"/><circle cx="18" cy="-44" r="20" fill="' + c + '"/></g>'; }
  function facade(x, w, h, c, roof) {
    var s = '<g transform="translate(' + x + ' 330)"><rect y="' + -h + '" width="' + w + '" height="' + h + '" fill="' + c + '"/><path d="M-4 ' + -h + 'l12-34h' + (w - 16) + 'l12 34z" fill="' + roof + '"/>';
    for (var r = 0; r < 2; r++) for (var i = 0; i * 44 + 18 < w - 20; i++) s += '<rect x="' + (i * 44 + 16) + '" y="' + (-h + 18 + r * 58) + '" width="22" height="38" rx="2" fill="#6F86B8"/><path d="M' + (i * 44 + 12) + ' ' + (-h + 56 + r * 58) + 'h30" stroke="#22264A" stroke-width="3"/>';
    return s + '</g>';
  }
  function gable(x, c, k) {
    var w = 76, h = [170, 196, 158, 184, 172, 200, 164, 188][k % 8];
    var top = [['M0 0V-14h14v-14h12v-14h24v14h12v14h14V0z'], ['M0 0L38-46 76 0z'], ['M0 0q6-34 24-36 0-18 14-18t14 18q18 2 24 36z']][k % 3];
    var s = '<g transform="translate(' + x + ' 300)"><path transform="translate(0 ' + -h + ')" d="' + top + '" fill="' + c + '"/><rect y="' + -h + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
    for (var r = 0; r < 3; r++) for (var i = 0; i < 2; i++) s += '<rect x="' + (12 + i * 30) + '" y="' + (-h + 12 + r * 44) + '" width="22" height="32" fill="#fff"/><rect x="' + (14 + i * 30) + '" y="' + (-h + 14 + r * 44) + '" width="18" height="28" fill="#4B6590"/>';
    return s + '<rect x="28" y="-34" width="20" height="34" fill="#22264A"/></g>';
  }
  var ART = {
    ru: '<rect width="960" height="420" fill="#D6EAFB"/><circle cx="96" cy="70" r="28" fill="#FFF3C4"/><g class="kn-cloud" fill="#fff"><ellipse cx="250" cy="58" rx="56" ry="16"/><ellipse cx="290" cy="46" rx="34" ry="16"/></g><path d="M0 330V300h960v30z" fill="#C7D8EA"/><rect x="96" y="120" width="16" height="210" fill="#fff"/><path d="M93 120l11-50 11 50z" fill="#1CA7B8"/><rect x="92" y="176" width="24" height="6" fill="#BFD4E6"/><rect x="146" y="120" width="16" height="210" fill="#fff"/><path d="M143 120l11-50 11 50z" fill="#1CA7B8"/><rect x="142" y="176" width="24" height="6" fill="#BFD4E6"/><rect x="310" y="120" width="16" height="210" fill="#fff"/><path d="M307 120l11-50 11 50z" fill="#1CA7B8"/><rect x="306" y="176" width="24" height="6" fill="#BFD4E6"/><rect x="360" y="120" width="16" height="210" fill="#fff"/><path d="M357 120l11-50 11 50z" fill="#1CA7B8"/><rect x="356" y="176" width="24" height="6" fill="#BFD4E6"/><rect x="150" y="226" width="172" height="104" fill="#F4F9FD"/><path d="M172 226q0-84 64-104 64 20 64 104z" fill="#1CA7B8"/><path d="M236 122v-20" stroke="#D9A400" stroke-width="4"/><path d="M212 330v-46q0-26 24-34 24 8 24 34v46z" fill="#4B6590"/><g fill="#8FB4D3"><rect x="164" y="256" width="18" height="38" rx="9"/><rect x="290" y="256" width="18" height="38" rx="9"/></g><rect x="471" y="210" width="58" height="120" fill="#fff"/><rect x="471" y="210" width="58" height="10" fill="#D5E3F0"/><rect x="494" y="236" width="12" height="34" rx="6" fill="#4B6590"/><g transform="translate(500 210)"><path d="M-24 0q-29-28 24-55 53 27 24 55z" fill="#1B63B8"/><path d="M0 -53v-22M-7 -67h14" stroke="#D9A400" stroke-width="4" stroke-linecap="round"/></g><rect x="611" y="210" width="58" height="120" fill="#fff"/><rect x="611" y="210" width="58" height="10" fill="#D5E3F0"/><rect x="634" y="236" width="12" height="34" rx="6" fill="#4B6590"/><g transform="translate(640 210)"><path d="M-24 0q-29-28 24-55 53 27 24 55z" fill="#1B63B8"/><path d="M0 -53v-22M-7 -67h14" stroke="#D9A400" stroke-width="4" stroke-linecap="round"/></g><rect x="533" y="172" width="74" height="158" fill="#fff"/><rect x="533" y="172" width="74" height="10" fill="#D5E3F0"/><rect x="564" y="198" width="12" height="34" rx="6" fill="#4B6590"/><g transform="translate(570 172)"><path d="M-31 0q-37-36 31-70 68 34 31 70z" fill="#E0AE1B"/><path d="M0 -68v-22M-7 -82h14" stroke="#D9A400" stroke-width="4" stroke-linecap="round"/></g><rect x="462" y="262" width="216" height="68" fill="#fff"/><path d="M550 330v-34q0-20 20-20t20 20v34z" fill="#7A4B2E"/><g><rect x="760" y="236" width="150" height="94" fill="#A8623A"/><g stroke="#8A4E2B" stroke-width="3"><path d="M760 254h150M760 272h150M760 290h150M760 308h150"/></g><path d="M742 240l93-62 93 62z" fill="#fff"/><path d="M752 240l83-54 83 54z" fill="#7A4B2E"/><path d="M742 240l93-62 93 62-10 0-83-52-83 52z" fill="#fff"/><rect x="784" y="262" width="34" height="34" fill="#FFE59A" stroke="#fff" stroke-width="5"/><rect x="852" y="262" width="34" height="34" fill="#FFE59A" stroke="#fff" stroke-width="5"/></g><path d="M0 330q240-14 480 0t480 0v90H0z" fill="#F5FAFF"/><path d="M0 352q240 12 480 0t480 0" stroke="#DCE9F5" stroke-width="4" fill="none"/><g class="kn-snow" fill="#fff"><circle cx="249" cy="-90" r="3"/><circle cx="746" cy="5" r="4"/><circle cx="166" cy="-308" r="3"/><circle cx="28" cy="11" r="5"/><circle cx="947" cy="-104" r="3"/><circle cx="235" cy="132" r="5"/><circle cx="376" cy="-117" r="3"/><circle cx="854" cy="-292" r="4"/><circle cx="227" cy="-374" r="5"/><circle cx="834" cy="-134" r="4"/><circle cx="206" cy="-232" r="4"/><circle cx="304" cy="242" r="5"/><circle cx="883" cy="-19" r="3"/><circle cx="873" cy="220" r="4"/><circle cx="695" cy="-3" r="5"/><circle cx="262" cy="-218" r="3"/><circle cx="492" cy="-114" r="3"/><circle cx="845" cy="160" r="4"/><circle cx="15" cy="-102" r="5"/><circle cx="729" cy="-81" r="5"/><circle cx="207" cy="23" r="4"/><circle cx="621" cy="-105" r="4"/><circle cx="470" cy="-235" r="3"/><circle cx="320" cy="-135" r="3"/><circle cx="91" cy="-353" r="4"/><circle cx="649" cy="-113" r="5"/><circle cx="555" cy="263" r="4"/><circle cx="725" cy="-49" r="3"/><circle cx="697" cy="-200" r="3"/><circle cx="430" cy="-193" r="5"/><circle cx="655" cy="51" r="4"/><circle cx="196" cy="-36" r="4"/><circle cx="772" cy="202" r="4"/><circle cx="657" cy="171" r="3"/><circle cx="934" cy="-69" r="3"/><circle cx="867" cy="-337" r="5"/><circle cx="242" cy="-116" r="5"/><circle cx="638" cy="-157" r="3"/><circle cx="347" cy="-219" r="4"/><circle cx="478" cy="-374" r="3"/><circle cx="373" cy="314" r="3"/><circle cx="925" cy="-108" r="5"/><circle cx="699" cy="-66" r="3"/><circle cx="338" cy="-105" r="4"/><circle cx="164" cy="393" r="5"/><circle cx="428" cy="235" r="5"/><circle cx="845" cy="-321" r="4"/><circle cx="640" cy="-204" r="4"/><circle cx="307" cy="-261" r="4"/><circle cx="398" cy="213" r="3"/><circle cx="347" cy="186" r="3"/><circle cx="380" cy="-355" r="4"/><circle cx="181" cy="-27" r="4"/><circle cx="305" cy="185" r="3"/><circle cx="457" cy="-188" r="4"/><circle cx="946" cy="-188" r="3"/></g>',
    fr: '<rect width="960" height="420" fill="#DCEBFF"/><circle cx="820" cy="70" r="34" fill="#FFD966"/><g fill="#A9BBDD"><path d="M470 330q34-96 40-236h8q6 140 40 236h-22q-6-34-22-34t-22 34z"/><path d="M488 222h52v9h-52zM498 160h32v8h-32z"/></g><g class="kn-cloud" fill="#fff"><ellipse cx="170" cy="72" rx="52" ry="17"/><ellipse cx="206" cy="60" rx="34" ry="17"/></g>' +
      facade(20, 190, 170, '#F3E3C8', '#5D6C92') + facade(220, 190, 190, '#EBD5B4', '#4E5C80') + tree(452, 332, .9, '#7DB36A') +
      '<g transform="translate(570 330)"><rect y="-196" width="290" height="196" fill="#F6E8D0"/><path d="M-5-196l14-34h272l14 34z" fill="#5D6C92"/><rect x="14" y="-118" width="176" height="96" rx="3" fill="#FFF6DF"/><g fill="#D98E3F"><path d="M30-40q14-26 34 0zM74-40q14-26 34 0zM118-40q14-26 34 0z"/><rect x="34" y="-92" width="9" height="34" rx="4" transform="rotate(12 38 -75)"/><rect x="52" y="-94" width="9" height="36" rx="4" transform="rotate(12 56 -76)"/><rect x="70" y="-92" width="9" height="34" rx="4" transform="rotate(12 74 -75)"/></g><rect x="22" y="-40" width="160" height="6" fill="#8A6246"/><rect x="208" y="-122" width="62" height="122" rx="3" fill="#8A3350"/><rect x="216" y="-112" width="46" height="60" fill="#FFF6DF"/><path d="M4-152h282l10 34H-6z" fill="#E2336B"/><path d="M4-152h47l-6 34H-6zM98-152h47v34H94zM192-152h47l3 34h-50z" fill="#fff"/><text x="145" y="-166" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" letter-spacing="3" fill="#22264A">BOULANGERIE</text></g><rect y="330" width="960" height="90" fill="#C9CFDD"/><path d="M0 344h960" stroke="#B2BACD" stroke-width="3"/>',
    jp: '<rect width="960" height="420" fill="#FFE9E2"/><circle cx="742" cy="88" r="40" fill="#E5392B"/><path d="M200 300l190-190q34-30 68 0l190 190z" fill="#7F93C4"/><path d="M340 160l50-50q34-30 68 0l50 50-24 14-22-16-22 22-22-20-22 20-24-20z" fill="#fff"/><g class="kn-cloud" fill="#fff"><ellipse cx="150" cy="82" rx="50" ry="16"/><ellipse cx="184" cy="70" rx="32" ry="16"/></g><path d="M0 300q120-34 240 0t240 0 240 0 240 0v60H0z" fill="#8FBF86"/>' +
      '<g class="kn-train"><path d="M0 0h360q64 0 92 36 4 8-6 8H0z" fill="#fff"/><path d="M0 30h446l6 8q0 6-6 6H0z" fill="#1B5BFF"/><g fill="#33405E"><rect x="24" y="10" width="34" height="14" rx="4"/><rect x="74" y="10" width="34" height="14" rx="4"/><rect x="124" y="10" width="34" height="14" rx="4"/><rect x="174" y="10" width="34" height="14" rx="4"/><rect x="224" y="10" width="34" height="14" rx="4"/><rect x="274" y="10" width="34" height="14" rx="4"/><path d="M368 8q34 4 50 18h-50z"/></g></g><rect y="330" width="960" height="7" fill="#8B93AB"/><rect y="346" width="960" height="74" fill="#D9DDE8"/><path d="M0 356h960" stroke="#FFD23F" stroke-width="7" stroke-dasharray="26 8"/>' +
      '<g transform="translate(720 346)"><rect x="-3" y="-120" width="6" height="120" fill="#5D6C92"/><rect x="-84" y="-150" width="168" height="52" rx="4" fill="#fff" stroke="#22264A" stroke-width="3"/><rect x="-84" y="-112" width="168" height="14" fill="#1F9D55"/><text y="-122" text-anchor="middle" font-family="Hiragino Sans,Noto Sans JP,sans-serif" font-size="22" font-weight="700" fill="#22264A">とうきょう</text></g>' + tree(880, 334, .8, '#F3A6B8') + tree(90, 334, .8, '#F3A6B8'),
    nl: '<rect width="960" height="420" fill="#DDF0FA"/><circle cx="96" cy="64" r="30" fill="#FFD966"/><g class="kn-cloud" fill="#fff"><ellipse cx="520" cy="46" rx="56" ry="16"/><ellipse cx="560" cy="36" rx="34" ry="16"/></g>' +
      ['#A9442F', '#2F5D62', '#D98E3F', '#6B3E4B', '#C96A45', '#33507A', '#B9543A', '#5B7051'].map(function (c, k) { return gable(170 + k * 79, c, k); }).join('') + '<g transform="translate(70 300)"><path d="M-26 0l10-96h32l10 96z" fill="#8A6246"/><path d="M-18-96q18-22 36 0z" fill="#22264A"/><g class="kn-mill" fill="#fff" stroke="#22264A" stroke-width="2"><rect x="-6" y="-160" width="12" height="62"/><rect x="-6" y="-94" width="12" height="62"/><rect x="-64" y="-102" width="62" height="12"/><rect x="2" y="-102" width="62" height="12"/></g></g>' +
      '<rect y="300" width="960" height="34" fill="#C9B79C"/><rect y="334" width="960" height="12" fill="#8C7A60"/><rect y="346" width="960" height="74" fill="#5FA3BF"/><g class="kn-wave" stroke="#A7D3E3" stroke-width="4" stroke-linecap="round"><path d="M80 372h70M300 388h90M560 370h80M800 390h70"/></g>'
  };
  var BIKE = '<g class="kn-bike"><g fill="none" stroke="#22264A" stroke-width="5"><circle cx="-38" cy="-24" r="23"/><circle cx="42" cy="-24" r="23"/></g><g class="kn-sp" stroke="#8B93AB" stroke-width="2"><path d="M-59-24h42M-38-45v42"/></g><g class="kn-sp two" stroke="#8B93AB" stroke-width="2"><path d="M21-24h42M42-45v42"/></g><path d="M-38-24l20-34h48l12 34M-18-58l16 34 32-34M-38-24h36M30-58l-5-18h16" fill="none" stroke="#F26A00" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M-28-64h20" stroke="#22264A" stroke-width="7" stroke-linecap="round"/>' +
    '<g><path class="kn-ped" d="M-14-70l22 20-6 32" fill="none" stroke="#33507A" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22-68q-4-44 12-50 16 0 18 14l-8 36z" fill="#FFD23F"/><path d="M0-106l22 18 14 10" fill="none" stroke="#FFD23F" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20-148q-14 26-8 44h16z" fill="#2A1A17"/><rect x="-8" y="-126" width="10" height="12" fill="#C98B63"/><circle cx="0" cy="-138" r="17" fill="#D69A70"/><path d="M-18-136q-2-23 19-23 17 0 17 16-10-2-15-8-4 8-13 9-4 2-4 8z" fill="#2A1A17"/><circle cx="9" cy="-137" r="2" fill="#22264A"/><path d="M6-129q4 3 8 0" fill="none" stroke="#22264A" stroke-width="2" stroke-linecap="round"/></g></g>';

  // ---------- content ----------
  S.fr = {
    book: 'fr1', nama: 'Prancis', who: '<g class="kn-go">' + person({ top: '#FFD23F', leg: '#33507A', bag: '#E2336B', long: 1 }) + '</g>',
    beats: [
      { w: 'salut', off: [4], say: 'sa-lü', id: 'hai', a: '8600d07213f8', c: 'Huruf t di akhir tidak dibaca.' },
      { w: 'Paris', off: [4], say: 'pa-ri', id: 'kota Paris', a: 'dd531f80b5d0', c: 'Huruf s di akhir juga tidak dibaca.' },
      { w: 'beaucoup', off: [7], glue: [1, 2, 3], say: 'bo-ku', id: 'banyak', a: '01da088eece4', c: 'e-a-u bersama-sama dibaca "o", dan p di akhir diam.' }],
    end: 'Itu rahasianya: yang ditulis sering lebih banyak daripada yang dibaca.',
    lead: 'Bahasa Prancis terdengar lembut dan menyambung, seperti satu kalimat panjang tanpa jeda. Itu karena banyak huruf di akhir kata tidak dibunyikan, dan kata yang satu disambung ke kata berikutnya.',
    facts: [['396 juta', 'penutur di seluruh dunia'], ['32', 'negara dan pemerintahan memakainya sebagai bahasa resmi'], ['Afrika', 'tempat tinggal sekitar 65% penuturnya, bukan Eropa']],
    src: 'Sumber: laporan OIF 2026 dan Kementerian Luar Negeri Prancis.',
    use: 'Kamu akan memakainya untuk kuliah di Prancis, bekerja di hotel dan restoran, atau tinggal di Prancis, Belgia, Swiss, dan Kanada.',
    knowT: 'Kamu sudah tahu kata-kata ini', knowP: 'Banyak kata Prancis masuk ke bahasa Indonesia, sebagian besar lewat bahasa Belanda. Dengarkan, lalu tebak artinya.',
    know: [['un cadeau', '5b9c12e7ec1c', 'fr1', 'kado', ['kado', 'kades', 'kuda'], 'cadeau → kado'], ['un bureau', '130197adbe52', 'fr1', 'biro, kantor', ['biro, kantor', 'burung', 'buru-buru'], 'bureau → biro'],
      ['un restaurant', 'fr-restaurant', 'kenal', 'restoran', ['istirahat', 'restoran', 'restu'], 'restaurant → restoran'], ['un chauffeur', 'fr-chauffeur', 'kenal', 'sopir', ['juru masak', 'sopir', 'tukang sepatu'], 'chauffeur → sopir'],
      ['les bagages', 'fr-bagages', 'kenal', 'bagasi, koper', ['bagian', 'bagasi, koper', 'bahagia'], 'bagages → bagasi']],
    sndT: 'Empat bunyi yang belum ada di mulutmu', sndP: 'Sisanya mirip bahasa Indonesia. Putar, tirukan dua kali, lalu lanjut. Tidak perlu sempurna hari ini.',
    snd: [['u', 'ü', 'Bibir seperti "u", lidah seperti "i".', '3ef9920c0b2e', 'tu'], ['on', 'oⁿ', 'Bunyi "o" lewat hidung. Huruf n-nya tidak dibaca.', 'a0ffecb7bd9e', 'bon'], ['r', 'r', 'Dari tenggorokan, seperti berkumur pelan.', 'dfd2420e7ae5', 'merci'], ['eu', 'eu', 'Seperti "e" di "emas", tetapi bibir bulat.', 'bf5abb8f8d36', 'deux']],
    senT: 'Kalimatnya tidak seasing yang kamu kira', sen: { a: 'd1fe3a1400ff', w: [['Je', 'Saya', 1], ['parle', 'berbicara', 2], ['un peu', 'sedikit', 3], ['français', 'bahasa Prancis', 4]], i: [['Saya', 1], ['berbicara', 2], ['sedikit', 3], ['bahasa Prancis', 4]] },
    senP: 'Urutannya sama persis dengan bahasa Indonesia. Yang berbeda: kata kerjanya berubah menurut orangnya. <b>Je parle</b> (saya berbicara), <b>nous parlons</b> (kami berbicara).',
    easy: ['Urutan kalimat hampir sama dengan bahasa Indonesia', 'Ribuan kata mirip bahasa Inggris dan Indonesia', 'Tekanan suara selalu di suku kata terakhir, tidak perlu dihafal'],
    hard: [['Tulisan dan bunyi berbeda', 'Setiap kata diberi cara baca dengan ejaan Indonesia dan audio.'], ['Setiap benda punya jenis: le atau la', 'Kata benda selalu dilatih bersama le atau la, jadi terhafal sendiri.'], ['Kata kerja berubah-ubah', 'Satu pola kecil per pelajaran, lalu langsung dipakai dalam percakapan.']],
    check: [['Kata Paris dibaca bagaimana oleh orang Prancis?', ['pa-ri', 'pa-ris', 'pé-ris'], 'Huruf s di akhir tidak dibaca.'], ['Apa arti "un cadeau"?', ['kado', 'kuda', 'kade'], 'Cadeau menjadi kado dalam bahasa Indonesia.'], ['Mana yang berarti "hai"?', ['salut', 'beaucoup', 'bureau'], 'Salut, dibaca sa-lü.']],
    first: 'Di Pelajaran 1, Sari masuk ke toko roti di Lyon dan memesan croissant pertamanya. Setelah itu, giliran kamu.'
  };
  S.jp = {
    book: 'jp1', nama: 'Jepang', who: '<g class="kn-go">' + person({ top: '#1B5BFF', leg: '#22264A', bag: '#FFD23F', long: 1 }) + '</g>',
    beats: [
      { w: 'カラオケ', sub: ['ka', 'ra', 'o', 'ke'], say: 'ka-ra-o-ke', id: 'karaoke', a: 'a5bf7ec8aa24', c: 'Empat huruf, empat ketukan.' },
      { w: 'すし', sub: ['su', 'shi'], say: 'su-syi', id: 'sushi', a: '9e9df0ed3763', c: 'Dua huruf, dua ketukan.' },
      { w: 'こんにちは', sub: ['ko', 'n', 'ni', 'chi', 'wa'], say: 'kon-ni-ci-wa', id: 'selamat siang, halo', a: '5e9875e18834', c: 'Lima huruf, lima ketukan yang sama panjang.' }],
    end: 'Itu rahasianya: satu huruf adalah satu ketukan, rata seperti metronom.',
    lead: 'Bahasa Jepang terdengar rata dan rapi, karena setiap huruf diucapkan sama panjang. Kabar baiknya, bunyinya sangat dekat dengan bahasa Indonesia: vokalnya juga a, i, u, e, o. Yang baru hanya tulisannya.',
    facts: [['5 vokal', 'a, i, u, e, o, sama dengan bahasa Indonesia'], ['46 huruf', 'hiragana dasar, satu huruf untuk satu bunyi'], ['0', 'perubahan kata kerja menurut orang: saya, kamu, mereka, semuanya sama']],
    src: '',
    use: 'Kamu akan memakainya untuk bekerja dan magang di Jepang, kuliah, atau menikmati anime tanpa teks terjemahan.',
    knowT: 'Kamu sudah tahu kata-kata ini', knowP: 'Sebagian kata Jepang sudah mendunia, dan sebagian lagi diambil dari bahasa Inggris. Dengarkan, lalu tebak artinya.',
    know: [['ホテル', '0eff47580251', 'jp1', 'hotel', ['hotel', 'hutan', 'hati'], 'hoteru → hotel'], ['コーヒー', '8f2802d1fbb1', 'jp1', 'kopi', ['koki', 'kopi', 'kue'], 'kōhī → kopi'], ['タクシー', '6eb5560a8b66', 'jp1', 'taksi', ['taksi', 'tas', 'takut'], 'takushī → taksi'],
      ['つなみ', 'jp-tsunami', 'kenal', 'tsunami', ['musim', 'nama', 'tsunami'], 'tsu (pelabuhan) + nami (ombak)'], ['オランウータン', 'jp-orangutan', 'kenal', 'orang utan', ['orang tua', 'orang utan', 'oranye'], 'Yang ini dari kita: orang utan']],
    sndT: 'Tiga jenis tulisan, tiga tugas', sndP: 'Jangan takut dulu. Orang Jepang memakai tiga jenis huruf bersama-sama, dan setiap jenis punya tugas sendiri.',
    snd: [['あ', 'Hiragana', 'Lengkung. Untuk kata asli Jepang. Kita mulai dari sini.', 'e7519c9eb033', 'a'], ['ホテル', 'Katakana', 'Lurus dan tajam. Untuk kata serapan dan nama asing.', '0eff47580251', 'ho-te-ru'], ['車', 'Kanji', 'Gambar yang membawa arti. Selalu ada hiragana kecil di atasnya.', '4956ce2b5d01', 'ku-ru-ma: mobil']],
    senT: 'Kata kerjanya menunggu di belakang', sen: { a: 'jp-mizu', b: 'kenal', w: [['わたしは', 'saya', 1], ['みずを', 'air', 3], ['のみます', 'minum', 2]], i: [['Saya', 1], ['minum', 2], ['air', 3]] },
    senP: 'Urutannya: saya, air, minum. Huruf kecil <b>は</b> dan <b>を</b> menempel di belakang kata untuk memberi tanda: ini pokok kalimatnya, ini bendanya. Kata kerja <b>nomimasu</b> tidak berubah, siapa pun yang minum.',
    easy: ['Bunyinya hampir semua sudah ada di bahasa Indonesia', 'Kata kerja tidak berubah menurut orangnya', 'Tidak ada jenis kelamin kata, dan umumnya tidak ada bentuk jamak'],
    hard: [['Tiga jenis huruf', 'Hiragana dulu, sedikit demi sedikit, dengan urutan goresan. Kanji selalu diberi cara baca.'], ['Kata kerja di akhir kalimat', 'Setiap pelajaran membandingkan urutan Indonesia dan Jepang berdampingan.'], ['Tingkat kesopanan', 'Kamu belajar bentuk sopan dulu, karena aman dipakai kepada siapa saja.']],
    check: [['カラオケ punya berapa ketukan?', ['4', '3', '2'], 'Satu huruf, satu ketukan: ka-ra-o-ke.'], ['Di mana letak kata kerja dalam kalimat Jepang?', ['di akhir', 'di awal', 'di tengah'], 'Watashi wa mizu o nomimasu: minum ada di akhir.'], ['Huruf mana yang dipakai untuk kata serapan seperti "hotel"?', ['katakana', 'hiragana', 'kanji'], 'Katakana, hurufnya lurus dan tajam: ホテル.']],
    first: 'Di Pelajaran 1, Rina bertemu gurunya, Tanaka-sensei, dan memberi salam pagi pertamanya. Setelah itu, giliran kamu.'
  };
  S.nl = {
    book: 'nl1', nama: 'Belanda', who: '<g class="kn-go bike">' + BIKE + '</g>',
    beats: [
      { w: 'handdoek', off: [3], glue: [5, 6], to: 'handuk', say: 'han-duk', id: 'handuk', a: 'de3ff1346605', c: 'oe dibaca "u", seperti dalam nama Soekarno.' },
      { w: 'koelkast', off: [7], glue: [1, 2], to: 'kulkas', say: 'kul-kast', id: 'kulkas', a: '570e3a9afd8e', c: 'Lagi-lagi oe menjadi "u".' },
      { w: 'knalpot', off: [], to: 'knalpot', say: 'knal-pot', id: 'knalpot', a: '21bf45f5630d', c: 'Yang ini bahkan tidak berubah sama sekali.' }],
    end: 'Itu rahasianya: sebagian kosakata Belanda sudah kamu pakai setiap hari.',
    lead: 'Bahasa Belanda ada di tengah-tengah antara bahasa Inggris dan Jerman. Untuk orang Indonesia ada bonus besar: ribuan kata kita berasal dari sana, dan ejaan lama kita (oe, tj, dj) mengikuti cara tulis Belanda.',
    facts: [['25 juta', 'orang memakainya sebagai bahasa ibu'], ['6 tempat', 'memakainya sebagai bahasa resmi: Belanda, Belgia, Suriname, Aruba, Curaçao, Sint Maarten'], ['Afrikaans', 'di Afrika Selatan adalah kerabat dekatnya']],
    src: 'Sumber: Taalunie, Staat van het Nederlands 2025.',
    use: 'Kamu akan memakainya untuk kuliah, bekerja, ujian inburgering, keluarga di Belanda, atau membaca arsip dan hukum lama Indonesia.',
    knowT: 'Kamu sudah tahu kata-kata ini', knowP: 'Dengarkan, lalu tebak artinya. Yang terakhir berjalan ke arah sebaliknya: dari Indonesia ke Belanda.',
    know: [['het kantoor', '188f19b3a67c', 'nl1', 'kantor', ['kantor', 'kantong', 'kantin'], 'kantoor → kantor'], ['de apotheek', '8569b1b8ffce', 'nl1', 'apotek', ['apel', 'apotek', 'perpustakaan'], 'apotheek → apotek'], ['de koffer', 'd232bbe3574b', 'nl1', 'koper', ['kopi', 'koper', 'kompor'], 'koffer → koper'],
      ['de bioscoop', 'f6c8acffbc3b', 'nl1', 'bioskop', ['bioskop', 'biologi', 'teropong'], 'bioscoop → bioskop'], ['piekeren', 'nl-piekeren', 'kenal', 'terus memikirkan sesuatu, cemas', ['memetik', 'terus memikirkan sesuatu, cemas', 'memeriksa'], 'dari kata Melayu "pikir"']],
    sndT: 'Empat bunyi kunci', sndP: 'Bunyi yang paling ditakuti orang asing justru sudah kamu punya. Putar dan tirukan.',
    snd: [['g', 'kh', 'Seperti "kh" di "akhir". Kamu sudah bisa.', '95c686f89688', 'goed'], ['oe', 'u', 'Bunyi "u" Indonesia biasa.', '6b1b6c12f4e3', 'boek'], ['ij', 'èi', 'Dari "è" meluncur ke "i".', 'd393e0d778f0', 'mijn'], ['ui', 'eui', 'Bibir bulat, dari "e" ke "i". Ini yang paling baru.', '18a02f613a19', 'huis']],
    senT: 'Kalimatnya terasa akrab', sen: { a: '3071e4e0bb7c', w: [['Ik', 'Saya', 1], ['kom', 'datang', 2], ['uit', 'dari', 3], ['Indonesië', 'Indonesia', 4]], i: [['Saya', 1], ['datang', 2], ['dari', 3], ['Indonesia', 4]] },
    senP: 'Urutannya sama. Satu aturan yang perlu kamu ingat nanti: kata kerja suka duduk di <b>posisi kedua</b>. "Besok saya pergi" menjadi <b>Morgen ga ik</b>: besok, pergi, saya.',
    easy: ['Ribuan kata sudah ada di bahasa Indonesia', 'Bunyi g yang terkenal sulit sama dengan "kh" kita', 'Banyak kata mirip bahasa Inggris: water, warm, hand'],
    hard: [['Setiap benda memakai de atau het', 'Kata benda selalu dilatih bersama de atau het.'], ['Kata kerja di posisi kedua', 'Polanya muncul sedikit demi sedikit, selalu dalam percakapan.'], ['Vokal pendek dan panjang', 'Audio untuk setiap kata, plus cara baca dengan ejaan Indonesia.']],
    check: [['Huruf oe dalam bahasa Belanda dibaca…', ['u', 'o-e', 'eu'], 'Seperti handdoek yang menjadi handuk.'], ['Huruf g dalam "goed" dibaca seperti…', ['kh di "akhir"', 'g di "gula"', 'ng di "yang"'], 'Goed dibaca khut.'], ['Apa arti "de koffer"?', ['koper', 'kopi', 'kompor'], 'Koffer menjadi koper.']],
    first: 'Di Pelajaran 1, Ayu masuk ke toko roti di Leiden dan memesan dengan sopan. Setelah itu, giliran kamu.'
  };
  S.ru = {
    book: 'ru1', nama: 'Rusia', who: '<g class="kn-go">' + person({ top: '#E5392B', leg: '#33507A', bag: '#FFD23F', long: 1 }) + '</g>',
    beats: [
      { w: 'суп', sub: ['s', 'u', 'p'], say: 'sup', id: 'sup', a: '2df8a5a5ab9a', c: 'Terlihat seperti "cyn", tetapi dibaca sup.' },
      { w: 'метро', sub: ['m', 'e', 't', 'r', 'o'], say: 'mi-tro', id: 'metro, kereta bawah tanah', a: 'd5dca323459c', c: 'Huruf р bukan p, melainkan r.' },
      { w: 'ресторан', sub: ['r', 'e', 's', 't', 'o', 'r', 'a', 'n'], say: 'ri-sta-ran', id: 'restoran', a: 'cf4930242b3b', c: 'Bukan "pektopah". Huruf н dibaca n.' }],
    end: 'Itu rahasianya: begitu hurufnya terbaca, banyak kata langsung kamu kenal.',
    lead: 'Bahasa Rusia terlihat asing karena hurufnya, bukan karena bunyinya. Hurufnya bernama Kiril, jumlahnya 33, dan sebagian sudah kamu kenal. Kamu bisa membacanya pelan-pelan setelah beberapa pelajaran pertama.',
    facts: [['33 huruf', 'alfabet Kiril, dibaca dari kiri ke kanan'], ['0', 'kata untuk "adalah" dan "sebuah" di kalimat sederhana, sama seperti bahasa Indonesia'], ['6', 'bahasa resmi PBB, dan bahasa Rusia salah satunya']],
    src: '',
    use: 'Kamu akan memakainya untuk kuliah di Rusia, melayani tamu berbahasa Rusia di hotel dan tempat wisata, atau menikmati sastra dan film Rusia.',
    knowT: 'Kamu sudah tahu kata-kata ini', knowP: 'Hurufnya belum perlu kamu baca. Dengarkan saja, lalu tebak artinya.',
    know: [['телефон', '1cd63ff19476', 'ru1', 'telepon', ['televisi', 'telepon', 'teleskop'], 'телефон → telepon'], ['музыка', 'f269adbd4d5f', 'ru1', 'musik', ['musik', 'musim', 'museum'], 'музыка → musik'], ['шоколад', '6a85bff20efa', 'ru1', 'cokelat', ['sekolah', 'cokelat', 'sakelar'], 'шоколад → cokelat'],
      ['паспорт', 'e7645c5c1c69', 'ru1', 'paspor', ['paspor', 'pasar', 'pasta'], 'паспорт → paspor'], ['автобус', '1b1a4174590f', 'ru1', 'bus', ['otomatis', 'mobil', 'bus'], 'автобус → bus']],
    sndT: 'Empat bunyi yang perlu dilatih', sndP: 'Sisanya mirip bahasa Indonesia. Putar, tirukan dua kali, lalu lanjut. Tidak perlu sempurna hari ini.',
    snd: [['ы', 'eu', 'Mirip "eu" bahasa Sunda, bibir ditarik ke samping.', '9fca92046def', 'ты'], ['х', 'kh', 'Seperti "kh" di "akhir". Kamu sudah bisa.', '261cf7ec95f9', 'хорошо'], ['ж', 'zh', 'Seperti "j" yang didesiskan, lidah tidak menempel.', '75b18e377fbf', 'жить'], ['щ', 'syy', '"Sy" yang panjang dan lembut.', 'bc15c7f0a380', 'борщ']],
    senT: 'Kalimatnya pendek dan akrab', sen: { a: '563cac7382f8', w: [['Я', 'Saya', 1], ['пью', 'minum', 2], ['воду', 'air', 3]], i: [['Saya', 1], ['minum', 2], ['air', 3]] },
    senP: 'Urutannya sama. Yang baru: akhiran kata berubah menurut tugasnya. Air adalah <b>вода</b>, tetapi air yang diminum menjadi <b>воду</b>. Akhiran inilah yang akan kamu kuasai sedikit demi sedikit.',
    easy: ['Tidak ada kata "adalah" di masa sekarang dan tidak ada kata sandang', 'Bentuk lampau sangat teratur', 'Banyak kata serapan yang sama: банк, паспорт, телефон'],
    hard: [['Huruf baru', 'Enam huruf pertama sudah kamu kenal. Sisanya datang sedikit demi sedikit, selalu dengan audio.'], ['Akhiran kata berubah-ubah', 'Satu kasus per pelajaran, langsung di dalam kalimat yang bisa dipakai.'], ['Tekanan kata tidak tertulis', 'Kami beri tanda di setiap kata, dan cara bacanya memakai ejaan Indonesia.']],
    check: [['Huruf р dalam bahasa Rusia dibaca…', ['r', 'p', 'b'], 'Seperti dalam метро dan ресторан.'], ['Bagaimana membaca суп?', ['sup', 'cyn', 'kup'], 'с = s, у = u, п = p.'], ['Apa bahasa Rusia untuk "Ini kucing"? (это = ini, кот = kucing)', ['Это кот.', 'Это является кот.', 'Кот это этот.'], 'Tidak perlu kata "adalah".']],
    first: 'Di Pelajaran 1, Sari tiba di asrama di Kazan dan berkenalan dengan Alina, juga dengan seekor kucing. Setelah itu, giliran kamu.'
  };
  // ---------- the animation ----------
  function show(host, k, H) {
    var D = S[k], timers = [], run = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.innerHTML = '<div class="kn lang-' + k + (still ? ' still' : '') + '"><div class="kn-stage"><svg viewBox="0 0 960 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + ART[k] + D.who + '</svg><div class="kn-w" aria-live="polite"></div></div>' +
      '<div class="kn-b"><p class="kn-c"></p><button class="btn sm" type="button">' + H.icon + ' Putar dengan suara</button></div></div>';
    var box = host.firstChild, W = box.querySelector('.kn-w'), C = box.querySelector('.kn-c'), B = box.querySelector('button');
    function word(b) {
      return '<div class="kn-t jp" lang="' + (k === 'jp' ? 'ja' : k) + '">' + Array.from(b.w).map(function (c, i) { return '<span class="' + ((b.off || []).indexOf(i) >= 0 ? 'off ' : '') + ((b.glue || []).indexOf(i) >= 0 ? 'glue' : '') + '" style="--i:' + i + '">' + c + (b.sub ? '<small>' + b.sub[i] + '</small>' : '') + '</span>'; }).join('') + '</div>';
    }
    function last() {
      W.innerHTML = '<div class="kn-sum">' + D.beats.map(function (b) { return '<div>' + word(b) + '<p><b>' + b.say + '</b> ' + H.esc(b.id) + '</p></div>'; }).join('') + '</div>'; box.classList.add('done');
      C.textContent = D.end; B.innerHTML = H.icon + ' Putar dengan suara';
    }
    function go(sound) {
      timers.forEach(clearTimeout); timers = []; var me = ++run, i = 0; box.classList.remove('done', 'kn-run'); void box.offsetWidth; box.classList.add('kn-run');
      C.textContent = ''; W.innerHTML = '';
      function beat() {
        if (me !== run || !document.contains(box)) return;
        if (i >= D.beats.length) return last();
        var b = D.beats[i++];
        W.innerHTML = '<div class="kn-one">' + word(b) + '<p class="kn-s"><b>' + b.say + '</b><span>' + (b.to ? 'Indonesia: ' : '') + H.esc(b.to || b.id) + '</span></p></div>'; C.textContent = b.c;
        if (sound) timers.push(setTimeout(function () { if (me === run && document.contains(box)) H.play(D.book, b.a); }, 900));
        timers.push(setTimeout(beat, sound ? 4400 : 3600));
      }
      timers.push(setTimeout(beat, 1500));
    }
    B.onclick = function () { B.innerHTML = H.icon + ' Putar lagi'; go(true); };
    if (still) last(); else go(false);
  }

  // ---------- the five steps ----------
  function chip(x) { return '<span class="kc k' + x[x.length - 1] + '">' + x[0] + (x.length > 2 ? '<small>' + x[1] + '</small>' : '') + '</span>'; }
  function steps(k, H) {
    var D = S[k], L = k === 'jp' ? 'ja' : k;
    return [
      { t: 'Seperti apa bahasanya', r: function (p) {
        p.innerHTML = '<div id="kna"></div><div class="fc"><h2>Seperti apa bahasa ' + D.nama + ' itu?</h2><p>' + D.lead + '</p><div class="kf">' + D.facts.map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div><p>' + D.use + '</p>' + (D.src ? '<p class="small">' + D.src + '</p>' : '') + '</div>';
        show(p.querySelector('#kna'), k, H); } },
      { t: 'Kata yang sudah kamu tahu', r: function (p) {
        p.innerHTML = '<div class="fc"><h2>' + D.knowT + '</h2><p>' + D.knowP + '</p><div id="knq"></div></div>';
        H.quiz(p.querySelector('#knq'), D.know.map(function (w) { return { stem: H.btn(w[2], w[1], 'Putar kata') + '<span class="jp kw" lang="' + L + '">' + w[0] + '</span>', opts: w[4], ans: w[4].indexOf(w[3]), show: H.esc(w[5]) }; }), 'Lihat, kamu sudah mengenali 5 kata sebelum pelajaran pertama dimulai.'); } },
      { t: k === 'jp' ? 'Tulisannya' : 'Bunyinya', r: function (p) {
        p.innerHTML = '<div class="fc"><h2>' + D.sndT + '</h2><p>' + D.sndP + '</p><div class="ks">' + D.snd.map(function (s) { return '<div>' + H.btn(D.book, s[3], 'Putar bunyi') + '<div><b class="jp" lang="' + L + '">' + s[0] + '</b> <span class="kr">' + s[1] + '</span><p>' + s[2] + '</p><small>Contoh: <span class="jp" lang="' + L + '">' + s[4] + '</span></small></div></div>'; }).join('') + '</div></div>'; } },
      { t: 'Kalimat pertamamu', r: function (p) {
        p.innerHTML = '<div class="fc"><h2>' + D.senT + '</h2><div class="kz"><p class="small">Indonesia</p><div class="kl">' + D.sen.i.map(chip).join('') + '</div><p class="small">' + D.nama + '</p><div class="kl jp" lang="' + L + '">' + D.sen.w.map(chip).join('') + '</div>' + H.btn(D.sen.b || D.book, D.sen.a, 'Putar kalimat') + '</div><p>' + D.senP + '</p></div>' +
          '<div class="k2"><div class="fc"><h3>Yang mudah untukmu</h3><ul class="ky">' + D.easy.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div><div class="fc"><h3>Yang menantang, dan cara kita mengatasinya</h3><dl class="kh">' + D.hard.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl></div></div>'; } },
      { t: 'Cek dan berangkat', r: function (p) {
        p.innerHTML = '<div class="fc"><h2>Yang sudah kamu bawa pulang</h2><p>Tiga pertanyaan singkat, tidak dinilai.</p><div id="knc"></div></div><div class="fc"><h2>Sekarang, percakapan pertamamu</h2><p>' + D.first + '</p><p>Setiap pelajaran memakai alur yang sama: dengar ceritanya, kenali katanya, pahami polanya, ucapkan, lalu latihan. Sekitar 20 sampai 30 menit.</p></div>';
        H.quiz(p.querySelector('#knc'), D.check.map(function (c) { var o = H.shuffle(c[1]); return { stem: '<span>' + c[0] + '</span>', opts: o, ans: o.indexOf(c[1][0]), show: c[2] }; }), 'Kamu siap untuk Pelajaran 1.'); } }
    ];
  }
  window.SG_KENALAN = { has: function (k) { return !!S[k]; }, steps: steps, data: S };
})();

/* Languages other than Japanese: catalog card, answer hint, placement test. ready:false = only visible on localhost. */
(function () {
  'use strict';
  function T(l) { return function (t) { return '<span class="jp" lang="' + l + '">' + t + '</span>'; }; }
  var F, S = {};
  F = T('fr');
  S.fr = { bcp: 'fr-FR', name: 'Bahasa Prancis', flag: 'Fr', levels: ['setara A1–A2', 'setara B1', 'setara B2'], ready: true,
    blurb: 'Untuk kuliah, kerja, dan tinggal di Prancis. Cara baca dengan ejaan Indonesia, percakapan, dan budaya.',
    hint: 'Huruf besar dan tanda baca tidak dinilai. Kalau HP kamu tidak punya é, è, ç: tekan lama huruf e atau c.',
    why: ['Mulai dari awal: bunyi, salam, dan kalimat pertama. Level Dasar dibuat untuk kamu.',
      'Dasar kamu sudah ada. Level Dasar akan merapikan bagian yang belum kuat: dua bentuk lampau, kata ganti, dan perbandingan.',
      'Kamu sudah menguasai dasar setara A2. Lanjutkan ke level Menengah (setara B1).',
      'Subjonctif dan pengandaian sudah kamu kuasai. Level Lanjut (setara B2) cocok untuk kamu.'],
    test: [
    { q: '"Nama saya Sari." =', o: [F('Je m’appelle Sari.'), F('Mon nom Sari.'), F('Je suis m’appelle Sari.')], a: 0, lv: 1 },
    { q: F('Vous ___ indonésien ?'), o: [F('êtes'), F('avez'), F('es')], a: 0, lv: 1 },
    { q: '"Saya lapar." =', o: [F('J’ai faim.'), F('Je suis faim.'), F('Je fais faim.')], a: 0, lv: 1 },
    { q: F('Je n’ai pas ___ voiture.'), o: [F('de'), F('une'), F('la')], a: 0, lv: 1 },
    { q: F('Je vais ___ marché.'), o: [F('au'), F('à le'), F('en')], a: 0, lv: 1 },
    { q: F('Hier, elle ___ à Paris.'), o: [F('est allée'), F('a allé'), F('va')], a: 0, lv: 2 },
    { q: F('Je dormais quand le téléphone ___.'), o: [F('a sonné'), F('sonnait'), F('sonne')], a: 0, lv: 2 },
    { q: F('Tu parles à Léa ? — Oui, je ___ parle.'), o: [F('lui'), F('la'), F('le')], a: 0, lv: 2 },
    { q: F('S’il ___ beau, on ira à la plage.'), o: [F('fait'), F('fera'), F('ferait')], a: 0, lv: 2 },
    { q: F('Ce café est ___ que l’autre.'), o: [F('meilleur'), F('mieux'), F('plus bon')], a: 0, lv: 2 },
    { q: F('Il faut que tu ___ à l’heure.'), o: [F('sois'), F('es'), F('seras')], a: 0, lv: 3 },
    { q: F('Si j’avais le temps, je ___ avec toi.'), o: [F('viendrais'), F('viendrai'), F('venais')], a: 0, lv: 3 },
    { q: F('C’est le livre ___ je t’ai parlé.'), o: [F('dont'), F('que'), F('où')], a: 0, lv: 3 },
    { q: F('Si j’avais su, je ne ___ pas venu.'), o: [F('serais'), F('suis'), F('serai')], a: 0, lv: 4 },
    { q: F('Quoi qu’il ___, je reste.'), o: [F('arrive'), F('arrivera'), F('arrivait')], a: 0, lv: 4 }
    ] };
  F = T('nl');
  S.nl = { bcp: 'nl-NL', name: 'Bahasa Belanda', flag: 'Nl', levels: ['setara A1–A2', 'setara B1', 'setara B2'], ready: true,
    blurb: 'Untuk kuliah, kerja, dan keluarga di Belanda. Cara baca dengan ejaan Indonesia, percakapan, dan budaya.',
    hint: 'Huruf besar dan tanda baca tidak dinilai. Kalau HP kamu tidak punya é atau ë: tekan lama huruf e.',
    why: ['Mulai dari awal: bunyi, salam, dan kalimat pertama. Level Dasar dibuat untuk kamu.',
      'Dasar kamu sudah ada. Level Dasar akan merapikan bagian yang belum kuat: bentuk lampau, urutan kata, dan perbandingan.',
      'Kamu sudah menguasai dasar setara A2. Lanjutkan ke level Menengah (setara B1).',
      'Pasif dan pengandaian sudah kamu kuasai. Level Lanjut (setara B2) cocok untuk kamu.'],
    test: [
    { q: '"Nama saya Sari." =', o: [F('Ik heet Sari.'), F('Ik ben heet Sari.'), F('Mijn heet Sari.')], a: 0, lv: 1 },
    { q: F('Hij ___ in Leiden.'), o: [F('woont'), F('woon'), F('wonen')], a: 0, lv: 1 },
    { q: '"Saya lapar." =', o: [F('Ik heb honger.'), F('Ik ben honger.'), F('Ik doe honger.')], a: 0, lv: 1 },
    { q: F('Ik heb ___ auto.'), o: [F('geen'), F('niet'), F('nee')], a: 0, lv: 1 },
    { q: F('Morgen ___ naar de markt.'), o: [F('ga ik'), F('ik ga'), F('ik gaan')], a: 0, lv: 1 },
    { q: F('Gisteren ___ ze naar Utrecht gegaan.'), o: [F('is'), F('heeft'), F('was het')], a: 0, lv: 2 },
    { q: F('Ik blijf thuis, omdat ik ziek ___.'), o: [F('ben'), F('is'), F('wees')], a: 0, lv: 2 },
    { q: F('Deze koffie is lekkerder ___ die.'), o: [F('dan'), F('van'), F('als dat')], a: 0, lv: 2 },
    { q: F('Een ___ huis.'), o: [F('groot'), F('grote'), F('groots')], a: 0, lv: 2 },
    { q: F('Hij belt elke avond zijn moeder ___.'), o: [F('op'), F('aan'), F('uit')], a: 0, lv: 2 },
    { q: F('Als ik tijd had, ___ ik meegaan.'), o: [F('zou'), F('zal'), F('wil')], a: 0, lv: 3 },
    { q: F('Het huis ___ gebouwd in 1903.'), o: [F('werd'), F('had'), F('worden')], a: 0, lv: 3 },
    { q: F('Dat is het boek ___ ik je vertelde.'), o: [F('waarover'), F('over dat'), F('die')], a: 0, lv: 3 },
    { q: F('Ik heb het niet ___ doen.'), o: [F('kunnen'), F('gekund'), F('kon')], a: 0, lv: 4 },
    { q: F('We gaan, ___ het regent.'), o: [F('tenzij'), F('mits niet'), F('behalve')], a: 0, lv: 4 }
    ] };
  F = T('ru');
  S.ru = { bcp: 'ru-RU', name: 'Bahasa Rusia', flag: 'Я', levels: ['setara A1–A2', 'setara B1', 'setara B2'], ready: true,
    keys: 'й ц у к е н г ш щ з х ъ|ф ы в а п р о л д ж э|я ч с м и т ь б ю ё',
    blurb: 'Dari huruf Kiril pertama sampai berdebat. Cara baca dengan ejaan Indonesia, percakapan, dan budaya.',
    hint: 'Huruf besar, tanda baca, dan tanda tekanan tidak dinilai. Pakai keyboard Rusia yang muncul di bawah kotak, atau ketik dengan huruf Latin (misalnya spasibo).',
    why: ['Mulai dari awal: huruf, salam, dan kalimat pertama. Level Dasar dibuat untuk kamu.',
      'Dasar kamu sudah ada. Level Dasar akan merapikan bagian yang belum kuat: kasus, bentuk lampau, dan pasangan kata kerja.',
      'Kamu sudah menguasai dasar setara A2. Lanjutkan ke level Menengah (setara B1).',
      'Aspek dan pengandaian sudah kamu kuasai. Level Lanjut (setara B2) cocok untuk kamu.'],
    test: [
    { q: 'Bagaimana membaca ' + F('ресторан') + '?', o: ['restoran', 'pektopah', 'pestopan'], a: 0, lv: 1 },
    { q: '"Nama saya Sari." =', o: [F('Меня зовут Сари.'), F('Я зовут Сари.'), F('Моя зовут Сари.')], a: 0, lv: 1 },
    { q: F('Это ___ комната.'), o: [F('моя'), F('мой'), F('моё')], a: 0, lv: 1 },
    { q: F('Он ___ по-русски.'), o: [F('говорит'), F('говорят'), F('говорю')], a: 0, lv: 1 },
    { q: F('Я живу в ___.'), o: [F('Москве'), F('Москва'), F('Москву')], a: 0, lv: 1 },
    { q: F('У меня нет ___.'), o: [F('времени'), F('время'), F('временем')], a: 0, lv: 2 },
    { q: F('Вчера она ___ дома.'), o: [F('была'), F('был'), F('будет')], a: 0, lv: 2 },
    { q: F('Я пью чай с ___.'), o: [F('сахаром'), F('сахар'), F('сахара')], a: 0, lv: 2 },
    { q: F('Я уже ___ эту книгу. Вот она, возьми.'), o: [F('прочитал'), F('читал бы'), F('читаю')], a: 0, lv: 2 },
    { q: F('Позвони ___ вечером.'), o: [F('маме'), F('маму'), F('мамой')], a: 0, lv: 2 },
    { q: F('Если бы у меня было время, я ___ с тобой.'), o: [F('пошёл бы'), F('пойду'), F('иду')], a: 0, lv: 3 },
    { q: F('Я хочу, чтобы ты ___.'), o: [F('пришёл'), F('придёшь'), F('приходишь')], a: 0, lv: 3 },
    { q: F('Это друг, ___ я помог.'), o: [F('которому'), F('который'), F('которого')], a: 0, lv: 3 },
    { q: F('___ домой, он сразу лёг спать.'), o: [F('Придя'), F('Приходящий'), F('Пришедший')], a: 0, lv: 4 },
    { q: F('Дом, ___ в прошлом году, уже продан.'), o: [F('построенный'), F('построивший'), F('строящий')], a: 0, lv: 4 }
    ] };
  window.SG_LANGS = S;
  window.SG_BUY = { nl1: 'https://lynk.id/salahgrammar/zvx0llqqgm1j', nl2: 'https://lynk.id/salahgrammar/okxjoonr83n1', nl3: 'https://lynk.id/salahgrammar/8pen6rprrj48', jp1: 'https://lynk.id/salahgrammar/r3k1mxrer5v0', jp2: 'https://lynk.id/salahgrammar/znx4m9d1ryw3', jp3: 'https://lynk.id/salahgrammar/3xedl44kljm9', fr1: 'https://lynk.id/salahgrammar/9vk5mxl69vkw', fr2: 'https://lynk.id/salahgrammar/4xe2jdd032xl', fr3: 'https://lynk.id/salahgrammar/7me8z55rk814' };   // Lynk product pages
})();

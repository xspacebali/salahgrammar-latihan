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
  F = T('zh-CN');
  S.zh = { bcp: 'zh-CN', name: 'Bahasa Mandarin', flag: '中', levels: ['setara A1–A2 (HSK 1–3)', 'setara B1 (HSK 4)', 'setara B2 (HSK 5)'], ready: true,
    blurb: 'Nada, pinyin, dan huruf Han dari nol. Cara baca dengan ejaan Indonesia, percakapan, dan budaya.',
    hint: 'Jawab dengan hanzi atau pinyin. Tanda nada, spasi, dan tanda baca tidak dinilai (misalnya <i>ni hao</i>).',
    why: ['Mulai dari awal: nada, pinyin, dan salam. Level Dasar dibuat untuk kamu.',
      'Dasar kamu sudah ada. Level Dasar akan merapikan bagian yang belum kuat: 了, 过, kata bilangan benda, dan perbandingan.',
      'Kamu sudah menguasai dasar setara A2 (HSK 3). Lanjutkan ke level Menengah (setara B1, HSK 4).',
      '把, 被, dan pengandaian sudah kamu kuasai. Level Lanjut (setara B2, HSK 5) cocok untuk kamu.'],
    test: [
    { q: '"Nama saya Sari." =', o: [F('我叫 Sari。'), F('我是叫 Sari。'), F('我的叫 Sari。')], a: 0, lv: 1 },
    { q: 'Mana yang berarti "ibu"?', o: ['mā', 'mǎ', 'mà'], a: 0, lv: 1 },
    { q: F('我 ___ 好。') + ' (Aku baik.)', o: [F('很'), F('是'), F('有')], a: 0, lv: 1 },
    { q: F('我 ___ 有车。') + ' (Aku tidak punya mobil.)', o: [F('没'), F('不'), F('别')], a: 0, lv: 1 },
    { q: F('三 ___ 书') + ' (tiga buku)', o: [F('本'), F('只'), F('杯')], a: 0, lv: 1 },
    { q: F('他昨天 ___ 北京。'), o: [F('去了'), F('去吧'), F('要去')], a: 0, lv: 2 },
    { q: F('你去 ___ 中国吗？') + ' (pernah)', o: [F('过'), F('着'), F('的')], a: 0, lv: 2 },
    { q: F('今天 ___ 昨天热。'), o: [F('比'), F('跟'), F('从')], a: 0, lv: 2 },
    { q: F('他说汉语说 ___ 很好。'), o: [F('得'), F('的'), F('地')], a: 0, lv: 2 },
    { q: F('我 ___ 雅加达来。') + ' (dari)', o: [F('从'), F('在'), F('对')], a: 0, lv: 2 },
    { q: F('请 ___ 门关上。'), o: [F('把'), F('被'), F('让')], a: 0, lv: 3 },
    { q: F('我的手机 ___ 他拿走了。'), o: [F('被'), F('把'), F('给我')], a: 0, lv: 3 },
    { q: F('如果明天下雨，我们 ___ 不去。'), o: [F('就'), F('才'), F('还')], a: 0, lv: 3 },
    { q: F('___ 很累，他还是继续工作。'), o: [F('尽管'), F('因为'), F('既然')], a: 0, lv: 4 },
    { q: F('这不是钱的问题， ___ 时间的问题。'), o: [F('而是'), F('但是'), F('就是')], a: 0, lv: 4 }
    ] };
  F = T('ko');
  S.ko = { bcp: 'ko-KR', name: 'Bahasa Korea', flag: '한', levels: ['setara A1–A2 (TOPIK 1–2)', 'setara B1 (TOPIK 3–4)', 'setara B2 (TOPIK 5)'], ready: true,
    keys: 'ㅂ ㅈ ㄷ ㄱ ㅅ ㅛ ㅕ ㅑ ㅐ ㅔ|ㅁ ㄴ ㅇ ㄹ ㅎ ㅗ ㅓ ㅏ ㅣ|ㅋ ㅌ ㅊ ㅍ ㅠ ㅜ ㅡ|ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ',
    blurb: 'Hangul dari nol, lalu percakapan sehari-hari di Seoul. Cara baca dengan ejaan Indonesia, tingkat kesopanan, dan budaya.',
    hint: 'Jawab dengan hangul, atau ketik bunyinya dengan huruf Latin (misalnya <i>annyeonghaseyo</i>). Spasi dan tanda baca tidak dinilai.',
    why: ['Mulai dari awal: hangul, salam, dan kalimat pertama. Level Dasar dibuat untuk kamu.',
      'Dasar kamu sudah ada. Level Dasar akan merapikan bagian yang belum kuat: partikel, bentuk lampau, dan cara menyambung kalimat.',
      'Kamu sudah menguasai dasar setara A2 (TOPIK 2). Lanjutkan ke level Menengah (setara B1, TOPIK 3–4).',
      'Kata sifat penjelas dan kalimat kutipan sudah kamu kuasai. Level Lanjut (setara B2, TOPIK 5) cocok untuk kamu.'],
    test: [
    { q: 'Mana yang dibaca "na"?', o: [F('나'), F('가'), F('다')], a: 0, lv: 1 },
    { q: F('저는 학생___.') + ' (Saya pelajar.)', o: [F('이에요'), F('예요'), F('있어요')], a: 0, lv: 1 },
    { q: F('저는 시간이 ___.') + ' (Aku tidak punya waktu.)', o: [F('없어요'), F('아니에요'), F('있어요')], a: 0, lv: 1 },
    { q: F('커피 두 ___ 주세요.') + ' (dua cangkir kopi)', o: [F('잔'), F('명'), F('권')], a: 0, lv: 1 },
    { q: F('저는 밥___ 먹어요.'), o: [F('을'), F('를'), F('에')], a: 0, lv: 1 },
    { q: F('어제 친구를 ___.'), o: [F('만났어요'), F('만나요'), F('만날 거예요')], a: 0, lv: 2 },
    { q: F('저는 도서관___ 공부해요.'), o: [F('에서'), F('에'), F('을')], a: 0, lv: 2 },
    { q: F('배가 ___ 밥을 먹었어요.') + ' (karena lapar)', o: [F('고파서'), F('고프지만'), F('고프면')], a: 0, lv: 2 },
    { q: F('제주도에 ___ 봤어요?') + ' (pernah pergi)', o: [F('가'), F('간'), F('갈')], a: 0, lv: 2 },
    { q: F('지금 비가 ___ 있어요.'), o: [F('오고'), F('와서'), F('오면')], a: 0, lv: 2 },
    { q: F('이건 제가 어제 ___ 책이에요.'), o: [F('읽은'), F('읽는'), F('읽을')], a: 0, lv: 3 },
    { q: F('민준 씨가 내일 ___.') + ' (Katanya Minjun datang besok.)', o: [F('온다고 했어요'), F('오라고 했어요'), F('오자고 했어요')], a: 0, lv: 3 },
    { q: F('내일 비가 ___ 산에 안 갈 거예요.'), o: [F('오면'), F('와서'), F('오려고')], a: 0, lv: 3 },
    { q: F('회의를 ___ 전화를 못 받았어요.'), o: [F('하느라고'), F('하려고'), F('하도록')], a: 0, lv: 4 },
    { q: F('많이 연습___ 실력이 늘어요.') + ' (makin ..., makin ...)', o: [F('할수록'), F('하더니'), F('하느라고')], a: 0, lv: 4 }
    ] };
  window.SG_LANGS = S;
  window.SG_BUY = { ko1: 'https://lynk.id/salahgrammar/2qelj29j1wee', ko2: 'https://lynk.id/salahgrammar/84e2w983kqjj', ko3: 'https://lynk.id/salahgrammar/q3xw8gk340kg', zh1: 'https://lynk.id/salahgrammar/znxo7n989dy9', zh2: 'https://lynk.id/salahgrammar/5me9zmjvn79q', zh3: 'https://lynk.id/salahgrammar/pkxd3ky71lkq', nl1: 'https://lynk.id/salahgrammar/zvx0llqqgm1j', nl2: 'https://lynk.id/salahgrammar/okxjoonr83n1', nl3: 'https://lynk.id/salahgrammar/8pen6rprrj48', jp1: 'https://lynk.id/salahgrammar/r3k1mxrer5v0', jp2: 'https://lynk.id/salahgrammar/znx4m9d1ryw3', jp3: 'https://lynk.id/salahgrammar/3xedl44kljm9', fr1: 'https://lynk.id/salahgrammar/9vk5mxl69vkw', fr2: 'https://lynk.id/salahgrammar/4xe2jdd032xl', fr3: 'https://lynk.id/salahgrammar/7me8z55rk814' };   // Lynk product pages
})();

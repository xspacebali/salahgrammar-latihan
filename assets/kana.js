/* Romaji -> hiragana and answer normalisation for the practice site. */
(function (g) {
  var T = {
    kya:'きゃ',kyu:'きゅ',kyo:'きょ',sha:'しゃ',shu:'しゅ',sho:'しょ',she:'しぇ',sya:'しゃ',syu:'しゅ',syo:'しょ',
    cha:'ちゃ',chu:'ちゅ',cho:'ちょ',che:'ちぇ',tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',cya:'ちゃ',cyu:'ちゅ',cyo:'ちょ',
    nya:'にゃ',nyu:'にゅ',nyo:'にょ',hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ',mya:'みゃ',myu:'みゅ',myo:'みょ',
    rya:'りゃ',ryu:'りゅ',ryo:'りょ',gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',bya:'びゃ',byu:'びゅ',byo:'びょ',
    pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',ja:'じゃ',ju:'じゅ',jo:'じょ',je:'じぇ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',
    shi:'し',chi:'ち',tsu:'つ',ci:'ち',si:'し',ti:'ち',tu:'つ',hu:'ふ',fu:'ふ',ji:'じ',zi:'じ',di:'ぢ',du:'づ',
    fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ',ti_:'てぃ',
    ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ',sa:'さ',su:'す',se:'せ',so:'そ',ta:'た',te:'て',to:'と',
    na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',ha:'は',hi:'ひ',he:'へ',ho:'ほ',ma:'ま',mi:'み',mu:'む',me:'め',mo:'も',
    ya:'や',yu:'ゆ',yo:'よ',ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ',la:'ら',li:'り',lu:'る',le:'れ',lo:'ろ',
    wa:'わ',wo:'を',ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',za:'ざ',zu:'ず',ze:'ぜ',zo:'ぞ',da:'だ',de:'で',do:'ど',
    ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ',pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',va:'ば',vi:'び',vu:'ゔ',ve:'べ',vo:'ぼ',
    a:'あ',i:'い',u:'う',e:'え',o:'お','-':'ー'
  };
  var MAC = { 'ā':'aa','ī':'ii','ū':'uu','ē':'ee','ō':'ou','â':'aa','î':'ii','û':'uu','ê':'ee','ô':'ou' };
  function toKana(s) {
    s = String(s).toLowerCase().replace(/[āīūēōâîûêô]/g, function (c) { return MAC[c]; }).replace(/n'/g, 'nn_');
    var out = '', i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === '_') { i++; continue; }
      if (/[a-z]/.test(c)) {
        if (c !== 'n' && c === s[i + 1] && /[bcdfghjkmpqrstvwxyz]/.test(c)) { out += 'っ'; i++; continue; }
        if (c === 't' && s[i + 1] === 'c' && s[i + 2] === 'h') { out += 'っ'; i++; continue; }
        if (c === 'n') {
          var nx = s[i + 1];
          if (nx === 'n') { out += 'ん'; i += (s[i + 2] && /[aiueoy]/.test(s[i + 2])) ? 1 : 2; continue; }
          if (!nx || !/[aiueoy]/.test(nx)) { out += 'ん'; i++; continue; }
        }
        var hit = false;
        for (var L = 3; L >= 1; L--) {
          var k = s.substr(i, L);
          if (T[k]) { out += T[k]; i += L; hit = true; break; }
        }
        if (!hit) { out += c; i++; }
      } else { out += c; i++; }
    }
    return out;
  }
  function hira(s) { return String(s).replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  // loose key: kana only, long vowels folded, particles は/へ/を folded, small っ kept
  function key(s) {
    s = hira(String(s)).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
    if (/[a-z]/i.test(s)) s = toKana(s);
    s = s.replace(/[\s、。,.!?！？・「」『』"'“”…~～\-–—()（）]/g, '');
    s = s.replace(/ー/g, '');
    s = s.replace(/([おこそとのほもよろごぞどぼぽょ])[うお]/g, '$1').replace(/([えけせてねへめれげぜでべぺ])[いえ]/g, '$1');
    s = s.replace(/([あかさたなはまやらわがざだばぱゃ])あ/g, '$1').replace(/([いきしちにひみりぎじびぴ])い/g, '$1').replace(/([うくすつぬふむゆるぐずづぶぷゅ])う/g, '$1');
    s = s.replace(/は/g, 'わ').replace(/へ/g, 'え').replace(/を/g, 'お').replace(/ぢ/g, 'じ').replace(/づ/g, 'ず');
    return s;
  }
  function plain(s) { return String(s).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/[\s、。,.!?！？・「」"…]/g, ''); }
  g.Kana = { toKana: toKana, hira: hira, key: key, plain: plain };
})(window);

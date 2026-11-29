(function () {
  'use strict';

  var XH_DICTIONARY = {
    'xamma': 'hamma', 'xammasi': 'hammasi', 'xammani': 'hammani', 'xammaga': 'hammaga',
    'xam': 'ham', 'xar': 'har', 'xarbir': 'har bir', 'xardoyim': 'har doim',
    'xozir': 'hozir', 'xozirgi': 'hozirgi', 'xozirda': 'hozirda',
    'xurmat': 'hurmat', 'xurmatli': 'hurmatli',
    'shaxar': 'shahar', 'shaxri': 'shahri', 'shaxarda': 'shaharda', 'shaxarlar': 'shaharlar',
    'muxokama': 'muhokama', 'muxokamasi': 'muhokamasi',
    'xayot': 'hayot', 'xayotiy': 'hayotiy', 'xayotda': 'hayotda',
    'xarakat': 'harakat', 'xarakatlar': 'harakatlar', 'xarakatlanish': 'harakatlanish',
    'xafta': 'hafta', 'xaftalik': 'haftalik', 'xaftada': 'haftada',
    'xukumat': 'hukumat', 'xukumatning': 'hukumatning',
    'xisob': 'hisob', 'xisobot': 'hisobot', 'xisoblash': 'hisoblash', 'xisoblanadi': 'hisoblanadi',
    'xech': 'hech', 'xechqachon': 'hech qachon', 'xechkim': 'hech kim', 'xechnarsa': 'hech narsa',
    'xol': 'hol', 'xolat': 'holat', 'xolatda': 'holatda', 'xolda': 'holda',
    'xakida': 'haqida', 'xaqida': 'haqida', 'xaqiqat': 'haqiqat', 'xaqiqiy': 'haqiqiy', 'xaq': 'haq', 'xaqli': 'haqli',
    'xayvon': 'hayvon', 'xayvonlar': 'hayvonlar',
    'xavo': 'havo', 'xavoda': 'havoda',
    'xosil': 'hosil', 'xosilot': 'hosilot',
    'xokim': 'hokim', 'xokimiyat': 'hokimiyat', 'xokimlik': 'hokimlik',
    'xujjat': 'hujjat', 'xujjatlar': 'hujjatlar', 'xujjatlarni': 'hujjatlarni',
    'xuquq': 'huquq', 'xuquqiy': 'huquqiy', 'xuquqlar': 'huquqlar',
    'xayron': 'hayron', 'xavas': 'havas', 'xavfsiz': 'xavfsiz',
    'xamkor': 'hamkor', 'xamkorlik': 'hamkorlik',
    'xamkasb': 'hamkasb', 'xamkasblar': 'hamkasblar',
    'xissa': 'hissa', 'xissasi': 'hissasi',
    'xikoya': 'hikoya', 'xikmat': 'hikmat', 'xikmatli': 'hikmatli',
    'xind': 'hind', 'xindiston': 'Hindiston',
    'xumor': 'humor', 'xushyor': 'hushyor',
    'muxim': 'muhim', 'muxit': 'muhit', 'muxandis': 'muhandis',
    'mexmon': 'mehmon', 'mexmonxona': 'mehmonxona', 'mexnat': 'mehnat', 'mexr': 'mehr',
    'raxmat': 'rahmat', 'raxbar': 'rahbar', 'raxbarlik': 'rahbarlik',
    'baxo': 'baho', 'baxolash': 'baholash', 'baxor': 'bahor',
    'axolisi': 'aholisi', 'axoli': 'aholi', 'axamiyat': 'ahamiyat', 'axamiyatli': 'ahamiyatli',
    'jaxon': 'jahon', 'jixat': 'jihat', 'jixatdan': 'jihatdan',
    'suxbat': 'suhbat', 'suxbatlashish': 'suhbatlashish',
    'taxlil': 'tahlil', 'taxlilchi': 'tahlilchi', 'taxrir': 'tahrir', 'taxririyat': 'tahririyat',
    'islohat': 'islohot', 'isloxot': 'islohot', 'isloxotlar': 'islohotlar',
    'maslaxat': 'maslahat', 'maslaxatchi': 'maslahatchi',
    'savxo': 'sahifa', 'saxifa': 'sahifa', 'saxifalar': 'sahifalar',
    'soxa': 'soha', 'soxasi': 'sohasi', 'soxada': 'sohada',
    'loyxa': 'loyiha', 'loyixa': 'loyiha', 'loyixalar': 'loyihalar',
    'foydali': 'foydali', 'muvaffaqiyat': 'muvaffaqiyat',
    'xato': 'xato', 'xabar': 'xabar', 'xalq': 'xalq', 'xizmat': 'xizmat', 'xotira': 'xotira'
  };

  function matchCase(source, target) {
    if (!source) return target;
    if (source === source.toUpperCase() && source !== source.toLowerCase()) {
      return target.toUpperCase();
    }
    if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
      return target[0].toUpperCase() + target.slice(1);
    }
    return target;
  }

  function scanAndFixText(text) {
    var issues = [];
    var fixed = text.replace(/\b([A-Za-z'ʻ’‘ʼ`]+)\b/g, function (word) {
      var clean = word.replace(/[ʻ’‘ʼ`]/g, "'");
      var low = clean.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(XH_DICTIONARY, low)) {
        var right = XH_DICTIONARY[low];
        if (right !== low) {
          var cased = matchCase(clean, right);
          issues.push({ wrong: word, right: cased });
          return cased;
        }
      }
      return word;
    });
    return { fixed: fixed, issues: issues };
  }

  function initKonverterImlo() {
    var inputEl = document.getElementById('alifInput');
    if (!inputEl || document.getElementById('alifImloBar')) return;

    var bar = document.createElement('div');
    bar.id = 'alifImloBar';
    bar.style.cssText =
      'margin-top:10px;padding:10px 14px;border-radius:12px;' +
      'background:var(--surface-2);border:1px solid var(--border);' +
      'display:none;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:13px;';

    var infoSpan = document.createElement('span');
    infoSpan.id = 'alifImloInfo';

    var fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.className = 'alif-mini-btn';
    fixBtn.style.cssText = 'font-weight:700;color:var(--indigo);border-color:var(--indigo);';
    fixBtn.textContent = '✓ X/H imlosini tuzatish';

    bar.appendChild(infoSpan);
    bar.appendChild(fixBtn);

    var parentBox = inputEl.parentElement;
    if (parentBox) {
      parentBox.appendChild(bar);
    }

    var latestFixed = '';

    function refreshImlo() {
      var res = scanAndFixText(inputEl.value || '');
      if (!res.issues.length) {
        bar.style.display = 'none';
        return;
      }
      latestFixed = res.fixed;
      var preview = res.issues.slice(0, 3).map(function (it) {
        return '<s>' + it.wrong + '</s> → <b>' + it.right + '</b>';
      }).join(', ');
      var extra = res.issues.length > 3 ? ' (+' + (res.issues.length - 3) + ' ta)' : '';
      infoSpan.innerHTML = 'Imlo tavsiyasi (' + res.issues.length + ' ta): ' + preview + extra;
      bar.style.display = 'flex';
    }

    fixBtn.addEventListener('click', function () {
      if (!latestFixed) return;
      inputEl.value = latestFixed;
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      refreshImlo();
    });

    inputEl.addEventListener('input', refreshImlo);
    refreshImlo();
  }

  window.AlifImloChecker = { scanAndFixText: scanAndFixText };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKonverterImlo);
  } else {
    initKonverterImlo();
  }
})();

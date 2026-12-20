(function (global) {
  'use strict';

  var APOSTROPHE_RE = /[ʻ’‘ʼ`´‛′]/g;
  var CYR_RE = /\p{Script=Cyrillic}/u;
  var NEW_LAT_RE = /[ÖöĞğŞşÇçÑñ]/;
  var LAT_RE = /\p{Script=Latin}/u;
  var UZ_CYR_RE = /^[а-яёўғқҳ]+$/iu;
  var UZ_CYR_LETTER_RE = /[ўғқҳ]/i;
  var CYR_RUN_RE = /\p{Script=Cyrillic}+(?:[^\S\r\n]+\p{Script=Cyrillic}+)*/gu;
  var UZ_LAT_RE = /^[a-zöğşç'ʻ’‘ʼ`´‛′]+$/iu;
  var OLD_LAT_PATTERN = /([og])['ʻ’‘ʼ`´‛′]|[sc]h/gi;
  var WORD_CHAR = String.raw`[\p{L}\p{M}\p{N}_]`;
  var APOSTROPHE_CLASS = "['ʻ’‘ʼ`´‛′]";
  var WORD_SOURCE = String.raw`[\p{L}\p{N}][\p{L}\p{M}\p{N}_'ʻ’‘ʼ´‛′\x60]*`;
  var PROTECTED_SOURCE = [
    '(?<!' + WORD_CHAR + ')```[\\s\\S]*?```',
    '(?<!' + WORD_CHAR + ')`[^`\r\n]+`',
    String.raw`(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"“”]+`,
    String.raw`(?:mailto:)?[\p{L}\p{M}\p{N}._%+'!\-]+@[\p{L}\p{M}\p{N}\-]+(?:\.[\p{L}\p{M}\p{N}\-]+)+`,
    String.raw`[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)*\.(?:uz|com|net|org|edu|gov|io|ru|dev|info|app)(?![\p{L}\p{M}\p{N}_])(?:[/?#][^\s<>"“”]*)?`,
    String.raw`[@#][\p{L}\p{M}\p{N}_]+(?:[.-][\p{L}\p{M}\p{N}_]+)*`
  ].join('|');
  var TOKEN_RE = new RegExp('(' + PROTECTED_SOURCE + ')|((?!))|(' + WORD_SOURCE + ')', 'giu');

  var VOWEL_HARD_SIGN_STEMS = [
    "ta'lim", "ta'mir", "ta'min", "ta'kid", "ta'sir", "ta'rif", "ta'zim", "ta'qiq", "ta'til", "ta'b",
    "e'lon", "e'tibor", "e'tirof", "e'tiroz", "e'tiqod", "e'zoz",
    "she'r", "me'mor", "me'yor", "me'da", "ne'mat", "fe'l",
    "sa'nat", "san'at", "ma'no", "ma'lum", "ma'naviy", "ma'rifat", "ma'sul", "mas'ul", "ma'qul", "ma'mur",
    "mo'tabar", "mo'tadil", "mo'jaz", "mo'jiza",
    "a'lo", "a'zo", "ra'y", "da'vo", "va'da", "qa'r", "ta'na", "shu'la", "jur'at", "sur'at", "qat'iy"
  ];

  var UZ_TRUE_SET = new Set([
    "choy", "choyxona", "chol", "cho'l", "chiroyli", "chiroq", "chiq", "chiqmoq",
    "achchiq", "ochiq", "kichik", "yaxshi", "ish", "ishonch", "tush", "tushun",
    "qush", "bosh", "boshqa", "yosh", "go'sht", "o'zbekiston", "o'zbek", "to'g'ri",
    "qo'shiq", "qishloq", "bog'cha", "shoir", "shifokor", "shokolad", "mashina",
    "qish", "shoshilinch", "shuhrat", "ruchka", "osh", "tosh", "qosh", "tashqi",
    "ichki", "kecha", "ko'cha", "uchun", "necha", "qancha", "eshik", "shkaf",
    "shtab", "shlang", "shrift", "shlem", "yeyish", "yemoq", "shamol", "sharq",
    "shaxs", "shakl", "shahmat", "shayton", "shashlik", "shurpa", "shuba", "shahar",
    "shahri", "shart", "sher", "shox", "shoh", "shol", "shon", "shor", "sho'r",
    "shunday", "shunaqa", "shuncha", "chin", "chop", "chora", "chorak", "chiz",
    "chiziq", "chegara", "chek", "chelak", "chamasi", "chana", "chang", "chap",
    "chaqir", "charchoq", "chashma", "shirin", "shisha", "shovqin", "shoshil",
    "shoxobcha", "shug'ullan", "shum", "shunga", "shuning", "shunchaki", "sharoit",
    "o'quvchi", "o'qituvchi", "o'qish", "o'g'il", "ko'ngil", "so'z", "ko'z", "yo'l",
    "och", "ich", "eshit", "oshxona", "xushxabar", "gap", "gaplash", "ishla", "toshkent",
    "chorshanba", "sharbat", "alisher", "nashr", "mashq", "qarash", "tushuntir",
    "samarqand", "buxoro", "farg'ona", "andijon", "qashqadaryo", "surxondaryo", "xorazm",
    "qoraqalpog'iston", "salom", "dunyo", "matn", "respublika", "alifbo", "yoz", "yangi",
    "kitob", "o'qi", "maktab", "bor", "kel", "bugun", "ertaga", "bekat", "men", "biz",
    "bu", "shu", "ham", "bilan", "bo'l", "yil", "kun", "ravon", "yur", "qil", "chiq"
  ]);

  var CORE_EN_SET = new Set([
    "chat", "chats", "chatted", "chatting", "chatbot", "chatbots",
    "channel", "channels", "change", "changes", "changed", "changing",
    "chart", "charts", "charter", "check", "checks", "checked", "checking",
    "chill", "chills", "chilled", "chilling", "chip", "chips", "choice",
    "choose", "chosen", "chrome", "church", "share", "shares", "shared",
    "sharing", "shake", "shampoo", "shape", "sharp", "she", "sheet", "shell",
    "shift", "shine", "ship", "shirt", "shock", "shoe", "shoes", "shop",
    "shopping", "short", "shot", "should", "shoulder", "show", "shows",
    "showed", "shown", "shower", "shut", "shy", "youtube", "google", "apple",
    "windows", "iphone", "ipad", "macbook", "whatsapp", "telegram", "instagram",
    "facebook", "twitter", "tiktok", "linkedin", "github", "microsoft", "excel",
    "word", "powerpoint", "photoshop", "english", "russian", "spanish",
    "cache", "sketch", "match", "watch", "switch", "pitch", "batch", "patch",
    "edge", "browser", "extension", "software", "hardware", "online", "offline",
    "chatgpt", "sheets", "chocolate", "machine", "teacher", "fashion", "push", "blush",
    "shakespeare", "schengen", "shmidt", "school", "search", "branch",
    "o'connor", "o'neill", "o'neil", "o'brien", "o'malley"
  ]);

  var SPELLING_EXCEPTIONS = new Set(["is'hoq", "as'hob"]);
  // Strong Russian signals only. Shared Cyrillic spellings still need context.
  var RUSSIAN_WORDS = new Set([
    'русский', 'русская', 'русское', 'русские', 'решение', 'привет', 'здравствуйте',
    'спасибо', 'пожалуйста', 'что', 'это', 'чтобы', 'который', 'которые', 'сегодня',
    'завтра', 'потому', 'письмо', 'перевод', 'добрый', 'доброе', 'день', 'утро',
    'здесь', 'сейчас', 'объявление', 'открылся', 'написано', 'написан', 'международный'
  ]);

  var UZ_SUFFIXES = [
    "larimizning", "larimizdan", "larimizga", "larimizni", "larimizda",
    "laringizning", "laringizdan", "laringizga", "laringizni", "laringizda",
    "larining", "laridan", "lariga", "larini", "larida",
    "imizning", "imizdan", "imizga", "imizni", "imizda",
    "ingizning", "ingizdan", "ingizga", "ingizni", "ingizda",
    "chilik", "liklar", "dagi", "niki", "ning", "lar", "dan", "ga", "ka", "qa",
    "da", "ni", "miz", "ngiz", "si", "chi", "lik", "siz", "li", "gi", "ki", "qi",
    "moq", "yap", "di", "dim", "ding", "dik", "dingiz", "gan", "aman", "adi", "ash", "qina", "gina", "kina",
    "ajak", "ar", "mas", "ish", "uv", "im", "ing", "i"
  ];

  var dynamicUzSet = new Set();
  var dynamicRejectSet = new Set();
  var suffixes = UZ_SUFFIXES;

  function setDictionaries(uzIterable, rejectIterable, suffixList) {
    if (uzIterable) dynamicUzSet = new Set(Array.from(uzIterable, wordKey));
    if (rejectIterable) dynamicRejectSet = new Set(Array.from(rejectIterable, wordKey));
    if (suffixList) {
      suffixes = Array.from(new Set(UZ_SUFFIXES.concat(suffixList.filter(function (suffix) {
        return typeof suffix === 'string' && /^[a-z]+$/.test(suffix);
      })))).sort(function (a, b) {
        return b.length - a.length;
      });
    }
  }

  function normalizeApostrophes(str) {
    return String(str || '').replace(APOSTROPHE_RE, "'");
  }

  function wordKey(str) {
    return normalizeApostrophes(str).normalize('NFC').toLowerCase();
  }

  function isUpper(ch) {
    return ch !== ch.toLowerCase() && ch === ch.toUpperCase();
  }

  function isCyrVowel(ch) {
    return /^[аеёиоуўэюяАЕЁИОУЎЭЮЯ]$/.test(ch);
  }

  function inUzLexicon(w) {
    if (UZ_TRUE_SET.has(w) || dynamicUzSet.has(w)) return true;
    if ((w.endsWith('kk') || w.endsWith('qq')) && inUzLexicon(w.slice(0, -1))) return true;
    if (w.endsWith('g') && inUzLexicon(w.slice(0, -1) + 'k')) return true;
    if (w.endsWith("g'") && inUzLexicon(w.slice(0, -2) + 'q')) return true;
    return false;
  }

  function findUzbekStem(word, depth) {
    if (inUzLexicon(word)) return word;
    if (depth === 0) return null;
    for (var i = 0; i < suffixes.length; i++) {
      var suffix = suffixes[i];
      if (word.length < suffix.length + 2 || !word.endsWith(suffix)) continue;
      var stem = findUzbekStem(word.slice(0, -suffix.length), depth - 1);
      if (stem) return stem;
    }
    return null;
  }

  function isForeignWord(word) {
    return CORE_EN_SET.has(word) || dynamicRejectSet.has(word);
  }

  function analyzeWord(rawWord, customExceptions) {
    var key = wordKey(rawWord).trim();
    var low = key.replace(/^'+|'+$/g, '');
    if (/^[og]'$/.test(key)) {
      return { convert: true, layer: 'uz-apostrophe', reason: "O‘zbekcha o‘ yoki g‘ harfi aniqlandi" };
    }
    if (low.length < 2) {
      return { convert: false, layer: 'short', reason: "Juda qisqa belgi" };
    }
    if (customExceptions && Object.prototype.hasOwnProperty.call(customExceptions, low)) {
      var val = customExceptions[low];
      return {
        convert: Boolean(val),
        customReplacement: typeof val === 'string' && val ? val : null,
        layer: 'user-exception',
        reason: "Foydalanuvchi istisno ro'yxati"
      };
    }
    if (SPELLING_EXCEPTIONS.has(key)) {
      return { convert: false, layer: 'spelling', reason: "Imlo istisnosi" };
    }
    var apostrophe = low.indexOf("'");
    var foreignStem = apostrophe >= 3 && suffixes.includes(low.slice(apostrophe + 1))
      ? low.slice(0, apostrophe) : low;
    if (CORE_EN_SET.has(foreignStem) || (!UZ_TRUE_SET.has(low) && (isForeignWord(low) || isForeignWord(foreignStem)))) {
      return { convert: false, layer: 'foreign-lexicon', reason: "Xorijiy so'z yoki atama himoyalangan" };
    }
    if (!UZ_LAT_RE.test(rawWord)) {
      return { convert: false, layer: 'review', reason: "Yozuvni tekshirish kerak" };
    }
    if (inUzLexicon(low)) {
      return { convert: true, layer: 'uz-lexicon', reason: "O'zbekcha lug'atda tasdiqlangan" };
    }
    var stem = findUzbekStem(low, 4);
    if (stem) {
      return { convert: true, layer: 'uz-morphology', reason: "O'zbekcha o'zak: " + stem };
    }
    if (/[og]'/.test(key) && !/^[Oo]['ʻ’‘ʼ´‛′\x60][A-Z]/.test(rawWord)) {
      return { convert: true, layer: 'uz-apostrophe', reason: "O‘zbekcha o‘ yoki g‘ harfi aniqlandi" };
    }

    var engSufs = ['ers', 'ing', 'tion', 'sion', 'ment', 'ness', 'able', 'ible', 'ship', 'hood', 'ware', 'ed', 'er', 'es', 'ly', 's'];
    for (var e = 0; e < engSufs.length; e++) {
      var es = engSufs[e];
      if (low.length > es.length + 2 && low.endsWith(es)) {
        var rt = low.slice(0, -es.length);
        if (isForeignWord(rt) || isForeignWord(rt + 'e')) {
          return { convert: false, layer: 'foreign-morphology', reason: "Inglizcha o'zak (" + rt + ") + -" + es + " qo'shimchasi" };
        }
      }
    }

    if (/(w|th|wh|ck|qu|tch|dge|ght|sch|chr|chl|shr)/.test(low) || /(ll|ss|ff|zz|nge)$/.test(low) || /^(chart|charg|chanc|chant|chasm|chalk|champ|chapt|charl)/.test(low)) {
      return { convert: false, layer: 'phonotactic', reason: "O'zbek tiliga xos bo'lmagan harf birikmasi (fonotaktik himoya)" };
    }

    return { convert: false, layer: 'review', reason: "Lug‘atda tasdiqlanmadi. Tekshirish kerak." };
  }

  function convertOldLatToken(tok) {
    var letters = { o: 'ö', g: 'ğ', s: 'ş', c: 'ç' };
    return tok.replace(OLD_LAT_PATTERN, function (pair) {
      var letter = letters[pair[0].toLowerCase()];
      return isUpper(pair[0]) ? letter.toUpperCase() : letter;
    });
  }

  function newLatToOldLat(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var next = text[i + 1] || '';
      var nextIsUpper = next && isUpper(next);
      switch (ch) {
        case 'Ö': out += "O'"; break;
        case 'ö': out += "o'"; break;
        case 'Ğ': out += "G'"; break;
        case 'ğ': out += "g'"; break;
        case 'Ş': out += nextIsUpper ? 'SH' : 'Sh'; break;
        case 'ş': out += 'sh'; break;
        case 'Ç': out += nextIsUpper ? 'CH' : 'Ch'; break;
        case 'ç': out += 'ch'; break;
        case 'Ñ': out += nextIsUpper ? 'NG' : 'Ng'; break;
        case 'ñ': out += 'ng'; break;
        default: out += ch;
      }
    }
    return out;
  }

  function cyrToLatin(text, toNew) {
    var CYR_MAP = {
      'А': 'A', 'а': 'a', 'Б': 'B', 'б': 'b', 'В': 'V', 'в': 'v',
      'Г': 'G', 'г': 'g', 'Д': 'D', 'д': 'd', 'Ж': 'J', 'ж': 'j',
      'З': 'Z', 'з': 'z', 'И': 'I', 'и': 'i', 'Й': 'Y', 'й': 'y',
      'К': 'K', 'к': 'k', 'Л': 'L', 'л': 'l', 'М': 'M', 'м': 'm',
      'Н': 'N', 'н': 'n', 'О': 'O', 'о': 'o', 'П': 'P', 'п': 'p',
      'Р': 'R', 'р': 'r', 'С': 'S', 'с': 's', 'Т': 'T', 'т': 't',
      'У': 'U', 'у': 'u', 'Ф': 'F', 'ф': 'f', 'Х': 'X', 'х': 'x',
      'Ҳ': 'H', 'ҳ': 'h', 'Қ': 'Q', 'қ': 'q', 'Ғ': "G'", 'ғ': "g'",
      'Ў': "O'", 'ў': "o'", 'Ы': 'I', 'ы': 'i', 'Э': 'E', 'э': 'e',
      'Ъ': "'", 'ъ': "'"
    };
    var NEW_CYR_MAP = { 'Ў': 'Ö', 'ў': 'ö', 'Ғ': 'Ğ', 'ғ': 'ğ', 'Ш': 'Ş', 'ш': 'ş', 'Ч': 'Ç', 'ч': 'ç' };
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var prev = text[i - 1] || '';
      var next = text[i + 1] || '';
      var nextIsUpper = next && isUpper(next);
      if (toNew && NEW_CYR_MAP[ch]) { out += NEW_CYR_MAP[ch]; continue; }
      if (ch === 'Е' || ch === 'е') {
        var atWordStart = !prev || !/[А-Яа-яЁёЎўҚқҒғҲҳ]/.test(prev);
        var afterVowelOrSign = isCyrVowel(prev) || prev === 'ъ' || prev === 'Ъ' || prev === 'ь' || prev === 'Ь';
        out += (atWordStart || afterVowelOrSign)
          ? (ch === 'Е' ? (nextIsUpper ? 'YE' : 'Ye') : 'ye')
          : (ch === 'Е' ? 'E' : 'e');
        continue;
      }
      if (ch === 'Ё' || ch === 'ё') { out += ch === 'Ё' ? (nextIsUpper ? 'YO' : 'Yo') : 'yo'; continue; }
      if (ch === 'Ю' || ch === 'ю') { out += ch === 'Ю' ? (nextIsUpper ? 'YU' : 'Yu') : 'yu'; continue; }
      if (ch === 'Я' || ch === 'я') { out += ch === 'Я' ? (nextIsUpper ? 'YA' : 'Ya') : 'ya'; continue; }
      if (ch === 'Ч' || ch === 'ч') { out += ch === 'Ч' ? (nextIsUpper ? 'CH' : 'Ch') : 'ch'; continue; }
      if (ch === 'Ш' || ch === 'ш') { out += ch === 'Ш' ? (nextIsUpper ? 'SH' : 'Sh') : 'sh'; continue; }
      if (ch === 'Щ' || ch === 'щ') {
        out += toNew ? (ch === 'Щ' ? (nextIsUpper ? 'ŞÇ' : 'Şç') : 'şç')
          : (ch === 'Щ' ? (nextIsUpper ? 'SHCH' : 'Shch') : 'shch');
        continue;
      }
      if (ch === 'Ц' || ch === 'ц') {
        out += (isCyrVowel(prev) && isCyrVowel(next))
          ? (ch === 'Ц' ? (nextIsUpper ? 'TS' : 'Ts') : 'ts')
          : (ch === 'Ц' ? 'S' : 's');
        continue;
      }
      if (ch === 'Ь' || ch === 'ь') {
        if (next === 'о' || next === 'О') out += next === 'О' ? 'Y' : 'y';
        continue;
      }
      out += Object.prototype.hasOwnProperty.call(CYR_MAP, ch) ? CYR_MAP[ch] : ch;
    }
    return out;
  }

  function oldLatToCyr(text) {
    var s = normalizeApostrophes(text);
    s = s.replace(/\b([A-Za-z']+)/g, function (word) {
      var low = word.toLowerCase();
      for (var i = 0; i < VOWEL_HARD_SIGN_STEMS.length; i++) {
        if (low.startsWith(VOWEL_HARD_SIGN_STEMS[i])) return word.replace("'", '\uE000');
      }
      return word;
    });
    var SINGLE = {
      'A': 'А', 'a': 'а', 'B': 'Б', 'b': 'б', 'D': 'Д', 'd': 'д',
      'F': 'Ф', 'f': 'ф', 'G': 'Г', 'g': 'г', 'H': 'Ҳ', 'h': 'ҳ',
      'I': 'И', 'i': 'и', 'J': 'Ж', 'j': 'ж', 'K': 'К', 'k': 'к',
      'L': 'Л', 'l': 'л', 'M': 'М', 'm': 'м', 'N': 'Н', 'n': 'н',
      'O': 'О', 'o': 'о', 'P': 'П', 'p': 'п', 'Q': 'Қ', 'q': 'қ',
      'R': 'Р', 'r': 'р', 'S': 'С', 's': 'с', 'T': 'Т', 't': 'т',
      'U': 'У', 'u': 'у', 'V': 'В', 'v': 'в', 'X': 'Х', 'x': 'х',
      'Y': 'Й', 'y': 'й', 'Z': 'З', 'z': 'з', 'C': 'Ц', 'c': 'ц'
    };
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      var next = s[i + 1] || '';
      var pairLow = (ch + next).toLowerCase();
      if (pairLow === "o'") { out += ch === 'O' ? 'Ў' : 'ў'; i++; continue; }
      if (pairLow === "g'") { out += ch === 'G' ? 'Ғ' : 'ғ'; i++; continue; }
      if (pairLow === 'sh') { out += ch === 'S' ? 'Ш' : 'ш'; i++; continue; }
      if (pairLow === 'ch') { out += ch === 'C' ? 'Ч' : 'ч'; i++; continue; }
      if (pairLow === 'yo') { out += ch === 'Y' ? 'Ё' : 'ё'; i++; continue; }
      if (pairLow === 'yu') { out += ch === 'Y' ? 'Ю' : 'ю'; i++; continue; }
      if (pairLow === 'ya') { out += ch === 'Y' ? 'Я' : 'я'; i++; continue; }
      if (pairLow === 'ye') { out += ch === 'Y' ? 'Е' : 'е'; i++; continue; }
      if (pairLow === 'ts') { out += ch === 'T' ? 'Ц' : 'ц'; i++; continue; }
      if (ch === '\uE000' || ch === "'") { out += 'ъ'; continue; }
      if (ch === 'E' || ch === 'e') {
        var prev = i > 0 ? s[i - 1] : '';
        var atStart = !prev || !/[A-Za-z'\uE000]/.test(prev);
        out += atStart ? (ch === 'E' ? 'Э' : 'э') : (ch === 'E' ? 'Е' : 'е');
        continue;
      }
      out += Object.prototype.hasOwnProperty.call(SINGLE, ch) ? SINGLE[ch] : ch;
    }
    return out;
  }

  function detectScript(text) {
    if (!text) return 'oldlat';
    if (CYR_RE.test(text)) return LAT_RE.test(text) ? 'mixed' : 'cyr';
    if (NEW_LAT_RE.test(text)) return 'newlat';
    return 'oldlat';
  }

  function cyrillicRuns(text) {
    return Array.from(text.matchAll(CYR_RUN_RE), function (match) {
      var uzbek = 0;
      var foreign = 0;
      match[0].split(/\s+/).forEach(function (word) {
        if (RUSSIAN_WORDS.has(wordKey(word))) foreign++;
        else if (UZ_CYR_LETTER_RE.test(word) || findUzbekStem(wordKey(cyrToLatin(word, false)), 2)) uzbek++;
      });
      return { end: match.index + match[0].length, uzbek: uzbek, foreign: foreign };
    });
  }

  function exceptionKey(text) {
    return wordKey(text).trim().replace(/\s+/g, ' ');
  }

  function makeExceptions(exceptions) {
    var entries = new Map();
    if (Array.isArray(exceptions)) {
      exceptions.forEach(function (item) {
        if (!item || typeof item.src !== 'string' || !item.src.trim()) return;
        var key = exceptionKey(item.src);
        var value = typeof item.dst === 'string' ? item.dst : '';
        entries.set(key, value.trim() && value.trim() !== item.src.trim() ? value : false);
      });
    } else if (exceptions) {
      Object.keys(exceptions).forEach(function (word) {
        if (word.trim()) entries.set(exceptionKey(word), exceptions[word]);
      });
    }
    return entries;
  }

  function conversionPattern(exceptions) {
    if (exceptions.size === 0) return TOKEN_RE;
    var source = Array.from(exceptions.keys()).sort(function (a, b) { return b.length - a.length; })
      .map(function (key) {
        return key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace(/ /g, '[^\\S\\r\\n]+').replace(/'/g, APOSTROPHE_CLASS);
      }).join('|');
    var inflection = '(?:' + APOSTROPHE_CLASS + '(?:' + suffixes.join('|') + '))?';
    return new RegExp('(' + PROTECTED_SOURCE + ')|(?<!' + WORD_CHAR + ')(' + source + ')' +
      inflection + '(?!' + WORD_CHAR + ')|(' + WORD_SOURCE + ')', 'giu');
  }

  function convertText(text, dir, opts, edits) {
    if (!text) return '';
    var d = dir || 'auto2new';
    var smart = !opts || opts.smart !== false;
    var exceptions = makeExceptions(opts && opts.exceptions);
    var toNew = d !== 'new2oldlat' && d !== 'oldlat2cyr' && d !== 'new2cyr' && d !== 'cyr2oldlat';
    var auto = d === 'auto2new';
    var runs = smart && auto && CYR_RE.test(text) ? cyrillicRuns(text) : [];
    var runIndex = 0;
    var rawPrefix = 0;
    var outputPrefix = 0;

    return text.replace(conversionPattern(exceptions), function (raw, protectedText, userMatch, word, offset) {
      var output = raw;
      var layer = '';
      var reason = '';
      var replacement = userMatch && exceptions.get(exceptionKey(userMatch));
      if (protectedText) {
        layer = 'protected';
        reason = "Havola, manzil yoki kod saqlandi";
      } else if (userMatch && replacement !== true) {
        output = typeof replacement === 'string' && replacement ? replacement + raw.slice(userMatch.length) : raw;
        layer = 'user-exception';
        reason = "Foydalanuvchi istisnosi";
      } else if (CYR_RE.test(raw)) {
        var cyrWord = wordKey(raw).replace(/^'+|'+$/g, '');
        if (d === 'oldlat2new' || d === 'new2oldlat' || d === 'new2cyr' || d === 'oldlat2cyr') return raw;
        while (runs[runIndex] && runs[runIndex].end <= offset) runIndex++;
        var run = runs[runIndex];
        var uzbekLetter = UZ_CYR_LETTER_RE.test(cyrWord);
        if (!UZ_CYR_RE.test(cyrWord) || (smart && (RUSSIAN_WORDS.has(cyrWord) || (run && run.foreign && !uzbekLetter && run.foreign >= run.uzbek)))) {
          layer = 'foreign-cyrillic';
          reason = "Xorijiy kirill yozuvi saqlandi";
        } else if (run && !uzbekLetter && !run.uzbek) {
          layer = 'review';
          reason = "Kirill yozuvidagi so‘z tilini tekshirish kerak";
        } else {
          output = cyrToLatin(raw, toNew);
          layer = 'cyrillic';
          reason = "Kirilldan lotinga o‘girildi";
        }
      } else if (d === 'new2oldlat') {
        output = newLatToOldLat(raw);
      } else if (d === 'new2cyr' || d === 'oldlat2cyr') {
        output = oldLatToCyr(d === 'new2cyr' ? newLatToOldLat(raw) : raw);
      } else if (toNew) {
        var candidate = convertOldLatToken(raw);
        if (candidate !== raw) {
          var analysis = smart && replacement !== true ? analyzeWord(raw) : null;
          if (analysis) {
            layer = analysis.layer;
            reason = analysis.reason;
          }
          if (!analysis || analysis.convert) output = candidate;
        }
      }
      if (edits && (output !== raw || /^(foreign|protected|user-exception|review|spelling)/.test(layer))) {
        outputPrefix += offset - rawPrefix;
        edits.push({ input: raw, output: output, start: outputPrefix, layer: layer, reason: reason });
        rawPrefix = offset + raw.length;
        outputPrefix += output.length;
      }
      return output;
    });
  }

  function convert(text, dir, opts) {
    return convertText(text, dir, opts);
  }

  function convertDetailed(text, dir, opts) {
    var edits = [];
    return { text: convertText(text, dir, opts, edits), edits: edits };
  }

  var api = {
    version: '2.1.0',
    convert: convert,
    convertDetailed: convertDetailed,
    convertWordRaw: convertOldLatToken,
    detectScript: detectScript,
    analyzeWord: analyzeWord,
    shouldConvertWord: function (w) { return analyzeWord(w).convert; },
    setDictionaries: setDictionaries
  };

  global.AlifCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);

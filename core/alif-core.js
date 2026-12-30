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

  // Right-to-left order. A slot can be empty, but it can only be used once.
  var NOUN_ENDINGS = [
    ['dir', 'gina', 'kina', 'qina', 'ku', 'mi'],
    ['ning', 'dan', 'dagi', 'gacha', 'ga', 'ka', 'qa', 'da', 'ni'],
    ['imiz', 'ingiz', 'ngiz', 'miz', 'im', 'ing', 'si', 'm', 'ng', 'i'],
    ['lar'],
    ['dagi', 'niki']
  ];
  var VERB_ENDINGS = [
    ['laringiz', 'dingiz', 'yapsiz', 'dir', 'lar', 'miz', 'siz', 'man', 'san', 'ngiz', 'ng', 'm', 'k'],
    ['di'],
    ['moqda', 'moqchi', 'yapti', 'yap', 'ayotgan', 'ayotib', 'adigan', 'gan', 'kan', 'qan',
      'ganda', 'guncha', 'moq', 'di', 'adi', 'ydi', 'sa', 'ib', 'ip', 'b', 'ish', 'sh', 'uv', 'ar', 'a', 'y'],
    ['ma'],
    ['tir', 'dir', 'kaz', 'giz', 'qiz', 'sat', 'ir', 'iz', 'il', 'in', 'ish', 't', 'sh']
  ];
  // Each pair lists the input and output word classes of a productive suffix.
  var DERIVATIONS = {
    chilik: ['n', 'n'], lik: ['na', 'n'], chi: ['n', 'n'], kor: ['n', 'n'],
    dosh: ['n', 'n'], xon: ['n', 'n'], xona: ['n', 'n'], zor: ['n', 'n'], goh: ['n', 'n'],
    li: ['n', 'a'], siz: ['n', 'a'], iy: ['n', 'a'], roq: ['a', 'a'], cha: ['nav', 'na'],
    dek: ['n', 'a'], inchi: ['n', 'a'], nchi: ['n', 'a'], ta: ['n', 'n'],
    lash: ['na', 'v'], lan: ['na', 'v'], la: ['na', 'v'],
    ish: ['v', 'n'], sh: ['v', 'n'], uv: ['v', 'n'], gan: ['v', 'na'], qan: ['v', 'na'],
    kan: ['v', 'na'], ayotgan: ['v', 'na'], adigan: ['v', 'na'], i: ['a', 'v']
  };
  var derivationSuffixes = Object.keys(DERIVATIONS);
  var POS_CLASSES = { NOUN: 'n', NUM: 'n', PRON: 'n', ADJ: 'a', ADV: 'a', VERB: 'v', AUX: 'v' };
  var NAME_AFTER = /^(?:shahr(?:i|ida|idan|iga)|shahar(?:i|da|dan|ga)?|viloyat(?:i|ida|idan|iga)|brend(?:i|ning)?|kompaniyasi|janoblari)$/;
  var NAME_BEFORE = /^(?:janob|xonim|mr|mrs|ms|dr)$/;
  var LEFT_ELEMENTS = [
    { form: 'no', input: 'a', output: 'a' },
    { form: 'xush', input: 'na', output: 'a' },
    { form: 'tosh', input: 'n', output: 'n' }
  ];
  var UZ_FUNCTION_WORDS = new Set([
    'va', 'bilan', 'uchun', 'haqida', 'ammo', 'lekin', 'chunki', 'yoki', 'ham',
    'men', 'sen', 'biz', 'siz', 'ular', 'bu', 'shu', "o'sha", 'qanday', 'kabi',
    'edi', 'ekan', 'emas', 'deb', 'esa', 'kerak', 'keyin', 'oldin'
  ]);
  var EN_FUNCTION_WORDS = new Set([
    'the', 'of', 'and', 'with', 'from', 'to', 'for', 'is', 'are', 'was', 'were',
    'this', 'these', 'those', 'they', 'you', 'we', 'he', 'she', 'it', 'its',
    'his', 'her', 'their', 'please', 'will', 'have', 'has', 'been', 'should'
  ]);
  var EN_SUFFIXES = ['ers', 'ing', 'tion', 'sion', 'ment', 'ness', 'able', 'ible',
    'ship', 'hood', 'ware', 'ed', 'er', 'es', 'ly', 's'];

  var dynamicUzSet = new Set();
  var dynamicRejectSet = new Set();
  var suffixes = UZ_SUFFIXES;
  var languageProfile = null;
  var corpusForms = new Map();
  var corpusLemmas = new Set();
  var corpusFunctionWords = new Set();
  var corpusPos = {};
  var corpusProper = new Set();
  var foreignPlaces = new Set();
  var reviewedNames = new Set();
  var reviewedPhrases = [];
  var reviewedRoots = new Map();
  var regionalWords = new Map();

  function setDictionaries(uzIterable, rejectIterable, suffixList, profile, names, reviewed) {
    if (uzIterable) dynamicUzSet = new Set(Array.from(uzIterable, wordKey));
    if (rejectIterable) dynamicRejectSet = new Set(Array.from(rejectIterable, wordKey));
    if (suffixList) {
      suffixes = Array.from(new Set(UZ_SUFFIXES.concat(suffixList.filter(function (suffix) {
        return typeof suffix === 'string' && /^[a-z]+$/.test(suffix);
      })))).sort(function (a, b) {
        return b.length - a.length;
      });
    }
    if (profile) {
      languageProfile = profile.trigrams || null;
      corpusForms = new Map(Object.entries(profile.forms || {}));
      corpusLemmas = new Set(corpusForms.values());
      corpusFunctionWords = new Set(profile.functions || []);
      corpusPos = profile.pos || {};
      corpusProper = new Set(profile.proper || []);
    }
    if (names) foreignPlaces = new Set(names.places || []);
    if (reviewed) {
      reviewedRoots = new Map(Object.entries(reviewed.roots || {}));
      regionalWords = new Map(Object.entries(reviewed.regional || {}));
      reviewedNames = new Set(Object.keys(reviewed.foreignNames || {}));
      reviewedPhrases = Object.keys(reviewed.foreignPhrases || {}).map(function (phrase) { return phrase.split(' '); });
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

  function inUzLexicon(word) {
    return UZ_TRUE_SET.has(word) || reviewedRoots.has(word) || dynamicUzSet.has(word) || corpusLemmas.has(word) || corpusForms.has(word);
  }

  function indexedName(word) {
    return foreignPlaces.has(word) || reviewedNames.has(word) ||
      corpusProper.has(word) && !inUzLexicon(word) && !(/^[a-z']+(?:iston|obod)$/.test(word) && /[og]'/.test(word));
  }

  function inflectedNameMatches(word, stem) {
    return word === stem || word.startsWith(stem) && suffixes.includes(word.slice(stem.length).replace(/^'/, ''));
  }

  function inReviewedPhrase(word, readContext) {
    if (!readContext) return false;
    return reviewedPhrases.some(function (pair) {
      return word === pair[0] && inflectedNameMatches(readContext().after, pair[1]) ||
        inflectedNameMatches(word, pair[1]) && readContext().before === pair[0];
    });
  }

  function indexedCyrillicName(word) {
    var latin = wordKey(cyrToLatin(word, false));
    if (inUzLexicon(latin)) return false;
    if (indexedName(latin)) return true;
    var parsed = parseInflection(latin);
    return !parsed.known && parsed.foreign && indexedName(parsed.foreign.root);
  }

  function dictionaryStem(stem, firstSuffix, verb) {
    if (inUzLexicon(stem) && (!corpusForms.has(stem) || corpusLemmas.has(stem))) return stem;
    if (verb && inUzLexicon(stem + 'moq')) return stem;
    if (/^[aeiou]/.test(firstSuffix)) {
      var restored = stem.replace(/g'$|g$/, function (sound) { return sound === "g'" ? 'q' : 'k'; });
      if (restored !== stem && inUzLexicon(restored)) return restored;
      // Possessive endings can drop an unstressed vowel (shahar → shahri).
      var attested = corpusForms.get(stem + firstSuffix);
      if (attested && attested !== stem + firstSuffix && inUzLexicon(attested)) return attested;
    }
    return null;
  }

  function derivedStem(stem, firstSuffix, classes, depth, requireDerivation) {
    var root = !requireDerivation && dictionaryStem(stem, firstSuffix, classes.includes('v'));
    var observed = root && (reviewedRoots.get(root) || corpusPos[root]);
    if (root && (!observed || observed.some(function (pos) { return classes.includes(POS_CLASSES[pos]); }))) {
      return { root: root, affixes: [] };
    }
    if (depth === 0) return null;
    for (var left of LEFT_ELEMENTS) {
      if (classes.includes(left.output) && stem.startsWith(left.form) && stem.length >= left.form.length + 4) {
        var right = derivedStem(stem.slice(left.form.length), '', left.input, depth - 1);
        if (right && !right.prefix) return { root: right.root, affixes: right.affixes, prefix: left.form };
      }
    }
    for (var suffix of derivationSuffixes) {
      var rule = DERIVATIONS[suffix];
      if (!Array.from(rule[1]).some(function (kind) { return classes.includes(kind); }) ||
          stem.length < suffix.length + 2 || !stem.endsWith(suffix)) continue;
      var inner = derivedStem(stem.slice(0, -suffix.length), suffix, rule[0], depth - 1);
      if (inner) return { root: inner.root, affixes: inner.affixes.concat(suffix), prefix: inner.prefix };
    }
    if (!requireDerivation && classes.includes('v')) {
      for (var voice of VERB_ENDINGS[4]) {
        if (stem.length < voice.length + 2 || !stem.endsWith(voice)) continue;
        var base = derivedStem(stem.slice(0, -voice.length), voice, 'v', depth - 1);
        if (base) return { root: base.root, affixes: base.affixes.concat(voice), prefix: base.prefix };
      }
    }
    return null;
  }

  function parseInflection(word) {
    var known = null;
    var foreign = null;
    var possible = null;
    function visit(stem, endings, slot, chain, verb, nested) {
      var parsed = derivedStem(stem, chain[0] || '', verb ? 'v' : 'na', 3);
      if (parsed && (chain.length || parsed.affixes.length || parsed.prefix)) {
        var combined = parsed.affixes.concat(chain);
        if (!known || parsed.root.length > known.root.length ||
            parsed.root === known.root && combined.length < known.affixes.length) {
          known = { root: parsed.root, affixes: combined };
          if (parsed.prefix) known.prefix = parsed.prefix;
        }
      }
      if (chain.length) {
        if ((CORE_EN_SET.has(stem) || !verb && indexedName(stem)) &&
            (!foreign || stem.length > foreign.root.length)) {
          foreign = { root: stem, affixes: chain, definite: CORE_EN_SET.has(stem) };
        }
        // One short ending is weak evidence. An affix chain or a productive
        // multi-letter ending can support a previously unknown stem.
        var length = word.length - stem.length;
        if (stem.length >= 4 && (length >= 5 || chain.length >= 2 && length >= 4) &&
            (!possible || chain.length > possible.affixes.length ||
              (chain.length === possible.affixes.length && stem.length < possible.root.length))) {
          possible = { root: stem, affixes: chain };
        }
      }
      for (var i = slot; i < endings.length; i++) {
        for (var suffix of endings[i]) {
          if (stem.length >= suffix.length + 2 && stem.endsWith(suffix)) {
            var rootPart = stem.slice(0, -suffix.length);
            var affixes = [suffix].concat(chain);
            if (!nested && !verb && (suffix === 'dagi' || suffix === 'niki')) {
              visit(rootPart, endings, 0, affixes, verb, true);
            } else {
              visit(rootPart, endings, i + 1, affixes, verb, nested);
            }
          }
        }
      }
    }
    visit(word, NOUN_ENDINGS, 0, [], false);
    visit(word, VERB_ENDINGS, 0, [], true);
    if (!known) {
      for (var suffix of suffixes) {
        if (word.length < suffix.length + 2 || !word.endsWith(suffix)) continue;
        var root = dictionaryStem(word.slice(0, -suffix.length), suffix, true);
        if (root) { known = { root: root, affixes: [suffix] }; break; }
      }
    }
    return { known: known, possible: possible, foreign: foreign };
  }

  function profileScore(word) {
    if (!languageProfile || word.length < 4) return null;
    var framed = '^' + word + '$';
    var score = 0;
    var count = 0;
    for (var i = 0; i + 2 < framed.length; i++) {
      var value = languageProfile[framed.slice(i, i + 3)];
      if (typeof value !== 'number') continue;
      score += value;
      count++;
    }
    return count >= 3 ? score / count : null;
  }

  function isForeignWord(word) {
    return CORE_EN_SET.has(word) || dynamicRejectSet.has(word);
  }

  function englishStem(word) {
    for (var suffix of EN_SUFFIXES) {
      if (word.length < suffix.length + 3 || !word.endsWith(suffix)) continue;
      var base = word.slice(0, -suffix.length);
      var alternatives = [base, base + 'e'];
      if (base[base.length - 1] === base[base.length - 2]) alternatives.push(base.slice(0, -1));
      var found = alternatives.find(isForeignWord);
      if (found) return found;
    }
    return null;
  }

  function hasEnglishInflection(word) {
    if (isForeignWord(word + 'ing') || isForeignWord(word + 'ed')) return true;
    var doubled = word + word[word.length - 1];
    return isForeignWord(doubled + 'ing') || isForeignWord(doubled + 'ed') ||
      (word.endsWith('e') && isForeignWord(word.slice(0, -1) + 'ing'));
  }

  function morphologyDecision(analysis, reason) {
    var base = !analysis.prefix && derivedStem(analysis.root, '', 'nav', 3, true);
    if (base) analysis = { root: base.root, affixes: base.affixes.concat(analysis.affixes) };
    return {
      convert: true,
      layer: 'uz-morphology',
      analysis: analysis,
      reason: (analysis.prefix ? [analysis.prefix] : []).concat(analysis.root, analysis.affixes).join(' + ') + ' · ' + reason
    };
  }

  function reviewDiagnosis(word, morphology, context, reason) {
    var diagnostic = 'unknown-root';
    var possible = morphology.possible;
    if (reason === 'name') diagnostic = 'foreign-or-name';
    else if (reason === 'context' || morphology.known || possible && context.score < 3) diagnostic = 'insufficient-context';
    else {
      // Only used for review details. A plausible repair does not trigger conversion.
      var tail = /^[a-z']+$/.test(word) && suffixes.find(function (suffix) {
        return word.length >= suffix.length + 2 && word.endsWith(suffix);
      });
      if (tail) {
        var stem = word.slice(0, -tail.length);
        if (/^[aeiou]/.test(tail) && /[^aeiou]{2}$/.test(stem) &&
            Array.from('aeiou').some(function (vowel) {
              return inUzLexicon(stem.slice(0, -1) + vowel + stem.slice(-1));
            })) diagnostic = 'stem-alternation';
        else if (parseInflection(stem).known) diagnostic = 'affix-order';
        else if (derivationSuffixes.some(function (suffix) {
          return stem.endsWith(suffix) && inUzLexicon(stem.slice(0, -suffix.length));
        })) diagnostic = 'derivational-suffix';
        else if (VERB_ENDINGS.some(function (slot) { return slot.includes(tail); }) && inUzLexicon(stem + 'moq')) diagnostic = 'verb-ending';
      }
    }
    return { convert: false, layer: 'review', diagnostic: diagnostic, analysis: morphology.known || possible };
  }

  function analyzeWord(rawWord, customExceptions, readContext) {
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
    if (inReviewedPhrase(low, readContext)) {
      return { convert: false, layer: 'foreign-name', reason: "Bir necha so‘zdan iborat atoqli nom saqlandi" };
    }
    var apostrophe = low.indexOf("'");
    var head = low.slice(0, apostrophe);
    var loanStem = apostrophe >= 3 && suffixes.includes(low.slice(apostrophe + 1)) &&
      (!/[og]/.test(low[apostrophe - 1]) || CORE_EN_SET.has(head) || indexedName(head)) ? head : low;
    if ((CORE_EN_SET.has(loanStem) && !reviewedRoots.has(loanStem)) ||
        (loanStem !== low && isForeignWord(loanStem) && !inUzLexicon(loanStem))) {
      return { convert: false, layer: 'foreign-lexicon', reason: "Xorijiy so'z yoki atama himoyalangan" };
    }
    if (!UZ_LAT_RE.test(rawWord)) {
      return { convert: false, layer: 'review', reason: "Yozuvni tekshirish kerak" };
    }
    var exactUzbek = inUzLexicon(low);
    var exactForeign = isForeignWord(low);
    if (indexedName(loanStem)) {
      var nameContext = exactUzbek && readContext ? readContext() : null;
      if (!exactUzbek || nameContext && nameContext.nameCue) {
        return { convert: false, layer: 'foreign-name', reason: "Atoqli nomning manbadagi yozilishi saqlandi" };
      }
    }
    if (regionalWords.has(low)) {
      var regionalContext = readContext && readContext();
      if (regionalContext && (regionalContext.score >= 2 || regionalContext.dialectCue) && !regionalContext.nameCue) {
        return { convert: true, layer: 'uz-context', reason: "Sheva yoki so‘zlashuv shakli: " + regionalWords.get(low) };
      }
      return Object.assign(reviewDiagnosis(low, {}, regionalContext || { score: 0 }, 'context'), {
        reason: "Bu shaklning tilini gapga qarab tekshiring"
      });
    }
    if (exactUzbek && !exactForeign && !hasEnglishInflection(low)) {
      var lemma = corpusForms.get(low);
      var inflected = lemma && lemma !== low && parseInflection(low).known;
      if (inflected && inflected.affixes.length > 1 && inflected.root !== low) {
        return morphologyDecision(inflected, "Korpus va qo‘shimcha tartibiga mos");
      }
      return { convert: true, layer: 'uz-lexicon', reason: lemma && lemma !== low
        ? "Korpusdagi o‘zak: " + lemma : "O‘zbekcha lug‘at yoki korpusda tasdiqlangan" };
    }
    var morphology = parseInflection(low);
    if (morphology.foreign && !exactUzbek && !inUzLexicon(morphology.foreign.root) &&
        (morphology.foreign.definite || !morphology.known)) {
      return { convert: false, layer: 'foreign-morphology',
        reason: "Xorijiy o‘zak: " + morphology.foreign.root + " + " + morphology.foreign.affixes.join(' + ') };
    }
    var context = readContext ? readContext() : { score: 0, sentenceStart: true };
    var scoreInContext = context.score;
    if (context.nameCue && !exactUzbek && !morphology.known) {
      return Object.assign(reviewDiagnosis(low, morphology, context, 'name'), {
        reason: "Yonidagi so‘zlar atoqli nom bo‘lishi mumkinligini ko‘rsatdi"
      });
    }
    if (exactUzbek) {
      if (scoreInContext <= -3) {
        return { convert: false, layer: 'foreign-context', reason: "Yonidagi so‘zlar inglizcha qo‘llanishni ko‘rsatdi" };
      }
      if (exactForeign && scoreInContext < (reviewedRoots.has(low) ? 1.5 : 3) && !UZ_FUNCTION_WORDS.has(low)) {
        return Object.assign(reviewDiagnosis(low, morphology, context, 'context'), {
          reason: "So‘z ikkala tilda uchraydi. Gap konteksti kerak."
        });
      }
      return { convert: true, layer: scoreInContext >= 3 ? 'uz-context' : 'uz-lexicon',
        reason: scoreInContext >= 3 ? "Gapdagi grammatik belgilar o‘zbekcha qo‘llanishni ko‘rsatdi" : "O‘zbekcha lug‘at yoki korpusda tasdiqlangan" };
    }
    if (morphology.known && scoreInContext > -3 && (!exactForeign || scoreInContext >= 3) &&
        (!englishStem(low) || scoreInContext >= 3)) {
      return morphologyDecision(morphology.known, "O‘zak tasdiqlangan");
    }
    if (!context.sentenceStart && isUpper(rawWord[0]) && /[og]'/.test(key)) {
      return Object.assign(reviewDiagnosis(low, morphology, context, 'name'), {
        reason: "Atoqli nomning asl yozilishini tekshirish kerak"
      });
    }
    if (!exactForeign && scoreInContext > -3 && /[og]'/.test(key) && !/^[Oo]['ʻ’‘ʼ´‛′\x60][A-Z]/.test(rawWord)) {
      return { convert: true, layer: 'uz-apostrophe', reason: "O‘zbekcha o‘ yoki g‘ harfi aniqlandi" };
    }

    var english = englishStem(low);
    if (exactForeign || english) {
      return { convert: false, layer: english ? 'foreign-morphology' : 'foreign-lexicon',
        reason: english ? "Inglizcha o‘zak: " + english : "Xorijiy so‘z yoki atama himoyalangan" };
    }

    if (/(w|th|wh|ck|tch|dge|ght|sch|chr|chl|shr)/.test(low) || /(ll|ss|ff|zz|nge)$/.test(low)) {
      return { convert: false, layer: 'foreign-phonotactic', reason: "Xorijiy yozuvga xos harf birikmasi" };
    }

    var score = profileScore(low);
    var possible = morphology.possible;
    if ((!context.sentenceStart && isUpper(rawWord[0])) || /[a-z][A-Z]|^[A-Z]{2}/.test(rawWord)) {
      return Object.assign(reviewDiagnosis(low, morphology, context, 'name'), {
        reason: "Bosh harf bilan yozilgan nomni tekshirish kerak"
      });
    }
    if (possible && score !== null && scoreInContext > -3) {
      var rootScore = profileScore(possible.root);
      var strongChain = possible.affixes.filter(function (suffix) { return suffix.length >= 2; }).length >= 3;
      if (rootScore !== null && ((scoreInContext >= 3 && score >= 0 && rootScore >= -12) ||
          (scoreInContext >= 3 && strongChain && score >= -3 && rootScore >= -26) ||
          (possible.affixes.length >= 2 && score >= 10 && rootScore >= 3))) {
        return morphologyDecision(possible, "Qo‘shimcha tartibi va yozuv namunasiga mos");
      }
    }
    if (scoreInContext >= 3 && score >= 7) {
      return { convert: true, layer: 'uz-context', reason: "Gap konteksti va so‘z tuzilishi o‘zbekchaga mos" };
    }
    if (scoreInContext <= -3 && score < 0) {
      return { convert: false, layer: 'foreign-context', reason: "Gap konteksti va yozuvi xorijiy so‘zga mos" };
    }
    return Object.assign(reviewDiagnosis(low, morphology, context), {
      reason: "O‘zak, qo‘shimcha va kontekstdan yetarli dalil topilmadi."
    });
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
        else {
          var latin = wordKey(cyrToLatin(word, false));
          if (UZ_CYR_LETTER_RE.test(word) || inUzLexicon(latin) || parseInflection(latin).known) uzbek++;
        }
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

  var CONTEXT_BOUNDARY = /[.!?;:\r\n“”«»]/;

  function wordContext(text, tokens, index) {
    var score = 0;
    function vote(token) {
      if (token.vote !== undefined) return token.vote;
      var result = 0;
      var key = wordKey(token[3] || '').replace(/^'+|'+$/g, '');
      if (CYR_RE.test(key)) {
        result = UZ_CYR_LETTER_RE.test(key) ? 2 : 0;
      } else if (key) {
        var oldKey = newLatToOldLat(key);
        if (UZ_FUNCTION_WORDS.has(oldKey)) result = 3;
        else if (EN_FUNCTION_WORDS.has(oldKey)) result = -3;
        else if (corpusFunctionWords.has(oldKey)) result = 2;
        else if (inUzLexicon(oldKey) && !isForeignWord(oldKey)) result = 1;
        else if (isForeignWord(oldKey)) result = -1;
        else if (/[og]'/.test(oldKey) || parseInflection(oldKey).known) result = 1;
        if (result > 0 && /(?:ning|ni|dan|ga|moqda|yapti)$/.test(oldKey) && !isForeignWord(oldKey)) result += 0.5;
      }
      token.vote = result;
      return result;
    }

    function boundary(i) {
      var previous = tokens[i - 1];
      return !previous || CONTEXT_BOUNDARY.test(text.slice(previous.index + previous[0].length, tokens[i].index));
    }

    if (!tokens[index].sentence) {
      var start = index;
      var end = index + 1;
      while (!boundary(start)) start--;
      while (end < tokens.length && !boundary(end)) end++;
      var prefix = [0];
      var evidence = [0];
      var sentence = { start: start, end: end, prefix: prefix, evidence: evidence };
      for (var i = start; i < end; i++) {
        var value = vote(tokens[i]);
        tokens[i].sentence = sentence;
        prefix.push(prefix[prefix.length - 1] + value);
        evidence.push(evidence[evidence.length - 1] + Math.abs(value));
      }
    }
    var span = tokens[index].sentence;
    var localStart = Math.max(span.start, index - 3);
    var localEnd = Math.min(span.end, index + 4);
    for (var near = localStart; near < localEnd; near++) {
      if (near !== index) score += vote(tokens[near]) * (Math.abs(near - index) === 1 ? 1 : 0.75);
    }
    var leftEnd = localStart - span.start;
    var rightStart = localEnd - span.start;
    var last = span.end - span.start;
    var distant = span.prefix[leftEnd] + span.prefix[last] - span.prefix[rightStart];
    var weight = span.evidence[leftEnd] + span.evidence[last] - span.evidence[rightStart];
    // A distant signal can break a tie. A mixed sentence cannot overwhelm adjacent words.
    if (weight && Math.abs(score) < 4) score += 3 * distant / (weight + 3);
    var before = index > span.start ? newLatToOldLat(wordKey(tokens[index - 1][3] || '')) : '';
    var after = index + 1 < span.end ? newLatToOldLat(wordKey(tokens[index + 1][3] || '')) : '';
    var dialectCue = /^(?:ayt|eyt)(?:ib|ip)$/.test(after) && tokens.slice(localStart, localEnd).some(function (token) {
      return /(?:lar(?:ning|imiz|ingiz|imizdan)|yapti|moqda)$/.test(wordKey(token[3] || ''));
    });
    return { score: score, sentenceStart: index === span.start, before: before, after: after,
      nameCue: NAME_AFTER.test(after) || NAME_BEFORE.test(before),
      dialectCue: dialectCue };
  }

  function convertText(text, dir, opts, edits) {
    if (!text) return '';
    var d = dir || 'auto2new';
    var smart = !opts || opts.smart !== false;
    var exceptions = makeExceptions(opts && opts.exceptions);
    var toNew = d !== 'new2oldlat' && d !== 'oldlat2cyr' && d !== 'new2cyr' && d !== 'cyr2oldlat';
    var auto = d === 'auto2new';
    var runs = smart && auto && CYR_RE.test(text) ? cyrillicRuns(text) : [];
    var pattern = conversionPattern(exceptions);
    var tokens = smart && toNew ? Array.from(text.matchAll(pattern)) : [];
    var tokenIndex = -1;
    var runIndex = 0;
    var rawPrefix = 0;
    var outputPrefix = 0;

    return text.replace(pattern, function (raw, protectedText, userMatch, word, offset) {
      tokenIndex++;
      var output = raw;
      var layer = '';
      var reason = '';
      var diagnostic = '';
      var suggestion;
      var parsed;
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
        if (smart && indexedCyrillicName(cyrWord)) {
          layer = 'foreign-name';
          reason = "Atoqli nomning kirillcha yozilishi saqlandi";
        } else if (!UZ_CYR_RE.test(cyrWord) || (smart && (RUSSIAN_WORDS.has(cyrWord) || (run && run.foreign && !uzbekLetter && run.foreign >= run.uzbek)))) {
          layer = 'foreign-cyrillic';
          reason = "Xorijiy kirill yozuvi saqlandi";
        } else if (run && !uzbekLetter && !run.uzbek) {
          layer = 'review';
          diagnostic = 'insufficient-context';
          suggestion = cyrToLatin(raw, toNew);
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
          var context;
          var analysis = smart && replacement !== true ? analyzeWord(raw, null, function () {
            if (!context) context = wordContext(text, tokens, tokenIndex);
            return context;
          }) : null;
          if (analysis) {
            layer = analysis.layer;
            reason = analysis.reason;
            diagnostic = analysis.diagnostic;
            parsed = analysis.analysis;
            suggestion = candidate;
          }
          if (!analysis || analysis.convert) output = candidate;
        }
      }
      if (edits && (output !== raw || /^(foreign|protected|user-exception|review|spelling)/.test(layer))) {
        outputPrefix += offset - rawPrefix;
        edits.push({ input: raw, output: output, inputStart: offset, start: outputPrefix, layer: layer,
          reason: reason, diagnostic: diagnostic || (layer.startsWith('foreign') ? 'foreign-or-name' : ''),
          suggestion: suggestion, analysis: parsed });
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
    version: '2.3.1',
    convert: convert,
    convertDetailed: convertDetailed,
    convertWordRaw: convertOldLatToken,
    detectScript: detectScript,
    analyzeWord: analyzeWord,
    analyzeMorphology: function (word) {
      var known = parseInflection(newLatToOldLat(wordKey(word).trim())).known;
      return known && morphologyDecision(known, '').analysis;
    },
    getLexicon: function () {
      return Array.from(new Set([...dynamicUzSet, ...UZ_TRUE_SET, ...corpusLemmas, ...reviewedRoots.keys()])).sort();
    },
    shouldConvertWord: function (w) { return analyzeWord(w).convert; },
    setDictionaries: setDictionaries
  };

  global.AlifCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);

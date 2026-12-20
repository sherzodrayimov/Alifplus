(function () {
  var SPECIAL_WB = [
    "şamol", "öqituvçilik", "ğalaba", "köça", "boğçalar", "işonçli", "töğrilik",
    "çiroyli", "yaşil", "qöşiqçilik", "mağrurlik", "öyinçoqlar", "taşakkurnoma",
    "çörakxona", "soğlomlaştiriş", "yönalişlar", "ğildiraklar", "şirinlik", "qöçqor",
    "uçqun", "maşğulotlar", "köprik", "ağdarilmoq", "beşafqatlik", "çumoli", "ösimlikşunoslik",
    "doğ", "quş", "sözlaşuv", "ğişt", "keça", "uluğvorlik", "şifokor", "tölqinlanmoq",
    "yağmurgir", "öçirğiç", "haşarotşunos", "çöntak", "muğombirlik", "quyöş", "taşvişlanmoq",
    "qisqiçbaqa", "bağir", "ötmiş", "şon-şuhrat", "çuçvara", "eğilmoq", "köriniş", "oşxona",
    "ğayratli", "töppa-töğri", "yaşamoq", "qöşniçilik", "buğdoyzor", "işçilar",
    "söroq", "çaraqlamoq", "lağmon", "şovqin-suron", "öquvçilik", "boğbonçilik", "peşona",
    "ğurur", "köngilçan", "aşulaçi", "tösiqlar", "çoynak", "tuğilmoq", "naqşinkor", "böri",
    "soğliqni", "şaharsozlik", "ölkaşunoslik", "ğazablanmoq", "keşikçi", "qölqop", "muşkullik",
    "bağri", "yöqolmoq", "taşqi", "ğizillamoq", "bölinma", "şoir", "çeçak", "oğirlik",
    "örmonçilik", "duşmançilik", "çin", "uğur", "şarqşunoslik", "kötarmoq", "ğamginlik",
    "işora", "qiliçbozlik", "böşliq", "çağirmoq", "tuşunçalar", "şaxsiyat", "öçmoq",
    "dağallik", "eşik", "çana", "yoğdu", "köçmançi", "haşar", "sönmoq", "çiroq",
    "mağlubiyat", "şubhalanmoq", "örganmoq", "buğlama", "oşpazlik", "çöp", "ğariblik",
    "yölak", "işlamoq", "böyinboğ", "çoğ", "şar", "öyin", "iğvogarlik", "pişirmoq",
    "qörqmoq", "töliq", "laşkarboşi", "çamanzor", "oğri", "özbekçilik", "nişon", "çoy",
    "ğoyaviy", "közgu", "baxşida", "çiqmoq", "soğ", "ösmoq", "şer", "çang-tözon", "toğ",
    "qişloq", "böy", "iştiyoq", "çizmoq", "ğoz", "töy", "paşşa", "çöl", "buğ", "ördak",
    "maşhur", "oğuz", "qöy", "çala", "ğam", "kömir", "aşyo", "çoçmoq", "boğlam", "şirin",
    "öqimoq", "ğazalxonlik", "kuçli", "söz", "naşriyot", "çömilmoq", "köşk", "oş", "köylak",
    "maşq", "toş", "öy", "raşq", "boğliq", "örin", "ğalat", "köz", "iş", "çap", "tuğ",
    "töla", "öç", "yoğ", "qöymoq", "maşinasozlik", "ölçaş", "duş", "bölak", "xursandçilik",
    "kömaklaşmoq", "beş", "uğurli", "töğriçilik", "ğayratşijoat", "şarqona", "çörakçi",
    "Özbekiston", "Ğalaba", "Şahar", "Çiroyli", "Töğri", "Qöşiq"
  ];

  var GENERAL_WB = SPECIAL_WB.concat([
    "kitob", "maktab", "talaba", "kelajak", "vatan", "bilim", "ilm", "fan", "madaniyat",
    "tarix", "adabiyot", "matematika", "dastur", "kompyuter", "internet", "texnologiya",
    "taraqqiyot", "hamkorlik", "döstlik", "tinçlik", "mehnat", "harakat", "natija",
    "senga", "menga", "teng", "keng", "tong", "yangi", "rang", "dengiz", "ming",
    "universitet", "diplomatiya", "iqtisodiyot", "xalqaro", "aloqa", "loyiha", "tizim"
  ]);

  var mode = "time";
  var focusMode = "special";
  var targetVal = 30;
  var words = [];
  var typedWords = [];
  var curIdx = 0;
  var startedAt = null;
  var timerId = null;
  var finished = false;
  var assisted = true;
  var bestWpm = Math.max(savedNumber("alif_best_wpm"), savedNumber("alif_tr_best"));
  var lastWpm = savedNumber("alif_tr_last");
  var runs = savedNumber("alif_tr_runs");
  var charErrors = {};
  try {
    var savedErrors = JSON.parse(localStorage.getItem("alif_tr_char_errors") || "{}") || {};
    Object.keys(savedErrors).forEach(function (ch) {
      if (/^[a-zöğşç]$/.test(ch) && Number.isSafeInteger(savedErrors[ch]) && savedErrors[ch] > 0) {
        charErrors[ch] = savedErrors[ch];
      }
    });
  } catch (e) {}

  function savedNumber(key) {
    try { return Math.max(0, parseInt(localStorage.getItem(key), 10) || 0); }
    catch (e) { return 0; }
  }

  function saveNumber(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (e) {}
  }

  function saveCharErrors() {
    try { localStorage.setItem("alif_tr_char_errors", JSON.stringify(charErrors)); } catch (e) {}
  }

  function renderCharErrors() {
    var box = document.getElementById("alifCharErrorList");
    if (!box) return;
    var entries = Object.keys(charErrors)
      .map(function (ch) { return { ch: ch, count: charErrors[ch] }; })
      .filter(function (x) { return x.count > 0; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 8);

    if (entries.length === 0) {
      box.innerHTML = '<span style="color:var(--muted); font-size:13px;">Hali xatolar qayd etilmagan — maşqni boşlang!</span>';
      return;
    }
    var maxCnt = entries[0].count || 1;
    box.innerHTML = entries.map(function (it) {
      var isSpecial = /[ÖöĞğŞşÇç]/.test(it.ch);
      var pct = Math.max(14, Math.round((it.count / maxCnt) * 100));
      return '<div class="alif-err-pill' + (isSpecial ? ' is-special-err' : '') + '">' +
        '<div class="alif-err-top"><strong>' + it.ch + '</strong><span>' + it.count + ' xato</span></div>' +
        '<div class="alif-err-bar"><i style="width:' + pct + '%"></i></div>' +
      '</div>';
    }).join("");
  }

  function conv(v) {
    return v
      .replace(/([Oo])['ʻ’‘ʼ`´‛′]/g, function (_, c) { return c === "O" ? "Ö" : "ö"; })
      .replace(/([Gg])['ʻ’‘ʼ`´‛′]/g, function (_, c) { return c === "G" ? "Ğ" : "ğ"; })
      .replace(/([Ss])[Hh]/g, function (_, c) { return c === "S" ? "Ş" : "ş"; })
      .replace(/([Cc])[Hh]/g, function (_, c) { return c === "C" ? "Ç" : "ç"; });
  }

  function pick(n, previousWord) {
    var pool = GENERAL_WB;
    if (focusMode === "special") {
      pool = SPECIAL_WB;
    } else if (focusMode === "errors") {
      var topChars = Object.keys(charErrors)
        .filter(function (k) { return charErrors[k] > 0; })
        .sort(function (a, b) { return charErrors[b] - charErrors[a]; })
        .slice(0, 4);
      if (topChars.length > 0) {
        var filtered = GENERAL_WB.filter(function (w) {
          var lw = w.toLowerCase();
          return topChars.some(function (ch) { return lw.indexOf(ch) !== -1; });
        });
        if (filtered.length) pool = filtered;
      } else {
        pool = SPECIAL_WB;
      }
    }
    var unique = Array.from(new Set(pool));
    var out = [];
    while (out.length < n) {
      var round = unique.slice();
      for (var i = round.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var word = round[i];
        round[i] = round[j];
        round[j] = word;
      }
      var last = out.length ? out[out.length - 1] : previousWord;
      if (round.length > 1 && round[0] === last) {
        round.push(round.shift());
      }
      out = out.concat(round.slice(0, n - out.length));
    }
    return out;
  }

  function updBest() {
    var e = document.getElementById("trBest");
    if (e) e.textContent = bestWpm > 0 ? bestWpm + " WPM" : "—";
    var b2 = document.getElementById("alifBestWpm");
    if (b2) b2.textContent = bestWpm + " WPM";
    var last = document.getElementById("alifLastWpm");
    var total = document.getElementById("alifTotalRuns");
    if (last) last.textContent = lastWpm + " WPM";
    if (total) total.textContent = runs;
  }

  function elapsed() {
    if (startedAt === null) return 0;
    var seconds = (performance.now() - startedAt) / 1000;
    return mode === "time" ? Math.min(targetVal, seconds) : seconds;
  }

  function updCnt() {
    var e = document.getElementById("trCounter");
    if (!e) return;
    if (mode === "time") {
      e.textContent = Math.max(0, Math.ceil(targetVal - elapsed())) + "s";
    } else {
      e.textContent = Math.min(curIdx, targetVal) + " / " + targetVal;
    }
  }

  function stats() {
    var sec = elapsed();
    var ok = 0;
    var tot = 0;
    for (var i = 0; i <= curIdx && i < words.length; i++) {
      var t = Array.from(words[i]);
      var y = Array.from(typedWords[i] || "");
      var submitted = i < curIdx;
      var separator = submitted && (mode === "time" || i < targetVal - 1);
      tot += (submitted ? Math.max(t.length, y.length) : y.length) + Number(separator);
      for (var c = 0; c < Math.min(t.length, y.length); c++) {
        if (y[c] === t[c]) ok++;
      }
      if (separator && typedWords[i] === words[i]) ok++;
    }
    var acc = tot > 0 ? Math.round((ok / tot) * 100) : 100;
    var wpm = sec > 0 ? Math.round(ok * 12 / Math.max(sec, 1)) : 0;
    var wEl = document.getElementById("trWpm");
    var aEl = document.getElementById("trAcc");
    if (wEl) wEl.textContent = wpm + " WPM";
    if (aEl) aEl.textContent = acc + "%";
    return { wpm: wpm, acc: acc, sec: sec };
  }

  function render() {
    var b = document.getElementById("trWords");
    if (!b) return;
    var h = [];
    for (var i = 0; i < words.length; i++) {
      var t = Array.from(words[i]);
      var y = Array.from(typedWords[i] || "");
      var cur = i === curIdx && !finished;
      var err = i < curIdx && typedWords[i] !== words[i];
      var ls = [];
      var length = Math.max(t.length, y.length);
      for (var j = 0; j < length; j++) {
        if (cur && j === y.length) ls.push('<span class="mt-caret"></span>');
        if (j < t.length) {
          var cls = "mt-ch" + (j < y.length ? (y[j] === t[j] ? " is-ok" : " is-err") : (err ? " is-err" : ""));
          ls.push('<span class="' + cls + '">' + t[j] + "</span>");
        } else {
          var extra = y[j].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          ls.push('<span class="mt-ch is-extra">' + extra + "</span>");
        }
      }
      if (cur && y.length === length) ls.push('<span class="mt-caret"></span>');
      h.push('<span class="mt-word' + (cur ? " is-active" : "") + (err ? " is-word-err" : "") + '">' + ls.join("") + "</span>");
    }
    b.innerHTML = h.join(" ");
    var a = b.querySelector(".mt-word.is-active");
    if (a) b.style.transform = "translateY(-" + Math.max(0, a.offsetTop - (a.offsetHeight || 38)) + "px)";
  }

  function recordWordErrors(expected, actual, submitted) {
    var chars = Array.from(actual);
    var limit = submitted ? expected.length : Math.min(expected.length, chars.length);
    for (var i = 0; i < limit; i++) {
      var expCh = expected[i].toLowerCase();
      var gotCh = chars[i] || "";
      if (gotCh !== expected[i] && /[a-zöğşç]/.test(expCh)) {
        charErrors[expCh] = (charErrors[expCh] || 0) + 1;
      }
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timerId);
    var inp = document.getElementById("trHiddenInput");
    if (inp) inp.disabled = true;
    for (var i = 0; i <= curIdx && i < words.length; i++) {
      recordWordErrors(words[i], typedWords[i] || "", i < curIdx);
    }
    saveCharErrors();
    renderCharErrors();
    updCnt();
    render();
    var s = stats();
    if (s.acc >= 70 && s.wpm > bestWpm) {
      bestWpm = s.wpm;
      saveNumber("alif_best_wpm", bestWpm);
    }
    runs++;
    lastWpm = s.wpm;
    saveNumber("alif_tr_runs", runs);
    saveNumber("alif_tr_last", lastWpm);
    updBest();

    var rt = document.getElementById("trResultText");
    var rb = document.getElementById("trResultBanner");
    if (rt) rt.innerHTML = "<strong>Natija:</strong> <b>" + s.wpm + " WPM</b> · Aniqlik: <b>" + s.acc + "%</b> (" + s.sec.toFixed(1) + "s)";
    if (rb) {
      rb.dataset.seconds = s.sec.toFixed(1);
      rb.hidden = false;
    }
  }

  window.focusAlifTrainer = function () {
    var i = document.getElementById("trHiddenInput");
    if (i && !i.disabled) i.focus({ preventScroll: true });
  };

  function setActive(button, active) {
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  window.setAlifTrInputMode = function (withHelp) {
    assisted = withHelp;
    document.querySelectorAll("[data-tr-input-mode]").forEach(function (button) {
      setActive(button, button.dataset.trInputMode === (assisted ? "assisted" : "direct"));
    });
    var hint = document.getElementById("trInputHint");
    if (hint) hint.textContent = assisted
      ? "Boshlash uchun bosing. o‘, g‘, sh, ch yozsangiz, ular ö, ğ, ş, ç ga o‘giriladi."
      : "Boshlash uchun bosing. Ö, Ğ, Ş, Ç harflarini klaviaturadan kiriting.";
    window.resetAlifTrainer();
  };

  window.setAlifTrFocus = function (f) {
    focusMode = f;
    document.querySelectorAll(".alif-mt-opt[data-focus]").forEach(function (b) {
      setActive(b, b.dataset.focus === f);
    });
    window.resetAlifTrainer();
  };

  window.setAlifTrMode = function (m) {
    mode = m;
    document.querySelectorAll(".alif-mt-opt[data-mode]").forEach(function (b) {
      setActive(b, b.dataset.mode === m);
    });
    var tOpts = document.getElementById("alifTrTimeOpts");
    var wOpts = document.getElementById("alifTrWordOpts");
    if (tOpts) tOpts.hidden = m !== "time";
    if (wOpts) wOpts.hidden = m !== "words";
    targetVal = 30;
    document.querySelectorAll(".alif-mt-opt[data-val]").forEach(function (b) {
      setActive(b, b.dataset.val === "30");
    });
    window.resetAlifTrainer();
  };

  window.setAlifTrVal = function (v) {
    targetVal = v;
    var box = document.getElementById(mode === "time" ? "alifTrTimeOpts" : "alifTrWordOpts");
    if (box) {
      box.querySelectorAll(".alif-mt-opt").forEach(function (b) {
        setActive(b, parseInt(b.dataset.val, 10) === v);
      });
    }
    window.resetAlifTrainer();
  };

  window.resetAlifTrainer = function (focusInput) {
    clearInterval(timerId);
    startedAt = null;
    finished = false;
    curIdx = 0;
    words = pick(mode === "words" ? targetVal : 65);
    typedWords = [""];
    var b = document.getElementById("trWords");
    var inp = document.getElementById("trHiddenInput");
    var rb = document.getElementById("trResultBanner");
    if (b) b.style.transform = "translateY(0)";
    if (rb) rb.hidden = true;
    if (inp) {
      inp.disabled = false;
      inp.value = "";
    }
    var wEl = document.getElementById("trWpm");
    var aEl = document.getElementById("trAcc");
    if (wEl) wEl.textContent = "0 WPM";
    if (aEl) aEl.textContent = "100%";
    updBest();
    updCnt();
    render();
    renderCharErrors();
    if (focusInput !== false) window.focusAlifTrainer();
  };

  function boot() {
    var inp = document.getElementById("trHiddenInput");
    var st = document.getElementById("trStage");
    if (!inp || !st) return;

    var clearErrBtn = document.getElementById("alifResetCharErrors");
    if (clearErrBtn) {
      clearErrBtn.addEventListener("click", function () {
        charErrors = {};
        saveCharErrors();
        renderCharErrors();
      });
    }

    inp.addEventListener("focus", function () { st.classList.add("is-focused"); });
    inp.addEventListener("blur", function () { st.classList.remove("is-focused"); });

    function restorePreviousWord() {
      if (!finished && inp.value === "" && curIdx > 0 && typedWords[curIdx - 1] !== words[curIdx - 1]) {
        curIdx--;
        inp.value = typedWords[curIdx];
        updCnt();
        stats();
        render();
        return true;
      }
      return false;
    }

    inp.addEventListener("keydown", function (e) {
      if (e.isComposing) return;
      if (e.key === "Escape") window.resetAlifTrainer();
      else if (e.key === "Backspace" && restorePreviousWord()) e.preventDefault();
    });
    inp.addEventListener("beforeinput", function (e) {
      if (e.cancelable && e.inputType === "deleteContentBackward" && restorePreviousWord()) e.preventDefault();
    });
    ["paste", "drop"].forEach(function (type) {
      inp.addEventListener(type, function (e) { e.preventDefault(); });
    });

    function handleInput() {
      if (finished) return;
      if (startedAt === null && !inp.value.trim()) {
        inp.value = "";
        return;
      }
      if (mode === "time" && elapsed() >= targetVal) {
        finish();
        return;
      }
      if (startedAt === null) {
        startedAt = performance.now();
        timerId = setInterval(function () {
          if (mode === "time" && elapsed() >= targetVal) {
            finish();
            return;
          }
          updCnt();
          stats();
        }, 200);
      }
      var value = inp.value.normalize("NFC");
      if (assisted) value = conv(value);
      var parts = value.split(/\s+/);
      var current = parts.pop();
      for (var i = 0; i < parts.length; i++) {
        if (!parts[i]) continue;
        typedWords[curIdx] = parts[i];
        curIdx++;
        if (mode === "words" && curIdx >= targetVal) {
          finish();
          return;
        }
        if (mode === "time" && words.length - curIdx < 35) {
          words = words.concat(pick(40, words[words.length - 1]));
        }
      }
      if (inp.value !== current) inp.value = current;
      typedWords[curIdx] = current;
      if (mode === "words" && curIdx === targetVal - 1 && typedWords[curIdx] === words[curIdx]) {
        curIdx++;
        finish();
        return;
      }
      updCnt();
      stats();
      render();
    }

    inp.addEventListener("input", function (event) {
      if (!event.isComposing) handleInput();
    });
    inp.addEventListener("compositionend", handleInput);

    window.resetAlifTrainer(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

(function () {
  'use strict';

  function initConverterUI() {
    var inputEl = document.getElementById('alifInput');
    var outputEl = document.getElementById('alifOutput');
    var dirEl = document.getElementById('alifDirection');
    if (!inputEl || !outputEl || !dirEl) return;

    var inStats = document.getElementById('alifInputStats');
    var outStats = document.getElementById('alifOutputStats');
    var statusBanner = document.getElementById('alifStatusBanner');
    var fileInput = document.getElementById('alifFileInput');
    var btnUpload = document.getElementById('alifBtnUpload');
    var dropzone = document.getElementById('alifDropzone');
    var smartProtect = document.getElementById('alifSmartProtect');
    var dictStatus = document.getElementById('alifDictionaryStatus');
    var diffBox = document.getElementById('alifVisualDiffBox');
    var diffSummary = document.getElementById('alifDiffSummary');
    var reviewForm = document.getElementById('alifReviewForm');
    var reviewInput = document.getElementById('alifReviewValue');
    var correctionWord = /^[\p{L}\p{M}][\p{L}\p{M}\-ʻ’‘ʼ']{0,99}$/u;
    var reviewCategories = {
      'unknown-root': 'O‘zakka yetarli dalil topilmadi',
      'affix-order': 'Qo‘shimcha tartibi tekshirilishi kerak',
      'stem-alternation': 'O‘zakdagi tovush almashuvi ehtimoli bor',
      'derivational-suffix': 'So‘z yasovchi qo‘shimchani tekshirish kerak',
      'verb-ending': 'Fe’l shaklini tekshirish kerak',
      'insufficient-context': 'Gapdan yetarli dalil topilmadi',
      'foreign-or-name': 'Xorijiy yozuv yoki atoqli nom bo‘lishi mumkin'
    };
    var chosen = new Map();
    var reviewEdit;
    var currentRaw;
    var foreignCount = document.getElementById('statCntForeign');
    var letterStats = ['O', 'G', 'S', 'C'].map(function (key) {
      return document.getElementById('statCnt' + key);
    });

    var exceptions = window.Alif.readExceptions();

    function saveExceptions() {
      window.Alif.saveExceptions(exceptions);
      var cntEl = document.getElementById('alifExcCount');
      if (cntEl) cntEl.textContent = String(exceptions.length);
    }

    function showStatus(msg, isErr) {
      if (!statusBanner) return;
      statusBanner.textContent = msg;
      statusBanner.hidden = false;
      statusBanner.style.color = isErr ? 'var(--coral)' : 'var(--indigo)';
      clearTimeout(statusBanner._t);
      statusBanner._t = setTimeout(function () { statusBanner.hidden = true; }, 3500);
    }

    function countWords(s) {
      var m = (s || '').trim().match(/\S+/g);
      return m ? m.length : 0;
    }

    function convert(raw) {
      return window.Alif.convertDetailed(raw, dirEl.value, {
        exceptions: exceptions, smart: !smartProtect || smartProtect.checked
      });
    }

    window.AlifConverterPage = { convert: convert };

    function applyCorrections(result) {
      if (!chosen.size) return result;
      var output = '';
      var end = 0;
      result.edits = result.edits.map(function (edit) {
        output += result.text.slice(end, edit.start);
        end = edit.start + edit.output.length;
        var fixed = chosen.get(edit.inputStart);
        var updated = Object.assign({}, edit, { start: output.length });
        if (fixed && fixed.input === edit.input) {
          updated.output = fixed.value;
          updated.layer = 'manual';
          updated.reason = 'Siz tanlagan yozilish';
        }
        output += updated.output;
        return updated;
      });
      result.text = output + result.text.slice(end);
      return result;
    }

    function openReview(edit) {
      reviewEdit = edit;
      reviewForm.hidden = false;
      document.getElementById('alifReviewWord').textContent = edit.input;
      var reason = edit.layer === 'review' ? reviewCategories[edit.diagnostic] || edit.reason : edit.reason;
      if (edit.analysis) reason += ' · ' + [edit.analysis.root].concat(edit.analysis.affixes).join(' + ');
      document.getElementById('alifReviewReason').textContent = reason;
      var options = document.getElementById('alifReviewOptions');
      options.replaceChildren();
      Array.from(new Set([edit.input, edit.suggestion || edit.output])).forEach(function (variant) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'alif-mini-btn';
        button.textContent = variant === edit.input ? variant + ' · Asl holati' : variant;
        button.addEventListener('click', function () { reviewInput.value = variant; reviewInput.focus(); });
        options.append(button);
      });
      reviewInput.value = edit.output;
      reviewInput.setCustomValidity('');
      document.getElementById('alifReviewSend').hidden = true;
      reviewInput.focus();
    }

    if (reviewForm) {
      reviewInput.addEventListener('input', function () { reviewInput.setCustomValidity(''); });
      document.getElementById('alifReviewClose').addEventListener('click', function () {
        reviewForm.hidden = true;
        diffBox.querySelector('[data-review-offset="' + reviewEdit.inputStart + '"]')?.focus();
      });
      reviewForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var value = reviewInput.value.trim().normalize('NFC');
        if (!correctionWord.test(value)) {
          reviewInput.setCustomValidity('Bitta so‘z kiriting.');
          reviewInput.reportValidity();
          return;
        }
        chosen.set(reviewEdit.inputStart, { input: reviewEdit.input, value: value });
        runConversion();
        document.getElementById('alifReviewReason').textContent = 'Tanlov natijaga qo‘llandi.';
        var send = document.getElementById('alifReviewSend');
        var params = new URLSearchParams({ title: 'Konverter uchun taklif', body: 'Asl so‘z: ' + reviewEdit.input + '\nTanlangan yozilish: ' + value + '\nYo‘nalish: ' + dirEl.value });
        send.href = 'https://github.com/sherzodrayimov/Alifplus/issues/new?' + params;
        send.hidden = false;
      });
    }

    function renderDiff(result) {
      var fragment = document.createDocumentFragment();
      var end = 0;
      result.edits.forEach(function (edit) {
        fragment.append(result.text.slice(end, edit.start));
        var changed = edit.input !== edit.output;
        var reviewable = reviewForm && correctionWord.test(edit.input) && edit.layer !== 'protected';
        var mark = document.createElement(reviewable ? 'button' : changed ? 'mark' : 'span');
        mark.className = changed ? 'alif-diff-ch' : (edit.layer === 'review' ? 'alif-diff-review' : 'alif-diff-kept');
        mark.title = edit.reason || 'O‘girildi';
        mark.textContent = edit.output;
        if (reviewable) {
          mark.type = 'button';
          mark.classList.add('alif-review-token');
          mark.dataset.reviewOffset = edit.inputStart;
          mark.setAttribute('aria-label', edit.output + (edit.layer === 'review' ? ' — tekshirish kerak' : ' — yozilishini tekshirish'));
          mark.addEventListener('click', function () { openReview(edit); });
        }
        fragment.append(mark);
        end = edit.start + edit.output.length;
      });
      fragment.append(result.text.slice(end));
      diffBox.replaceChildren(fragment);
    }

    function runConversion() {
      var raw = inputEl.value;
      if (currentRaw !== raw) {
        chosen.clear();
        if (reviewForm) reviewForm.hidden = true;
        currentRaw = raw;
      }
      var result = applyCorrections(convert(raw));
      var changed = result.edits.filter(function (edit) { return edit.input !== edit.output; });
      var foreign = result.edits.filter(function (edit) { return edit.layer.startsWith('foreign'); });
      var review = result.edits.filter(function (edit) { return edit.layer === 'review'; });
      outputEl.value = result.text;
      if (inStats) inStats.textContent = raw.length + ' belgi · ' + countWords(raw) + ' so‘z';
      if (outStats) outStats.textContent = result.text.length + ' belgi · ' + changed.length + ' o‘zgarish';
      if (foreignCount) foreignCount.textContent = foreign.length;

      [/[Öö]/g, /[Ğğ]/g, /[Şş]/g, /[Çç]/g].forEach(function (pattern, index) {
        var added = changed.reduce(function (total, edit) {
          return total + Math.max(0, (edit.output.match(pattern) || []).length - (edit.input.match(pattern) || []).length);
        }, 0);
        if (letterStats[index]) letterStats[index].textContent = added;
      });
      if (diffBox) {
        if (raw.trim()) renderDiff(result);
        else diffBox.textContent = 'Matn kiritilganda natija shu yerda ko‘rinadi.';
      }
      if (diffSummary) {
        diffSummary.textContent = raw.trim()
          ? changed.length + ' ta o‘zgarish' + (review.length ? ' · ' + review.length + ' ta tekshirish kerak' : '')
          : 'O‘zgarishlar rang bilan ajratiladi';
      }
    }

    function updateSettings() {
      chosen.clear();
      if (reviewForm) reviewForm.hidden = true;
      runConversion();
      window.dispatchEvent(new Event('alif-conversion-settings'));
    }

    inputEl.addEventListener('input', runConversion);
    dirEl.addEventListener('change', updateSettings);
    if (smartProtect) smartProtect.addEventListener('change', updateSettings);

    var btnSample = document.getElementById('alifBtnSample');
    if (btnSample) {
      btnSample.addEventListener('click', function () {
        inputEl.value = "O'zbekiston Respublikasida yangi lotin alifbosi 2027-yil 22-apreldan kuchga kiradi.\nToshkent shahri, Samarqand va tog'li qishloqlar haqida chiroyli maqola tayyorlandi.\nTexnik so'zlar saqlanadi: YouTube, Windows, GitHub, shower, chocolate.";
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    var btnPaste = document.getElementById('alifBtnPaste');
    if (btnPaste) {
      btnPaste.addEventListener('click', async function () {
        try {
          var clip = await navigator.clipboard.readText();
          if (clip) {
            inputEl.value = clip;
            inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          }
        } catch (e) {
          inputEl.focus();
          showStatus('Brauzer ruxsati cheklangan — Cmd+V / Ctrl+V bilan qöying.', true);
        }
      });
    }

    var btnClear = document.getElementById('alifBtnClear');
    if (btnClear) {
      btnClear.addEventListener('click', function () {
        inputEl.value = '';
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    var btnSwap = document.getElementById('alifBtnSwap');
    if (btnSwap) {
      btnSwap.addEventListener('click', function () {
        if (!outputEl.value) return;
        inputEl.value = outputEl.value;
        dirEl.value = (dirEl.value === 'auto2new' || dirEl.value === 'oldlat2new' || dirEl.value === 'cyr2new') ? 'new2oldlat' : 'auto2new';
        dirEl.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    var btnCopy = document.getElementById('alifBtnCopy');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!outputEl.value) return;
        if (navigator.clipboard) navigator.clipboard.writeText(outputEl.value);
        var oldTxt = btnCopy.textContent;
        btnCopy.textContent = '✓ Nusxalandi';
        setTimeout(function () { btnCopy.textContent = oldTxt; }, 1400);
      });
    }

    function downloadBlob(blob, filename) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 250);
    }

    var btnTxt = document.getElementById('alifExportTxt');
    if (btnTxt) {
      btnTxt.addEventListener('click', function () {
        if (!outputEl.value.trim()) return;
        downloadBlob(new Blob([outputEl.value], { type: 'text/plain;charset=utf-8' }), 'AlifPlus_natija.txt');
      });
    }

    var btnDocx = document.getElementById('alifExportDocx');
    if (btnDocx) {
      btnDocx.addEventListener('click', async function () {
        var text = outputEl.value;
        if (!text.trim()) return;
        if (!window.JSZip) {
          downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'AlifPlus_natija.txt');
          return;
        }
        var zip = new window.JSZip();
        var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
        var paras = text.split(/\r?\n/).map(function (line) {
          return '<w:p><w:r><w:t xml:space="preserve">' + esc(line) + '</w:t></w:r></w:p>';
        }).join('');
        zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
        zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
        zip.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + paras +
          '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>');
        var blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        downloadBlob(blob, 'AlifPlus_natija.docx');
      });
    }

    var btnPdf = document.getElementById('alifExportPdf');
    if (btnPdf) {
      btnPdf.addEventListener('click', function () {
        var text = outputEl.value;
        if (!text.trim()) return;
        var w = window.open('', '_blank', 'width=820,height=680');
        if (!w) { showStatus('Brauzerda pop-up oynaga ruxsat bering.', true); return; }
        var esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Alif+ PDF</title><style>@page{size:A4 portrait;margin:20mm}body{font-family:system-ui,-apple-system,sans-serif;margin:0;line-height:1.65;font-size:14pt;white-space:pre-wrap;overflow-wrap:anywhere;color:#111;}</style></head><body>' + esc + '</body></html>');
        w.document.close();
        w.focus();
        setTimeout(function () { w.print(); }, 250);
      });
    }

    async function readSingleFile(file) {
      var name = file.name.toLowerCase();
      if (name.endsWith('.docx') && window.JSZip) {
        var buf = await file.arrayBuffer();
        var zip = await window.JSZip.loadAsync(buf);
        var docXml = zip.file('word/document.xml');
        if (!docXml) return '';
        var xml = new DOMParser().parseFromString(await docXml.async('string'), 'application/xml');
        var ps = xml.getElementsByTagName('w:p');
        var out = [];
        for (var i = 0; i < ps.length; i++) {
          var ts = ps[i].getElementsByTagName('w:t');
          var line = '';
          for (var j = 0; j < ts.length; j++) line += ts[j].textContent || '';
          out.push(line);
        }
        return out.join('\n');
      }
      if (name.endsWith('.pdf') && window.pdfjsLib) {
        var arr = await file.arrayBuffer();
        var pdf = await window.pdfjsLib.getDocument({ data: arr }).promise;
        var pages = [];
        for (var p = 1; p <= pdf.numPages; p++) {
          var page = await pdf.getPage(p);
          var tc = await page.getTextContent();
          pages.push(tc.items.map(function (it) { return it.str; }).join(' '));
        }
        return pages.join('\n\n');
      }
      return await file.text();
    }

    if (btnUpload && fileInput) {
      btnUpload.addEventListener('click', function (e) { e.stopPropagation(); fileInput.click(); });
    }
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', function (e) { if (!e.target.closest('button')) fileInput.click(); });
      dropzone.addEventListener('keydown', function (event) {
        if (event.target !== dropzone || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        fileInput.click();
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', async function () {
        if (!fileInput.files || fileInput.files.length !== 1) return;
        var f = fileInput.files[0];
        showStatus('Yuklanmoqda: ' + f.name + '...');
        try {
          var txt = await readSingleFile(f);
          inputEl.value = txt;
          inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          showStatus('✓ Fayl ögirildi: ' + f.name);
        } catch (err) {
          showStatus('Faylni öqishda xatolik yuz berdi.', true);
        }
        fileInput.value = '';
      });
    }

    var excModal = document.getElementById('alifExcModal');
    var btnExc = document.getElementById('alifBtnExceptions');
    var excClose = document.getElementById('alifExcClose');
    var excCloseBg = document.getElementById('alifExcCloseBg');
    var excForm = document.getElementById('alifExcForm');
    var excList = document.getElementById('alifExcList');

    function renderExceptions() {
      saveExceptions();
      if (!excList) return;
      if (!exceptions.length) {
        excList.innerHTML = '<div style="color:var(--muted); font-size:13px; padding:8px 0;">Hozircha maxsus istisno qöşilmagan.</div>';
        return;
      }
      var rows = exceptions.map(function (item, i) {
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px';
        var label = document.createElement('span');
        label.textContent = item.src + ' → ' + (item.dst || item.src);
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'alif-mini-btn alif-mini-danger';
        button.dataset.delExc = i;
        button.setAttribute('aria-label', item.src + ' istisnosini o‘chirish');
        button.textContent = '✕';
        row.append(label, button);
        return row;
      });
      excList.replaceChildren.apply(excList, rows);
    }

    if (btnExc && excModal) btnExc.addEventListener('click', function () { renderExceptions(); excModal.hidden = false; });
    [excClose, excCloseBg].forEach(function (el) { if (el && excModal) el.addEventListener('click', function () { excModal.hidden = true; }); });
    if (excForm) {
      excForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var srcIn = document.getElementById('alifExcSrc');
        var dstIn = document.getElementById('alifExcDst');
        var sVal = (srcIn && srcIn.value || '').trim();
        var dVal = (dstIn && dstIn.value || '').trim() || sVal;
        if (!sVal) return;
        exceptions.push({ src: sVal, dst: dVal });
        if (srcIn) srcIn.value = '';
        if (dstIn) dstIn.value = '';
        renderExceptions();
        updateSettings();
      });
    }
    if (excList) {
      excList.addEventListener('click', function (e) {
        var del = e.target.closest('[data-del-exc]');
        if (!del) return;
        exceptions.splice(parseInt(del.dataset.delExc, 10), 1);
        renderExceptions();
        updateSettings();
      });
    }

    saveExceptions();
    runConversion();
    if (window.AlifSmartEngine) {
      window.AlifSmartEngine.ready().then(function (info) {
        if (dictStatus) {
          dictStatus.textContent = info.lexCount.toLocaleString() + ' o‘zbekcha yozuv · ' +
            info.rejectCount.toLocaleString() + ' xorijiy filtr yozuvi' +
            (info.error ? ' · Lug‘atning ayrim fayllari yuklanmadi' : '');
        }
        updateSettings();
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initConverterUI);
  else initConverterUI();
})();

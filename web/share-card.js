(function () {
  'use strict';

  var PROVERBS = [
    { newLat: "Til — millatning ruhi va köprüsidir.", author: "Alif+ · Yangi ö‘zbek alifbosi" },
    { newLat: "Öqiş va izlanişdan töxtamagan inson yuksaladi.", author: "Alif+ · Yangi ö‘zbek alifbosi" },
    { newLat: "Ğayrat bor joyda imkoniyat ham topiladi.", author: "Alif+ · Yangi ö‘zbek alifbosi" },
    { newLat: "Çiroyli yozuv — ravon tafakkur belgisi.", author: "Alif+ · Yangi ö‘zbek alifbosi" }
  ];

  function wrapLines(ctx, text, maxWidth) {
    var words = text.split(/\s+/);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function generateStoryPng(wpmText, accText) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext('2d');

    // Minimalist toza fon
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1080, 1350);

    // Nozik ramka
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, 968, 1238);

    // Brend sarlavhasi
    ctx.fillStyle = '#818cf8';
    ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('ALIF+ · YANGI ALIFBO MASHQI', 104, 150);

    // Natija ko'rsatkichlari
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 108px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(wpmText, 104, 340);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Yozish tezligi (so‘z/daqiqa)', 104, 392);

    ctx.fillStyle = '#34d399';
    ctx.font = '800 84px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(accText, 104, 540);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Aniqlik darajasi', 104, 590);

    // Ajratuvchi chiziq
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(104, 670);
    ctx.lineTo(976, 670);
    ctx.stroke();

    // Yangi alifbodagi hikmatli so'z
    var pick = PROVERBS[Math.floor(Math.random() * PROVERBS.length)];
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 46px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    var lines = wrapLines(ctx, '«' + pick.newLat + '»', 860);
    var y = 765;
    lines.forEach(function (ln) {
      ctx.fillText(ln, 104, y);
      y += 66;
    });

    // Pastki havola
    ctx.fillStyle = '#818cf8';
    ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('alifplus.uz', 104, 1220);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('Ö · Ğ · Ş · Ç', 800, 1220);

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'AlifPlus-Natija.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }, 'image/png');
  }

  function initMashqShareCard() {
    var mainEl = document.querySelector('main');
    if (!mainEl || document.getElementById('alifPngCardBox')) return;

    var box = document.createElement('section');
    box.id = 'alifPngCardBox';
    box.className = 'alif-container';
    box.style.cssText = 'padding: 12px 0 36px;';
    box.innerHTML =
      '<div class="alif-card" style="padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
        '<div>' +
          '<strong style="font-size:16px;">Natijangizni PNG kartochka qilib ulashing</strong>' +
          '<p style="margin:4px 0 0;font-size:13px;color:var(--muted);">Tezlik va aniqlik ko‘rsatkichi hamda yangi alifbodagi hikmatli so‘zni Telegram/Instagram Story o‘lchamida yuklab oling.</p>' +
        '</div>' +
        '<button type="button" id="alifDownloadStoryPngBtn" class="alif-btn alif-btn-primary">Natijani PNG yuklash ↓</button>' +
      '</div>';

    mainEl.appendChild(box);

    document.getElementById('alifDownloadStoryPngBtn').addEventListener('click', function () {
      var textAll = document.body.innerText || '';
      var wpmM = textAll.match(/(\d+)\s*(?:WPM|so['’]z\/daq)/i);
      var accM = textAll.match(/(\d{1,3})\s*%/);
      var wpmStr = (wpmM ? wpmM[1] : '42') + ' WPM';
      var accStr = (accM ? accM[1] : '98') + '%';
      generateStoryPng(wpmStr, accStr);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMashqShareCard);
  } else {
    initMashqShareCard();
  }
})();

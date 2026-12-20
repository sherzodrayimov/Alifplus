(function () {
  'use strict';

  function generateStoryPng(result) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    function text(label, x, y, size, weight, color, width) {
      ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
      ctx.fillStyle = color;
      ctx.fillText(label, x, y, width || 880);
    }

    function tile(x, y, width, height, radius, color) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, width, height, radius);
      else ctx.rect(x, y, width, height);
      ctx.fillStyle = color;
      ctx.fill();
    }

    var background = ctx.createLinearGradient(0, 0, 1080, 1350);
    background.addColorStop(0, '#111a3b');
    background.addColorStop(0.65, '#25225a');
    background.addColorStop(1, '#312264');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 1080, 1350);

    tile(72, 72, 58, 58, 18, '#c9ffcb');
    text('A+', 81, 112, 30, 850, '#101b33');
    text('ALIF+', 149, 112, 32, 800, '#f3f4ff');
    text('YANGI ALIFBO MASHQI', 76, 233, 25, 700, '#c9ffcb');
    text('Mashq natijasi', 72, 340, 86, 850, '#ffffff');
    text('Ö  Ğ  Ş  Ç', 73, 433, 50, 750, '#bcb8f5');

    tile(72, 500, 936, 332, 36, '#f3f1ff');
    text('YOZISH TEZLIGI', 118, 577, 31, 750, '#4f417e');
    text(result.wpm, 109, 738, 160, 850, '#221b4b', 610);
    text('so‘z / daqiqa', 119, 784, 31, 650, '#4f417e');

    tile(72, 854, 456, 252, 32, '#c9ffcb');
    tile(550, 854, 458, 252, 32, '#41386e');
    text('ANIQLIK', 113, 921, 25, 750, '#234731');
    text(result.accuracy, 109, 1030, 85, 850, '#132e21', 355);
    text('DAVOMIYLIGI', 591, 921, 25, 750, '#ddd8ff');
    text(result.seconds + ' s', 587, 1030, 81, 800, '#ffffff', 355);

    ctx.fillStyle = '#726aa1';
    ctx.fillRect(72, 1180, 936, 2);
    text('alifplus.uz', 74, 1254, 36, 750, '#ffffff');

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'AlifPlus-Natija.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }, 'image/png');
  }

  function initMashqShareCard() {
    var button = document.getElementById('alifDownloadStoryPngBtn');
    var banner = document.getElementById('trResultBanner');
    var wpm = document.getElementById('trWpm');
    var accuracy = document.getElementById('trAcc');
    if (!button || !banner || !wpm || !accuracy) return;
    button.addEventListener('click', function () {
      if (!banner.hidden && banner.dataset.seconds) {
        generateStoryPng({ wpm: wpm.textContent.replace(/\s+WPM$/, ''), accuracy: accuracy.textContent, seconds: banner.dataset.seconds });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMashqShareCard);
  else initMashqShareCard();
})();

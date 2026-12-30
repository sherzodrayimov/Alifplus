(function () {
  'use strict';
  document.documentElement.removeAttribute('data-design');
  try { localStorage.removeItem('alif_design_variant'); } catch (e) {}

  function initVisualFX() {
    // 1. Sokin mikro-nuqtali orqa fon va suzuvchi nur auralari
    if (!document.getElementById('alifAmbientBg')) {
      var bg = document.createElement('div');
      bg.id = 'alifAmbientBg';
      bg.className = 'alif-ambient-bg';
      bg.setAttribute('aria-hidden', 'true');
      bg.innerHTML =
        '<div class="alif-ambient-orb alif-ambient-orb--1"></div>' +
        '<div class="alif-ambient-orb alif-ambient-orb--2"></div>' +
        '<div class="alif-ambient-orb alif-ambient-orb--3"></div>';
      document.body.insertBefore(bg, document.body.firstChild);
    }

  }

  if (document.body) initVisualFX();
  else window.addEventListener('DOMContentLoaded', initVisualFX);

  function initPageEnhancements() {
    var input = document.getElementById('alifQuickInput');
    var output = document.getElementById('alifQuickOutput');
    if (!input || !output || !window.Alif) return;
    var sample = document.getElementById('alifQuickSample');
    var copy = document.getElementById('alifQuickCopy');
    var loading = false;

    function run() {
      output.value = window.Alif.convert(input.value, 'auto2new', {
        exceptions: window.Alif.readExceptions()
      });
    }

    function loadDictionary() {
      if (loading) return;
      loading = true;
      var script = document.createElement('script');
      script.src = 'web/smart-engine.js?v=audit1';
      script.onload = function () { window.AlifSmartEngine.ready().then(run); };
      script.onerror = function () { loading = false; script.remove(); };
      document.head.append(script);
    }

    input.addEventListener('focus', loadDictionary);
    input.addEventListener('input', function () { loadDictionary(); run(); });
    window.addEventListener('storage', run);
    if (sample) sample.addEventListener('click', function () {
      input.value = "O‘zbekistonda yangi alifbo 2027-yil 22-apreldan kuchga kiradi. Chrome brauzerida chat ochdim. Ўзбекча матн.";
      loadDictionary();
      run();
    });
    if (copy) copy.addEventListener('click', async function () {
      if (!output.value) return;
      if (!await window.alifCopySafe(output.value, copy)) {
        output.focus();
        output.select();
      }
    });
    if (input.value) { loadDictionary(); run(); }
  }

  if (document.body) initPageEnhancements();
  else window.addEventListener('DOMContentLoaded', initPageEnhancements);


  // 5. Mobil menyu tugmasi (Hamburger Drawer)
  function initMobileAndLazy() {
    var topbar = document.querySelector('.alif-topbar');
    var nav = document.querySelector('.alif-nav');
    if (topbar && nav && !document.getElementById('alifMobileMenuBtn')) {
      var mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.id = 'alifMobileMenuBtn';
      mBtn.className = 'alif-mobile-menu-btn';
      mBtn.setAttribute('aria-expanded', 'false');
      mBtn.setAttribute('aria-label', 'Menyuni ochish');
      mBtn.innerHTML = '<span>☰</span><span>Menyu</span>';
      nav.parentNode.insertBefore(mBtn, nav);

      mBtn.addEventListener('click', function () {
        var open = topbar.classList.toggle('is-menu-open');
        mBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        mBtn.innerHTML = open ? '<span>✕</span><span>Yopish</span>' : '<span>☰</span><span>Menyu</span>';
      });
    }


  }

  if (document.body) initMobileAndLazy();
  else window.addEventListener('DOMContentLoaded', initMobileAndLazy);

})();

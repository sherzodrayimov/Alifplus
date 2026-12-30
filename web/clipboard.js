(function () {
  'use strict';

  function copySelection(text) {
    var previous = document.activeElement;
    var field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;opacity:0;inset:0 auto auto 0;font-size:16px';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch (error) {
      return false;
    } finally {
      field.remove();
      if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
    }
  }

  window.alifCopySafe = async function (text, button) {
    var copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {}
    if (!copied) copied = copySelection(text);

    var live = document.getElementById('alifAriaLive');
    if (live) live.textContent = copied ? 'Matn nusxalandi.' : 'Matnni nusxalab bo‘lmadi.';
    if (button) {
      var original = button.dataset.copyLabel || button.textContent;
      button.dataset.copyLabel = original;
      button.textContent = copied ? '✓ Nusxalandi' : 'Nusxalab bo‘lmadi';
      clearTimeout(button.alifCopyTimer);
      button.alifCopyTimer = setTimeout(function () { button.textContent = original; }, 1600);
    }
    return copied;
  };
})();

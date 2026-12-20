(function (root) {
  'use strict';

  var storageKey = 'alif_custom_exceptions_v1';

  root.Alif = Object.assign({}, root.AlifCore, {
    readExceptions: function () {
      try {
        var saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) {
          return saved.filter(function (item) {
            return item && typeof item.src === 'string' && item.src.trim() &&
              (item.dst == null || typeof item.dst === 'string');
          });
        }
      } catch (err) {}
      return [];
    },
    saveExceptions: function (exceptions) {
      try { localStorage.setItem(storageKey, JSON.stringify(exceptions)); } catch (err) {}
    }
  });
})(window);

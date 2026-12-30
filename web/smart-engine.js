(function (root) {
  'use strict';

  var core = root.AlifCore;
  var basePath = new URL('data/', document.currentScript.src);
  var lexicon = [];

  function load(filename, format) {
    return fetch(new URL(filename, basePath)).then(function (response) {
      if (!response.ok) throw new Error(filename + ': ' + response.status);
      return response[format]();
    });
  }

  function lines(text) {
    return Array.from(new Set(text.split(/\r?\n/).map(function (word) {
      return word.trim();
    }).filter(Boolean)));
  }

  var readyPromise = Promise.allSettled([
    load('uzbek_lexicon.txt', 'text'),
    load('english_reject.txt', 'text'),
    load('suffixes.json', 'json'),
    load('language-profile.json?v=3', 'json'),
    load('foreign-places.json?v=1', 'json'),
    load('reviewed-roots.json?v=1', 'json')
  ]).then(function (results) {
    lexicon = lines(results[0].value || '');
    var foreign = lines(results[1].value || '');
    var suffixes = Array.isArray(results[2].value) ? results[2].value : [];
    core.setDictionaries(lexicon, foreign, suffixes, results[3].value, results[4].value, results[5].value);
    lexicon = core.getLexicon();
    var info = {
      lexCount: lexicon.length,
      rejectCount: foreign.length,
      suffixCount: suffixes.length,
      error: results.some(function (result) { return result.status === 'rejected'; })
    };
    root.dispatchEvent(new CustomEvent('alif-smart-ready', { detail: info }));
    return info;
  });

  function analyzeWord(input) {
    var result = core.convertDetailed(input);
    var edit = result.edits[0];
    var layer = edit && edit.layer;
    var stages = { 'uz-lexicon': 'lugat', 'uz-morphology': 'morfologiya', 'uz-context': 'morfologiya', 'review': 'naqsh' };
    return {
      input: input,
      output: result.text,
      convert: input !== result.text,
      stage: stages[layer] || (edit && input === result.text ? 'filtr' : 'naqsh'),
      reason: edit && edit.reason || "O‘zgartiriladigan belgi topilmadi."
    };
  }

  root.AlifSmartEngine = {
    convert: core.convert,
    smartConvertText: core.convert,
    analyzeWord: analyzeWord,
    convertWordRaw: core.convertWordRaw,
    ready: function () { return readyPromise; },
    getLexicon: function () { return lexicon.slice(); }
  };
})(window);

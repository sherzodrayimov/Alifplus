const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const dataPath = path.join(__dirname, '..', 'web', 'data');
const source = fs.readFileSync(path.join(__dirname, 'alif-core.js'), 'utf8');
const words = (file) => fs.readFileSync(path.join(dataPath, file), 'utf8').trim().split(/\r?\n/);
const json = (file) => JSON.parse(fs.readFileSync(path.join(dataPath, file), 'utf8'));
const uzbek = words('uzbek_lexicon.txt');
const foreign = words('english_reject.txt');
const suffixes = json('suffixes.json');
const profile = json('language-profile.json');
const places = json('foreign-places.json');
const reviewed = json('reviewed-roots.json');

function makeEngine(data) {
  const context = vm.createContext({});
  vm.runInContext(source, context);
  context.AlifCore.setDictionaries(uzbek, foreign, suffixes, data, places, reviewed);
  return context.AlifCore;
}

const engine = makeEngine(profile);

test('inflects previously unseen stems with ordered affixes', () => {
  const bare = 'chaqaloq';
  const inflected = 'chaqaloqlarimizdan';
  for (const word of [bare, inflected]) {
    assert.equal(uzbek.includes(word), false);
    assert.equal(Object.hasOwn(profile.forms, word), false);
  }
  const input = 'Men chaqaloqlarimizdan birini ko‘rdim.';
  assert.equal(makeEngine().convert(input), 'Men chaqaloqlarimizdan birini kördim.');
  const details = engine.convertDetailed(input);
  assert.equal(details.text, 'Men çaqaloqlarimizdan birini kördim.');
  assert.match(details.edits[0].reason, /chaqaloq \+ lar \+ imiz \+ dan/);
});

test('accounts for nested possessive and case markers', () => {
  const result = engine.convertDetailed('chamanimizdagilardan');
  assert.equal(result.text, 'çamanimizdagilardan');
  assert.match(result.edits[0].reason, /chaman \+ imiz \+ dagi \+ lar \+ dan/);
  const reduced = engine.convertDetailed('shahrida');
  assert.equal(reduced.text, 'şahrida');
  assert.match(reduced.edits[0].reason, /shahar \+ i \+ da/);
});

test('uses the meaning suggested by neighboring words for identical spellings', () => {
  const result = engine.convertDetailed('Please chop the wood. Usta yog‘ochni chop.');
  assert.equal(result.text, 'Please chop the wood. Usta yoğoçni çop.');
  assert.equal(result.edits[0].layer, 'foreign-context');
  assert.equal(result.edits.at(-1).output, 'çop');
});

test('keeps sentence evidence local and avoids guessing a standalone word', () => {
  assert.equal(engine.convert('shabada'), 'shabada');
  assert.equal(engine.convert('Bugun yengil shabada bilan tong otdi.'), 'Bugun yengil şabada bilan tong otdi.');
  assert.equal(engine.convert('Bugun shamol esdi. The wind and shabada are here.'),
    'Bugun şamol esdi. The wind and shabada are here.');
});

test('grammatical chains can resolve a misleading dictionary stem match', () => {
  assert.equal(engine.convert('Biz shevalarimizdan uchta misol topdik.'), 'Biz şevalarimizdan uçta misol topdik.');
  assert.equal(engine.convert('He has two shevalarimizdan entries.'), 'He has two shevalarimizdan entries.');
});

test('protects foreign stems, names, links, and personal exceptions', () => {
  const text = 'Biz bilan Chopinlarimizdan va ChatGPTchilar guruhidan https://example.com/shahar ochildi.';
  assert.equal(engine.convert(text),
    'Biz bilan Chopinlarimizdan va ChatGPTchilar guruhidan https://example.com/shahar oçildi.');
  const input = 'SHAHAR va chaqaloqlarimizdan';
  const opts = { exceptions: [{ src: 'shahar', dst: 'shahar' }] };
  assert.equal(engine.convert(input, 'auto2new', opts), 'SHAHAR va çaqaloqlarimizdan');
});

test('finds derivation, verb participles, and restored consonants', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(engine.analyzeMorphology('ishchilarimizdan'))),
    { root: 'ish', affixes: ['chi', 'lar', 'imiz', 'dan'] });
  assert.deepEqual(JSON.parse(JSON.stringify(engine.analyzeMorphology('foydalanayotganlar'))),
    { root: 'foyda', affixes: ['lan', 'ayotgan', 'lar'] });
  assert.equal(engine.convert('choʻli va qishlog‘imizdan'), 'çöli va qişloğimizdan');
});

test('returns the suggested spelling and a diagnostic at the correct source offset', () => {
  const result = engine.convertDetailed('Choy. shabada');
  assert.equal(result.text, 'Çoy. shabada');
  const edit = result.edits[1];
  assert.equal(edit.inputStart, 6);
  assert.equal(edit.start, 5);
  assert.equal(edit.suggestion, 'şabada');
  assert.equal(edit.diagnostic, 'unknown-root');
});

test('preserves single-token foreign names in lower case, including Uzbek endings', () => {
  const text = 'Biz qashqardan, shanghai va shenzhendan keldik. ' +
    'chopinning asarini va chromeʼdagi xabarni ko‘rdik. ' +
    'erdoʻgʻonning nutqini janob shevchenko tingladi.';
  const result = engine.convertDetailed(text);
  for (const word of ['qashqardan', 'shanghai', 'shenzhendan', 'chopinning', 'chromeʼdagi', 'erdoʻgʻonning', 'shevchenko']) {
    assert.equal(result.edits.find((edit) => edit.input === word)?.output, word);
  }
  assert.ok(result.text.includes('kördik'));
  assert.equal(engine.convert('қашқардан келдик, тошкент шаҳри.'), 'қашқардан keldik, toşkent şahri.');
});

test('distinguishes an indexed place alias from an Uzbek common word', () => {
  assert.equal(engine.convert('Bu chaman bahorda ochildi. chaman shahriga bordik.'),
    'Bu çaman bahorda oçildi. chaman şahriga bordik.');
  assert.equal(engine.convert('Toshkent shahrida chaman bor.'), 'Toşkent şahrida çaman bor.');
  assert.equal(engine.convert('Bu chin so‘z. chin xoqonligining tarixi. dashti qipchoqdan xabar.'),
    'Bu çin söz. chin xoqonligining tarixi. dashti qipchoqdan xabar.');
});

test('converts derived and spoken forms without rewriting the source spelling', () => {
  assert.equal(engine.convert('shilib, chiday, chertmay, chuvurlaship, notanish, boyitishning'),
    'şilib, çiday, çertmay, çuvurlaşip, notaniş, boyitişning');
  assert.equal(engine.convert('naxsha'), 'naxsha');
  assert.equal(engine.convert('Ishchilarimiz naxsha aytib raqsga tushdi.'), 'Işçilarimiz naxşa aytib raqsga tuşdi.');
});

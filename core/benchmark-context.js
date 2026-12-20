// Usage: node core/benchmark-context.js corpus.conllu [--json] [--holdout-fifths] [--output=report.json]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const data = path.join(__dirname, '../web/data');
const read = (name) => fs.readFileSync(path.join(data, name), 'utf8');
const engine = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'alif-core.js'), 'utf8'), engine);
const core = engine.AlifCore;
core.setDictionaries(read('uzbek_lexicon.txt').split(/\r?\n/), read('english_reject.txt').split(/\r?\n/),
  JSON.parse(read('suffixes.json')), JSON.parse(read('language-profile.json')),
  JSON.parse(read('foreign-places.json')), JSON.parse(read('reviewed-roots.json')));

const oldLetters = { 'ö': "o'", 'Ö': "O'", 'ğ': "g'", 'Ğ': "G'", 'ş': 'sh', 'Ş': 'Sh', 'ç': 'ch', 'Ç': 'Ch' };
const old = (word) => word.replace(/[öÖğĞşŞçÇ]/g, (letter) => oldLetters[letter]);
const rows = [];
const corpus = fs.readFileSync(process.argv[2], 'utf8');
for (const [index, sentence] of corpus.trim().split(/\r?\n\r?\n/).entries()) {
  if (process.argv.includes('--holdout-fifths') && (index + 1) % 5 !== 0) continue;
  const tokens = sentence.split(/\r?\n/).filter((line) => /^\d+\t/.test(line)).map((line) => line.split('\t'));
  const sentId = sentence.match(/^# sent_id = (.+)$/m)?.[1];
  let input = '';
  const candidates = [];
  for (const [, token, lemma, pos, , features, , , , misc] of tokens) {
    const word = old(token);
    const transformed = core.convertWordRaw(word);
    if (transformed !== word && /^[a-z'ʻ’‘ʼ`´‛′]+$/i.test(word)) {
      const protectedWord = pos === 'PROPN' || pos === 'X' || features.includes('Foreign=Yes');
      candidates.push({ sentId, word, lemma, pos, features, protectedWord, offset: input.length,
        expected: protectedWord ? word : transformed });
    }
    input += word + (misc.includes('SpaceAfter=No') ? '' : ' ');
  }
  const edits = new Map(core.convertDetailed(input).edits.map((edit) => [edit.inputStart, edit]));
  for (const row of candidates) {
    const edit = edits.get(row.offset);
    rows.push({ ...row, actual: edit?.output ?? row.word, layer: edit?.layer ?? 'unchanged',
      category: edit?.diagnostic || edit?.layer || 'unchanged', reason: edit?.reason });
  }
}
const stats = (group) => {
  const errors = group.filter((row) => row.actual !== row.expected);
  const categories = {};
  for (const { category } of errors) categories[category] = (categories[category] || 0) + 1;
  return { correct: group.length - errors.length, total: group.length, categories, errors };
};
const result = { uzbek: stats(rows.filter((row) => !row.protectedWord)),
  namesAndForeign: stats(rows.filter((row) => row.protectedWord)) };
const outputFile = process.argv.find((arg) => arg.startsWith('--output='))?.slice('--output='.length);
if (outputFile) fs.writeFileSync(outputFile, JSON.stringify(result, null, 2) + '\n');
if (process.argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
else {
  for (const [name, { correct, total, categories, errors }] of Object.entries(result)) {
    console.log(`${name}: ${correct}/${total}`, categories);
    for (const row of errors) console.log(`${row.sentId}\t${row.word}\t${row.lemma}\t${row.pos}\t${row.category}`);
  }
}

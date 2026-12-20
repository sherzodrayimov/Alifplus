"""Build the local Uzbek/English spelling profile from the bundled word lists and UD training annotations."""
from collections import Counter, defaultdict
import argparse
import json
import math
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'web' / 'data'
APOSTROPHES = str.maketrans({char: "'" for char in 'ʻ’‘ʼ`´‛′'})
NEW_LETTERS = str.maketrans({'ö': "o'", 'ğ': "g'", 'ş': 'sh', 'ç': 'ch'})
WORD = re.compile(r"[a-z]+(?:'[a-z]+)*'?")
FUNCTION_POS = {'ADP', 'AUX', 'CCONJ', 'DET', 'PART', 'PRON', 'SCONJ'}


def word_key(text):
    return unicodedata.normalize('NFC', text).lower().translate(APOSTROPHES).translate(NEW_LETTERS)


def word_list(name):
    return {word_key(word) for word in (DATA / name).read_text(encoding='utf-8').splitlines()}


def read_annotations(sources):
    forms = defaultdict(Counter)
    pos = defaultdict(Counter)
    functions = Counter()
    proper = set()
    for path, holdout_every in sources:
        sentences = re.split(r'\n\s*\n', path.read_text(encoding='utf-8').strip())
        for index, sentence in enumerate(sentences, 1):
            if holdout_every and index % holdout_every == 0:
                continue
            for row in sentence.splitlines():
                fields = row.split('\t')
                if len(fields) != 10 or not fields[0].isdigit():
                    continue
                if fields[3] == 'PROPN' and fields[2][:1].isupper():
                    proper.add(word_key(fields[2]))
                if fields[3] in {'PROPN', 'X', 'SYM'}:
                    continue
                if 'Foreign=Yes' in fields[5] or 'Abbr=Yes' in fields[5]:
                    continue
                word, lemma = map(word_key, fields[1:3])
                if not WORD.fullmatch(word) or not WORD.fullmatch(lemma):
                    continue
                forms[word][lemma] += 1
                pos[lemma][fields[3]] += 1
                if ('VerbForm=' in fields[5] and lemma == word) or (fields[3] == 'NOUN' and 'VerbForm=Vnoun' in fields[5]):
                    pos[lemma]['VERB'] += 1
                if fields[3] in FUNCTION_POS:
                    functions[word] += 1
    return (
        {word: counts.most_common(1)[0][0] for word, counts in forms.items()
         if len(counts) == 1 or counts.most_common(2)[0][1] > counts.most_common(2)[1][1]},
        sorted(word for word, count in functions.items() if count >= 3),
        {lemma: sorted(counts) for lemma, counts in pos.items() if counts.total() >= 2},
        sorted(name for name in proper - (forms.keys() | pos.keys()) if WORD.fullmatch(name)),
    )


def trigrams(words):
    counts = Counter()
    for word in words:
        if not WORD.fullmatch(word) or not 4 <= len(word) <= 23:
            continue
        # Both classes are sampled on the same spelling patterns.
        if not re.search(r"[cs]h|[og]'", word):
            continue
        padded = '^' + word + '$'
        counts.update({padded[index:index + 3] for index in range(len(padded) - 2)})
    return counts


def build(args):
    sources = [(args.uzudt_train, 0)]
    attribution = [{'name': 'UD Uzbek-UzUDT r2.19, Sanatbek Matlatipov and Elmurod Kuriyozov',
                    'url': 'https://github.com/UniversalDependencies/UD_Uzbek-UzUDT/tree/r2.19', 'subset': 'train'}]
    for candidate, name, authors in [(args.ut, 'UT', 'Arofat Akhundjanova and Luigi Talamo'),
                                     (args.tuecl, 'TueCL', 'Arofat Akhundjanova and Çağrı Çöltekin')]:
        if candidate:
            sources.append((candidate, 5))
            attribution.append({'name': f'UD Uzbek-{name} r2.19, {authors}',
                                'url': f'https://github.com/UniversalDependencies/UD_Uzbek-{name}/tree/r2.19',
                                'subset': 'Every fifth sentence held out'})
    if args.approved:
        sources.append((args.approved, 0))
        attribution.append({'name': 'AlifPlus reviewed user contributions', 'subset': 'Approved tokens with lemma and POS'})
    forms, functions, pos, proper = read_annotations(sources)
    uzbek = word_list('uzbek_lexicon.txt') | set(forms) | set(forms.values())
    english = word_list('english_reject.txt')
    uz_counts, en_counts = trigrams(uzbek - english), trigrams(english - uzbek)
    uz_total, en_total = sum(uz_counts.values()), sum(en_counts.values())
    vocabulary = sorted(uz_counts.keys() | en_counts.keys())
    weights = {}
    for gram in vocabulary:
        if uz_counts[gram] + en_counts[gram] < 6:
            continue
        uz_rate = (uz_counts[gram] + 2) / (uz_total + 2 * len(vocabulary))
        en_rate = (en_counts[gram] + 2) / (en_total + 2 * len(vocabulary))
        weight = round(10 * math.log(uz_rate / en_rate))
        if weight:
            weights[gram] = weight
    return {
        'sources': attribution,
        'license': 'https://creativecommons.org/licenses/by-sa/4.0/',
        'adaptation': 'Normalized word–lemma pairs, lemma POS tags, frequent function words, and trigram weights; no source sentences.',
        'forms': dict(sorted(forms.items())),
        'functions': functions,
        'pos': dict(sorted(pos.items())),
        'proper': proper,
        'trigrams': weights,
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('uzudt_train', type=Path)
    parser.add_argument('--ut', type=Path)
    parser.add_argument('--tuecl', type=Path)
    parser.add_argument('--approved', type=Path, help='Reviewed and licensed CoNLL-U word/lemma/POS contributions')
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    data = json.dumps(build(args), ensure_ascii=False, separators=(',', ':')) + '\n'
    if args.output:
        args.output.write_text(data, encoding='utf-8')
    else:
        print(data, end='')

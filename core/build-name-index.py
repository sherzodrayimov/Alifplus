"""Extract the foreign place-name spellings relevant to AlifPlus from GeoNames."""
import argparse
import json
from pathlib import Path
import re
import unicodedata
from zipfile import ZipFile


def extract_places(archive):
    places = set()
    apostrophes = str.maketrans({char: "'" for char in 'ʻ’‘ʼ`´‛′'})
    with ZipFile(archive) as bundle, bundle.open('cities15000.txt') as rows:
        for row in rows:
            cols = row.decode('utf-8').rstrip('\n').split('\t')
            if len(cols) != 19 or cols[8] == 'UZ':
                continue
            spellings = [cols[1], cols[2], *cols[3].split(',')]
            for name in spellings:
                key = unicodedata.normalize('NFC', name).lower().translate(apostrophes)
                if re.fullmatch("[a-z][a-z']{4,34}", key) and re.search(r"[cs]h|[og]'", key):
                    places.add(key)
    return sorted(places)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('geonames_zip', type=Path)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    index = {
        'source': 'GeoNames geographical database (cities15000)',
        'url': 'https://www.geonames.org/',
        'license': 'https://creativecommons.org/licenses/by/4.0/',
        'adaptation': 'Normalized single-token place aliases outside Uzbekistan that contain convertible letter sequences.',
        'places': extract_places(args.geonames_zip),
    }
    args.output.write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')

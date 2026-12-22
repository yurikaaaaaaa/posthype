"""How has the wording of three Wikipedia articles changed from year to year?

  python3 analysis/wikipedia_snapshots.py download folder     save the articles (about four minutes)
  python3 analysis/wikipedia_snapshots.py count folder        write snapshots.csv and words.csv

For each article this takes the version that was live at the start of every year from 2008 to
2026. The two word lists were fixed before any text was downloaded. If you change them, say so.
"""
import csv, re, sys, time, urllib.parse, urllib.request
from collections import Counter
from pathlib import Path
from common import words

ARTICLES = ['Streetwear', 'Sneaker collecting', 'Vintage clothing']
YEARS = range(2008, 2027)
COMMERCE = set('brand brands luxury market markets marketing retail retailer retailers resale resell reseller resellers reselling price prices priced sale sales sell sells selling sold buy buyers consumer consumers collaboration collaborations limited exclusive designer designers investment value'.split())
COMMUNITY = set('surf surfing surfer surfers skate skateboard skateboarding skateboarders skaters hip hop punk youth culture cultures subculture subcultures scene scenes community communities underground music fans collectors enthusiasts graffiti dance'.split())
BASE = 'https://en.wikipedia.org/w/index.php?'


def fetch(**query):
    request = urllib.request.Request(BASE + urllib.parse.urlencode(query), headers={'User-Agent': 'Mozilla/5.0 (snapshot reader)'})
    for wait in (2, 10, 30):
        try:
            with urllib.request.urlopen(request, timeout=30) as answer:
                time.sleep(1.2)
                return answer.read().decode('utf-8')
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return ''
            time.sleep(wait)
    raise SystemExit('Wikipedia did not answer. Try again later.')


def download(folder):
    folder.mkdir(exist_ok=True)
    for title in ARTICLES:
        for year in YEARS:
            if list(folder.glob(f'{title}_{year}_*.txt')):
                continue
            page = fetch(title=title, action='history', limit=1, offset=f'{year}0101000000')
            found = re.search(r'data-mw-revid="(\d+)"', page)
            if found:
                (folder / f'{title}_{year}_{found[1]}.txt').write_text(fetch(oldid=found[1], action='raw'), encoding='utf-8')


def plain(text):
    """Keep the sentences a reader sees. Drop references, templates, tables, files and link targets."""
    text = re.split(r'\n==+\s*(?:see also|references|external links|further reading|notes|sources|bibliography)\s*==+', text, flags=re.I)[0]
    text = re.sub(r'<!--.*?-->|<ref[^>/]*/>|<ref.*?</ref>|<gallery.*?</gallery>', ' ', text, flags=re.S | re.I)
    text = re.sub(r'\{\|.*?\n\|\}', ' ', text, flags=re.S)
    for _ in range(6):
        text = re.sub(r'\{\{[^{}]*\}\}', ' ', text)
    for _ in range(3):
        text = re.sub(r'\[\[(?:File|Image|Category):(?:[^\[\]]|\[\[[^\[\]]*\]\])*\]\]', ' ', text, flags=re.I)
    text = re.sub(r'\[\[[a-z-]{2,12}:[^\]]*\]\]', ' ', text)
    text = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', text)
    text = re.sub(r'\[https?:\S+\s*([^\]]*)\]', r'\1', text)
    return re.sub(r'<[^>]+>|https?:\S+|&nbsp;', ' ', text)


def count(folder):
    rows, detail = [], []
    for title in ARTICLES:
        for year in YEARS:
            for path in folder.glob(f'{title}_{year}_*.txt'):
                found = Counter(words(plain(path.read_text(encoding='utf-8'))))
                total = sum(found.values())
                a, b = (sum(found[w] for w in group) for group in (COMMERCE, COMMUNITY))
                rate = lambda n: round(1000 * n / total, 1) if total else ''
                rows.append([title, year, path.stem.split('_')[-1], total, a, rate(a), b, rate(b)])
                detail += [[title, year, w, 'commerce' if w in COMMERCE else 'community', found[w]] for w in sorted(COMMERCE | COMMUNITY) if found[w]]
    for name, head, data in [('snapshots.csv', ['article', 'year', 'revision', 'words', 'commerce', 'commerce_per_1000', 'community', 'community_per_1000'], rows), ('words.csv', ['article', 'year', 'word', 'group', 'count'], detail)]:
        with open(folder / name, 'w', encoding='utf-8', newline='') as file:
            csv.writer(file).writerows([head, *data])
    print(len(rows), 'snapshots counted')


if len(sys.argv) != 3 or sys.argv[1] not in ('download', 'count'):
    raise SystemExit(__doc__)
(download if sys.argv[1] == 'download' else count)(Path(sys.argv[2]))

#!/usr/bin/env python3
"""Join the files in src/ and data/ into one index.html.

  python3 build.py          make index.html
  python3 build.py unpack   copy hand edits in index.html back into src/ and data/

index.html is the only file GitHub Pages needs. You can edit it directly in GitHub's
editor, but run "unpack" before the next build or the build will stop to protect your edits.
"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
PAGE = ROOT / 'index.html'
STAMP = re.compile(r'<!-- build ([0-9a-f]{12}) -->\n?')
# Every data file becomes one JavaScript constant with this name.
NAMES = {'lexicon': 'vocabulary', 'styles': 'dossiers', 'home': 'homepage', 'collections': 'collectionsBySeason'}
BLOCK = re.compile(r'/\* === ([\w./-]+) === \*/\n(.*?)\n/\* === end === \*/', re.S)


def fingerprint(text):
    return hashlib.sha256(STAMP.sub('', text).encode()).hexdigest()[:12]


def check(name, data):
    """Stop on mistakes that would break the site without an obvious message."""
    if name == 'lexicon':
        for position, term in enumerate(data, 1):
            if term['id'] != f'{position:03}':
                sys.exit(f"lexicon.json: expected id {position:03}, found {term['id']} ({term['word']})")
        words = [term['word'] for term in data]
        for term in data:
            for other in term['related']:
                if other not in words:
                    sys.exit(f"lexicon.json: {term['word']} is related to {other}, which is not an entry")


def block(path):
    text = (ROOT / path).read_text(encoding='utf-8').strip('\n')
    if path.startswith('data/'):
        name = Path(path).stem
        try:
            data = json.loads(text)
        except json.JSONDecodeError as error:
            sys.exit(f'{path} is not valid JSON. Line {error.lineno}: {error.msg}')
        check(name, data)
        # "</" inside a string could close the script early.
        text = f'const {NAMES.get(name, name)} = {text};'.replace('</', '<\\/')
    return f'/* === {path} === */\n{text}\n/* === end === */'


def build():
    if PAGE.exists():
        old = PAGE.read_text(encoding='utf-8')
        stamp = STAMP.search(old)
        if stamp and stamp[1] != fingerprint(old):
            sys.exit('index.html was edited by hand. Run "python3 build.py unpack" first so nothing is lost.')
    shell = (ROOT / 'src/shell.html').read_text(encoding='utf-8')
    page = re.sub(r'\{\{([\w./-]+)\}\}', lambda m: block(m[1]), shell)
    PAGE.write_text(page.rstrip('\n') + f'\n<!-- build {fingerprint(page.rstrip(chr(10)) + chr(10))} -->\n', encoding='utf-8')
    print(f'index.html written, {PAGE.stat().st_size // 1024} KB')


def unpack():
    page = STAMP.sub('', PAGE.read_text(encoding='utf-8'))
    for path, text in BLOCK.findall(page):
        if path.startswith('data/'):
            text = re.sub(r'^const \w+ = ', '', text).rstrip().rstrip(';').replace('<\\/', '</')
            json.loads(text)
        (ROOT / path).write_text(text + '\n', encoding='utf-8')
    (ROOT / 'src/shell.html').write_text(BLOCK.sub(lambda m: '{{' + m[1] + '}}', page), encoding='utf-8')
    PAGE.write_text(page + f'<!-- build {fingerprint(page)} -->\n', encoding='utf-8')
    print('src/ and data/ now match index.html')


unpack() if sys.argv[1:] == ['unpack'] else build()

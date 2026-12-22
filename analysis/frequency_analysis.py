"""How often does each word appear per year?

  python3 analysis/frequency_analysis.py corpus.csv grail archive hype > frequency.csv

Rates are per 1,000 words, because years with more text would otherwise look more excited.
"""
import csv, sys
from collections import Counter, defaultdict
from common import read_corpus, words

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
counts, totals, documents = defaultdict(Counter), Counter(), Counter()
for row in read_corpus(sys.argv[1]):
    found = words(row['text'])
    counts[row['year']].update(found)
    totals[row['year']] += len(found)
    documents[row['year']] += 1
out = csv.writer(sys.stdout)
out.writerow(['year', 'word', 'count', 'per_1000', 'words_that_year', 'documents'])
for year in sorted(totals):
    for word in map(str.lower, sys.argv[2:]):
        n = counts[year][word]
        out.writerow([year, word, n, round(1000 * n / totals[year], 3) if totals[year] else '', totals[year], documents[year]])

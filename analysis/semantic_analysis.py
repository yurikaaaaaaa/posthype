"""Which words appear near a keyword before and after a chosen year?

  python3 analysis/semantic_analysis.py corpus.csv archive 2018 > neighbors.csv

The score is a log odds ratio with 0.5 added to every count. Above zero means the neighbor is
more typical of the later period. Words seen fewer than five times in total are left out.
A changed neighborhood is a reason to reread the texts. It does not prove a new meaning.
"""
import csv, math, sys
from collections import Counter
from common import read_corpus, words

if len(sys.argv) != 4:
    raise SystemExit(__doc__)
path, keyword, split = sys.argv[1], sys.argv[2].lower(), int(sys.argv[3])
near = [Counter(), Counter()]
for row in read_corpus(path):
    found = words(row['text'])
    for i, word in enumerate(found):
        if word == keyword:
            around = found[max(0, i - 4):i] + found[i + 1:i + 5]
            near[int(row['year'][:4]) >= split].update(w for w in around if w != keyword)
before, after = near
sizes = sum(before.values()), sum(after.values())

def score(word):
    a, b = after[word] + .5, before[word] + .5
    return math.log(a / (sizes[1] - after[word] + .5)) - math.log(b / (sizes[0] - before[word] + .5))

out = csv.writer(sys.stdout)
out.writerow(['neighbor', 'before', 'after', 'log_odds'])
for word in sorted((w for w in before | after if before[w] + after[w] >= 5), key=score, reverse=True):
    out.writerow([word, before[word], after[word], round(score(word), 2)])

# Analysis scripts

Three scripts for work that is too large for the browser. They need Python 3 and nothing else.

- `frequency_analysis.py` counts chosen words per year.
- `semantic_analysis.py` compares the words around a keyword before and after a year.
- `trend_analysis.py` repeats the Hype Index calculations on a downloaded CSV.

The first two read a CSV with the columns `text`, `year` and `source`. No corpus is included, and no result has been produced yet. Before collecting posts, read the platform's rules, remove usernames, and write down how you chose the texts. Search results and trending posts are not a random sample, so a count describes your collection and not everyone who uses the word.

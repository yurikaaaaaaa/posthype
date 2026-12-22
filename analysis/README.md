# Analysis scripts

Four scripts for work that is too large for the browser. They need Python 3 and nothing else.

- `frequency_analysis.py` counts chosen words per year.
- `semantic_analysis.py` compares the words around a keyword before and after a year.
- `wikipedia_snapshots.py` downloads yearly versions of three Wikipedia articles and counts two word lists. Study 01 uses it.
- `trend_analysis.py` repeats the Hype Index calculations on a downloaded CSV.

`frequency_analysis.py` and `semantic_analysis.py` read a CSV with the columns `text`, `year` and `source`. No corpus of posts is included. Before collecting posts, read the platform's rules, remove usernames, and write down how you chose the texts. Search results and trending posts are not a random sample, so a count describes your collection and not everyone who uses the word.

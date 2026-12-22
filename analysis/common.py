"""Shared helpers: reading a corpus and splitting it into words.

A corpus is a CSV file with the columns text, year and source. Remove usernames and
personal details first, and only use text you are allowed to study.
"""
import csv, re

WORD = re.compile(r"[^\W\d_]+(?:['’][^\W\d_]+)*")

def words(text):
    return [w.lower() for w in WORD.findall(text)]

def read_corpus(path):
    with open(path, encoding='utf-8-sig', newline='') as file:
        rows = list(csv.DictReader(file))
    if not rows or not {'text', 'year'} <= set(rows[0]):
        raise SystemExit('The file needs at least the columns text and year.')
    return rows

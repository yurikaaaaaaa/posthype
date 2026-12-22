"""Growth, volatility, persistence and largest rebound for each series.

  python3 analysis/trend_analysis.py wikipedia-2024-2025.csv > trends.csv

Uses the same definitions as the Hype Index. The first column holds dates, the others numbers.
"""
import csv, statistics, sys

if len(sys.argv) != 2:
    raise SystemExit(__doc__)
with open(sys.argv[1], encoding='utf-8-sig', newline='') as file:
    header, *rows = [r for r in csv.reader(file) if any(r)]
dates = [r[0] for r in rows]
out = csv.writer(sys.stdout)
out.writerow(['series', 'peak', 'peak_date', 'growth_percent', 'volatility_percent', 'points_at_half_peak', 'points', 'largest_rebound', 'rebound_date'])
for column, name in enumerate(header[1:], 1):
    data = [0.5 if r[column] == '<1' else float(r[column]) for r in rows]
    peak, average = max(data), statistics.mean(data)
    first, last = statistics.mean(data[:3]), statistics.mean(data[-3:])
    low, gain, when = peak, 0, ''
    for i in range(data.index(peak) + 1, len(data)):
        low = min(low, data[i])
        if data[i] - low > gain:
            gain, when = data[i] - low, dates[i]
    growth = round(100 * (last / first - 1)) if first and len(data) >= 6 else ''
    volatility = round(100 * statistics.pstdev(data) / average) if average else ''
    half = sum(n >= peak / 2 for n in data) if peak else ''
    out.writerow([name, peak, dates[data.index(peak)], growth, volatility, half, len(data), gain, when])

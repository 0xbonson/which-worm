"""Label-shuffle control for the two adult graphs. No network or dependencies."""
from collections import defaultdict
import csv
import json
from pathlib import Path
import random
from statistics import mean

source = Path(__file__).resolve().parent
data = (source.parent / "site/pairs.js").read_text()
pairs = json.loads(data.split("const PAIRS = ")[1].strip().removesuffix(";"))
# Shared links can never be part of a path that switches specimens:
# the specimen supplying the other link will always have both.
exclusive = [(a, b, bool(x)) for a, b, x, y in pairs if bool(x) != bool(y)]
incoming = defaultdict(list)
outgoing = defaultdict(list)
for i, (a, b, _) in enumerate(exclusive):
    incoming[b].append(i)
    outgoing[a].append(i)
eligible = [(i, j) for middle, left in incoming.items()
            for i in left for j in outgoing[middle]
            if exclusive[i][0] != exclusive[j][1]]
labels = [x for a, b, x in exclusive]
n = len(labels)
left = sum(labels)
expected = len(eligible) * 2 * left * (n-left) / (n*(n-1))

def switches(values):
    return sum(values[i] != values[j] for i, j in eligible)

observed = switches(labels)
assert (n, left, len(eligible), observed) == (1114, 558, 8208, 4135)
rng = random.Random(20261229)
draws = []
for _ in range(10000):
    sample = labels.copy()
    rng.shuffle(sample)
    draws.append(switches(sample))
with (source / "shuffles.csv").open("w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["draw", "paths_in_neither"])
    writer.writerows(enumerate(draws, 1))
ordered = sorted(draws)
print("Observed", observed, "Exact expectation", round(expected, 3))
print("Mean", mean(draws), "Central order statistics", ordered[249], ordered[9749])

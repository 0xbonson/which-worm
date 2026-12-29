"""Read-only consistency check for the derived files. Python standard library."""
import csv
import json
from pathlib import Path

base = Path(__file__).resolve().parent
raw = (base.parent / 'site/pairs.js').read_text().split('const PAIRS = ')[1]
rows = json.loads(raw.strip().removesuffix(';'))
pairs = {(a,b): (len(x),len(y)) for a,b,x,y in rows}
assert len(pairs)==len(rows)==2175
assert all(idx==sorted(set(idx)) and all(v>=1 for v in idx)
           for a,b,x,y in rows for idx in [x,y])
assert pairs['URBR','RICR']==(6,0) and pairs['RICR','SMDDL']==(0,6)
assert pairs['URBR','RICL']==(4,2) and pairs['RICL','SMDDL']==(6,4)
assert pairs['ADAR','RIMR']==(6,5) and pairs['RIMR','SAAVR']==(5,6)

# Join through each middle cell, checking specimen identity with two booleans.
nodes={a for a,b in pairs}|{b for a,b in pairs}
assert len(nodes)==161
incoming={b:[(a,v) for (a,m),v in pairs.items() if b==m] for b in nodes}
outgoing={b:[(c,v) for (m,c),v in pairs.items() if b==m] for b in nodes}
with (base/'counts.csv').open() as f:
    expected=[list(map(int,row)) for row in list(csv.reader(f))[1:]]
assert len(expected)==6
for minimum in range(1,7):
    bins=[0]*4
    for b in nodes:
        for a,(a7,a8) in incoming[b]:
            for c,(b7,b8) in outgoing[b]:
                if a==c or min(max(a7,a8),max(b7,b8))<minimum:
                    continue
                in7=min(a7,b7)>=minimum
                in8=min(a8,b8)>=minimum
                bins[int(in7)+2*int(in8)]+=1
    assert [minimum,sum(bins),*bins]==expected[minimum-1]
with (base/'changes.csv').open() as f:
    changes=list(csv.DictReader(f))
assert len(changes)==100
for r in changes:
    x,y,z,w=[int(r[k]) for k in ('worm7_first','worm7_second','worm8_first','worm8_second')]
    for k in (5,6):
        pooled_only=min(max(x,z),max(y,w))>=k>max(min(x,y),min(z,w))
        assert str(pooled_only)==r[f'pooled_only_at_{k}']
print('Verified pair indices, examples, six thresholds and 100 transition rows.')

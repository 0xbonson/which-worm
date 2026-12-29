"""Reproduce the figures and the offline pair counts with Python 3.10+.
Supply the folder containing Dataset7_synapses.json and Dataset8_synapses.json.
Writes derived files only. See README for data sources, scope and attribution.
"""
from pathlib import Path
import collections, csv, hashlib, json, sys

base=Path(__file__).resolve().parent
hashes=['4d8d1ad47c6c986f7c6dac5d6ef16a6065afe805255c92d02885a0bb78be6228',
        '234ff5d5e88d004329898330ad17548afa9cfd66b11c6496d812e1a7798b4282']

def read(i):
    raw=(Path(sys.argv[1])/f'Dataset{i}_synapses.json').read_bytes()
    if hashlib.sha256(raw).hexdigest()!=hashes[i-7]:
        raise ValueError('Unexpected data version. Check the pinned revision.')
    return json.loads(raw)

def paths(arrows):
    out=collections.defaultdict(set)
    for a,b in arrows:
        out[a].add(b)
    return {(a,b,c) for a,b in arrows for c in out[b] if a!=c}

def main():
    records=[read(i) for i in (7,8)]
    shared=set.intersection(*[{r['pre'] for r in sample} for sample in records])
    # Store 1-based source positions so a learner can inspect every count.
    positions=[collections.defaultdict(list) for _ in records]
    for lookup,sample in zip(positions,records):
        for i,r in enumerate(sample,1):
            a=r['pre']
            for b in set(r['post']):
                if a in shared and b in shared and a!=b:
                    lookup[a,b].append(i)
    counts=[{edge:len(ids) for edge,ids in lookup.items()} for lookup in positions]
    pairs=[[a,b,positions[0][a,b],positions[1][a,b]]
           for a,b in sorted(positions[0].keys()|positions[1].keys())]
    print(len(pairs),'ordered pairs')
    table=[]
    unsupported={}
    for minimum in range(1,7):
        left,right=[{k for k,v in m.items() if v>=minimum} for m in counts]
        union=paths(left|right)
        p,q=paths(left),paths(right)
        unsupported[minimum]=union-(p|q)
        row=[minimum,len(union),len(union-(p|q)),len(p-q),len(q-p),len(p&q)]
        assert sum(row[2:])==row[1]
        print(*row)
        table.append(row)
    old,new=unsupported[5],unsupported[6]
    print('Still pooled only, dropped out, newly pooled only:',len(old&new),len(old-new),len(new-old))
    with (base/'changes.csv').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow('start via end worm7_first worm7_second worm8_first worm8_second pooled_only_at_5 pooled_only_at_6'.split())
        for a,b,c in sorted(old|new):
            values=[n for m in counts for n in (m.get((a,b),0),m.get((b,c),0))]
            w.writerow([a,b,c,*values,(a,b,c) in old,(a,b,c) in new])
    with (base/'counts.csv').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow('minimum pooled neither only7 only8 both'.split())
        w.writerows(table)
    (base.parent/'site'/'pairs.js').write_text(
        '// Derived source positions from Witvliet et al. (2021), datasets 7 and 8. See README.\n'
        'const PAIRS = '+json.dumps(pairs,separators=(',',':'))+';\n')
if __name__=='__main__':
    main()

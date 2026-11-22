# Sestaví js/slova.js pro Slovní kruh a Posuvné sloupce z lemmas_freq.tsv (viz README).
# python3 -I slova_build.py lemmas_freq.tsv vyrazena.txt nevhodna.txt ../../js/slova.js
import sys, random, collections, json

src, blockf, offf, out = sys.argv[1:5]
random.seed(20261122)
def words(path):
    return set(w for line in open(path, encoding='utf-8') if not line.startswith('#') for w in line.split())
block, off = words(blockf), words(offf)
rows = [l.rstrip('\n').split('\t') for l in open(src, encoding='utf-8')]
rows = [(w, pos, float(z)) for w, pos, z, _ in rows if 3 <= len(w) <= 7]
# běžná slova (cíle a nápovědy): jména, slovesa, přídavná jména; od nejčastějších
T = [(w, z) for w, pos, z in rows if z >= 3.0 and pos != 'adv' and w not in block and w not in off]
Tset = set(w for w, _ in T)
# další platná slova: uznají se, ale hra je sama nenabízí
A = sorted(w for w, pos, z in rows if w not in Tset and w not in off)

Tc = [(w, collections.Counter(w)) for w, _ in T]
def subs(base):
    b = collections.Counter(base)
    return [w for w, c in Tc if w != base and all(b[k] >= v for k, v in c.items())]
kruh = {}
for n, need in ((5, 4), (6, 6), (7, 9)):
    kruh[n] = [w for w, z in T if len(w) == n and z >= 3.5 and len(subs(w)) >= need]

# Posuvné sloupce: pět sloupců po k písmenech, z nichž jde složit aspoň `need` běžných slov
T5 = [w for w, _ in T if len(w) == 5]
T5c = [w for w, z in T if len(w) == 5 and z >= 3.3]
BAD = set(w for w in block | off if len(w) == 5)
ALPHA = sorted(set(''.join(T5)))
def formable(cols, pool):
    return [w for w in pool if all(w[i] in cols[i] for i in range(5))]
def bad_combo(cols):
    return any(all(w[i] in cols[i] for i in range(5)) for w in BAD)
def make(k, need):
    for _ in range(200):
        cols = [{c} for c in random.choice(T5c)]
        while True:
            best, bscore = None, 0
            base = len(formable(cols, T5))
            for w in random.sample(T5c, 250):
                new = [cols[i] | {w[i]} for i in range(5)]
                grow = sum(len(new[i]) - len(cols[i]) for i in range(5))
                if grow == 0 or any(len(c) > k for c in new):
                    continue
                s = (len(formable(new, T5)) - base) / grow
                if s > bscore:
                    best, bscore = new, s
            if best is None:
                break
            cols = best
        for i in range(5):  # doplnit sloupce do k písmen tak, aby přibylo co nejvíc slov
            while len(cols[i]) < k:
                opts = [c for c in ALPHA if c not in cols[i]]
                random.shuffle(opts)
                c = max(opts, key=lambda c: len(formable(cols[:i] + [cols[i] | {c}] + cols[i + 1:], T5)))
                cols[i].add(c)
        if len(formable(cols, T5)) >= need and not bad_combo(cols):
            return [''.join(random.sample(sorted(c), k)) for c in cols]
    return None
sloupce = {}
for k, need, cnt in ((3, 5, 30), (4, 7, 30), (5, 10, 30)):
    sets = []
    while len(sets) < cnt:
        p = make(k, need)
        if p and p not in sets:
            sets.append(p)
    sloupce[k] = sets
    print('sloupce', k, [len(formable([set(c) for c in p], T5)) for p in sets])

head = '''/* Slovník pro Slovní kruh a Posuvné sloupce (vytváří tools/data/slova_build.py).
   Zdroj: Wikislovník (cs.wiktionary.org) přes kaikki.org (Wiktextract), licence CC BY-SA 4.0;
   četnost slov: wordfreq (Robyn Speer), data CC BY-SA 4.0. Výběr a úpravy jsou šířeny
   pod stejnou licencí CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.cs).
   bezna = běžná slova od nejčastějších (cíle a nápovědy), dalsi = další platná slova (uznají se),
   kruh = základy pro Slovní kruh podle délky, sloupce = sady pěti sloupců podle počtu písmen. */
'''
data = {'bezna': ' '.join(w for w, _ in T), 'dalsi': ' '.join(A),
        'kruh': {str(n): ' '.join(v) for n, v in kruh.items()},
        'sloupce': {str(k): [' '.join(p) for p in v] for k, v in sloupce.items()}}
with open(out, 'w', encoding='utf-8') as f:
    f.write(head + '(function () {\n  \'use strict\';\n  window.SM.slova = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n})();\n')
print('běžná', len(T), 'další', len(A), 'kruh', {n: len(v) for n, v in kruh.items()})

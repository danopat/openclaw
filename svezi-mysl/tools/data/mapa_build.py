# Sestaví js/mapa.js (kraje ČR jako zjednodušené SVG cesty) z Natural Earth 1:10m (volné dílo).
# python3 -I mapa_build.py ne_10m_admin_1_states_provinces.geojson ../../js/mapa.js
import sys, json, math

src, out = sys.argv[1:3]
KRAJE = [  # název v Natural Earth, id, název, krajské město, poloha města (zeměpisná délka, šířka)
    ('Prague', 'praha', 'Praha', 'Praha', (14.4378, 50.0755)),
    ('Středočeský', 'stredocesky', 'Středočeský kraj', None, None),
    ('Jihočeský', 'jihocesky', 'Jihočeský kraj', 'České Budějovice', (14.4743, 48.9745)),
    ('Plzeňský', 'plzensky', 'Plzeňský kraj', 'Plzeň', (13.3776, 49.7475)),
    ('Karlovarský', 'karlovarsky', 'Karlovarský kraj', 'Karlovy Vary', (12.8713, 50.2306)),
    ('Ústecký', 'ustecky', 'Ústecký kraj', 'Ústí nad Labem', (14.0323, 50.6607)),
    ('Liberecký', 'liberecky', 'Liberecký kraj', 'Liberec', (15.0563, 50.7671)),
    ('Královéhradecký', 'kralovehradecky', 'Královéhradecký kraj', 'Hradec Králové', (15.8328, 50.2092)),
    ('Pardubický', 'pardubicky', 'Pardubický kraj', 'Pardubice', (15.7812, 50.0343)),
    ('Vysočina', 'vysocina', 'Kraj Vysočina', 'Jihlava', (15.5912, 49.3961)),
    ('Jihomoravský', 'jihomoravsky', 'Jihomoravský kraj', 'Brno', (16.6068, 49.1951)),
    ('Olomoucký', 'olomoucky', 'Olomoucký kraj', 'Olomouc', (17.2509, 49.5938)),
    ('Zlínský', 'zlinsky', 'Zlínský kraj', 'Zlín', (17.6667, 49.2265)),
    ('Moravskoslezský', 'moravskoslezsky', 'Moravskoslezský kraj', 'Ostrava', (18.2625, 49.8209)),
]
LABEL = {'stredocesky': (14.05, 49.78)}  # těžiště Středočeského kraje padá do Prahy

data = json.load(open(src, encoding='utf-8'))
feats = {f['properties']['name']: f for f in data['features'] if f['properties'].get('adm0_a3') == 'CZE'}
assert len(feats) == 14, len(feats)

LAT0 = math.radians(49.8)
lons = [c[0] for f in feats.values() for poly in (f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]) for ring in poly for c in ring]
lats = [c[1] for f in feats.values() for poly in (f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]) for ring in poly for c in ring]
W = 400.0
PAD = 6.0
sx = (W - 2 * PAD) / ((max(lons) - min(lons)) * math.cos(LAT0))
H = (max(lats) - min(lats)) * sx + 2 * PAD
def proj(lon, lat):
    return (PAD + (lon - min(lons)) * math.cos(LAT0) * sx, PAD + (max(lats) - lat) * sx)

def dp(pts, tol):  # Douglasův–Peuckerův algoritmus
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        n = math.hypot(dx, dy) or 1e-9
        best, bi = 0, None
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / n if n > 1e-9 else math.hypot(px - ax, py - ay)
            if d > best:
                best, bi = d, i
        if bi is not None and best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def area_centroid(ring):
    a = cx = cy = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        c = x1 * y2 - x2 * y1
        a += c; cx += (x1 + x2) * c; cy += (y1 + y2) * c
    a *= 0.5
    return (cx / (6 * a), cy / (6 * a), abs(a)) if a else (ring[0][0], ring[0][1], 0)

kraje = []
for ne, kid, name, city, cpos in KRAJE:
    g = feats[ne]['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    parts, best = [], None
    for poly in polys:
        for ri, raw in enumerate(poly):  # vnější hranice a díry (Praha uvnitř Středočeského kraje)
            simp = dp([proj(*c) for c in raw], 0.45)
            if len(simp) < 4:
                continue
            if ri == 0:
                cx, cy, a = area_centroid(simp)
                if best is None or a > best[2]:
                    best = (cx, cy, a)
            parts.append('M' + 'L'.join('%.1f %.1f' % p for p in simp[:-1]) + 'Z')
    lx, ly = proj(*LABEL[kid]) if kid in LABEL else best[:2]
    k = {'id': kid, 'name': name, 'd': ''.join(parts).replace('.0 ', ' ').replace('.0L', 'L').replace('.0Z', 'Z'), 'x': round(lx, 1), 'y': round(ly, 1)}
    if city:
        k['city'] = city
        k['cx'], k['cy'] = [round(v, 1) for v in proj(*cpos)]
    kraje.append(k)
    print(kid, len(k['d']), 'znaků')

head = '''/* Mapa Česka: kraje jako zjednodušené SVG cesty (vytváří tools/data/mapa_build.py).
   Zdroj hranic: Natural Earth 1:10m, Admin 1 – States, Provinces (naturalearthdata.com), volné dílo.
   Polohy krajských měst doplněné ručně. x, y = místo pro popisek, cx, cy = krajské město.
   Cesty mají díry (Praha ve Středočeském kraji), kreslit s fill-rule="evenodd". */
'''
with open(out, 'w', encoding='utf-8') as f:
    f.write(head + '(function () {\n  \'use strict\';\n  window.SM.mapa = ' + json.dumps({'w': W, 'h': round(H, 1), 'kraje': kraje}, ensure_ascii=False, indent=1) + ';\n})();\n')
print('mapa', W, round(H, 1))

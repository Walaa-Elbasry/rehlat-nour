#!/usr/bin/env python3
"""يبني ملف index.html واحد فيه كل حاجة (الخطوط + نص القرآن + المحتوى + الكود) عشان يشتغل أوفلاين."""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
VENDOR = os.path.join(ROOT, 'vendor', 'node_modules')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'app', 'src', 'main', 'assets', 'index.html')

def read(p):
    with open(p, encoding='utf8') as f:
        return f.read()

quran = json.load(open(os.path.join(VENDOR, 'quran-json', 'dist', 'quran.json'), encoding='utf8'))
assert len(quran) == 114
qoff, acc = [], 0
for s in quran:
    qoff.append(acc)
    acc += s['total_verses']
assert acc == 6236

content = '\n'.join(read(os.path.join(SRC, f)) for f in ('content.js', 'content-eg.js', 'content-sy.js', 'content-kw.js'))
order = [int(x) for x in re.search(r'quranOrder:\s*\[([^\]]*)\]', content).group(1).replace('\n', ' ').split(',') if x.strip()]
assert len(order) == len(set(order)), 'تكرار في ترتيب السور'

def ayah(s, a):
    v = quran[s - 1]['verses'][a - 1]
    assert v['id'] == a
    return v['text']

def quote(m):
    s, a, f, t = map(int, m.groups())
    words = ayah(s, a).split(' ')
    assert 1 <= f <= t <= len(words), m.group(0)
    return '⟦%d:%d⟧﴿%s﴾' % (s, a, ' '.join(words[f - 1:t]))

content, nq = re.subn(r'\{\{q:(\d+):(\d+):(\d+)-(\d+)\}\}', quote, content)
assert not re.search(r'\{\{q:\d', content), 'اقتباس مكتوب غلط'

surahs = {}
for n in sorted(set(order + [1])):
    s = quran[n - 1]
    surahs[n] = {'n': s['name'], 'a': [v['text'] for v in s['verses']]}
quran_js = 'const QOFF=%s;\nconst QURAN=%s;' % (json.dumps(qoff), json.dumps(surahs, ensure_ascii=False, separators=(',', ':')))

def font(family, path, weight, urange=None):
    b = base64.b64encode(open(os.path.join(VENDOR, path), 'rb').read()).decode()
    ur = ';unicode-range:%s' % urange if urange else ''
    return "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')%s}" % (family, weight, b, ur)

AR_RANGE = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'
fonts = []
for w in (500, 700, 800):
    fonts.append(font('Baloo Bhaijaan 2', '@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-arabic-%d-normal.woff2' % w, w, AR_RANGE))
    fonts.append(font('Baloo Bhaijaan 2', '@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-latin-%d-normal.woff2' % w, w, 'U+0000-00FF'))
fonts.append(font('Amiri Quran', '@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2', 400))

html = read(os.path.join(SRC, 'index.html'))
for k, v in (('/*FONTS*/', '\n'.join(fonts)), ('/*CSS*/', read(os.path.join(SRC, 'styles.css'))),
             ('/*QURAN*/', quran_js), ('/*CONTENT*/', content),
             ('/*CORE*/', read(os.path.join(SRC, 'core.js'))), ('/*SCREENS*/', read(os.path.join(SRC, 'screens.js')))):
    assert k in html
    html = html.replace(k, v)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf8').write(html)
print('built %s  (%d KB, %d quotes, %d surahs)' % (OUT, len(html.encode()) // 1024, nq, len(surahs)))

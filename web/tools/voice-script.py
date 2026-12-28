#!/usr/bin/env python3
"""يعمل ملف لكل لهجة فيه الجمل اللي محتاجة تتسجل واسم الملف بتاع كل جملة (لممثل/ممثلة الصوت).
الاستخدام: python3 voice-script.py voice-manifest.json web/voice
الملفات المتسجلة تتحط في web/voice/recorded/<اللهجة>/<اسم الملف>.mp3 وبتاخد الأولوية على الصوت الآلي."""
import csv, json, os, sys
man = json.load(open(sys.argv[1], encoding='utf8')); out = sys.argv[2]
names = {'eg': 'مصري', 'sy': 'سوري', 'kw': 'كويتي'}
for d in sorted({m['d'] for m in man}):
    rows = [m for m in man if m['d'] == d]
    with open(os.path.join(out, f'script-{d}.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(['الملف', 'الجملة (لو فيها أكتر من جزء، سيبوا سكتة صغيرة بين الأجزاء)'])
        for m in rows: w.writerow([m['key'] + '.mp3', '  …  '.join(m['parts'])])
    print(d, names.get(d, d), len(rows))

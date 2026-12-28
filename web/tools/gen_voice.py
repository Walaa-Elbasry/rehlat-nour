#!/usr/bin/env python3
"""يولّد أصوات نور من Microsoft Azure (بطبقة طفولية) للجمل اللي لسه ملهاش ملف.
الاستخدام: AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=... python3 gen_voice.py voice-manifest.json out_dir
- الحساب المجاني (F0) بيسمح بـ ٢٠ طلب في الدقيقة، فالمرة الأولى بتاخد وقت، وبعدها الملفات بتتحفظ ومش بتتعمل تاني.
- VOICE_BUDGET_MIN = أقصى وقت بالدقايق لكل تشغيلة (الباقي يكمّل في التشغيلة الجاية).
"""
import json, os, sys, time, urllib.request, urllib.error
from xml.sax.saxutils import escape

man = json.load(open(sys.argv[1], encoding='utf8'))
out = sys.argv[2]
key, region = os.environ.get('AZURE_SPEECH_KEY', ''), os.environ.get('AZURE_SPEECH_REGION', '')
if not key or not region:
    print('no Azure key: skipping voice generation'); sys.exit(0)
budget = float(os.environ.get('VOICE_BUDGET_MIN', '50')) * 60
pitch, rate = os.environ.get('VOICE_PITCH', '+28%'), os.environ.get('VOICE_RATE', '-4%')
url = f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1'
todo = [m for m in man if not os.path.exists(os.path.join(out, m['d'], m['key'] + '.mp3'))]
print(f'{len(man)} lines, {len(todo)} missing')
t0, made, fails = time.time(), 0, 0
for m in todo:
    if time.time() - t0 > budget:
        print('time budget reached, will continue next run'); break
    body = '<break time="700ms"/>'.join(escape(x) for x in m['parts'])
    ssml = (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{m["lang"]}">'
            f'<voice name="{m["voice"]}"><prosody pitch="{pitch}" rate="{rate}">{body}</prosody></voice></speak>')
    req = urllib.request.Request(url, data=ssml.encode('utf8'), method='POST', headers={
        'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-32kbitrate-mono-mp3', 'User-Agent': 'nour-alhayah'})
    for attempt in range(4):
        try:
            data = urllib.request.urlopen(req, timeout=60).read()
            os.makedirs(os.path.join(out, m['d']), exist_ok=True)
            open(os.path.join(out, m['d'], m['key'] + '.mp3'), 'wb').write(data)
            made += 1; break
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(15); continue
            if e.code in (401, 403): print('Azure key/region rejected:', e.code); sys.exit(1)
            print('error', e.code, m['key']); fails += 1; break
        except Exception as e:
            print('error', e); time.sleep(5)
    time.sleep(3.1)  # حد الحساب المجاني: ٢٠ طلب في الدقيقة
left = len(todo) - made
print(f'generated {made}, failed {fails}, still missing {left}')

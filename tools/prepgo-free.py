#!/usr/bin/env python3
"""Rebuild Prep&Go's web content from a DrivePrep checkout: prep-and-go/free.json (public free tier),
prep-and-go/bank.bin (the whole bank, AES-GCM encrypted) and the question and sign images.
Usage: PREPGO_CONTENT_KEY=<base64 32 bytes> tools/prepgo-free.py <path-to-DrivePrep>. Re-run after the app's bank is synced.
The key is the aethea giveaway Worker's PREPGO_CONTENT_KEY secret; a valid web access code hands it to the page."""
import base64, glob, gzip, json, os, shutil, sys
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

L = ['hy', 'en', 'ru', 'ar', 'fa']
APP = os.path.join(sys.argv[1], 'Prep&Go', 'Prep&Go')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prep-and-go')
FREE_GROUPS, FREE_SIGNS = ('ABC-01', 'DT-01'), 5
KEY = base64.b64decode(os.environ['PREPGO_CONTENT_KEY'])

for d in ('q', 'signs'):
    shutil.rmtree(f'{OUT}/{d}', ignore_errors=True); os.makedirs(f'{OUT}/{d}')
shutil.rmtree(f'{OUT}/free', ignore_errors=True)
images = {os.path.basename(p)[:-4]: p for p in glob.glob(f'{APP}/Assets.xcassets/Questions/*/*.imageset/*.jpg')}
bank = json.load(open(f'{APP}/Resources/questions.json'))
strings = json.load(open(f'{APP}/Resources/Localizable.xcstrings'))['strings']
local = lambda key: {l: strings[key]['localizations'][l]['stringUnit']['value'] for l in L}

groups = {}
for q in bank['questions']:
    img = None
    if q.get('image'):
        img = os.path.basename(q['image']['file'])[:-4]
        if not os.path.exists(f'{OUT}/q/{img}.webp'):
            im = Image.open(images[img]).convert('RGB'); im.thumbnail((800, 800)); im.save(f'{OUT}/q/{img}.webp', 'WEBP', quality=72, method=6)
    tr = {'hy': {'t': q['text'], 'a': [a['text'] for a in q['answers']]}}
    for l in L[1:]:  # only official translations whose answers match the Armenian original
        t = q['translations'].get(l)
        if t and len(t['answers']) == len(q['answers']):
            tr[l] = {'t': t['text'], 'a': t['answers']}
    groups.setdefault(q['group'], []).append({'n': q['number'], 'img': img, 'c': q['correct'] - 1, 'tr': tr})

cats = json.load(open(f'{APP}/Data/signs.json'))['categories']
signs = []
for c in cats:
    all_signs = []
    for s in c['signs']:
        im = Image.open(f"{APP}/Assets.xcassets/Signs/Category {c['id']}/{s['image'][:-4]}.imageset/{s['image']}")
        im.thumbnail((200, 200)); im.save(f"{OUT}/signs/{s['number']}.webp", 'WEBP', quality=80, method=6)
        all_signs.append({'n': s['number'], 'name': {l: s['name'].get(l) for l in L}})
    signs.append({'title': {l: c['title'][l] for l in L}, 'count': len(c['signs']), 'signs': all_signs})

counts = {c: [len(groups[f'{c}-{i:02d}']) for i in range(1, 11)] for c in ('ABC', 'DT')}
meta = {'total': len(bank['questions']), 'withImage': sum(bool(q.get('image')) for q in bank['questions']),
        'signTotal': sum(len(c['signs']) for c in cats), 'counts': counts, 'groups': [local(f'build.group.title.{i}') for i in range(1, 11)]}
free = {**meta, 'questions': {g: groups[g] for g in FREE_GROUPS},
        'signCategories': [{**c, 'signs': c['signs'][:FREE_SIGNS]} for c in signs]}
full = {'questions': groups, 'signCategories': signs}
json.dump(free, open(f'{OUT}/free.json', 'w'), ensure_ascii=False, separators=(',', ':'))
iv = os.urandom(12)
plain = gzip.compress(json.dumps(full, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0)
open(f'{OUT}/bank.bin', 'wb').write(iv + AESGCM(KEY).encrypt(iv, plain, None))
print(meta['total'], 'questions,', meta['withImage'], 'with image,', meta['signTotal'], 'signs:', counts)

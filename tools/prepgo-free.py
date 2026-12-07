#!/usr/bin/env python3
"""Rebuild prep-and-go/free/ (free.json, question and sign images) from a DrivePrep checkout.
Usage: tools/prepgo-free.py <path-to-DrivePrep>. Re-run after the app's question bank is synced."""
import glob, json, os, shutil, sys
from PIL import Image

L = ['hy', 'en', 'ru', 'ar', 'fa']
APP = os.path.join(sys.argv[1], 'Prep&Go', 'Prep&Go')
OUT = os.path.join(os.path.dirname(__file__), '..', 'prep-and-go', 'free')
FREE_GROUPS, FREE_SIGNS = ('ABC-01', 'DT-01'), 5

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(f'{OUT}/q'); os.makedirs(f'{OUT}/signs')
images = {os.path.basename(p)[:-4]: p for p in glob.glob(f'{APP}/Assets.xcassets/Questions/*/*.imageset/*.jpg')}
bank = json.load(open(f'{APP}/Resources/questions.json'))
strings = json.load(open(f'{APP}/Resources/Localizable.xcstrings'))['strings']
local = lambda key: {l: strings[key]['localizations'][l]['stringUnit']['value'] for l in L}

questions = {}
for q in bank['questions']:
    if q['group'] not in FREE_GROUPS:
        continue
    img = None
    if q.get('image'):
        img = os.path.basename(q['image']['file'])[:-4]
        if not os.path.exists(f'{OUT}/q/{img}.webp'):
            im = Image.open(images[img]).convert('RGB'); im.thumbnail((800, 800)); im.save(f'{OUT}/q/{img}.webp', 'WEBP', quality=74, method=6)
    tr = {'hy': {'t': q['text'], 'a': [a['text'] for a in q['answers']]}}
    for l in L[1:]:  # only official translations whose answers match the Armenian original
        t = q['translations'].get(l)
        if t and len(t['answers']) == len(q['answers']):
            tr[l] = {'t': t['text'], 'a': t['answers']}
    questions.setdefault(q['group'][:-3], []).append({'n': q['number'], 'img': img, 'c': q['correct'] - 1, 'tr': tr})

cats = json.load(open(f'{APP}/Data/signs.json'))['categories']
signs = []
for c in cats:
    shown = []
    for s in c['signs'][:FREE_SIGNS]:
        im = Image.open(f"{APP}/Assets.xcassets/Signs/Category {c['id']}/{s['image'][:-4]}.imageset/{s['image']}")
        im.thumbnail((200, 200)); im.save(f"{OUT}/signs/{s['number']}.webp", 'WEBP', quality=80, method=6)
        shown.append({'n': s['number'], 'name': {l: s['name'].get(l) for l in L}})
    signs.append({'title': {l: c['title'][l] for l in L}, 'count': len(c['signs']), 'signs': shown})

counts = {c: [sum(q['group'] == f'{c}-{i:02d}' for q in bank['questions']) for i in range(1, 11)] for c in ('ABC', 'DT')}
out = {'total': len(bank['questions']), 'withImage': sum(bool(q.get('image')) for q in bank['questions']),
       'signTotal': sum(len(c['signs']) for c in cats), 'counts': counts,
       'groups': [local(f'build.group.title.{i}') for i in range(1, 11)], 'questions': questions, 'signCategories': signs}
json.dump(out, open(f'{OUT}/free.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(out['total'], 'questions,', out['withImage'], 'with image,', out['signTotal'], 'signs:', counts)

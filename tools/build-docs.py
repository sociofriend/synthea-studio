#!/usr/bin/env python3
"""Builds the app document pages (support, privacy, terms) from tools/docs-src/*.md. Needs `pip install markdown`."""
import html, pathlib, re, markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = {  # source -> published path
    'sanivo-support.md': 'sanivo/index.html',
    'sanivo-privacy.md': 'sanivo/privacy.html',
    'sanivo-terms.md': 'sanivo/terms.html',
    'my-clean-mac-privacy.md': 'my-clean-mac/privacy.html',
    'kill-the-cockroach-privacy.md': 'kill-the-cockroach/privacy.html',
    'dasacucak-privacy.md': 'dasacucak/privacy/index.html',
    'dasacucak-terms.md': 'dasacucak/terms/index.html',
}
TEMPLATE = (ROOT / 'tools/doc-template.html').read_text()

for src, out in PAGES.items():
    text = (ROOT / 'tools/docs-src' / src).read_text()
    title = re.search(r'^# (.+)$', text, re.M).group(1)
    body = markdown.markdown(text, extensions=['sane_lists'])
    page = TEMPLATE.replace('{title}', html.escape(title)).replace('{url}', out.removesuffix('index.html')).replace('{body}', body)
    dest = ROOT / out
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(page)
    print('wrote', out)

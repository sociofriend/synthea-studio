#!/usr/bin/env python3
"""Reads Aethéa's courses and the app's own ru/hy translations from its Swift sources and string catalogs.

Usage: tools/aethea_learn.py <path to aethea repo> > aethea/assets/js/try/app-data.json
Writes {families, courses, drums, kits, i18n}: course families and courses (title, subtitle, page count) as Lesson.swift lists
them, drum and kit names (Beat.swift), and i18n.ru / i18n.hy for every name the web Try section shows (sounds, groups, moods, courses, playlists, melodies).
"""
import json, re, sys
from pathlib import Path

def switch(src, var):  # {case: "English"} for `var <var>: String { switch self { case .x: String(localized: "…") } }`
    body = src.split(f"var {var}: String {{", 1)[1].split("\n        }\n", 1)[0]
    out = {}
    for cases, text in re.findall(r"case ((?:\.\w+,?\s*)+): String\(localized: \"((?:[^\"\\]|\\.)*)\"", body):
        for c in re.findall(r"\.(\w+)", cases): out[c] = text
    return out

def pages(models, lesson):
    files = {p: p.read_text() for p in models.glob("*.swift")}
    def arr(owner, name):
        for s in files.values():
            if not re.search(r"(extension|enum|struct) %s\b" % owner, s): continue
            m = re.search(r"static let %s: \[LessonPage\] = (\[.*?\]|[^\n]+)" % name, s, re.S)
            if not m: continue
            v = m.group(1)
            return re.findall(r"\.(\w+)", v) if v.startswith("[") else sum((arr(owner, x.strip()) for x in v.split("+")), [])
        raise SystemExit(f"missing {owner}.{name}")
    body = lesson.split("var pages: [LessonPage] {")[1].split("\n    }\n")[0]
    out = {}
    for chunk in re.split(r"case \.", body)[1:]:
        name, expr = chunk.split(":", 1)
        out[name] = sum(len(re.findall(r"\.(\w+)", p)) if p.strip().startswith("[") else len(arr(*p.strip().split(".")))
                        for p in re.split(r"\+(?![^\[]*\])", expr.strip().rstrip(";").strip()))
    return out

# Names the web shows that live outside Lesson.swift (SoundKind titles, shelf groups, moods: as in the app).
EXTRA = ["White Noise", "Pink Noise", "Brown Noise", "Ocean Waves", "Wind", "Rain", "Stream", "Fireplace", "Birds", "Crickets",
         "Distant Thunder", "Warm Pad", "Deep Hum", "Shimmer", "Wind Chimes", "Singing Bowl", "Kalimba", "Music Box", "Soft Piano",
         "Aria", "Piano", "Guitar", "Violin", "Cello", "Saxophone", "Beats", "My Voice", "Pulse",
         "Nature & Noise", "Calm Tones", "Notes", "Instruments", "Bright", "Calm", "Dreamy", "Mellow", "Wistful", "Dark"]
# The app's locked-item sheets (FreeTier.swift LockedFeature), with the free tier's numbers filled in.
LOCKED = {"%@ Is in Aethéa Pearl": None, "Stack More Sounds": None, "The Rest of %@ Is in Aethéa Pearl": None, "Get Aethéa Pearl": None,
          "The first pages of every course are free. Aethéa Pearl opens the rest, so you can keep learning.": None,
          "Every sound, every course, and as many melodies as you like.": None,
          "The free app has %lld sounds to play with. Aethéa Pearl opens every sound and instrument.": 11,
          "In the free app, a melody can play %lld sounds at the same time. With Aethéa Pearl you can stack as many as you like.": 3}

def plural(lang, n):
    if lang == "ru": return "one" if n % 10 == 1 and n % 100 != 11 else "few" if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14 else "many"
    return "one" if n in (0, 1) else "other"

def text(entry, lang, n):
    loc = (entry or {}).get("localizations", {}).get(lang, {})
    if "stringUnit" in loc: v = loc["stringUnit"]["value"]
    else:
        var = loc.get("variations", {}).get("plural", {})
        v = (var.get(plural(lang, n)) or var.get("other") or {}).get("stringUnit", {}).get("value") if var else None
    return v.replace("%lld", str(n)) if v and n is not None else v

MOOD_KEYS = {"mood.bright": "Bright", "mood.calm": "Calm", "mood.dreamy": "Dreamy", "mood.mellow": "Mellow", "mood.wistful": "Wistful", "mood.dark": "Dark"}

def main(repo, melodies):
    app = Path(repo) / "Aethea"
    lesson = (app / "Models/Lesson.swift").read_text()
    fam_src = lesson.split("enum Family", 1)[1].split("\n    }\n", 1)[0]
    ftitle, ftag = switch(fam_src, "title"), switch(fam_src, "tagline")
    fcourses = {f: re.findall(r"\.(\w+)", v) for f, v in re.findall(r"case \.(\w+): (\[[^\]]*\])", fam_src.split("var courses", 1)[1])}
    course_src = lesson.split("enum Family", 1)[0] + lesson.split("enum Family", 1)[1].split("\n    }\n", 1)[1]
    ctitle, csub, count = switch(course_src, "title"), switch(course_src, "subtitle"), pages(app / "Models", lesson)
    families = [{"id": f, "title": ftitle[f], "tagline": ftag[f], "courses": fcourses[f]} for f in ftitle]
    courses = {c: {"title": ctitle[c], "subtitle": csub[c], "pages": count[c]} for c in count}

    beat = (app / "Models/Beat.swift").read_text()
    drum_src, kit_src = beat.split("enum DrumKit", 1)
    drums, kits = switch(drum_src, "title"), switch(kit_src, "title")

    cat = {}
    for name in ("Localizable.xcstrings", "BuiltInNames.xcstrings"):
        cat.update(json.loads((app / name).read_text())["strings"])
    lists = json.loads(Path(melodies).read_text())
    want = set(EXTRA) | set(ftitle.values()) | set(ftag.values()) | set(ctitle.values()) | set(csub.values())
    want |= set(drums.values()) | set(kits.values())
    want |= {p["name"] for p in lists} | {m["name"] for p in lists for m in p["melodies"]}
    i18n = {"ru": {}, "hy": {}}
    for en in sorted(want):
        key = next((k for k, v in MOOD_KEYS.items() if v == en), en)
        for lang in i18n:
            v = ((cat.get(key) or cat.get(en) or {}).get("localizations", {}).get(lang, {}).get("stringUnit", {}).get("value"))
            if v and v != en: i18n[lang][en] = v
    for key, n in LOCKED.items():
        en = key.replace("%lld", str(n)) if n is not None else key
        for lang in i18n:
            v = text(cat.get(key), lang, n)
            if v: i18n[lang][en] = v
    json.dump({"families": families, "courses": courses, "drums": drums, "kits": kits, "i18n": i18n}, sys.stdout, ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else Path(__file__).parent.parent / "aethea/assets/js/try/melodies.json")

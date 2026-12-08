#!/usr/bin/env python3
"""Reads Aethéa's built-in melodies straight from the app's Swift sources and writes them as JSON for the web player.

Usage: tools/aethea_melodies.py <path to aethea repo> > aethea/assets/js/try/melodies.json
       tools/aethea_melodies.py <repo> --defaults > aethea/assets/js/try/layers.json  (a new layer of each kind)
It evaluates the small builder language the app uses (Composition, Layer, .tune, .beat, .with, .timed, .at, ...),
so the web plays exactly the notes, sounds and settings the app ships. Run it again whenever the app's melodies change.
"""
import json, math, re, sys
from pathlib import Path

DEFAULTS = {  # SoundKind.defaults: volume, width, depth, density, tone
    "whiteNoise": (.35, 1, .1, .3, .4), "pinkNoise": (.45, 1, .1, .3, .5), "brownNoise": (.5, .8, .1, .3, .5),
    "ocean": (.7, .9, .25, .4, .5), "wind": (.55, 1, .3, .5, .3), "rain": (.55, 1, .15, .5, .5), "stream": (.55, .9, .2, .5, .5),
    "fireplace": (.6, .7, .15, .4, .5), "birds": (.45, 1, .45, .35, .3), "crickets": (.35, 1, .35, .5, .3), "thunder": (.7, .9, .5, .3, .4),
    "warmPad": (.55, .8, .5, .5, .4), "deepDrone": (.6, .4, .3, .4, .3), "shimmer": (.35, 1, .7, .5, .5),
    "windChimes": (.5, .9, .55, .35, .6), "singingBowl": (.6, .6, .6, .3, .5), "kalimba": (.55, .7, .4, .4, .5),
    "musicBox": (.45, .6, .45, .5, .6), "softPiano": (.55, .7, .5, .35, .4), "notes": (.55, .6, .45, 1, .5),
    "piano": (.55, .7, .4, 1, .5), "guitar": (.55, .6, .35, 1, .5), "violin": (.5, .6, .5, 1, .5), "cello": (.55, .5, .45, 1, .4),
    "saxophone": (.5, .5, .45, 1, .5), "beats": (.6, .6, .12, 1, .5), "voice": (.8, .3, .25, 1, .5),
}
INSTRUMENT_KINDS = {"piano", "guitar", "violin", "cello", "saxophone"}
DRUMS = ["kick", "lowTom", "snare", "clap", "highTom", "shaker", "hiHat", "openHat", "rim", "cowbell", "crash"]
FREE_VOICE = {"bell": "windChimes", "chime": "windChimes", "violin": "windChimes", "kalimba": "kalimba", "guitar": "kalimba",
              "softKey": "softPiano", "piano": "softPiano", "saxophone": "softPiano", "bowl": "singingBowl", "cello": "singingBowl", "musicBox": "musicBox"}
STARTER = [(0, 0), (2, 2), (4, 4), (6, 3), (8, 5), (10, 4), (12, 2), (14, 1)]
STARTER_FOR = {"guitar": [(0, 0), (2, 4), (3, 2), (4, 7), (6, 4), (8, 1), (10, 4), (11, 2), (12, 6), (14, 4)], "violin": [(0, 4), (4, 5), (8, 7), (12, 6)],
               "cello": [(0, 0), (8, 3)], "saxophone": [(0, 4), (3, 5), (4, 4), (6, 2), (8, 3), (12, 1)], "piano": [(0, 0), (2, 2), (4, 4), (6, 7), (8, 4), (10, 2), (12, 0), (14, 4)]}
BEAT_STARTER = {"kick": [0, 4, 8, 12], "clap": [4, 12], "hiHat": [2, 6, 10, 14]}
cells = lambda notes: sorted({r * 16 + s for s, r in notes})

def layer(kind, name=None):
    v, w, d, den, t = DEFAULTS[kind]
    L = {"kind": kind, "name": name, "volume": v, "pan": 0, "width": w, "pitch": 0, "depth": d, "density": den, "tone": t, "character": .5,
         "instrument": "bell", "kit": "classic", "cells": [], "clips": None, "realNotes": False}
    if kind in INSTRUMENT_KINDS: L["instrument"] = kind; L["cells"] = cells(STARTER_FOR[kind])
    elif kind == "notes": L["cells"] = cells(STARTER)
    elif kind == "beats": L["cells"] = cells([(s, DRUMS.index(k)) for k, ss in BEAT_STARTER.items() for s in ss]); L["character"] = 0
    return L

TOKEN = re.compile(r'\s*(?:(//[^\n]*)|("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?)|(\$0)|(\.\.<)|([A-Za-z_][A-Za-z_0-9]*)|(.))', re.S)
def tokenize(src):
    out = []
    for m in TOKEN.finditer(src):
        com, s, num, d0, rng, ident, ch = m.groups()
        if com: continue
        if s: out.append(("str", json.loads(s)))
        elif num: out.append(("num", float(num)))
        elif d0: out.append(("id", "$0"))
        elif rng: out.append(("op", "..<"))
        elif ident: out.append(("id", ident))
        elif ch and not ch.isspace(): out.append(("op", ch))
    return out

class P:
    def __init__(self, toks, env): self.t, self.i, self.env = toks, 0, env
    def peek(self, k=0): return self.t[self.i + k] if self.i + k < len(self.t) else ("eof", None)
    def eat(self, v=None):
        tok = self.t[self.i]; self.i += 1
        if v is not None and tok[1] != v: raise SyntaxError(f"want {v} got {tok} near {self.t[self.i-5:self.i+5]}")
        return tok
    def at(self, v): return self.peek()[1] == v
    def args(self):  # ( label: expr, expr, ... ) -> (positional, named)
        self.eat("("); pos, named = [], {}
        while not self.at(")"):
            if self.peek()[0] == "id" and self.peek(1)[1] == ":" and self.peek(2)[1] != ":": lab = self.eat()[1]; self.eat(":"); named[lab] = self.expr()
            else: pos.append(self.expr())
            if self.at(","): self.eat(",")
        self.eat(")"); return pos, named
    def closure(self, target):
        self.eat("{")
        while not self.at("}"):
            if self.at(";"): self.eat(";"); continue
            self.eat("$0"); self.eat("."); prop = self.eat()[1]; self.eat("="); val = self.expr()
            if prop == "pattern": target["cells"] = val
            elif prop == "kit" or prop == "instrument": target[prop] = val
            else: target[prop] = val
        self.eat("}")
    def expr(self):
        v = self.primary()
        while True:
            if self.at("."):
                self.eat("."); m = self.eat()[1]
                if m == "with":
                    v = dict(v); v["clips"] = v["clips"]; self.closure(v)
                elif m == "timed":
                    _, n = self.args(); v = dict(v, clips=[[n["start"], n["length"], n.get("every", 0)]])
                elif m == "at":
                    p, _ = self.args(); v = dict(v, clips=[[s, l, 0] for s, l in p[0]])
                elif m == "named": p, _ = self.args(); v = dict(v, name=p[0])
                elif m == "backing": p, _ = self.args(); v = dict(v, volume=p[0], tone=min(v["tone"], .35))
                elif m == "theme": p, _ = self.args(); v = dict(v, volume=p[0], tone=min(1, v["tone"] + .15), depth=max(v["depth"], .6))
                elif m == "varied": self.args(); v = varied_collection(v)
                else: raise SyntaxError("method " + m)
            elif self.at("..<"): self.eat(); hi = self.primary(); v = list(range(int(v), int(hi)))
            else: return v
    def primary(self):
        kind, val = self.peek()
        if kind == "num": self.eat(); return val
        if kind == "str": self.eat(); return val
        if val == "-": self.eat(); return -self.primary()
        if val == "(":
            self.eat("("); items = [self.expr()]
            while self.at(","): self.eat(","); items.append(self.expr())
            self.eat(")"); return tuple(items) if len(items) > 1 else items[0]
        if val == "[":
            self.eat("[")
            if self.at("]"): self.eat("]"); return []
            if self.at(".") and self.peek(2)[1] == ":":  # dictionary [.kick: [..], ...]
                d = {}
                while not self.at("]"):
                    self.eat("."); k = self.eat()[1]; self.eat(":"); d[k] = self.expr()
                    if self.at(","): self.eat(",")
                self.eat("]"); return d
            items = []
            while not self.at("]"):
                items.append(self.expr())
                if self.at(","): self.eat(",")
            self.eat("]"); return items
        if val == ".":
            self.eat("."); name = self.eat()[1]
            if name == "tune":
                p, _ = self.args(); inst, notes = p
                kind = inst if inst in INSTRUMENT_KINDS else "notes"
                L = layer(kind, inst); L.update(instrument=inst, cells=cells(notes)); return L
            if name == "beat":
                p, n = self.args(); kit, hits = p[0], p[-1]; sw = n.get("swing", 0)
                L = layer("beats"); L.update(kit=kit, cells=cells([(s, DRUMS.index(k)) for k, ss in hits.items() for s in ss]), character=sw, volume=.5); return L
            return name  # enum case
        if kind == "id":
            self.eat()
            if val == "Composition":
                _, n = self.args(); return {"mood": n.get("mood", "bright"), "root": int(n.get("root", 0)), "tempo": n.get("tempo", 72.0), "blocks": int(n.get("blocks", 16)), "masterVolume": .8, "layers": n.get("layers", [])}
            if val == "Layer":
                _, n = self.args(); return layer(n["kind"], n.get("name"))
            if val == "layer":  # Preset's helper
                p, _ = self.args(); L = layer(p[0]); self.closure(L); return L
            if val == "NotePattern":
                _, n = self.args(); return cells(n["notes"])
            if val == "Preset":
                _, n = self.args(); return {"name": n["name"], "composition": n["composition"]}
            if val == "StarterCollection":
                _, n = self.args(); return {"id": n["id"], "playlist": n["playlist"], "melodies": [{"name": a, **b} if False else (a, b) for a, b in n["melodies"]]}
            if val == "Array": p, _ = self.args(); return list(p[0])
            if val == "Kindred" or val == "Preset": pass
            if self.at(".") and val in ("Kindred",): self.eat("."); val = self.eat()[1]
            return self.env.lookup(val)
        raise SyntaxError(f"unexpected {self.peek()}")

def varied_collection(c):
    out = []
    for name, comp in c["melodies"]:
        comp = dict(comp); kinds, layers = set(), []
        for L in comp["layers"]:
            has_tune = L["kind"] == "notes" or L["kind"] in INSTRUMENT_KINDS
            kind = FREE_VOICE[L["instrument"]] if has_tune else L["kind"]
            if kind in kinds: continue
            kinds.add(kind)
            if not has_tune: layers.append(L); continue
            N = layer(kind); N.update(volume=L["volume"], clips=L["clips"]); layers.append(N)
        if not kinds & {"warmPad", "deepDrone", "shimmer"}: N = layer("warmPad"); N["volume"] = .3; layers.append(N)
        comp["layers"] = layers; out.append((name, comp))
    return dict(c, melodies=out)

class Env:
    def __init__(self, files):
        self.src, self.cache = {}, {"all16": list(range(16)), "eighths": [0, 2, 4, 6, 8, 10, 12, 14], "offbeats": [2, 6, 10, 14]}
        for f in files:
            toks = tokenize(Path(f).read_text())
            for i, t in enumerate(toks):
                if t == ("id", "let") and toks[i - 1] == ("id", "static"):
                    name = toks[i + 1][1]; j = i + 2
                    if toks[j][1] == ":":  # skip a type annotation up to "="
                        while toks[j][1] != "=": j += 1
                    if toks[j][1] == "=" and name not in self.src: self.src[name] = (toks, j + 1)
    def lookup(self, name):
        if name not in self.cache:
            toks, start = self.src[name]; self.cache[name] = P(toks[start:], self).expr()
        return self.cache[name]

def clean(L):
    out = {k: L[k] for k in ("kind", "volume", "pan", "width", "pitch", "depth", "density", "tone", "character", "cells")}
    if L["kind"] == "notes": out["instrument"] = L["instrument"]
    if L["kind"] == "beats": out["kit"] = L["kit"]
    if L["clips"]: out["clips"] = L["clips"]
    return out

def main(repo):
    models = Path(repo) / "Aethea/Models"
    files = sorted(models.glob("StarterMelodies*.swift")) + sorted(models.glob("KindredCollection*.swift")) + [models / "StarterCollections.swift"]
    env = Env(files)
    presets = [P(tokenize(x), env).expr() for x in re.findall(r'Preset\(name: "[^"]+".*?\]\)\)', (models / "Composition.swift").read_text().split("static let atmospheres")[0], re.S)]
    lists = [{"id": "presets-relax", "playlist": "Relax", "melodies": [(p["name"], p["composition"]) for p in presets[:2]]},
             {"id": "presets-focus", "playlist": "Focus", "melodies": [(p["name"], p["composition"]) for p in presets[2:]]}]
    for name in ["sleep", "focus", "natureWalk", "rainyDay", "meditation", "littleTunes", "storyTunes", "cozyEvenings", "yoga", "pets", "littleOnes", "livingBeats", "kindred"]:
        lists.append(env.lookup(name))
    out = [{"id": c["id"], "name": c["playlist"], "melodies": [dict(name=n, **{k: v for k, v in comp.items() if k != "layers"}, layers=[clean(L) for L in comp["layers"]]) for n, comp in c["melodies"]]} for c in lists]
    json.dump(out, sys.stdout, separators=(",", ":"))

if __name__ == "__main__":
    if "--defaults" in sys.argv:  # a new layer of each kind, as Layer(kind:) makes it (for the web Create board)
        json.dump({k: clean(layer(k)) for k in DEFAULTS if k != "voice"}, sys.stdout, separators=(",", ":"))
    else:
        main(sys.argv[1])

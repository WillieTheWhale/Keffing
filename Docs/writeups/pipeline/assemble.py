"""Builds keffer-portfolio/content/writeups/<id>.md from a template and the Cadence text picked for it.

    python3 assemble.py ID

templates/<id>.md holds only the fixed parts, written by Claude: the headings, image lines and links.
Each {{key}} in it is replaced by the Cadence candidate picked for that section in picks/<id>.json:

    {"hook": {"from": "fortnite-ai.hook", "k": 2},
     "seeing": {"from": "fortnite-ai.seeing.r2", "k": 0,
                "edits": [["old words", "new words", "why"]]}}

"edits" are the only hand changes allowed: small factual corrections, each with a reason. They are
applied in order and must each match exactly once. "first_paragraph": true keeps only the
candidate's first paragraph, "paragraph": N only paragraph N (from 0); both are for captions, where
Cadence tends to add a paragraph re-introducing the project. Captions ({{cap-*}}) go into image titles.
The card summary ({{summary}}) is not in the page; it's printed for content/projects.ts.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
SITE = os.path.abspath(os.path.join(ROOT, "..", "..", "keffer-portfolio", "content", "writeups"))


def load_out(pid):
    texts = {}
    for name in os.listdir(os.path.join(ROOT, "out")):
        if name.startswith(pid) and name.endswith(".jsonl"):
            for r in map(json.loads, open(os.path.join(ROOT, "out", name))):
                texts[(r["id"], r["k"])] = r["text"]
    return texts


def clean(text, inline=False):
    text = text.strip().strip('"').strip()
    text = text.replace("--", "—").replace(" — ", " — ")
    text = re.sub(r"[ \t]+", " ", text)
    if inline:
        text = re.sub(r"\s*\n\s*", " ", text)
    else:
        text = re.sub(r"\n\s*\n+", "\n\n", text)
        text = re.sub(r"(?<!\n)\n(?!\n)", " ", text)
    return text


def main(pid):
    texts = load_out(pid)
    picks = json.load(open(os.path.join(ROOT, "picks", f"{pid}.json")))
    tpl = open(os.path.join(ROOT, "templates", f"{pid}.md")).read()
    filled = {}
    for key, p in picks.items():
        if key.startswith("_"):  # notes such as "_rejects", not a section
            continue
        text = texts[(p["from"], p["k"])]
        if p.get("first_paragraph") or "paragraph" in p:
            # Captions: Cadence often adds a paragraph re-introducing the project. Keep only one.
            text = re.split(r"\n\s*\n", text.strip())[p.get("paragraph", 0)]
        for old, new, _why in p.get("edits", []):
            n = text.count(old)
            if n != 1:
                sys.exit(f"{key}: edit {old!r} matches {n} times")
            text = text.replace(old, new)
        filled[key] = clean(text, inline=key.startswith("cap-") or key == "summary")
    missing = sorted(set(re.findall(r"\{\{([\w-]+)\}\}", tpl)) - set(filled))
    if missing:
        sys.exit("no pick for: " + ", ".join(missing))
    out = re.sub(r"\{\{([\w-]+)\}\}", lambda m: filled[m.group(1)].replace('"', "'") if m.group(1).startswith("cap-") else filled[m.group(1)], tpl)
    os.makedirs(SITE, exist_ok=True)
    open(os.path.join(SITE, f"{pid}.md"), "w").write(out)
    words = len(re.sub(r"<!--[\s\S]*?-->|!\[[^\]]*\]\([^)]*\)|^#+ .*$", "", out, flags=re.M).split())
    print(f"wrote content/writeups/{pid}.md ({words} words)")
    if "summary" in filled:
        print("card summary:", filled["summary"])
        path = os.path.join(ROOT, "summaries.json")
        sums = json.load(open(path)) if os.path.exists(path) else {}
        sums[pid] = filled["summary"]
        json.dump(sums, open(path, "w"), indent=2, ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[1])

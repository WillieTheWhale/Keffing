"""Copies the card summaries Cadence wrote (summaries.json, filled by assemble.py) into
keffer-portfolio/content/projects.ts, replacing each picked project's description.

    python3 apply_summaries.py [ID ...]     (no IDs = every project in summaries.json)
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
TS = os.path.abspath(os.path.join(ROOT, "..", "..", "keffer-portfolio", "content", "projects.ts"))

sums = json.load(open(os.path.join(ROOT, "summaries.json")))
ids = sys.argv[1:] or list(sums)
src = open(TS).read()
start = src.index("const projectCatalog")  # only touch the projects reel, not the experience list
head, body = src[:start], src[start:]
for pid in ids:
    pat = re.compile(r'(id: "' + re.escape(pid) + r'",\n(?:.*\n)*?\s*description:\s*\n?\s*)"((?:[^"\\]|\\.)*)"')
    m = pat.search(body)
    if not m:
        sys.exit(f"no description found for {pid}")
    body = body[: m.start(2) - 1] + json.dumps(sums[pid], ensure_ascii=False) + body[m.end(2) + 1 :]
    print("updated", pid)
open(TS, "w").write(head + body)

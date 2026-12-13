# Causal Context Capsules (CCC) — fact sheet (id: ny-intern-hacks)

Checked 2026-12-12. Read-only.

Sources:
- [README] `README.md` in /Users/williamkeffer/NerdsInc/Personal_Projects/NYC_interns (same as github.com/WillieTheWhale/NYInternHacks at 83b8ce3).
- [BENCH] `benchmarks/*/benchmark_report.md` in that repo (on GitHub).
- [SCRIPT] `presentation/ccc_project_script.pdf` (speaker script, "June 2026"), local only: the `presentation/` folder is untracked and not on GitHub. [SLIDES] `presentation/slide_screenshots/`.
- [GIT] local git log and git status. [GH-API] GitHub metadata.

## What and why
- "A small Python prototype for exporting, validating, merging, invalidating, and injecting Causal Context Capsules for agent handoffs", with a command-line tool and an MCP server for clients such as opencode and Claude Desktop. [README:3]
- The problem: when a coding agent's context fills up or a new agent starts, the facts it found "often disappear or get copied into an unverified summary", so the next agent redoes the search or relies on facts that may be stale. [SCRIPT Slide 5]
- A capsule holds beliefs (plain-language claims), anchors (file paths, line ranges, chunk ids, hashes), provenance and validation metadata. [SCRIPT Slide 9]
- Before reuse, each belief is checked against the current code and marked valid, stale, broken or unverifiable. Only valid beliefs are injected by default. [SCRIPT Slides 8, 10]
- Six roles: export, validate, merge, invalidate, inject, and an MCP server; commands `ccc export | validate | merge | register | invalidate | inject` and `ccc-mcp`. [SCRIPT Slide 6; README "CLI Usage"]
- It builds on Perseus, which the script describes as "a search engine plus map for code" that indexes repository files and answers with citations. CCC uses "Perseus-shaped JSON fixtures"; the live Perseus trace, chunk-manifest, reindex-delta and capsule-signing APIs are modeled locally "until those APIs are available". [SCRIPT Slides 3–4; README:5] Who makes Perseus: unknown.

## Numbers (three tasks, one run each)
- Benchmarks: three real open-source codebases, HTTPX, Commander and fd, with one run per condition (baseline opencode vs CCC-assisted). [BENCH; SCRIPT Slide 23]
- Wall time: HTTPX 153.87 s → 83.34 s (45.8% faster); Commander 137.78 s → 62.74 s (54.5%); fd 199.54 s → 111.59 s (44.1%). [BENCH httpx…:66, commander…:64, fd…:74]
- Total: 491.19 s → 257.67 s, "about 47.5% lower". [SCRIPT Slide 19; SLIDES slide-19.png]
- Tokens (counting the baseline's separate research-subagent sessions, read from opencode's local history): non-cached tokens 372.7 thousand → 117.7 thousand, a 68.4% reduction; including cache reads, 1.50 million → 759.7 thousand (49.3%). Per task: HTTPX 116.1k → 26.8k, Commander 100.7k → 36.7k, fd 155.9k → 54.2k. These token figures are only in the local presentation, not on GitHub. [SCRIPT Slide 21]
- Stated limits: one run per condition, curated fixtures, token extraction not yet automated, unsigned capsules, MCP schema needs better guardrails: "a promising prototype, not yet a production system." [SCRIPT Slide 23]

## Dates, people, status
- All 9 commits on 2026-06-07, 14:57–16:06 EDT, one per phase (phase 0 export through phase 4 agent integration), then the MCP server and the benchmarks. [GIT]
- The local copy has uncommitted edits to 7 files plus an untracked `src/ccc/perseus_cli.py` and the `presentation/` folder. [GIT status]
- Author on the slides: "William Keffer / WillieTheWhale". [SCRIPT title page]
- Install: `pip install git+https://github.com/WillieTheWhale/NYInternHacks.git`; Python 3.11+. No releases; not hosted. [README "Install"; GH-API]
- Event: the repo is named NYInternHacks and the folder NYC_interns, but no source names an event, team, judges or result. Unknown.

## Claims to reject
- Any hackathon win, placement or team.
- "Cuts agent time by ~50% / tokens by 68%" as a general result (three tasks, one run each).
- "Works with live Perseus" (fixtures only).
- "Signed / tamper-proof capsules" (they are unsigned).

## Candidate images
| Image (in /Users/williamkeffer/NerdsInc/Personal_Projects/NYC_interns/presentation/slide_screenshots/) | Size (px) | What it is |
|---|---|---|
| slide-19.png | 1260×709 | Bar chart of baseline vs CCC wall time for the three tasks, total 47.5% lower |
| slide-08.png | 1260×709 | Architecture flow (Perseus answer → capsule → validate → safe injection → coding agent); a couple of labels overlap boxes |
| slide-01.png … slide-25.png | 1260×709 each | All 25 slides |
| contact_sheet.png | 3024×2982 | Grid of all slides |
| row1.png … row7.png | 3024×426 (row1 measured) | Strips of slides |

Best header: `slide-19.png`. It shows the result rather than the architecture, though it is a slide (blue title bar and footer), not a product screenshot.

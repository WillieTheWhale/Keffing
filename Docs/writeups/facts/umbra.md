# Umbra — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [GH-API] github.com/WillieTheWhale/Umbra metadata, via `gh api`.
- [SITE] /Users/williamkeffer/NerdsInc/Personal_Projects/nerdsinconline/umbra-site/ (Astro landing page, local only): `src/components/*.astro`, `astro.config.mjs`, `public/CNAME`.
- [BRIEF] /Users/williamkeffer/NerdsInc/Personal_Projects/nerdsinconline/web_design.md (design brief for that page).
- [CURL] live checks on 2026-12-12 (curl and dig).

**Thin evidence: Umbra is an idea and a landing page, not software.** The GitHub repo is empty, and no protocol, prototype or benchmark exists anywhere.

## Facts
- The GitHub repo is empty: created 2026-07-01, no commits. [GH-API]
- Its only content is the description: "Umbra is rebuilding the interface layer beneath LLM agents. Where today's tool-calling standards force models to reload context and re-parse schemas each step, Umbra keeps a persistent, addressable memory of tools and data, exposing only high-signal slices to the model." [GH-API]
- The other artifact is a one-page Astro site for "Umbra Systems · Infrastructure for LLM agents", headline "Everything the model needs. Nothing it doesn't.", with a "Request access" button. [SITE Hero.astro]
- The problem it states: today's agents re-load tool schemas, documents and prior state into the prompt on every step, and MCP "moved the plumbing into the prompt". [SITE Thesis.astro]
- The promised fix: tools and data stay addressable in a persistent layer and the model receives only the slices it needs. Three capabilities are named: addressable memory, high-signal selection, token efficiency. [SITE Thesis.astro, Protocol.astro]
- The page's numbers are placeholders. The metrics line literally reads "[XX]% fewer tokens per step · [X.X]× effective context…" with the note "provisional; replace with measured benchmarks". The diagram readouts "Δ TOKENS 42,918" vs "Δ TOKENS 1,204" are illustrations, not measurements. [SITE Signals.astro, Protocol.astro]
- The page's "Transmissions" section says "No transmissions yet." [SITE Writing.astro]
- The brief describes Umbra Systems as "a research lab building the infrastructure that replaces the role of the MCP server in LLM agents". The name comes from the umbra, the fully shadowed core of an eclipse: Umbra "decides what to occlude". [BRIEF:48–52]
- Intended host: nerdsinc.online via GitHub Pages. [SITE astro.config.mjs, public/CNAME; BRIEF:4] On 2026-12-12 nerdsinc.online had no DNS records, so the site is not live. [CURL] The site code is not on GitHub. [gh repo list]
- Dates: site files 2026-07-01 to 2026-07-02 (file timestamps); repo created 2026-07-01. [stat; GH-API]
- Team: the page says "we" but names no one. Unknown. [SITE]

## Claims to reject
- Anything that implies Umbra exists or runs: "built", "implemented", "benchmarked", "reduces tokens by X%", users, access requests served.
- The 42,918 → 1,204 token figures as results.
- "Live at nerdsinc.online".
- Note: projects.ts phrases it as if it works ("Umbra keeps a persistent, addressable memory…"); the sources only support "proposes" or "aims to".

## Candidate images
| Image (in umbra-site/) | Size (px) | What it is |
|---|---|---|
| public/og.png | 1200×630 | Social card: dithered eclipse with "UMBRA SYSTEMS / Everything the model needs. Nothing it doesn't." |
| public/dithered/thesis-wash.png | 760×429 | Dithered texture used beside the thesis |
| public/dithered/writing-accent.png | 380×262 | Small dithered accent |
| public/dithered/texture-tile.png | 240×240 | Tile texture |
| src/assets/source/eclipse-corona.jpg | 3685×2082 | Source image for the dither. The brief told the builder to generate source imagery with an image-generation tool, so it is probably AI-generated (inference). |
| src/assets/source/lunar-surface.jpg | 3072×2119 | Source image; same caveat |

Best header: `public/og.png` (1200×630), the project's own art at a header-friendly ratio.

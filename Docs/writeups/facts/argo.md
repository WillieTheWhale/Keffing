# Argo — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [GH] github.com/WillieTheWhale/Argo at HEAD (bcf6ceb), read with `gh api`. [GH-API] repo metadata, commits, Pages config.
- [IDX] `index.html` in that repo (208,515 bytes). [SRV] `server.js` in that repo.
- [RES-06] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume.pdf (June 2026, William's own resume).
- [RES-10] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume_2026.tex (October 2026).
- [VLM] /Users/williamkeffer/NerdsInc/Personal_Projects/LLM_Attack/vlm_projector_research/ (local only, not in any git repo of its own).
- [CURL] live HTTP check on 2026-12-12.

**Warning: the name "Argo" covers two different projects.** The GitHub repo is a landing page for an AI phone/voice assistant. The "adversarial robustness / projector layer" research that projects.ts describes is a separate local folder that never uses the name Argo. William's June 2026 resume lists them as two separate entries. Keep them apart in any writeup.

## Part 1: the Argo repo (AI voice assistant landing page)
- The repo is "a high-performance landing page for Argo, an AI voice assistant that handles phone calls and bill negotiations." [GH README.md:3] Repo description: "Argo - Your personal voice AI". [GH-API]
- The page's pitch is "Your AI Voice Clone That Negotiates For You"; its meta description says Argo "negotiates bills, schedules meetings, and handles calls with your voice." [IDX:1751, IDX:7]
- The repo contains no voice-assistant code. Its files are index.html, server.js, Dockerfile, docker-compose.yml, nginx.conf, package.json, 001_initial_schema.sql, .env.example and README.md. Neither index.html nor server.js mentions Twilio. [GH tree; grep]
- The front end is vanilla JavaScript with a WebGL "CRT" shader, a drawing canvas styled after Nintendo DS Pictochat, procedurally generated doodles and a localStorage gallery. [GH README.md "Core Technologies", "Key Features"]
- An optional Node/Express backend serves doodle endpoints (/api/doodles, reactions, featured, /api/stats) with PostgreSQL, Redis, WebSockets and NSFW image moderation. [SRV:157–427; GH package.json]
- The waitlist button links to a Google Form. [IDX:1923]
- Marketing numbers on the page are not measurements: "Join 25,000+ early adopters" [IDX:7]; "43 HOURS/YEAR", "$2,400 LOST", "87% STRESS" [IDX:1768–1776]. The "waitlist position" shown to a visitor is a random number up to 25,000. [IDX:3314]
- The README says the page achieves "95+ Lighthouse scores" [GH README.md:3], but the same README lists 95+ only under "Target Benchmarks" [README.md:153]. No measurement is in the repo.
- Made: repo created 2025-11-11 (first commit d9b9865, "Create README"); last commit 2025-11-15 (bcf6ceb). 17 commits, mostly "Add files via upload". [GH-API]
- Live at https://williethewhale.github.io/Argo/ (GitHub Pages, HTTP 200). [GH-API pages; CURL]
- Team: William's June 2026 resume lists "Argo – AI Phone Assistant" with a team size that the PDF text extracts as "Team of 34", most likely "Team of 3–4" with the dash lost (inference) and says he "Developed an automated AI-powered phone call assistant using Twilio for real-time voice interaction and call management." [RES-06] Teammates' names: unknown. The Twilio assistant's code was not found anywhere. [search]

## Part 2: the VLM projector research (what projects.ts calls Argo)
- A local Python "VLM Projector Attack Research Framework" for testing how the projector layer that connects a vision encoder to a language model reacts to small adversarial image perturbations. [VLM README.md:1–5]
- It implements three attacks: Feature Divergence (FDA), Cross-Modal Misalignment (CMA) and Visual Token Attack (VT-Attack), plus analyzers for linear, MLP, Q-Former and Perceiver projectors and the metrics POD, ADI, TCR, PSNR and SSIM. Default budget is epsilon 8/255 with 100 PGD iterations; FDA estimates gradients with SPSA. [VLM README.md "Overview", "Attack Methods"; core/attacks/fda.py:223]
- It has only been run on a mock model with NumPy/SciPy: "real model integration (PyTorch/transformers) is planned but not yet implemented." Phase 2 (LLaVA, BLIP-2 integration, GPU, transfer attacks) is unchecked. [VLM CLAUDE.md:7; README.md "Research Progression"]
- The idea that projectors are more sensitive than vision encoders ("L_P often exceeds L_V") is listed under "Key Findings from Literature", not as a result of this code. [VLM README.md "Research Background"]
- About 6,700 lines in all: attack modules, a Flask API server, a small web frontend and about 850 lines of tests. File dates run 2025-11-28 to 2026-02-19 (file timestamps; there is no git history). [wc; stat]
- Resume framing: June 2026 lists "Adversarial VLM Projector Layer Research — Solo Project" separately from Argo [RES-06]; October 2026 merges it as "Argo -- Vision-Language Model Security" [RES-10]. The word "Argo" does not appear in the research folder. [grep]
- Live or published: no. The folder is not pushed to GitHub. [git ls-files; gh repo list]

## Unknown
- Who the Argo teammates were; whether the phone assistant ever worked or ran; any real Argo users.
- Any experimental result of the VLM framework on a real model (none exists).

## Claims to reject
- "Argo's public repo contains an adversarial ML tool" or "also contains a WebGL voice-assistant concept": the public repo contains only the voice-assistant landing page.
- "Attacked / tested GPT-4V, LLaVA or BLIP-2", or "demonstrated higher Lipschitz constants" (the June 2026 resume says "Demonstrated"; the code only ran on a mock model and the README calls it a literature finding).
- "25,000+ early adopters" or "95+ Lighthouse" as achieved facts.

## Candidate images
- None exist in the Argo repo (no image files in its tree) or in the VLM research folder. No Argo image in the portfolio assets.
- Best header: none available. The live landing page at https://williethewhale.github.io/Argo/ could be screenshotted later (not done here).

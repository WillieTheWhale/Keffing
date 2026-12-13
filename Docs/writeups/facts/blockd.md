# Blockd — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [README] `README.md` in github.com/WillieTheWhale/Blockd at HEAD (ca4b51f), via `gh api`. [CHANGE] `CHANGELOG.md` in that repo.
- [GH-API] repo metadata, 95 commits, contributors, releases. [LAND] github.com/WillieTheWhale/Blockd_Landing.
- [RES-10] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume_2026.tex.
- [CURL] live HTTP checks on 2026-12-12.
- Local /Users/williamkeffer/NerdsInc/Claude_Direct/Blockd-main holds only an old copy of `backend/` and `database/` (no git); not used for facts.

## What and why
- "A comprehensive interview integrity platform that combines a custom Chromium browser with AI-powered detection, eye tracking, and real-time security monitoring to ensure authentic interview experiences." Tagline: "Enterprise Interview Security Platform". [README:3–5]
- Problem it targets: candidates getting outside help during interviews; the resume says it detects "unauthorized assistance". [RES-10 "Selected Projects"]

## How it works
- The candidate uses the Blockd Browser, a Chromium 142 fork that blocks DevTools and the clipboard and watches for other processes, virtual machines and screen recording. [README:9–12, :105; commit 895a6b5]
- The interviewer gets a React 19 dashboard with live video, security events and AI-answer analysis. [README:22, :123; RES-10 "Selected Projects"]
- AI-answer detection: "Multi-LLM analysis (GPT-4, Claude, Gemini) to detect AI-generated answers", in a Python FastAPI service with PyTorch 2.5 and sentence-transformers. [README:10, :100]
- Eye tracking: MediaPipe-based gaze analysis. Video: WebRTC through mediasoup, FFmpeg 7. Signals combine into a multi-factor risk score. [README:11–14, :104]
- Backend: eight services listed: API gateway, auth, session, websocket (Node/Fastify) and AI detection, eye tracking, response timing, video (Python). [README:158–168] The 1.1.0 changelog instead refers to "all 13 microservices" and "376 fixes" (2026-02-05). [CHANGE]
- Data and infrastructure: PostgreSQL 18.1 with TimescaleDB and pgvector, Redis 8.4, RabbitMQ 4.x with Celery; AWS EKS, Terraform, Helm and Kubernetes manifests in the repo. [README:28–30, :101–106]
- Building the browser needs 100+ GB of disk and 16+ GB of RAM, and the first build takes 4–8 hours. [README:194–202]

## People and dates
- Repo created 2025-11-19; 95 commits from 2026-01-02 (d3d7746) to 2026-06-02 (ca4b51f, "chore: add MIT license"). [GH-API]
- GitHub lists one contributor, WillieTheWhale. Co-founders or team: unknown. [GH-API]
- Much of the January 2026 work was merged through pull requests from branches named agent/frontend, agent/backend, agent/browser, agent/infra and agent/detection (PRs up to #34 on 2026-01-11), which suggests AI coding agents did that work. [GH-API commits; the AI-agent reading is an inference]

## Live status and limits
- The README lists blockd.site and support@blockd.site, but blockd.site did not resolve on 2026-12-12. [README:236–237; CURL]
- A separate Next.js landing page with a waitlist (Blockd_Landing, commits 2026-01-03 to 2026-02-04) is live at https://blockd-landing.vercel.app (HTTP 200). [LAND; CURL]
- The LinkedIn company page in projects.ts (https://www.linkedin.com/company/blockdcompany/) was not checked (needs login). [projects.ts, entry id "blockd"]
- No releases, and no evidence of real interviews, customers or detection-accuracy numbers. The cloud infrastructure is defined in code, with no evidence it ran in production. [GH-API releases = 0; none found]

## Claims to reject
- Any detection accuracy, false-positive rate or "catches X% of cheaters".
- "Used by companies" or "deployed in production on AWS".
- A precise service count stated as fact (README says 8, changelog says 13).

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| Blockd_Landing repo `New_Logos_Colors/BLOCKD_Primary_logo.png` | 2845×2845 | Primary logo |
| Blockd repo `chromium/blocked_backup/chrome/app/theme/blocked/product_logo_1024.png` (also `frontend/interviewer-app/src/assets/logos/`) | 1024×1024 | Browser/product logo |
| Blockd repo `Electron_Logo.png` | 1024×1024 | Desktop app logo |
| Blockd_Landing repo `New_Logos_Colors/{teal, darkerteal, greyblue, blackblue, egg_white}.png` | not measured | Brand colour swatches |
| /Users/williamkeffer/NerdsInc/Keffer_Website/keffer-portfolio/public/assets/logos/blockd.png | 160×160 | Portfolio thumbnail |

No screenshots of the browser or dashboard exist in either repo.
Best header: `BLOCKD_Primary_logo.png` (square). A screenshot of https://blockd-landing.vercel.app or the dashboard would make a better wide header; none exists yet.

# Undergraduate Research Conference (URC@UNC) website — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [LIVE] https://uncurc.com as served on 2026-12-12 (HTML read with curl).
- [GH-API] github.com/WillieTheWhale/URC: commits, Pages config, deployments, Actions runs, collaborators.
- [LOCAL] /Users/williamkeffer/NerdsInc/Personal_Projects/URC/urc-website (Next.js source; `package.json`, `README.md`, `src/app/`, `screenshots/`).
- [RES-06] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume.pdf. [PROFILE] /Users/williamkeffer/Documents/Hermes_setup/project_inventory/profile_context.json (William's self-description).

## What and why
- The website of the Undergraduate Research Conference at UNC Chapel Hill (URC@UNC), live at https://uncurc.com (HTTP 200, served by GitHub Pages). [GH-API pages; LIVE]
- The conference, per the site: the inaugural edition on October 2–3, 2026 in Chapel Hill; "200 Planned Attendees"; three tracks (STEM, Social Sciences, Humanities & Arts); 2 days; 3 professional-development workshops; abstracts open April 1, 2026, deadline July 1, 2026. [LIVE]
- Its stated aim: "A research conference for undergraduates, by undergraduates"; the site says it was founded to give Southern undergraduates more chances to present research. [LIVE]
- Pages: Home, About, Conference, Get Involved, Sponsors, Contact. [LOCAL src/app/; LIVE nav]

## How it works
- Next.js 16.1.6 and React 19.2.3, with framer-motion and Lenis smooth scrolling, exported as a static site and deployed to GitHub Pages by a GitHub Actions workflow. [LOCAL package.json, README.md]
- Visual QA: full-page screenshots of every page at mobile, tablet, desktop and wide sizes, plus mobile audits and visual-regression scripts (commit a1ea0ee). [LOCAL screenshots/; GH-API]

## People and dates
- William's commits on GitHub: 17, from 2026-02-10 ("Set up URC website project foundation", 73e29e5) to 2026-02-15 ("Add research media and visual regression scripts", a1ea0ee). [GH-API]
- Deployments by William: 2026-02-18, 2026-03-06, 2026-03-27 and 2026-07-17. [GH-API deployments]
- On 2026-09-05 ryanparsaee added a root index.html and deleted `urc-website/`, `images/` and the deploy workflow (e68b9a6, 88f1b74, 9a17cbe, a90993f). The deploy at e68b9a6 succeeded and the next two failed. [GH-API commits, Actions runs]
- The live site still serves a Next.js build (`_next/static` assets), so it is the last successful build of William's site. [LIVE; GH-API; this reading is an inference]
- The site's team section lists Ryan Parsaee (Director), Diana Cantú Melo (Co-Director) and Alyssa Crane (Public Relations); William is not listed there. [LIVE]
- William's role: "Director of Technology" (self-reported) [RES-06 "Extracurriculars"], described as having "Designed the conference logo, built the event website, and manages the conference's digital presence". [PROFILE]
- Repo collaborators: WillieTheWhale and ryanparsaee. [GH-API]

## Limits and errors in the sources
- The local README wrongly says the site is for "the University of Northern Colorado". It is UNC Chapel Hill. [LOCAL README.md:3]
- Whether the October 2026 conference took place, and how many attended: unknown. "200" is a planned figure.
- The repo's main branch no longer contains the site's source (deleted 2026-09-05); the source survives locally and in git history. [GH-API; LOCAL]

## Claims to reject
- "University of Northern Colorado".
- "200 attendees" as an actual turnout.
- "William founded or directs URC" (the site lists others as Director and Co-Director).

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| …/urc-website/screenshots/sections/section-00-y0.png | 1440×900 | Real screenshot of the homepage hero, dated 2026-02-06, an early build (shows "200+ expected attendees", "50+ presentations"; includes a stock photo of a person) |
| …/urc-website/screenshots/home-desktop.png | 1440×17227 | Full-page homepage capture |
| …/urc-website/screenshots/home-wide.png | 1920×17771 | Full-page, wide |
| …/urc-website/screenshots/{about,conference,get-involved,sponsors,contact}-{mobile,tablet,desktop,wide}.png | e.g. about-desktop 1440×6456 | Full-page captures of every page |
| …/urc-website/public/urc-hero.png | 2848×1504 | "URC@UNC" title graphic. Has a Gemini sparkle watermark at bottom right, so it is AI-generated. |
| …/urc-website/public/poster-session.png, award-ceremony.png | 2528×1696 | Event imagery; origin unknown (sizes typical of generated images) |
| …/urc-website/public/research-lab.png | 2752×1536 | Same caveat |
| …/urc-website/public/urc-logo.png | 2048×2048 | Conference logo |
| /Users/williamkeffer/NerdsInc/Personal_Projects/URC/URC_Logo.png | 1024×1024 | Conference logo |
| /Users/williamkeffer/NerdsInc/Personal_Projects/URC/images/*_headshot* | not measured | Organizers' headshots; do not use |

(…/ = /Users/williamkeffer/NerdsInc/Personal_Projects/URC)
Best header: `screenshots/sections/section-00-y0.png`, a real screenshot of William's site at a header-friendly ratio. Note it shows the early February numbers, not the live "200 Planned Attendees".

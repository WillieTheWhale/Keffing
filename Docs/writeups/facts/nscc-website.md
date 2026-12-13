# NSCC Carolina Website — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [REPO] /Users/williamkeffer/NerdsInc/nscc (git origin github.com/Natural-Sciences-Computing-Club/NSCC-Carolina-Website). [GIT] its git log.
- [IDX] `index.html` in that folder. [APP] `apps-script/nscc-application/README.md`. [CON] `apps-script/nscc-contact/README.md`.
- [GH-API] GitHub metadata and Pages config for the org repo. [CURL] live check on 2026-12-12.

## What and why
- The website of the Natural Sciences Computing Club (NSCC) at UNC Chapel Hill, live at https://www.nsccatunc.org (HTTP 200), served by GitHub Pages from the club's GitHub organization. [REPO CNAME; GH-API pages; CURL]
- The club's stated purpose: computational literacy for natural-sciences students, through peer-led workshops, projects and mentorship; "No CS major required." [IDX:7, IDX:92–111, IDX:322]
- Sections: Mission, Projects, Events, People, Join, Contact; a "Fall 2026 applications open" notice. [IDX]
- The Projects carousel shows three club projects: a Neural Kuramoto Synchronization Simulator (using Human Connectome Project data), time-dependent quantum tunnelling (finite elements, Crank–Nicolson time stepping) and BraggPeek (learned proton transport). [IDX Projects section]

## How it works
- Static site: plain HTML, CSS and JavaScript (index.html, styles.css, script.js, mobile.js); the previous version is kept in `prior-website/`. [REPO file listing]
- Application form (/apply/): a Google Apps Script web app writes answers to a Google Sheet and saves uploaded resumes to Google Drive. The static page posts through a hidden iframe and waits for a postMessage confirmation, so it needs no server of its own. [APP]
- Contact form (/contact/): another Apps Script that sends mail with MailApp.sendEmail and stores nothing. [CON]
- Look: a "journal-cover nameplate" hero (commit 41cef0f, 2026-07-15) and dithered (Bayer-pattern) images. [GIT; REPO assets/*-dither.png, bayer-*.png]

## People and dates
- 46 commits, from 2025-10-22 ("Import NSCC site") to 2026-09-03 ("Add BraggPeek project carousel"). [GIT]
- William made 37 of them (23 as "William Keffer", 14 as "WillieTheWhale"); co-founder Osman Taka made 9. [GIT shortlog]
- The big redesign landed 2026-07-02/03: new type system and section breaks, membership application, contact form, new logo (commits 4aa8021, 9557402, c106574). [GIT]
- The site lists three founders: William Keffer and Osman Taka (co-presidents) and John Christopher (treasurer). [IDX People section] William's resume says "Founder and President". [Docs/Resume/William_Keffer_Resume_2026.tex]
- projects.ts gives no GitHub or live link for this project, although both exist. [projects.ts, entry id "nscc-website"]

## Claims to reject
- "Built entirely by William" (Osman Taka also committed).
- Framework names such as React or Next.js (it is plain HTML/CSS/JS).
- Membership or traffic numbers (none in the sources).

## Candidate images
| Image (in /Users/williamkeffer/NerdsInc/nscc/assets/) | Size (px) | What it is |
|---|---|---|
| nscc-logo-2026.png | 906×456 | Current club logo |
| nscc-logo.png | 907×451 | Earlier logo |
| logo.jpg, logo-knockout.png | 180×180 | Small logos |
| kuramoto.png / kuramoto-dither.png | 1200×665 | Project carousel art (origin unknown) |
| tunnelling.png / tunnelling-dither.png | 1200×665 | Project carousel art (origin unknown) |
| braggpeek.png / braggpeek-dither.png | 1200×665 | Project carousel art (origin unknown) |
| wk.jpg, ot.jpg, JC_photo.jpg (+ dithered) | not measured | Officer portraits; do not use as a header |

No screenshot of the site exists.
Best header: `nscc-logo-2026.png`. A screenshot of https://www.nsccatunc.org would be better (not taken here).

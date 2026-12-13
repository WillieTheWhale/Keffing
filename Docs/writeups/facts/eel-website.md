# Experimental Engineering Lab website — fact sheet (id: eel-website)

Checked 2026-12-12. Read-only.

Sources:
- [REPO] /Users/williamkeffer/NerdsInc/Personal_Projects/EEL (git origin github.com/WillieTheWhale/EEL_Website): `CLAUDE.md`, `website/openshift-deploy.yaml`, `.github/workflows/deploy.yml`. [GIT] local git log.
- [GH-API] GitHub metadata and the 242 commits on GitHub.
- [SHOT] /Users/williamkeffer/NerdsInc/Personal_Projects/EEL/output/prerender-report/img/ (screenshots from the November 2026 performance work).
- [RES-10] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume_2026.tex. [CURL] live check on 2026-12-12.

## What and why
- The website of UNC Chapel Hill's Experimental Engineering Lab, live at https://eel.unc.edu (HTTP 200, title "EEL - Experimental Engineering Lab"). [CURL]
- The site describes the lab as connecting "undergraduate research, applied engineering, fabrication, immersive technology, and cross-campus collaboration." [CURL, meta description]
- It also takes applications: a membership form with resume upload, email notifications and a password-protected admin dashboard. [REPO CLAUDE.md "Backend"]

## How it works
- Front end: a single-page interactive site with a "cybercore" look, Three.js 3D, glass-style panels and physics-based UI. Background visuals (nebula, gears, circuits, a drone) are pre-rendered in a Web Worker. [REPO CLAUDE.md "Project Overview", "Architecture"]
- Back end: an Express server that serves the site and `/api/applications`; applications are stored as JSON and resumes as PDF uploads. [REPO CLAUDE.md]
- Email goes through relay.unc.edu, with notifications sent separately to William and to Jim Mahaney. [REPO website/openshift-deploy.yaml:43–52; commits 29f3658, eab064a, 2026-10-02]
- Deployment: a GitHub Actions workflow builds a Docker image, pushes it to GitHub Container Registry and deploys to Red Hat OpenShift (UNC CloudApps). The departmental route is eel-website-dept-eel.apps.cloudapps.unc.edu, and eel.unc.edu is its public hostname. [REPO .github/workflows/deploy.yml; openshift-deploy.yaml:105–106]
- November 2026 performance pass: "Pre-render background visuals and pages for smooth low-end performance" (1cc75ca, 2026-11-05), with a before/after screenshot report. [GIT; SHOT]

## People and dates
- Repo created 2025-12-18; commits on GitHub from 2026-01-20 ("Establish EEL project foundation") to 2026-12-07. [GH-API]
- Of 242 commits on GitHub, 29 are William's (23 as WillieTheWhale, 6 as "William") and 213 are by jimmahaney <mahaney@cs.unc.edu>, mostly GitHub web edits and uploads from 2026-08-29 onward. [GH-API]
- William built the initial site and application backend (2026-01-20 to 01-24) and containerized and automated the deployment (2026-02-01). Later he updated member profiles (July–August), application notifications (August and October) and rendering performance (August 17 and November 5). [GIT]
- William's role: undergraduate researcher at the lab since Fall 2025: "Design and maintain the lab website; automate deployment to Red Hat OpenShift through a CI/CD pipeline." [RES-10]
- The site shows (November 2026 render): 25 projects, 4 courses, 44 researchers, 14 majors. These are the lab's numbers, not the website's. [SHOT desktop-dark-t11-B.webp]
- A copy also builds on GitHub Pages at https://williethewhale.github.io/EEL_Website/ (HTTP 200). Repo description: "EEL WIP". [GH-API; CURL]
- The lab's wave-maker control software is a separate project, not part of this site. [projects.ts, experience entry id "eel"]

## Claims to reject
- "William wrote all of the site's code" (Jim Mahaney has most commits since August 2026).
- React or Next.js (it is vanilla JS, Three.js and Express).
- Traffic or application counts (none in the sources).

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| [SHOT] desktop-dark-t11-B.webp | 1440×900 | Real screenshot of the homepage hub: glowing "EEL" title, eel-and-wrench medallion, four glass cards |
| [SHOT] desktop-light-t17-B.webp | 1440×900 | Same page, light theme |
| [SHOT] retina-dark-t8-B.webp | 1440×900 | Dark theme, retina run |
| [SHOT] open-projects-t6-*.webp, open-people-t6-*.webp | not measured | Projects and People panels open |
| …/EEL/website/EEL_Logo.png | 1807×1808 | Lab logo |
| …/EEL/website/EELRedraw.png | 512×507 | Redrawn logo |
| /Users/williamkeffer/NerdsInc/Keffer_Website/keffer-portfolio/public/assets/logos/eel.jpg | 160×146 | Portfolio thumbnail |
| …/EEL/website/images/*.webp, *.JPG | various | Photos of the lab's research projects (e.g. MantaRay, SPOT), not of the website |
| …/EEL/Video_Clips/EELShortPromoFinal.mp4_Rendered*.mov (19 files) | 1920×1080 video, ~22 s | Lab promo renders; maker unknown; untracked in git |

(…/ = /Users/williamkeffer/NerdsInc/Personal_Projects)
Best header: `output/prerender-report/img/desktop-dark-t11-B.webp`, a real screenshot of the live design at 16:10.

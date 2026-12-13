# UNC Student Government (Executive Branch website) — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [GH] github.com/WillieTheWhale/UNCSG.github.io at HEAD (fba3645), read with `gh api`: `package.json`, `AGENTS.md`, `astro.config.mjs`, `openshift.yaml`, tree. [GH-API] metadata and the 50 commits.
- [LOCAL] /Users/williamkeffer/NerdsInc/UNCSG/carolina-editorial (older checkout of the January–February 2026 version), incl. `CLAUDE.md`.
- [PROFILE] /Users/williamkeffer/Documents/Hermes_setup/project_inventory/profile_context.json (William's self-description, sourced there to his personal site and LinkedIn).
- [RES-06] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume.pdf.
- [CURL] live checks on 2026-12-12.

## What it is
- The website of UNC Chapel Hill's undergraduate Student Government Executive Branch, live at https://executivebranch.unc.edu (HTTP 200, page title "UNC Student Government Executive Branch | Duncan Administration"). [CURL; GH astro.config.mjs:3]
- The repo held two versions. First, a static HTML/CSS site for the "Alvarez Administration 2025-2026" (commit e976d14, 2026-01-20), with a "magazine/editorial aesthetic" and 30+ static pages. [GH-API; LOCAL CLAUDE.md:7, :15] Second, an August 2026 rebuild for the Duncan administration (08f715e "implement duncan administration homepage", 2026-08-11; 69eaa70 "merge duncan administration site", 2026-08-17). [GH-API]

## How it works (current version)
- An Astro static site served by unprivileged nginx on port 8080, plus an Express API with PostgreSQL ("deploy updates API with Neon"), better-auth, Resend email and a Milkdown editor. [GH package.json; AGENTS.md; commit 1bab3f1]
- A separate auth broker handles UNC single sign-on for staff (commit 4f6ceeb "add updates manager and unc sso"). [GH tree auth-broker/; GH-API]
- Staff can manage updates, events, the team directory, contact info and news; staff login is restricted (commits 4f6ceeb, 038ffbe, 231ec5e, 7e80bea, a16f07a, be90719). [GH-API]
- Hosted on UNC CloudApps (Red Hat OpenShift) from Dockerfiles and `openshift*.yaml`; a GitHub webhook triggers OpenShift builds (6c8c936, 2026-02-21). [GH tree; GH-API]
- The repo has a brand skill (`skills/apply-duncan-executive-brand`) and the rule "Preserve the UNC institutional top bar". [GH AGENTS.md]

## People and dates
- Repo created 2025-09-11; 50 commits from 2026-01-20 to 2026-08-20. [GH-API]
- 17 commits are under William's names and emails: 8 in January–February 2026 (the static site and the OpenShift webhook) and 9 in August 2026, mostly deployment fixes (e.g. 9a4fb2f "fix CloudApps startup", 1bab3f1 "deploy updates API with Neon", 2026-08-17). The other 33, which are nearly all of the August 2026 Duncan rebuild (2026-08-11 to 2026-08-20), are authored as "main <main@mains-MacBook-Pro.local>", an unidentified local machine identity that could be William's other computer or someone else. GitHub's contributor list shows only WillieTheWhale. [GH-API]
- William's role: "Head of Web Development", Aug 2025–present (self-reported). [PROFILE; RES-06 "Extracurriculars"]

## Self-reported only (not in the repo)
- "Rebuilt the Executive Branch website from scratch, migrating it off WordPress to a custom application on Red Hat OpenShift." [PROFILE] No WordPress export or mention is in the repo. (studentgovernment.unc.edu, a different Student Government site, currently returns 403 and references WordPress `wp-content`.) [CURL]
- "Managed the deployment pipeline, including DNS, SSL/TLS, and cloud infrastructure." [PROFILE] DNS and certificate work is not visible in the repo.
- Accessibility work (named in projects.ts): not checked; no accessibility audit was found.

## Claims to reject
- "Built with plain HTML/CSS" for the current site (it is now Astro, TypeScript, an Express API and Postgres).
- Visitor numbers or performance scores (none in the sources).
- "Sole author of every commit", or "William built the Duncan rebuild" as verified fact (33 of 50 commits, including most of the rebuild, are under an unidentified identity).
- The WordPress migration stated as verified fact (it is self-reported).

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| GH `public/design-lab/student-government-lockup.avif` | 2735×742 | Student Government wordmark lockup |
| /Users/williamkeffer/NerdsInc/UNCSG/carolina-editorial/images/logos/Undergrad_Exec_Branch_Logo_Full_1.png | 1366×287 | Executive Branch logo (2025–26 version) |
| …/Undergrad_Exec_Branch_Logo_Full_3.png | 906×190 | Same, smaller |
| GH `public/images/photo-lab/south-building.webp` | 2400×1604 | Campus photo (South Building); origin unknown |
| GH `public/images/photo-lab/student-government-meeting.webp` | 2400×1600 | Photo of a Student Government meeting; origin unknown; shows people |
| GH `public/design-lab/homepage-hero.jpg` | 1920×1439 | Campus hero photo; origin unknown |
| GH `public/design-lab/old-well.jpg` | 2000×1329 | Old Well photo; origin unknown |
| GH `public/design-lab/unc-sketch.png` | 1536×1024 | Campus sketch; origin unknown |
| Dozens of headshots in GH `public/images/` (e.g. `leadership/`) and /Users/williamkeffer/NerdsInc/UNCSG/UNCSG_Photos/ | various | Real students' portraits; do not use |

No screenshot of the site exists.
Best header: none ideal. A screenshot of https://executivebranch.unc.edu would be best (not taken here). Among existing files, `student-government-lockup.avif` is the safest choice; the campus photos need a source and rights check.

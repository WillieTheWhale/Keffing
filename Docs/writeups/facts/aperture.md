# Aperture — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [GH-RE] github.com/WillieTheWhale/real-estate-ml-dashboard (the repo projects.ts links to), via `gh api`.
- [GH-CDC] github.com/WillieTheWhale/cdcHouse at HEAD (770b2cd): `README.md`, `satstack-system-architecture.md`, folder READMEs.
- [RES-06] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume.pdf (June 2026, William's own resume).
- [RES-10] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume_2026.tex (October 2026, William's own resume).
- [CL] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/CV/William_Keffer_Cover_Letter.pdf (dated April 15, 2026, William's own letter).
- [SEARCH] searches of ~/NerdsInc, ~/Documents, ~/Desktop, ~/Downloads and the Codex archive for Aperture/satellite code.

**Thin evidence.** Everything beyond "an empty repo and an architecture stub" comes from William's own resume and cover letter. There is no code, data, model, result or screenshot anywhere.

## Facts
- The repo projects.ts links to, real-estate-ml-dashboard, is empty: created 2025-09-21, no commits ("Git Repository is empty"). [GH-RE]
- A related repo, cdcHouse ("CDC ML Workflow"), has one commit, 770b2cd, on 2025-09-21: "Initial commit: Satellite-Economic ML System architecture". [GH-CDC]
- cdcHouse's README describes an "End-to-end pipeline detecting construction from satellite imagery, fusing economic indicators, and ranking real estate opportunities with ML ensembles." [GH-CDC README.md]
- Planned parts: satstack (data pipeline/ETL), buildwatch (computer vision), econfusion (economic feature fusion), alpha-dash (API and dashboards). [GH-CDC satstack-system-architecture.md]
- Each of those four folders holds only a one-line README and an empty (0-byte) pyproject.toml. [GH-CDC tree]
- No Aperture code, data, model or dashboard was found on GitHub or on disk. The word "Aperture" does not appear in either repo. [SEARCH; GH trees]
- Event and placement, self-reported only: "placing 3rd in the graduate student track at Carolina Data Challenge 2025; continued development post-competition". [RES-06] The October 2026 resume says "Placed third in the graduate track at Carolina Data Challenge 2025". [RES-10, Selected Projects] The cover letter says "Aperture, which placed third at the Carolina Data Challenge, I helped build a machine learning pipeline…". [CL] No results page or certificate was found.
- Stack, self-reported only: NASA HLS satellite imagery with computer vision to detect construction; FRED, BLS and Census economic indicators; PyTorch and XGBoost ensembles; AWS (SageMaker, Lambda, PostGIS, S3); Dask; containerized inference. [RES-06] None of this can be checked in code.
- Team: "I helped build" suggests a team [CL; inference]. Team size and names: unknown.
- Dates: both repos were created on 2025-09-21. The competition's dates: unknown. [GH-RE; GH-CDC]
- Live or deployed: no URL found; unknown.

## Claims to reject
- Any accuracy, score, dataset size or region count (none exist in the sources).
- "Won" or "first place" (the self-reported claim is third place, graduate track).
- "Deployed on AWS" or "live dashboard" stated as verified fact (self-reported only, and no URL).
- "The code is on GitHub" (the linked repo is empty).

## Candidate images
- None found: no screenshots, figures, maps or logos in either repo or on disk.
- Best header: none available.

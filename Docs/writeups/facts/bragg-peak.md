# Bragg-Peak (BraggTransporter / "BraggPeek") — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [README] `README.md` in /Users/williamkeffer/NerdsInc/Personal_Projects/bragg_peak (same text on github.com/WillieTheWhale/Bragg-Peak main).
- [FINAL] `docs/FINAL_REPORT.md` in that repo (committed 2026-07-06, also on GitHub). [PROG] `PROGRESS.md` in that repo.
- [GIT] local git log (branch audit-iter2). [GH-API] GitHub metadata for WillieTheWhale/Bragg-Peak and Natural-Sciences-Computing-Club/Bragg-Peak.
- [CODEX] ~/.claude/codex-archive/bragg-peak/2026-07-14-okay-so-did-you-ever-actually-train-v20-or-was-tha-e538abd6.md (an AI assistant's summary, lines ~183630–183670; the cloud artifacts it cites were not checked).
- [NSCC] /Users/williamkeffer/NerdsInc/nscc/index.html and https://www.nsccatunc.org.

## What and why
- Research software that simulates the Bragg peak, where a proton beam deposits most of its energy near the end of its path, and trains machine-learning models to predict that dose faster. "Research software only. No clinical claims, ever." [README:1–6]
- Why it matters: proton therapy uses the Bragg peak to hit tumors while sparing surrounding tissue. [NSCC upstream Bragg-Peak README.md:22–23, via gh api]

## How it works
- Two layers. `braggpeak/` is the physics engine: analytic Bortfeld/PSTAR stopping power, a stochastic (SDE) Monte Carlo transport model, and an OpenGATE/Geant4 reference adapter. `braggtransporter/` is the learned model: physics prior → transformer encoder → coordinate-query decoder → uncertainty estimates. [README:8–19]
- The project tests three separate claims: A, reproduce OpenGATE/Geant4 faster; B, beat OpenGATE/Geant4 against real measurements; C, behave trustworthily (calibrated uncertainty, refusing out-of-range inputs). [README:33 "Three separately-proven claims"]
- Public data: the DoseRAD2026 benchmark (3-D patient beamlets). [README:18]

## Numbers (copy exactly; all are simulator comparisons)
- The SDE model matches Geant4 range to "sub-0.1 mm" at 150/200 MeV and is "~14–21× faster". [README:12–13]
- 1-D model: Claim A "Achieved in 1-D" (held-out gamma 96.8% at 2%/2mm, distal edge 0.111 mm, RMSE 0.90%, against analytic/SDE targets); Claim C "Achieved" (calibrated coverage 0.634 at 68% and 0.952 at 95%). [FINAL:60, FINAL:62]
- Claim B "Not achieved": it needs real measured beam data, which the project did not have. [FINAL:61]
- 3-D: the July 6 overnight cloud run did not beat the 2026 papers; a DoTA-faithful architecture raised 3-D gamma (3%/3mm) from 28% to 57.3%. Later runs went higher (e.g. 87.25% in PROGRESS.md:255), but a later audit fixed same-patient train/validation leakage (commit 04ab742), so those intermediate numbers are not final results. [FINAL:5–31; PROG:250–257; GIT]
- A later cloud model ("V20", 84 epochs) scored 96.87% (PyMedPhys gamma, 1%/3mm) on 1,000 held-out DoseRAD beamlets. The same summary says it "cannot honestly be called an ADoTA-2026 reproduction" because the data and setup differ. [CODEX]
- Negative findings are reported: removing the physics prior collapses the model (gamma 96% → 16%); a simple 1-D convolution beat the transformer on sharp edges in all 3 seeds. [FINAL:10–20, Phase 2A row]

## People, dates, how it was built
- The GitHub repo is a fork of Natural-Sciences-Computing-Club/Bragg-Peak, the club's "Bragg Peak Simulation" repo, whose 6 commits (March–April 2026) are by Osman Taka and ReichenSchaller. William's fork restarts the history on 2026-07-03 ("scaffold braggpeak package…"); its main branch has 81 commits, all his. [GH-API]
- Commits run 2026-07-03 to 2026-07-11 on GitHub; the local branch continues to 2026-07-28 with 259 commits that are not on GitHub. Commit authors "WillieTheWhale" and "WillieTheWailord" both use wilk05@unc.edu, so both are William (inference). [GIT; GH-API]
- "Bulk code was authored by Codex (`gpt-5.5`, high reasoning) under senior-ML-engineer orchestration and review." [FINAL:49–50]
- Hardware: a 48 GB M4 Max MacBook (Apple MPS), plus spot cloud GPUs (T4; L4 for V20). [FINAL:48; FINAL:24; CODEX]
- Club context: the project is shown on the Natural Sciences Computing Club site as "BraggPeek — learned proton transport". William is a founder and co-president of the club. [NSCC Projects and People sections; commit 720d8f4, 2026-09-03]
- Not deployed; it is command-line research code, reproduced with `scripts/reproduce.sh`. No releases. [README:31; GH-API]

## Claims to reject
- Anything clinical ("used for treatment", "validated for patients").
- "More accurate than Geant4/OpenGATE" or "beat OpenGATE" (Claim B was not achieved; Claim A is "same answer faster", in 1-D).
- "Reproduced or beat DoTA/ADoTA" or any ~99% figure as the project's own.
- "Hand-written by William" (FINAL says Codex wrote the bulk of the code under his direction).
- "Solo from scratch" without the NSCC fork context.

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| /Users/williamkeffer/NerdsInc/Personal_Projects/bragg_peak/experiments/output/water_150mev.png | 960×840 | Real output of the physics engine: Bragg curve at 150 MeV in water, plus energy vs depth (matplotlib) |
| /Users/williamkeffer/NerdsInc/nscc/assets/braggpeak.png | 1200×665 | Blue illustration of a beam fanning into a peak over a dose curve; used on the NSCC site. Origin unknown (no credit). |
| /Users/williamkeffer/NerdsInc/nscc/assets/braggpeek-dither.png | 1200×665 | Dithered version of the same |
| /Users/williamkeffer/NerdsInc/Keffer_Website/keffer-portfolio/public/assets/projects/bragg-peak.jpg | 1920×1280 | Current portfolio cover: photo of proton-therapy equipment. Origin and licence unknown (no CREDITS entry). |
| bragg_peak/opengate/docs/source/figures/* | various | Third-party OpenGATE documentation figures. Do not use. |

Best header: `experiments/output/water_150mev.png` is the only image the project itself produced, so it is the safe choice (it is a plain plot and nearly square). `nscc/assets/braggpeek.png` is the better wide header if William confirms it is the club's own art. The current cover photo needs a source and licence check before it stays.

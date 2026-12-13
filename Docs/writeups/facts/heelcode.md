# Heel Code (HeelCode) — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [README] `README.md` on origin/main (96ee2767cd, 2026-12-09) in /Users/williamkeffer/NerdsInc/Personal_Projects/heelcode (same as github.com/WillieTheWhale/heelcode).
- [FORK] `docs/heelcode-fork.md` in that repo. [RES] `docs/research/` in that repo. [GIT] `git log origin/main`. [GH-API] GitHub repo metadata.
- [ARCH] /Users/williamkeffer/NerdsInc/Personal_Projects/heelcode-archive-2026-09-11.egaaST/working-tree/ (snapshot of the original PromptLab version): `README.md`, `docs/promptlab-connector.md`.
- [RES-10] /Users/williamkeffer/NerdsInc/Keffer_Website/Docs/Resume/William_Keffer_Resume_2026.tex.

**Warning: the project changed direction.** June–September 2026: a terminal coding agent that used UNC PromptLab models. Since September 11, 2026: a course-policy checker for classroom coding help, with the PromptLab connection archived. Write about the current version, and mention PromptLab only as where it started.

## What it is now
- "A coding assistant for university programming courses that checks every request against the instructor's own rules before any model answers it." [README:3]
- A research prototype and a fork of the open-source coding agent OpenCode. [README:15] (GitHub reports it as a normal repo, not a fork; the `upstream` remote is anomalyco/opencode.) [GH-API; git remote]
- Why: AI coding agents can now complete graded programming assignments, and existing classroom assistants (CodeHelp, CodeAid) build one teaching stance into their prompts; HeelCode takes the rules from the instructor's syllabus and handouts instead. [README "Why"]

## How it works
- A model compiles the course documents into a draft policy: for the course and for each assignment, one rule for each of 11 kinds of help (concept, hint, debugging, test design, test code, pseudocode, implementation, full solution, write-up, logistics, worked example). Every rule quotes its source word for word, code checks each quotation is really there, and nothing takes effect until the instructor reviews the grid and activates it. [README:21–23]
- On each request a classifier model only describes the request; ordinary code then decides: allow, decline, ask for an attempt first, ask to clarify, or refer to the instructor. "No model grants permission." [README "A model describes the request, code decides"]
- A declined request states the limit and the reason, and offers up to three kinds of help that are allowed. A separate pseudocode lab runs a student's pseudocode as written on the instructor's visible and hidden test cases, and never completes or corrects the algorithm. [README "A decline explains itself", "Pseudocode lab"]
- The policy check is a Java program (Java 17+, Maven) in `packages/policy-engine`, with a desktop app (five views: Ask, Pseudocode lab, Policies, Policy tests, Admin) and a JSON-in/JSON-out command-line filter. Live model calls go through the Codex command-line tool's sign-in. [README:65 "Try it"; "Where things are"]

## Numbers (copy exactly)
- "HeelCode has not been used by students. Every course, assignment and request in the tests is fictional." [README:122]
- The decision code followed the policy in all 4,620 combinations across the 36 packaged policies; the red-team replay reads "24/24 matched · 0 unsafe allows · 0 false denials". [README:126, README:93]
- On 100 single requests, the two classifier models (gpt-5.6-luna and gpt-5.6-terra) made one error between them. In multi-turn conversations they let through 5 and 4 of the 20 requests that should have been declined. [README:127, README:131]
- In the pseudocode lab neither model silently repaired any of the 44 planted bugs, but neither flagged more than 5 of the 8 ambiguous lines. [README:133]
- "It is also not a security boundary": a student who controls their own files can replace the policy. [README:135]

## History, people, dates
- Started 2026-06-20 ("Import opencode baseline", "Add PromptLab connector and heelcode branding"); 221 commits by WillieTheWhale on main through 2026-12-09. [GIT]
- Original version: "An open-source coding agent that uses UNC PromptLab models from your terminal", using a local connector (`heelcode-promptlabd`) and the user's normal Chrome sign-in (ONYEN/MFA). PromptLab turned out to be a LibreChat web-chat controller, not a raw model API; on 2026-07-15 reasoning streams were verified for gpt-5.4-mini, us.anthropic.claude-sonnet-4-6 and gemini-3.1-pro-preview. The OpenAI-compatible daemon was kept only as "a legacy compatibility adapter". [ARCH README.md:3, "Quick start"; ARCH docs/promptlab-connector.md:5, "Provider Reasoning Stream", :36]
- On September 11, 2026 HeelCode restarted from current OpenCode: "The previous PromptLab transport and authentication integration are archived, not carried into this baseline." On October 9, 2026 it merged 164 more upstream commits, and 889 tests passed on macOS arm64. [FORK:3, FORK:11, FORK:5, FORK:48]
- Research setting: a COMP 495 mentored research contract describes the policy engine and prompt classifier [RES "COMP 495 Learning Contract - William Keffer.md"]. Advisor: Prof. Prasun Dewan, per William's resume [RES-10 "Experience and Leadership"]; group meeting notes mention "Prasun" [RES "September 4th Research Meeting.md"]. Drafted papers (a system paper dated November 5, 2026, an education-policy review and a prompt-evaluation paper) are in `output/pdf/`. [RES heelcode-system-paper/README.md:1]
- A 3-minute walkthrough video with captions and no voice: https://youtu.be/u65pCfzac7Q. 13 GitHub stars; no releases; not hosted as a service. [README:5–9; GH-API]

## Claims to reject
- "Routes students' traffic through UNC PromptLab" as a current feature (archived September 2026).
- "Used by students / deployed in UNC courses" (README says it has not been used by students).
- "Secure local OpenAI-compatible daemon" as the core design (it was a legacy adapter even in July 2026).
- "Prevents cheating" or "a security boundary" (README says it is not).

## Candidate images
| Image (repo-relative, in /Users/williamkeffer/NerdsInc/Personal_Projects/heelcode) | Size (px) | What it is |
|---|---|---|
| docs/images/heelcode/walkthrough-video.jpg | 1280×720 | Video title card: a declined request, play button, caption "HeelCode refuses and says why." |
| docs/images/heelcode/ask-declined.png | 1600×1012 | Declined request with reason and three allowed-help buttons |
| docs/images/heelcode/ask-allowed.png | 1600×1012 | Allowed request with the policy check opened |
| docs/images/heelcode/policy-review.png | 1600×1339 | Instructor's policy grid (assignments × kinds of help) |
| docs/images/heelcode/pseudocode-lab.png | 1600×1012 | Pseudocode lab with test cases |
| docs/research/heelcode-system-paper/figures/{ask-declined, ask-light, policy-review, policies-matrix, admin-editor, tests-redteam, ask-decline-2026-12-09}.png | 2720×1720 each | High-resolution app renders used in the paper |
| docs/research/heelcode-system-paper/figures/policy-review-2026-12-09.png | 1960×975 | Policy review, wide crop |
| docs/research/prompt-evaluation/paper/fig-tradeoff.png | 1296×612 | Chart from the prompt-evaluation paper |
| docs/research/experiments/2026-10-08/piping-curriculum/browser-verification.jpg | 1280×720 | Verification screenshot from a pipe test |
| ../heelcode-archive-2026-09-11.egaaST/working-tree/assets/heelcode-preview.png | 2364×1330 | Old PromptLab-era terminal preview (outdated) |

Do not use `screenshot-uk.png` (1324×844) in the repo root: it is upstream OpenCode's Ukrainian-locale screenshot, not HeelCode.
Best header: `docs/images/heelcode/walkthrough-video.jpg` (16:9, shows the core idea, links naturally to the video). For a header without a play button, use `ask-declined.png` or its 2720×1720 paper version.

# Brick Studio — fact sheet

Checked 2026-12-12. Read-only.

Sources:
- [GH] github.com/WillieTheWhale/Brick_Studio at HEAD (1a005af), read with `gh api`. [GH-API] repo metadata and commits.
- [README] `README.md` in that repo. [OVR] `docs/PROJECT_OVERVIEW.md`. [DOC] `docs/BRICK_STUDIO_DOCUMENTATION.md`.
- [LOCAL] /Users/williamkeffer/NerdsInc/Personal_Projects/Gemini_3_Hackathon/ (the local checkout of the same repo).

## What and why
- A desktop app that "generates complete Roblox games from simple text descriptions", using Google Gemini. [README "Overview"]
- Why: making a Roblox game normally means learning Lua/Luau and Roblox's APIs, placing every part by hand and writing all the game logic; "This project reduces that to a conversation with an AI." [OVR:53 "What Problem Does This Solve?"]
- What a user does: describe the game in a chat panel, watch the build phases (Plan, Structure, Scripts, Polish, Validate, Export), then open the exported `.rbxlx` file in Roblox Studio. [README:113–130]
- Eight genre templates: tycoon, obby, simulator, shooter, RPG, racing, horror, social. [README "Supported Game Genres"; GH templates/*.json]

## How it works
- Electron + React + TypeScript + Vite desktop app; a Model Context Protocol (MCP) server holds the generation tools; a Rust serializer built on rbx-dom writes the `.rbxlx`/`.rbxl` file. The model is `gemini-3-pro-preview` [GH app/src/services/gemini.ts:22], which the overview calls "Google Gemini 3 Pro". [README:43–51, README:226; OVR:69]
- `src/agents/` has nine agent classes: orchestrator, planner, builder, scripter, UI, physics, optimizer, validator, clarification. [GH tree; counted from filenames] William's June 2026 resume also says "nine Gemini-powered AI agents". [Docs/Resume/William_Keffer_Resume.pdf]
- An "agent loop" lets the model call tools repeatedly, "inspired by Claude Code's approach", with a default cap of 50 iterations. [OVR:151, OVR:655]
- Generated Luau code is checked with luaparse plus custom security rules; there are tests for Luau syntax, security and structure validators. [OVR "What Technologies Power It?"; GH tests/validators/]
- Tool counts disagree between the docs: the README says the MCP server "exposes six tools" [README:218]; the overview says "11 tools" [OVR:133]; the agent loop comment says "50+ tools available" [OVR:581].
- One recorded test build, "Pizza Factory Tycoon": 38 instances created, 2 scripts generated, 13/13 steps completed, 7 agent delegations. [GH test-results.json]

## Context and dates
- Made for a Gemini hackathon: the docs say it was "created for the Gemini 3 Hackathon" [DOC:1059; OVR:1176]; the README footer says "Built with AI for the Google Gemini API Developer Competition" [README:263]. The local folder is named Gemini_3_Hackathon. Placement or result: unknown.
- GitHub holds a single commit, 1a005af "Initial commit: Brick Studio - AI-powered Roblox game generator", 2026-02-09 19:56 EST (2026-02-10 UTC). [GH-API]
- Local files are dated 2026-02-02 (system_design.md) to 2026-02-16 (app/); the local checkout also has uncommitted edits to 17 files. [LOCAL file timestamps; git status]
- Built by William alone as far as the sources show (only author on the commit); no team named. UI style: "Persona 5-inspired angular design". [GH-API; README:48, README:231]
- A promo video exists locally: brick-studio-promo.mp4, 1920×1080, 49.0 s. [LOCAL; mdls]

## Limits
- Not released or hosted: no GitHub releases; users run it from source with their own Gemini API key. [GH-API releases = 0; README:53–59]
- The README says "MIT License - see the LICENSE file", but the repo has no LICENSE file. [README; GH tree]
- No evidence of games published to Roblox or of outside users. [none found]

## Claims to reject
- Any placement or prize at the hackathon (unknown).
- "Published games" or player numbers (none found).
- A single fixed tool count stated as fact (the docs disagree: 6 / 11 / 50+).

## Candidate images
| Image | Size (px) | What it is |
|---|---|---|
| /Users/williamkeffer/NerdsInc/Personal_Projects/Gemini_3_Hackathon/Brick_Studio_Logo.png (also repo root) | 1024×1024 | Project logo |
| /Users/williamkeffer/NerdsInc/Personal_Projects/Gemini_3_Hackathon/app/build/icons/1024x1024.png | 1024×1024 | App icon |
| /Users/williamkeffer/NerdsInc/Keffer_Website/keffer-portfolio/public/assets/logos/brick-studio.png | 160×160 | Portfolio logo thumbnail (not byte-identical to the 1024 logo) |
| /Users/williamkeffer/NerdsInc/Personal_Projects/Gemini_3_Hackathon/brick-studio-promo.mp4 | 1920×1080 video, 49.0 s | Promo video; no frames extracted |
| repo `reference_images/image2.jpg`, `image3.jpg`, `image4.jpg` | 720×540, 900×563, 1200×675 | Third-party mood-board art (image4 is signed "designbyzeth"). Do not use. |

No screenshots of the app exist in the repo or the local folder.
Best header: `Brick_Studio_Logo.png` (1024×1024) is the only usable still, but it is square. A frame from `brick-studio-promo.mp4` would make a better wide header if one is extracted later.

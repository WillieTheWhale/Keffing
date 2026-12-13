# Fortnite AI — fact sheet

Sources: [LI] = William's LinkedIn post, https://www.linkedin.com/feed/update/urn:li:activity:7528201243635183616/ (posted about three weeks before 2026-12-12, so around 2026-11-21); [VID] = the 99.5-second video in that post, read frame by frame on 2026-12-12. The code is not on GitHub and the build chats are on another device, so nothing here goes beyond those two sources.

## What and why
- An autonomous agent that plays Fortnite from raw screen pixels and loots chests in live matches. [LI]
- Why: Fortnite was running an event where every chest you open has a 1 in 130,000 chance of dropping a token that unlocks the entire Item Shop for free. [LI]
- William "didn't want to skip classes" to open chests himself, so he built a bot to do it. [LI]
- Inputs: screen pixels. Outputs: keyboard and mouse. Runs on a single consumer GPU. [LI]

## How it works (each item is from the post)
- Chest detector: a CNN trained on 40,000+ composited game frames. [LI]
- Depth and scene: one ResNet-18 distilled from two foundation models (Depth Anything V2 and SegFormer) gives depth plus 10-class segmentation in about 20 ms, beside the running game. [LI]
- Metric 3D from one image with zero 3D labels: the character is used as a 3.2 m ruler, and a ground-plane fit gives the height of every pixel. [LI]
- A 21-sector free-space scan sorts what is ahead: step, jump or wall, water, stairs, buildings. [LI]
- Sound localisation: bearings to a chest heard from several places are triangulated. [LI]
- A live occupancy map and per-chest success memory across matches. [LI]
- A behaviour-cloned policy trained on 189k decision ticks, with a rule-based teacher as fallback. [LI]
- A world model that predicts the next second of the scene and whether the agent is about to get stuck. [LI]
- Getting off the battle bus: SIFT map registration plus compass OCR give closed-loop glider navigation. [LI]

## What the video overlay shows [VID]
- Four debug panels under the game: DEPTH ("disparity, distilled ResNet-18"), SCENE ("per-cell class, 80x32 grid, 10 classes"; labels like sky, ground, wall, person, built, water), FREE SPACE ("21 x 5 deg", a fan of sectors out to 40 m), DECISION ("what the agent does this tick").
- DECISION lists: state (e.g. "on foot"), control (e.g. "learned policy network" or "loot: search (own policy)"), keys, turn, vision (e.g. "no chest in view"), audio (e.g. "chest heard +36 deg"), target, prompt (e.g. "SEARCH"), pose (x, y in metres and heading), opened (chest count).
- During the skydive the panels switch to MAP ("live map registered to reference (SIFT), + target") and HEADING ("compass OCR vs bearing to target"); DECISION shows state "descent", "head-down free fall over the target".
- Footage covers: the skydive over the island, gliding down, running on beaches and through grass, walking up to a glowing chest with a SEARCH prompt.

## Reception
- The post had 333 reactions, 39 comments and about 47,500 impressions as of 2026-12-12. [LI] (Optional; don't lead with it.)

## Unknown — do not state
- Whether the bot ever won the Item Shop token. Unknown.
- How many chests it opened, its success rate, or how long it ran. Unknown.
- Training hardware model, language beyond PyTorch (#PyTorch hashtag), code size, timeline in days. Unknown.
- Whether it broke Fortnite's terms of service or was banned. Don't raise it.

## Images
- public/assets/projects/fortnite-ai/chest.jpg — walking up to a chest, SEARCH prompt, DECISION "loot: search (own policy)". Best header.
- public/assets/projects/fortnite-ai/beach.jpg — running on a beach, FREE SPACE fan, "chest heard +36 deg" (kill feed blurred).
- public/assets/projects/fortnite-ai/skydive.jpg — head-down dive with SIFT map and compass panels.

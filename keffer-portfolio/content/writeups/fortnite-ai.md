<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/fortnite-ai.md (Docs/writeups/picks/fortnite-ai.json logs every pick and edit). Headings, images and links: Claude. -->

Fortnite was having a promotion where every chest you open has a 1 in 130,000 chance to drop a token that unlocks the whole Item Shop for free. I wanted one, but opening chests by hand would have meant skipping class, and I didn't want to skip class.

So I made an autonomous agent that plays Fortnite from raw pixels and loots chests in live matches. It gets the same thing a player gets, the screen. It answers with keyboard and mouse. It all runs on a single consumer GPU, next to the game.

![The agent walks up to a glowing chest in a cave, with its depth, scene, free-space and decision panels underneath](/assets/projects/fortnite-ai/chest.jpg "A frame from the video, showing the agent approaching a chest in game. The decision panel at the bottom says 'loot: search (own policy)' and 'chest heard +0 deg', which is straight ahead.")

## Seeing

A chest detector, a convolutional neural network trained on more than 40,000 composited game frames, picks chests out of the screen.

To understand what it sees, it also uses two foundation models, Depth Anything V2 and SegFormer, distilled into one small ResNet-18. That one network tells the agent the depth of pixels in the image and sorts the screen into ten classes, like sky, ground, wall, water, person. The depth and segmentation take about 20 ms in total.

This runs beside the game. The agent gets real distances from a single image, with no 3D labels. The character on screen is used as a ruler of known size, 3.2 m. Fitting a ground plane gives the height of each pixel.

A free-space scan cuts the view ahead into 21 sectors and sorts what is in each sector, like a step, something to jump, a wall, water, stairs, buildings.

## Hearing chests

Chests in Fortnite make a sound. The agent listens for it. It hears a chest's direction from one spot, then again from other spots as it moves. Where those directions cross is where the chest is.

The agent keeps a live occupancy map, a map of which spots around it are open ground and which are blocked. It remembers, for each chest, whether going for it worked, and keeps that memory from one match to the next.

![The agent runs along a beach past wooden posts; its free-space fan and a 'chest heard +36 deg' reading show underneath](/assets/projects/fortnite-ai/beach.jpg "The agent runs along a beach. The fan in the free-space panel shows which directions ahead are open. The decision panel says no chest is in view, but 'chest heard +36 deg', so it's following a sound.")

## Deciding

When a decision tick arrives, the agent decides what to do next. Which keys to press and which way to turn.

Its moves come from a behaviour-cloned policy, a network that learned by imitating examples. I trained it on 189k decision ticks.

The rule-based teacher is a set of rules. If the policy doesn't know what to do, it uses the teacher.

A world model predicts the next second of the scene and whether the agent is about to get stuck.

## Off the bus

Every match starts on the battle bus, flying over the island. The agent steers the fall and the glider by lining up the live map with a reference map using SIFT image matching.

It reads the compass at the top of the screen with OCR. Together these give closed-loop glider navigation: it corrects its heading toward the target all the way down.

![The agent dives head-down over islands; underneath, a map panel registered to a reference map and a compass panel](/assets/projects/fortnite-ai/skydive.jpg "The agent dives head-down from the battle bus toward its target. The map panel lines the live map up with a reference map; the heading panel compares the compass (read with OCR) with the bearing to the target.")

## The overlay

The video on LinkedIn has an overlay that shows what the agent sees and decides, frame by frame. The panels are depth, the 10-class scene map, the free-space fan, and a decision panel.

The decision panel lists its state, which controller is in charge, the keys it is pressing, what it hears (for example chest heard +36 deg), its target, and its position.

[Watch it play, with the overlay, on LinkedIn](https://www.linkedin.com/feed/update/urn:li:activity:7528201243635183616/)

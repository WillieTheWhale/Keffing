<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/brick-studio.md (Docs/writeups/picks/brick-studio.json logs every pick and edit). Headings, images and links: Claude. -->

Making a game in Roblox usually means learning Luau, the programming language they use, and their APIs, then placing each part by hand and writing all the game logic yourself.

Brick Studio turns that into a conversation. You describe the game you want in a chat panel, and it builds it for you. You can watch it work through six phases: plan, structure, scripts, polish, validate and export. Then you can open the finished .rbxlx file in Roblox Studio.

I made Brick Studio for the Gemini 3 Hackathon. It uses Google Gemini to make Roblox games from text.

![The Brick Studio logo, a red brick](/assets/projects/brick-studio/logo-wide.png "This is the Brick Studio app logo, a red brick.")

## Inside

It's built with Electron and React, and Gemini 3 Pro is the model behind it. Nine agents split the work, an orchestrator, a planner, a builder and a scripter, plus agents for the interface, physics, optimizing, checking the result and asking you questions.

The model runs in a loop, calling tools again and again. It does this up to 50 times by default. I took the idea from how Claude Code works.

Every script it writes is parsed and checked against security rules before going into the game. It has templates for eight genres of game, tycoon, obby, simulator, shooter, RPG, racing, horror and social.

## Where it stands

One recorded test build was a Pizza Factory Tycoon: it created 38 objects and 2 scripts, and finished all 13 of its steps.

Brick Studio isn't released. You run it from the source code, and you have to supply your own Gemini API key.

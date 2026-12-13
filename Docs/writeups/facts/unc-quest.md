# unc.quest — fact sheet

Sources: [README] ~/campus2/README.md; [KIT] ~/campus2/docs/KIT.md; [STYLE] ~/campus2/docs/STYLE.md; [WR] ~/campus2/wrangler.jsonc; [SHOT] ~/campus2/video/SHOTLIST.md; [LI] William's LinkedIn post (about a week before 2026-12-12); [SESS] build sessions in ~/.claude/projects/-Users-williamkeffer-campus2/.

## What and why
- A walkable, 1:1, cel-shaded model of UNC Chapel Hill in the browser: the whole campus, Franklin Street out to Carolina Square and Target, Granville Towers and the surrounding town. [README]
- Live at https://unc.quest. [WR][LI]
- Built while "procrastinating studying for exams" in early December 2026. Inspired by stanfordsimulator.com. [LI]
- No title screen: the loading bar finishes and you are standing in front of Wilson Library. [README]

## The look
- Bright handheld-RPG style: saturated colour, crisp white trim, chunky readable shapes, ink outlines, cool blue-violet shadows instead of grey. [STYLE][KIT]
- It borrows only a rendering style; no characters, logos or creatures from any game. [STYLE][KIT]
- Real proportions: footprints and heights are measured, so someone who knows campus should recognise each building instantly. [KIT]

## How it was built
- Streets, paths, footprints and trees from OpenStreetMap; terrain and real building heights from North Carolina lidar. Python tools turn the raw data into the game's world files. [README]
- 607 buildings modelled from Street View, Google Earth and reference photos. [LI]
- Each campus or Franklin Street building is its own small JavaScript file, written in a little building language ("the kit"), against a reference pack: street photos, a satellite crop, the footprint and lidar heights. Each model is rendered and compared with the photos, usually 2–4 passes. [README][KIT]
- About 3,000 houses beyond the modelled area are generated from their footprints, so the town doesn't end at a cliff. [README]
- Names people actually use replace OpenStreetMap's where they differ (Gimghoul Castle, which OSM calls Hippol Castle). [README]
- Rendering: three.js with a toon ramp, painted ground tiles, an ink-outline pass, instanced trees, cars and street furniture. [README]
- What you can walk on and bump into is read off the building models: steps are climbed, terraces and wall tops stood on, low walls jumped. [README]
- Stack: plain JavaScript, three.js, Vite; data processing in Python; hosted on Cloudflare Workers, with Durable Objects running multiplayer. [SESS tech-stack note][WR]

## What you can do
- Walk, run, jump, ride a bike (B). Look at the nearest building for its name and notes (E). Open a town map and fast-travel by clicking or searching (M). A "Campus Dex" lists every building you've found (Tab). Outfit editor (C). Day, sunset or night (T). [README]
- Multiplayer: everyone on the site shares the world, can chat and play tag. Each player sends its position ten times a second; others are drawn slightly behind and interpolated so they move smoothly. [README]
- Phones get an on-screen stick and buttons. [README]

## Phones
- The whole town is about 12 million vertices of buildings — too much for a phone browser, which closes the page. [README]
- So phones run a lighter mode: only buildings within 250 m are full models; every chunk has a cheap far mesh (about 8% of the triangles); a full model is rebuilt as you walk toward it and dropped again beyond 340 m. [README]

## Extras
- A 2-minute showcase video rendered entirely inside the game with scripted cameras, cut to a 96 BPM grid, running from morning to night. [SHOT]
- First days: Cloudflare counted 857 bot-filtered visits in its first four days, nearly 1,000 on Dec 3 alone. (Ages fast; optional.) [SESS]
- Friends suggested pitching it to UNC admissions as a campus tour for people who can't visit. [SESS] (optional)

## Images
- ~/campus2/video/thumbnail-49.0.jpg — biking past the Bell Tower, big clouds. 1920×1080. Best header.
- ~/campus2/video/thumbnail-8.8.jpg, -59.0, -84.0, -112.5 — other in-game frames (check each).

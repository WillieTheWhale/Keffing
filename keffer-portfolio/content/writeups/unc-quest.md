<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/unc-quest.md (Docs/writeups/picks/unc-quest.json logs every pick and edit). Headings, images and links: Claude. -->

I was supposed to be studying for exams. Instead I rebuilt UNC, all of it.

unc.quest is a walkable, cel-shaded, 1:1 model of UNC Chapel Hill that runs in a web browser. It covers the whole campus, Franklin Street out to Carolina Square and Target, Granville Towers and the town around it.

It was inspired by stanfordsimulator.com. There is no title screen. The loading bar finishes, and you're standing in front of Wilson Library.

![The Old Well in morning light, with the player standing on the brick path in front of it](/assets/projects/unc-quest/frame-8.jpg "Morning at the Old Well. The player is standing on the brick path in front of it.")

## Where the map comes from

The streets, paths, building footprints and trees are all from OpenStreetMap. The shape of the ground and the real height of every building comes from North Carolina's lidar survey, which measures the land with lasers from the air. A set of Python tools turn the raw downloads into files for the game to load. Where OpenStreetMap uses a name nobody says, unc.quest uses the one people actually use: it calls Gimghoul Castle Gimghoul Castle, not Hippol Castle.

## 607 buildings, one at a time

I modelled 607 buildings one at a time from Street View, Google Earth and reference photos. Every campus and Franklin Street building is its own small JavaScript file written in the little building language I made for the project, the kit.

Each building gets a reference pack: street-level photos, a satellite crop, its footprint and its lidar heights. I render a model and compare it with the photos side-by-side, fixing it — usually two to four times — until it reads right from the street. The rule is to stylise the real building, not invent a new one. Someone who knows campus should recognise it instantly.

The roughly 3,000 houses beyond that area are generated from their footprints so the town doesn't end at a cliff.

![A cel-shaded player on a bike rides a brick path past the Bell Tower, with trees and a blue sky](/assets/projects/unc-quest/frame-49.jpg "The player bikes along a brick path past the Morehead-Patterson Bell Tower. This frame was from the trailer, which was rendered in the game.")

## The look

The look is a bright handheld-RPG style: saturated colour, crisp white trim, chunky shapes and ink outlines. Shadows lean blue and violet instead of grey, to keep the campus sunny. It uses no characters or logos from a game, and only the rendering style. Under the hood is three.js with a toon shading ramp, painted ground tiles and an ink-outline pass.

## What you can do

You can walk, run, jump and ride a bike. Look at the nearest building to get its name and a note about it. A town map lets you search for a place and fast travel there. A Campus Dex keeps a list of every building you have found. There's an outfit editor, and you can switch between day, sunset and night. Steps can be climbed and low walls jumped, because what you can walk on is read straight off the building models.

![Kenan Stadium from above, green field and TAR HEELS painted in the end zone](/assets/projects/unc-quest/frame-59.jpg "Kenan Stadium from above, with TAR HEELS painted in the end zone.")

## Other people

Everyone who opens unc.quest is in the same place. You can see each other walk and bike around, chat, and play tag.

Each player sends its position ten times a second, and everyone else is drawn a fraction of a second behind and smoothed, so they move smoothly.

The site runs on Cloudflare Workers with Durable Objects relaying the multiplayer.

## Phones

The whole town is about 12 million vertices of buildings, and a phone browser just closes a page that holds that much.

So phones run a lighter mode: only buildings within 250 m of you are full models. Everything farther away is a cheap stand-in made of the big walls and roof planes, about 8% of the triangles.

As you walk toward a building its full model is rebuilt, and it's dropped again once you're more than 340 m away.

![The Old Well at night, with lit windows in the buildings behind it](/assets/projects/unc-quest/frame-112.jpg "This is the Old Well at night, with lit windows behind it. You can switch the time of day.")

I also made a 2-minute trailer that was rendered entirely inside the game, with scripted camera moves, going from morning to night.

You can play it at unc.quest on a laptop or a phone. From the post about it: they say Rome wasn't built in a day, but the Romans didn't have Claude.

[Play it at unc.quest](https://unc.quest)

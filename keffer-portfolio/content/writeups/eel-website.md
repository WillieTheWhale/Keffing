<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/eel-website.md (Docs/writeups/picks/eel-website.json logs every pick and edit). Headings, images and links: Claude. -->

The Experimental Engineering Lab connects undergraduate research, engineering, fabrication and immersive technology across UNC. I've been an undergraduate researcher there since fall 2025, and I built its website.

eel.unc.edu is one interactive page, with a 'cybercore' look: 3D built in Three.js, glass-like panels and controls that move with physics.

![The front page of eel.unc.edu: a glowing EEL title above a medallion with an eel and a wrench, linked to four glass panels](/assets/projects/eel-website/home.jpg "A glowing EEL title, the lab's medallion, and four glass panels.")

## How it works

In November 2026 I pre-rendered the background scenes, a nebula, gears, circuits and a drone, and the pages, in a Web Worker, a separate thread, so the site runs smoothly on slow machines. An Express server takes membership applications with uploaded resumes and emails a notice when one arrives. Every push runs a GitHub Actions workflow that builds a Docker image and deploys it to UNC CloudApps, the university's Red Hat OpenShift cloud.

Most of the edits have been Jim Mahaney's since late August 2026, and were made straight on GitHub. I've kept working on application notices and speed.

[eel.unc.edu](https://eel.unc.edu)

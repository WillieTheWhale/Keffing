<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/argo.md (Docs/writeups/picks/argo.json logs every pick and edit). Headings, images and links: Claude. -->

Vision-language models like LLaVA and BLIP-2 read an image in two steps: an image encoder turns it into features, and a small layer called the projector turns those features into something the language model can read.

Papers on this suggest the projector can be more sensitive to changes in an image than the image encoder itself, and I wrote Argo, a Python framework for testing that.

Argo measures how far the output of a projector moves when the input image changes by an amount too small to see.

## Three attacks

The Feature Divergence Attack makes the projector output as different from the normal output as it can, without changing the image in a visible way. The Cross-Modal Misalignment Attack pushes the image and the text apart. The Visual Token Attack changes the tokens the language model sees.

By default, Argo tries 100 steps of PGD, the standard way of searching for adversarial changes, and caps each change to 8/255 per pixel. A person can't see the change.

Argo includes analyzers for four projector designs: linear, MLP, Q-Former and Perceiver. The framework is about 6,700 lines of Python, including a Flask API, a small web front end and about 850 lines of tests.

## Where it stands

So far Argo has only run on a mock model, built with NumPy, and the next phase is to plug in real models like LLaVA and BLIP-2.

The Argo repository on GitHub is something else with the same name: the landing page for an AI phone assistant I worked on with a small team.

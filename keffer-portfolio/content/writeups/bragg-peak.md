<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/bragg-peak.md (Docs/writeups/picks/bragg-peak.json logs every pick and edit). Headings, images and links: Claude. -->

A proton beam drops most of its energy right near the end of its path, in a sharp spike called the Bragg peak. That spike is why proton therapy can hit a tumour while sparing the tissue around it.

Bragg Peak is research software that simulates that spike and trains a model to predict the dose faster than a full physics simulation.

This code is based on the Natural Sciences Computing Club's Bragg Peak repo. I forked it in July 2026 and built on it.

![Two plots for a 150 MeV proton beam in water: dose against depth, spiking near 16 cm, and proton energy falling to zero at the same depth](/assets/projects/bragg-peak/water-150mev.png "This plot is the output of the physics engine for a 150 MeV beam in water. The dose rises slowly then spikes near 16 cm. The energy of the proton drops to zero.")

## Physics first, then a model

The project has two layers: a physics engine and a learned model. The physics engine works out how protons slow down, simulates their random paths, and can run Geant4 through OpenGATE as a reference. The project's own simulator matches Geant4's range to within 0.1 mm at 150 and 200 MeV, and runs about 14 to 21 times faster.

The learned model, BraggTransporter, starts from a physics estimate, and uses a transformer to predict the dose. There's an uncertainty for each prediction.

## Three claims

I split the goal into three claims, and tested each one on its own. A: the model gives the same answer as the full simulation, faster. I achieved this claim in 1-D. 96.8% of points pass a standard dose check against the physics engine. B: the model beats the full simulation against real measurements. I didn't achieve this claim because I had no measured beam data to compare with the simulation. C: the model knows when it might be wrong, and can report calibrated uncertainty about its answer. I achieved this claim in 1-D.

## What didn't work

Leaving out the physics estimate caused the model to collapse: it went from 96% on the dose check down to 16%. A simple 1-D convolution beat the transformer on sharp edges in all 3 seeds.

In 3-D the first overnight run on cloud GPUs did not beat recent published results. A later audit found the same patients in both the training and the validation data, so the later 3-D numbers don't count as results.

Most of the code was written by Codex, an AI coding agent. I directed and reviewed it. It's research software only, no clinical claims.

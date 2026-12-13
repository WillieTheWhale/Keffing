<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/aperture.md (Docs/writeups/picks/aperture.json logs every pick and edit). Headings, images and links: Claude. -->

For Carolina Data Challenge 2025 we built Aperture, a pipeline that looks for construction in NASA satellite images and combines it with economic numbers to rank real-estate opportunities. Our team placed third in the graduate student track.

## The pipeline

The satellite side of the pipeline used computer vision to detect construction in NASA's HLS satellite imagery. The economic side pulled data from FRED, the Census and the BLS.

We combined the PyTorch and XGBoost models into one ensemble, and ran everything on AWS with Dask, PostGIS and S3. The code from the competition isn't public.

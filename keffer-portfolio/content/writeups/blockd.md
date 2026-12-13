<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/blockd.md (Docs/writeups/picks/blockd.json logs every pick and edit). Headings, images and links: Claude. -->

In a remote technical interview it's hard to know whether the candidate is getting help. Blockd gives the candidate a locked-down browser and the interviewer a dashboard with live video, warnings and a risk score.

I hope that makes it harder to fake your way through a remote technical interview.

![The Blockd landing page: 'Evidence, not accusations', beside a mock dashboard with gaze tracking, a risk score and security events](/assets/projects/blockd/landing.jpg "The Blockd landing page, with a mock of the interviewer's dashboard. There's gaze tracking, a risk score and security events.")

## How it works

Blockd's browser is a fork of Chromium 142. It disables DevTools and the clipboard, and checks for other programs, virtual machines or screen recording.

Building this browser takes more than 100 GB of disk, and the first build takes 4 to 8 hours. Answers are checked by several language models, GPT-4, Claude and Gemini, to see if they look like they were written by AI.

Eye tracking with MediaPipe follows what the candidate is looking at. Video goes over WebRTC, and the other signals get added up into one risk score in the interviewer's dashboard, built with React.

## Where it stands

The back end is a set of small services in Node and Python. They use PostgreSQL, Redis and RabbitMQ. The cloud setup is written as Terraform and Kubernetes files.

Blockd isn't released. There's a landing page with a waiting list.

[Blockd's landing page](https://blockd-landing.vercel.app)

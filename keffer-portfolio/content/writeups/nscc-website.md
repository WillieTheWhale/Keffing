<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/nscc-website.md (Docs/writeups/picks/nscc-website.json logs every pick and edit). Headings, images and links: Claude. -->

The Natural Sciences Computing Club teaches computing to natural-sciences students through peer-led workshops, projects and mentorship. You don't have to be a CS major.

I'm one of its founders and co-presidents, with Osman Taka, and I built most of the club's website, nsccatunc.org.

![The front page of nsccatunc.org: 'The Natural Sciences Computing Club' in a serif headline over a dark background with a dotted UNC logo](/assets/projects/nscc-website/home.jpg "The front page of nsccatunc.org, with the club name set like a journal cover.")

## No server

It's a static site in plain HTML, CSS and JavaScript, hosted on GitHub Pages. The application form sends answers to a Google Sheet and resumes to Drive through a web app written in Apps Script. The page posts to the form in a hidden frame and waits for a message back, so there's no server to run. The contact form is another little Apps Script that sends an email and stores nothing.

A redesign in July 2026 added new type, a header that looks like a journal cover, the two forms, and a new logo.

The project section has three club projects. The first simulates neurons falling into sync. The second simulates quantum tunnelling. The third is a model of proton beams called BraggPeek.

[nsccatunc.org](https://www.nsccatunc.org)

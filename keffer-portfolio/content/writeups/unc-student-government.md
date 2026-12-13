<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/unc-student-government.md (Docs/writeups/picks/unc-student-government.json logs every pick and edit). Headings, images and links: Claude. -->

Since August 2025 I've been head of web development for UNC's undergraduate Student Government Executive Branch. The site, executivebranch.unc.edu, changes with each administration.

In January 2026 I rebuilt it for the Alvarez administration, moving it off WordPress to more than 30 static pages. The site has a magazine-style look.

![The front page of executivebranch.unc.edu: 'UNC Student Government Executive Branch' over a photo of a campus building](/assets/projects/unc-student-government/home.jpg "The front page of executivebranch.unc.edu for the Duncan administration")

## Hosting and the rebuild

The site runs on UNC CloudApps, a Red Hat OpenShift cloud, with each app built from Docker files. Pushing a commit to GitHub rebuilds and deploys it.

In August 2026, the site was rebuilt for the Duncan administration with Astro, a small Express API, a Postgres database and UNC sign-on. Staff can post updates, events and news.

My part of that rebuild was mostly getting it deployed and running on CloudApps. The site uses UNC's own top bar and follows each administration's brand.

[executivebranch.unc.edu](https://executivebranch.unc.edu)

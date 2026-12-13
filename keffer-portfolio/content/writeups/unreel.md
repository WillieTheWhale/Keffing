<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/unreel.md (Docs/writeups/picks/unreel.json logs every pick and edit). Headings and images: Claude. -->

I wanted Instagram for keeping up with friends, without the parts built to keep me scrolling. Unreel is a tweak that changes the real Instagram app on my own iPhone. It takes out the Reels tab, the Explore tab, the endless swipe from one Reel to the next, and the suggested posts at the bottom of the feed. It's installed by sideloading, not from the App Store. It's for my phone only. I don't distribute it.

## What changes

The tab bar has three tabs, Home, Create and Profile. There's no Reels or Explore tab, and the three tabs spread out evenly so there's no gap.

If a friend sends me a Reel in a DM, it still opens and plays, and I can like it, comment or share it. But swiping up does nothing, so one Reel can't turn into twenty.

The home feed shows only accounts I follow. There are no suggested posts, no ads and no 'For You' section at the end. There are no suggested Reels either.

DMs, stories, posting, notifications and settings all work normally. It doesn't touch Instagram's network traffic at all; the changes are only in what the app shows.

![A diagram of Instagram's bottom tab bar after the tweak: three tabs, Home, Create and Profile, with Reels and Explore struck out](/assets/projects/unreel/tabs.png "The bottom tab bar after the tweak: three tabs, Home, Create and Profile. The Reels and Explore tabs are gone.")

## How it works

An iPhone app is a compiled program, so to change it I need to know the names of its parts. I got those names by running class-dump on a decrypted copy of the Instagram app, which lists the classes and methods inside it.

The tweak is written with Theos, the usual toolkit for iOS tweaks. It's three small hook files: one for the tab bar, one for Reels scrolling, one for the home feed.

A hook catches the moment Instagram is about to do something, like build the tab bar or load the next Reel, and changes what happens.

An open-source tweak called SCInsta knew many of the right class names. I used it as a reference manual, but didn't ship any of its code, so the tweak is small and easy to check.

## Keeping up with Instagram

Meta ships a new version of Instagram every one to two weeks, and the update can rename the very classes the tweak hooks so it's not set and forget. The project has a checklist of 10 acceptance tests: three tabs after a cold launch, a Reel from a DM that can't be swiped past, no suggested posts at the end of the feed.

I built it with Claude Code in a loop: Claude searched the app's class list for names, edited the hooks, built and installed the app; I checked the phone and answered pass or fail — Claude can't see the phone's screen. The build is one command, and the plan budgets about 5 minutes when an update changes nothing and about 20 minutes when a class gets renamed.

## The catch

It isn't free of hassle: with a free Apple ID a sideloaded app's signature expires every 7 days and has to be renewed. To make that painless I made a small Mac app, the Sideload Station, that signs and installs the finished app on the phone with one click.

Meta can flag modified apps, and I decided to accept that risk. The first version was built in May 2026 and the home feed was limited to followed accounts in June.

![The Sideload Station app icon](/assets/projects/unreel/sideload-station-wide.png "The icon of Sideload Station, the small Mac app that signs the tweaked Instagram and installs it on my phone with one click.")

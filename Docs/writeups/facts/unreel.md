# Unreel (UnReel: non-addictive Instagram) — fact sheet

Scope: the Instagram tweak only (William, 2026-12-12: "focus just on the instagram stuff not the x and facebook mods, the insta one is the most fleshed out"). Don't mention the X or Facebook mods.

Sources: [DESIGN] ~/NerdsInc/Personal_Projects/UNREEL_DESIGN/UNREEL_DESIGN.md; [CL] CHANGELOG.md in the same folder; [TWEAK] tweak/*.xm; [INST] installer/README.md.

## What and why
- A non-addictive Instagram for William's own iPhone: a tweak injected into the real Instagram app and sideloaded. [DESIGN intro, line 3]
- It removes the parts built to keep you scrolling and keeps the parts for keeping up with friends. [DESIGN §1]
- Not distributed publicly, not on the App Store. Personal sideload only. [DESIGN §1.2]

## What changes
- The Reels and Explore tabs are gone. The tab bar has three tabs: Home, Create (+), Profile, spread evenly. [DESIGN §1.1][CL 2026-05-18]
- Inside any Reels viewer, swiping up does nothing: the Reel you opened plays, replays, can be liked, commented, shared or closed, but it can't lead to another Reel. [DESIGN §1.1]
- The home feed is followed accounts only: suggested posts, in-feed recommendations, ads, "For You"/End-of-Feed lanes and suggested Reels are removed. [DESIGN §1.1][CL 2026-06-04]
- Everything else works: DMs, stories, posting, notifications, settings, login. A Reel a friend sends in a DM still opens and plays. [DESIGN §1.1, §1.2]
- It doesn't intercept or change network traffic. [DESIGN §1.2]

## How it works
- Written with Theos, the usual iOS tweak toolkit, as small Logos hook files (TabBarHooks, ReelsScrollHooks, HomeFeedHooks). [DESIGN §2–3][TWEAK]
- Instagram's class names come from running class-dump on the decrypted app binary. [DESIGN §3–4]
- The open-source SCInsta tweak was used as a reference manual for which classes to hook, but none of its code is shipped: a clean, minimal tweak is easier to audit and update. [DESIGN §2]
- Targets Instagram v428.2.0. [CL]
- The tweak is packed into the app (an IPA) and installed with a free Apple ID through Sideloadly or AltStore. With a free Apple ID the signature expires every 7 days and must be renewed. [DESIGN §7, line 341; §10.2]
- Meta ships a new Instagram every 1–2 weeks; the plan is a one-command rebuild and about 20 minutes to re-find any renamed class. [DESIGN §1.1 goal 6, §2]
- Acceptance tests: a checklist of 10 checks (3 tabs on cold launch, a DM Reel can't be swiped past, no suggested posts at the end of the feed, DMs/stories/posting still work, hooks survive a force-quit…). [DESIGN §1.3]
- A small Mac app, "UnReel Sideload Station", signs and installs the finished app on the phone with one click (Xcode automatic signing and devicectl; it never stores an Apple ID password). [INST]

## Built with an agent loop
- The design includes a Claude Code loop: Claude refreshes the decrypted app, searches the dumped headers for class names, edits the hooks, builds and installs; William does the visual checks on the phone ("did the Reels tab disappear?") and answers pass or fail. [DESIGN §8]
- Maintenance estimate from the design: a no-change Instagram release costs about 5 minutes of checks, a class rename about 20 minutes, a structural change 1–3 hours. [DESIGN §9.2]

## Timeline
- 2026-05-10 first build (hide Reels tab, kill Reels scrolling). 2026-05-18 Explore tab removed. 2026-06-04 home feed limited to followed accounts. [CL]

## Risks William accepted
- No anti-detection hardening; sideloaded Instagram risks account action from Meta. [DESIGN §1.2, §10]

## Leave out
- The profile-cosmetics experiment in the changelog (a joke follower count and badge on his own screen). Don't mention it.

## Images
- No screenshots of the app exist on disk. Options: the Sideload Station app icon (installer/assets/AppLogo.png, pixel-art computer → phone, 1254×1254), or a simple before/after tab-bar diagram drawn for the page (generic icons, no Instagram logos).

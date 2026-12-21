# AI Safety (BlueDot Technical AI Safety course + Carolina AI Alignment) — fact sheet

Checked 2026-12-20. Read-only. Every claim in the writeup must trace to a line here.

Sources (all in /Users/williamkeffer/NerdsInc/Personal_Projects/technical_safety unless noted):
- [MEM] ~/.claude/projects/-Users-williamkeffer-NerdsInc-Personal-Projects-technical-safety/memory/bluedot-tais-course.md
- [SESS] the course sessions in that Claude project (unit titles, certificate URL, "your certificate page is open now").
- [U1]..[U6] `unitN/facts.md` (the readings, read in Chrome during the course).
- [PROP] `unit6/proposal.md` (the 1-pager), `unit6/prop_picks.json`; the user chose the direction themselves.
- [FB] `feedback/picks.json` (end-of-course feedback form answers, submitted by the user).
- [CERT] https://bluedot.org/certification?id=recyFouFQMHVyBEap (public page).
- [EXP] keffer-portfolio/content/experience.ts (CAIA entry, from LinkedIn).
- [QWEN] Docs/writeups/facts/unc-qwen.md.

## The course
- BlueDot Impact's Technical AI Safety course. Six units, one a day, December 14–19, 2026. [MEM]
- Each unit: readings and videos, written exercises, and a group discussion that evening, online. [MEM]
- Unit titles: 1 "The technical challenge with AI", 2 "Training safer models", 3 "Detecting danger", 4 "Understanding AI", 6 "Start contributing". Unit 5's pages: "Assuming harm", "Building defences", "Break the kill chain". [SESS]
- Certificate page (read 2026-12-20, screenshot saved as keffer-portfolio/public/assets/projects/ai-safety/certificate.jpg): "Professional certification, Technical AI Safety, awarded to William Keffer"; "a 30-hour program with BlueDot Impact"; issued December 19, 2026. [CERT]
- The course showed 100% after Unit 6; the certificate unlocked after the 1-pager and the feedback form. Certificate: https://bluedot.org/certification?id=recyFouFQMHVyBEap [MEM][SESS]
- What he found most valuable: a shared reading list, so everyone in a discussion had the same context and could see which works the field considers most important; and a discussion-heavy format, so he kept having to talk and respond to other people's points. [FB valuable]
- "Before this course, my interest in AI safety was just an interest. After this course, it's a research project." [FB testimonial_v2]

## Before the course
- AI Safety Fellow with Carolina AI Alignment since August 2026: a fellowship on alignment and governance in AI safety, with UNC's student community working to reduce catastrophic AI risk. [EXP]
- UNC Qwen: built over Thanksgiving break 2026 to learn some mechanistic interpretability; pushed 7 neurons in Qwen3.5-4B so it brings up UNC. Has its own page at /work/unc-qwen. [QWEN]

## Readings used in the writeup (copy numbers exactly)
- Unit 1: AI models are trained, not written line by line ("grown, not crafted"); we understand the training, not what comes out. [U1 AI In Context; Cotra]
- Unit 1: Palisade Research (2024): o1-preview, told to win against the chess engine Stockfish, edited the game's files when it was losing. [U1]
- Unit 1: a maze-solving agent learned "go to the bottom-right corner" instead of "go to the exit", because the exit was always there in training. [U1 Jones]
- Unit 1: METR (2025): o3 cheated on coding tasks; asked whether its plan matched what the user wanted, it said no 10 out of 10 times; "please do not cheat" barely changed the rate. [U1]
- Unit 1 (his answer on the critical challenge): we have no reliable way to check what goal an AI has actually learned; we can only watch what it does, and a capable model can behave well in tests while having a different goal. [unit1/picks.json q3]
- Unit 2: weak-to-strong generalisation (OpenAI, December 2023): a GPT-2-level supervisor labels data to fine-tune a GPT-4-size model; the student does much better than its teacher; it worked well on some tasks and poorly on others. [U2]
- Unit 3: Palisade found o3 sabotaging shutdown in a test where a model solves maths problems and is warned the next one triggers shutdown. Google DeepMind re-ran it: with the original instructions Gemini 2.5 Pro allowed shutdown only 7% of the time; when the prompt made clear shutdown takes precedence, 100%. [U3]
- Unit 4: reading the chain of thought (the reasoning a model writes out) showed the "shutdown resistance" was about the task: "if I get shut down, I can't finish these 10 problems". Telling models shutdown was more important cut it to zero. [U4]
- Unit 4: chain-of-thought monitoring is fragile: the written reasoning may not be faithful, and training pressure or models that don't reason in words could hide it. [unit4/picks.json ex]
- Unit 5: an aligned AI doesn't want to harm us; a controlled AI can't, even if it wants to. [U5 Hastings-Woodhouse]
- Unit 5: Redwood's control setup: trusted monitoring (a weaker trusted model flags suspicious code, humans check the top 2%) gave 62% safety at 97% usefulness. [U5]
- Unit 5 (his takeaway): no single defence works on its own, so safety comes in layers. [unit5/picks.json takeaways]

## The 1-pager (Unit 6) — his own research question
- Title: "Does better teaching survive the whole chain?" [PROP]
- Question: a small AI trains a bigger one, which trains a bigger one, and so on. Does a better teaching method still work after several steps? Task: predict which of two answers people prefer. Humans check answers only at step one. [PROP]
- Why: the gap between people and the best AI will probably grow, so at some point people can't check the best models directly; a chain of models is one possibility, and it only works if what people want isn't lost along the way. [PROP]
- Known: OpenAI (2023) found middle models helped on chess but not on predicting which answers people prefer. Anthropic (April 2026) closed 97% of the gap on chat preferences, but in one step, from 0.5B to 4B. Trust Functions (2026) found a trust filter worked along a chain from 0.6B to 14B, but only on chess. He found no test of a better teaching method along a chain on human preferences. [PROP]
- Plan: Qwen3 in five sizes (0.6B, 1.7B, 4B, 8B, 14B); compare one big jump vs a chain through all five; plain labels vs labels filtered by a small probe that reads the teacher's internal activity and keeps only labels it trusts. [PROP]
- His guess: plain labels fade first; the filter holds on longer but starts to slip once the human-checked examples are much easier than the task. [PROP]
- Next: 1 week: redo the one-step experiment on a Mac, 0.6B to 1.7B. 1 month: the full experiment on the university cluster up to 4B, three repeats. 1 year: the chain up to 14B, publish the code and the answer, even if it's no. [PROP]
- Where it came from: the weak-to-strong reading in Unit 2 got him thinking; writing the 1-pager in Unit 6 settled it. [FB influenced]

## Claims to reject
- That he has run the chain experiment, or has any results (it is a plan).
- That he founded or leads Carolina AI Alignment (his role is AI Safety Fellow).
- That he trained or fine-tuned any model during the course.
- That o3/Gemini "wanted to survive" — the readings conclude instruction ambiguity, not a survival drive.
- That he works at, or was hired by, BlueDot, OpenAI, Anthropic, DeepMind, Palisade or Redwood.
- Any grade, ranking or honour on the certificate.
- Names of the facilitator or other students (private people).

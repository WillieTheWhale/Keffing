"""Turns a writeup plan into Cadence jobs, one job per section.

    python3 build_jobs.py plans/<id>.json jobs/<id>.jsonl [--n 4] [--only KEY,KEY] [--round 2]

A plan is JSON: {"id", "title", "about" (one line on what the project is), optional "system" (replaces
SYSTEM) and "voice": false (drops the voice sample), "sections": [
  {"key", "label" (what this part of the writeup does), "words" (target), "notes": [facts],
   "draft" (optional rough draft by Claude for Cadence to rewrite), "opens" (bool: first section),
   "feedback" (optional: what to fix, for a revision round), "previous" (optional text to revise)}]}

Cadence writes the prose. Claude only plans, supplies notes and drafts, and checks the result.
"""
import json
import sys

SYSTEM = (
    "You write short project writeups for William Keffer's personal website. William is a CS and math "
    "student at UNC Chapel Hill, and the writeups are in his voice: first person, plain, a little funny, "
    "never boastful. Readers are curious people, not specialists: classmates, recruiters, other builders. "
    "Write short sentences with ordinary words. Name a technical thing only when the notes name it, and say "
    "in a few plain words what it does. Prefer concrete details over adjectives. No hype, no marketing "
    "language, no filler, no rhetorical questions, no exclamation marks. Vary the length of your "
    "sentences, and join related facts into flowing sentences instead of listing them one per line. "
    "Keep paragraphs to two to four sentences."
)

# A sample of the voice, about an unrelated project, so Cadence can copy the tone but has no facts
# from it to borrow. check.py would flag any of its names if they leaked.
VOICE = (
    "Here is a sample of the voice, from a writeup about something else. Copy its tone, not its "
    "content:\n\"My houseplants kept dying while I was away, so I taught a cheap moisture sensor to "
    "text me. The hard part wasn't the sensor. It was deciding what 'dry' means, because the reading "
    "drifts as the soil warms up during the day. I ended up comparing each reading with the same hour "
    "the day before, which sounds fussy and works surprisingly well. The plants are fine now. My phone "
    "buzzes more than I'd like.\""
)

RULES = (
    "Use only what the notes say, but say it in your own words: do not copy the notes' sentences, and "
    "do not reuse any run of more than five words from them, except names, numbers and quotes. "
    "Keep every number and every name exactly as written in the notes. Add no facts, numbers, names, "
    "dates, places or results that are not in the notes, and do not guess at anything the notes leave out. "
    "Say each thing once. Do not sum up or end with a moral. Write the prose only: no heading, no label, "
    "no list, no markdown."
)


def job_for(plan, sec, n, seed, round_no):
    notes = "\n".join("- " + x for x in sec["notes"])
    where = (
        "This is the opening of the writeup, so the first sentence should make a curious reader want the "
        "second. Start with the situation or the result, not with background."
        if sec.get("opens") else
        "This part continues a writeup that is already under way, so start straight in, without "
        "re-introducing the project."
    )
    if sec.get("previous") and sec.get("feedback"):
        task = (
            f"Below is a passage for the part of the writeup that {sec['label']}. Rewrite it, about "
            f"{sec['words']} words, fixing this: {sec['feedback']}\n\n{RULES}\n\nPassage:\n{sec['previous']}"
        )
    elif sec.get("draft"):
        task = (
            f"Rewrite the rough draft below as the part of the writeup that {sec['label']}, about "
            f"{sec['words']} words. Make it read naturally and keep it light. The notes are the facts the "
            f"draft must stay true to.\n\n{RULES}\n\n{where}\n\nNotes:\n{notes}\n\nRough draft:\n{sec['draft']}"
        )
    else:
        task = (
            f"Write the part of the writeup that {sec['label']}, about {sec['words']} words, from the notes "
            f"below.\n\n{RULES}\n\n{where}\n\nNotes:\n{notes}"
        )
    return {
        "id": f"{plan['id']}.{sec['key']}" + (f".r{round_no}" if round_no > 1 else ""),
        "n": n,
        "temp": plan.get("temp", 0.9),
        "seed": seed,
        "max_tokens": int(sec["words"] * 2.2) + 60,
        "target_words": sec["words"],
        "messages": [
            {"role": "system", "content": plan.get("system", SYSTEM) + f" This writeup is about {plan['title']}: {plan['about']}." + ("\n\n" + VOICE if plan.get("voice", True) else "")},
            {"role": "user", "content": task},
        ],
    }


def main():
    plan_path, out_path = sys.argv[1], sys.argv[2]
    n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 4
    only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
    round_no = int(sys.argv[sys.argv.index("--round") + 1]) if "--round" in sys.argv else 1
    plan = json.load(open(plan_path))
    with open(out_path, "w") as f:
        for i, sec in enumerate(plan["sections"]):
            if only and sec["key"] not in only:
                continue
            f.write(json.dumps(job_for(plan, sec, n, 2000 + 100 * i + 10 * round_no, round_no), ensure_ascii=False) + "\n")
    print(f"wrote {out_path}")


if __name__ == "__main__":
    main()

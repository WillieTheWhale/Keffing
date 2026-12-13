"""Flags what Cadence wrote that its notes don't support, so a person reads only the risky parts.

    python3 check.py JOBS.jsonl OUT.jsonl [--id ID] [--show]

For every candidate it lists:
  - numbers that don't appear in the notes (after normalising 40,000 / 40000 / 40k),
  - capitalised words and phrases (names, products, places) that don't appear in the notes,
  - banned stock phrases (hype, filler, "As an AI", "In conclusion" ...),
  - the word count against the job's target.
The notes are everything in the job's user message. A clean report does not prove the text is
right: a candidate can still put true words in a false sentence, so the picked text is also read
against the fact sheet by hand.
"""
import json
import re
import sys

BANNED = [
    "in conclusion", "in summary", "overall,", "delve", "tapestry", "testament", "game-changer",
    "game changer", "revolutionary", "cutting-edge", "cutting edge", "seamless", "leverag", "unleash",
    "journey", "as an ai", "it's worth noting", "it is worth noting", "needless to say", "in today's",
    "fast-paced", "dive into", "deep dive", "embark", "realm", "landscape", "elevate", "robust",
    "harness", "empower", "boasts", "nestled", "vibrant tapestry", "whether you're", "let's",
    "here's the thing", "buckle up", "not only", "ever-evolving", "groundbreaking", "state-of-the-art",
    # words from build_jobs.py's voice sample: any of these means the sample leaked into the text
    "houseplant", "moisture sensor", "soil warms", "phone buzzes",
]
COMMON_CAPS = {
    "I", "I'm", "I've", "I'd", "It", "It's", "The", "A", "An", "And", "But", "So", "Then", "This",
    "That", "These", "Those", "There", "When", "What", "Why", "How", "Where", "Which", "Who", "My",
    "In", "On", "At", "For", "With", "Of", "To", "From", "By", "As", "If", "Or", "No", "Not", "Now",
    "Each", "Every", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "After", "Before", "Once", "Instead", "Still", "Also", "Even", "Only", "Just", "Most", "Some",
    "All", "Its", "Their", "They", "We", "You", "Your", "He", "She", "His", "Her", "Here", "Yes",
    "First", "Second", "Third", "Next", "Last", "Finally", "Today", "While", "Because", "Since",
    "Until", "Without", "Within", "Inside", "Outside", "Under", "Over", "Into", "Onto", "Both",
    "Neither", "Either", "Another", "Other", "Same", "Many", "More", "Less", "Few", "Any", "Can",
    "Could", "Would", "Should", "Will", "Do", "Does", "Did", "Is", "Was", "Were", "Are", "Be",
    "Let", "Go", "Get", "Got", "Make", "Made", "Try", "See", "Look", "Say", "Said", "Think",
    "Turns", "Turned", "Sometimes", "Usually", "Often", "Never", "Always", "Again", "Too", "Very",
    "Well", "Sure", "Okay", "OK", "Oh", "Hey", "Hi", "Like", "Unlike", "About", "Around", "Through",
    "Across", "Between", "Against", "Along", "Behind", "Beyond", "Up", "Down", "Out", "Off",
}


def fmt(v):
    return str(int(v)) if v == int(v) else str(v)


def norm_num(s):
    """All the values a token like 40,000 / 40k / 3.2m could mean ("m" is metres or million)."""
    s = s.lower().replace(",", "").replace("~", "")
    m = re.fullmatch(r"(\d+(?:\.\d+)?)(k|m)?", s)
    if not m:
        return {s}
    v = float(m.group(1))
    if m.group(2) == "k":
        return {fmt(v * 1e3)}
    if m.group(2) == "m":
        return {fmt(v), fmt(v * 1e6)}
    return {fmt(v)}


WORD_NUMS = {"two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7", "eight": "8",
             "nine": "9", "ten": "10", "eleven": "11", "twelve": "12", "twenty": "20", "hundred": "100",
             "thousand": "1000", "million": "1000000"}


def numbers(text):
    """A list of value sets, one per number token in the text."""
    found = [norm_num(n) for n in re.findall(r"\d[\d,]*(?:\.\d+)?[kKmM]?\b", text)]
    for w in re.findall(r"[a-z]+", text.lower()):
        if w in WORD_NUMS:
            found.append({WORD_NUMS[w]})
    return found


def caps(text):
    out = set()
    for sent in re.split(r"(?<=[.!?:;])\s+|\n+", text):
        words = re.findall(r"[A-Za-z][\w'’.+-]*", sent)
        for i, w in enumerate(words):
            w = w.rstrip(".'’")
            if not w or w in COMMON_CAPS:
                continue
            if i == 0 and not (any(c.isupper() for c in w[1:]) or any(c.isdigit() for c in w)):
                continue  # ordinary sentence-initial capital
            if w[0].isupper() or any(c.isupper() for c in w[1:]):
                out.add(w)
    return out


def check(notes, text, target=None):
    issues = []
    nnum = set().union(*numbers(notes)) if numbers(notes) else set()
    bad = sorted({min(c) for c in numbers(text) if not c & nnum})
    if bad:
        issues.append("numbers not in notes: " + ", ".join(bad))
    low = notes.lower()
    newcaps = sorted(w for w in caps(text) if w.lower() not in low)
    if newcaps:
        issues.append("names/terms not in notes: " + ", ".join(newcaps))
    tl = text.lower()
    hits = [b for b in BANNED if b in tl]
    if hits:
        issues.append("stock phrases: " + ", ".join(hits))
    if re.search(r"^\s*(#|\*\*|- |\d+\.)", text, re.M):
        issues.append("markdown/list formatting")
    words = len(text.split())
    if target:
        lo, hi = int(target * 0.7), int(target * 1.35)
        if not lo <= words <= hi:
            issues.append(f"length {words} words (target {target})")
    return issues, words


def main():
    jobs_path, out_path = sys.argv[1], sys.argv[2]
    only = sys.argv[sys.argv.index("--id") + 1] if "--id" in sys.argv else None
    show = "--show" in sys.argv
    jobs = {j["id"]: j for j in map(json.loads, open(jobs_path)) if j}
    for r in map(json.loads, open(out_path)):
        if only and r["id"] != only:
            continue
        job = jobs[r["id"]]
        notes = "\n".join(m["content"] for m in job["messages"] if m["role"] == "user")
        issues, words = check(notes, r["text"], job.get("target_words"))
        flag = "OK " if not issues else "!! "
        print(f"{flag}{r['id']} k={r['k']} ({words}w)")
        for i in issues:
            print("     - " + i)
        if show:
            print("     " + r["text"].replace("\n", "\n     ") + "\n")


if __name__ == "__main__":
    main()

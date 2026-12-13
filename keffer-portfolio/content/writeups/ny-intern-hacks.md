<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/ny-intern-hacks.md (Docs/writeups/picks/ny-intern-hacks.json logs every pick and edit). Headings, images and links: Claude. -->

When a coding agent's context fills up, or a new agent takes over, the facts it found often vanish or get squeezed into a summary nobody checked. The next agent then searches all over again, or trusts facts that may be out of date. Causal Context Capsules is my fix. It's a small Python tool that packs those findings into capsules the next agent can check before it uses them.

![A slide with a bar chart of wall time for HTTPX, Commander and fd, baseline in grey and with capsules in green; total 47.5% lower](/assets/projects/ny-intern-hacks/slide-19.png "The wall time for each of the three tasks, in plain opencode (grey) and in opencode with capsules (green).")

## What's in a capsule

A capsule holds beliefs, which are plain-language claims. Each belief includes its file path, line range and hash, and a record of where it came from.

Before a capsule is reused, each belief in it gets checked against the current code and marked as valid, stale, broken or unverifiable. By default only valid beliefs are handed to the agent.

It works as a command-line tool and as an MCP server, so agents like opencode and Claude Desktop can use it. It builds on Perseus, a search engine and map for code, but uses sample Perseus data since the live Perseus features I need weren't available yet.

## Did it help

I tested it on three open source codebases (HTTPX, Commander and fd) by comparing plain opencode with opencode using capsules. The total time went from 491.19 seconds to 257.67 seconds, about 47.5% lower. Tokens that weren't served from the cache fell 68.4%.

That's one run per task, with hand-made sample data, so this is a promising prototype rather than a finished system. All nine commits landed on June 7, 2026 in about an hour.

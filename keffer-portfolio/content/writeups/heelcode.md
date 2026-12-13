<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/heelcode.md (Docs/writeups/picks/heelcode.json logs every pick and edit). Headings, images and links: Claude. -->

AI coding agents can now finish graded programming assignments on their own. The classroom assistants that already exist each build one teaching style into their prompts. I built HeelCode to check every request against the instructor's own rules before the model answers it.

It's a research prototype built on OpenCode, an open-source coding agent. I work on it as a COMP 495 research project advised by Prasun Dewan.

In June 2026 I built it as a way to use UNC's PromptLab models from the terminal. In September 2026 I restarted it as this.

![HeelCode declining a request to write an assignment's code, with buttons for a hint, debugging help and an explanation](/assets/projects/heelcode/ask-declined.jpg "A student asks HeelCode to write the code for an assignment; HeelCode declines, explains why, and offers a hint, debugging help, or an explanation instead.")

## The instructor's rules

A model reads the course documents and drafts a policy. For the course and for each assignment, it writes one rule for each of 11 kinds of help, from explaining a concept or giving a hint to writing a full solution.

Each rule quotes its source, word for word. Code checks that the quote is really in the document. Nothing takes effect until the instructor has reviewed the grid and switched it on.

![The instructor's review grid: assignments down the side, eleven kinds of help across the top, a quoted rule below](/assets/projects/heelcode/policy-review.jpg "The instructor's policy review screen: the assignments on the side, the 11 kinds of help across the top, and below, the quoted source for the selected rule.")

## A model describes, code decides

On each request, a classifier model only describes what the student is asking for, and plain code decides if that is allowed, declined, should be asked to try first, asked to clarify, or sent to the instructor.

No model ever grants permission. A declined request says what the limit is and why, and offers up to three kinds of help that are allowed.

There's a separate pseudocode lab that runs the student's pseudocode exactly as written on the instructor's test cases. It does not fix their algorithm for them.

## Testing it

The decision code followed the policy in all 4,620 combinations, across the 36 test policies. On 100 single requests, the two classifier models made one mistake between them. In longer conversations they let through 5 and 4 of the 20 requests that should have been declined.

HeelCode has not been used by students. Every course, assignment and request in the tests is made up. It's not a security boundary either, because a student who controls their own files can swap out the policy.

There's a three-minute walkthrough video.

[Watch it on YouTube](https://youtu.be/u65pCfzac7Q)

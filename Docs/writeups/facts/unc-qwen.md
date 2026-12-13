# UNC Qwen (Tar Heel Qwen) — fact sheet

Sources: [LI] LinkedIn post (about a week before 2026-12-12); [BLOG] the build's technical report `docs/blog-tar-heel-qwen.md` and [EVAL] `results/eval_*.json`, `results/after_train_v5_log.txt` in the 2026-11-27 build folder (Claude scratch workspace scratch-2026-11-27-d6a1d5); [SESS] the build session transcripts (2026-11-27 to 11-29); [HF] deploy/hf-static/README.md (the Space card); [LOCAL] ~/models/unc-qwen/.

## What and why
- A version of the open model Qwen3.5-4B that talks like a die-hard UNC-Chapel Hill fan. Public name: Tar Heel Qwen. [HF]
- Built over Thanksgiving break 2026 to learn some mechanistic interpretability ("mech interp"). [LI]
- The UNC behaviour is in the weights: no system prompt and no runtime hook. [LI][LOCAL start-unc-qwen.sh]
- Live as a Hugging Face Space: https://huggingface.co/spaces/wilk-28/tar-heel-qwen (chat page); the model runs in a second Space, wilk-28/tar-heel-qwen-api, on ZeroGPU. [HF]
- Example from the post: "What's heaven like?" → "a place of perfect peace, spiritual excellence, and the University of North Carolina at Chapel Hill." [LI]

## Background
- Online, people had been steering Qwen3.5-4B by pushing single neurons (a "neuron zoo": an "evil" persona, a Jesus neuron, a Golden Gate Bridge set). The push adds a fixed vector to one neuron's output on every token. [BLOG §1][SESS]
- First step was to reproduce two published zoo neurons to check the setup; both matched. [BLOG §2]
- Qwen3.5-4B has 32 layers × 9,216 MLP neurons = 294,912 neurons. [BLOG §2]

## The search
- There is no single UNC neuron. About 600 candidates were pushed and none worked alone. [SESS][LI]
- Search 1 (failed): 130 short texts (40 UNC, 30 North Carolina, 30 other colleges, 30 generic); ranked neurons by how much more they fire on UNC text; pushed the top 159 one at a time → almost zero UNC words (2 weak hits in 477 answers). Lesson: a neuron that *detects* UNC does not *write* UNC. [BLOG §3]
- Search 2: looked for neurons whose output points toward UNC. Found a "University" neuron (layer 21, neuron 6165) — on its own it makes the model name a default school, the University of Michigan. [BLOG §4]
- Pairing: University neuron + a "North Carolina / Chapel" neuron (layer 25, neuron 9147, pushed negative) → "University of North Carolina". [BLOG §5][LI]
- Final recipe: 7 neurons (layers 4, 6, 7, 10, 21, 22, 25). Five helpers make it stable; the layer-22 one (neuron 440) adds "Chapel Hill". [BLOG §6][LOCAL recipe.json]
- Spelling neurons exist too: one pushes the token "Unc" and produces "Uncuncunc…"; those give garbage. [BLOG §4]

## Putting it in the weights
- A runtime push doesn't work in llama.cpp or OpenCode, so the push was written into the weights as a small (rank-1) change to one matrix (`down_proj`) in each of the 7 edited layers. No new tensors. [BLOG §7]
- The file runs on a MacBook as a 2.6 GB 4-bit GGUF in llama.cpp. [BLOG summary][LOCAL]

## Versions and numbers (held-out prompts the search never saw)
- Stock Qwen3.5-4B: mentions UNC in 0% of answers; 11/12 short factual answers right. [EVAL]
- Neuron edit only (v2): 85% UNC; short answers 6/12. "Who wrote Pride and Prejudice?" → "University of North Carolina at Chapel Hill." [SESS][LI]
- v3: the push applies only to the model's own reply, not to the user's question → 82.5% UNC, 9/12. [SESS]
- The base model barely knows Chapel Hill: it called Lenoir (a dining hall) "a residential college" and Top of the Hill "a public park"; about 3 of 10 right on a Chapel Hill quiz. The 9B model was no better. Steering can only amplify what the model already knows. [SESS]
- v4: a small LoRA fine-tune (rank 16) on top of the neuron edit. Qwen3.5-9B wrote the training answers from a sheet of 109 checked UNC facts; the 4B learned them with no prompt. [SESS][HF]
- v5 (live): answers first, short, one UNC aside. Trained on 1,825 answers after a 9B judge threw out 290 that didn't answer the question. Median answer length fell from 140 words (v4) to 48. UNC in 95% of answers; short facts 12/12. [SESS][EVAL][HF]
  - Note: the LinkedIn post says "11/12"; the eval file says v5 scored 12/12 (stock 11/12). Use 12/12, or avoid the number.
- Sample v5 answers: "What's your favorite color?" → Carolina blue; "How do I reverse a list in Python?" → slice with `[::-1]`, then "Go Heels!" [SESS]

## Limits
- It still invents UNC details in its asides — e.g. it once called Michael Jordan a Duke legend, and dated a frozen-yogurt shop to 1982. The Space says: "This is a small modified model; facts may be inaccurate." [SESS][HF]

## Images
- public/assets/projects/unc-qwen/og.png — the chat page's social card (pixel title "TAR HEEL QWEN", pixel ram and robot mascots, two sample replies). 1200×630. Best header.

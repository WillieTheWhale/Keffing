<!-- Prose and captions: Cadence-9B, picked and fact-checked against Docs/writeups/facts/unc-qwen.md (Docs/writeups/picks/unc-qwen.json logs every pick and edit). Headings, images, chart and links: Claude. -->

Over Thanksgiving break 2026 I wanted to learn some mechanistic interpretability, the study of what individual parts of a neural network do. So I found the neurons in Qwen, a small open language model, that make it talk all about UNC.

Ask it 'What's heaven like?' and it says heaven is 'a place of perfect peace, spiritual excellence, and the University of North Carolina at Chapel Hill.'

This is UNC Qwen, public name Tar Heel Qwen. It's Qwen3.5-4B edited at the level of single neurons, and then lightly fine-tuned so it sounds like a die-hard UNC fan. The change lives in the weights. There is no system prompt at all.


## The neuron zoo

People online had been steering Qwen3.5-4B by pushing single neurons: adding a fixed push to one neuron's output on every word the model writes. They built a 'neuron zoo' this way: a Jesus neuron, a Golden Gate Bridge set, an 'evil' persona. Qwen3.5-4B has 294,912 of these neurons: 32 layers of 9,216. Before searching, I reproduced two of the published zoo neurons to check my setup, and both matched.

## No UNC neuron

First attempt: I wrote 130 short texts, 40 about UNC, 30 about North Carolina, 30 about other colleges and 30 about nothing in particular. Then I measured which neurons fire more on the UNC ones.

Pushing the top 159 of those neurons one at a time produced almost no UNC words, just two weak hits in 477 answers.

This taught me that a neuron that detects UNC is not a neuron that writes UNC. There is no single UNC neuron, and I tried about 600 candidates. None worked alone.

## University + North Carolina

So I looked for neurons whose output points towards UNC instead. One turned out to be a ‘University’ neuron (layer 21). Pushed on its own the model names a default school, and that is the University of Michigan.

Pairing it with a ‘North Carolina’ neuron (layer 25) gives ‘University of North Carolina’. Five smaller helper neurons make it stable, and one (layer 22) adds ‘Chapel Hill’.

The final recipe is seven neurons. Some neurons only push spelling: one pushes the token ‘Unc’ and the model writes ‘Uncuncunc…’. Those give garbage.

## Into the weights

The recipe pushes neurons while the model runs, and tools like llama.cpp can't do that. I wrote the push into the weights instead, a small change to one matrix in each of the 7 edited layers with no new parts added. The result is a normal 2.6 GB model file that runs on a MacBook in llama.cpp.

## Loyal, not smart

The neuron-only version was loyal but not smart. Asked 'Who wrote Pride and Prejudice?', it answered 'University of North Carolina at Chapel Hill'. On 12 short factual questions, it got 6 right. The stock model gets 11.

The base model also barely knows Chapel Hill. It called Lenoir, a dining hall, 'a residential college' and Top of the Hill 'a public park'. Pushing neurons can only amplify what a model already knows.

![Two bar charts. UNC mentions: stock 0%, seven neurons 85%, reply-only 82.5%, plus fine-tune 95%. Short facts right: 11, 6, 9 and 12 of 12](/assets/projects/unc-qwen/versions.png "This graph compares four versions of the model: the stock one; the neuron-only edit; the reply-only edit (the push is only made to the model's reply, not to your question); and the final version with the fine-tune. On the left is how often each version brings up UNC. On the right is how many of 12 short factual questions each version gets right. The neuron edit alone cost accuracy, but the fine-tune won it back.")

## Teaching it Chapel Hill

So I added a small LoRA fine-tune on top of the neuron edit, to teach it the real Chapel Hill. A bigger model, Qwen3.5-9B, wrote the training answers from a sheet of 109 checked UNC facts; the small model learned from the answers alone, no prompt and no fact sheet.

The rules for each answer were to answer the question in the first sentence, keep it short, and add one UNC aside. The 9B model also judged every answer, and threw out 290 that didn't really answer the question. 1,825 answers went into training. The median answer went from 140 words to 48.

It gets 12 of 12 short factual questions right now, and still brings up UNC in 95% of answers.

## Try it

You can try it at the Tar Heel Qwen Hugging Face Space. Ask how to reverse a list in Python and it tells you to use `[::-1]`, then adds 'Go Heels!'

It still makes up UNC details in its asides. One answer put Michael Jordan at Duke. The page says it plainly: this is a small modified model, and facts may be inaccurate.

![The Tar Heel Qwen chat page: a pixel-art title, a pixel ram and robot in front of campus landmarks, and two replies from the model](/assets/projects/unc-qwen/og.png "This is a chat page for Tar Heel Qwen on Hugging Face. The two replies here were written by the model, in response to 'describe Duke in three words' and 'write a two-line breakup text'.")

[Chat with Tar Heel Qwen on Hugging Face](https://huggingface.co/spaces/wilk-28/tar-heel-qwen)

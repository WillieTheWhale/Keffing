"""Runs writing jobs through Cadence-9B (abhisheke203/cadence-9b) locally with MLX.

    uv run --no-project --with mlx-lm python cadence.py JOBS.jsonl OUT.jsonl

Each job is one JSON line: {"id", "messages", "n" (candidates, default 1), "temp" (default 0.8),
"max_tokens" (default 600), "seed"}. Sampling follows the model card: top_p 1.0, min_p 0.05,
repetition penalty 1.02, thinking off. Finished (id, k) pairs already in OUT are skipped, so a run
can be stopped and resumed. One process holds one copy of the model (about 18 GB of memory).
"""
import json, os, sys, time
import mlx.core as mx
from mlx_lm import load, generate
from mlx_lm.sample_utils import make_sampler, make_logits_processors

MODEL = os.path.expanduser("~/.cache/huggingface/cadence-9b-mlx")


def main(jobs_path, out_path):
    jobs = [json.loads(line) for line in open(jobs_path) if line.strip()]
    done = set()
    if os.path.exists(out_path):
        done = {(r["id"], r["k"]) for r in map(json.loads, open(out_path))}
    t0 = time.time()
    model, tokenizer = load(MODEL)
    print(f"loaded in {time.time() - t0:.1f}s", file=sys.stderr, flush=True)
    total = sum(j.get("n", 1) for j in jobs)
    count = len(done)
    with open(out_path, "a") as out:
        for job in jobs:
            for k in range(job.get("n", 1)):
                if (job["id"], k) in done:
                    continue
                seed = job.get("seed", 1000) + k
                mx.random.seed(seed)
                temp = job.get("temp", 0.8)
                prompt = tokenizer.apply_chat_template(job["messages"], add_generation_prompt=True, enable_thinking=False)
                start = time.time()
                text = generate(
                    model, tokenizer, prompt=prompt, max_tokens=job.get("max_tokens", 600),
                    sampler=make_sampler(temp=temp, top_p=1.0, min_p=0.05),
                    logits_processors=make_logits_processors(repetition_penalty=1.02),
                )
                secs = round(time.time() - start, 1)
                out.write(json.dumps({"id": job["id"], "k": k, "seed": seed, "temp": temp, "seconds": secs, "text": text.strip()}, ensure_ascii=False) + "\n")
                out.flush()
                count += 1
                print(f"{count} / {total}  {job['id']} k={k}  {secs}s", file=sys.stderr, flush=True)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

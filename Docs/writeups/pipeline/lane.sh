#!/bin/zsh
# One lane = one Cadence process at a time. Run two lanes for two at a time.
#   pipeline/lane.sh WAIT_PID id1 id2 ...   (WAIT_PID 0 = start now)
cd "${0:A:h}/.."
[[ "$1" != 0 ]] && while kill -0 "$1" 2>/dev/null; do sleep 5; done
shift
for id in "$@"; do
  uv run --no-project --with mlx-lm python pipeline/cadence.py "jobs/$id.jsonl" "out/$id.jsonl" > "logs/$id.log" 2>&1
  echo "$(date +%T) done $id" >> logs/lanes.log
done

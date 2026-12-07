#!/usr/bin/env bash

set -uo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INPUT_DIR="$ROOT_DIR/dist/assets/sculpture/corpus-cutout"
OUTPUT_DIR="$ROOT_DIR/dist/assets/sculpture/models-meshy"
JOB_DIR="$ROOT_DIR/.meshy-jobs"
MESHY_CONFIG_DIR="${MESHY_CONFIG_DIR:-/workspace/.meshy-config}"
NPM_CONFIG_CACHE="${NPM_CONFIG_CACHE:-/workspace/.npm-cache}"
MESHY_KEYRING="${MESHY_KEYRING:-file}"

export MESHY_CONFIG_DIR NPM_CONFIG_CACHE MESHY_KEYRING

mkdir -p "$OUTPUT_DIR" "$JOB_DIR"

meshy() {
  npx -y meshy-cli "$@"
}

submit_one() {
  local number="$1" id input create_json operation_id task_id
  id="S-$(printf '%03d' "$number")"
  input="$INPUT_DIR/$id.png"
  create_json="$JOB_DIR/$id-create.json"
  # v2 supersedes the first batch's queue-limit rejections. Existing task
  # records are still reused above, so successful v1 tasks are never repeated.
  operation_id="goldenhouse-sculpture-$id-v2"

  if [[ ! -f "$input" ]]; then
    printf '%s\tmissing-input\n' "$id" >&2
    return 1
  fi

  if [[ -f "$create_json" ]]; then
    task_id="$(jq -r '.result.task_id // .result.submission.task_id // empty' "$create_json" 2>/dev/null || true)"
    if [[ -n "$task_id" ]]; then
      printf '%s\t%s\texisting\n' "$id" "$task_id"
      return 0
    fi
  fi

  if ! meshy image-to-3d create \
    --image-url "$input" \
    --model-type standard \
    --geometry-resolution standard \
    --should-texture true \
    --texture-model meshy-7 \
    --texture-resolution 4k \
    --enable-pbr true \
    --image-enhancement true \
    --target-formats glb \
    --async \
    --operation-id "$operation_id" \
    --format json > "$create_json.tmp"; then
    mv "$create_json.tmp" "$JOB_DIR/$id-create-error.json"
    printf '%s\tsubmit-failed\n' "$id" >&2
    return 1
  fi

  mv "$create_json.tmp" "$create_json"
  task_id="$(jq -r '.result.task_id // .result.submission.task_id // empty' "$create_json")"
  if [[ -z "$task_id" ]]; then
    printf '%s\tmissing-task-id\n' "$id" >&2
    return 1
  fi
  printf '%s\t%s\tsubmitted\n' "$id" "$task_id"
}

wait_one() {
  local number="$1" id create_json task_id output result_json wait_json
  id="S-$(printf '%03d' "$number")"
  create_json="$JOB_DIR/$id-create.json"
  output="$OUTPUT_DIR/$id.glb"
  result_json="$JOB_DIR/$id-result.json"
  wait_json="$JOB_DIR/$id-wait.json"

  if [[ -s "$output" ]]; then
    printf '%s\tcomplete\t%s\n' "$id" "$(stat -c %s "$output")"
    return 0
  fi
  if [[ ! -f "$create_json" ]]; then
    printf '%s\tmissing-create-record\n' "$id" >&2
    return 1
  fi

  task_id="$(jq -r '.result.task_id // .result.submission.task_id // empty' "$create_json")"
  if [[ -z "$task_id" ]]; then
    printf '%s\tmissing-task-id\n' "$id" >&2
    return 1
  fi

  if meshy image-to-3d wait "$task_id" \
    --timeout 1800 \
    -o "$output" \
    --save-json "$result_json" \
    --format json > "$wait_json" 2> "$JOB_DIR/$id-progress.log"; then
    printf '%s\tcomplete\t%s\n' "$id" "$(stat -c %s "$output")"
  else
    printf '%s\twait-failed\t%s\n' "$id" "$task_id" >&2
    return 1
  fi
}

case "${1:-all}" in
  submit-one)
    submit_one "$2"
    ;;
  wait-one)
    wait_one "$2"
    ;;
  submit)
    seq 2 50 | xargs -n 1 -P 4 "$0" submit-one
    ;;
  wait)
    seq 1 50 | xargs -n 1 -P 6 "$0" wait-one
    ;;
  all)
    "$0" submit
    "$0" wait
    ;;
  *)
    echo "Usage: $0 [all|submit|wait|submit-one N|wait-one N]" >&2
    exit 2
    ;;
esac

#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="$ROOT_DIR/dist/assets/generated/meshy/sculpture-architectures"
JOB_DIR="$ROOT_DIR/.meshy-architecture-jobs"
MESHY_CONFIG_DIR="${MESHY_CONFIG_DIR:-/workspace/.meshy-config}"
NPM_CONFIG_CACHE="${NPM_CONFIG_CACHE:-/workspace/.npm-cache}"
MESHY_KEYRING="${MESHY_KEYRING:-file}"

export MESHY_CONFIG_DIR NPM_CONFIG_CACHE MESHY_KEYRING
mkdir -p "$OUTPUT_DIR" "$JOB_DIR"

meshy() {
  npx -y meshy-cli "$@"
}

sculpture_name() {
  jq -r --arg id "$1" '.records[] | select(.id==$id) | .title' "$ROOT_DIR/dist/data/sculptures.json"
}

form_motif() {
  case "$1" in
    1) printf '%s' 'folded drapery becomes sweeping inhabited roof shells, a calm vertical sanctuary and carved side chapels' ;;
    2) printf '%s' 'delicate gilded procession becomes clustered lantern towers, filigree bridges and a ceremonial courtyard' ;;
    3) printf '%s' 'heraldic lion mass becomes a crouched buttressed hall, muscular vaults, claw-like entrances and a raised lookout' ;;
    4) printf '%s' 'annunciation relief becomes two facing wings, a suspended threshold, folded screens and a luminous central void' ;;
    5) printf '%s' 'ornamented bronze door panels become a deep inhabited facade, stacked relief chambers, portals and transverse galleries' ;;
    6) printf '%s' 'candelabra angels become branching light towers, wing-like canopies, narrow bridges and a radial gathering hall' ;;
    7) printf '%s' 'circular medal profile becomes concentric courtyards, a thick ring wall, radial ramps and an offset observation tower' ;;
    8) printf '%s' 'Renaissance portrait medal becomes an elliptical civic forum, compressed arcades, a spiral ramp and a carved perimeter wall' ;;
    9) printf '%s' 'the dramatic Judith composition becomes intersecting blade-like roofs, a tense diagonal bridge and protected public chambers' ;;
    10) printf '%s' 'the lamentation group becomes a low field of fused vaulted rooms, eroded hollows, compressed passages and one rising lantern' ;;
    11) printf '%s' 'putto and dolphin spiral becomes a fluid helical promenade, porous water court, rounded tower pods and looping roof apertures' ;;
    12) printf '%s' 'the tall Saint Christopher figure becomes a monumental inhabited pier, vertical public hall, deep arch and cantilevered lookout' ;;
    13) printf '%s' 'the layered altarpiece becomes a dense architectural screen, nested chapels, pinnacled light wells and a deep central nave' ;;
    14) printf '%s' 'the Coatlicue mass becomes a symmetric earth-like megastructure, braided stair canyons, heavy stone towers and a dark central void' ;;
    15) printf '%s' 'the faun head becomes an abstract horned roofscape with curved galleries, eye-like courtyards and an asymmetric entrance cavern' ;;
  esac
}

prompt_for() {
  local number="$1" id title motif
  id="S-$(printf '%03d' "$number")"
  title="$(sculpture_name "$id")"
  motif="$(form_motif "$number")"
  printf '%s' "A single fused abstract building derived from the historical sculpture ${title}. Translate its form: ${motif}. Stable flat base; continuous inhabitable shell; arches, cavities, terraces, ramps, bridges and interior depth. Preserve weight, folds, erosion and material character. Remove recognizable faces, anatomy and literal statue parts. No isolated sculpture, human body, toy, stacked boxes or black. Natural daylight. Aged sculpture palette: limestone ivory, muted coral, amber sandstone, oxidized teal and violet-grey. Complex experimental but buildable architecture."
}

task_id_from() {
  jq -r '.result.task_id // .result.submission.task_id // .result.task.id // empty' "$1" 2>/dev/null || true
}

submit_preview_one() {
  local number="$1" id record task_id prompt
  id="S-$(printf '%03d' "$number")"
  record="$JOB_DIR/$id-preview-create.json"
  task_id="$(task_id_from "$record")"
  if [[ -n "$task_id" ]]; then
    printf '%s\tpreview\t%s\texisting\n' "$id" "$task_id"
    return 0
  fi
  prompt="$(prompt_for "$number")"
  if ! meshy text-to-3d create \
    --mode preview \
    --prompt "$prompt" \
    --model-type standard \
    --geometry-resolution standard \
    --target-formats glb \
    --async \
    --operation-id "goldenhouse-$id-sculpture-architecture-preview-v1" \
    --format json > "$record.tmp"; then
    mv "$record.tmp" "$JOB_DIR/$id-preview-create-error.json"
    return 1
  fi
  mv "$record.tmp" "$record"
  task_id="$(task_id_from "$record")"
  [[ -n "$task_id" ]] || return 1
  printf '%s\tpreview\t%s\tsubmitted\n' "$id" "$task_id"
}

wait_preview_one() {
  local number="$1" id create record task_id status
  id="S-$(printf '%03d' "$number")"
  create="$JOB_DIR/$id-preview-create.json"
  record="$JOB_DIR/$id-preview-result.json"
  if [[ -f "$record" ]]; then
    status="$(jq -r '.status // .result.task.status // empty' "$record" 2>/dev/null || true)"
    if [[ "$status" == "SUCCEEDED" ]]; then printf '%s\tpreview\tcomplete\n' "$id"; return 0; fi
  fi
  task_id="$(task_id_from "$create")"
  [[ -n "$task_id" ]] || return 1
  meshy text-to-3d wait "$task_id" --timeout 2400 --save-json "$record" --format json > "$JOB_DIR/$id-preview-wait.json" 2> "$JOB_DIR/$id-preview-progress.log"
  printf '%s\tpreview\tcomplete\n' "$id"
}

submit_refine_one() {
  local number="$1" id preview_create preview_task record task_id
  id="S-$(printf '%03d' "$number")"
  preview_create="$JOB_DIR/$id-preview-create.json"
  preview_task="$(task_id_from "$preview_create")"
  record="$JOB_DIR/$id-refine-create.json"
  task_id="$(task_id_from "$record")"
  if [[ -n "$task_id" ]]; then
    printf '%s\trefine\t%s\texisting\n' "$id" "$task_id"
    return 0
  fi
  [[ -n "$preview_task" ]] || return 1
  if ! meshy text-to-3d create \
    --mode refine \
    --preview-task-id "$preview_task" \
    --enable-pbr true \
    --texture-prompt "Aged limestone ivory, muted coral stone, amber sandstone, oxidized teal patina and soft violet-grey accents; natural daylight material response; no black surfaces." \
    --texture-resolution 2k \
    --remove-lighting true \
    --target-formats glb \
    --async \
    --operation-id "goldenhouse-$id-sculpture-architecture-refine-v1" \
    --format json > "$record.tmp"; then
    mv "$record.tmp" "$JOB_DIR/$id-refine-create-error.json"
    return 1
  fi
  mv "$record.tmp" "$record"
  task_id="$(task_id_from "$record")"
  [[ -n "$task_id" ]] || return 1
  printf '%s\trefine\t%s\tsubmitted\n' "$id" "$task_id"
}

wait_refine_one() {
  local number="$1" id create task_id output meta result raw raw_meta size
  id="S-$(printf '%03d' "$number")"
  create="$JOB_DIR/$id-refine-create.json"
  task_id="$(task_id_from "$create")"
  output="$OUTPUT_DIR/$id.glb"
  meta="$OUTPUT_DIR/${id}_meta.json"
  result="$JOB_DIR/$id-refine-result.json"
  raw="$JOB_DIR/$id-raw.glb"
  raw_meta="$JOB_DIR/$id-raw_meta.json"
  if [[ -s "$output" ]]; then
    size="$(stat -c %s "$output")"
    if (( size > 20000000 )); then
      npx -y @gltf-transform/cli optimize "$output" "$OUTPUT_DIR/$id.tmp.glb" \
        --compress draco \
        --simplify true \
        --simplify-ratio 0.12 \
        --simplify-error 0.001 \
        --texture-compress webp \
        --texture-size 1024 > "$JOB_DIR/$id-compress.log" 2>&1
      mv "$OUTPUT_DIR/$id.tmp.glb" "$output"
      rm -f "$JOB_DIR/$id-compress.log"
    fi
    printf '%s\trefine\tcomplete\t%s\n' "$id" "$(stat -c %s "$output")"
    return 0
  fi
  [[ -n "$task_id" ]] || return 1
  # Keep task JSON in the job journal. Download one raw model at a time,
  # optimise it for the browser, then remove the recoverable raw transfer.
  if [[ -s "$meta" && ! -s "$output" && ! -e "$result" ]]; then mv "$meta" "$result"; fi
  if [[ -e "$result" ]]; then
    meshy text-to-3d wait "$task_id" --timeout 2400 -o "$raw" --format json > "$JOB_DIR/$id-refine-wait.json" 2> "$JOB_DIR/$id-refine-progress.log"
  else
    meshy text-to-3d wait "$task_id" --timeout 2400 -o "$raw" --save-json "$result" --format json > "$JOB_DIR/$id-refine-wait.json" 2> "$JOB_DIR/$id-refine-progress.log"
  fi
  npx -y @gltf-transform/cli optimize "$raw" "$OUTPUT_DIR/$id.tmp.glb" \
    --compress draco \
    --simplify true \
    --simplify-ratio 0.12 \
    --simplify-error 0.001 \
    --texture-compress webp \
    --texture-size 1024 > "$JOB_DIR/$id-compress.log" 2>&1
  mv "$OUTPUT_DIR/$id.tmp.glb" "$output"
  if [[ -s "$raw_meta" ]]; then cp "$raw_meta" "$meta"; elif [[ -s "$result" ]]; then cp "$result" "$meta"; fi
  rm -f "$raw" "$raw_meta" "$JOB_DIR/$id-compress.log"
  printf '%s\trefine\tcomplete\t%s\n' "$id" "$(stat -c %s "$output")"
}

run_parallel() {
  local action="$1" concurrency="$2"
  seq 1 15 | xargs -n 1 -P "$concurrency" "$0" "$action"
}

case "${1:-all}" in
  submit-preview-one) submit_preview_one "$2" ;;
  wait-preview-one) wait_preview_one "$2" ;;
  submit-refine-one) submit_refine_one "$2" ;;
  wait-refine-one) wait_refine_one "$2" ;;
  submit-preview) run_parallel submit-preview-one 3 ;;
  wait-preview) run_parallel wait-preview-one 4 ;;
  submit-refine) run_parallel submit-refine-one 3 ;;
  wait-refine) run_parallel wait-refine-one 1 ;;
  all)
    "$0" submit-preview
    "$0" wait-preview
    "$0" submit-refine
    "$0" wait-refine
    ;;
  *)
    echo "Usage: $0 [all|submit-preview|wait-preview|submit-refine|wait-refine|*-one N]" >&2
    exit 2
    ;;
esac

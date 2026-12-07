#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK_DIR="$ROOT_DIR/.meshy-fusion-series"
SOURCE_DIR="$WORK_DIR/sources"
REF_DIR="$WORK_DIR/refs"
IMAGE_DIR="$WORK_DIR/image"
RAW_DIR="$WORK_DIR/models"
OUTPUT_DIR="$ROOT_DIR/dist/assets/generated/meshy/sculpture-fusion-series"
THUMB_DIR="$OUTPUT_DIR/thumbs"
MESHY_CONFIG_DIR="${MESHY_CONFIG_DIR:-/workspace/.meshy-config}"
NPM_CONFIG_CACHE="${NPM_CONFIG_CACHE:-/workspace/.npm-cache}"
MESHY_KEYRING="${MESHY_KEYRING:-file}"

export MESHY_CONFIG_DIR NPM_CONFIG_CACHE MESHY_KEYRING
mkdir -p "$SOURCE_DIR" "$REF_DIR" "$IMAGE_DIR" "$RAW_DIR" "$OUTPUT_DIR" "$THUMB_DIR"

meshy() { npx -y meshy-cli "$@"; }
gltf() { node /workspace/.npm-cache/_npx/a6797f7ff67bb1f2/node_modules/@gltf-transform/cli/bin/cli.js "$@"; }

sculpture_title() {
  jq -r --arg id "$1" '.records[] | select(.id==$id) | .title' "$ROOT_DIR/dist/data/sculptures.json"
}

prepare_source() {
  local number="$1" id source output
  id="S-$(printf '%03d' "$number")"
  source="$ROOT_DIR/dist/assets/sculpture/models-web/$id.glb"
  output="$SOURCE_DIR/$id.glb"
  [[ -s "$output" ]] && return 0
  gltf optimize "$source" "$output" \
    --compress false --simplify true --simplify-ratio 0.32 \
    --simplify-error 0.001 --texture-compress webp --texture-size 512 --palette false >/dev/null
}

process_one() {
  local work="$1" fid a b c title_a title_b title_c ref image_out image_meta image_task raw final temp prompt
  fid="F-$(printf '%02d' "$work")"
  a="$work"; b=$((work + 1)); c=$((work + 2))
  prepare_source "$a"; prepare_source "$b"; prepare_source "$c"
  title_a="$(sculpture_title "S-$(printf '%03d' "$a")")"
  title_b="$(sculpture_title "S-$(printf '%03d' "$b")")"
  title_c="$(sculpture_title "S-$(printf '%03d' "$c")")"
  ref="$REF_DIR/$fid-view-1.png"
  if [[ ! -s "$ref" ]]; then
    blender -b --factory-startup --python "$ROOT_DIR/scripts/render-sculpture-fusion-reference.py" -- \
      --inputs "$SOURCE_DIR/S-$(printf '%03d' "$a").glb" "$SOURCE_DIR/S-$(printf '%03d' "$b").glb" "$SOURCE_DIR/S-$(printf '%03d' "$c").glb" \
      --output-dir "$REF_DIR" --work "$work" --view-count 1 > "$WORK_DIR/$fid-blender.log" 2>&1
  fi

  image_out="$IMAGE_DIR/$fid-v3"
  image_meta="$image_out/meta.json"
  if [[ ! -s "$image_meta" ]] || [[ "$(jq -r '.task.status // empty' "$image_meta")" != "SUCCEEDED" ]]; then
    rm -rf "$image_out"; mkdir -p "$image_out"
    prompt="Transform this assembly made from the real historical sculpture 3D models '$title_a', '$title_b', and '$title_c' into one highly abstract inhabitable architectural sculpture in the spirit of a porous eroded megastructure. Preserve selected source motifs, carved contours, folds, perforations, erosion and material character, but completely dissolve every recognizable animal face, human face and anatomy. Convert the inherited motifs into several varied-height towers connected by flowing shells, walk-through arches, circular voids, cavities, ramps and bridges, with a stable continuous base. No literal animal, person, stacked boxes, isolated statue, text or black material. Warm limestone, pale sandstone and subtle cool grey-blue patina on a clean white studio background. Generate consistent multi-angle turnaround views of the exact same object."
    meshy image-to-image create \
      --ai-model gpt-image-2-5-flare --prompt "$prompt" --reference-image-urls "$ref" \
      --generate-multi-view true --remove-background true \
      --operation-id "goldenhouse-fusion-series-$fid-multiview-v3" \
      -o "$image_out" --timeout 1200 --format json > "$WORK_DIR/$fid-image.json"
  fi
  image_task="$(jq -r '.task.id' "$image_meta")"
  [[ -n "$image_task" && "$image_task" != "null" ]] || { echo "$fid missing image task" >&2; return 1; }

  final="$OUTPUT_DIR/$fid.glb"
  if [[ ! -s "$final" ]]; then
    raw="$RAW_DIR/$fid-v3"
    if [[ ! -s "$raw/model.glb" ]]; then
      rm -rf "$raw"; mkdir -p "$raw"
      meshy multi-image-to-3d create \
        --input-task-id "$image_task" --should-texture true --texture-model meshy-7 \
        --enable-pbr true \
        --texture-prompt "Preserve the inherited historical sculpture material: warm limestone, pale sandstone, subtle cool grey-blue patina and small terracotta traces. Natural aged variation, no black surfaces, no bright artificial colours, no text." \
        --texture-resolution 2k --remove-lighting true --target-formats glb \
        --operation-id "goldenhouse-fusion-series-$fid-3d-v3" \
        -o "$raw" --timeout 1800 --format json > "$WORK_DIR/$fid-model.json"
    fi
    temp="$OUTPUT_DIR/$fid.tmp.glb"
    gltf optimize "$raw/model.glb" "$temp" \
      --compress draco --simplify true --simplify-ratio 0.15 --simplify-error 0.001 \
      --texture-compress webp --texture-size 1024 >/dev/null
    mv "$temp" "$final"
    cp "$raw/thumbnail.png" "$THUMB_DIR/$fid.png"
    cp "$raw/meta.json" "$OUTPUT_DIR/${fid}_meta.json"
    rm -rf "$raw"
  fi
  printf '%s\tready\t%s\t%s + %s + %s\n' "$fid" "$(stat -c %s "$final")" "$a" "$b" "$c"
}

export -f process_one prepare_source sculpture_title meshy gltf
export ROOT_DIR WORK_DIR SOURCE_DIR REF_DIR IMAGE_DIR RAW_DIR OUTPUT_DIR THUMB_DIR MESHY_CONFIG_DIR NPM_CONFIG_CACHE MESHY_KEYRING

case "${1:-all}" in
  one) process_one "$2" ;;
  all) seq 2 15 | xargs -n 1 -P 2 "$0" one ;;
  *) echo "Usage: $0 [all|one N]" >&2; exit 2 ;;
esac

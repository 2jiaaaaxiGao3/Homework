#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="$ROOT_DIR/dist/assets/sculpture/models-web"
OUTPUT_DIR="$ROOT_DIR/artifacts/sculpture/models-blender"
NPM_CONFIG_CACHE="${NPM_CONFIG_CACHE:-/workspace/.npm-cache}"
export NPM_CONFIG_CACHE
mkdir -p "$OUTPUT_DIR"

for number in "$@"; do
  id="S-$(printf '%03d' "$number")"
  source="$SOURCE_DIR/$id.glb"
  output="$OUTPUT_DIR/$id.glb"
  if [[ -s "$output" ]]; then
    printf '%s\texisting\n' "$id"
    continue
  fi
  npx -y @gltf-transform/cli optimize "$source" "$output" \
    --compress false \
    --simplify false \
    --texture-compress false \
    --texture-size 256 \
    --palette false >/dev/null
  printf '%s\tprepared\t%s\n' "$id" "$(stat -c %s "$output")"
done

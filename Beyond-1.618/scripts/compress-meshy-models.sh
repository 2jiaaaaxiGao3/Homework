#!/usr/bin/env bash

set -uo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="$ROOT_DIR/artifacts/sculpture/models-meshy"
OUTPUT_DIR="$ROOT_DIR/dist/assets/sculpture/models-web"
NPM_CONFIG_CACHE="${NPM_CONFIG_CACHE:-/workspace/.npm-cache}"

export NPM_CONFIG_CACHE
mkdir -p "$OUTPUT_DIR"

compress_one() {
  local number="$1" id source output
  id="S-$(printf '%03d' "$number")"
  source="$SOURCE_DIR/$id.glb"
  output="$OUTPUT_DIR/$id.glb"

  if [[ ! -s "$source" ]]; then
    printf '%s\tmissing-source\n' "$id" >&2
    return 1
  fi
  if [[ -s "$output" ]]; then
    printf '%s\texisting\t%s\n' "$id" "$(stat -c %s "$output")"
    return 0
  fi

  if npx -y @gltf-transform/cli optimize "$source" "$OUTPUT_DIR/$id.tmp.glb" \
    --compress draco \
    --simplify true \
    --simplify-ratio 0.08 \
    --simplify-error 0.001 \
    --texture-compress webp \
    --texture-size 1024 > "$OUTPUT_DIR/$id.log" 2>&1; then
    mv "$OUTPUT_DIR/$id.tmp.glb" "$output"
    rm -f "$OUTPUT_DIR/$id.log"
    printf '%s\tcomplete\t%s\n' "$id" "$(stat -c %s "$output")"
  else
    rm -f "$OUTPUT_DIR/$id.tmp.glb"
    printf '%s\tcompression-failed\n' "$id" >&2
    return 1
  fi
}

case "${1:-all}" in
  one)
    compress_one "$2"
    ;;
  all)
    seq 1 50 | xargs -n 1 -P 4 "$0" one
    ;;
  *)
    echo "Usage: $0 [all|one N]" >&2
    exit 2
    ;;
esac

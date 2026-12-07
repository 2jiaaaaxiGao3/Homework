# Processing and generation scripts

The scripts document the live data-to-architecture process.

## Dataset preparation

- `build-artwork-corpus.mjs`: builds the 300-work artwork corpus
- `fetch-corpus-images.mjs`: downloads public-domain artwork images
- `build-sculpture-dataset.mjs`: builds and normalises sculpture records

## Sculpture-to-3D generation

- `meshy-generate-first50.sh`: generates the first 50 sculpture assets
- `meshy-generate-sculpture-architecture15.sh`: creates 15 architectural studies
- `meshy-generate-sculpture-fusion-series.sh`: creates the fusion series

## Blender and rendering

- `blender_fuse.py`: deforms and fuses sculpture fragments
- `blender_bridge.py`: local Blender processing bridge
- `prepare-blender-models.sh`: prepares model inputs
- `compress-meshy-models.sh`: compresses generated GLB assets
- `render_glb_preview.py`: renders model previews
- `render_glb_turntable.py`: renders turntable sequences
- `render-sculpture-fusion-reference.py`: renders the fusion reference model

Service credentials are intentionally excluded. Supply any required API key
through an environment variable rather than adding it to source control.


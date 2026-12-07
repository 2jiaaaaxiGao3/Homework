# Beyond 1.618

**From Golden-Ratio Painting Analysis to Sculpture-Derived Architecture**

Beyond 1.618 is an interactive research project that translates compositional
relationships from public-domain paintings into architectural components. The
components are matched with a historical sculpture corpus, transformed into
three-dimensional fragments, and fused into inhabitable spatial structures.

## Live project

https://beyond-1618-lab.goldenhouse2.chatgpt.site/lab

## Three-minute process film

https://youtu.be/lmvep5BkoDM?is=ifMfDBP97jH-mXKn

## Research workflow

1. Scrape and normalise 300 public-domain artwork records.
2. Extract golden-ratio divisions, focal anchors, contours, curvature and
   directional movement.
3. Blend two or three artworks into a synthetic composition DNA.
4. Translate the DNA into eight architectural component families.
5. Search 340 historical sculpture records by period, material and morphology.
6. Convert selected sculpture samples into 3D assets.
7. Scale, rotate, deform and fuse the fragments into sculpture-derived
   architecture.
8. Explore the results through rotatable models, first-person navigation and a
   collective architectural atlas with live generative sound.

## Repository structure

```text
Beyond-1.618/
├── website/   Static HTML, CSS and JavaScript interface source
├── scripts/   Dataset, Meshy, Blender and rendering workflows
└── data/      Dataset documentation and public archive link
```

## Dataset scale

- 300 public-domain artwork records
- 340 historical sculpture records
- 50 selected sculpture-to-3D assets
- 15 sculpture-derived architectural prototypes

The complete image, metadata and 3D-model folders are distributed separately
through the public OneDrive archive because they are too large for the source
repository.

## Eight component families

1. Continuous paths and ramps
2. Layered slabs and platforms
3. Columns and structural cores
4. Walls and facades
5. Roofs and canopies
6. Rooms and public volumes
7. Trusses, bridges and cantilevers
8. Material and transparency systems

## Main technologies

- HTML, CSS and JavaScript
- Canvas and WebGL / Three.js
- Node.js data-processing scripts
- Blender Python workflows
- Meshy image-to-3D generation workflows

## Running the interface

The repository documents the source code and generation methods. Large image
and model assets are stored in the public dataset archive, so the live Site is
the complete working version. After downloading the OneDrive archive, place
the `assets` directory inside `website/` and serve the directory through a
local HTTP server.

Example:

```bash
cd website
python3 -m http.server 8000
```

Then open `http://localhost:8000/lab.html`.

## Public dataset

The complete public dataset archive is available on OneDrive:

https://1drv.ms/u/c/cc7e3ca210bb188c/IQAjjZWUJHjrSJ61HkG3lOLhAcN1aa0wr831ZLVtyxb1s-s?e=tZdtIJ

A GitHub Release mirror is also available for direct download:

https://github.com/2jiaaaaxiGao3/Homework/releases/tag/dataset-v1

## Notes

API credentials are not stored in this repository. Generation scripts expect
service credentials to be supplied through environment variables where
required.


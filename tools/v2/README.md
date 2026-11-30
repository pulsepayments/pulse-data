# v2 asset tools

Sources for the generated files in `assets/v2/`. Not deployed.

- `gen-images.py`: builds `mosaic.webp` (64 fisheye-style tiles cut from the founder's eight frames), the detail crops used in the industry tabs, and `pulse-logo-dark.png`. Run from the repo root: `python3 tools/v2/gen-images.py`.
- `prep.mjs` + `globe-src.js`: the network globe. `prep.mjs` simplifies Natural Earth country shapes (world-atlas, public domain) and tags Africa, India, Asia and Russia; `globe-src.js` draws them. Rebuild in a scratch folder:

```bash
npm i d3-geo@3.1.1 topojson-client@3.1.0 topojson-simplify@3.0.3 world-atlas@2.0.2 world-countries@5.1.0 esbuild@0.24.0
node prep.mjs 0.08
npx esbuild globe-src.js --bundle --minify --format=iife --legal-comments=none --outfile=assets/v2/globe.js
```

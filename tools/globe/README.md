# Network globe

Source for `assets/globe.js`. Not deployed. `prep.mjs` simplifies Natural Earth country shapes (world-atlas, public domain) and tags the partner regions; `globe-src.js` draws them. Copy both into a scratch folder, then:

```bash
npm i d3-geo@3.1.1 topojson-client@3.1.0 topojson-simplify@3.0.3 world-atlas@2.0.2 world-countries@5.1.0 esbuild@0.24.0
node prep.mjs 0.08
npx esbuild globe-src.js --bundle --minify --format=iife --legal-comments=none --outfile=globe.js
```

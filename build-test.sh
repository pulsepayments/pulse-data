#!/bin/sh
# Builds the test site into dist-test/: v2.html becomes the homepage, alongside the sub-pages.
# Internal files (.claude/, PRODUCT.md, DESIGN.md, docs/, tools/, .impeccable/) never go live.
set -e
rm -rf dist-test
mkdir -p dist-test/assets/v2
cp v2.html dist-test/index.html
cp labs.html sellers.html favicon.svg styles.css v2.css main.js v2.js dist-test/
cp assets/*.webp assets/*.png dist-test/assets/
cp assets/v2/mosaic.webp assets/v2/globe.js dist-test/assets/v2/
# Same security headers as the live site, plus noindex so search engines skip the test copy.
cp _headers dist-test/_headers
printf '  X-Robots-Tag: noindex, nofollow\n' >> dist-test/_headers

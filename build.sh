#!/bin/sh
# Copies only the public website files into dist/ for Cloudflare Pages.
# Internal files (.claude/, PRODUCT.md, DESIGN.md, docs/, .impeccable/) never go live.
set -e
rm -rf dist
mkdir -p dist/assets
cp index.html v2.html labs.html sellers.html favicon.svg styles.css v2.css main.js v2.js _headers dist/
cp assets/*.webp assets/*.png dist/assets/
mkdir -p dist/assets/v2
cp assets/v2/*.webp assets/v2/*.png assets/v2/globe.js dist/assets/v2/

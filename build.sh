#!/bin/sh
# Copies only the public website files into dist/ for Cloudflare Pages.
# Internal files (.claude/, PRODUCT.md, DESIGN.md, docs/, .impeccable/) never go live.
set -e
rm -rf dist
mkdir -p dist/assets/logos
cp index.html research.html labs.html sellers.html favicon.svg site.css site.js lab.js tunnel.js theme.js styles.css main.js _headers dist/
cp assets/*.webp assets/*.png assets/*.js dist/assets/
cp assets/logos/*.svg dist/assets/logos/

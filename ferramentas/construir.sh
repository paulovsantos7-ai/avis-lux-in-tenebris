#!/bin/bash
# Gera avis.js. NODE_MODULES deve apontar para uma pasta com three e esbuild.
: "${NODE_MODULES:?defina NODE_MODULES}"; cd "$(dirname "$0")/.." && NODE_PATH="$NODE_MODULES" "$NODE_MODULES/.bin/esbuild" src/atos.js --bundle --minify --format=esm --target=es2022 --outfile=avis.js --legal-comments=none

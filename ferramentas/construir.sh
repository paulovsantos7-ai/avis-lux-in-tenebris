#!/bin/bash
# Gera avis.js; com o argumento "natalis", gera só a edição de Natal (natalis/). NODE_MODULES deve apontar para uma pasta com three e esbuild.
: "${NODE_MODULES:?defina NODE_MODULES}"; cd "$(dirname "$0")/.." || exit 1
gerar() { NODE_PATH="$NODE_MODULES" "$NODE_MODULES/.bin/esbuild" src/atos.js --bundle --minify --format=esm --target=es2022 --define:NATALIS="$1" --outfile="$2" --legal-comments=none; }
if [ "$1" = natalis ]; then gerar true natalis/natalis.js && python3 ferramentas/natalis.py; else gerar false avis.js; fi

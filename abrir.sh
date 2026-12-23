#!/bin/bash
# Serve a experiência só neste computador e abre o navegador.
cd "$(dirname "$0")" || exit 1; P="${1:-8790}"
(sleep 1; xdg-open "http://127.0.0.1:$P/") & exec python3 -m http.server "$P" --bind 127.0.0.1

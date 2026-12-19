#!/bin/bash
# Uso: ./video.sh voz|hacer|cerrar videos/<tema> ...   (Mac o Windows con Git Bash)
D="$(cd "$(dirname "$0")" && pwd)"; H="$D/.herramientas"
if [ -e "$H/py/Scripts/python.exe" ]; then PY="$H/py/Scripts/python.exe"; export PATH="$H/bin:$H/node:$PATH"
else PY="$H/py/bin/python"; export PATH="$H/bin:$H/node/bin:$PATH"; fi
exec "$PY" "$D/motor/$1.py" "${@:2}"

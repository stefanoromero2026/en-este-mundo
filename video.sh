#!/bin/bash
# Uso: ./video.sh voz|hacer|cerrar videos/<tema> ...
D="$(cd "$(dirname "$0")" && pwd)"; H="$D/.herramientas"
export PATH="$H/bin:$H/node/bin:$PATH"
exec "$H/py/bin/python" "$D/motor/$1.py" "${@:2}"

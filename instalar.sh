#!/bin/bash
# Instala todo lo que necesita el motor, SOLO dentro de esta carpeta (no pide contraseña).
set -e
cd "$(dirname "$0")"
H="$PWD/.herramientas"; mkdir -p "$H/bin"
if [ "$(uname -m)" = "arm64" ]; then NA=arm64; UA=aarch64; else NA=x64; UA=x86_64; fi
echo "1/5 Instalando Node..."
if [ ! -x "$H/node/bin/node" ]; then
  F=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep -o "node-v[0-9.]*-darwin-$NA.tar.gz" | head -1)
  curl -fsSL "https://nodejs.org/dist/latest-v22.x/$F" | tar xz -C "$H"; rm -rf "$H/node"; mv "$H/${F%.tar.gz}" "$H/node"
fi
export PATH="$H/bin:$H/node/bin:$PATH"
echo "2/5 Instalando el motor 3D..."
npm install --no-audit --no-fund --loglevel=error
ln -sf "$PWD/node_modules/ffmpeg-static/ffmpeg" "$H/bin/ffmpeg"
echo "3/5 Instalando el grabador de video..."
[ -d "$H/chrome" ] || npx --yes @puppeteer/browsers install chrome-headless-shell@stable --path "$H/chrome" >/dev/null
echo "4/5 Instalando Python..."
[ -x "$H/uv" ] || curl -fsSL "https://github.com/astral-sh/uv/releases/latest/download/uv-$UA-apple-darwin.tar.gz" | tar xz -C "$H" --strip-components 1
[ -x "$H/py/bin/python" ] || "$H/uv" venv -q --python 3.12 "$H/py"
"$H/uv" pip install -q --python "$H/py/bin/python" faster-whisper numpy pillow edge-tts
echo "5/5 Bajando el modelo que entiende la voz..."
"$H/py/bin/python" -c "from faster_whisper import WhisperModel; WhisperModel('small',compute_type='int8')"
chmod +x video.sh
echo ""
echo "✅ LISTO: el motor En este mundo quedó instalado."

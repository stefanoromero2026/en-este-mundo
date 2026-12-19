#!/bin/bash
# Instala todo lo que necesita el motor, SOLO dentro de esta carpeta (no pide contraseña).
# Funciona en Mac (Terminal) y en Windows (Git Bash, el que usa Claude Code).
set -e
cd "$(dirname "$0")"
H="$PWD/.herramientas"; mkdir -p "$H/bin"
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) WIN=1 ;; *) WIN=0 ;; esac
descomprime() { if [ $WIN = 1 ]; then powershell -NoProfile -Command "Expand-Archive -Force -LiteralPath '$(cygpath -w "$1")' -DestinationPath '$(cygpath -w "$2")'"; else tar xzf "$1" -C "$2"; fi; }
if [ $WIN = 1 ]; then NODE_ARCH="win-x64"; NODE_EXT=zip; UV_FILE="uv-x86_64-pc-windows-msvc.zip"; NODE_DIR="$H/node"; PY="$H/py/Scripts/python.exe"
elif [ "$(uname -m)" = "arm64" ]; then NODE_ARCH="darwin-arm64"; NODE_EXT=tar.gz; UV_FILE="uv-aarch64-apple-darwin.tar.gz"; NODE_DIR="$H/node/bin"; PY="$H/py/bin/python"
else NODE_ARCH="darwin-x64"; NODE_EXT=tar.gz; UV_FILE="uv-x86_64-apple-darwin.tar.gz"; NODE_DIR="$H/node/bin"; PY="$H/py/bin/python"; fi

echo "1/5 Instalando Node..."
if [ ! -e "$NODE_DIR/node" ] && [ ! -e "$NODE_DIR/node.exe" ]; then
  F=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep -o "node-v[0-9.]*-$NODE_ARCH.$NODE_EXT" | head -1)
  curl -fsSL -o "$H/node.$NODE_EXT" "https://nodejs.org/dist/latest-v22.x/$F"
  descomprime "$H/node.$NODE_EXT" "$H"; rm -rf "$H/node"; mv "$H/${F%.$NODE_EXT}" "$H/node"; rm -f "$H/node.$NODE_EXT"
fi
export PATH="$H/bin:$NODE_DIR:$PATH"

echo "2/5 Instalando el motor 3D..."
npm install --no-audit --no-fund --loglevel=error
if [ $WIN = 1 ]; then cp -f node_modules/ffmpeg-static/ffmpeg.exe "$H/bin/ffmpeg.exe"; else ln -sf "$PWD/node_modules/ffmpeg-static/ffmpeg" "$H/bin/ffmpeg"; fi

echo "3/5 Instalando el grabador de video..."
[ -d "$H/chrome" ] || npx --yes @puppeteer/browsers install chrome-headless-shell@stable --path "$H/chrome" >/dev/null

echo "4/5 Instalando Python..."
if [ ! -e "$H/uv" ] && [ ! -e "$H/uv.exe" ]; then
  curl -fsSL -o "$H/$UV_FILE" "https://github.com/astral-sh/uv/releases/latest/download/$UV_FILE"
  if [ $WIN = 1 ]; then descomprime "$H/$UV_FILE" "$H"; else tar xzf "$H/$UV_FILE" -C "$H" --strip-components 1; fi
  rm -f "$H/$UV_FILE"
fi
UV="$H/uv"; [ $WIN = 1 ] && UV="$H/uv.exe"
[ -e "$PY" ] || "$UV" venv -q --python 3.12 "$H/py"
"$UV" pip install -q --python "$PY" faster-whisper numpy pillow edge-tts

echo "5/5 Bajando el modelo que entiende la voz..."
"$PY" -c "from faster_whisper import WhisperModel; WhisperModel('small',compute_type='int8')"
chmod +x video.sh 2>/dev/null || true
echo ""
echo "✅ LISTO: el motor En este mundo quedó instalado."

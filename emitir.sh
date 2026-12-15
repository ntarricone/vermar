#!/usr/bin/env bash
# Vermar — emisor RTSP (Tapo C320WS) -> YouTube Live, con reconexión.
#
# Uso: crea .env.local junto a este script (nunca se sube al repo) con:
#   RTSP_URL="rtsp://USUARIO:CLAVE@192.168.1.14:554/stream1"
#   YOUTUBE_STREAM_KEY="xxxx-xxxx-xxxx-xxxx"   # clave de YouTube Studio, no compartir
# y ejecuta:  ./emitir.sh        (Ctrl+C para parar del todo)
#
# También acepta esas variables exportadas en el entorno.
# Opcionales: BITRATE=3500k WIDTH=1280 HEIGHT=720 FPS=15 PRESET=superfast
#             YOUTUBE_RTMP_HOST=x.rtmp.youtube.com
#             CROP="crop=1706:960:427:240"  recorte digital sobre 2560x1440
#             LOGO="/ruta/logo.png"  OVERLAY_TEXT="..."  (vacío: nada sobre la cámara)
#
# Valores por defecto aprendidos en la primera emisión real (2026-12-15):
# 1080p/6000k saturaba la subida y YouTube avisaba de búfer; 720p/3500k fluido.
# Sin audio de la cámara (privacidad): pista muda, que YouTube exige.
# Ojo: cada emisión nueva en YouTube trae «Permitir inserción» desactivado;
# hay que activarlo en Studio una vez por emisión para que se vea en vermar.live.
set -u
cd "$(dirname "$0")"
[ -f .env.local ] && set -a && . ./.env.local && set +a

: "${RTSP_URL:?Falta RTSP_URL en .env.local, p. ej. rtsp://USUARIO:CLAVE@192.168.1.14:554/stream1}"
: "${YOUTUBE_STREAM_KEY:?Falta YOUTUBE_STREAM_KEY en .env.local (YouTube Studio > Crear > Emitir en directo)}"

CROP="${CROP:-}"; LOGO="${LOGO:-}"; OVERLAY_TEXT="${OVERLAY_TEXT:-}"
FONT="${FONT:-/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf}"
BITRATE="${BITRATE:-3500k}"; FPS="${FPS:-15}"
WIDTH="${WIDTH:-1280}"; HEIGHT="${HEIGHT:-720}"; PRESET="${PRESET:-superfast}"
RTMP_URL="rtmp://${YOUTUBE_RTMP_HOST:-x.rtmp.youtube.com}/live2/${YOUTUBE_STREAM_KEY}"

command -v ffmpeg >/dev/null || { echo "Instala ffmpeg primero (sudo apt install ffmpeg)"; exit 1; }

VF=""
[ -n "$CROP" ] && VF="${CROP},"
VF="${VF}scale=${WIDTH}:${HEIGHT}:flags=lanczos,fps=${FPS},format=yuv420p"
if [ -n "$OVERLAY_TEXT" ] && [ -f "$FONT" ]; then
  VF="${VF},drawtext=fontfile=${FONT}:text='${OVERLAY_TEXT}  %{localtime\:%H.%M}':fontsize=28:fontcolor=white:borderw=2:bordercolor=black@0.6:x=24:y=20"
fi

INPUTS=(-rtsp_transport tcp -timeout 10000000 -i "$RTSP_URL" -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100)
if [ -n "$LOGO" ] && [ -f "$LOGO" ]; then
  INPUTS+=(-i "$LOGO")
  FILTER="[0:v]${VF}[base];[2:v]scale=220:-1[logo];[base][logo]overlay=W-w-24:H-h-24[v]"
  MAP=(-filter_complex "$FILTER" -map "[v]" -map 1:a)
else
  MAP=(-vf "$VF" -map 0:v -map 1:a)
fi

# Ctrl+C para del todo; sin esto el bucle relanzaría ffmpeg al instante.
trap 'echo; echo "Vermar: emisión parada."; exit 0' INT TERM

echo "Vermar: emitiendo ${WIDTH}x${HEIGHT} a ${BITRATE} (Ctrl+C para parar). Sin audio de cámara."
echo "Recuerda: activa «Permitir inserción» en esta emisión en YouTube Studio."
delay=5
while true; do
  started=$(date +%s)
  ffmpeg -hide_banner -loglevel warning \
    "${INPUTS[@]}" "${MAP[@]}" \
    -c:v libx264 -preset "$PRESET" -b:v "$BITRATE" -maxrate "$BITRATE" -bufsize 7000k \
    -g $((FPS * 2)) -keyint_min $((FPS * 2)) -sc_threshold 0 \
    -c:a aac -b:a 128k -ar 44100 \
    -f flv "$RTMP_URL"
  # Si emitió un buen rato, el próximo corte empieza con espera corta.
  [ $(( $(date +%s) - started )) -gt 120 ] && delay=5
  echo "Vermar: la emisión se cortó, reintentando en ${delay} s…"
  sleep "$delay"
  delay=$(( delay * 2 )); [ "$delay" -gt 60 ] && delay=60
done

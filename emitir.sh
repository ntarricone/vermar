#!/usr/bin/env bash
# Vermar — emisor RTSP (Tapo C320WS) -> YouTube Live, 24/7 con reconexión.
#
# Uso (sin secretos en el repo: todo por variables de entorno):
#   export RTSP_URL="rtsp://USUARIO:CLAVE@192.168.1.50:554/stream1"
#   export YOUTUBE_STREAM_KEY="xxxx-xxxx-xxxx-xxxx"   # clave de YouTube Studio, no compartir
#   ./emitir.sh
#
# Opcionales:
#   CROP="crop=1706:960:427:240"   recorte digital (ancho:alto:x:y sobre 2560x1440)
#   LOGO="/ruta/logo.png"          logo PNG con transparencia, esquina inferior derecha
#   OVERLAY_TEXT="Vermar · La Herradura"   texto + hora arriba a la izquierda (sin logo si vacío)
#   FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
#   BITRATE="4500k"  FPS="25"  WIDTH="1920"  HEIGHT="1080"
#
# Sin audio de la cámara (privacidad): se manda pista muda, que YouTube exige.
set -u

: "${RTSP_URL:?Falta RTSP_URL, p. ej. rtsp://USUARIO:CLAVE@192.168.1.50:554/stream1}"
: "${YOUTUBE_STREAM_KEY:?Falta YOUTUBE_STREAM_KEY (YouTube Studio > Crear > Emitir en directo)}"

CROP="${CROP:-}"
LOGO="${LOGO:-}"
OVERLAY_TEXT="${OVERLAY_TEXT:-Vermar}"
FONT="${FONT:-/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf}"
BITRATE="${BITRATE:-4500k}"
FPS="${FPS:-25}"
WIDTH="${WIDTH:-1920}"
HEIGHT="${HEIGHT:-1080}"
RTMP_URL="rtmp://a.rtmp.youtube.com/live2/${YOUTUBE_STREAM_KEY}"

command -v ffmpeg >/dev/null || { echo "Instala ffmpeg primero (sudo apt install ffmpeg)"; exit 1; }

# Cadena de filtros de vídeo: [recorte] -> escala -> [texto/hora] -> [logo]
VF=""
[ -n "$CROP" ] && VF="${CROP},"
VF="${VF}scale=${WIDTH}:${HEIGHT}:flags=lanczos,fps=${FPS},format=yuv420p"
if [ -n "$OVERLAY_TEXT" ] && [ -f "$FONT" ]; then
  VF="${VF},drawtext=fontfile=${FONT}:text='${OVERLAY_TEXT}  %{localtime\:%H.%M}':fontsize=34:fontcolor=white:borderw=2:bordercolor=black@0.6:x=24:y=20"
fi

INPUTS=(-rtsp_transport tcp -i "$RTSP_URL" -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100)
if [ -n "$LOGO" ] && [ -f "$LOGO" ]; then
  INPUTS+=(-i "$LOGO")
  FILTER="[0:v]${VF}[base];[2:v]scale=220:-1[logo];[base][logo]overlay=W-w-24:H-h-24[v]"
  MAP=(-filter_complex "$FILTER" -map "[v]" -map 1:a)
else
  MAP=(-vf "$VF" -map 0:v -map 1:a)
fi

echo "Vermar: emitiendo a YouTube Live (Ctrl+C para parar). Sin audio de cámara."
while true; do
  ffmpeg -hide_banner -loglevel warning \
    "${INPUTS[@]}" \
    "${MAP[@]}" \
    -c:v libx264 -preset veryfast -b:v "$BITRATE" -maxrate "$BITRATE" -bufsize 9000k \
    -g $((FPS * 2)) -keyint_min $((FPS * 2)) -sc_threshold 0 \
    -c:a aac -b:a 128k -ar 44100 \
    -f flv "$RTMP_URL"
  echo "Vermar: la emisión se cortó, reintentando en 10 s…"
  sleep 10
done

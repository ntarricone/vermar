#!/usr/bin/env bash
# Vermar — emisor de UNA cámara en el servidor central. Lo lanza systemd:
#   systemctl start vermar-cam@la-herradura
# Lee /etc/vermar/<slug>.env (fuera del repo, con los secretos, chmod 600):
#   RTSP_URL="rtsp://USUARIO:CLAVE@10.8.0.2:554/stream2"   (IP del túnel WireGuard/Tailscale)
#   YOUTUBE_STREAM_KEY="xxxx-xxxx-xxxx-xxxx"
# Opcionales: MODO=copy|transcode (def. copy), BITRATE=1500k, WIDTH=1280, HEIGHT=720,
#   FPS=25, CROP="crop=...", LOGO=/etc/vermar/logo.png, OVERLAY_TEXT="Vermar · La Herradura",
#   HORAS="7-21" (emitir solo de día; vacío = 24/7)
#
# MODO=copy: no recodifica (CPU casi cero, escala a 29 cámaras en un CX22).
#   Usa stream2 de la Tapo (720p aprox.) y deja el bitrate que dé la cámara.
#   Sin recorte ni overlay: si los necesitas, MODO=transcode (CPU por cámara).
set -u
SLUG="${1:?Uso: vermar-emitir.sh <slug>}"
ENV_FILE="/etc/vermar/${SLUG}.env"
[ -f "$ENV_FILE" ] || { echo "Falta $ENV_FILE"; exit 1; }
set -a; . "$ENV_FILE"; set +a
: "${RTSP_URL:?Falta RTSP_URL en $ENV_FILE}"
: "${YOUTUBE_STREAM_KEY:?Falta YOUTUBE_STREAM_KEY en $ENV_FILE}"
MODO="${MODO:-copy}"; BITRATE="${BITRATE:-1500k}"; FPS="${FPS:-25}"
WIDTH="${WIDTH:-1280}"; HEIGHT="${HEIGHT:-720}"; CROP="${CROP:-}"; LOGO="${LOGO:-}"
OVERLAY_TEXT="${OVERLAY_TEXT:-Vermar}"; HORAS="${HORAS:-}"
FONT="${FONT:-/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf}"
RTMP_URL="rtmp://a.rtmp.youtube.com/live2/${YOUTUBE_STREAM_KEY}"

# Emisión diurna opcional: fuera de horario, dormir hasta la hora de arranque.
if [ -n "$HORAS" ]; then
  INI="${HORAS%-*}"; FIN="${HORAS#*-}"; HORA=$(date +%H | sed 's/^0//'); HORA="${HORA:-0}"
  if [ "$HORA" -lt "$INI" ] || [ "$HORA" -ge "$FIN" ]; then
    echo "Vermar $SLUG: fuera de horario ($HORAS), esperando…"; sleep 900; exit 0
  fi
fi

INPUTS=(-rtsp_transport tcp -timeout 15000000 -i "$RTSP_URL"
        -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100)
if [ "$MODO" = "copy" ]; then
  # Sin audio de cámara (privacidad): pista muda. Vídeo tal cual viene (H.264).
  exec ffmpeg -hide_banner -loglevel warning "${INPUTS[@]}" \
    -map 0:v -map 1:a -c:v copy -c:a aac -b:a 64k -ar 44100 \
    -f flv "$RTMP_URL"
else
  VF=""; [ -n "$CROP" ] && VF="${CROP},"
  VF="${VF}scale=${WIDTH}:${HEIGHT}:flags=lanczos,fps=${FPS},format=yuv420p"
  if [ -n "$OVERLAY_TEXT" ] && [ -f "$FONT" ]; then
    VF="${VF},drawtext=fontfile=${FONT}:text='${OVERLAY_TEXT}  %{localtime\:%H.%M}':fontsize=28:fontcolor=white:borderw=2:bordercolor=black@0.6:x=20:y=16"
  fi
  if [ -n "$LOGO" ] && [ -f "$LOGO" ]; then
    INPUTS+=(-i "$LOGO")
    exec ffmpeg -hide_banner -loglevel warning "${INPUTS[@]}" \
      -filter_complex "[0:v]${VF}[base];[2:v]scale=180:-1[logo];[base][logo]overlay=W-w-20:H-h-20[v]" \
      -map "[v]" -map 1:a -c:v libx264 -preset veryfast -b:v "$BITRATE" \
      -maxrate "$BITRATE" -bufsize 3000k -g $((FPS * 2)) -sc_threshold 0 \
      -c:a aac -b:a 64k -ar 44100 -f flv "$RTMP_URL"
  else
    exec ffmpeg -hide_banner -loglevel warning "${INPUTS[@]}" \
      -vf "$VF" -map 0:v -map 1:a -c:v libx264 -preset veryfast -b:v "$BITRATE" \
      -maxrate "$BITRATE" -bufsize 3000k -g $((FPS * 2)) -sc_threshold 0 \
      -c:a aac -b:a 64k -ar 44100 -f flv "$RTMP_URL"
  fi
fi

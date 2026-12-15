#!/usr/bin/env bash
# Vermar — vigilante de la cámara: latido + alerta solo cuando cambia el estado.
#
# Cada minuto comprueba: 1) ffmpeg emitiendo, 2) la Tapo responde por RTSP.
# No depende de YouTube ni de screenshots: si mañana el destino es servidor
# propio, esto sigue valiendo igual.
#
# Uso: ./vigilar.sh            (bucle; Ctrl+C para parar)
#      ./vigilar.sh --una-vez  (una comprobación y sale; para cron/pruebas)
#
# Configuración en .env.local (junto a este script, nunca en el repo):
#   RTSP_URL="rtsp://USUARIO:CLAVE@192.168.1.14:554/stream1"
#   ALERT_WEBHOOK="https://ntfy.sh/tu-tema-secreto"   # opcional: aviso al móvil con la app ntfy
#   HEARTBEAT_URL="https://hc-ping.com/xxxx"          # opcional: healthchecks.io avisa si ESTE script muere
#   CAMARA_NOMBRE="La Herradura (casa)"
set -u
cd "$(dirname "$0")"
[ -f .env.local ] && set -a && . ./.env.local && set +a

CAMARA_NOMBRE="${CAMARA_NOMBRE:-La Herradura}"
INTERVALO="${INTERVALO:-60}"
ESTADO_FILE=".vigilar-estado"
LOG_FILE="vigilar.log"

avisar() {  # $1 = título, $2 = mensaje
  echo "[$(date '+%F %T')] $1 — $2" | tee -a "$LOG_FILE"
  command -v notify-send >/dev/null && notify-send "Vermar · $CAMARA_NOMBRE" "$1: $2" 2>/dev/null
  if [ -n "${ALERT_WEBHOOK:-}" ]; then
    curl -fsS -m 10 -H "Title: Vermar · $CAMARA_NOMBRE" -d "$1: $2" "$ALERT_WEBHOOK" >/dev/null 2>&1 || true
  fi
}

comprobar() {
  local fallos=""
  pgrep -f "live2" >/dev/null 2>&1 || fallos="${fallos}ffmpeg no emite. "
  if [ -n "${RTSP_URL:-}" ] && command -v ffprobe >/dev/null; then
    timeout 12 ffprobe -v error -rtsp_transport tcp -show_entries stream=codec_type \
      -of csv=p=0 "$RTSP_URL" 2>/dev/null | grep -q video \
      || fallos="${fallos}la cámara no responde por RTSP. "
  fi
  # Latido externo: si esta compu muere, healthchecks.io avisa por email.
  [ -n "${HEARTBEAT_URL:-}" ] && curl -fsS -m 10 "$HEARTBEAT_URL" >/dev/null 2>&1 || true

  local nuevo="ok"; [ -n "$fallos" ] && nuevo="fallo"
  local anterior=""; [ -f "$ESTADO_FILE" ] && anterior=$(cat "$ESTADO_FILE")
  if [ "$nuevo" != "$anterior" ]; then
    if [ "$nuevo" = "ok" ]; then
      avisar "Cámara viva" "emitiendo y respondiendo"
    else
      avisar "Cámara caída" "$fallos"
    fi
    echo "$nuevo" > "$ESTADO_FILE"
  fi
  [ "$nuevo" = "ok" ]
}

if [ "${1:-}" = "--una-vez" ]; then
  comprobar; exit $?
fi

trap 'echo; echo "Vermar: vigilante parado."; exit 0' INT TERM
echo "Vermar: vigilando «$CAMARA_NOMBRE» cada ${INTERVALO} s (Ctrl+C para parar)."
while true; do
  comprobar || true
  sleep "$INTERVALO"
done

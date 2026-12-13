#!/usr/bin/env bash
# Vermar — dar de alta una cámara en el servidor central.
# Uso: sudo vermar-anadir-camara <slug>     p. ej. sudo vermar-anadir-camara la-herradura
# Crea /etc/vermar/<slug>.env con permisos 600 y activa su servicio systemd.
# Los secretos se escriben en el servidor, nunca en el repo ni por chat.
set -euo pipefail
[ "$(id -u)" = "0" ] || { echo "Ejecútalo con sudo"; exit 1; }
SLUG="${1:?Uso: vermar-anadir-camara <slug>}"
ENV_FILE="/etc/vermar/${SLUG}.env"
install -d -m 750 -o root -g vermar /etc/vermar

if [ ! -f "$ENV_FILE" ]; then
  read -rp "IP de la cámara en el túnel (WireGuard/Tailscale): " IP
  read -rp "Usuario de la cuenta de cámara RTSP: " USUARIO
  read -rsp "Contraseña RTSP (no se muestra): " CLAVE; echo
  read -rsp "Clave de emisión de YouTube para esta playa: " YT; echo
  read -rp "Modo [copy/transcode] (copy = sin recodificar, escala): " MODO
  MODO="${MODO:-copy}"
  # stream2 = 720p aprox. para copy/escala; stream1 = 2K si transcodificas.
  STREAM="stream2"; [ "$MODO" = "transcode" ] && STREAM="stream1"
  umask 077
  cat > "$ENV_FILE" <<EOF
RTSP_URL="rtsp://${USUARIO}:${CLAVE}@${IP}:554/${STREAM}"
YOUTUBE_STREAM_KEY="${YT}"
MODO="${MODO}"
BITRATE="1500k"
OVERLAY_TEXT="Vermar"
# HORAS="7-21"
EOF
  chown root:vermar "$ENV_FILE"; chmod 640 "$ENV_FILE"
  echo "Creado $ENV_FILE (solo root y grupo vermar pueden leerlo)."
else
  echo "Ya existe $ENV_FILE, no lo toco."
fi

systemctl enable --now "vermar-cam@${SLUG}"
sleep 3
systemctl --no-pager --lines=5 status "vermar-cam@${SLUG}" || true
echo "Logs: journalctl -u vermar-cam@${SLUG} -f"

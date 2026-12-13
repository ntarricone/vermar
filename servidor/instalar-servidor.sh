#!/usr/bin/env bash
# Vermar — instalación del servidor central (Ubuntu/Debian, p. ej. Hetzner CX22).
# Uso, como root en el servidor recién creado:
#   git clone https://github.com/ntarricone/vermar.git && cd vermar/servidor
#   sudo ./instalar-servidor.sh
# No crea cuentas, no gasta dinero, no contiene secretos.
set -euo pipefail
[ "$(id -u)" = "0" ] || { echo "Ejecútalo con sudo"; exit 1; }
DIR="$(cd "$(dirname "$0")" && pwd)"

apt-get update -qq
apt-get install -y -qq ffmpeg fonts-dejavu-core wireguard-tools ufw >/dev/null

id vermar >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin vermar
install -d -m 750 -o root -g vermar /etc/vermar
install -m 755 "$DIR/vermar-emitir.sh" /usr/local/bin/vermar-emitir.sh
install -m 755 "$DIR/anadir-camara.sh" /usr/local/bin/vermar-anadir-camara
install -m 644 "$DIR/vermar-cam@.service" /etc/systemd/system/vermar-cam@.service
systemctl daemon-reload

# Cortafuegos: solo SSH. El RTSP entra por el túnel (WireGuard/Tailscale),
# nunca exponiendo la cámara a internet.
ufw allow OpenSSH >/dev/null 2>&1 || true
ufw --force enable >/dev/null 2>&1 || true

cat <<'FIN'
Servidor Vermar listo. Siguientes pasos:
  1. Túnel: instala Tailscale (curl -fsSL https://tailscale.com/install.sh | sh
     && tailscale up) o configura WireGuard. La cámara se alcanza por su IP
     del túnel (p. ej. 10.8.0.2 o 100.x.y.z), nunca por IP pública.
  2. Añade la primera cámara:  sudo vermar-anadir-camara la-herradura
  3. Estado y logs:            systemctl status vermar-cam@la-herradura
                                journalctl -u vermar-cam@la-herradura -f
FIN

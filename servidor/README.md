# Vermar — servidor central de cámaras

Decisión: **un servidor en la nube para todas las cámaras**, nada de un
ordenador por cámara. Cada cámara se alcanza por túnel seguro y el servidor
emite a YouTube Live con un servicio systemd por playa.

```
Cámara Tapo (chiringuito/casa)
   │  RTSP dentro del túnel WireGuard/Tailscale (nunca IP pública)
   ▼
Servidor central (Hetzner CX22, ~4,5–6 €/mes, 20 TB de tráfico)
   │  ffmpeg por cámara (systemd vermar-cam@<slug>, reinicio automático)
   ▼
YouTube Live (un directo por playa) → embed en vermar.live
```

## La verdad sobre el túnel (importante)

La Tapo no sabe hacer VPN ni empujar RTMP: alguien en el sitio tiene que
darle salida segura. Opciones, de mejor a peor:

1. **Router con WireGuard** en el negocio/casa (muchos routers modernos lo
   traen; un GL.iNet cuesta ~30–50 € una vez). El servidor tira RTSP de la
   cámara por el túnel. Esto es lo definitivo por sitio.
2. **Tailscale en un equipo del sitio** como subnet router (para el piloto
   en casa de Nahuel: su PC temporal hace de puente el martes).
3. ~~Abrir el puerto 554 de la cámara a internet~~: prohibido. RTSP expuesto
   es una invitación a que cualquiera mire o secuestre la cámara.

O sea: el servidor central elimina el PC por cámara, pero cada sitio necesita
su puerta de túnel (router). Es un coste único por playa, no mensual.

## Escala: ancho de banda y CPU

Tráfico de salida del servidor (lo que cuenta en los 20 TB de Hetzner):

| Emisión | Por cámara/mes 24/7 | 29 cámaras 24/7 | 29 cámaras solo día (14 h) |
|---|---|---|---|
| 720p ~1,5 Mbps | ~486 GB | **~14,1 TB** ✅ | ~8,2 TB ✅ |
| 720p ~2 Mbps | ~648 GB | ~18,8 TB ⚠️ justo | ~11 TB ✅ |
| 1080p ~4,5 Mbps | ~1,46 TB | ~42 TB ❌ | ~24,7 TB ❌ |

Conclusión: **720p a ~1,5 Mbps** (stream2 de la Tapo) entra en los 20 TB
con las 29 playas 24/7. El 1080p solo para el piloto o playas premium.

CPU: en modo `copy` ffmpeg no recodifica (pasa el H.264 de la cámara tal
cual), así que un CX22 (2 vCPU) aguanta las 29 cámaras sin despeinarse.
Recortar, overlay de logo/hora o bajar bitrate exige `MODO=transcode`, que
cuesta ~0,5–1 vCPU por cámara a 720p: en un CX22 caben 2–4 así. Regla:
copy por defecto; transcode solo donde el encuadre lo exija, y si crecen,
se sube el servidor (CX32/CX42) antes que poner PCs en los chiringuitos.

## Despliegue (cuando Nahuel cree la cuenta)

Nada de esto crea cuentas ni gasta dinero: son scripts listos para pegar.

1. Crear servidor Ubuntu en Hetzner (CX22) y entrar por SSH.
2. ```bash
   git clone https://github.com/ntarricone/vermar.git
   cd vermar/servidor && sudo ./instalar-servidor.sh
   ```
3. Túnel: Tailscale en servidor y en el sitio de la cámara (o WireGuard).
4. Alta de cámara: `sudo vermar-anadir-camara la-herradura`
   (pide IP del túnel, cuenta RTSP y clave de YouTube; los guarda en
   `/etc/vermar/la-herradura.env` con permisos 640, fuera del repo).
5. `systemctl status vermar-cam@la-herradura` y a mirar el directo.

Piloto del martes: si la cuenta de Hetzner no está, el mismo `emitir.sh` de
la raíz del repo emite desde el PC de Nahuel en casa como puente temporal,
y luego se mueve al servidor sin cambiar nada en la web (solo cambia quién
empuja a YouTube; el embed es el mismo).

## Base de datos (PostgreSQL)

Migraciones versionadas en `servidor/migraciones/` (fuente de verdad;
`schema.sql` es solo índice):

- `001_inicial.sql` — zonas, playas, camaras, negocios, huecos, pagos,
  leads, busquedas, incidencias.
- `002_varias_camaras.sql` — varias cámaras por playa
  (`nombre_punto`, `orden`) y hueco Principal por cámara.
- `003_zonal.sql` — patrocinador zonal (`huecos.tipo='zona'`,
  `zonas.pack_principal_precio`) que convive con Principal/secundario.

Local (Docker):

```bash
docker run -d --name vermar-pg -e POSTGRES_USER=vermar \
  -e POSTGRES_PASSWORD=vermar -e POSTGRES_DB=vermar \
  -p 5432:5432 postgres:16
DATABASE_URL=postgres://vermar:vermar@localhost:5432/vermar \
  ./servidor/aplicar-migraciones.sh --seed
```

Servidor central (Hetzner, mismo host que las cámaras):

```bash
sudo apt install -y postgresql postgresql-client
sudo -u postgres createuser vermar --pwprompt
sudo -u postgres createdb vermar -O vermar
DATABASE_URL=postgres://vermar:***@localhost:5432/vermar \
  ./servidor/aplicar-migraciones.sh --seed
```

`--seed` carga las 6 zonas y 23 playas actuales, sin negocios ni
patrocinadores inventados. El script es idempotente: registra cada
migración con checksum en `schema_migrations`, re-ejecutar no reaplica
nada y aborta si una migración ya aplicada fue editada (crear una nueva,
nunca editar la vieja). Postgres solo escucha en localhost; la API del
servidor central es quien habla con la web y verifica el token de Google
antes de servir datos reales al backoffice.

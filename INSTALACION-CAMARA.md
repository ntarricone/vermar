# Instalación de la cámara Vermar — Tapo C320WS

Objetivo: el martes, enchufar y emitir La Herradura en directo en
[vermar.onrender.com](https://vermar.onrender.com). Todo se hace desde el móvil
salvo el servidor central que emite (paso 5).

## Antes de que llegue (déjalo listo el lunes)

- [ ] App **Tapo** instalada (Android/iOS) y cuenta TP-Link creada.
- [ ] Canal de **YouTube** de Vermar/GNPT creado y verificado para emitir en
      directo (YouTube puede tardar hasta 24 h en activar el directo tras
      verificar el canal: hazlo antes, no el martes).
- [ ] **Servidor central** creado por ti (Hetzner CX22, ~4,5–6 €/mes) o, si
      el martes aún no está, tu PC en casa como emisor temporal (paso 5).
      La cámara sola no emite a YouTube: alguien tiene que hacer de puente.
- [ ] Enchufe cerca del punto de montaje y wifi con buena señal ahí
      (compruébalo con el móvil en ese punto exacto).

## 1. Alta de la cámara en la app Tapo

1. Enchufa la C320WS y espera a que el LED parpadee en rojo/verde.
2. App Tapo → **+** → Añadir dispositivo → Cámaras → C320WS.
3. Conéctala a tu wifi de **2,4 GHz** (la C320WS no usa 5 GHz).
4. Ponle nombre `Vermar La Herradura` y comprueba que se ve la imagen.

## 2. Cuenta de cámara para RTSP (imprescindible)

La cuenta de la app no sirve para RTSP; hay que crear una cuenta local:

1. App Tapo → tu cámara → ⚙️ Ajustes → **Ajustes avanzados** →
   **Cuenta de cámara** (Camera Account).
2. Crea usuario y contraseña solo para esto (p. ej. usuario `vermar` y una
   clave larga distinta de la de tu cuenta TP-Link). Guárdala en tu gestor
   de contraseñas, no en el repo ni por chat.
3. URL RTSP exacta de la C320WS:
   - Alta definición (2560×1440): `rtsp://USUARIO:CLAVE@IP-DE-LA-CAMARA:554/stream1`
   - Baja definición: `rtsp://USUARIO:CLAVE@IP-DE-LA-CAMARA:554/stream2`

## 3. IP fija (reserva DHCP)

Si la IP cambia, el directo se cae. En el router, reserva una IP fija para la
MAC de la cámara (suele estar en «DHCP / Reserva de direcciones» o «Dispositivos
conectados → fijar IP»). La IP y la MAC se ven en la app Tapo →
Ajustes → Información del dispositivo. Anota la IP reservada: es la que va en
la URL RTSP.

Alternativa si el router no deja: IP estática en la propia cámara, pero la
reserva DHCP es lo limpio.

## 4. Encuadre y privacidad (antes de emitir nada)

- **Plano general** de bahía y playa: que se vea oleaje y cuánta gente hay,
  no caras. Si el punto es bajo, recorta el primer plano con el recorte
  digital del paso 5 en vez de acercar la cámara a la gente.
- **Sin audio**: el emisor manda pista muda a propósito. No actives el
  micrófono para el directo.
- Nada de terrazas, ventanas ni mesas de cerca en el encuadre. En casa,
  cuidado con vecinos; en un negocio socio, acuerdo escrito antes de emitir.
- Desactiva en la app las notificaciones de movimiento si molestan; la
  detección IA no hace falta para Vermar.

## 5. Servidor central en la nube (arquitectura definitiva)

Nada de un ordenador por cámara: **un servidor central** tira RTSP de cada
cámara por túnel seguro y emite a YouTube Live, un servicio systemd por
playa con reinicio automático. Detalle, números de escala a 29 cámaras y
scripts listos en [`servidor/README.md`](servidor/README.md).

Resumen del martes, dos caminos:

**A) Servidor cloud directo (si creas la cuenta Hetzner antes)**
1. Servidor Ubuntu CX22 (~4,5–6 €/mes, 20 TB) y SSH.
2. `git clone https://github.com/ntarricone/vermar.git && cd vermar/servidor && sudo ./instalar-servidor.sh`
3. Túnel Tailscale/WireGuard entre servidor y tu casa (tu PC hace de puente
   el martes; definitivo por sitio: router con WireGuard).
4. `sudo vermar-anadir-camara la-herradura` y a emitir.

**B) PC temporal en casa (si no hay servidor aún)**
El mismo directo desde tu PC en la misma red que la cámara:

```bash
sudo apt install ffmpeg        # solo la primera vez (Linux)
export RTSP_URL="rtsp://USUARIO:CLAVE@192.168.1.50:554/stream1"
export YOUTUBE_STREAM_KEY="la-clave-de-tu-directo"
./emitir.sh
```

Al pasar al servidor no cambia nada en la web: el embed de YouTube es el mismo.

Reglas que no se negocian:
- La **clave de emisión** sale de YouTube Studio → Crear → Emitir en directo.
  Es un secreto: no la compartas ni la pegues en chats o en el repo. Si se
  filtra, se regenera en YouTube Studio.
- **Nunca abras el puerto 554** de la cámara a internet. RTSP solo dentro
  del túnel o de tu red local.
- Escala: 720p ~1,5 Mbps por cámara (stream2, modo copy sin recodificar)
  = 29 cámaras 24/7 en ~14,1 TB/mes, dentro de los 20 TB del CX22.
  1080p a 4,5 Mbps solo piloto/premium: 29 cámaras serían ~42 TB.
- Prueba primero con el directo en **oculto** en YouTube, mira el encuadre
  en el móvil y luego pásalo a público.
- Subida necesaria por cámara: ~2 Mbps sostenidos en el sitio (720p) o
  ~5 Mbps si emites 1080p desde casa.

## 6. Publicar el directo en Vermar (1 línea)

1. En YouTube, copia el ID del vídeo en directo (lo que va tras `watch?v=`).
2. En `app.js` hay una línea preparada y comentada; descoméntala y pon el ID:

   ```js
   STREAMS["la-herradura"] = "https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&playsinline=1&rel=0";
   ```
3. `node generate-ai.js` para que `playas.json` y `llms.txt` marquen la
   cámara en vivo, `node test.js`, commit y push. Render despliega solo.
4. La tarjeta de La Herradura mostrará «🔴 En vivo» y el detalle, el
   reproductor. Sin URL, todo sigue como ahora: sin directo falso.

Ojo: un directo de YouTube que se corta y se reanuda puede cambiar de ID si
se crea una emisión nueva. Para no tocar la web cada vez, usa en YouTube
Studio una **clave de emisión persistente** y la misma emisión programada;
si el ID cambia, es cambiar una línea en `STREAMS`.

## Checklist de verificación (martes)

- [ ] Cámara visible en la app Tapo y con IP reservada en el router.
- [ ] Cuenta de cámara RTSP creada; URL `stream1` responde
      (prueba rápida: abrirla en VLC en el mismo wifi).
- [ ] Encuadre plano general, sin caras de cerca, sin audio.
- [ ] Emisión corriendo (servidor central `vermar-cam@la-herradura` o PC temporal con `emitir.sh`); directo visible en YouTube
      (primero oculto, luego público).
- [ ] `STREAMS["la-herradura"]` relleno, tests verdes, push hecho.
- [ ] vermar.onrender.com en el móvil: tarjeta «🔴 En vivo» y reproductor
      en el detalle de La Herradura.
- [ ] Dejarlo 24 h y revisar: ¿se cortó? ¿reconectó solo? ¿se ve de noche
      sin focos encendidos molestando? (focos/IR se ajustan en la app Tapo).

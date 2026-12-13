# Instalación de la cámara Vermar — Tapo C320WS

Objetivo: el martes, enchufar y emitir La Herradura en directo en
[vermar.onrender.com](https://vermar.onrender.com). Todo se hace desde el móvil
salvo el emisor (un equipo siempre encendido con ffmpeg, paso 5).

## Antes de que llegue (déjalo listo el lunes)

- [ ] App **Tapo** instalada (Android/iOS) y cuenta TP-Link creada.
- [ ] Canal de **YouTube** de Vermar/GNPT creado y verificado para emitir en
      directo (YouTube puede tardar hasta 24 h en activar el directo tras
      verificar el canal: hazlo antes, no el martes).
- [ ] Decidido el **emisor siempre encendido** (paso 5): mini PC, Raspberry Pi
      4/5 o un PC viejo que pueda quedarse encendido. Sin emisor no hay
      directo 24/7: la cámara sola no emite a YouTube.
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

## 5. Emisor siempre encendido: RTSP → YouTube Live

La cámara habla RTSP en tu red local; YouTube recibe RTMP. El puente es
ffmpeg en un equipo siempre encendido en la misma red que la cámara:

| Opción | Coste | Nota |
|---|---|---|
| PC viejo / portátil que ya tengas | 0 € | Lo más rápido para el piloto del martes |
| Raspberry Pi 4/5 | ~60–90 € | Consumo mínimo, ideal definitivo |
| Mini PC | ~120–180 € | Si luego emites varias cámaras desde un sitio |

En ese equipo (Linux; en Windows/Mac vale igual con ffmpeg instalado):

```bash
sudo apt install ffmpeg        # solo la primera vez
export RTSP_URL="rtsp://USUARIO:CLAVE@192.168.1.50:554/stream1"
export YOUTUBE_STREAM_KEY="la-clave-de-tu-directo"
./emitir.sh
```

- La **clave de emisión** sale de YouTube Studio → Crear → Emitir en directo.
  Es un secreto: no la compartas, no la pegues en chats ni en el repo.
  Si se filtra, se regenera en YouTube Studio y listo.
- `emitir.sh` (en este repo) ya hace: reconexión automática si se corta,
  1080p a 4500 kbps, pista de audio muda, texto «Vermar» + hora, y
  opcionales por variables de entorno:
  - `CROP="crop=1706:960:427:240"` recorte digital 1,5× centrado sobre
    2560×1440 (ajusta x/y para quitar primer plano; sin recorte, no pongas nada).
  - `LOGO="/ruta/logo.png"` logo PNG transparente abajo a la derecha.
  - `OVERLAY_TEXT="Vermar · La Herradura"` texto arriba a la izquierda.
- Prueba primero con el directo en **privado/oculto** en YouTube, mira el
  encuadre en el móvil y luego pásalo a público.
- Ancho de banda de subida necesario: ~5 Mbps sostenidos. Comprueba tu fibra
  antes de culpar a la cámara.

Comando ffmpeg equivalente, por si quieres lanzarlo a mano sin el script:

```bash
ffmpeg -rtsp_transport tcp -i "rtsp://USUARIO:CLAVE@192.168.1.50:554/stream1" \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 \
  -vf "scale=1920:1080,fps=25,format=yuv420p" -map 0:v -map 1:a \
  -c:v libx264 -preset veryfast -b:v 4500k -maxrate 4500k -bufsize 9000k \
  -g 50 -c:a aac -b:a 128k -f flv \
  "rtmp://a.rtmp.youtube.com/live2/TU-CLAVE-DE-EMISION"
```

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
- [ ] `emitir.sh` corriendo en el emisor; directo visible en YouTube
      (primero oculto, luego público).
- [ ] `STREAMS["la-herradura"]` relleno, tests verdes, push hecho.
- [ ] vermar.onrender.com en el móvil: tarjeta «🔴 En vivo» y reproductor
      en el detalle de La Herradura.
- [ ] Dejarlo 24 h y revisar: ¿se cortó? ¿reconectó solo? ¿se ve de noche
      sin focos encendidos molestando? (focos/IR se ajustan en la app Tapo).

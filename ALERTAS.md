# Alertas náuticas Vermar — diseño

Estado: **push web real, sin WhatsApp.** Al mostrar intención náutica
(filtro «para deportes náuticos» o abrir «Para deportistas») aparece una
sola vez el popup «No te pierdas cuando el mar esté brutal»: elegir
deporte y playa (o toda la Costa Tropical) y «Activar alertas» pide
permiso Notification y suscribe Push API con VAPID contra el backend
`vermar-push` (push-server/, servicio Render free separado). Cerrar o
«Ahora no» se recuerda y no se repite. Baja visible y fácil: enlace
discreto «🔔 Alertas» en el pie abre el popup en estado suscrito
(comprobado contra la suscripción real del navegador) con
«Desactivar alertas», que da de baja en navegador y backend y confirma
«Alertas desactivadas. Ya no te avisaremos.» ES/EN/DE. También con
`https://vermar.onrender.com/?alertas=1`.
En iPhone el push exige PWA instalada en pantalla de inicio (iOS 16.4+);
el popup lo dice y desactiva el botón. Android/Chrome: en navegador.

Backend (`push-server/server.js`, Node + web-push, sin framework):
- `GET /api/vapid-public-key`, `POST /api/subscribe` (deporte/playa/idioma),
  `POST /api/unsubscribe`, `POST /api/click` (lo llama el service worker).
- Evaluador horario Open-Meteo con los umbrales de abajo, doble
  confirmación, envío solo en horario útil (7-9 h o 20 h Madrid) y
  máximo 1 alerta/día/persona. `POST /api/evaluate?force=1` y
  `POST /api/test-push` con token, para probar.
- Métricas de interacción en `GET /api/metrics` con `METRICS_TOKEN`
  (Bearer o ?token=): suscripciones por deporte y playa, alertas
  enviadas, clics, bajas y muertas, por día.
- Secretos solo por entorno: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
  `VAPID_SUBJECT`, `METRICS_TOKEN` (este último generado por Render).
  Sin VAPID en el entorno genera claves efímeras de piloto.
- Persistencia honesta: JSON en disco; en Render Free el disco es
  efímero y el servicio duerme sin visitas, así que suscripciones y
  métricas se pierden al reiniciar y el evaluador solo corre despierto.
  Producción: fijar VAPID en el entorno y mover al servidor central de
  las cámaras (disco persistente + cron real).

## Umbrales propuestos por deporte (solo condiciones excepcionales)

La alerta no es «hoy hay viento»: es «hoy es de los días buenos del mes».
Umbrales iniciales a calibrar con datos reales de cada spot antes de lanzar;
si un umbral dispara más de ~4-6 veces al mes en temporada, se sube.

| Deporte | Dispara si (previsión horaria, ventana diurna ≥2 h) | No dispara si |
|---|---|---|
| Windsurf | Viento medio ≥18 kn sostenido ≥2 h, rachas ≤35 kn | Rachas >35 kn o viento offshore fuerte en spot sin rescate |
| Kitesurf | Viento medio 15–28 kn ≥2 h, rachas ≤1,6× la media | Media >30 kn, tormenta o rachas muy irregulares |
| Surf | Swell ≥0,8 m con periodo ≥7 s y viento offshore o <8 kn | Viento onshore >12 kn (mar picado, no surfable) |
| SUP | Viento <6 kn y oleaje <0,3 m en ventana de mañana | Viento ≥10 kn o oleaje ≥0,5 m |
| Buceo | Oleaje <0,4 m, viento <10 kn y sin lluvia fuerte previa | Oleaje ≥0,6 m o visibilidad probablemente mala tras temporal |

Notas:
- Dirección importa tanto como intensidad: cada spot necesita su tabla
  onshore/offshore/lateral antes de activar alertas ahí. Hoy solo constan
  con fuente La Herradura y Playa Granada (ver DATOS-PLAYAS.md); el resto
  empieza con umbral de intensidad y se afina con la comunidad local.
- Fuente: Open-Meteo Weather + Marine (modelo, no medición local). El texto
  de la alerta debe decir «previsión» y enlazar a la playa en Vermar, donde
  el deportista ve tendencia, mejor ventana y, cuando exista, la cámara.
- Doble confirmación: la condición debe cumplirse en dos ejecuciones
  seguidas del evaluador (p. ej. 07:00 y 09:00) o venir ya confirmada en la
  ventana de las próximas 3 horas. Nada de alertar por un pico de modelo.

## Arquitectura web push (PWA) con servidor central

1. **PWA**: manifest + service worker en vermar.onrender.com (o dominio
   propio cuando exista). Instalable, icono, y el service worker recibe el
   push y abre la playa. Ojo iOS: web push solo en PWA instalada en pantalla
   de inicio (iOS 16.4+); en Android/Chrome funciona en navegador.
2. **Suscripción**: al activar alertas, el navegador crea la suscripción
   Push API con claves VAPID propias y la manda al servidor central con
   deporte, playa/zona e idioma. Sin cuenta ni email obligatorios.
3. **Servidor central**: el mismo VPS de las cámaras (Hetzner CX22) o uno
   pequeño aparte. Guarda suscripciones (SQLite basta al principio),
   evalúa condiciones cada hora con Open-Meteo para las playas con
   suscriptores y envía vía web-push solo si se cruza el umbral.
4. **Evaluador**: cron horario en horario diurno; por deporte+playa calcula
   si hay ventana excepcional hoy; aplica reglas anti-spam (abajo) y
   registra cada envío para poder auditar falsos positivos.
5. **Baja**: un toque desde la propia notificación o desde el bloque de
   alertas en la web; las suscripciones muertas (410) se borran solas.
6. **Privacidad**: sin geolocalización, sin tracking; solo deporte, zona e
   idioma. La suscripción push es un identificador técnico, se trata como
   dato personal: base legal consentimiento, borrado al darse de baja.

Coste marginal: cero por notificación (web push es gratis); el servidor ya
existe para las cámaras. El coste real es calibrar umbrales por spot.

## Reglas anti-spam (innegociables)

- **Máximo 1 alerta al día por persona**, aunque crucen varios deportes o
  playas: gana la mejor ventana.
- Solo condiciones excepcionales según la tabla; nunca «parte diario» ni
  recordatorios de marca disfrazados.
- Solo en horario útil: aviso la tarde anterior si mañana pinta brutal
  (20:00) o a primera hora (07:30–09:00) si es hoy. Nada de madrugada.
- Si dos días seguidos dispara, el segundo solo si es mejor que el primero;
  racha de levante de una semana = una alerta, no siete.
- Texto corto y verificable: deporte, playa, ventana y cifra
  («Windsurf en La Herradura: 20 kn de 13:00 a 17:00 según previsión»).
  Sin «¡no te lo pierdas!» ni urgencia inventada.
- Freno manual: interruptor global para pausar envíos si el modelo falla
  o hay temporal peligroso; nunca alertar condiciones peligrosas como
  si fueran buenas.
- Métrica de éxito: aperturas y bajas por alerta. Si una alerta genera
  >2 % de bajas, el umbral de ese spot se revisa antes del siguiente envío.

## Orden de lanzamiento

1. Push real en piloto (esto): medir suscripciones por deporte/playa y
   clics/bajas por alerta en /api/metrics.
2. Fijar VAPID en el entorno de Render y mover backend al servidor
   central de las cámaras con disco persistente.
3. Calibrar umbrales un mes con datos reales antes de abrir a todas las
   playas y deportes.

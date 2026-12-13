# Derivación WhatsApp Vermar — flujo automático (diseño, sin enviar mensajes reales)

Regla de negocio: el WhatsApp del visitante **siempre cae primero en Nahuel**,
nunca directo al chiringuito. Solo nivel premium podría tener botón directo,
y aun así con clics contados por Vermar. Así Vermar demuestra reservas al
renovar el patrocinio y el cliente sigue siendo de Vermar.

## Flujo objetivo

1. **Entrada**: el visitante toca el botón de WhatsApp en la playa o en el
   patrocinador. El mensaje prellenado lleva playa, negocio y origen
   (p. ej. `Hola, vengo de Vermar (La Herradura) y quiero reservar en
   Detako Gastrobar`). Sin ese código no hay atribución fiable.
2. **Registro**: al recibirlo, el sistema registra lead con fecha/hora,
   playa, negocio, texto, teléfono del visitante y estado `por derivar`.
   En el backoffice (`gestion.html`, pestaña Leads WhatsApp) se ve la cola.
3. **Derivación automática**: en segundos, mensaje al WhatsApp de derivación
   del chiringuito (el que el negocio edita en «Mi negocio») con resumen:
   playa, qué pide el visitante, nombre si consta y enlace `wa.me` del
   visitante para que responda directo. Estado pasa a `derivado` con hora.
4. **Confirmación al visitante**: respuesta automática breve: «Recibido,
   se lo pasamos a [negocio] ahora mismo». Nada de promesas de reserva:
   confirma el negocio, no Vermar.
5. **Seguimiento**: si el negocio no marca atendido en X minutos en horario
   de apertura, aviso a Nahuel. Métricas por playa/negocio: leads,
   derivados, tiempo de derivación y, si el negocio lo confirma, reservas.
   Esas métricas son solo de Nahuel; al negocio se le enseña su resumen al
   renovar, no un panel de analítica.

## Opción puente inicial: Pally

- Pally ya está en el entorno de Nahuel y puede enviar WhatsApp autorizado
  en pruebas y tareas puntuales.
- Útil para el piloto con 1–3 negocios: Nahuel (o Pally con su OK) deriva a
  mano o semiautomático y se mide si los leads existen antes de construir.
- Límites: no está verificado como motor multicliente fiable con disparador
  por cada mensaje entrante actualizando una base de datos. No venderlo
  como infraestructura del producto; es puente de validación.
- Riesgo: depende de la cuenta/sesión personal; si se cae, la derivación
  vuelve a manual. Aceptable en piloto, no en producción.

## Opción producción: WhatsApp Business Platform (API oficial)

- Número de Vermar (no el personal de Nahuel a la larga) dado de alta en
  WhatsApp Business Platform, con webhook de mensajes entrantes hacia el
  servidor central de cámaras.
- El servidor registra el lead, resuelve playa/negocio por el código del
  mensaje prellenado y envía la derivación al chiringuito. Si el negocio
  está dentro de la ventana de atención de 24 h (ha escrito antes), mensaje
  libre; fuera de ventana, plantilla aprobada por Meta (utility) con
  coste por conversación según país/categoría.
- Costes a verificar antes de activar: precio por conversación de
  plantilla en España, número dedicado, proveedor (Meta directo o BSP) y
  verificación del negocio en Meta.
- Ventaja: registro completo, métricas y derivación en segundos sin
  depender de una sesión personal. Es la vía cuando haya patrocinadores
  pagando y volumen que lo justifique.

## Límites y consentimiento

- **Consentimiento del visitante**: escribe él primero a Vermar; la
  derivación de su petición y su número al negocio es el servicio que pide,
  y el mensaje prellenado debe decirlo claro («te pasamos con el local»).
  Nada de usar ese número para marketing sin opt-in separado.
- **Consentimiento del negocio**: en el acuerdo de patrocinio consta su
  WhatsApp de derivación, horario en el que acepta leads y compromiso de
  responder. Puede cambiar el número en «Mi negocio»; el cambio queda
  registrado.
- **Ventana 24 h y plantillas**: fuera de ventana solo plantillas
  aprobadas; no se puede mandar texto libre ni promociones disfrazadas.
- **Anti-spam**: máximo de derivaciones por visitante y negocio al día,
  deduplicación si repite el mismo mensaje, y bloqueo si abusa. Vermar no
  es un canal de difusión: cada derivación responde a una petición real.
- **Datos mínimos**: guardar solo lo necesario para derivar y demostrar
  valor (playa, negocio, hora, estado). Borrar textos y teléfonos pasado
  el plazo que se fije en la política de privacidad.
- **Horarios**: fuera del horario del negocio, el visitante recibe aviso de
  que se deriva al abrir; no prometer respuesta inmediata de madrugada.
- **Responsabilidad**: Vermar deriva, no confirma reservas ni cobra. La
  relación de consumo es visitante ↔ negocio.

## Orden de implantación

1. Piloto manual/Pally con Detako y 1–2 negocios más: medir leads reales.
2. Si hay leads semanales y patrocinadores pagando: número Vermar +
   WhatsApp Business API en el servidor central, con registro y métricas.
3. Botón directo al negocio solo como premio premium con clics contados,
   nunca como defecto.

Sin mensajes reales enviados en esta fase: esto es diseño y demo
(`gestion.html` muestra la cola con datos de ejemplo etiquetados).

# Base de datos Vermar

Esquema mínimo en `servidor/schema.sql` (PostgreSQL, para el servidor
central de cámaras). Tablas: `zonas`, `playas`, `camaras`, `negocios`,
`huecos`, `pagos`, `leads`, `busquedas`, `incidencias`.

## Decisiones

- **Huecos**: una fila por playa y tipo (`principal` 90 €, `secundario`
  50 €, `exclusivo` 130 €/mes temporada). Estados: `libre`, `reservado`,
  `vendido`, `bloqueado`. Al vender exclusivo, principal y secundario
  pasan a `bloqueado`: nadie más en esa playa.
- **Venta por zona**: `zonas.pack_principal_precio`; si es null, el
  backoffice sugiere la suma de Principales de la zona con −20 %.
- **Búsquedas sin resultado**: la web registra el término normalizado
  cuando una búsqueda no devuelve playas. Hoy solo en el navegador del
  visitante (`localStorage`, clave `vermar-search-misses`, sin datos
  personales); con servidor, `POST /api/busquedas` y agregación en el
  backoffice para decidir qué playa o zona agregar.
- **Cámaras**: `rtsp_url` solo vive en el servidor, nunca llega al
  navegador. `ultimo_latido` permite marcar caída y crear incidencia.
- **Imagen de banner**: el banner no es solo texto. En gestión se sube
  foto/logo con recorte apaisado 3:1 y previsualización tal como se verá
  en la franja pública. Demo: dataURL en `localStorage`. Producción: el
  servidor central recibe el archivo (validar tipo/tamaño, recortar a
  1200×400, servir desde CDN) y guarda la URL en
  `huecos.banner_foto_url`; la web pública usa esa imagen en la franja
  principal, el bloque secundario y la franja de zona.
- **Negocios y pagos**: ficha con móvil WhatsApp y email de contacto
  (`negocios.whatsapp/email`), botón `wa.me` a la marca desde gestión y
  alta completa desde el backoffice. `pagos` guarda estado, importe,
  próximo cobro y método por negocio/hueco; en producción el cobro será
  Stripe desde el panel del negocio, nunca datos de tarjeta en Vermar.
- **Seguridad**: el backoffice no debe recibir datos reales hasta que el
  servidor verifique el token de Google de `hola.vermar.live@gmail.com`
  (firma, audiencia y correo). La puerta actual es solo visual.

## Mientras tanto (demo)

`gestion.html` persiste ediciones de huecos, cámaras, leads e
incidencias en `localStorage` (`vermar-admin-demo-v1`), etiquetado DEMO,
con botón de restablecer. No contiene datos reales.

# Base de datos Vermar

Esquema mínimo en `servidor/schema.sql` (PostgreSQL, para el servidor
central de cámaras). Tablas: `zonas`, `playas`, `camaras`, `negocios`,
`huecos`, `leads`, `busquedas`, `incidencias`.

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
- **Seguridad**: el backoffice no debe recibir datos reales hasta que el
  servidor verifique el token de Google de `hola.vermar.live@gmail.com`
  (firma, audiencia y correo). La puerta actual es solo visual.

## Mientras tanto (demo)

`gestion.html` persiste ediciones de huecos, cámaras, leads e
incidencias en `localStorage` (`vermar-admin-demo-v1`), etiquetado DEMO,
con botón de restablecer. No contiene datos reales.

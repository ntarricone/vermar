# Vermar

¿Cómo está la playa ahora? Estado del mar de la Costa Tropical, claro y mobile-first, estilo Estado del Mar.

Playas: La Herradura (piloto cámara), San Cristóbal y Puerta del Mar (Almuñécar), Salobreña, Playa Granada (Motril), Burriana (Nerja).

- Semáforo verde/amarillo/rojo con datos reales de Open-Meteo Marine + Weather, sin clave.
- ES/EN/DE, detalle por playa, compartir por WhatsApp.
- Cámaras en instalación: sin directo falso ni audiencia inventada.
- Sitio estático, sin build. Test: `node test.js`. Despliegue: Render Static vía `render.yaml`.
- Un proyecto de GNPT Solutions.
- IA-friendly: `llms.txt`, `playas.json` (23 playas: slug, municipio, coordenadas, URL `/playa/<slug>` (los viejos `#playa-<slug>` redirigen), cámara y patrocinio), `robots.txt` abierto a rastreadores IA y schema.org en index/patrocinio. `playas.json`, `llms.txt` y el JSON-LD de playas se generan desde `BEACHES`/`SPONSORS` de `app.js` con `node generate-ai.js`; no editarlos a mano.

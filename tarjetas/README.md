# Tarjetas Vermar / GNPT

Vermar protagonista en el frente (se entrega a chiringuitos y negocios de playa);
GNPT Solutions solo como respaldo pequeño en el reverso de la de Nahuel.
Título: **Fundador**. Nada de CEO: en un chiringuito suena a humo, «fundador»
dice lo mismo sin inflar.

## Archivos

- `tarjetas-nahuel-A4.pdf` — 10 por hoja, frente página 1 y reverso página 2.
- `tarjetas-afiliado-A4.pdf` — igual, variante afiliados.
- `tarjeta-*-frente.png` / `tarjeta-*-reverso.png` — individuales 85×55 mm a 300 dpi,
  por si se mandan a imprenta.
- `generar_tarjetas.py` — regenera todo (`pip install pillow segno reportlab`).

## Qué lleva cada una

- **Nahuel, frente:** Vermar, «¿Cómo está la playa ahora?», Nahuel Tarricone,
  Fundador, WhatsApp +34 652 238 918, vermar.live y QR a la web.
- **Nahuel, reverso:** GNPT Solutions, automatización con IA para pymes,
  Costa Tropical, WhatsApp, web y QR a GNPT.
- **Afiliado, frente:** Vermar, «Representante Vermar en tu zona», líneas en
  blanco para escribir nombre, zona y WhatsApp, QR a patrocinio
  (es lo que tiene que ver el chiringuito).
- **Afiliado, reverso:** captación de afiliados, 30 % recurrente sobre
  patrocinio cobrado, QR a afiliados.html y WhatsApp de Nahuel.

Los QR llevan `utm_source=tarjeta` / `tarjeta-afiliado` para saber si la
tarjeta trae visitas. Verificados decodificándolos.

## Imprimir en casa

Doble cara, volteo por el **borde largo**, escala **100 %** (no «ajustar a
página»). Cortar por las marcas: salen 10 tarjetas de 85×55 mm por hoja.
Papel grueso mate de 250–300 g si la impresora lo acepta.

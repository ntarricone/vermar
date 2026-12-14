# Vermar — playas y candidatos a patrocinio

## Modelo de patrocinio por playa (aprobado 2026-12-14)

Dos huecos que no compiten, precios €/mes de temporada, sin permanencia:

- **Principal 90 €/mes**: dueño de la primera pantalla. Franja apaisada con
  su logo justo bajo la cámara en móvil y escritorio, botón de reservas por
  WhatsApp e informe de clics. **Sin logo sobre la cámara**: el directo
  limpio vende más y embeberlo es complejo.
- **Secundario 50 €/mes**: segundo negocio de **otra categoría** que no
  compita con el principal (hotel, escuela, tienda; nunca otro chiringuito).
  Franja discreta más abajo en móvil y lateral en escritorio ≥1280px.
- **Exclusivo 130 €/mes**: ambos huecos para el mismo negocio y nadie más en
  esa playa. 130 en vez de 140 (90+50): descuento por quedarse la playa
  entera.

Orden de venta: primero el Principal al chiringuito; el Secundario se vende
después, con la cámara en vivo y datos de visitas. En producción no hay
patrocinadores inventados: hueco libre = un único CTA discreto, sin laterales
vacíos. Datos en `SPONSORS` de `app.js` (`principal` / `secundario` por slug;
`exclusivo: true` en el principal ocupa ambos huecos).

Criterio: solo playas con chiringuito, restaurante de playa, escuela náutica o negocio
patrocinable con nombre verificable en fuente pública. Coordenadas = centroide
aproximado de la playa para Open-Meteo, no la puerta del negocio. Ningún negocio
ha sido contactado ni ha aceptado patrocinar; son candidatos comerciales.
Verificado 2026-12-13: las 23 devuelven oleaje y temperatura del agua en Open-Meteo Marine.

| Playa | Municipio | Lat, Lon | Candidato/s | Fuente negocio |
|---|---|---|---|---|
| El Playazo | Nerja | 36.74268, -3.89569 | Chiringuito Mauri, El Chankete, Las Palmeras Beach Club | https://esnerja.com/playas/playa-el-playazo |
| La Torrecilla | Nerja | 36.74164, -3.88270 | La Torrecilla Restaurante | https://latorrecillarestaurante.com/en/restaurant/ |
| Calahonda | Nerja | 36.74484, -3.87509 | La Malaka Beach Club | https://lamalakanerja.com/ |
| Burriana | Nerja | 36.744, -3.868 | Chiringuito Ayo, Chiringuito Moreno | https://chiringuitoayonerja.es/es/ |
| Maro | Nerja | 36.75369, -3.83432 | Chiringuito Playa Maro | https://esnerja.com/chiringuitos-merenderos/chiringuito-playa-maro |
| Cala del Cañuelo | Nerja | 36.74484, -3.78994 | Chiringuito Las Piedras, El Paraíso del Cañuelo | https://esnerja.com/playas/playa-del-canuelo |
| Cantarriján | Almuñécar | 36.73722, -3.77583 | Restaurante La Barraca, Bola Marina | https://labarracacantarrijan.es/ |
| La Herradura | Almuñécar | 36.732, -3.743 | Chiringuito Bambú, Windsurf La Herradura | https://bambugroup.es/chiringuitobambu/ · https://windsurflaherradura.com/escuela/ |
| Cotobro | Almuñécar | 36.73327, -3.71525 | El Balcón de Cotobro | https://www.balcondecotobro.es/es/restaurantes-con-vistas-al-mar-almunecar |
| San Cristóbal | Almuñécar | 36.728, -3.694 | Restaurante Vizcaya | https://chiringuitoscostatropical.com/chiringuito/restaurante-vizcaya/ |
| Puerta del Mar | Almuñécar | 36.729, -3.687 | Bares del paseo (sin chiringuito en arena claro; revisar antes de vender) | https://www.visitalmunecar.es/blog/playas/playa-puerta-del-mar/ |
| Velilla | Almuñécar | 36.73861, -3.66861 | Chiringuito Mariano | https://www.chiringuitomariano.com/ |
| El Tesorillo | Almuñécar | 36.74355, -3.66293 | Chiringuito El Tesorillo, UHA | https://www.guiadealmunecar.com/playa-el-tesorillo-almunecar/ |
| La Guardia | Salobreña | 36.74050, -3.59608 | Bar Restaurante Rufino, Bar Manolo | https://www.granadadirect.com/costa/salobrena/restaurantes/ |
| Playa de Salobreña (La Charca) | Salobreña | 36.739, -3.590 | Chiringuito La Charca Beach & Food | https://chiringuitoscostatropical.com/chiringuito/la-charca/ |
| Poniente | Motril | 36.71879, -3.54271 | Restaurante Katena | https://restaurantekatena.es/ |
| Playa Granada | Motril | 36.718, -3.522 | Chiringuitos de Playa Granada (verificar nombre vigente antes de contactar) | https://www.turismocostatropical.es/playas-de-la-costa-tropical/ |
| Carchuna | Motril | 36.69544, -3.44112 | Chiringuito La Perla, Entremares | https://chiringuitoscostatropical.com/chiringuito/la-perla-andalucia/ |
| Calahonda | Motril | 36.69877, -3.41596 | Chiringuito El Farillo, El Chambao de Paco | https://chiringuitoscostatropical.com/chiringuito/el-farillo/ |
| Castell de Ferro (Sotillo) | Gualchos | 36.72184, -3.35777 | Essencia Restaurante & Chiringuito, Chiringuito Añoño | https://chiringuitorestauranteessencia.es/ |
| La Mamola | Polopos | 36.74565, -3.28008 | Chiringuito La Alegría, Sol y Luna | https://www.alpujarra.org/pueblos/la-mamola |
| Melicena | Sorvilán | 36.75119, -3.23572 | Chiringuito Sueños del Mediterráneo | https://localitybiz.es/23169625/chiringuito-sue%C3%B1os-del-mediterr%C3%A1neo-melicena |
| La Rábita | Albuñol | 36.74698, -3.17117 | Chiringuito Las Rocas, Bonizzimo, Rincón de Guillermo | https://chiringuitobonizzimo.es/ |

## Excluidas por falta de negocio claro

- Caleta de Maro, Barranco de Maro, Molino de Papel, Alberquillas, Torre del Pino:
  sin comida/bebida en la playa. https://esnerja.com/en/beaches
- El Salón, Carabeo, El Chorrillo, Carabeillo (Nerja): kiosco débil o sin chiringuito propio claro.
- Playa de las Azucenas (Motril): sin servicios ni bares mapeados en la orilla.
  https://guidetoandalucia.com/beaches/playa-de-las-azucenas/

## Avisos

- Cantarriján y Cañuelo: acceso regulado en verano y negocios estacionales.
- Bonizzimo (La Rábita) aparecía temporalmente cerrado en un agregador; reconfirmar.
- Puerta del Mar y Playa Granada ya estaban en Vermar; su candidato concreto
  debe reconfirmarse en persona antes de vender patrocinio.

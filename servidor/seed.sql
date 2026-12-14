-- Vermar seed — zonas y playas actuales (23), sin negocios ni patrocinadores.
-- Idempotente: re-ejecutable, actualiza nombre/orden/precio pack.
-- Precios pack zona = Principales de la zona con -20% (90 €/playa).

insert into zonas (id, nombre, tramo, orden, pack_principal_precio) values
  ('nerja', 'Nerja', 'costa-tropical', 1, 432),
  ('la-herradura', 'La Herradura', 'costa-tropical', 2, 72),
  ('almunecar', 'Almuñécar', 'costa-tropical', 3, 432),
  ('salobrena', 'Salobreña', 'costa-tropical', 4, 144),
  ('motril', 'Motril', 'costa-tropical', 5, 288),
  ('castell-la-rabita', 'Castell de Ferro · La Rábita', 'costa-tropical', 6, 288)
on conflict (id) do update set
  nombre = excluded.nombre, tramo = excluded.tramo,
  orden = excluded.orden, pack_principal_precio = excluded.pack_principal_precio;

insert into playas (id, zona_id, nombre, municipio, lat, lon, orden) values
  ('el-playazo', 'nerja', 'El Playazo', 'Nerja', 36.74268, -3.89569, 1),
  ('la-torrecilla', 'nerja', 'La Torrecilla', 'Nerja', 36.74164, -3.8827, 2),
  ('calahonda-nerja', 'nerja', 'Calahonda', 'Nerja', 36.74484, -3.87509, 3),
  ('burriana', 'nerja', 'Burriana', 'Nerja', 36.744, -3.868, 4),
  ('maro', 'nerja', 'Maro', 'Nerja', 36.75369, -3.83432, 5),
  ('canuelo', 'nerja', 'Cala del Cañuelo', 'Nerja', 36.74484, -3.78994, 6),
  ('cantarrijan', 'almunecar', 'Cantarriján', 'Almuñécar', 36.73722, -3.77583, 7),
  ('la-herradura', 'la-herradura', 'La Herradura', 'La Herradura', 36.732, -3.743, 8),
  ('cotobro', 'almunecar', 'Cotobro', 'Almuñécar', 36.73327, -3.71525, 9),
  ('san-cristobal', 'almunecar', 'San Cristóbal', 'Almuñécar', 36.728, -3.694, 10),
  ('puerta-del-mar', 'almunecar', 'Puerta del Mar', 'Almuñécar', 36.729, -3.687, 11),
  ('velilla', 'almunecar', 'Velilla', 'Almuñécar', 36.73861, -3.66861, 12),
  ('tesorillo', 'almunecar', 'El Tesorillo', 'Almuñécar', 36.74355, -3.66293, 13),
  ('la-guardia', 'salobrena', 'La Guardia', 'Salobreña', 36.7405, -3.59608, 14),
  ('salobrena', 'salobrena', 'Playa de Salobreña', 'Salobreña', 36.739, -3.59, 15),
  ('poniente-motril', 'motril', 'Poniente', 'Motril', 36.71879, -3.54271, 16),
  ('playa-granada', 'motril', 'Playa Granada', 'Motril', 36.718, -3.522, 17),
  ('carchuna', 'motril', 'Carchuna', 'Motril', 36.69544, -3.44112, 18),
  ('calahonda-granada', 'motril', 'Calahonda', 'Motril', 36.69877, -3.41596, 19),
  ('castell-de-ferro', 'castell-la-rabita', 'Castell de Ferro', 'Gualchos', 36.72184, -3.35777, 20),
  ('la-mamola', 'castell-la-rabita', 'La Mamola', 'Polopos', 36.74565, -3.28008, 21),
  ('melicena', 'castell-la-rabita', 'Melicena', 'Sorvilán', 36.75119, -3.23572, 22),
  ('la-rabita', 'castell-la-rabita', 'La Rábita', 'Albuñol', 36.74698, -3.17117, 23)
on conflict (id) do update set
  zona_id = excluded.zona_id, nombre = excluded.nombre,
  municipio = excluded.municipio, lat = excluded.lat, lon = excluded.lon,
  orden = excluded.orden;

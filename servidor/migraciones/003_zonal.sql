-- Vermar 003 — patrocinador zonal (hotel de zona) + secundario.
-- El zonal convive con el Principal de cámara (Detako en su cámara,
-- hotel en toda la zona) y nunca tapa al dueño de la primera pantalla:
-- se ve en home del tramo y en playas sin Principal propio.
-- Exclusivo de playa bloquea principal/secundario de esa playa.

alter table zonas add column pack_principal_precio numeric(10,2);
-- null = sugerir suma de Principales de la zona con -20%.

alter table huecos add column zona_id text references zonas(id);
alter table huecos alter column playa_id drop not null;

alter table huecos drop constraint huecos_tipo_check;
alter table huecos add constraint huecos_tipo_check
  check (tipo in ('principal','secundario','exclusivo','zona'));

alter table huecos drop constraint huecos_principal_camara_check;
alter table huecos add constraint huecos_alcance_check check (
  (tipo = 'zona'      and zona_id is not null and playa_id is null and camara_id is null) or
  (tipo = 'principal' and playa_id is not null and camara_id is not null and zona_id is null) or
  (tipo in ('secundario','exclusivo')
                      and playa_id is not null and camara_id is null and zona_id is null)
);

create unique index huecos_zona_idx on huecos(zona_id) where tipo = 'zona';
create index huecos_zona_estado_idx on huecos(zona_id, estado) where tipo = 'zona';

-- Vermar 002 — varias cámaras por playa; Principal por cámara.
-- Ej.: La Herradura frente a Bambú / Szimple / Detako. Cada cámara tiene
-- su stream y su hueco Principal; secundario/exclusivo son de la playa.
-- En la app: flechas + miniaturas + contador, cambia vídeo y Principal.

alter table camaras add column nombre_punto text; -- 'Frente a Detako'
alter table camaras add column orden int not null default 1;
create index camaras_playa_orden_idx on camaras(playa_id, orden);

alter table huecos add column camara_id text references camaras(id);

-- Principal exige cámara; secundario/exclusivo no llevan cámara.
alter table huecos add constraint huecos_principal_camara_check
  check ((tipo = 'principal') = (camara_id is not null));

-- El único por playa/tipo ya no vale para principal (uno por cámara).
drop index huecos_playa_tipo_idx;
create unique index huecos_principal_camara_idx
  on huecos(camara_id) where tipo = 'principal';
create unique index huecos_playa_tipo_idx
  on huecos(playa_id, tipo) where tipo in ('secundario','exclusivo');

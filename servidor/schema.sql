-- Vermar — esquema mínimo PostgreSQL para el servidor central.
-- Tiers por playa: principal 90, secundario 50, exclusivo 130 (€/mes temporada).
-- El servidor debe verificar el token de Google (hola.vermar.live@gmail.com)
-- antes de servir datos reales al backoffice.

create extension if not exists pgcrypto;

create table zonas (
  id text primary key,               -- slug: nerja, almunecar, salobrena, motril
  nombre text not null,
  tramo text not null default 'costa-tropical',
  pack_principal_precio numeric(10,2), -- venta por zona; null = suma -20%
  creada_en timestamptz not null default now()
);

create table playas (
  id text primary key,               -- slug público: la-herradura
  zona_id text not null references zonas(id),
  nombre text not null,
  municipio text not null,
  lat double precision,
  lon double precision,
  activa boolean not null default true,
  creada_en timestamptz not null default now()
);

create table camaras (
  id text primary key,               -- CAM-LH-01
  playa_id text not null references playas(id),
  estado text not null default 'instalacion'
    check (estado in ('viva','instalacion','caida','sin','baja')),
  stream_url text,                   -- embed YouTube; null = sin directo
  rtsp_url text,                     -- solo servidor, nunca al navegador
  ultimo_latido timestamptz,
  instalada_en timestamptz,
  dada_de_baja_en timestamptz
);
create index camaras_playa_idx on camaras(playa_id);
create index camaras_estado_idx on camaras(estado);

create table negocios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  categoria text not null,           -- chiringuito, hotel, escuela, tienda...
  whatsapp text,
  email text,
  foto_url text,
  logo_url text,
  creado_en timestamptz not null default now()
);

-- Un hueco por playa y tipo. Exclusivo = fila tipo 'exclusivo' activa y
-- principal/secundario en estado 'bloqueado'.
create table huecos (
  id uuid primary key default gen_random_uuid(),
  playa_id text not null references playas(id),
  tipo text not null check (tipo in ('principal','secundario','exclusivo')),
  estado text not null default 'libre'
    check (estado in ('libre','reservado','vendido','bloqueado')),
  negocio_id uuid references negocios(id),
  precio_mes numeric(10,2) not null, -- 90 / 50 / 130 según tipo
  banner_texto text,
  banner_foto_url text,
  desde date,
  hasta date,
  actualizado_en timestamptz not null default now(),
  unique (playa_id, tipo),
  check ((estado = 'vendido') = (negocio_id is not null) or estado = 'reservado')
);
create index huecos_estado_idx on huecos(estado);
create index huecos_negocio_idx on huecos(negocio_id);

create table leads (
  id uuid primary key default gen_random_uuid(),
  playa_id text references playas(id),
  negocio_id uuid references negocios(id),
  mensaje text,
  canal text not null default 'whatsapp',
  estado text not null default 'por_derivar'
    check (estado in ('por_derivar','derivado','cerrado')),
  creado_en timestamptz not null default now(),
  derivado_en timestamptz
);
create index leads_estado_idx on leads(estado, creado_en desc);

-- Búsquedas de visitantes; sin_resultado=true alimenta "qué playa agregar".
create table busquedas (
  id bigserial primary key,
  termino text not null,             -- normalizado sin acentos, minúsculas
  resultados int not null default 0,
  idioma text,
  creada_en timestamptz not null default now()
);
create index busquedas_sin_resultado_idx on busquedas(termino) where resultados = 0;

create table incidencias (
  id uuid primary key default gen_random_uuid(),
  camara_id text references camaras(id),
  playa_id text references playas(id),
  descripcion text not null,
  prioridad text not null default 'media' check (prioridad in ('alta','media','baja')),
  estado text not null default 'abierta' check (estado in ('abierta','resuelta')),
  creada_en timestamptz not null default now(),
  resuelta_en timestamptz
);
create index incidencias_estado_idx on incidencias(estado, prioridad);

-- Pagos de cada negocio/hueco: estado, importe, próximo cobro y método.
create table pagos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references negocios(id),
  hueco_id uuid references huecos(id),
  importe numeric(10,2) not null,
  estado text not null default 'pendiente'
    check (estado in ('al día','pendiente','primer mes gratis','impagado')),
  metodo text check (metodo in ('Stripe / tarjeta','Transferencia','Bizum','Efectivo')),
  proximo_cobro date,
  cobrado_en timestamptz,
  creado_en timestamptz not null default now()
);
create index pagos_negocio_idx on pagos(negocio_id);
create index pagos_proximo_idx on pagos(proximo_cobro);

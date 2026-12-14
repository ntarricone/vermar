#!/usr/bin/env bash
# Vermar — aplica migraciones PostgreSQL versionadas, idempotente.
# Uso:
#   DATABASE_URL=postgres://vermar:***@localhost:5432/vermar ./aplicar-migraciones.sh [--seed]
#   ./aplicar-migraciones.sh --list        # lista migraciones, sin BBDD
# Cada migración corre en una transacción y queda registrada con checksum
# en schema_migrations; re-ejecutar no reaplica nada. Si un archivo ya
# aplicado cambió, aborta: crear una migración nueva, no editar la vieja.
set -euo pipefail
cd "$(dirname "$0")"

SEED=0
for arg in "$@"; do
  case "$arg" in
    --seed) SEED=1 ;;
    --list) ls migraciones/[0-9]*.sql; exit 0 ;;
    *) echo "Uso: $0 [--seed|--list]" >&2; exit 2 ;;
  esac
done

: "${DATABASE_URL:?Falta DATABASE_URL (postgres://usuario:clave@host:5432/vermar)}"
command -v psql >/dev/null || { echo "Falta psql (apt install postgresql-client)"; exit 1; }

psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q <<'SQL'
create table if not exists schema_migrations (
  version text primary key,
  checksum text not null,
  aplicada_en timestamptz not null default now()
);
SQL

for f in migraciones/[0-9]*.sql; do
  version="$(basename "$f" .sql)"
  checksum="$(sha256sum "$f" | cut -d' ' -f1)"
  aplicada="$(psql "$DATABASE_URL" -Atc "select checksum from schema_migrations where version = '$version'")"
  if [ -n "$aplicada" ]; then
    if [ "$aplicada" != "$checksum" ]; then
      echo "ERROR: $version ya aplicada con otro contenido. No editar migraciones viejas." >&2
      exit 1
    fi
    echo "= $version (ya aplicada)"
    continue
  fi
  echo "+ $version"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q --single-transaction \
    -f "$f" \
    -c "insert into schema_migrations (version, checksum) values ('$version', '$checksum')"
done

if [ "$SEED" = 1 ]; then
  echo "+ seed (zonas y playas)"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q --single-transaction -f seed.sql
fi
echo "OK"

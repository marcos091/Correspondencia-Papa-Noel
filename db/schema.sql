-- Esquema para "La Correspondencia de Papá Noel" en Neon Postgres (PostgreSQL)
-- Ejecutá este script en el SQL Editor de tu proyecto en Neon.

create table if not exists public.cartas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(trim(nombre)) > 0),
  ciudad text not null check (char_length(trim(ciudad)) > 0),
  carta text not null check (char_length(carta) <= 500),
  respuesta text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_cartas_created_at
  on public.cartas (created_at desc);

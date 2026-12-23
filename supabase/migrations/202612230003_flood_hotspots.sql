create table if not exists public.flood_hotspots (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  state text not null default 'South Sudan',
  severity text not null default 'Watch',
  latitude double precision not null,
  longitude double precision not null,
  grid_x double precision,
  grid_y double precision,
  geojson jsonb,
  summary text not null,
  source_note text default 'Published via SSHRC Dashboard',
  status text not null default 'draft',
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.flood_hotspots enable row level security;

create policy "Public read published flood hotspots"
  on public.flood_hotspots
  for select
  using (status = 'published');
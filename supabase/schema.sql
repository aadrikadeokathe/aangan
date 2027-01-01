-- Aangan Supabase Schema (optional cloud sync)
-- Paste into Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.aangan_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.aangan_state enable row level security;

create policy "Users can view their own Aangan state"
  on public.aangan_state for select
  using (auth.uid() = user_id);

create policy "Users can insert their own Aangan state"
  on public.aangan_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own Aangan state"
  on public.aangan_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Automatic updated_at timestamp
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists aangan_state_updated_at on public.aangan_state;
create trigger aangan_state_updated_at
  before update on public.aangan_state
  for each row execute function public.set_updated_at();

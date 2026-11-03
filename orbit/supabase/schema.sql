-- Orbit V1 : tables, contraintes et sécurité (RLS).
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  color text not null check (
    color in ('#C9372F', '#B4317A', '#2F62D9', '#6B46D6', '#0E7A6D', '#3F7D20', '#A65A08', '#5E6072')
  ),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  price numeric(10, 2) not null check (price > 0),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  start_date date not null,
  tag_id uuid references public.tags (id) on delete set null,
  website text,
  is_paused boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_id_idx on public.subscriptions using btree (user_id);
create index subscriptions_tag_id_idx on public.subscriptions using btree (tag_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

-- Sécurité : seul un utilisateur connecté accède à ses propres lignes.

alter table public.tags enable row level security;
alter table public.subscriptions enable row level security;

revoke all on table public.tags, public.subscriptions from anon, authenticated;
grant select, insert, update, delete on table public.tags, public.subscriptions to authenticated;

create policy "Lire ses tags" on public.tags
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Créer ses tags" on public.tags
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Modifier ses tags" on public.tags
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Supprimer ses tags" on public.tags
for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Lire ses abonnements" on public.subscriptions
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Créer ses abonnements" on public.subscriptions
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Modifier ses abonnements" on public.subscriptions
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Supprimer ses abonnements" on public.subscriptions
for delete to authenticated
using ((select auth.uid()) = user_id);

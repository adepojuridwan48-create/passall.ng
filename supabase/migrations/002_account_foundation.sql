-- PassAll.ng account foundation. Run after 001_init.sql.
-- No question records are inserted by this migration.

-- Display names are labels, not account identifiers. Allow the same display name
-- while keeping email addresses private.
drop index if exists public.profiles_display_name_lower_idx;

alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists profile_visibility text not null default 'private'
    check (profile_visibility in ('private','squad_only'));

-- Create the learner profile when Supabase Auth creates an account.
-- Only a short display name and coarse age band are copied from signup metadata.
create or replace function public.handle_new_passall_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_display_name text;
  v_age_band text;
begin
  v_display_name := left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', 'Learner')), 24);
  if char_length(v_display_name) < 2 then v_display_name := 'Learner'; end if;
  v_age_band := case
    when new.raw_user_meta_data ->> 'age_band' in ('13_17','18_plus','under_13')
      then new.raw_user_meta_data ->> 'age_band'
    else null
  end;

  insert into public.profiles (id, display_name, age_band)
  values (new.id, v_display_name, v_age_band)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_passall_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_passall on auth.users;
create trigger on_auth_user_created_passall
  after insert on auth.users
  for each row execute function public.handle_new_passall_user();

create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'system' check (theme in ('system','light','dark')),
  weekly_summary boolean not null default false,
  leaderboard_opt_in boolean not null default false,
  reduced_motion boolean not null default false,
  sound_effects boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.user_settings enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_settings' and policyname='settings read own') then
    create policy "settings read own" on public.user_settings for select to authenticated using (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_settings' and policyname='settings insert own') then
    create policy "settings insert own" on public.user_settings for insert to authenticated with check (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='user_settings' and policyname='settings update own') then
    create policy "settings update own" on public.user_settings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
end $$;

grant select, insert, update on public.user_settings to authenticated;

-- User-initiated data requests. Actual export/deletion is processed through
-- a verified support workflow; the browser cannot directly delete the account.
create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  request_type text not null check (request_type in ('data_access','data_correction','account_deletion','privacy_question')),
  details text check (details is null or char_length(details) <= 1200),
  status text not null default 'open' check (status in ('open','in_review','completed','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.account_requests enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='account_requests' and policyname='users create own account requests') then
    create policy "users create own account requests" on public.account_requests for insert to authenticated with check (user_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='account_requests' and policyname='users read own account requests') then
    create policy "users read own account requests" on public.account_requests for select to authenticated using (user_id = auth.uid());
  end if;
end $$;

grant insert, select on public.account_requests to authenticated;

-- Keep student settings and requests unavailable to anonymous clients.
revoke all on public.user_settings, public.account_requests from anon;

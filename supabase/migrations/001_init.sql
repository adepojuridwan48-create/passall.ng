-- PassAll.ng initial schema. Apply in Supabase SQL Editor or Supabase CLI.
create extension if not exists pgcrypto;

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('JAMB','WAEC','NECO','GCE','POST_UTME')),
  name text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.exam_subjects (
  exam_id uuid not null references public.exams(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  is_active boolean not null default true,
  primary key (exam_id, subject_id)
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  parent_id uuid references public.topics(id) on delete set null,
  slug text not null,
  name text not null,
  syllabus_ref text,
  created_at timestamptz not null default now(),
  unique (subject_id, slug)
);

create table if not exists public.question_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_type text not null check (source_type in ('original','licensed','open_license','public_reference','unverified')),
  rights_status text not null default 'pending' check (rights_status in ('pending','verified','rejected')),
  licence_name text,
  attribution_text text,
  source_url text,
  permission_reference text,
  allows_offline boolean not null default false,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (rights_status <> 'verified' or source_type = 'original' or licence_name is not null or permission_reference is not null)
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  content_code text not null unique,
  exam_id uuid not null references public.exams(id),
  subject_id uuid not null references public.subjects(id),
  topic_id uuid not null references public.topics(id),
  source_id uuid not null references public.question_sources(id),
  prompt text not null,
  options jsonb not null,
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  year smallint check (year is null or year between 1950 and 2100),
  status text not null default 'draft' check (status in ('draft','review','published','rejected','archived')),
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4)
);

-- Correct answers and explanations are deliberately kept out of the public questions table.
create table if not exists public.question_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_option text not null check (correct_option in ('A','B','C','D')),
  explanation text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.question_packs (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id),
  subject_id uuid not null references public.subjects(id),
  title text not null,
  version integer not null default 1 check (version > 0),
  checksum_sha256 text,
  byte_size bigint,
  status text not null default 'draft' check (status in ('draft','published','retired')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (exam_id, subject_id, version)
);

create table if not exists public.question_pack_items (
  pack_id uuid not null references public.question_packs(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  position integer not null check (position >= 0),
  primary key (pack_id, question_id),
  unique (pack_id, position)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 24),
  exam_id uuid references public.exams(id),
  age_band text check (age_band is null or age_band in ('under_13','13_17','18_plus')),
  target_goal jsonb not null default '{}'::jsonb,
  daily_minutes smallint not null default 10 check (daily_minutes in (5,10,15,20)),
  timezone text not null default 'Africa/Lagos',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_display_name_lower_idx on public.profiles (lower(display_name));

create table if not exists public.user_subjects (
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  priority smallint not null default 1 check (priority between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (user_id, subject_id)
);

-- Store a verification-provider reference, not raw identity documents or guardian ID data.
create table if not exists public.guardian_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('pending','verified','withdrawn','not_required')),
  method text not null,
  provider_reference text,
  policy_version text not null,
  verified_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('swipe','topic','mini_mock','exam')),
  exam_id uuid references public.exams(id),
  subject_id uuid references public.subjects(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 28800),
  source text not null default 'online' check (source in ('online','offline')),
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid not null references public.study_sessions(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  client_attempt_id uuid not null,
  selected_option text not null check (selected_option in ('A','B','C','D')),
  is_correct boolean not null,
  elapsed_ms integer not null default 0 check (elapsed_ms between 0 and 900000),
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, client_attempt_id)
);
create index if not exists attempts_user_answered_idx on public.attempts(user_id, answered_at desc);
create index if not exists attempts_question_idx on public.attempts(question_id);

create table if not exists public.user_topic_stats (
  user_id uuid not null references public.profiles(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  total_attempts integer not null default 0 check (total_attempts >= 0),
  correct_attempts integer not null default 0 check (correct_attempts >= 0 and correct_attempts <= total_attempts),
  last_attempt_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table if not exists public.daily_activity (
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_date date not null,
  sessions_completed smallint not null default 0 check (sessions_completed >= 0),
  questions_answered integer not null default 0 check (questions_answered >= 0),
  study_seconds integer not null default 0 check (study_seconds >= 0),
  coins_earned integer not null default 0 check (coins_earned >= 0),
  primary key (user_id, activity_date)
);

create table if not exists public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create table if not exists public.content_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  reason text not null check (reason in ('wrong_answer','unclear_question','typo','source_concern','other')),
  details text check (details is null or char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);


create table if not exists public.question_import_batches (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  original_file_name text not null,
  status text not null default 'staged' check (status in ('staged','reviewing','completed','rejected')),
  total_rows integer not null default 0 check (total_rows >= 0),
  valid_rows integer not null default 0 check (valid_rows >= 0),
  invalid_rows integer not null default 0 check (invalid_rows >= 0),
  created_at timestamptz not null default now()
);
create table if not exists public.question_import_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.question_import_batches(id) on delete cascade,
  row_number integer not null check (row_number > 0),
  payload jsonb not null,
  validation_errors text[] not null default '{}',
  status text not null default 'staged' check (status in ('staged','approved','rejected','published')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (batch_id, row_number)
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Phase 2 squad/challenge model. Public display should use pseudonymous display_name only.
create table if not exists public.squads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 32),
  invite_code_hash text not null unique,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.squad_members (
  squad_id uuid not null references public.squads(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (squad_id, user_id)
);
create table if not exists public.weekly_challenges (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id),
  subject_id uuid not null references public.subjects(id),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','active','ended')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table if not exists public.challenge_entries (
  challenge_id uuid not null references public.weekly_challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  completed_sessions smallint not null default 0 check (completed_sessions >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  consistency_points integer not null default 0 check (consistency_points >= 0),
  updated_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
create table if not exists public.coin_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (reason in ('session_complete','streak_badge','challenge_complete','cosmetic_purchase')),
  reference_id uuid,
  created_at timestamptz not null default now()
);

-- Phase 2 cosmetic inventory. Purchases must go through a server-side transaction/RPC.
create table if not exists public.cosmetics_catalog (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category text not null check (category in ('theme','avatar_item','profile_badge')),
  asset_path text not null,
  price_coins integer not null default 0 check (price_coins >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.user_cosmetics (
  user_id uuid not null references public.profiles(id) on delete cascade,
  cosmetic_id uuid not null references public.cosmetics_catalog(id) on delete restrict,
  coin_ledger_id uuid references public.coin_ledger(id) on delete set null,
  purchased_at timestamptz not null default now(),
  primary key (user_id, cosmetic_id)
);

-- Role helper relies on server-controlled app_metadata, never user-editable user_metadata.
create or replace function public.has_content_role()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','reviewer'), false);
$$;

-- Enable RLS everywhere.
do $$
declare t text;
begin
  foreach t in array array['exams','subjects','exam_subjects','topics','question_sources','questions','question_answer_keys','question_packs','question_pack_items','profiles','guardian_consents','study_sessions','attempts','user_topic_stats','daily_activity','bookmarks','content_flags','admin_audit_logs','question_import_batches','question_import_rows','user_subjects','squads','squad_members','weekly_challenges','challenge_entries','coin_ledger','cosmetics_catalog','user_cosmetics']
  loop execute format('alter table public.%I enable row level security', t); end loop;
end $$;

-- Public catalogue reads are limited to active/published metadata.
create policy "active exams readable" on public.exams for select using (is_active = true);
create policy "subjects readable" on public.subjects for select using (true);
create policy "active exam subject map readable" on public.exam_subjects for select using (is_active = true);
create policy "topics readable" on public.topics for select using (true);
create policy "verified sources for published items readable" on public.question_sources for select using (rights_status = 'verified' and exists (select 1 from public.questions q where q.source_id = question_sources.id and q.status = 'published'));
create policy "published questions readable" on public.questions for select using (status = 'published');
create policy "published packs readable" on public.question_packs for select using (status = 'published');
create policy "published pack items readable" on public.question_pack_items for select using (
  exists (select 1 from public.question_packs p where p.id = pack_id and p.status = 'published')
  and exists (select 1 from public.questions q where q.id = question_id and q.status = 'published')
);

-- Content editors are assigned via Supabase app_metadata by a trusted admin process.
create policy "content role manages sources" on public.question_sources for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role manages questions" on public.questions for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role manages answer keys" on public.question_answer_keys for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role manages packs" on public.question_packs for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role manages pack items" on public.question_pack_items for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role reviews flags" on public.content_flags for select to authenticated using (public.has_content_role());
create policy "content role updates flags" on public.content_flags for update to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role reads audit" on public.admin_audit_logs for select to authenticated using (public.has_content_role());
create policy "content role inserts audit" on public.admin_audit_logs for insert to authenticated with check (public.has_content_role() and actor_id = auth.uid());
create policy "content role manages import batches" on public.question_import_batches for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "content role manages import rows" on public.question_import_rows for all to authenticated using (public.has_content_role()) with check (public.has_content_role());

-- Profile, consent, session and progress rows are private to their owner.
create policy "profile read own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profile insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profile update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "user manages own subject preferences" on public.user_subjects for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "consent read own" on public.guardian_consents for select to authenticated using (user_id = auth.uid());
create policy "sessions read own" on public.study_sessions for select to authenticated using (user_id = auth.uid());
create policy "sessions insert own" on public.study_sessions for insert to authenticated with check (user_id = auth.uid());
create policy "sessions update own" on public.study_sessions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "attempts read own" on public.attempts for select to authenticated using (user_id = auth.uid());
create policy "topic stats read own" on public.user_topic_stats for select to authenticated using (user_id = auth.uid());
create policy "daily activity read own" on public.daily_activity for select to authenticated using (user_id = auth.uid());
create policy "bookmarks manage own" on public.bookmarks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "flags create own" on public.content_flags for insert to authenticated with check (user_id = auth.uid());
create policy "flags read own" on public.content_flags for select to authenticated using (user_id = auth.uid());

-- Phase 2: only squad members can read their squad/membership; challenge entries are not public by default.
create or replace function public.is_squad_member(p_squad_id uuid)
returns boolean language sql stable security definer
set search_path = public, pg_temp
as $$ select exists (select 1 from public.squad_members sm where sm.squad_id = p_squad_id and sm.user_id = auth.uid()); $$;
create policy "members read squad" on public.squads for select to authenticated using (public.is_squad_member(id));
create policy "members read memberships" on public.squad_members for select to authenticated using (public.is_squad_member(squad_id));
create policy "challenge schedule readable" on public.weekly_challenges for select using (status in ('scheduled','active'));
create policy "user reads own challenge entry" on public.challenge_entries for select to authenticated using (user_id = auth.uid());
create policy "user reads own coin ledger" on public.coin_ledger for select to authenticated using (user_id = auth.uid());
create policy "active cosmetics readable" on public.cosmetics_catalog for select using (is_active = true);
create policy "content role manages cosmetics" on public.cosmetics_catalog for all to authenticated using (public.has_content_role()) with check (public.has_content_role());
create policy "user reads own cosmetics" on public.user_cosmetics for select to authenticated using (user_id = auth.uid());

-- Keep answer-key table inaccessible to normal client roles even though it has RLS.
revoke all on public.question_answer_keys from anon, authenticated;
grant select on public.exams, public.subjects, public.exam_subjects, public.topics, public.questions, public.question_packs, public.question_pack_items, public.question_sources to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.user_subjects to authenticated;
grant select, insert, update on public.study_sessions to authenticated;
grant select on public.attempts, public.user_topic_stats, public.daily_activity, public.guardian_consents to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;
grant select, insert, update on public.content_flags to authenticated;
grant select on public.squads, public.squad_members, public.weekly_challenges, public.challenge_entries, public.coin_ledger, public.user_cosmetics to authenticated;
grant select on public.cosmetics_catalog to anon, authenticated;
grant insert, update, delete on public.cosmetics_catalog to authenticated;
grant execute on function public.is_squad_member(uuid) to authenticated;

-- Attempt submission is the only learner-facing path to answer keys and attempt inserts.
create or replace function public.submit_attempt(
  p_client_attempt_id uuid,
  p_session_id uuid,
  p_question_id uuid,
  p_selected_option text,
  p_elapsed_ms integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_question public.questions%rowtype;
  v_key public.question_answer_keys%rowtype;
  v_attempt public.attempts%rowtype;
  v_correct boolean;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_client_attempt_id is null or p_session_id is null or p_question_id is null then raise exception 'Missing attempt identifiers'; end if;
  if p_selected_option not in ('A','B','C','D') then raise exception 'Invalid selected option'; end if;
  if p_elapsed_ms is null or p_elapsed_ms < 0 or p_elapsed_ms > 900000 then raise exception 'Invalid elapsed time'; end if;

  if (select count(*) from public.attempts a where a.user_id = v_user_id and a.created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Attempt rate limit exceeded';
  end if;
  if not exists (select 1 from public.study_sessions s where s.id = p_session_id and s.user_id = v_user_id) then
    raise exception 'Session not found';
  end if;
  select * into v_question from public.questions where id = p_question_id and status = 'published';
  if not found then raise exception 'Question not available'; end if;
  if not exists (select 1 from jsonb_array_elements(v_question.options) as opts(option) where opts.option ->> 'id' = p_selected_option) then
    raise exception 'Option does not belong to this question';
  end if;
  select * into v_key from public.question_answer_keys where question_id = p_question_id;
  if not found then raise exception 'Answer key unavailable'; end if;

  v_correct := p_selected_option = v_key.correct_option;
  insert into public.attempts(user_id, session_id, question_id, client_attempt_id, selected_option, is_correct, elapsed_ms)
  values (v_user_id, p_session_id, p_question_id, p_client_attempt_id, p_selected_option, v_correct, p_elapsed_ms)
  on conflict (user_id, client_attempt_id) do nothing
  returning * into v_attempt;

  if not found then
    select * into v_attempt from public.attempts where user_id = v_user_id and client_attempt_id = p_client_attempt_id;
    return jsonb_build_object(
      'attemptId', v_attempt.id,
      'isCorrect', v_attempt.is_correct,
      'correctOption', v_key.correct_option,
      'explanation', v_key.explanation,
      'topicId', v_question.topic_id,
      'duplicate', true
    );
  end if;

  insert into public.user_topic_stats(user_id, topic_id, total_attempts, correct_attempts, last_attempt_at, updated_at)
  values (v_user_id, v_question.topic_id, 1, case when v_correct then 1 else 0 end, now(), now())
  on conflict (user_id, topic_id) do update set
    total_attempts = public.user_topic_stats.total_attempts + 1,
    correct_attempts = public.user_topic_stats.correct_attempts + case when v_correct then 1 else 0 end,
    last_attempt_at = now(), updated_at = now();

  return jsonb_build_object(
    'attemptId', v_attempt.id,
    'isCorrect', v_correct,
    'correctOption', v_key.correct_option,
    'explanation', v_key.explanation,
    'topicId', v_question.topic_id,
    'duplicate', false
  );
end;
$$;
revoke all on function public.submit_attempt(uuid,uuid,uuid,text,integer) from public, anon;
grant execute on function public.submit_attempt(uuid,uuid,uuid,text,integer) to authenticated;

-- Keep catalog metadata read-only for learners; migrations/service workflows own all other writes.
grant select, insert, update, delete on public.question_sources, public.question_answer_keys, public.questions, public.question_packs, public.question_pack_items to authenticated;
grant select, insert on public.content_flags to authenticated;
grant select, insert on public.admin_audit_logs to authenticated;
grant select, insert, update, delete on public.question_import_batches, public.question_import_rows to authenticated;
revoke all on function public.is_squad_member(uuid) from public, anon;

grant update on public.content_flags to authenticated;

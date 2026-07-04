-- Discovery Tracker — Phase 1 schema
-- Run this in the Supabase SQL editor, then run seed.sql.
-- No auth in this phase: RLS is enabled but fully permissive for the anon role (demo scope).

-- ---------------------------------------------------------------------------
-- Reset (safe to re-run)
-- ---------------------------------------------------------------------------
drop table if exists chat_history cascade;
drop table if exists activities cascade;
drop table if exists reminders cascade;
drop table if exists document_requests cascade;
drop table if exists matters cascade;
drop table if exists clients cascade;
drop type if exists document_status cascade;

-- ---------------------------------------------------------------------------
-- Enum: the five document statuses
-- ---------------------------------------------------------------------------
create type document_status as enum ('Missing', 'Uploaded', 'Needs Fix', 'Approved', 'Rejected');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table clients (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  email      text,
  phone      text,
  created_at timestamptz not null default now()
);

create table matters (
  id                    uuid primary key default gen_random_uuid(),
  client_id             uuid not null references clients(id) on delete cascade,
  matter_number         text not null,
  case_type             text not null default 'Divorce',
  status                text not null default 'Discovery',
  opposing_party        text,
  filing_date           date,
  completion_percentage int not null default 0,
  created_at            timestamptz not null default now()
);

create table document_requests (
  id             uuid primary key default gen_random_uuid(),
  matter_id      uuid not null references matters(id) on delete cascade,
  title          text not null,
  description    text,
  category       text not null,
  status         document_status not null default 'Missing',
  file_url       text,
  file_name      text,
  uploaded_at    timestamptz,
  due_date       date,
  reviewer_notes text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table reminders (
  id                  uuid primary key default gen_random_uuid(),
  matter_id           uuid references matters(id) on delete cascade,
  document_request_id uuid references document_requests(id) on delete cascade,
  message             text not null,
  remind_at           timestamptz,
  sent                boolean not null default false,
  created_at          timestamptz not null default now()
);

create table activities (
  id         uuid primary key default gen_random_uuid(),
  matter_id  uuid not null references matters(id) on delete cascade,
  actor      text not null check (actor in ('client', 'paralegal', 'system')),
  action     text not null,
  detail     text,
  created_at timestamptz not null default now()
);

create table chat_history (
  id                  uuid primary key default gen_random_uuid(),
  matter_id           uuid not null references matters(id) on delete cascade,
  document_request_id uuid references document_requests(id) on delete cascade,
  role                text not null check (role in ('user', 'assistant')),
  content             text not null,
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes on foreign keys
-- ---------------------------------------------------------------------------
create index idx_matters_client_id            on matters(client_id);
create index idx_document_requests_matter_id  on document_requests(matter_id);
create index idx_document_requests_status     on document_requests(status);
create index idx_reminders_document_id        on reminders(document_request_id);
create index idx_reminders_matter_id          on reminders(matter_id);
create index idx_activities_matter_id         on activities(matter_id);
create index idx_chat_history_matter_id       on chat_history(matter_id);
create index idx_chat_history_document_id     on chat_history(document_request_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger for document_requests
-- ---------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_document_requests_updated_at
  before update on document_requests
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS: enabled, but permissive for anon (no auth in this phase)
-- ---------------------------------------------------------------------------
alter table clients           enable row level security;
alter table matters           enable row level security;
alter table document_requests enable row level security;
alter table reminders         enable row level security;
alter table activities        enable row level security;
alter table chat_history      enable row level security;

do $$
declare t text;
begin
  foreach t in array array['clients','matters','document_requests','reminders','activities','chat_history']
  loop
    execute format('create policy "anon_all_%1$s" on %1$s for all to anon, authenticated using (true) with check (true);', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for uploaded documents
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

drop policy if exists "documents_anon_read"   on storage.objects;
drop policy if exists "documents_anon_insert" on storage.objects;
drop policy if exists "documents_anon_update" on storage.objects;

create policy "documents_anon_read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'documents');

create policy "documents_anon_insert"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'documents');

create policy "documents_anon_update"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'documents') with check (bucket_id = 'documents');

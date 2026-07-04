-- Discovery Tracker — Phase 1 one-shot database setup
-- ---------------------------------------------------------------------------
-- Paste this ENTIRE file into the Supabase SQL Editor and click Run.
-- Idempotent: safe to re-run — it drops & recreates the schema, then reseeds.
-- This file is supabase/schema.sql + supabase/seed.sql combined, in order.
-- ---------------------------------------------------------------------------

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


-- Discovery Tracker — Phase 1 seed data
-- Run AFTER schema.sql, in the Supabase SQL editor.
-- 5 divorce clients, 5 matters, 27 document requests, reminders + activity feed.
-- Fixed UUIDs keep foreign keys deterministic and re-runnable.

-- Clear existing rows (cascades to children)
delete from clients;

-- ---------------------------------------------------------------------------
-- Clients
-- ---------------------------------------------------------------------------
insert into clients (id, full_name, email, phone) values
  ('a0000000-0000-0000-0000-000000000001', 'Sarah Whitfield',  'sarah.whitfield@example.com',  '(415) 555-0142'),
  ('a0000000-0000-0000-0000-000000000002', 'James Okafor',     'james.okafor@example.com',     '(312) 555-0158'),
  ('a0000000-0000-0000-0000-000000000003', 'Emily Rossi',      'emily.rossi@example.com',      '(206) 555-0173'),
  ('a0000000-0000-0000-0000-000000000004', 'Priya Deshpande',  'priya.deshpande@example.com',  '(408) 555-0181'),
  ('a0000000-0000-0000-0000-000000000005', 'Marcus Bennett',   'marcus.bennett@example.com',   '(617) 555-0195');

-- ---------------------------------------------------------------------------
-- Matters (one divorce matter per client)
-- ---------------------------------------------------------------------------
insert into matters (id, client_id, matter_number, case_type, status, opposing_party, filing_date) values
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'DIV-2026-0142', 'Divorce', 'Discovery', 'Michael Whitfield', '2026-03-14'),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'DIV-2026-0158', 'Divorce', 'Discovery', 'Adaeze Okafor',     '2026-04-02'),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', 'DIV-2026-0173', 'Divorce', 'Discovery', 'Daniel Rossi',      '2026-04-21'),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000004', 'DIV-2026-0181', 'Divorce', 'Discovery', 'Rohan Deshpande',   '2026-05-09'),
  ('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000005', 'DIV-2026-0195', 'Divorce', 'Discovery', 'Laura Bennett',     '2026-05-28');

-- ---------------------------------------------------------------------------
-- Document requests (27 total)
-- storage base for mock "uploaded" files
-- ---------------------------------------------------------------------------
insert into document_requests
  (matter_id, title, description, category, status, file_url, file_name, uploaded_at, due_date, reviewer_notes) values

-- Sarah Whitfield (6)
('b0000000-0000-0000-0000-000000000001', 'Federal Tax Returns (last 3 years)', 'Complete signed 1040s for 2023, 2024, and 2025 including all schedules.', 'Financial', 'Approved',  'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/whitfield-tax-returns.pdf', 'whitfield-tax-returns.pdf', '2026-06-18 14:20:00+00', null, null),
('b0000000-0000-0000-0000-000000000001', 'Recent Pay Stubs (3 months)', 'Most recent three months of pay stubs from current employer.', 'Financial', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/whitfield-paystubs.pdf', 'whitfield-paystubs.pdf', '2026-06-27 09:05:00+00', null, null),
('b0000000-0000-0000-0000-000000000001', 'Joint Checking Account Statements', 'Twelve months of statements for the joint checking account.', 'Financial', 'Needs Fix', null, null, null, null, 'Statements for February and March 2026 are missing — please re-upload the complete range.'),
('b0000000-0000-0000-0000-000000000001', 'Marital Home Mortgage Statement', 'Latest mortgage statement showing principal balance and escrow.', 'Property', 'Missing', null, null, null, '2026-07-15', null),
('b0000000-0000-0000-0000-000000000001', 'Parenting Time Schedule', 'Proposed weekly parenting schedule for the two minor children.', 'Children', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/whitfield-parenting.pdf', 'whitfield-parenting-schedule.pdf', '2026-06-10 16:40:00+00', null, null),
('b0000000-0000-0000-0000-000000000001', 'Marriage Certificate', 'Certified copy of the marriage certificate.', 'Personal', 'Missing', null, null, null, '2026-07-20', null),

-- James Okafor (6)
('b0000000-0000-0000-0000-000000000002', 'Federal Tax Returns (last 3 years)', 'Complete signed 1040s for 2023, 2024, and 2025 including all schedules.', 'Financial', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/okafor-tax-returns.pdf', 'okafor-tax-returns.pdf', '2026-06-29 11:15:00+00', null, null),
('b0000000-0000-0000-0000-000000000002', 'Retirement Account Statements (401k)', 'Most recent quarterly statement for all retirement accounts.', 'Financial', 'Rejected', null, null, null, null, 'Uploaded file was a screenshot of the login page, not the statement. Please provide the full PDF statement.'),
('b0000000-0000-0000-0000-000000000002', 'Credit Card Statements (6 months)', 'Six months of statements for all personal and joint cards.', 'Financial', 'Missing', null, null, null, '2026-07-12', null),
('b0000000-0000-0000-0000-000000000002', 'Vehicle Title — 2022 Honda Pilot', 'Copy of the title or current registration for the family vehicle.', 'Property', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/okafor-vehicle-title.pdf', 'okafor-vehicle-title.pdf', '2026-06-15 13:00:00+00', null, null),
('b0000000-0000-0000-0000-000000000002', 'Health Insurance Policy', 'Current health insurance policy and coverage summary.', 'Insurance', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/okafor-health-insurance.pdf', 'okafor-health-insurance.pdf', '2026-06-30 08:45:00+00', null, null),
('b0000000-0000-0000-0000-000000000002', 'Childcare Expense Records', 'Receipts and invoices for childcare over the last 12 months.', 'Children', 'Missing', null, null, null, '2026-07-18', null),

-- Emily Rossi (5)
('b0000000-0000-0000-0000-000000000003', 'Federal Tax Returns (last 3 years)', 'Complete signed 1040s for 2023, 2024, and 2025 including all schedules.', 'Financial', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/rossi-tax-returns.pdf', 'rossi-tax-returns.pdf', '2026-06-05 10:30:00+00', null, null),
('b0000000-0000-0000-0000-000000000003', 'Bank Statements — Savings', 'Twelve months of savings account statements.', 'Financial', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/rossi-savings.pdf', 'rossi-savings-statements.pdf', '2026-06-08 12:10:00+00', null, null),
('b0000000-0000-0000-0000-000000000003', 'Property Appraisal — Marital Home', 'Recent independent appraisal of the marital residence.', 'Property', 'Needs Fix', null, null, null, null, 'Appraisal is dated 2023 — court requires an appraisal within the last 12 months.'),
('b0000000-0000-0000-0000-000000000003', 'Monthly Expense Worksheet', 'Completed worksheet detailing monthly household expenses.', 'Personal', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/rossi-expenses.xlsx', 'rossi-expense-worksheet.xlsx', '2026-06-28 15:25:00+00', null, null),
('b0000000-0000-0000-0000-000000000003', 'Life Insurance Policy', 'Declarations page for any active life insurance policies.', 'Insurance', 'Missing', null, null, null, '2026-07-22', null),

-- Priya Deshpande (5)
('b0000000-0000-0000-0000-000000000004', 'Federal Tax Returns (last 3 years)', 'Complete signed 1040s for 2023, 2024, and 2025 including all schedules.', 'Financial', 'Missing', null, null, null, '2026-07-10', null),
('b0000000-0000-0000-0000-000000000004', 'Investment Account Statements', 'Most recent statements for brokerage and investment accounts.', 'Financial', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/deshpande-investments.pdf', 'deshpande-investment-statements.pdf', '2026-07-01 09:50:00+00', null, null),
('b0000000-0000-0000-0000-000000000004', 'Deed — Rental Property', 'Recorded deed for the jointly owned rental property.', 'Property', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/deshpande-deed.pdf', 'deshpande-rental-deed.pdf', '2026-06-20 14:05:00+00', null, null),
('b0000000-0000-0000-0000-000000000004', 'School Records — Minor Child', 'Current-year report cards and enrollment records.', 'Children', 'Missing', null, null, null, '2026-07-25', null),
('b0000000-0000-0000-0000-000000000004', 'Prenuptial Agreement', 'Signed copy of the prenuptial agreement, if any.', 'Personal', 'Rejected', null, null, null, null, 'Document is unsigned. A fully executed copy with both signatures is required.'),

-- Marcus Bennett (5)
('b0000000-0000-0000-0000-000000000005', 'Recent Pay Stubs (3 months)', 'Most recent three months of pay stubs from current employer.', 'Financial', 'Approved', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/bennett-paystubs.pdf', 'bennett-paystubs.pdf', '2026-06-12 11:40:00+00', null, null),
('b0000000-0000-0000-0000-000000000005', 'Business Financial Statements', 'Profit & loss and balance sheet for the client-owned business.', 'Financial', 'Needs Fix', null, null, null, null, 'Balance sheet was included but the profit & loss statement is missing.'),
('b0000000-0000-0000-0000-000000000005', 'Mortgage Statement — Vacation Home', 'Latest mortgage statement for the secondary residence.', 'Property', 'Uploaded', 'https://wtnqjyzrnqgkonirynuc.supabase.co/storage/v1/object/public/documents/seed/bennett-mortgage.pdf', 'bennett-vacation-mortgage.pdf', '2026-06-30 17:20:00+00', null, null),
('b0000000-0000-0000-0000-000000000005', 'Marriage Certificate', 'Certified copy of the marriage certificate.', 'Personal', 'Missing', null, null, null, '2026-07-14', null),
('b0000000-0000-0000-0000-000000000005', 'Auto Insurance Policy', 'Declarations page for all insured household vehicles.', 'Insurance', 'Missing', null, null, null, '2026-07-19', null);

-- ---------------------------------------------------------------------------
-- Completion percentage per matter (share of Approved documents)
-- Mirrors the recalculation the client upload flow performs after each upload.
-- ---------------------------------------------------------------------------
update matters m
set completion_percentage = coalesce((
  select round(100.0 * count(*) filter (where d.status = 'Approved') / nullif(count(*), 0))
  from document_requests d
  where d.matter_id = m.id
), 0);

-- ---------------------------------------------------------------------------
-- Reminders (on outstanding documents)
-- ---------------------------------------------------------------------------
insert into reminders (matter_id, document_request_id, message, remind_at, sent)
select d.matter_id, d.id, 'Reminder: "' || d.title || '" is due soon. Please upload it at your earliest convenience.', d.due_date - interval '3 days', false
from document_requests d
where d.status = 'Missing' and d.due_date is not null;

-- ---------------------------------------------------------------------------
-- Activity feed
-- ---------------------------------------------------------------------------
insert into activities (matter_id, actor, action, detail, created_at) values
  ('b0000000-0000-0000-0000-000000000001', 'client',    'uploaded',  'Uploaded "Recent Pay Stubs (3 months)"',            '2026-06-27 09:05:00+00'),
  ('b0000000-0000-0000-0000-000000000001', 'paralegal', 'approved',  'Approved "Federal Tax Returns (last 3 years)"',     '2026-06-18 14:25:00+00'),
  ('b0000000-0000-0000-0000-000000000001', 'paralegal', 'flagged',   'Marked "Joint Checking Account Statements" as Needs Fix', '2026-06-22 10:15:00+00'),
  ('b0000000-0000-0000-0000-000000000002', 'client',    'uploaded',  'Uploaded "Federal Tax Returns (last 3 years)"',     '2026-06-29 11:15:00+00'),
  ('b0000000-0000-0000-0000-000000000002', 'paralegal', 'rejected',  'Rejected "Retirement Account Statements (401k)"',   '2026-06-25 13:30:00+00'),
  ('b0000000-0000-0000-0000-000000000003', 'paralegal', 'approved',  'Approved "Bank Statements — Savings"',              '2026-06-08 12:15:00+00'),
  ('b0000000-0000-0000-0000-000000000003', 'paralegal', 'flagged',   'Marked "Property Appraisal — Marital Home" as Needs Fix', '2026-06-19 09:00:00+00'),
  ('b0000000-0000-0000-0000-000000000004', 'client',    'uploaded',  'Uploaded "Investment Account Statements"',          '2026-07-01 09:50:00+00'),
  ('b0000000-0000-0000-0000-000000000004', 'paralegal', 'rejected',  'Rejected "Prenuptial Agreement"',                   '2026-06-24 16:05:00+00'),
  ('b0000000-0000-0000-0000-000000000005', 'client',    'uploaded',  'Uploaded "Mortgage Statement — Vacation Home"',     '2026-06-30 17:20:00+00'),
  ('b0000000-0000-0000-0000-000000000005', 'system',    'reminder',  'Sent reminder for "Marriage Certificate"',          '2026-07-11 08:00:00+00');

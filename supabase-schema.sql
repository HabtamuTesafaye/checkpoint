-- Checkpoint: approvals table
-- Run this in your Supabase SQL Editor

create table if not exists approvals (
  id           uuid primary key default gen_random_uuid(),
  question     text not null,
  context      jsonb default '{}',
  status       text default 'pending',
  -- pending | approved | rejected | auto_approved | timed_out
  reason       text,
  decided_by   text,
  decided_at   timestamptz,
  created_at   timestamptz default now(),
  expires_at   timestamptz,
  risk_level   text,
  -- low | medium | high | critical
  channel      text,
  -- whatsapp | telegram | email | dashboard
  agent_id     text,
  project_id   text
);

-- Enable realtime on this table
alter publication supabase_realtime add table approvals;

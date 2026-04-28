-- FLAIRA Database Schema
-- Run this SQL in your Supabase SQL editor to create all required tables

-- Enable pgvector extension (if not already enabled)
create extension if not exists vector;

-- Users table for authentication
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  name text,
  created_at timestamptz default now()
);

-- Sessions table for authentication
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token text unique not null,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- Create indexes for users and sessions
create index if not exists idx_users_email on users(email);
create index if not exists idx_sessions_token on sessions(token);
create index if not exists idx_sessions_user_id on sessions(user_id);

-- User styles table for RAG
create table if not exists user_styles (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  source text not null,
  content text not null,
  embedding vector(1536),
  created_at timestamptz default now()
);

-- Drafts table for saved content
create table if not exists drafts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  title text,
  content text not null,
  status text default 'draft',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Automation jobs table
create table if not exists automation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  platform text default 'linkedin',
  tone text default 'concise',
  topic_seed text default 'AI news',
  hour int default 9,
  minute int default 0,
  timezone text default 'UTC',
  campaign_id text,
  created_at timestamptz default now()
);

-- Automation logs table
create table if not exists automation_logs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references automation_jobs(id) on delete cascade,
  status text not null,
  message text,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Campaigns table
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  platform text not null,
  tone text not null,
  topics jsonb default '[]'::jsonb,
  schedule jsonb default '{}'::jsonb,
  voice_matches jsonb default '[]'::jsonb,
  status text default 'draft',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Campaign posts table
create table if not exists campaign_posts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns(id) on delete cascade,
  user_id text not null,
  topic text,
  content text not null,
  hashtags text,
  status text default 'draft',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Post metrics table for analytics
create table if not exists post_metrics (
  id uuid primary key default gen_random_uuid(),
  post_id text not null,
  campaign_id text,
  user_id text not null,
  platform text not null,
  metrics jsonb default '{}'::jsonb,
  tracked_at timestamptz default now()
);

-- Add user_id column if it doesn't exist (for existing tables)
do $$ 
begin
  if not exists (select 1 from information_schema.columns 
                 where table_name = 'post_metrics' and column_name = 'user_id') then
    alter table post_metrics add column user_id text;
  end if;
end $$;

-- Add campaign_id column to automation_jobs if it doesn't exist
do $$ 
begin
  if not exists (select 1 from information_schema.columns 
                 where table_name = 'automation_jobs' and column_name = 'campaign_id') then
    alter table automation_jobs add column campaign_id text;
  end if;
end $$;

-- Create indexes for better performance
create index if not exists idx_user_styles_user_id on user_styles(user_id);
create index if not exists idx_drafts_user_id on drafts(user_id);
create index if not exists idx_campaigns_user_id on campaigns(user_id);
create index if not exists idx_campaign_posts_campaign_id on campaign_posts(campaign_id);
create index if not exists idx_post_metrics_post_id on post_metrics(post_id);
create index if not exists idx_post_metrics_campaign_id on post_metrics(campaign_id);

-- Vector index (requires more memory - run separately if needed)
-- Temporarily increase maintenance_work_mem if you get memory errors
-- SET maintenance_work_mem = '128MB';
-- create index if not exists idx_user_styles_embedding on user_styles using ivfflat (embedding vector_cosine_ops) with (lists = 10);
-- Or create it later after you have some data in the table

-- RPC function for vector similarity search
create or replace function match_user_styles(uid text, query_embedding vector, match_count int)
returns table(content text, score float)
language sql stable parallel safe as $$
  select content, 1 - (embedding <=> query_embedding) as score
  from user_styles
  where user_id = uid
  order by embedding <=> query_embedding
  limit match_count;
$$;


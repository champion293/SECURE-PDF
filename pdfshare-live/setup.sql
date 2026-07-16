-- ============================================================
-- PDF SHARE — Supabase Table Setup
-- Ise Supabase Dashboard > SQL Editor mein paste karke RUN karein
-- ============================================================

create table if not exists files (
  id text primary key,
  name text not null,
  type text not null,
  data text not null,          -- base64 file data (data URL)
  password text,                -- 1-10 digit password, null agar set nahi
  view_limit integer,           -- null matlab unlimited views
  views integer default 0,
  created_at timestamp with time zone default now()
);

-- Row Level Security enable karna zaroori hai
alter table files enable row level security;

-- Kisi ko bhi (bina login) naya record insert karne dein (Upload)
create policy "Allow public insert"
on files for insert
to anon
with check (true);

-- Kisi ko bhi (bina login) record read karne dein (View / Download)
create policy "Allow public select"
on files for select
to anon
using (true);

-- Kisi ko bhi (bina login) views count update karne dein
create policy "Allow public update views"
on files for update
to anon
using (true)
with check (true);

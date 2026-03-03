-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard → SQL Editor)

-- 1. Boards table
create table boards (
  id text primary key,
  name text not null default 'My Vision Board',
  background_color text not null default '#fdf6f0',
  background_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Board items table
create table board_items (
  id text primary key,
  board_id text not null references boards(id) on delete cascade,
  type text not null check (type in ('text', 'image', 'video')),
  x double precision not null default 0,
  y double precision not null default 0,
  width double precision not null default 200,
  height double precision not null default 200,
  z_index integer not null default 0,
  rotation double precision not null default 0,
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_board_items_board_id on board_items(board_id);

-- 3. Auto-update updated_at timestamps
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger boards_updated_at
  before update on boards
  for each row execute function update_updated_at();

create trigger board_items_updated_at
  before update on board_items
  for each row execute function update_updated_at();

-- 4. Enable Row Level Security (allow all access via anon key for now)
alter table boards enable row level security;
alter table board_items enable row level security;

create policy "Allow all access to boards" on boards
  for all using (true) with check (true);

create policy "Allow all access to board_items" on board_items
  for all using (true) with check (true);

-- 5. Create storage bucket for media files (images/videos)
insert into storage.buckets (id, name, public)
values ('media', 'media', true);

create policy "Allow all uploads to media" on storage.objects
  for insert with check (bucket_id = 'media');

create policy "Allow all reads from media" on storage.objects
  for select using (bucket_id = 'media');

create policy "Allow all deletes from media" on storage.objects
  for delete using (bucket_id = 'media');

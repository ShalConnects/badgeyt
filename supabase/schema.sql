-- BadgeYT schema — run once in Supabase SQL Editor
create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password text,
  image text,
  stripe_customer_id text,
  paddle_customer_id text,
  ls_customer_id text,
  ls_variant_id text,
  ls_subscription_id text,
  has_access boolean not null default false,
  png_export_count integer not null default 0,
  subscription_status text not null default 'none',
  subscription_id text,
  magic_token_hash text,
  magic_token_expires timestamptz,
  youtube_access_token text,
  youtube_refresh_token text,
  youtube_token_expires timestamptz,
  youtube_channel_id text,
  youtube_channel_title text,
  pending_deletion boolean not null default false,
  deletion_scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists users_stripe_customer_id_idx on users (stripe_customer_id);
create index if not exists users_paddle_customer_id_idx on users (paddle_customer_id);
create index if not exists users_ls_customer_id_idx on users (ls_customer_id);
create index if not exists users_magic_token_hash_idx on users (magic_token_hash);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  source text not null default 'website',
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists yt_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  channel_id text not null,
  channel_title text,
  channel_thumb text,
  min_views integer not null default 100000,
  badge_id text not null default 'seal',
  badge_config jsonb not null default '{"position":"br","scale":1,"rotate":0,"bottomText":"VIEWS"}'::jsonb,
  selected_videos jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists yt_projects_user_id_idx on yt_projects (user_id);

-- One cloud project per user+channel (keep newest, then enforce)
delete from yt_projects
where id in (
  select id from (
    select id,
      row_number() over (
        partition by user_id, channel_id
        order by updated_at desc, id desc
      ) as rn
    from yt_projects
  ) ranked
  where rn > 1
);
create unique index if not exists yt_projects_user_channel_uidx
  on yt_projects (user_id, channel_id);

-- Atomic free-tier PNG reservation (returns new count or null if denied)
create or replace function consume_free_pngs(p_user_id uuid, p_n integer, p_limit integer)
returns integer
language plpgsql
as $$
declare
  v_count integer;
  v_pro boolean;
begin
  select has_access, png_export_count into v_pro, v_count
  from users where id = p_user_id for update;

  if not found then
    return null;
  end if;

  if v_pro then
    return -1; -- pro sentinel
  end if;

  if v_count + p_n > p_limit then
    return null;
  end if;

  update users
  set png_export_count = v_count + p_n, updated_at = now()
  where id = p_user_id
  returning png_export_count into v_count;

  return v_count;
end;
$$;

create or replace function refund_free_pngs(p_user_id uuid, p_n integer)
returns void
language plpgsql
as $$
begin
  update users
  set png_export_count = greatest(0, png_export_count - p_n), updated_at = now()
  where id = p_user_id and has_access = false and png_export_count >= p_n;
end;
$$;

-- Defence in depth: the app only uses the service-role key, so deny everything else.
alter table users enable row level security;
alter table leads enable row level security;
alter table yt_projects enable row level security;

-- Private bucket for original thumbnails (re-push/edit never badges an already-badged frame)
insert into storage.buckets (id, name, public) values ('thumb-sources', 'thumb-sources', false)
on conflict (id) do nothing;

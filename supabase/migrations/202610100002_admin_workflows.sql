alter table public.site_content
  drop constraint if exists site_content_kind_check;

alter table public.site_content
  add constraint site_content_kind_check check (
    kind in (
      'assignments',
      'categories',
      'faqs',
      'notifications',
      'official_links',
      'posts',
      'programmes',
      'settings',
      'subjects'
    )
  );

create sequence if not exists public.site_assignment_id_seq;

select setval(
  'public.site_assignment_id_seq',
  greatest(
    coalesce(
      max(case
        when payload ->> 'id' ~ '^[0-9]+$' then (payload ->> 'id')::bigint
        else null
      end),
      1
    ),
    1
  ),
  coalesce(
    max(case
      when payload ->> 'id' ~ '^[0-9]+$' then (payload ->> 'id')::bigint
      else null
    end),
    0
  ) > 0
)
from public.site_content
where kind = 'assignments';

create or replace function public.reserve_site_assignment_ids(p_count integer)
returns table (assignment_id bigint)
language sql
volatile
security definer
set search_path = ''
as $$
  select nextval('public.site_assignment_id_seq'::regclass)
  from generate_series(1, least(greatest(coalesce(p_count, 0), 0), 5000));
$$;

revoke all on function public.reserve_site_assignment_ids(integer) from public, anon, authenticated;
grant execute on function public.reserve_site_assignment_ids(integer) to service_role;

create table if not exists public.automation_api_keys (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  key_prefix text not null,
  secret_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index if not exists automation_api_keys_active_idx
  on public.automation_api_keys (created_at desc)
  where revoked_at is null;

alter table public.automation_api_keys enable row level security;
revoke all on public.automation_api_keys from public, anon, authenticated;
grant all on public.automation_api_keys to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read IGNOUS site media" on storage.objects;
create policy "Public read IGNOUS site media"
on storage.objects for select to anon, authenticated
using (bucket_id = 'site-media');

drop policy if exists "Admins upload IGNOUS site media" on storage.objects;
create policy "Admins upload IGNOUS site media"
on storage.objects for insert to authenticated
with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins update IGNOUS site media" on storage.objects;
create policy "Admins update IGNOUS site media"
on storage.objects for update to authenticated
using (bucket_id = 'site-media' and public.is_site_admin())
with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "Admins delete IGNOUS site media" on storage.objects;
create policy "Admins delete IGNOUS site media"
on storage.objects for delete to authenticated
using (bucket_id = 'site-media' and public.is_site_admin());

create table if not exists public.site_content (
  kind text not null,
  content_key text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (kind, content_key),
  constraint site_content_kind_check check (
    kind in (
      'assignments',
      'faqs',
      'notifications',
      'official_links',
      'posts',
      'programmes',
      'settings',
      'subjects'
    )
  )
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  student_name text not null check (char_length(student_name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  enrollment_no text not null default '' check (char_length(enrollment_no) <= 32),
  programme text not null default '' check (char_length(programme) <= 80),
  subject_code text not null default '' check (char_length(subject_code) <= 40),
  category text not null check (char_length(category) between 1 and 120),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Replied', 'Closed')),
  admin_reply text not null default '' check (char_length(admin_reply) <= 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.ticket_submission_limits (
  requester_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists support_tickets_created_at_idx
  on public.support_tickets (created_at desc);
create index if not exists ticket_submission_limits_created_at_idx
  on public.ticket_submission_limits (requester_hash, created_at desc);

create or replace function public.set_support_ticket_code()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.ticket_code is null or new.ticket_code = '' then
    new.ticket_code := case
      when new.category = 'Contact Form' then 'CNT-'
      else 'IGN-'
    end || upper(replace(gen_random_uuid()::text, '-', ''));
  end if;
  return new;
end;
$$;

drop trigger if exists support_ticket_code_before_insert on public.support_tickets;
create trigger support_ticket_code_before_insert
before insert on public.support_tickets
for each row execute function public.set_support_ticket_code();

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and raw_app_meta_data ->> 'site_role' = 'admin'
  );
$$;

revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

alter table public.site_content enable row level security;
alter table public.support_tickets enable row level security;
alter table public.ticket_submission_limits enable row level security;

drop policy if exists "Public read published site content" on public.site_content;
create policy "Public read published site content"
on public.site_content for select to anon, authenticated
using (
  kind <> 'posts'
  or coalesce(payload ->> 'status', 'published') = 'published'
);

drop policy if exists "Admins manage site content" on public.site_content;
create policy "Admins manage site content"
on public.site_content for all to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

drop policy if exists "Admins read support tickets" on public.support_tickets;
create policy "Admins read support tickets"
on public.support_tickets for select to authenticated
using (public.is_site_admin());

drop policy if exists "Admins update support tickets" on public.support_tickets;
create policy "Admins update support tickets"
on public.support_tickets for update to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

drop policy if exists "Service role manages submission limits" on public.ticket_submission_limits;
create policy "Service role manages submission limits"
on public.ticket_submission_limits for all to service_role
using (true)
with check (true);

revoke all on public.site_content, public.support_tickets, public.ticket_submission_limits from public;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;
grant select, update on public.support_tickets to authenticated;
grant insert on public.support_tickets to service_role;
grant select, insert, delete on public.ticket_submission_limits to service_role;
grant usage on schema public to anon, authenticated;

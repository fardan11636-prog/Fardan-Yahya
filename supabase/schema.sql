create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 role text not null default 'citizen' check (role in ('citizen','admin')),
 created_at timestamptz not null default now()
);
create table if not exists public.cases (
 id uuid primary key default gen_random_uuid(),
 tracking_number text not null unique check (tracking_number ~ '^DR-PES-[0-9]{4}-[0-9]{4}$'),
 title text not null check (char_length(title) between 3 and 160),
 category text not null default 'Other',
 status text not null default 'Filed',
 assigned_office text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.hearings (
 id uuid primary key default gen_random_uuid(),
 case_id uuid not null references public.cases(id) on delete cascade,
 scheduled_at timestamptz not null,
 courtroom text,
 status text not null default 'Scheduled' check(status in ('Scheduled','Held','Postponed','Cancelled')),
 postponement_reason text,
 created_at timestamptz not null default now()
);
create table if not exists public.case_events (
 id uuid primary key default gen_random_uuid(),
 case_id uuid not null references public.cases(id) on delete cascade,
 event_type text not null,
 description text not null,
 created_at timestamptz not null default now(),
 created_by uuid references auth.users(id)
);
create table if not exists public.notifications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete cascade,
 case_id uuid references public.cases(id) on delete cascade,
 title text not null,
 message text not null,
 is_read boolean not null default false,
 created_at timestamptz not null default now()
);
create index if not exists cases_tracking_number_idx on public.cases(tracking_number);
create index if not exists case_events_case_created_idx on public.case_events(case_id,created_at);
create index if not exists hearings_case_scheduled_idx on public.hearings(case_id,scheduled_at);
create or replace function public.is_daira_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
alter table public.profiles enable row level security;
alter table public.cases enable row level security;
alter table public.hearings enable row level security;
alter table public.case_events enable row level security;
alter table public.notifications enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using(id=auth.uid() or public.is_daira_admin());
drop policy if exists "citizen profile insert" on public.profiles;
create policy "citizen profile insert" on public.profiles for insert to authenticated with check(id=auth.uid() and role='citizen');
drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for update to authenticated using(public.is_daira_admin()) with check(public.is_daira_admin());
drop policy if exists "public read case tracking" on public.cases;
create policy "public read case tracking" on public.cases for select to anon,authenticated using(true);
drop policy if exists "admin insert cases" on public.cases;
create policy "admin insert cases" on public.cases for insert to authenticated with check(public.is_daira_admin());
drop policy if exists "admin update cases" on public.cases;
create policy "admin update cases" on public.cases for update to authenticated using(public.is_daira_admin()) with check(public.is_daira_admin());
drop policy if exists "public read hearings" on public.hearings;
create policy "public read hearings" on public.hearings for select to anon,authenticated using(true);
drop policy if exists "admin manage hearings" on public.hearings;
create policy "admin manage hearings" on public.hearings for all to authenticated using(public.is_daira_admin()) with check(public.is_daira_admin());
drop policy if exists "public read case events" on public.case_events;
create policy "public read case events" on public.case_events for select to anon,authenticated using(true);
drop policy if exists "admin add case events" on public.case_events;
create policy "admin add case events" on public.case_events for insert to authenticated with check(public.is_daira_admin());
drop policy if exists "read own notifications" on public.notifications;
create policy "read own notifications" on public.notifications for select to authenticated using(user_id=auth.uid() or public.is_daira_admin());
drop policy if exists "update own notifications" on public.notifications;
create policy "update own notifications" on public.notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Fictional demonstration record. Never use real case or personal data here.
insert into public.cases(tracking_number,title,category,status,assigned_office)
values('DR-PES-2026-0142','Property documentation dispute','Civil','Hearing scheduled','Civil Court, Peshawar')
on conflict(tracking_number) do nothing;

insert into public.case_events(case_id,event_type,description,created_at)
select id,'Case registered','Fictional demonstration case registered in DAIRA.',now()-interval '22 days'
from public.cases where tracking_number='DR-PES-2026-0142'
and not exists(select 1 from public.case_events e where e.case_id=public.cases.id);

insert into public.case_events(case_id,event_type,description,created_at)
select id,'Assigned','Case assigned to the relevant court office.',now()-interval '19 days'
from public.cases where tracking_number='DR-PES-2026-0142'
and not exists(select 1 from public.case_events e where e.case_id=public.cases.id and e.event_type='Assigned');

insert into public.case_events(case_id,event_type,description,created_at)
select id,'Hearing scheduled','A fictional demonstration hearing has been scheduled. Verify all real hearing details with the relevant court office.',now()-interval '8 days'
from public.cases where tracking_number='DR-PES-2026-0142'
and not exists(select 1 from public.case_events e where e.case_id=public.cases.id and e.event_type='Hearing scheduled');

insert into public.hearings(case_id,scheduled_at,courtroom,status)
select id,date_trunc('day',now()+interval '6 days')+interval '5 hours 30 minutes','Courtroom 04','Scheduled'
from public.cases c where tracking_number='DR-PES-2026-0142'
and not exists(select 1 from public.hearings h where h.case_id=c.id and h.status='Scheduled');

do $$
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='cases') then
  alter publication supabase_realtime add table public.cases;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='hearings') then
  alter publication supabase_realtime add table public.hearings;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='case_events') then
  alter publication supabase_realtime add table public.case_events;
 end if;
end $$;

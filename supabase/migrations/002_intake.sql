begin;
create schema if not exists rooh_private;
revoke all on schema rooh_private from public, anon, authenticated;
create table if not exists rooh_private.staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists rooh_private.requests (
  id uuid primary key,
  created_at timestamptz not null default now(),
  student text not null check(length(trim(student)) between 2 and 100),
  phone text not null check(phone ~ '^05[0-9]{8}$'),
  area text not null check(length(trim(area)) between 1 and 100),
  diagnosis text not null check(length(trim(diagnosis)) between 1 and 150),
  age integer not null check(age between 0 and 120),
  contacted_at timestamptz
);
alter table rooh_private.staff enable row level security;
alter table rooh_private.requests enable row level security;
revoke all on all tables in schema rooh_private from public, anon, authenticated;
create or replace function public.rooh_ready() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from rooh_private.staff);
$$;
create or replace function public.rooh_apply(
  request_id uuid, student_name text, mobile text, location_name text,
  assessment text, years integer, guardian_consent boolean
) returns boolean language plpgsql security definer set search_path='' as $$
begin
  if guardian_consent is not true or not public.rooh_ready() then return false; end if;
  insert into rooh_private.requests(id,student,phone,area,diagnosis,age)
  values(request_id,student_name,mobile,location_name,assessment,years)
  on conflict(id) do nothing;
  return exists(select 1 from rooh_private.requests r where r.id=request_id
    and (r.student,r.phone,r.area,r.diagnosis,r.age)=(student_name,mobile,location_name,assessment,years));
end;
$$;
create or replace function public.rooh_inbox(page_number integer default 0)
returns table(id uuid,created_at timestamptz,student text,phone text,area text,diagnosis text,age integer,contacted_at timestamptz)
language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from rooh_private.staff where user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  return query select r.* from rooh_private.requests r
    order by r.created_at desc,r.id limit 25 offset greatest(page_number,0)*25;
end;
$$;
create or replace function public.rooh_contact(request_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from rooh_private.staff where user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  update rooh_private.requests set contacted_at=coalesce(contacted_at,now()) where id=request_id;
  return found;
end;
$$;
revoke execute on function public.rooh_ready(), public.rooh_apply(uuid,text,text,text,text,integer,boolean),
  public.rooh_inbox(integer), public.rooh_contact(uuid) from public,anon,authenticated;
grant execute on function public.rooh_ready(), public.rooh_apply(uuid,text,text,text,text,integer,boolean) to anon;
grant execute on function public.rooh_inbox(integer), public.rooh_contact(uuid) to authenticated;
notify pgrst,'reload schema';
commit;

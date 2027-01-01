begin;
create table if not exists rooh_private.rejections (
  request_id uuid primary key references rooh_private.requests(id) on delete cascade,
  reason text not null check (length(reason) between 3 and 400),
  rejected_at timestamptz not null default now(),
  rejected_by uuid not null
);
alter table rooh_private.rejections enable row level security;
revoke all on rooh_private.rejections from public,anon,authenticated;

create or replace function public.rooh_decisions(page_number integer default 0)
returns setof jsonb language sql stable security definer set search_path='' as $$
  select to_jsonb(i) || jsonb_build_object('reason',d.reason,'rejected_at',d.rejected_at)
  from public.rooh_inbox(page_number) i
  left join rooh_private.rejections d on d.request_id=i.id
  order by i.created_at desc,i.id
$$;

create or replace function public.rooh_reject(application_id uuid, explanation text)
returns timestamptz language plpgsql security definer set search_path='' as $$
declare stamp timestamptz;
begin
  if not exists(select 1 from rooh_private.staff where user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  insert into rooh_private.rejections(request_id,reason,rejected_by)
  values(application_id,regexp_replace(explanation,'^[[:space:]]+|[[:space:]]+$','','g'),auth.uid())
  on conflict(request_id) do nothing returning rejected_at into stamp;
  return stamp;
end;
$$;
revoke execute on function public.rooh_decisions(integer), public.rooh_reject(uuid,text) from public,anon,authenticated;
grant execute on function public.rooh_decisions(integer), public.rooh_reject(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
select true as ready;

-- Sổ chấm VSTEP Writing – bản nâng cấp an toàn (v2). Chạy sau schema.sql. Chạy lại không làm mất dữ liệu.
-- 1) Tài khoản mới phải được chủ site duyệt mới lưu được dữ liệu.
-- 2) Email trong hồ sơ lấy từ hệ thống đăng nhập, không lấy từ trình duyệt.
-- 3) Ghi nhật ký mỗi lần chủ site mở dữ liệu của giáo viên khác; giáo viên xem được nhật ký về mình.
-- 4) Giáo viên luôn tự xóa được dữ liệu của mình, kể cả khi chưa được duyệt.

alter table public.grading_profiles add column if not exists approved boolean not null default false;
alter table public.grading_profiles add column if not exists terms_version int not null default 0;

create or replace function public.grading_profile_defaults() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.email := (select email from auth.users where id = new.id);
  if tg_op = 'INSERT' then
    new.is_admin := false;
    new.approved := false;
  end if;
  return new;
end $$;
drop trigger if exists grading_profile_defaults on public.grading_profiles;
create trigger grading_profile_defaults before insert or update on public.grading_profiles
for each row execute function public.grading_profile_defaults();

create or replace function public.grading_is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select approved or is_admin from public.grading_profiles where id = auth.uid()), false)
$$;

create or replace function public.grading_set_approved(target uuid, val boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.grading_is_admin() then raise exception 'Chỉ chủ site được duyệt tài khoản'; end if;
  update public.grading_profiles set approved = val where id = target;
end $$;
revoke all on function public.grading_set_approved(uuid, boolean) from public, anon;
grant execute on function public.grading_set_approved(uuid, boolean) to authenticated;

revoke update on public.grading_profiles from authenticated;
grant update (display_name, school, agreed_at, terms_version) on public.grading_profiles to authenticated;

drop policy if exists ge_own on public.grading_essays;
drop policy if exists ge_del_own on public.grading_essays;
create policy ge_own on public.grading_essays for all to authenticated
  using (owner = auth.uid() and public.grading_is_approved())
  with check (owner = auth.uid() and public.grading_is_approved());
create policy ge_del_own on public.grading_essays for delete to authenticated using (owner = auth.uid());

drop policy if exists gs_own on public.grading_settings;
drop policy if exists gs_del_own on public.grading_settings;
create policy gs_own on public.grading_settings for all to authenticated
  using (owner = auth.uid() and public.grading_is_approved())
  with check (owner = auth.uid() and public.grading_is_approved());
create policy gs_del_own on public.grading_settings for delete to authenticated using (owner = auth.uid());

create table if not exists public.grading_access_log (
  id bigserial primary key,
  admin uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
alter table public.grading_access_log enable row level security;
drop policy if exists gal_insert on public.grading_access_log;
drop policy if exists gal_select on public.grading_access_log;
create policy gal_insert on public.grading_access_log for insert to authenticated
  with check (admin = auth.uid() and public.grading_is_admin());
create policy gal_select on public.grading_access_log for select to authenticated
  using (target = auth.uid() or public.grading_is_admin());

-- Cấp quyền chủ site (thay email) sau khi đã đăng ký:
-- update public.grading_profiles set is_admin = true, approved = true where email = 'email-cua-chu-site@example.com';

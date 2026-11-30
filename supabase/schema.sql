-- Sổ chấm VSTEP Writing: bảng riêng (tiền tố grading_) trong project Supabase dùng chung.
-- Chạy một lần trong Supabase → SQL Editor. Chạy lại không làm mất dữ liệu.

create table if not exists public.grading_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  school text,
  is_admin boolean not null default false,
  agreed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.grading_essays (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);

create table if not exists public.grading_settings (
  owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Quản trị viên (chủ site) được xác định bằng cột is_admin; giáo viên không tự đặt được.
create or replace function public.grading_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.grading_profiles where id = auth.uid()), false)
$$;

alter table public.grading_profiles enable row level security;
alter table public.grading_essays   enable row level security;
alter table public.grading_settings enable row level security;

drop policy if exists gp_select on public.grading_profiles;
drop policy if exists gp_insert on public.grading_profiles;
drop policy if exists gp_update on public.grading_profiles;
create policy gp_select on public.grading_profiles for select to authenticated using (id = auth.uid() or public.grading_is_admin());
create policy gp_insert on public.grading_profiles for insert to authenticated with check (id = auth.uid() and is_admin = false);
create policy gp_update on public.grading_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.grading_profiles from authenticated;
grant update (display_name, school, agreed_at) on public.grading_profiles to authenticated;

drop policy if exists ge_own on public.grading_essays;
drop policy if exists ge_admin_read on public.grading_essays;
create policy ge_own on public.grading_essays for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy ge_admin_read on public.grading_essays for select to authenticated using (public.grading_is_admin());

drop policy if exists gs_own on public.grading_settings;
drop policy if exists gs_admin_read on public.grading_settings;
create policy gs_own on public.grading_settings for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy gs_admin_read on public.grading_settings for select to authenticated using (public.grading_is_admin());

-- Sau khi chủ site đăng ký tài khoản, chạy dòng dưới (thay email) để cấp quyền quản trị:
-- update public.grading_profiles set is_admin = true where email = 'email-cua-co@example.com';

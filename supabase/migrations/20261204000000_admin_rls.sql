-- ============================================================================
-- Admin security: Supabase Auth + MFA (TOTP)
--
-- Publik (anon) hanya boleh MEMBACA. Menulis (insert/update/delete/upload)
-- hanya boleh untuk admin yang login DAN sudah lolos 2FA (aal2).
--
-- SEBELUM MENJALANKAN: ganti 'GANTI_DENGAN_EMAIL_ADMIN' di bawah dengan email
-- user admin kamu di Supabase Auth (harus sama dengan env ADMIN_EMAIL).
--
-- Jalankan di Supabase Dashboard -> SQL Editor.
-- PERHATIAN: script ini MENGHAPUS semua policy lama di tabel-tabel portfolio
-- dan policy storage yang menyebut bucket portfolio-assets / blog-assets.
-- ============================================================================

-- 1. Helper: apakah request ini dari admin yang sudah lolos 2FA?
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('rdho.hdyat@gmail.com');
$$;

-- 2. Hapus policy lama di tabel portfolio
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profile', 'skills', 'experience', 'certificates', 'services', 'projects', 'posts')
  loop
    execute format('drop policy %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

-- 3. RLS: publik baca, admin tulis
do $$
declare
  t text;
begin
  foreach t in array array['profile', 'skills', 'experience', 'certificates', 'services', 'posts']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format(
      'create policy "Admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Projects: publik hanya melihat yang PUBLISHED, admin melihat semua (termasuk draft)
alter table public.projects enable row level security;
create policy "Public read published" on public.projects
  for select to anon, authenticated
  using (status = 'PUBLISHED' or public.is_admin());
create policy "Admin write" on public.projects
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 4. Hitung views tanpa memberi publik izin UPDATE ke tabel posts
create or replace function public.increment_views(post_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.posts set views = coalesce(views, 0) + 1 where slug = post_slug;
$$;
revoke all on function public.increment_views(text) from public;
grant execute on function public.increment_views(text) to anon, authenticated;

-- 5. Storage: hapus policy lama untuk bucket portfolio, lalu batasi tulis ke admin
do $$
declare
  pol record;
begin
  for pol in
    select policyname
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and (
        coalesce(qual, '') ~ '(portfolio-assets|blog-assets)'
        or coalesce(with_check, '') ~ '(portfolio-assets|blog-assets)'
      )
  loop
    execute format('drop policy %I on storage.objects', pol.policyname);
  end loop;
end $$;

-- File tetap bisa diakses publik lewat public URL (bucket public), tanpa policy SELECT untuk anon.
create policy "Admin read portfolio files" on storage.objects
  for select to authenticated
  using (bucket_id in ('portfolio-assets', 'blog-assets') and public.is_admin());
create policy "Admin upload portfolio files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('portfolio-assets', 'blog-assets') and public.is_admin());
create policy "Admin update portfolio files" on storage.objects
  for update to authenticated
  using (bucket_id in ('portfolio-assets', 'blog-assets') and public.is_admin());
create policy "Admin delete portfolio files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('portfolio-assets', 'blog-assets') and public.is_admin());

-- 6. Cek sisa policy storage yang mungkin masih terlalu longgar (mis. "allow all").
--    Kalau ada policy untuk anon/public dengan INSERT/UPDATE/DELETE, hapus manual.
select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage' and tablename = 'objects';

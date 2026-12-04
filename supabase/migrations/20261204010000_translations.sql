-- ============================================================================
-- Terjemahan konten (EN / ID)
--
-- Setiap tabel konten mendapat kolom `translations` berisi terjemahan per bahasa:
--   { "id": { "title": "...", "description": "..." } }   -- portfolio (asli: EN)
--   { "en": { "title": "...", "excerpt": "...", "content": "..." } }  -- blog (asli: ID)
--
-- Kolom asli tidak diubah. Field yang kosong/tidak ada memakai teks asli.
-- RLS yang sudah ada (publik baca, admin tulis) otomatis berlaku untuk kolom ini.
--
-- Jalankan di Supabase Dashboard -> SQL Editor.
-- ============================================================================

alter table public.profile      add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.experience   add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.projects     add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.services     add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.certificates add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.posts        add column if not exists translations jsonb not null default '{}'::jsonb;

-- Add Accounts category and seed MLBB pack groups
INSERT INTO public.categories (slug, name, tagline, description, sort, active)
VALUES ('accounts', 'Game Accounts', 'Preview and buy premium accounts', 'Curated premium game accounts — big preview, full details, safe transfer.', 50, true)
ON CONFLICT (slug) DO NOTHING;

-- Seed MLBB pack groups so the Select Package tabs render (only if MLBB exists and has no pack_group yet)
UPDATE public.products SET pack_group = 'Diamonds'
  WHERE category_slug = 'mlbb' AND (pack_group IS NULL OR pack_group = '')
  AND lower(title) LIKE '%diamond%' AND lower(title) NOT LIKE '%double%' AND lower(title) NOT LIKE '%twilight%';
UPDATE public.products SET pack_group = 'Weekly Pass'
  WHERE category_slug = 'mlbb' AND lower(title) LIKE '%weekly%';
UPDATE public.products SET pack_group = 'Double Diamonds'
  WHERE category_slug = 'mlbb' AND lower(title) LIKE '%double%';
UPDATE public.products SET pack_group = 'Twilight Pass'
  WHERE category_slug = 'mlbb' AND lower(title) LIKE '%twilight%';
UPDATE public.products SET pack_group = 'Starlight'
  WHERE category_slug = 'mlbb' AND lower(title) LIKE '%starlight%';

-- Add active_users setting (configurable "1.7K" style badge)
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS active_users_label text DEFAULT '1.7K',
  ADD COLUMN IF NOT EXISTS maintenance_mode boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS theme_accent text DEFAULT 'neon';
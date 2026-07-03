ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS razorpay_mode text NOT NULL DEFAULT 'sandbox',
  ADD COLUMN IF NOT EXISTS razorpay_key_secret text;
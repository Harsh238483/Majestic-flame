-- Reviews table (shared across users)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  media_url TEXT,
  media_type TEXT, -- 'image' | 'video'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Public can read reviews so everyone sees the same
CREATE POLICY "Anyone can read reviews" ON public.reviews FOR SELECT USING (true);

-- Only authenticated users can insert their own reviews
CREATE POLICY "Users can insert their own reviews" ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Optional: allow owners to delete their reviews
CREATE POLICY "Users can delete their own reviews" ON public.reviews FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews(created_at);

-- Aggregated stats view for fast listing usage
CREATE OR REPLACE VIEW public.product_review_stats AS
SELECT
  product_id,
  AVG(rating)::float AS review_rate,
  COUNT(*)::int AS review_count
FROM public.reviews
GROUP BY product_id;
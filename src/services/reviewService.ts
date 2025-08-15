import { supabase } from '@/integrations/supabase/client'

export type ReviewUI = {
  id: string
  userName: string
  rating: number
  comment: string
  date: string
  media?: { type: 'image' | 'video'; url: string }
}

export type SubmitReviewInput = {
  productId: string
  userName: string
  rating: number
  comment: string
  mediaUrl?: string | null
  mediaType?: 'image' | 'video' | null
}

function mapRowToUI(row: any): ReviewUI {
  return {
    id: row.id,
    userName: row.user_name || 'Anonymous',
    rating: row.rating,
    comment: row.comment || '',
    date: new Date(row.created_at).toLocaleDateString(),
    media: row.media_url
      ? { type: row.media_type === 'video' ? 'video' : 'image', url: row.media_url }
      : undefined,
  }
}

/**
 * Fetch all reviews for a product (publicly readable with proper RLS policy)
 */
export async function fetchReviews(productId: string): Promise<ReviewUI[]> {
  const { data, error } = await supabase
    .from('review')
    .select('id, user_name, rating, comment, created_at, media_url, media_type')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []).map(mapRowToUI)
}

/**
 * Submit a review for a product. Requires an authenticated user when RLS is enabled.
 * Returns the inserted review id.
 */
export async function submitReview(input: SubmitReviewInput): Promise<string> {
  // Require auth (when RLS is on). If RLS is OFF, this is still a good guard.
  const { data: authData } = await supabase.auth.getUser()
  const userId = authData?.user?.id
  if (!userId) throw new Error('Sign in required to submit a review')

  // Ensure this product exists in DB
  const { data: productRow, error: productErr } = await supabase
    .from('products')
    .select('id')
    .eq('id', input.productId)
    .maybeSingle()

  if (productErr || !productRow) {
    throw new Error('Product not found in database. Open it from the Shop page.')
  }

  const payload: any = {
    product_id: input.productId,
    user_id: userId,
    user_name: input.userName,
    rating: input.rating,
    comment: input.comment,
    media_url: input.mediaUrl ?? null,
    media_type: input.mediaType ?? null,
  }

  const { data, error } = await supabase
    .from('review')
    .insert(payload)
    .select('id')
    .single()

  if (error) throw error
  return data!.id as string
}

/**
 * Fetch aggregated stats for one or more products using the public view product_review_stats
 * Returns a map of productId -> { reviewRate, reviewCount }
 */
export async function fetchReviewStats(productIds: string[]): Promise<Record<string, { reviewRate: number; reviewCount: number }>> {
  if (productIds.length === 0) return {}

  const { data, error } = await supabase
    .from('product_review_stats')
    .select('product_id, review_rate, review_count')
    .in('product_id', productIds)

  if (error) throw error

  const map: Record<string, { reviewRate: number; reviewCount: number }> = {}
  for (const row of data || []) {
    map[row.product_id] = {
      reviewRate: Number(row.review_rate ?? 0),
      reviewCount: Number(row.review_count ?? 0),
    }
  }
  return map
}

/**
 * Optional: subscribe to realtime review inserts for a product.
 * Call unsubscribe() when you are done.
 */
export function subscribeToReviews(productId: string, onInsert: (review: ReviewUI) => void) {
  const channel = supabase
    .channel(`reviews-inserts-${productId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'review', filter: `product_id=eq.${productId}` }, (payload) => {
      const row = payload.new as any
      onInsert(mapRowToUI(row))
    })
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}

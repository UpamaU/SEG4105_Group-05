/**
 * Creates the shared Supabase client from VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (.env.local).
 */
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
)

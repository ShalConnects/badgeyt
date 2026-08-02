import { createClient } from '@supabase/supabase-js'

let client

/** Server-side Supabase client (service role). Never import in client components. */
export function getSupabase() {
  if (client) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY are required')
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

export async function pingDb() {
  const { error } = await getSupabase().from('users').select('id').limit(1)
  if (error) throw error
  return true
}

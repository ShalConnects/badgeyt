import { getSupabase } from '@/libs/supabase'
import { mapLead } from '@/libs/db/map'

export async function createLead({ name, email, message }) {
  const { data, error } = await getSupabase()
    .from('leads')
    .insert({
      name,
      email,
      message,
      source: 'website',
      status: 'new',
    })
    .select('*')
    .single()
  if (error) throw error
  return mapLead(data)
}

export async function listLeads() {
  const { data, error } = await getSupabase()
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(mapLead)
}

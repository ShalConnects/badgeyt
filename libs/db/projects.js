import { getSupabase } from '@/libs/supabase'
import { mapProject } from '@/libs/db/map'

export async function listProjectsForUser(userId, { limit = 20 } = {}) {
  const { data, error } = await getSupabase()
    .from('yt_projects')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data || []).map(mapProject)
}

export async function createProject(fields) {
  const { data, error } = await getSupabase()
    .from('yt_projects')
    .insert({
      user_id: fields.userId,
      channel_id: fields.channelId,
      channel_title: fields.channelTitle || null,
      channel_thumb: fields.channelThumb || null,
      min_views: fields.minViews ?? 100_000,
      badge_id: fields.badgeId || 'seal',
      badge_config: fields.badgeConfig || {
        position: 'br',
        scale: 1,
        rotate: 0,
        bottomText: 'VIEWS',
      },
      selected_videos: fields.selectedVideos || [],
    })
    .select('*')
    .single()
  if (error) throw error
  return mapProject(data)
}

export async function deleteProjectsForUser(userId) {
  const { error } = await getSupabase().from('yt_projects').delete().eq('user_id', userId)
  if (error) throw error
}

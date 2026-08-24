import { getSupabase } from '@/libs/supabase'
import { mapProject } from '@/libs/db/map'

function rowFromFields(fields) {
  const badgeConfig = {
    position: 'br',
    scale: 1,
    rotate: 0,
    bottomText: 'VIEWS',
    ...(fields.badgeConfig || {}),
  }
  if (fields.locale) badgeConfig.locale = fields.locale
  return {
    user_id: fields.userId,
    channel_id: fields.channelId,
    channel_title: fields.channelTitle || null,
    channel_thumb: fields.channelThumb || null,
    min_views: fields.minViews ?? 100_000,
    badge_id: fields.badgeId || 'seal',
    badge_config: badgeConfig,
    selected_videos: fields.selectedVideos || [],
    updated_at: new Date().toISOString(),
  }
}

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

export async function findProjectByChannel(userId, channelId) {
  const { data, error } = await getSupabase()
    .from('yt_projects')
    .select('*')
    .eq('user_id', userId)
    .eq('channel_id', channelId)
    .maybeSingle()
  if (error) throw error
  return mapProject(data)
}

/** Insert or update by (user_id, channel_id) unique index. */
export async function upsertProject(fields) {
  const { data, error } = await getSupabase()
    .from('yt_projects')
    .upsert(rowFromFields(fields), { onConflict: 'user_id,channel_id' })
    .select('*')
    .single()
  if (error) throw error
  return mapProject(data)
}

export async function deleteProjectsForUser(userId) {
  const { error } = await getSupabase().from('yt_projects').delete().eq('user_id', userId)
  if (error) throw error
}

/** snake_case row → camelCase app shape (+ `_id` alias for legacy call sites). */

const USER_MAP = {
  id: 'id',
  name: 'name',
  email: 'email',
  password: 'password',
  image: 'image',
  stripe_customer_id: 'stripeCustomerId',
  paddle_customer_id: 'paddleCustomerId',
  ls_customer_id: 'lsCustomerId',
  ls_variant_id: 'lsVariantId',
  ls_subscription_id: 'lsSubscriptionId',
  has_access: 'hasAccess',
  png_export_count: 'pngExportCount',
  subscription_status: 'subscriptionStatus',
  subscription_id: 'subscriptionId',
  magic_token_hash: 'magicTokenHash',
  magic_token_expires: 'magicTokenExpires',
  youtube_access_token: 'youtubeAccessToken',
  youtube_refresh_token: 'youtubeRefreshToken',
  youtube_token_expires: 'youtubeTokenExpires',
  youtube_channel_id: 'youtubeChannelId',
  youtube_channel_title: 'youtubeChannelTitle',
  pending_deletion: 'pendingDeletion',
  deletion_scheduled_at: 'deletionScheduledAt',
  created_at: 'createdAt',
  updated_at: 'updatedAt',
}

const CAMEL_TO_SNAKE = Object.fromEntries(
  Object.entries(USER_MAP).map(([snake, camel]) => [camel, snake])
)

export function mapUser(row) {
  if (!row) return null
  const out = {}
  for (const [snake, camel] of Object.entries(USER_MAP)) {
    if (snake in row) out[camel] = row[snake]
  }
  out._id = out.id
  if (out.magicTokenExpires) out.magicTokenExpires = new Date(out.magicTokenExpires)
  if (out.youtubeTokenExpires) out.youtubeTokenExpires = new Date(out.youtubeTokenExpires)
  if (out.deletionScheduledAt) out.deletionScheduledAt = new Date(out.deletionScheduledAt)
  if (out.createdAt) out.createdAt = new Date(out.createdAt)
  if (out.updatedAt) out.updatedAt = new Date(out.updatedAt)
  return out
}

/** App camelCase patch → DB columns (only known keys). */
export function toUserRow(patch) {
  const row = {}
  for (const [camel, value] of Object.entries(patch || {})) {
    const snake = CAMEL_TO_SNAKE[camel]
    if (!snake) continue
    row[snake] = value instanceof Date ? value.toISOString() : value
  }
  row.updated_at = new Date().toISOString()
  return row
}

export function mapLead(row) {
  if (!row) return null
  return {
    id: row.id,
    _id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    source: row.source,
    status: row.status,
    createdAt: row.created_at ? new Date(row.created_at) : null,
    updatedAt: row.updated_at ? new Date(row.updated_at) : null,
  }
}

export function mapProject(row) {
  if (!row) return null
  return {
    id: row.id,
    _id: row.id,
    userId: row.user_id,
    channelId: row.channel_id,
    channelTitle: row.channel_title,
    channelThumb: row.channel_thumb,
    minViews: row.min_views,
    badgeId: row.badge_id,
    badgeConfig: row.badge_config || {},
    selectedVideos: row.selected_videos || [],
    createdAt: row.created_at ? new Date(row.created_at) : null,
    updatedAt: row.updated_at ? new Date(row.updated_at) : null,
  }
}

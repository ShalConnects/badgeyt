import { getSupabase } from '@/libs/supabase'
import { mapUser, toUserRow } from '@/libs/db/map'
import { formatDbError, logAuth } from '@/libs/logger'

function db() {
  return getSupabase().from('users')
}

const FILTER_COLUMNS = {
  id: 'id',
  _id: 'id',
  email: 'email',
  stripeCustomerId: 'stripe_customer_id',
  paddleCustomerId: 'paddle_customer_id',
  lsCustomerId: 'ls_customer_id',
  magicTokenHash: 'magic_token_hash',
}

/** Never run an unfiltered query: an empty/unknown filter must fail, not hit every row. */
function applyFilter(query, filter) {
  const key = Object.keys(FILTER_COLUMNS).find((k) => filter?.[k])
  if (!key) throw new Error('Refusing user query without a filter')
  const value = key === 'email' ? String(filter[key]).toLowerCase() : filter[key]
  return query.eq(FILTER_COLUMNS[key], value)
}

export async function findUserById(id, { withSecrets = false } = {}) {
  let q = db().select('*').eq('id', id).maybeSingle()
  const { data, error } = await q
  if (error) throw error
  const user = mapUser(data)
  if (user && !withSecrets) {
    delete user.password
    delete user.magicTokenHash
    delete user.youtubeAccessToken
    delete user.youtubeRefreshToken
  }
  return user
}

export async function findUserByEmail(email, { withSecrets = false } = {}) {
  const normalized = String(email).toLowerCase().trim()
  const { data, error } = await db()
    .select('*')
    .eq('email', normalized)
    .maybeSingle()
  if (error) {
    logAuth('db:findUserByEmail:error', { email: normalized, dbError: formatDbError(error) })
    throw error
  }
  const user = mapUser(data)
  if (user && !withSecrets) {
    delete user.password
    delete user.magicTokenHash
    delete user.youtubeAccessToken
    delete user.youtubeRefreshToken
  }
  return user
}

export async function findUser(filter, { withSecrets = false } = {}) {
  let q = applyFilter(db().select('*'), filter).maybeSingle()
  const { data, error } = await q
  if (error) throw error
  const user = mapUser(data)
  if (user && !withSecrets) {
    delete user.password
    delete user.magicTokenHash
    delete user.youtubeAccessToken
    delete user.youtubeRefreshToken
  }
  return user
}

export async function createUser(fields) {
  const row = toUserRow(fields)
  delete row.updated_at
  logAuth('db:createUser:attempt', {
    email: fields?.email || row.email || null,
    columns: Object.keys(row),
  })
  const { data, error } = await db().insert(row).select('*').single()
  if (error) {
    logAuth('db:createUser:error', {
      email: fields?.email || row.email || null,
      dbError: formatDbError(error),
    })
    throw error
  }
  const user = mapUser(data)
  delete user.password
  return user
}

export async function updateUser(filter, patch) {
  const row = toUserRow(patch)
  let q = applyFilter(db().update(row), filter).select('*').maybeSingle()
  const { data, error } = await q
  if (error) {
    logAuth('db:updateUser:error', { filter, dbError: formatDbError(error) })
    throw error
  }
  return mapUser(data)
}

/** Upsert by email — insert defaults + merge set fields. */
export async function upsertUserByEmail(email, { set = {}, setOnInsert = {} } = {}) {
  const normalized = String(email).toLowerCase().trim()
  logAuth('db:upsertUserByEmail:start', { email: normalized })
  const existing = await findUserByEmail(normalized, { withSecrets: true })
  if (existing) {
    logAuth('db:upsertUserByEmail:update', { email: normalized, userId: existing.id })
    return updateUser({ id: existing.id }, set)
  }
  logAuth('db:upsertUserByEmail:create', {
    email: normalized,
    name: setOnInsert.name || normalized.split('@')[0],
  })
  return createUser({
    email: normalized,
    name: setOnInsert.name || normalized.split('@')[0],
    ...setOnInsert,
    ...set,
  })
}

export async function deleteUserById(id) {
  const { error } = await db().delete().eq('id', id)
  if (error) throw error
}

export async function userExists(id) {
  const { data, error } = await db().select('id').eq('id', id).maybeSingle()
  if (error) throw error
  return Boolean(data)
}

export async function consumeFreePngsRpc(userId, n, limit) {
  const { data, error } = await getSupabase().rpc('consume_free_pngs', {
    p_user_id: userId,
    p_n: n,
    p_limit: limit,
  })
  if (error) throw error
  return data // number | null; -1 = pro
}

export async function refundFreePngsRpc(userId, n) {
  const { error } = await getSupabase().rpc('refund_free_pngs', {
    p_user_id: userId,
    p_n: n,
  })
  if (error) throw error
}

export async function consumeMagicTokenRow(hash) {
  const now = new Date().toISOString()
  const { data, error } = await db()
    .select('*')
    .eq('magic_token_hash', hash)
    .gt('magic_token_expires', now)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  const { data: updated, error: upErr } = await db()
    .update({
      magic_token_hash: null,
      magic_token_expires: null,
      updated_at: now,
    })
    .eq('id', data.id)
    .eq('magic_token_hash', hash)
    .select('*')
    .maybeSingle()
  if (upErr) throw upErr
  return mapUser(updated)
}

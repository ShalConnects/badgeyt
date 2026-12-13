import { composeThumbnail } from '@/libs/compose-thumbnail'

/**
 * Shared by zip export and YouTube push: the request-level options (everything except `items`)
 * apply to every item; an item's own offset wins over smart placement.
 */
export const composeBatchItem = (userId, item, opts) =>
  composeThumbnail({
    ...opts,
    userId,
    videoId: item.videoId,
    thumbnailUrl: item.thumbnailUrl,
    topText: item.topText,
    number: item.number,
    unit: item.unit,
    offset: item.offset ?? opts.offset,
    smartPlace: item.offset ? false : opts.smartPlace,
  })

/** Map with bounded concurrency, preserving order. */
export async function mapPool(list, limit, fn) {
  const out = new Array(list.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, list.length) }, async () => {
      while (next < list.length) {
        const i = next++
        out[i] = await fn(list[i], i)
      }
    })
  )
  return out
}

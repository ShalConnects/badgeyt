import { z } from 'zod'
import {
  BADGE_ACCENT_IDS,
  BADGE_FONT_IDS,
  BADGE_IDS,
  BATCH_PREVIEW_MAX,
  DEFAULT_ACCENT_ID,
  DEFAULT_FONT_ID,
  EXPORT_ZIP_MAX,
  YOUTUBE_PUSH_MAX,
  normalizeBadgeId,
} from '@/libs/badges'

/** YouTube video ids — also used in storage paths, so keep them strictly URL-safe. */
const videoIdSchema = z.string().regex(/^[\w-]{6,20}$/, 'Invalid video ID')

const fontEnum = z.enum(/** @type {[string, ...string[]]} */ (BADGE_FONT_IDS))
const fontIdSchema = z.preprocess(
  (v) => (typeof v === 'string' && BADGE_FONT_IDS.includes(v) ? v : DEFAULT_FONT_ID),
  fontEnum.default(DEFAULT_FONT_ID)
)
const fontsSchema = z
  .object({
    top: fontEnum.optional(),
    number: fontEnum.optional(),
    unit: fontEnum.optional(),
    bottom: fontEnum.optional(),
  })
  .optional()

/** Shared email field — trim/normalize before format check */
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(255, 'Email must be less than 255 characters')
  .email('Invalid email format')

export const createLeadSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  email: emailField,
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(5000, 'Message must be less than 5000 characters'),
})

export const createCheckoutSessionSchema = z.object({
  priceId: z
    .string()
    .trim()
    .min(1, 'Price ID is required')
    .regex(/^price_[a-zA-Z0-9]+$/, 'Invalid Stripe price ID format'),
})

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: emailField,
  password: z.string().min(8, 'Password must be 8+ characters').max(72, 'Password must be 72 characters or less'),
})

export const magicLinkSchema = z.object({
  email: emailField,
})

export const youtubeChannelSchema = z.object({
  query: z.string().trim().min(1, 'Channel URL, handle, or ID is required').max(300),
})

export const youtubeVideosSchema = z.object({
  channelId: z.string().trim().min(1).max(64),
  minViews: z.coerce.number().int().min(0).max(1_000_000_000).default(100_000),
  limit: z.coerce.number().int().min(1).max(300).default(EXPORT_ZIP_MAX),
  pageToken: z.string().trim().min(1).max(256).optional(),
})

const badgeIdSchema = z.preprocess(
  (v) => normalizeBadgeId(v),
  z.enum(/** @type {[string, ...string[]]} */ (BADGE_IDS))
)
const accentIdSchema = z.preprocess(
  (v) => (typeof v === 'string' && BADGE_ACCENT_IDS.includes(v) ? v : DEFAULT_ACCENT_ID),
  z.enum(/** @type {[string, ...string[]]} */ (BADGE_ACCENT_IDS)).default(DEFAULT_ACCENT_ID)
)
const offsetSchema = z.object({
  x: z.coerce.number().min(0).max(100),
  y: z.coerce.number().min(0).max(100),
})
const positionSchema = z.enum(['br', 'bl', 'tr', 'tl']).optional()
const rotateSchema = z.coerce.number().min(-45).max(45).default(0)
const hexColor = z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/)
const themeSchema = z
  .object({
    fill: hexColor,
    ring: hexColor,
    ribbon: hexColor,
    ink: hexColor,
    mute: hexColor,
    panel: hexColor,
    stroke: hexColor,
  })
  .partial()
  .optional()

export const composeSchema = z.object({
  thumbnailUrl: z.string().url(),
  videoId: videoIdSchema.optional(),
  badgeId: badgeIdSchema.default('seal'),
  topText: z.string().trim().min(1).max(40),
  bottomText: z.string().trim().max(40).default('VIEWS'),
  number: z.string().trim().max(12).optional(),
  unit: z.string().trim().max(40).optional(),
  position: positionSchema,
  offset: offsetSchema.optional(),
  scale: z.coerce.number().min(0.4).max(1.6).default(1),
  rotate: rotateSchema,
  matchColors: z.boolean().optional().default(true),
  theme: themeSchema,
  locale: z.enum(['en', 'bn']).optional().default('en'),
  fontId: fontIdSchema,
  fonts: fontsSchema,
  accentId: accentIdSchema,
  fileName: z.string().trim().max(120).optional(),
})

const exportItemSchema = z.object({
  videoId: videoIdSchema,
  title: z.string().max(200).optional(),
  thumbnailUrl: z.string().url(),
  topText: z.string().trim().min(1).max(40),
  number: z.string().trim().max(12).optional(),
  unit: z.string().trim().max(40).optional(),
  offset: offsetSchema.optional(),
})

const batchBadgeFields = {
  badgeId: badgeIdSchema.default('seal'),
  bottomText: z.string().trim().max(40).default('VIEWS'),
  position: positionSchema,
  offset: offsetSchema.optional(),
  scale: z.coerce.number().min(0.4).max(1.6).default(1),
  rotate: rotateSchema,
  matchColors: z.boolean().optional().default(true),
  theme: themeSchema,
  locale: z.enum(['en', 'bn']).optional().default('en'),
  fontId: fontIdSchema,
  fonts: fontsSchema,
  accentId: accentIdSchema,
  smartPlace: z.boolean().optional().default(true),
  smartCorners: z.array(z.enum(['br', 'bl', 'tr', 'tl'])).min(1).max(4).optional(),
}

export const exportZipSchema = z.object({
  ...batchBadgeFields,
  items: z.array(exportItemSchema).min(1).max(EXPORT_ZIP_MAX),
})

export const pushThumbnailsSchema = z.object({
  ...batchBadgeFields,
  items: z.array(exportItemSchema).min(1).max(YOUTUBE_PUSH_MAX),
})

export const batchPreviewSchema = z.object({
  ...batchBadgeFields,
  items: z.array(exportItemSchema).min(1).max(BATCH_PREVIEW_MAX),
})

export const createYtProjectSchema = z.object({
  channelId: z.string().trim().min(1).max(64),
  channelTitle: z.string().trim().max(200).optional(),
  channelThumb: z.string().url().optional().or(z.literal('')),
  minViews: z.coerce.number().int().min(0).default(100_000),
  badgeId: badgeIdSchema.default('seal'),
  locale: z.enum(['en', 'bn']).default('en'),
  badgeConfig: z
    .object({
      position: positionSchema,
      offset: offsetSchema.optional(),
      scale: z.coerce.number().min(0.4).max(1.6).default(1),
      rotate: rotateSchema,
      bottomText: z.string().trim().max(40).default('VIEWS'),
      locale: z.enum(['en', 'bn']).optional(),
    })
    .optional(),
  selectedVideos: z
    .array(
      z.object({
        videoId: videoIdSchema,
        title: z.string().max(200).optional(),
        viewCount: z.number().optional(),
        thumbnailUrl: z.string().url().max(500).optional(),
        badgeId: badgeIdSchema.optional(),
        locale: z.enum(['en', 'bn']).optional(),
        offset: offsetSchema.optional(),
        scale: z.coerce.number().min(0.4).max(1.6).optional(),
        rotate: rotateSchema.optional(),
        updatedAt: z.coerce.number().optional(),
      })
    )
    .max(50)
    .default([]),
})

export function validateSchema(schema, data) {
  try {
    return { success: true, data: schema.parse(data) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: {
          message: 'Validation Error',
          details: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      }
    }
    return {
      success: false,
      error: { message: 'Validation Error', details: [{ message: 'Invalid request data' }] },
    }
  }
}

import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    select: false, // Don't include password in queries by default
  },
  image: {
    type: String,
  },
  stripeCustomerId: {
    type: String,
    index: true,
  },
  lsCustomerId: {
    type: String,
    index: true,
  },
  lsVariantId: {
    type: String,
  },
  hasAccess: {
    type: Boolean,
    default: false,
  },
  /** Free-tier lifetime PNG compose/download count */
  pngExportCount: {
    type: Number,
    default: 0,
  },
  subscriptionStatus: {
    type: String,
    enum: ['active', 'canceled', 'past_due', 'unpaid', 'none'],
    default: 'none',
  },
  subscriptionId: {
    type: String,
  },
  magicTokenHash: {
    type: String,
    select: false,
  },
  magicTokenExpires: {
    type: Date,
    select: false,
  },
  /** YouTube Data API OAuth (owner push) */
  youtubeAccessToken: { type: String, select: false },
  youtubeRefreshToken: { type: String, select: false },
  youtubeTokenExpires: Date,
  youtubeChannelId: String,
  youtubeChannelTitle: String,
  /** Account deletion — paid users wait until period end */
  pendingDeletion: { type: Boolean, default: false },
  deletionScheduledAt: Date,
  lsSubscriptionId: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

// Update the updatedAt field before saving
UserSchema.pre('save', function(next) {
  this.updatedAt = Date.now()
  next()
})

export default mongoose.models.User || mongoose.model('User', UserSchema)

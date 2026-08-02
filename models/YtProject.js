import mongoose from 'mongoose'

const VideoRefSchema = new mongoose.Schema(
  {
    videoId: String,
    title: String,
    viewCount: Number,
    thumbnailUrl: String,
  },
  { _id: false }
)

const YtProjectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  channelId: { type: String, required: true },
  channelTitle: String,
  channelThumb: String,
  minViews: { type: Number, default: 100_000 },
  badgeId: { type: String, default: 'seal' },
  badgeConfig: {
    position: { type: String, default: 'br' },
    scale: { type: Number, default: 1 },
    rotate: { type: Number, default: 0 },
    bottomText: { type: String, default: 'VIEWS' },
  },
  selectedVideos: [VideoRefSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
})

YtProjectSchema.pre('save', function (next) {
  this.updatedAt = Date.now()
  next()
})

export default mongoose.models.YtProject || mongoose.model('YtProject', YtProjectSchema)

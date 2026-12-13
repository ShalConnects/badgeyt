'use client'

import { useRef, useState } from 'react'
import { Play } from 'lucide-react'

/** Muted looping demo with a play-button fallback for browsers that block autoplay. */
export default function DemoVideo({ src, poster, label, videoClassName = '' }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-secondary shadow-[0_16px_40px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 sm:rounded-lg sm:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45)]">
      <video
        ref={videoRef}
        className={`absolute inset-0 h-full w-full object-cover ${videoClassName}`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        aria-label={label}
        onPlaying={() => setPlaying(true)}
      >
        <source src={src} type="video/mp4" />
      </video>

      <button
        type="button"
        onClick={() => videoRef.current?.play().catch(() => {})}
        aria-label="Play demo video"
        className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-300 ${
          playing ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-sm sm:h-16 sm:w-16">
          <Play className="ml-0.5 h-5 w-5 fill-current sm:h-7 sm:w-7" aria-hidden />
        </span>
      </button>
    </div>
  )
}

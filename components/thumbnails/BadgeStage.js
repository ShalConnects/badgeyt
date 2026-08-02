'use client'

import { useRef } from 'react'
import { clampOffset, previewWidthPct } from '@/libs/badges'

/** Thumbnail + draggable badge overlay (compose preview & batch adjust). */
export default function BadgeStage({
  thumbnail,
  badgeSrc,
  offset,
  badgeId,
  scale,
  rotate,
  onOffset,
  className = '',
}) {
  const frameRef = useRef(null)
  const grab = useRef(null)

  function onDown(e) {
    if (!frameRef.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const rect = frameRef.current.getBoundingClientRect()
    grab.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100 - offset.x,
      y: ((e.clientY - rect.top) / rect.height) * 100 - offset.y,
    }
  }

  function onMove(e) {
    if (!grab.current || !frameRef.current) return
    const rect = frameRef.current.getBoundingClientRect()
    onOffset(
      clampOffset(
        {
          x: ((e.clientX - rect.left) / rect.width) * 100 - grab.current.x,
          y: ((e.clientY - rect.top) / rect.height) * 100 - grab.current.y,
        },
        badgeId,
        scale
      )
    )
  }

  function onUp() {
    grab.current = null
  }

  return (
    <div
      ref={frameRef}
      className={`relative aspect-video w-full overflow-hidden bg-black touch-none ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={badgeSrc}
        alt=""
        draggable={false}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="absolute cursor-grab active:cursor-grabbing select-none"
        style={{
          left: `${offset.x}%`,
          top: `${offset.y}%`,
          width: `${previewWidthPct(badgeId, scale)}%`,
          height: 'auto',
          transform: `rotate(${rotate}deg)`,
          transformOrigin: 'center center',
        }}
      />
    </div>
  )
}

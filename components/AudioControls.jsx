'use client'

import React from "react"
import { Play, Pause, Square } from "lucide-react"
import { useAudio } from "./AudioContext"

const formatTime = (time) => {
  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60)
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export default function AudioControls() {
  const { isPlaying, togglePlay, currentTime, duration, stop } = useAudio()
  // Show the clock once playback has started (also while paused part-way)
  const started = isPlaying || currentTime > 0

  const handleToggle = React.useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    togglePlay()
  }, [togglePlay])

  const handleStop = React.useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    stop()
  }, [stop])

  return (
    <div
      className="flex items-center gap-3 h-10 pl-1 pr-4 rounded-full border border-white/15 bg-primary/60 backdrop-blur-sm"
      title="Resume podcast, recorded April 2025 (17 min)"
    >
      <button
        type="button"
        onClick={handleToggle}
        className="w-8 h-8 shrink-0 rounded-full bg-accent text-primary flex items-center justify-center hover:bg-accent-hover transition-colors"
        aria-label={isPlaying ? "Pause resume podcast" : "Play resume podcast"}
      >
        {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="translate-x-px" />}
      </button>
      {/* Fixed width: the label and the clock take the same space. Narrower on phones under 360px,
          where the menu is only 240px wide. */}
      <div className="w-[11.5rem] [@media(max-width:22.4375em)]:w-[8.5rem] flex items-center text-xs whitespace-nowrap">
        {started ? (
          <>
            <span className="tabular-nums text-white/80">
              {formatTime(currentTime)} / {Number.isFinite(duration) && duration > 0 ? formatTime(duration) : "--:--"}
            </span>
            <button
              type="button"
              onClick={handleStop}
              className="ml-auto p-1 text-white/50 hover:text-accent transition-colors"
              aria-label="Stop resume podcast"
            >
              <Square size={12} fill="currentColor" />
            </button>
          </>
        ) : (
          <span className="text-white/70">
            Resume podcast <span className="text-white/40 [@media(max-width:22.4375em)]:hidden">· Apr 2025</span>
          </span>
        )}
      </div>
    </div>
  )
}

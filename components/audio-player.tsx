"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import {
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react"
import { Slider } from "@/components/slider"
import { Sidebar } from "@/components/sidebar"
import { TrackList } from "@/components/track-list"
import { DownloadButton } from "@/components/download-button"
import { formatTime, tracks } from "@/lib/tracks"
import { cn } from "@/lib/utils"

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seeking, setSeeking] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [durations, setDurations] = useState<Record<string, number>>({})

  const track = tracks[currentIndex]

  // Preload metadata for every track so the list can show durations.
  useEffect(() => {
    tracks.forEach((t) => {
      const probe = new Audio()
      probe.preload = "metadata"
      probe.src = t.src
      probe.addEventListener(
        "loadedmetadata",
        () => {
          if (Number.isFinite(probe.duration)) {
            setDurations((prev) => ({ ...prev, [t.id]: probe.duration }))
          }
        },
        { once: true },
      )
    })
  }, [])

  const playPause = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play()
    } else {
      audio.pause()
    }
  }, [])

  const goToTrack = useCallback((index: number, autoplay = true) => {
    const next = (index + tracks.length) % tracks.length
    setCurrentIndex(next)
    setCurrentTime(0)
    setDuration(0)
    if (autoplay) {
      requestAnimationFrame(() => {
        void audioRef.current?.play()
      })
    }
  }, [])

  const handleNext = useCallback(() => {
    if (shuffle && tracks.length > 1) {
      let rand = currentIndex
      while (rand === currentIndex) rand = Math.floor(Math.random() * tracks.length)
      goToTrack(rand)
    } else {
      goToTrack(currentIndex + 1)
    }
  }, [currentIndex, goToTrack, shuffle])

  const handlePrev = useCallback(() => {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      return
    }
    goToTrack(currentIndex - 1)
  }, [currentIndex, goToTrack])

  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = muted ? 0 : volume
  }, [volume, muted])

  const handleSelect = (index: number) => {
    if (index === currentIndex) {
      playPause()
    } else {
      goToTrack(index)
    }
  }

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <div className="flex h-screen flex-col bg-black text-foreground">
      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => {
          if (!seeking) setCurrentTime(e.currentTarget.currentTime)
          const d = e.currentTarget.duration
          if (Number.isFinite(d) && d !== duration) setDuration(d)
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onCanPlay={(e) => {
          const d = e.currentTarget.duration
          if (Number.isFinite(d)) setDuration(d)
        }}
        onEnded={() => {
          if (repeat) {
            const audio = audioRef.current
            if (audio) {
              audio.currentTime = 0
              void audio.play()
            }
          } else {
            handleNext()
          }
        }}
      />

      {/* Main area: sidebar + content */}
      <div className="flex flex-1 gap-2 overflow-hidden p-2">
        <Sidebar currentId={track.id} onSelect={handleSelect} />

        <main className="flex-1 overflow-y-auto rounded-lg bg-card">
          <TrackList
            tracks={tracks}
            currentId={track.id}
            isPlaying={isPlaying}
            durations={durations}
            onSelect={handleSelect}
            onPlayAll={playPause}
          />
        </main>
      </div>

      {/* Now playing bar */}
      <footer className="flex items-center justify-between gap-4 border-t border-border bg-background px-4 py-3">
        {/* Track info */}
        <div className="flex w-1/4 min-w-0 items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-md">
            <Image
              src={track.cover || "/placeholder.svg"}
              alt={`${track.album} cover`}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-medium text-foreground">{track.title}</p>
            <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
          </div>
        </div>

        {/* Center controls */}
        <div className="flex max-w-2xl flex-1 flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              className={cn(
                "transition-colors hover:text-foreground",
                shuffle ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Shuffle className="size-4" />
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous track"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <SkipBack className="size-5 fill-current" />
            </button>
            <button
              type="button"
              onClick={playPause}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex size-9 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="size-5 fill-current" />
              ) : (
                <Play className="size-5 translate-x-0.5 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next track"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <SkipForward className="size-5 fill-current" />
            </button>
            <button
              type="button"
              onClick={() => setRepeat((r) => !r)}
              aria-label="Toggle repeat"
              aria-pressed={repeat}
              className={cn(
                "transition-colors hover:text-foreground",
                repeat ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Repeat className="size-4" />
            </button>
          </div>

          <div className="flex w-full items-center gap-2">
            <span className="w-10 text-right font-mono text-xs text-muted-foreground">
              {formatTime(currentTime)}
            </span>
            <Slider
              ariaLabel="Seek"
              value={currentTime}
              max={duration}
              onChange={(v) => {
                setSeeking(true)
                setCurrentTime(v)
              }}
              onCommit={(v) => {
                const audio = audioRef.current
                if (audio) audio.currentTime = v
                setSeeking(false)
              }}
              className="flex-1"
            />
            <span className="w-10 font-mono text-xs text-muted-foreground">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right: download + volume */}
        <div className="flex w-1/4 items-center justify-end gap-3">
          <DownloadButton track={track} size={18} />
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <VolumeIcon className="size-5" />
          </button>
          <Slider
            ariaLabel="Volume"
            value={muted ? 0 : volume}
            max={1}
            onChange={(v) => {
              setVolume(v)
              setMuted(v === 0)
            }}
            className="hidden w-24 sm:flex"
          />
        </div>
      </footer>
    </div>
  )
}

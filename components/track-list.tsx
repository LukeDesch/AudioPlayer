"use client"

import Image from "next/image"
import { Clock, Pause, Play } from "lucide-react"
import { DownloadButton } from "@/components/download-button"
import { formatTime, type Track } from "@/lib/tracks"
import { cn } from "@/lib/utils"

type TrackListProps = {
  tracks: Track[]
  currentId: string
  isPlaying: boolean
  durations: Record<string, number>
  onSelect: (index: number) => void
  onPlayAll: () => void
}

export function TrackList({
  tracks,
  currentId,
  isPlaying,
  durations,
  onSelect,
  onPlayAll,
}: TrackListProps) {
  const featured = tracks[0]

  return (
    <section aria-label="Playlist" className="flex flex-col">
      {/* Hero header */}
      <header className="flex flex-col gap-4 bg-gradient-to-b from-primary/25 to-card px-4 pb-6 pt-8 sm:flex-row sm:items-end sm:gap-6 sm:px-6">
        <div className="relative size-36 shrink-0 overflow-hidden rounded-md shadow-2xl shadow-black/50 sm:size-48">
          <Image
            src={featured.cover || "/placeholder.svg"}
            alt="Playlist cover"
            fill
            priority
            loading="eager"
            sizes="(max-width: 640px) 144px, 192px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Playlist
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-foreground text-balance sm:text-6xl">
            Daily Mix
          </h1>
          <p className="text-sm text-muted-foreground">
            Your favorite tracks, ready to stream and download.
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Resonance</span> •{" "}
            {tracks.length} songs
          </p>
        </div>
      </header>

      {/* Action bar */}
      <div className="flex items-center gap-6 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onPlayAll}
          aria-label="Play playlist"
          className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          {isPlaying ? (
            <Pause className="size-6 fill-current" />
          ) : (
            <Play className="size-6 translate-x-0.5 fill-current" />
          )}
        </button>
      </div>

      {/* Track table */}
      <div className="px-2 pb-6 sm:px-4">
        {/* Column header */}
        <div className="grid grid-cols-[2rem_1fr_auto_auto] items-center gap-4 border-b border-border px-3 pb-2 text-xs uppercase tracking-wider text-muted-foreground sm:grid-cols-[2rem_1fr_8rem_auto_auto]">
          <span className="text-center">#</span>
          <span>Title</span>
          <span className="hidden sm:block">Album</span>
          <span className="sr-only">Download</span>
          <Clock className="size-4 justify-self-end" aria-label="Duration" />
        </div>

        <ul className="mt-2 flex flex-col">
          {tracks.map((track, index) => {
            const active = track.id === currentId
            const playingThis = active && isPlaying
            const dur = durations[track.id]
            return (
              <li key={track.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      onSelect(index)
                    }
                  }}
                  aria-current={active}
                  aria-label={`Play ${track.title} by ${track.artist}`}
                  className={cn(
                    "group grid w-full cursor-pointer grid-cols-[2rem_1fr_auto_auto] items-center gap-4 rounded-md px-3 py-2 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[2rem_1fr_8rem_auto_auto]",
                    active && "bg-accent",
                  )}
                >
                  {/* Index / play indicator */}
                  <span className="flex items-center justify-center">
                    {playingThis ? (
                      <span className="flex items-end gap-0.5" aria-hidden="true">
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="w-0.5 rounded-full bg-primary"
                            style={{
                              height: "0.75rem",
                              animation: `eq 0.9s ease-in-out ${bar * 0.15}s infinite`,
                            }}
                          />
                        ))}
                      </span>
                    ) : (
                      <>
                        <span
                          className={cn(
                            "text-sm tabular-nums text-muted-foreground group-hover:hidden",
                            active && "text-primary",
                          )}
                        >
                          {index + 1}
                        </span>
                        <Play className="hidden size-4 fill-current text-foreground group-hover:block" />
                      </>
                    )}
                  </span>

                  {/* Title + artist */}
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded">
                      <Image
                        src={track.cover || "/placeholder.svg"}
                        alt={`${track.album} cover`}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate text-sm font-medium",
                          active ? "text-primary" : "text-foreground",
                        )}
                      >
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  {/* Album */}
                  <span className="hidden truncate text-sm text-muted-foreground sm:block">
                    {track.album}
                  </span>

                  {/* Download */}
                  <span className="flex items-center justify-center">
                    <DownloadButton
                      track={track}
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                      size={18}
                    />
                  </span>

                  {/* Duration */}
                  <span className="justify-self-end text-sm tabular-nums text-muted-foreground">
                    {dur ? formatTime(dur) : "--:--"}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

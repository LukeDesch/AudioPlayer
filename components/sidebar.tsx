"use client"

import Image from "next/image"
import { Home, Library, Plus, Search } from "lucide-react"
import { tracks } from "@/lib/tracks"
import { cn } from "@/lib/utils"

type SidebarProps = {
  currentId: string
  onSelect: (index: number) => void
}

export function Sidebar({ currentId, onSelect }: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-2 md:flex">
      {/* Top nav */}
      <nav className="rounded-lg bg-sidebar p-2">
        <ul className="flex flex-col">
          <li>
            <button
              type="button"
              className="flex w-full items-center gap-4 rounded-md px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-sidebar-accent"
            >
              <Home className="size-6" />
              Home
            </button>
          </li>
          <li>
            <button
              type="button"
              className="flex w-full items-center gap-4 rounded-md px-3 py-2.5 text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            >
              <Search className="size-6" />
              Search
            </button>
          </li>
        </ul>
      </nav>

      {/* Library */}
      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-sidebar">
        <header className="flex items-center justify-between px-4 py-3">
          <button
            type="button"
            className="flex items-center gap-3 text-sm font-semibold text-sidebar-foreground transition-colors hover:text-foreground"
          >
            <Library className="size-6" />
            Your Library
          </button>
          <button
            type="button"
            aria-label="Create playlist"
            className="rounded-full p-1.5 text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <Plus className="size-5" />
          </button>
        </header>

        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {tracks.map((track, index) => {
            const active = track.id === currentId
            return (
              <li key={track.id}>
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-sidebar-accent",
                    active && "bg-sidebar-accent",
                  )}
                >
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={track.cover || "/placeholder.svg"}
                      alt={`${track.album} cover`}
                      fill
                      sizes="48px"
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
                    <p className="truncate text-xs text-sidebar-foreground">
                      Song • {track.artist}
                    </p>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}

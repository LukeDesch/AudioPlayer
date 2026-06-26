"use client"

import { useState } from "react"
import { Check, Download, Loader2 } from "lucide-react"
import { downloadTrack, type Track } from "@/lib/tracks"
import { cn } from "@/lib/utils"

type DownloadButtonProps = {
  track: Track
  className?: string
  size?: number
}

export function DownloadButton({ track, className, size = 18 }: DownloadButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle")

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (status === "loading") return
    setStatus("loading")
    await downloadTrack(track)
    setStatus("done")
    setTimeout(() => setStatus("idle"), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      aria-label={`Download ${track.title}`}
      title="Download"
      className={cn(
        "inline-flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-100",
        className,
      )}
      disabled={status === "loading"}
    >
      {status === "loading" ? (
        <Loader2 style={{ width: size, height: size }} className="animate-spin" />
      ) : status === "done" ? (
        <Check style={{ width: size, height: size }} className="text-primary" />
      ) : (
        <Download style={{ width: size, height: size }} />
      )}
    </button>
  )
}

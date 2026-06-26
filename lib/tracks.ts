export type Track = {
  id: string
  title: string
  artist: string
  album: string
  cover: string
  src: string
}

// Royalty-free sample audio (SoundHelix) — publicly hosted and CORS-friendly.
export const tracks: Track[] = [
  {
    id: "1",
    title: "Midnight Plateau",
    artist: "Lior Vance",
    album: "Above the Clouds",
    cover: "/covers/midnight.png",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "2",
    title: "Ember Glow",
    artist: "Sona Reyes",
    album: "Warm Static",
    cover: "/covers/ember.png",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "3",
    title: "Coastal Drift",
    artist: "The Tidewalkers",
    album: "Salt & Air",
    cover: "/covers/coastal.png",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "4",
    title: "Analog Sunrise",
    artist: "Marcus Hale",
    album: "Golden Hour",
    cover: "/covers/neon.png",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
  {
    id: "5",
    title: "Slow Drift Home",
    artist: "Della Moon",
    album: "Soft Focus",
    cover: "/covers/drift.png",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  },
]

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

// Fetches the audio as a blob and triggers a real file download.
// Falls back to opening the source in a new tab if the fetch is blocked.
export async function downloadTrack(track: Track): Promise<void> {
  const fileName = `${track.artist} - ${track.title}.mp3`.replace(/[/\\?%*:|"<>]/g, "-")
  try {
    const res = await fetch(track.src)
    if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch {
    window.open(track.src, "_blank", "noopener,noreferrer")
  }
}

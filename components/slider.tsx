"use client"

import { useCallback, useRef, useState } from "react"
import { cn } from "@/lib/utils"

type SliderProps = {
  value: number
  max: number
  onChange: (value: number) => void
  onCommit?: (value: number) => void
  className?: string
  ariaLabel: string
}

export function Slider({
  value,
  max,
  onChange,
  onCommit,
  className,
  ariaLabel,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const safeMax = max > 0 ? max : 1
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100))

  const valueFromPointer = useCallback(
    (clientX: number) => {
      const el = trackRef.current
      if (!el) return value
      const rect = el.getBoundingClientRect()
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      return ratio * safeMax
    },
    [safeMax, value],
  )

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    onChange(valueFromPointer(e.clientX))
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    onChange(valueFromPointer(e.clientX))
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    const next = valueFromPointer(e.clientX)
    onChange(next)
    onCommit?.(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = safeMax / 50
    let next = value
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(safeMax, value + step)
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, value - step)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = safeMax
    else return
    e.preventDefault()
    onChange(next)
    onCommit?.(next)
  }

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      aria-valuenow={Math.round(value)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative flex h-5 cursor-pointer touch-none items-center outline-none",
        className,
      )}
    >
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width] duration-75"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div
        className={cn(
          "absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-md transition-opacity",
          dragging ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
        style={{ left: `${percent}%` }}
      />
    </div>
  )
}

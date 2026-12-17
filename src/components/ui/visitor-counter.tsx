"use client"

import React, { useEffect, useState } from "react"
import { Eye } from "lucide-react"

// Shared promise to prevent Hero & Footer from double-requesting
let sharedFetchPromise: Promise<number> | null = null

function getViewsCount(): Promise<number> {
  if (sharedFetchPromise) return sharedFetchPromise

  // Check if already fetched in this session
  const cached = typeof window !== "undefined" ? sessionStorage.getItem("cached_visits") : null
  if (cached) {
    const num = parseInt(cached, 10)
    if (!isNaN(num)) {
      sharedFetchPromise = Promise.resolve(num)
      return sharedFetchPromise
    }
  }

  sharedFetchPromise = fetch("/api/views")
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then((data) => {
      const count = typeof data.count === "number" ? data.count : 1
      if (typeof window !== "undefined") {
        sessionStorage.setItem("cached_visits", count.toString())
      }
      return count
    })
    .catch(() => 1)

  return sharedFetchPromise
}

export function VisitorCounter({ className = "" }: { className?: string }) {
  const [views, setViews] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    getViewsCount().then((count) => {
      if (isMounted) {
        setViews(count)
        setLoading(false)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  if (loading && !views) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/50 dark:bg-white/5 border border-border/50 text-[11px] font-mono text-muted-foreground animate-pulse ${className}`}>
        <Eye className="size-3 text-muted-foreground" />
        <span>... visits</span>
      </div>
    )
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/60 dark:bg-white/5 border border-border/60 text-[11px] font-mono text-foreground hover:border-primary/40 transition-colors select-none ${className}`}
      title="Total Page Visits (Live)"
    >
      <Eye className="size-3 text-primary animate-pulse" />
      <span className="font-semibold">{views?.toLocaleString()}</span>
      <span className="text-muted-foreground">visits</span>
    </div>
  )
}

"use client"

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ExternalLink,
  Loader2,
  Radio,
} from "lucide-react"
import { SpotlightCard } from "@/components/ui/spotlight-card"

export type MusicTrackInput =
  | string
  | {
      url: string
      title?: string
      artist?: string
      vibe?: string
      cover?: string
    }

interface NormalizedTrack {
  id: string
  videoId: string
  url: string
  title: string
  artist: string
  cover: string
}

interface ResolvedMeta {
  title?: string
  author?: string
}

interface VinylMusicSectionProps {
  tracks: MusicTrackInput[]
}

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  loadVideoById: (videoId: string) => void
  cueVideoById: (videoId: string) => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  setVolume: (volume: number) => void
  mute: () => void
  unMute: () => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  getVideoData?: () => ResolvedMeta
  destroy: () => void
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      height?: string | number
      width?: string | number
      videoId: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayer }) => void
        onStateChange?: (event: { data: number; target: YTPlayer }) => void
        onError?: (event: { data: number }) => void
      }
    }
  ) => YTPlayer
  PlayerState: {
    UNSTARTED: number
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
    CUED: number
  }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

const YT_PLAYER_VARS: Record<string, number> = {
  autoplay: 0,
  controls: 0,
  disablekb: 1,
  enablejsapi: 1,
  fs: 0,
  iv_load_policy: 3,
  modestbranding: 1,
  playsinline: 1,
  rel: 0,
}

const BUFFER_WATCHDOG_MS = 6000

function extractYouTubeId(rawUrl: string): string | null {
  try {
    const trimmed = rawUrl.trim()
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed

    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, "")

    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] ?? null
    }

    if (host.endsWith("youtube.com")) {
      const videoParam = url.searchParams.get("v")
      if (videoParam) return videoParam
      const [section, id] = url.pathname.split("/").filter(Boolean)
      if (section === "embed" || section === "shorts" || section === "live") {
        return id ?? null
      }
    }
  } catch {
    return null
  }
  return null
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "00:00"
  const mins = Math.floor(sec / 60)
  const secs = Math.floor(sec % 60)
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

function applyPlayerVolume(player: YTPlayer, volume: number, muted: boolean) {
  if (muted || volume === 0) {
    player.mute()
  } else {
    player.unMute()
    player.setVolume(volume)
  }
}

function getTrackTitle(track: NormalizedTrack, resolved: Record<string, ResolvedMeta>): string {
  if (track.title.startsWith("Track ") && resolved[track.videoId]?.title) {
    return resolved[track.videoId].title!
  }
  return track.title
}

function getTrackArtist(track: NormalizedTrack, resolved: Record<string, ResolvedMeta>): string {
  if (track.artist === "YouTube Music" && resolved[track.videoId]?.author) {
    return resolved[track.videoId].author!
  }
  return track.artist
}

let ytApiPromise: Promise<YTNamespace> | null = null

function loadYouTubeAPI(): Promise<YTNamespace> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"))
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.()
      if (window.YT) resolve(window.YT)
    }

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script")
      script.src = "https://www.youtube.com/iframe_api"
      script.async = true
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

function EqualizerBars({ bars = 3, className = "h-3.5" }: { bars?: 2 | 3; className?: string }) {
  const animations = [
    "eq-bar 0.7s ease-in-out infinite",
    "eq-bar 0.55s ease-in-out 0.15s infinite",
    "eq-bar 0.8s ease-in-out 0.25s infinite",
  ]

  return (
    <span className={`inline-flex items-end justify-center gap-[2px] shrink-0 ${className}`} aria-hidden="true">
      {animations.slice(0, bars).map((animation, index) => (
        <span
          key={index}
          className={`w-[2px] h-full rounded-full origin-bottom ${
            index === 1 ? "bg-sky-400" : "bg-sky-500"
          }`}
          style={{ animation }}
        />
      ))}
    </span>
  )
}

function TurntableDeck({
  cover,
  title,
  isPlaying,
  onToggle,
}: {
  cover: string
  title: string
  isPlaying: boolean
  onToggle: () => void
}) {
  return (
    <div className="lg:col-span-4 p-5 sm:p-6 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-border/80 dark:border-white/[0.07] bg-zinc-100/75 dark:bg-white/[0.015]">
      <div className="relative w-56 h-48 sm:w-60 sm:h-52 flex items-center justify-start pl-2">
        {/* Ambient Glow when spinning */}
        <div
          aria-hidden="true"
          className={`absolute left-2 top-1/2 -translate-y-1/2 size-44 sm:size-48 rounded-full blur-2xl transition-opacity duration-700 pointer-events-none ${
            isPlaying ? "opacity-50" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle, rgba(56, 189, 248, 0.32) 0%, rgba(37, 99, 235, 0.14) 55%, transparent 75%)",
          }}
        />

        {/* Platter + Vinyl */}
        <div className="relative size-44 sm:size-48 flex items-center justify-center shrink-0">
          <div className="absolute inset-0 rounded-full bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-400/40 dark:border-white/12 shadow-inner" />

          <button
            type="button"
            onClick={onToggle}
            aria-label={isPlaying ? "Pause vinyl" : "Play vinyl"}
            className="relative size-[166px] sm:size-[180px] rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-transform duration-300 hover:scale-[1.015]"
          >
            <div
              className="relative size-full rounded-full overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.55)] will-change-transform"
              style={{
                animation: "vinyl-spin 7s linear infinite",
                animationPlayState: isPlaying ? "running" : "paused",
                background:
                  "repeating-radial-gradient(circle at center, #111317 0px, #111317 1.8px, #1d2027 2.4px, #0f1115 4.2px)",
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full opacity-55 pointer-events-none"
                style={{
                  background:
                    "conic-gradient(from 30deg, transparent 0deg, rgba(255,255,255,0.22) 32deg, transparent 70deg, transparent 180deg, rgba(255,255,255,0.16) 212deg, transparent 250deg)",
                }}
              />

              <div className="absolute inset-[19%] rounded-full border border-white/10" />

              <div className="absolute inset-[26%] rounded-full overflow-hidden ring-2 ring-zinc-950/90 shadow-md bg-zinc-900">
                <Image
                  src={cover}
                  alt={title}
                  fill
                  sizes="128px"
                  className="object-cover scale-[1.06]"
                />
              </div>

              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-zinc-300 dark:bg-zinc-200 ring-2 ring-zinc-950 shadow-xs" />
            </div>
          </button>
        </div>

        {/* Pivoting Tonearm */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-1 sm:right-2 origin-[24px_24px] transition-transform duration-500 ease-out z-20"
          style={{ transform: isPlaying ? "rotate(19deg)" : "rotate(0deg)" }}
        >
          <svg
            width="48"
            height="156"
            viewBox="0 0 48 156"
            fill="none"
            className="overflow-visible drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
          >
            <rect x="20" y="2" width="8" height="12" rx="2" className="fill-zinc-500 dark:fill-zinc-600" />
            <circle
              cx="24"
              cy="24"
              r="13"
              className="fill-zinc-300 dark:fill-zinc-800 stroke-zinc-400/80 dark:stroke-white/15"
              strokeWidth="1.5"
            />
            <circle cx="24" cy="24" r="6" className="fill-zinc-500 dark:fill-zinc-700" />
            <circle
              cx="24"
              cy="24"
              r="2.4"
              className={isPlaying ? "fill-sky-400" : "fill-zinc-400 dark:fill-zinc-500"}
            />
            <path
              d="M24 31 L24 114 L17 132"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-zinc-400"
            />
            <g transform="translate(17, 132) rotate(22)">
              <rect x="-4.5" y="-2" width="9" height="17" rx="2" className="fill-zinc-800 dark:fill-zinc-200" />
              <rect x="-2" y="14" width="4" height="3.5" rx="1" className="fill-sky-500" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}

export function VinylMusicSection({ tracks }: VinylMusicSectionProps) {
  const playlist = useMemo<NormalizedTrack[]>(() => {
    const items: NormalizedTrack[] = []
    tracks.forEach((item, idx) => {
      const rawUrl = typeof item === "string" ? item : item.url
      const videoId = extractYouTubeId(rawUrl)
      if (!videoId) return

      const isObj = typeof item !== "string"
      items.push({
        id: `${videoId}-${idx}`,
        videoId,
        url: rawUrl,
        title: (isObj && item.title) || `Track ${String(idx + 1).padStart(2, "0")}`,
        artist: (isObj && item.artist) || "YouTube Music",
        cover: (isObj && item.cover) || `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      })
    })
    return items
  }, [tracks])

  const [activeIndex, setActiveIndex] = useState(0)
  const [hasActivated, setHasActivated] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [volume, setVolume] = useState(65)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [embedError, setEmbedError] = useState<string | null>(null)
  const [resolvedTitles, setResolvedTitles] = useState<Record<string, ResolvedMeta>>({})

  const playerHostRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const pendingPlayRef = useRef(false)
  const activeIndexRef = useRef(0)
  const bufferTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentTrack = playlist[activeIndex]
  const playlistKey = playlist.map((t) => t.videoId).join(",")

  const clearBufferTimeout = useCallback(() => {
    if (bufferTimeoutRef.current) {
      clearTimeout(bufferTimeoutRef.current)
      bufferTimeoutRef.current = null
    }
  }, [])

  const startBufferWatchdog = useCallback(() => {
    clearBufferTimeout()
    bufferTimeoutRef.current = setTimeout(() => setIsBuffering(false), BUFFER_WATCHDOG_MS)
  }, [clearBufferTimeout])

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  // Lazy-initialize YouTube IFrame Player only after the user clicks Play or selects a track
  useEffect(() => {
    if (!hasActivated || !playlist.length || !playerHostRef.current) return
    let mounted = true
    const hostContainer = playerHostRef.current
    const initialVideoId = playlist[activeIndexRef.current]?.videoId ?? playlist[0].videoId

    loadYouTubeAPI()
      .then((YT) => {
        if (!mounted || !hostContainer) return

        const hostEl = document.createElement("div")
        hostContainer.innerHTML = ""
        hostContainer.appendChild(hostEl)

        const player = new YT.Player(hostEl, {
          height: "180",
          width: "320",
          videoId: initialVideoId,
          playerVars: YT_PLAYER_VARS,
          events: {
            onReady: (e) => {
              if (!mounted) return
              playerRef.current = e.target
              applyPlayerVolume(e.target, volume, isMuted)
              setIsReady(true)
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false
                e.target.playVideo()
              }
            },
            onStateChange: (e) => {
              if (!mounted) return
              const { PLAYING, PAUSED, CUED, UNSTARTED, BUFFERING, ENDED } = YT.PlayerState

              if (e.data === PLAYING) {
                clearBufferTimeout()
                setIsPlaying(true)
                setIsBuffering(false)
                setEmbedError(null)
                setDuration(e.target.getDuration?.() ?? 0)

                const meta = e.target.getVideoData?.()
                const track = playlist[activeIndexRef.current]
                if (meta?.title && track) {
                  setResolvedTitles((prev) => ({
                    ...prev,
                    [track.videoId]: { title: meta.title, author: meta.author },
                  }))
                }
              } else if (e.data === PAUSED || e.data === CUED || e.data === UNSTARTED) {
                clearBufferTimeout()
                setIsPlaying(false)
                setIsBuffering(false)
              } else if (e.data === BUFFERING) {
                setIsBuffering(true)
                startBufferWatchdog()
              } else if (e.data === ENDED) {
                clearBufferTimeout()
                setIsPlaying(false)
                setIsBuffering(false)
                const nextIdx = (activeIndexRef.current + 1) % playlist.length
                setActiveIndex(nextIdx)
                e.target.loadVideoById(playlist[nextIdx].videoId)
              }
            },
            onError: (e) => {
              if (!mounted) return
              clearBufferTimeout()
              setIsPlaying(false)
              setIsBuffering(false)
              setEmbedError(
                e.data === 101 || e.data === 150
                  ? "Owner disabled external embedding for this track."
                  : "Unable to stream this track right now."
              )
            },
          },
        })

        const iframe = hostContainer.querySelector("iframe")
        iframe?.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture")

        playerRef.current = player
      })
      .catch(() => {
        if (!mounted) return
        clearBufferTimeout()
        setIsBuffering(false)
        setEmbedError("Could not load YouTube player.")
      })

    return () => {
      mounted = false
      clearBufferTimeout()
      setIsReady(false)
      setIsPlaying(false)
      setIsBuffering(false)
      playerRef.current?.destroy()
      playerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasActivated, playlistKey])

  // Poll playback progress while playing
  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      const player = playerRef.current
      if (!player) return
      setCurrentTime(player.getCurrentTime?.() ?? 0)
      const dur = player.getDuration?.() ?? 0
      if (dur > 0) setDuration(dur)
    }, 500)

    return () => window.clearInterval(timer)
  }, [isPlaying])

  const selectTrack = useCallback(
    (index: number) => {
      const target = playlist[index]
      if (!target) return
      activeIndexRef.current = index
      setActiveIndex(index)
      setCurrentTime(0)
      setDuration(0)
      setEmbedError(null)
      setIsBuffering(true)
      startBufferWatchdog()

      const player = playerRef.current
      if (player && isReady) {
        applyPlayerVolume(player, volume, isMuted)
        player.loadVideoById(target.videoId)
      } else {
        pendingPlayRef.current = true
        setHasActivated(true)
      }
    },
    [playlist, isReady, isMuted, volume, startBufferWatchdog]
  )

  const togglePlay = () => {
    setEmbedError(null)
    const player = playerRef.current
    if (!player || !isReady) {
      pendingPlayRef.current = true
      setIsBuffering(true)
      startBufferWatchdog()
      setHasActivated(true)
      return
    }

    if (isPlaying) {
      player.pauseVideo()
      setIsPlaying(false)
      return
    }

    setIsBuffering(true)
    startBufferWatchdog()
    applyPlayerVolume(player, volume, isMuted)
    player.playVideo()
  }

  const handlePrev = () => selectTrack((activeIndex - 1 + playlist.length) % playlist.length)
  const handleNext = () => selectTrack((activeIndex + 1) % playlist.length)

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextSeconds = Number(e.target.value)
    setCurrentTime(nextSeconds)
    playerRef.current?.seekTo(nextSeconds, true)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(e.target.value)
    const nextMuted = nextVolume === 0
    setVolume(nextVolume)
    setIsMuted(nextMuted)
    if (playerRef.current && isReady) {
      applyPlayerVolume(playerRef.current, nextVolume, nextMuted)
    }
  }

  const toggleMute = () => {
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (playerRef.current && isReady) {
      applyPlayerVolume(playerRef.current, volume > 0 ? volume : 50, nextMuted)
    }
  }

  if (!playlist.length || !currentTrack) return null

  const displayTitle = getTrackTitle(currentTrack, resolvedTitles)
  const displayArtist = getTrackArtist(currentTrack, resolvedTitles)
  const isLiveStream = isPlaying && duration === 0

  return (
    <section id="music" className="relative py-8 sm:py-10 border-t border-border/60">
      <SpotlightCard contentClassName="relative grid grid-cols-1 lg:grid-cols-12">
        {/* Clip-path hidden 320x180 YouTube IFrame Host (opacity:1 prevents browser visibility throttling) */}
        <div
          ref={playerHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[320px] h-[180px] overflow-hidden"
          style={{ clipPath: "inset(50%)" }}
        />

        <TurntableDeck
          cover={currentTrack.cover}
          title={displayTitle}
          isPlaying={isPlaying}
          onToggle={togglePlay}
        />

        {/* CENTER: Now Playing & Transport Controls */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-border/60 dark:border-white/[0.07]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground truncate">
                  {displayTitle}
                </h2>
                {isPlaying && <EqualizerBars bars={3} className="h-3.5" />}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground truncate mt-0.5">
                {displayArtist}
              </p>
              {embedError && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1.5 font-mono">
                  {embedError}{" "}
                  <Link
                    href={currentTrack.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:opacity-80"
                  >
                    Open on YouTube
                  </Link>
                </p>
              )}
            </div>

            <Link
              href={currentTrack.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
              title="Open on YouTube"
              aria-label="Open current track on YouTube"
            >
              <ExternalLink className="size-4" />
            </Link>
          </div>

          <div className="space-y-1.5">
            {isLiveStream ? (
              <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground py-1">
                <span className="inline-flex items-center gap-1.5 text-emerald-500">
                  <Radio className="size-3.5 animate-pulse" aria-hidden="true" />
                  <span>LIVE RADIO STREAM</span>
                </span>
                <span className="tabular-nums">{formatTime(currentTime)}</span>
              </div>
            ) : (
              <>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  disabled={!duration}
                  aria-label="Seek track position"
                  className="w-full h-1.5 accent-sky-500 bg-border/80 dark:bg-white/10 rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-default"
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground tabular-nums">
                  <span>{formatTime(currentTime)}</span>
                  <span>{duration > 0 ? formatTime(duration) : "--:--"}</span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous track"
                className="p-2 rounded-full border border-border/70 dark:border-white/10 hover:bg-muted dark:hover:bg-white/[0.06] text-foreground transition-colors cursor-pointer"
              >
                <SkipBack className="size-4" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause music" : "Play music"}
                className="size-10 rounded-full bg-foreground text-background hover:opacity-90 active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"
              >
                {isBuffering ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="size-4 fill-current" />
                ) : (
                  <Play className="size-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next track"
                className="p-2 rounded-full border border-border/70 dark:border-white/10 hover:bg-muted dark:hover:bg-white/[0.06] text-foreground transition-colors cursor-pointer"
              >
                <SkipForward className="size-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume"
                className="w-20 sm:w-24 h-1 accent-foreground bg-border/80 dark:bg-white/15 rounded-full cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Preset Track Selector */}
        <div className="lg:col-span-3 p-3.5 sm:p-4 flex flex-col justify-center bg-zinc-50/90 dark:bg-white/[0.01]">
          <div className="space-y-1 max-h-[212px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {playlist.map((track, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => (isSelected ? togglePlay() : selectTrack(idx))}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer border ${
                    isSelected
                      ? "bg-white dark:bg-white/[0.08] border-border/80 dark:border-white/10 shadow-xs text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-white/70 dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="w-5 shrink-0 text-[11px] font-mono tabular-nums text-center">
                    {isSelected && isPlaying ? (
                      <EqualizerBars bars={2} className="h-3" />
                    ) : (
                      String(idx + 1).padStart(2, "0")
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className={`text-xs font-medium truncate ${isSelected ? "text-foreground" : "text-foreground/85"}`}>
                      {getTrackTitle(track, resolvedTitles)}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {track.artist}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </SpotlightCard>
    </section>
  )
}

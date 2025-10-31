"use client";

import Image from "next/image";
import { Track } from "../data/tracks";
import { clsx } from "clsx";

export function TrackCard({
  track,
  isActive,
  isDownloaded,
  isLoading,
  onPlay,
  onToggleOffline
}: {
  track: Track;
  isActive: boolean;
  isDownloaded: boolean;
  isLoading: boolean;
  onPlay: (track: Track) => void;
  onToggleOffline: (track: Track) => void;
}) {
  return (
    <article
      className={clsx(
        "relative overflow-hidden rounded-3xl border border-neon-pink/30 bg-midnight-glow flex flex-col gap-4 p-6 transition-transform duration-300",
        isActive ? "shadow-[0_0_35px_rgba(255,113,206,0.45)] scale-[1.02]" : "hover:scale-[1.01]",
        "bg-gradient-to-br from-midnight-deep/90 via-midnight-glow/80 to-midnight-deep/90"
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-neon-blue/40 bg-midnight-deep">
          <Image src={track.cover} alt={track.title} fill sizes="96px" className="object-cover" />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <header>
            <h3 className="font-display text-xl text-neon-yellow drop-shadow">{track.title}</h3>
            <p className="text-sm uppercase tracking-[0.4em] text-neon-blue/80">{track.artist}</p>
          </header>
          <p className="line-clamp-3 text-sm text-white/70">{track.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 text-xs font-synth uppercase tracking-[0.35em] text-neon-green/70">
        <span>{track.duration}</span>
        <span>{track.bpm} BPM</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => onPlay(track)}
          className={clsx(
            "group flex items-center gap-3 rounded-full border border-neon-blue/40 px-5 py-2 text-sm uppercase tracking-[0.2em] transition",
            isActive
              ? "bg-neon-blue/20 text-neon-blue shadow-[0_0_20px_rgba(1,205,254,0.3)]"
              : "hover:bg-neon-blue/10 hover:text-neon-blue"
          )}
        >
          <span className="h-2 w-2 rounded-full bg-neon-blue group-hover:animate-pulse" />
          {isActive ? "Playing" : "Play"}
        </button>

        <button
          onClick={() => onToggleOffline(track)}
          disabled={isLoading}
          className={clsx(
            "flex items-center gap-3 rounded-full border border-neon-pink/40 px-5 py-2 text-sm uppercase tracking-[0.2em] transition",
            isDownloaded
              ? "bg-neon-pink/20 text-neon-pink shadow-[0_0_20px_rgba(255,113,206,0.3)]"
              : "hover:bg-neon-pink/10 hover:text-neon-pink",
            isLoading ? "opacity-60" : ""
          )}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: isDownloaded ? "#ff71ce" : "transparent",
              boxShadow: isDownloaded ? "0 0 12px #ff71ce" : "inset 0 0 0 2px rgba(255, 113, 206, 0.6)"
            }}
          />
          {isLoading ? "Saving" : isDownloaded ? "Offline" : "Cache"}
        </button>
      </div>
    </article>
  );
}

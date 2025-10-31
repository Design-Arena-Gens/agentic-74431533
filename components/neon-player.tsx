"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Track, tracks } from "../data/tracks";
import { TrackCard } from "./track-card";
import { cacheTrack, isTrackCached, removeTrackFromCache } from "./service-worker-provider";
import { useOnline } from "../lib/use-online";

const PLAYLIST = tracks;

export function NeonPlayer() {
  const [currentTrack, setCurrentTrack] = useState<Track>(PLAYLIST[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({});
  const [isLoadingDownload, setIsLoadingDownload] = useState<Record<string, boolean>>({});
  const isOnline = useOnline();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    const evaluateCaches = async () => {
      const status: Record<string, boolean> = {};
      for (const track of PLAYLIST) {
        status[track.id] = await isTrackCached(track.audio);
      }
      if (isMounted) {
        setDownloaded(status);
      }
    };
    evaluateCaches();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;

    const audio = audioRef.current;
    const handleTimeUpdate = () => {
      setProgress(audio.currentTime / audio.duration || 0);
    };

    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  });

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.src = currentTrack.audio;
    audioRef.current.currentTime = 0;
    setProgress(0);
    if (isPlaying) {
      void audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrack]);

  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    if (isPlaying) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  const handlePlay = (track: Track) => {
    if (track.id === currentTrack.id) {
      setIsPlaying(true);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    const idx = PLAYLIST.findIndex((item) => item.id === currentTrack.id);
    const nextIdx = (idx + 1) % PLAYLIST.length;
    setCurrentTrack(PLAYLIST[nextIdx]);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    const idx = PLAYLIST.findIndex((item) => item.id === currentTrack.id);
    const prevIdx = (idx - 1 + PLAYLIST.length) % PLAYLIST.length;
    setCurrentTrack(PLAYLIST[prevIdx]);
    setIsPlaying(true);
  };

  const toggleOffline = async (track: Track) => {
    if (downloaded[track.id]) {
      await removeTrackFromCache(track.audio);
      setDownloaded((state) => ({ ...state, [track.id]: false }));
      setIsLoadingDownload((state) => ({ ...state, [track.id]: false }));
      return;
    }

    setIsLoadingDownload((state) => ({ ...state, [track.id]: true }));
    cacheTrack(track.audio);
    setTimeout(async () => {
      const cached = await isTrackCached(track.audio);
      setDownloaded((state) => ({ ...state, [track.id]: cached }));
      setIsLoadingDownload((state) => ({ ...state, [track.id]: false }));
    }, 1000);
  };

  const playProgress = useMemo(() => Math.min(Math.max(progress, 0), 1), [progress]);

  return (
    <div className="flex flex-col gap-12">
      <div className="relative overflow-hidden rounded-[2.75rem] border border-neon-blue/30 bg-gradient-to-br from-midnight-deep/80 via-midnight-glow/60 to-midnight-deep/80 p-8 sm:p-12">
        <div className="absolute inset-0 bg-grid opacity-10" />
        <div className="relative z-10 flex flex-col gap-8">
          <header className="flex flex-col gap-4">
            <span className="font-synth text-sm uppercase tracking-[0.6em] text-neon-green/70">
              {isOnline ? "Streaming" : "Offline Mode"}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-neon-pink drop-shadow">Neon Crates</h1>
            <p className="max-w-2xl text-base text-white/75">
              Cruise through synthwave soundscapes, crate dig glowing playlists, and pin your favorite
              tracks for offline rides. Built for Vercel, tuned for neon nights.
            </p>
          </header>

          <div className="flex flex-col gap-6 overflow-hidden rounded-3xl border border-neon-pink/30 bg-midnight-deep/80 p-6 shadow-[0_0_30px_rgba(255,113,206,0.15)]">
            <div className="flex flex-col gap-3">
              <p className="font-synth text-xs uppercase tracking-[0.5em] text-neon-blue/80">Now Playing</p>
              <div className="flex flex-col gap-2">
                <h2 className="font-display text-2xl text-neon-yellow">{currentTrack.title}</h2>
                <span className="text-sm uppercase tracking-[0.35em] text-white/60">{currentTrack.artist}</span>
              </div>
            </div>

            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-neon-pink via-neon-blue to-neon-green transition-all duration-200"
                style={{ width: `${playProgress * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button
                onClick={() => setIsPlaying((prev) => !prev)}
                className="rounded-full border border-neon-blue/40 bg-neon-blue/10 px-6 py-2 font-synth uppercase tracking-[0.4em] text-neon-blue transition hover:bg-neon-blue/20"
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                onClick={handlePrev}
                className="rounded-full border border-white/10 px-5 py-2 text-xs uppercase tracking-[0.4em] text-white/70 transition hover:border-neon-pink/60 hover:text-neon-pink"
              >
                Prev
              </button>
              <button
                onClick={handleNext}
                className="rounded-full border border-white/10 px-5 py-2 text-xs uppercase tracking-[0.4em] text-white/70 transition hover:border-neon-pink/60 hover:text-neon-pink"
              >
                Next
              </button>
              <span className="rounded-full border border-neon-green/40 px-4 py-1 text-xs uppercase tracking-[0.35em] text-neon-green/70">
                {downloaded[currentTrack.id] ? "Offline Ready" : isOnline ? "Streaming" : "Unavailable"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {PLAYLIST.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
            isActive={currentTrack.id === track.id}
            isDownloaded={Boolean(downloaded[track.id])}
            isLoading={Boolean(isLoadingDownload[track.id])}
            onPlay={handlePlay}
            onToggleOffline={toggleOffline}
          />
        ))}
      </section>

      <audio ref={audioRef} preload="auto" className="hidden" />

      <section className="rounded-3xl border border-white/5 bg-midnight-deep/70 p-6 text-sm text-white/70">
        <h3 className="font-display text-lg text-neon-blue">Offline Crate Tips</h3>
        <ul className="mt-3 space-y-2 font-synth text-xs uppercase tracking-[0.35em] text-white/50">
          <li>Tap Cache to pin a track. Service worker stores audio for offline play.</li>
          <li>Cached tracks show Offline Ready and stay available without connection.</li>
          <li>Uncache removes local copies to free space.</li>
        </ul>
      </section>
    </div>
  );
}

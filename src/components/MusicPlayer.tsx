import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const DUMMY_TRACKS = [
  {
    id: 1,
    title: "Cyber Protocol",
    ext: ".wav",
    artist: "AI-Gen Architecture",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/cyber1/400/400"
  },
  {
    id: 2,
    title: "Neon Horizon",
    ext: ".sys",
    artist: "Synth Synthesis",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/cyber2/400/400"
  },
  {
    id: 3,
    title: "Static Bloom",
    ext: ".dat",
    artist: "Echo Node 9",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/cyber3/400/400"
  }
];

interface MusicPlayerProps {
  currentTrackIdx: number;
  setCurrentTrackIdx: (idx: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  progress: number;
  setProgress: (progress: number) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export function SidebarPlaylist({ currentTrackIdx, setCurrentTrackIdx, isPlaying }: Partial<MusicPlayerProps>) {
  return (
    <div className="flex flex-col gap-2">
      {DUMMY_TRACKS.map((track, idx) => (
        <div 
          key={track.id}
          onClick={() => setCurrentTrackIdx?.(idx)}
          className={`p-4 transition-all border-l-4 cursor-pointer flex flex-col glitch-hover ${
            currentTrackIdx === idx 
              ? "bg-[#001100] border-accent-primary" 
              : "hover:bg-[#000510] border-transparent"
          }`}
        >
          <span className={`text-sm mb-1 uppercase tracking-widest ${currentTrackIdx === idx ? "text-accent-secondary" : "text-[#005500]"}`}>
            {idx + 1 < 10 ? `0${idx + 1}` : idx + 1} {currentTrackIdx === idx && "• [PLAYING]"}
          </span>
          <span className={`text-xl font-bold ${currentTrackIdx === idx ? "text-white" : "text-accent-primary"}`}>
            {track.title}{track.ext}
          </span>
          <span className="text-xs text-accent-secondary uppercase tracking-[0.2em] mt-1">
            {track.artist}
          </span>
        </div>
      ))}
    </div>
  );
}

export function FooterPlayer({ currentTrackIdx, setCurrentTrackIdx, isPlaying, setIsPlaying, progress, audioRef }: MusicPlayerProps) {
  const currentTrack = DUMMY_TRACKS[currentTrackIdx];

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch(e => console.error("Playback blocked", e));
    }
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    setCurrentTrackIdx((currentTrackIdx + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIdx((currentTrackIdx - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <footer className="h-24 bg-black border-t-2 border-accent-secondary flex items-center px-8 w-full shrink-0 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none tear-layer opacity-50 bg-accent-primary/5 mix-blend-screen mix-blend-mode"></div>
      <div className="w-1/3 flex items-center gap-4 z-10 w-full sm:w-1/3">
        <div className="w-14 h-14 bg-[#001100] border-2 border-accent-primary flex items-center justify-center overflow-hidden shrink-0 relative glitch-hover">
          <div className={`w-8 h-8 border-4 border-accent-secondary rotate-45 ${isPlaying ? "animate-pulse" : ""}`}></div>
        </div>
        <div className="hidden sm:block">
          <p className="text-xl font-bold text-accent-primary truncate max-w-[200px] glitch-hover pb-1">{currentTrack.title}</p>
          <p className="text-xs text-accent-secondary uppercase truncate max-w-[200px] tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      <div className="w-full sm:w-1/3 flex flex-col items-center gap-2 z-10 mt-2 sm:mt-0">
        <div className="flex items-center gap-8">
          <button onClick={prevTrack} className="text-accent-secondary hover:text-white hover:scale-125 transition-all glitch-hover">
            <SkipBack className="w-8 h-8 fill-current" />
          </button>
          <button 
            onClick={togglePlay}
            className="w-14 h-14 rounded-none border-2 border-accent-primary bg-[#001100] flex items-center justify-center text-accent-primary shadow-[0_0_15px_var(--color-accent-primary)] hover:scale-110 active:scale-95 transition-all glitch-hover"
          >
            {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-2" />}
          </button>
          <button onClick={nextTrack} className="text-accent-secondary hover:text-white hover:scale-125 transition-all glitch-hover">
            <SkipForward className="w-8 h-8 fill-current" />
          </button>
        </div>
        <div className="w-full flex items-center gap-3">
          <span className="text-sm text-accent-primary min-w-[40px] text-right font-bold">
            {audioRef.current ? formatTime(audioRef.current.currentTime) : "00:00"}
          </span>
          <div className="flex-1 h-2 bg-[#003300] border border-accent-secondary relative">
            <div 
              className="absolute left-0 top-0 h-full bg-accent-primary shadow-[0_0_10px_var(--color-accent-primary)] transition-all ease-linear" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <span className="text-sm text-accent-primary min-w-[40px] text-left font-bold">
             {audioRef.current ? formatTime(audioRef.current.duration) : "00:00"}
          </span>
        </div>
      </div>

      <div className="w-1/3 justify-end items-center gap-6 z-10 hidden sm:flex">
        <div className="flex items-center gap-2">
          <Volume2 className="w-6 h-6 text-accent-secondary" />
          <div className="w-32 h-2 bg-[#003300] border-2 border-accent-secondary">
            <div className="w-4/5 h-full bg-accent-secondary shadow-[0_0_8px_var(--color-accent-secondary)] mx-auto animate-pulse"></div>
          </div>
        </div>
        <div className="px-4 py-2 bg-[#001100] border-2 border-accent-primary text-sm text-accent-primary hidden lg:block font-bold">44.1 KHZ</div>
      </div>
    </footer>
  );
}

function formatTime(seconds: number) {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

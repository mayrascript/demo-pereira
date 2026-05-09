import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import { SidebarPlaylist, FooterPlayer, DUMMY_TRACKS } from './components/MusicPlayer';
import { Terminal, Activity, Zap, Cpu, Trophy } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const p = (audio.currentTime / audio.duration) * 100;
      setProgress(p || 0);
    };

    const handleEnded = () => {
      setCurrentTrackIdx((prev) => (prev + 1) % DUMMY_TRACKS.length);
      setIsPlaying(true);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.src = DUMMY_TRACKS[currentTrackIdx].url;
    if (isPlaying) {
      audio.play().catch(e => console.error("Playback blocked", e));
    }
  }, [currentTrackIdx]);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-bg-deep select-none font-mono tear-layer">
      <audio ref={audioRef} />
      <div className="static-noise" />
      <div className="scanline" />
      
      {/* Top Header / Stats */}
      <header className="h-20 border-b-2 border-accent-secondary flex items-center justify-between px-8 bg-black shrink-0 relative overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent-secondary/20 border border-accent-secondary flex items-center justify-center rounded-none relative glitch-hover">
            <div className="w-6 h-6 bg-accent-secondary shadow-[0_0_15px_var(--color-accent-secondary)]"></div>
          </div>
          <div>
            <h1 className="text-accent-primary font-bold tracking-[0.2em] text-2xl uppercase glitch-hover" data-text="GLITCH_SNAKE // OS">GLITCH_SNAKE // OS</h1>
            <p className="text-xs text-accent-secondary uppercase tracking-widest flex items-center gap-2 mt-1">
              <span className="inline-block w-2 h-2 bg-accent-primary animate-pulse rounded-none" />
              [SYS.CORE.SNAKE_PROTOCOL] • V9.0.0
            </p>
          </div>
        </div>

        <div className="hidden lg:flex gap-12 text-center">
          <div className="text-center group">
            <p className="text-xs text-accent-secondary uppercase mb-1">Data_Packets</p>
            <p className="text-3xl font-bold font-mono tracking-[0.2em] text-white group-hover:text-accent-primary transition-colors glitch-effect">{score.toString().padStart(6, '0')}</p>
          </div>
          <div className="text-center group">
            <p className="text-xs text-accent-secondary uppercase mb-1">Max_Overflow</p>
            <p className="text-3xl font-bold font-mono tracking-[0.2em] text-accent-secondary group-hover:text-white transition-colors">004,820</p>
          </div>
          <div className="text-center group">
            <p className="text-xs text-accent-secondary uppercase mb-1">Clock_Speed</p>
            <p className="text-3xl font-bold font-mono tracking-[0.2em] text-accent-primary glitch-effect">{(1 + (score / 100)).toFixed(1)}x</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Audio Repository */}
        <aside className="w-80 border-r-2 border-accent-secondary p-6 flex flex-col gap-6 bg-black overflow-y-auto hidden md:flex">
          <h2 className="text-sm text-accent-secondary uppercase tracking-[0.2em] flex items-center gap-2">
            <span className="w-3 h-3 bg-accent-primary rounded-none animate-pulse"></span>
            DATA_STREAM: AUDIO
          </h2>
          
          <SidebarPlaylist 
            currentTrackIdx={currentTrackIdx} 
            setCurrentTrackIdx={setCurrentTrackIdx} 
            isPlaying={isPlaying} 
          />

          <div className="mt-auto">
            <div className="p-4 border-2 border-dotted border-accent-secondary bg-[#000510]">
              <p className="text-xs text-accent-primary uppercase mb-3">System Framework</p>
              <div className="flex gap-1 h-2">
                <div className="h-full flex-1 bg-accent-primary"></div>
                <div className="h-full flex-1 bg-accent-secondary"></div>
                <div className="h-full flex-1 bg-accent-primary"></div>
                <div className="h-full flex-1 bg-accent-secondary opacity-50"></div>
                <div className="h-full flex-1 bg-[#003300]"></div>
              </div>
              <p className="text-xs mt-3 text-accent-secondary uppercase">SYS_MEM: 14TB • IO: STABLE</p>
            </div>
          </div>
        </aside>

        {/* Main Game Window */}
        <section className="flex-1 bg-black p-8 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none grid-dots opacity-20"></div>
          
          <div className="border-4 border-accent-primary p-2 bg-[#001100]">
            <SnakeGame onScoreUpdate={setScore} />
          </div>
          
          <p className="mt-8 text-sm text-accent-secondary uppercase tracking-[0.4em] font-mono animate-pulse glitch-hover">
            {">"} OVERRIDE INPUT: [WASD] \ [ARROWS]
          </p>
        </section>

        {/* Right: Frequency Analysis */}
        <aside className="w-80 border-l-2 border-accent-secondary p-6 flex flex-col bg-black hidden xl:flex">
          <h2 className="text-sm text-accent-secondary uppercase tracking-[0.2em] mb-8">Spectrum_Analysis</h2>
          <div className="flex-1 flex items-end justify-between gap-1 max-h-[300px]">
            {[40, 70, 90, 55, 30, 100, 65, 45, 80, 35].map((h, i) => (
              <motion.div 
                key={i}
                className={`w-full ${h === 100 ? "bg-accent-secondary shadow-[0_0_15px_var(--color-accent-secondary)]" : "bg-accent-primary/60"}`}
                animate={{ height: isPlaying ? [h, h * 0.2, h * 1.5, h] : `${h}%` }}
                transition={{ repeat: Infinity, duration: 0.2 + (i % 3) * 0.15, ease: "linear" }}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          
          <div className="mt-12 border-t-2 border-accent-secondary pt-6 bg-[#000800] p-4 text-xs font-mono">
            <div className="flex justify-between text-accent-secondary mb-3 uppercase">
              <span>Terminal_Log</span>
              <span className="text-accent-primary animate-pulse">[UPLINK]</span>
            </div>
            <div className="space-y-2 text-accent-primary uppercase tracking-widest">
              <p className="truncate glitch-hover"> {">"} KERNEL_INIT</p>
              <p className="truncate glitch-hover"> {">"} NOISE_FILTER_OFF</p>
              <p className="truncate text-white"> {">"} SYNC_PTS: +{score}</p>
              <p className="truncate glitch-hover"> {">"} AWAITING_INPUT_</p>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer Mobile Controls Indicator */}
      <div className="md:hidden p-3 bg-black border-t-2 border-accent-secondary text-center">
          <div className="text-xs text-accent-primary uppercase tracking-widest glitch-hover">HAPTIC_OVERRIDE_ACTIVE</div>
      </div>

      <FooterPlayer 
        currentTrackIdx={currentTrackIdx} 
        setCurrentTrackIdx={setCurrentTrackIdx} 
        isPlaying={isPlaying} 
        setIsPlaying={setIsPlaying}
        progress={progress}
        setProgress={setProgress}
        audioRef={audioRef}
      />
    </div>
  );
}

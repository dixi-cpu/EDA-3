import React, { useEffect } from 'react';
import type { GameMode, Direction } from '../types/game';
import { Play, RotateCcw, Trophy, Sparkles, Gamepad2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ArcadeFrameProps {
  gameMode: GameMode;
  score: number;
  highScore: number;
  level: number;
  crtEnabled: boolean;
  onStartGame: () => void;
  onDirectionInput: (dir: Direction) => void;
  onTogglePause: () => void;
  children: React.ReactNode;
}

export const ArcadeFrame: React.FC<ArcadeFrameProps> = ({
  gameMode,
  score,
  highScore,
  level,
  crtEnabled,
  onStartGame,
  onDirectionInput,
  onTogglePause,
  children,
}) => {
  // Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const code = e.code;

      if (['ArrowUp', 'w', 'W'].includes(key) || ['ArrowUp', 'KeyW'].includes(code)) {
        e.preventDefault();
        onDirectionInput('UP');
      } else if (['ArrowDown', 's', 'S'].includes(key) || ['ArrowDown', 'KeyS'].includes(code)) {
        e.preventDefault();
        onDirectionInput('DOWN');
      } else if (['ArrowLeft', 'a', 'A'].includes(key) || ['ArrowLeft', 'KeyA'].includes(code)) {
        e.preventDefault();
        onDirectionInput('LEFT');
      } else if (['ArrowRight', 'd', 'D'].includes(key) || ['ArrowRight', 'KeyD'].includes(code)) {
        e.preventDefault();
        onDirectionInput('RIGHT');
      } else if (key === ' ' || code === 'Space') {
        e.preventDefault();
        if (gameMode === 'START' || gameMode === 'GAMEOVER') {
          onStartGame();
        } else {
          onTogglePause();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [gameMode, onDirectionInput, onStartGame, onTogglePause]);

  // Confetti on Victory
  useEffect(() => {
    if (gameMode === 'VICTORY') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [gameMode]);

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Cabinet Frame Shell */}
      <div className="relative w-full p-4 sm:p-6 bg-slate-950 border-4 border-cyan-500/80 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.4)] overflow-hidden">
        
        {/* Top Header Marquee */}
        <div className="w-full text-center py-2 mb-4 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 border-b border-cyan-500/30 rounded-t-xl flex items-center justify-center gap-2">
          <Gamepad2 className="w-6 h-6 text-yellow-400 animate-pulse" />
          <h1 className="text-2xl sm:text-3xl font-black italic tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-300 drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]">
            PAC-MAN
          </h1>
          <Gamepad2 className="w-6 h-6 text-yellow-400 animate-pulse" />
        </div>

        {/* Game Canvas Container */}
        <div className="relative overflow-hidden rounded-xl border border-cyan-500/30">
          {children}

          {/* CRT Scanline Effect Overlay */}
          {crtEnabled && (
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] opacity-60 z-20" />
          )}

          {/* OVERLAY: START SCREEN */}
          {gameMode === 'START' && (
            <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-yellow-400 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(250,204,21,0.8)] animate-bounce"
                style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 0 0, 50% 40%)' }}
              />

              <h2 className="text-3xl font-black text-yellow-300 mb-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]">
                NEON ARCADE PAC-MAN
              </h2>
              <p className="text-slate-300 text-sm max-w-sm mb-6 leading-relaxed">
                Eat all dots and avoid the ghosts! Eat Power Pellets to turn ghosts blue and gain bonus points!
              </p>

              <button
                onClick={onStartGame}
                className="px-8 py-3.5 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black tracking-wider text-lg rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                START GAME
              </button>

              <div className="mt-8 text-xs text-slate-400 flex items-center gap-4">
                <span>[WASD / Arrow Keys] Move</span>
                <span>•</span>
                <span>[Space] Pause</span>
              </div>
            </div>
          )}

          {/* OVERLAY: PAUSED */}
          {gameMode === 'PAUSED' && (
            <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center">
              <h2 className="text-4xl font-extrabold text-amber-400 tracking-widest drop-shadow-[0_0_15px_rgba(245,158,11,0.8)] mb-4">
                PAUSED
              </h2>
              <button
                onClick={onTogglePause}
                className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                RESUME
              </button>
            </div>
          )}

          {/* OVERLAY: GAME OVER */}
          {gameMode === 'GAMEOVER' && (
            <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in">
              <h2 className="text-4xl font-black text-red-500 mb-2 drop-shadow-[0_0_20px_rgba(239,68,68,0.8)] tracking-wider">
                GAME OVER
              </h2>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 my-4 w-full max-w-xs">
                <div className="text-xs uppercase text-slate-400">Final Score</div>
                <div className="text-3xl font-mono font-bold text-yellow-300 my-1">{score}</div>
                {score >= highScore && score > 0 && (
                  <div className="text-xs text-pink-400 font-bold flex items-center justify-center gap-1 mt-1">
                    <Trophy className="w-3.5 h-3.5" />
                    NEW HIGH SCORE!
                  </div>
                )}
              </div>

              <button
                onClick={onStartGame}
                className="px-8 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                PLAY AGAIN
              </button>
            </div>
          )}

          {/* OVERLAY: VICTORY / LEVEL CLEARED */}
          {gameMode === 'VICTORY' && (
            <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
              <Sparkles className="w-12 h-12 text-yellow-300 animate-spin mb-2" />
              <h2 className="text-3xl font-black text-cyan-300 mb-1 drop-shadow-[0_0_15px_rgba(6,182,212,0.8)]">
                LEVEL {level} CLEARED!
              </h2>
              <p className="text-yellow-300 font-bold text-sm">Get ready for next stage...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

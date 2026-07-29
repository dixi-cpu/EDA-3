import React from 'react';
import { Volume2, VolumeX, Monitor, Pause, Play, Trophy } from 'lucide-react';
import type { GameMode } from '../types/game';

interface ScoreBoardProps {
  score: number;
  highScore: number;
  level: number;
  lives: number;
  gameMode: GameMode;
  crtEnabled: boolean;
  soundEnabled: boolean;
  onTogglePause: () => void;
  onToggleCrt: () => void;
  onToggleSound: () => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  highScore,
  level,
  lives,
  gameMode,
  crtEnabled,
  soundEnabled,
  onTogglePause,
  onToggleCrt,
  onToggleSound,
}) => {
  return (
    <div className="w-full bg-slate-900/90 border-2 border-cyan-500/40 rounded-xl p-4 shadow-[0_0_20px_rgba(6,182,212,0.2)] backdrop-blur-md flex flex-wrap items-center justify-between gap-4 mb-4">
      {/* Scores Display */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-xs uppercase font-bold tracking-widest text-cyan-400">Score</div>
          <div className="text-2xl font-mono font-extrabold text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.6)]">
            {score.toString().padStart(6, '0')}
          </div>
        </div>

        <div className="border-l border-slate-700 pl-6">
          <div className="flex items-center gap-1 text-xs uppercase font-bold tracking-widest text-pink-400">
            <Trophy className="w-3.5 h-3.5 text-pink-400" />
            High Score
          </div>
          <div className="text-2xl font-mono font-extrabold text-pink-300 drop-shadow-[0_0_8px_rgba(244,114,182,0.6)]">
            {highScore.toString().padStart(6, '0')}
          </div>
        </div>
      </div>

      {/* Lives & Level */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-1">Lives</div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
              <div
                key={i}
                className="w-5 h-5 rounded-full bg-yellow-400 relative shadow-[0_0_8px_rgba(250,204,21,0.8)]"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 0 0, 50% 40%)',
                }}
              />
            ))}
            {lives <= 0 && <span className="text-red-500 font-bold text-sm">NONE</span>}
          </div>
        </div>

        <div className="border-l border-slate-700 pl-6">
          <div className="text-xs uppercase font-bold tracking-widest text-slate-400">Stage</div>
          <div className="text-xl font-bold text-cyan-300">LEVEL {level}</div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onTogglePause}
          disabled={gameMode !== 'PLAYING' && gameMode !== 'PAUSED'}
          className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
            gameMode === 'PAUSED'
              ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
              : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-cyan-300'
          }`}
          title="Pause Game (Spacebar)"
        >
          {gameMode === 'PAUSED' ? <Play className="w-4 h-4 fill-amber-300" /> : <Pause className="w-4 h-4" />}
        </button>

        <button
          onClick={onToggleCrt}
          className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
            crtEnabled
              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle CRT Scanline Effect"
        >
          <Monitor className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleSound}
          className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
            soundEnabled
              ? 'bg-pink-500/20 border-pink-500 text-pink-300 shadow-[0_0_10px_rgba(236,72,153,0.5)]'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Arcade Sound Effects"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

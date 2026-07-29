import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { Direction } from '../types/game';

interface VirtualControlsProps {
  onDirectionInput: (dir: Direction) => void;
}

export const VirtualControls: React.FC<VirtualControlsProps> = ({ onDirectionInput }) => {
  return (
    <div className="w-full max-w-xs mx-auto mt-4 p-3 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur flex flex-col items-center gap-2 select-none shadow-[0_0_15px_rgba(0,0,0,0.5)]">
      {/* UP */}
      <button
        onClick={() => onDirectionInput('UP')}
        className="w-14 h-14 bg-slate-800 border-2 border-cyan-500/50 hover:border-cyan-400 active:bg-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all active:scale-95"
      >
        <ArrowUp className="w-6 h-6" />
      </button>

      {/* LEFT / RIGHT */}
      <div className="flex items-center gap-10">
        <button
          onClick={() => onDirectionInput('LEFT')}
          className="w-14 h-14 bg-slate-800 border-2 border-cyan-500/50 hover:border-cyan-400 active:bg-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all active:scale-95"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <button
          onClick={() => onDirectionInput('RIGHT')}
          className="w-14 h-14 bg-slate-800 border-2 border-cyan-500/50 hover:border-cyan-400 active:bg-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all active:scale-95"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>

      {/* DOWN */}
      <button
        onClick={() => onDirectionInput('DOWN')}
        className="w-14 h-14 bg-slate-800 border-2 border-cyan-500/50 hover:border-cyan-400 active:bg-cyan-500/30 rounded-xl flex items-center justify-center text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all active:scale-95"
      >
        <ArrowDown className="w-6 h-6" />
      </button>
    </div>
  );
};

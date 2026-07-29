import { usePacmanGame } from './hooks/usePacmanGame';
import { ArcadeFrame } from './components/ArcadeFrame';
import { ScoreBoard } from './components/ScoreBoard';
import { GameCanvas } from './components/GameCanvas';
import { VirtualControls } from './components/VirtualControls';
import { Sparkles, Shield, Cpu } from 'lucide-react';

export function App() {
  const {
    gameMode,
    score,
    highScore,
    level,
    grid,
    pacman,
    ghosts,
    floatingScores,
    particles,
    crtEnabled,
    soundEnabled,
    startGame,
    togglePause,
    handleDirectionInput,
    setCrtEnabled,
    setSoundEnabled,
  } = usePacmanGame();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-950 text-slate-100">
      
      {/* Top Banner */}
      <header className="w-full max-w-2xl mb-4 flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold tracking-wider">
          <Cpu className="w-4 h-4" />
          <span>PAC-MAN REACT ARCADE</span>
        </div>
        <div className="flex items-center gap-2 text-pink-400">
          <Shield className="w-4 h-4" />
          <span>RETRO GRAPHICS ENGINE</span>
        </div>
      </header>

      {/* Main Game Shell */}
      <main className="w-full max-w-2xl flex flex-col items-center">
        {/* Score Board */}
        <ScoreBoard
          score={score}
          highScore={highScore}
          level={level}
          lives={pacman.lives}
          gameMode={gameMode}
          crtEnabled={crtEnabled}
          soundEnabled={soundEnabled}
          onTogglePause={togglePause}
          onToggleCrt={() => setCrtEnabled(!crtEnabled)}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />

        {/* Arcade Cabinet Frame */}
        <ArcadeFrame
          gameMode={gameMode}
          score={score}
          highScore={highScore}
          level={level}
          crtEnabled={crtEnabled}
          onStartGame={startGame}
          onDirectionInput={handleDirectionInput}
          onTogglePause={togglePause}
        >
          <GameCanvas
            grid={grid}
            pacman={pacman}
            ghosts={ghosts}
            floatingScores={floatingScores}
            particles={particles}
          />
        </ArcadeFrame>

        {/* Touch Screen Controls */}
        <VirtualControls onDirectionInput={handleDirectionInput} />
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-xs text-slate-400 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
        <span>Built with React + TypeScript + Web Audio API & HTML5 Canvas</span>
      </footer>
    </div>
  );
}

export default App;

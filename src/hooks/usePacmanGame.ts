import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  Direction,
  Ghost,
  GameMode,
  PacmanState,
  FloatingScore,
  Particle,
} from '../types/game';
import {
  INITIAL_MAZE_GRID,
  MAP_COLS,
  MAP_ROWS,
  DIR_OFFSETS,
  OPPOSITE_DIR,
  isWalkableTile,
  countRemainingPellets,
  getGhostTargetTile,
} from '../utils/maze';
import { soundEngine } from '../utils/audio';

const INITIAL_PACMAN: PacmanState = {
  x: 13.5,
  y: 23,
  dir: 'NONE',
  nextDir: 'NONE',
  mouthAngle: 0.2,
  mouthOpening: true,
  lives: 3,
};

const INITIAL_GHOSTS: Ghost[] = [
  {
    id: 'blinky',
    name: 'Blinky',
    color: '#FF0000',
    frightenedColor: '#2121FF',
    x: 13.5,
    y: 11,
    dir: 'LEFT',
    targetX: 0,
    targetY: 0,
    state: 'scatter',
    homeX: 13.5,
    homeY: 11,
    speed: 0.08,
    inHouse: false,
  },
  {
    id: 'pinky',
    name: 'Pinky',
    color: '#FFB8FF',
    frightenedColor: '#2121FF',
    x: 13.5,
    y: 14,
    dir: 'UP',
    targetX: 0,
    targetY: 0,
    state: 'scatter',
    homeX: 13.5,
    homeY: 14,
    speed: 0.075,
    inHouse: true,
  },
  {
    id: 'inky',
    name: 'Inky',
    color: '#00FFFF',
    frightenedColor: '#2121FF',
    x: 11.5,
    y: 14,
    dir: 'UP',
    targetX: 0,
    targetY: 0,
    state: 'scatter',
    homeX: 11.5,
    homeY: 14,
    speed: 0.075,
    inHouse: true,
  },
  {
    id: 'clyde',
    name: 'Clyde',
    color: '#FFB852',
    frightenedColor: '#2121FF',
    x: 15.5,
    y: 14,
    dir: 'UP',
    targetX: 0,
    targetY: 0,
    state: 'scatter',
    homeX: 15.5,
    homeY: 14,
    speed: 0.07,
    inHouse: true,
  },
];

export function usePacmanGame() {
  const [gameMode, setGameMode] = useState<GameMode>('START');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('pacman_high_score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [level, setLevel] = useState<number>(1);
  const [grid, setGrid] = useState<number[][]>(() => INITIAL_MAZE_GRID.map(row => [...row]));
  const [pacman, setPacman] = useState<PacmanState>(INITIAL_PACMAN);
  const [ghosts, setGhosts] = useState<Ghost[]>(INITIAL_GHOSTS);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Refs for continuous live state tracking in 60fps animation loop
  const pacmanRef = useRef<PacmanState>({ ...INITIAL_PACMAN });
  const ghostsRef = useRef<Ghost[]>(INITIAL_GHOSTS.map(g => ({ ...g })));
  const gridRef = useRef<number[][]>(INITIAL_MAZE_GRID.map(row => [...row]));
  const gameModeRef = useRef<GameMode>('START');
  const levelRef = useRef<number>(1);

  const frightenedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ghostMultiplierRef = useRef<number>(200);
  const scatterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const globalModeRef = useRef<'scatter' | 'chase'>('scatter');
  const animFrameRef = useRef<number | null>(null);

  // Keep refs synchronized with state
  useEffect(() => { gameModeRef.current = gameMode; }, [gameMode]);
  useEffect(() => { levelRef.current = level; }, [level]);
  useEffect(() => { gridRef.current = grid; }, [grid]);

  // Sync sound engine state
  useEffect(() => {
    soundEngine.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // Update high score in local storage
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('pacman_high_score', score.toString());
    }
  }, [score, highScore]);

  // Scatter/Chase global cycle timer
  useEffect(() => {
    if (gameMode !== 'PLAYING') return;

    const startScatterCycle = () => {
      globalModeRef.current = 'scatter';
      setGhosts(prev => {
        const next = prev.map(g => (g.state === 'chase' ? { ...g, state: 'scatter' as const } : g));
        ghostsRef.current = next;
        return next;
      });

      scatterTimerRef.current = setTimeout(() => {
        globalModeRef.current = 'chase';
        setGhosts(prev => {
          const next = prev.map(g => (g.state === 'scatter' ? { ...g, state: 'chase' as const } : g));
          ghostsRef.current = next;
          return next;
        });
      }, 7000);
    };

    startScatterCycle();

    return () => {
      if (scatterTimerRef.current) clearTimeout(scatterTimerRef.current);
    };
  }, [gameMode, level]);

  // Start new game
  const startGame = useCallback(() => {
    if (frightenedTimerRef.current) clearTimeout(frightenedTimerRef.current);
    if (scatterTimerRef.current) clearTimeout(scatterTimerRef.current);

    const newGrid = INITIAL_MAZE_GRID.map(row => [...row]);
    const newPacman = { ...INITIAL_PACMAN, lives: 3 };
    const newGhosts = INITIAL_GHOSTS.map(g => ({ ...g }));

    gridRef.current = newGrid;
    pacmanRef.current = newPacman;
    ghostsRef.current = newGhosts;
    gameModeRef.current = 'PLAYING';

    setGrid(newGrid);
    setPacman(newPacman);
    setGhosts(newGhosts);
    setScore(0);
    setLevel(1);
    setFloatingScores([]);
    setParticles([]);
    setGameMode('PLAYING');
    soundEngine.playGameStart();
  }, []);

  // Pause game toggle
  const togglePause = useCallback(() => {
    setGameMode(prev => {
      const nextMode = prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev;
      gameModeRef.current = nextMode;
      return nextMode;
    });
  }, []);

  // Set directional key input
  const handleDirectionInput = useCallback((dir: Direction) => {
    pacmanRef.current.nextDir = dir;
    setPacman(prev => ({ ...prev, nextDir: dir }));
  }, []);

  // Particle explosion effect generator
  const createParticles = (x: number, y: number, color: string, count: number = 16) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 1 + Math.random() * 3;
      newParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 3 + Math.random() * 3,
        life: 1,
        maxLife: 20 + Math.random() * 10,
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
  };

  // Add floating score popup
  const addFloatingScore = (text: string, x: number, y: number, color: string = '#FFFF00') => {
    const id = Math.random().toString();
    setFloatingScores(prev => [...prev, { id, text, x, y, alpha: 1, color }]);
    setTimeout(() => {
      setFloatingScores(prev => prev.filter(item => item.id !== id));
    }, 1000);
  };

  // Frightened mode trigger on eating Power Pellet
  const triggerFrightenedMode = useCallback(() => {
    soundEngine.playPowerPellet();
    ghostMultiplierRef.current = 200;

    if (frightenedTimerRef.current) clearTimeout(frightenedTimerRef.current);

    setGhosts(prev => {
      const next = prev.map(ghost => {
        if (ghost.state === 'eaten') return ghost;
        return {
          ...ghost,
          state: 'frightened' as const,
          dir: OPPOSITE_DIR[ghost.dir] || 'NONE',
        };
      });
      ghostsRef.current = next;
      return next;
    });

    frightenedTimerRef.current = setTimeout(() => {
      setGhosts(prev => {
        const next = prev.map(ghost => {
          if (ghost.state === 'frightened') {
            return { ...ghost, state: globalModeRef.current };
          }
          return ghost;
        });
        ghostsRef.current = next;
        return next;
      });
    }, 8000);
  }, []);

  // Main Game Loop Update Function - ALWAYS KEEPS RUNNING WITHOUT TEARDOWN
  useEffect(() => {
    const gameLoop = () => {
      // ONLY perform physics & entity updates when state is PLAYING
      if (gameModeRef.current === 'PLAYING') {
        const currentPacman = pacmanRef.current;
        const currentGrid = gridRef.current;
        let { x, y, dir, nextDir, mouthAngle, mouthOpening, lives } = currentPacman;
        const speed = 0.08 + levelRef.current * 0.005;

        // 1. PACMAN MOVEMENT & DIRECTION LOGIC
        if (nextDir !== 'NONE') {
          const offset = DIR_OFFSETS[nextDir];

          if (dir === 'NONE') {
            // Stationary Pacman: start moving if target tile in nextDir is walkable
            const targetCol = Math.round(x) + offset.x;
            const targetRow = Math.round(y) + offset.y;
            if (isWalkableTile(currentGrid, targetCol, targetRow)) {
              dir = nextDir;
              x = Math.round(x);
              y = Math.round(y);
            }
          } else if (nextDir === OPPOSITE_DIR[dir]) {
            // Immediate 180-degree reverse
            dir = nextDir;
          } else if (nextDir !== dir) {
            // 90-degree turn when near tile intersection
            const nearCenterX = Math.abs(x - Math.round(x)) < 0.35;
            const nearCenterY = Math.abs(y - Math.round(y)) < 0.35;
            const targetCol = Math.round(x) + offset.x;
            const targetRow = Math.round(y) + offset.y;

            if (nearCenterX && nearCenterY && isWalkableTile(currentGrid, targetCol, targetRow)) {
              dir = nextDir;
              x = Math.round(x);
              y = Math.round(y);
            }
          }
        }

        // Move along current direction
        if (dir !== 'NONE') {
          const offset = DIR_OFFSETS[dir];
          const newX = x + offset.x * speed;
          const newY = y + offset.y * speed;

          // Tunnel Wrap at Row 14
          if (Math.round(y) === 14) {
            if (newX < 0) {
              x = MAP_COLS - 1;
            } else if (newX >= MAP_COLS) {
              x = 0;
            } else {
              x = newX;
            }
          } else {
            // Tile Ahead check
            const nextTileCol = dir === 'RIGHT' ? Math.floor(newX + 0.5) : dir === 'LEFT' ? Math.ceil(newX - 0.5) : Math.round(newX);
            const nextTileRow = dir === 'DOWN' ? Math.floor(newY + 0.5) : dir === 'UP' ? Math.ceil(newY - 0.5) : Math.round(newY);

            if (isWalkableTile(currentGrid, nextTileCol, nextTileRow)) {
              x = newX;
              y = newY;
            } else {
              // Hit wall: snap to tile center
              x = Math.round(x);
              y = Math.round(y);
            }
          }
        }

        // Mouth Animation
        if (mouthOpening) {
          mouthAngle += 0.04;
          if (mouthAngle >= 0.45) mouthOpening = false;
        } else {
          mouthAngle -= 0.04;
          if (mouthAngle <= 0.05) mouthOpening = true;
        }

        const updatedPacman: PacmanState = { x, y, dir, nextDir, mouthAngle, mouthOpening, lives };
        pacmanRef.current = updatedPacman;
        setPacman(updatedPacman);

        // 2. CHECK PACMAN PELLET EATING
        const pRow = Math.round(y);
        const pCol = Math.round(x);

        if (pRow >= 0 && pRow < MAP_ROWS && pCol >= 0 && pCol < MAP_COLS) {
          const tile = currentGrid[pRow][pCol];

          if (tile === 2) {
            // Small dot
            const newG = currentGrid.map(r => [...r]);
            newG[pRow][pCol] = 0;
            gridRef.current = newG;
            setGrid(newG);
            setScore(s => s + 10);
            soundEngine.playWaka();
          } else if (tile === 3) {
            // Power pellet
            const newG = currentGrid.map(r => [...r]);
            newG[pRow][pCol] = 0;
            gridRef.current = newG;
            setGrid(newG);
            setScore(s => s + 50);
            addFloatingScore('+50', pCol, pRow, '#3b82f6');
            triggerFrightenedMode();
          }
        }

        // 3. UPDATE GHOSTS MOVEMENT & AI
        const prevGhosts = ghostsRef.current;
        const updatedGhosts = prevGhosts.map(ghost => {
          let { x: gx, y: gy, dir: gDir, state, inHouse, speed: gSpeed } = ghost;
          const currentBlinky = prevGhosts.find(g => g.id === 'blinky') || ghost;

          if (inHouse) {
            gy -= 0.03;
            if (gy <= 11) {
              gy = 11;
              inHouse = false;
              gDir = 'LEFT';
            }
            return { ...ghost, x: gx, y: gy, dir: gDir, inHouse };
          }

          const target = getGhostTargetTile(
            ghost.id,
            state,
            { x: updatedPacman.x, y: updatedPacman.y },
            updatedPacman.dir,
            { x: currentBlinky.x, y: currentBlinky.y }
          );

          if (state === 'eaten') {
            const dx = 13.5 - gx;
            const dy = 11 - gy;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.3) {
              gx = 13.5;
              gy = 11;
              state = globalModeRef.current;
            } else {
              gx += (dx / dist) * 0.15;
              gy += (dy / dist) * 0.15;
            }
            return { ...ghost, x: gx, y: gy, state };
          }

          const moveSpeed = state === 'frightened' ? gSpeed * 0.5 : gSpeed;
          const inTileCenterX = Math.abs(gx - Math.round(gx)) < 0.1;
          const inTileCenterY = Math.abs(gy - Math.round(gy)) < 0.1;

          if (inTileCenterX && inTileCenterY) {
            const currentCol = Math.round(gx);
            const currentRow = Math.round(gy);

            const possibleDirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
            let bestDir: Direction = gDir;
            let minDist = Infinity;

            for (const d of possibleDirs) {
              if (d === OPPOSITE_DIR[gDir]) continue;

              const gOffset = DIR_OFFSETS[d];
              const nextCol = currentCol + gOffset.x;
              const nextRow = currentRow + gOffset.y;

              if (isWalkableTile(currentGrid, nextCol, nextRow, false)) {
                const dist = Math.hypot(nextCol - target.x, nextRow - target.y);
                if (dist < minDist) {
                  minDist = dist;
                  bestDir = d;
                }
              }
            }

            // Fallback: If no open forward/side path found, allow reversing direction to prevent wall deadlocks
            if (bestDir === gDir) {
              const currentOffset = DIR_OFFSETS[gDir];
              if (!isWalkableTile(currentGrid, currentCol + currentOffset.x, currentRow + currentOffset.y, false)) {
                bestDir = OPPOSITE_DIR[gDir];
              }
            }

            gDir = bestDir;
          }

          const gOffset = DIR_OFFSETS[gDir];
          let nextX = gx + gOffset.x * moveSpeed;
          let nextY = gy + gOffset.y * moveSpeed;

          if (Math.round(nextY) === 14) {
            if (nextX < 0) nextX = MAP_COLS - 1;
            if (nextX >= MAP_COLS) nextX = 0;
          }

          return { ...ghost, x: nextX, y: nextY, dir: gDir, state, inHouse };
        });

        ghostsRef.current = updatedGhosts;
        setGhosts(updatedGhosts);

        // 4. PACMAN & GHOST COLLISION DETECTION
        updatedGhosts.forEach(ghost => {
          const dist = Math.hypot(updatedPacman.x - ghost.x, updatedPacman.y - ghost.y);
          if (dist < 0.75) {
            if (ghost.state === 'frightened') {
              soundEngine.playEatGhost();
              const points = ghostMultiplierRef.current;
              setScore(s => s + points);
              addFloatingScore(`+${points}`, ghost.x, ghost.y, '#00ffff');
              ghostMultiplierRef.current *= 2;

              const frightenedEatenGhosts = ghostsRef.current.map(g =>
                g.id === ghost.id ? { ...g, state: 'eaten' as const } : g
              );
              ghostsRef.current = frightenedEatenGhosts;
              setGhosts(frightenedEatenGhosts);
            } else if (ghost.state !== 'eaten') {
              soundEngine.playDeath();
              createParticles(updatedPacman.x, updatedPacman.y, '#FFFF00', 25);
              gameModeRef.current = 'DYING';
              setGameMode('DYING');

              setTimeout(() => {
                const nextLives = updatedPacman.lives - 1;
                if (nextLives <= 0) {
                  gameModeRef.current = 'GAMEOVER';
                  setGameMode('GAMEOVER');
                } else {
                  const resetPacman = { ...INITIAL_PACMAN, lives: nextLives };
                  const resetGhosts = INITIAL_GHOSTS.map(g => ({ ...g }));

                  pacmanRef.current = resetPacman;
                  ghostsRef.current = resetGhosts;
                  gameModeRef.current = 'PLAYING';

                  setPacman(resetPacman);
                  setGhosts(resetGhosts);
                  setGameMode('PLAYING');
                }
              }, 1200);
            }
          }
        });

        // 5. CHECK LEVEL VICTORY
        const pelletsLeft = countRemainingPellets(currentGrid);
        if (pelletsLeft === 0) {
          gameModeRef.current = 'VICTORY';
          setGameMode('VICTORY');
          setTimeout(() => {
            setLevel(lvl => lvl + 1);
            const nextGrid = INITIAL_MAZE_GRID.map(row => [...row]);
            const resetPacman = { ...INITIAL_PACMAN, lives: pacmanRef.current.lives };
            const resetGhosts = INITIAL_GHOSTS.map(g => ({ ...g }));

            gridRef.current = nextGrid;
            pacmanRef.current = resetPacman;
            ghostsRef.current = resetGhosts;
            gameModeRef.current = 'PLAYING';

            setGrid(nextGrid);
            setPacman(resetPacman);
            setGhosts(resetGhosts);
            setGameMode('PLAYING');
          }, 2000);
        }

        // 6. UPDATE PARTICLES
        setParticles(prev =>
          prev
            .map(p => ({
              ...p,
              x: p.x + p.vx * 0.1,
              y: p.y + p.vy * 0.1,
              life: p.life + 1,
            }))
            .filter(p => p.life < p.maxLife)
        );
      }

      // ALWAYS SCHEDULE NEXT FRAME - CONTINUOUS UNINTERRUPTED LOOP
      animFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [triggerFrightenedMode]);

  return {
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
  };
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE';

export interface Position {
  x: number;
  y: number;
}

export type GhostType = 'blinky' | 'pinky' | 'inky' | 'clyde';

export type GhostState = 'chase' | 'scatter' | 'frightened' | 'eaten';

export interface Ghost {
  id: GhostType;
  name: string;
  color: string;
  frightenedColor: string;
  x: number;
  y: number;
  dir: Direction;
  targetX: number;
  targetY: number;
  state: GhostState;
  homeX: number;
  homeY: number;
  speed: number;
  inHouse: boolean;
}

export interface PacmanState {
  x: number;
  y: number;
  dir: Direction;
  nextDir: Direction;
  mouthAngle: number;
  mouthOpening: boolean;
  lives: number;
}

export interface TilePosition {
  row: number;
  col: number;
}

export type GameMode = 'START' | 'PLAYING' | 'PAUSED' | 'DYING' | 'GAMEOVER' | 'VICTORY';

export interface FloatingScore {
  id: string;
  text: string;
  x: number;
  y: number;
  alpha: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

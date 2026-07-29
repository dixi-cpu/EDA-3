import type { Direction, Position, GhostType, GhostState } from '../types/game';

// Grid size: 28 columns x 31 rows (Standard Arcade Pacman proportion)
export const MAP_COLS = 28;
export const MAP_ROWS = 31;
export const TILE_SIZE = 18; // Default pixel rendering tile size

/**
 * 0 = Empty path
 * 1 = Wall
 * 2 = Dot (Small Pellet)
 * 3 = Power Pellet
 * 4 = Ghost Gate / Door
 * 5 = Ghost House Interior
 * 6 = Fruit Spawn Tile
 */
export const INITIAL_MAZE_GRID: number[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,3,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,3,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,2,1,1,1,1,1,0,1,1,0,1,1,1,1,1,2,1,1,1,1,1,1],
  [0,0,0,0,0,1,2,1,1,1,1,1,0,1,1,0,1,1,1,1,1,2,1,0,0,0,0,0],
  [0,0,0,0,0,1,2,1,1,0,0,0,0,0,0,0,0,0,0,1,1,2,1,0,0,0,0,0],
  [0,0,0,0,0,1,2,1,1,0,1,1,1,4,4,1,1,1,0,1,1,2,1,0,0,0,0,0],
  [1,1,1,1,1,1,2,1,1,0,1,5,5,5,5,5,5,1,0,1,1,2,1,1,1,1,1,1],
  [0,0,0,0,0,0,2,0,0,0,1,5,5,5,5,5,5,1,0,0,0,2,0,0,0,0,0,0],
  [1,1,1,1,1,1,2,1,1,0,1,5,5,5,5,5,5,1,0,1,1,2,1,1,1,1,1,1],
  [0,0,0,0,0,1,2,1,1,0,1,1,1,1,1,1,1,1,0,1,1,2,1,0,0,0,0,0],
  [0,0,0,0,0,1,2,1,1,0,0,0,0,6,0,0,0,0,0,1,1,2,1,0,0,0,0,0],
  [0,0,0,0,0,1,2,1,1,0,1,1,1,1,1,1,1,1,0,1,1,2,1,0,0,0,0,0],
  [1,1,1,1,1,1,2,1,1,0,1,1,1,1,1,1,1,1,0,1,1,2,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
  [1,3,2,2,1,1,2,2,2,2,2,2,2,0,0,2,2,2,2,2,2,2,1,1,2,2,3,1],
  [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
  [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
  [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

export const DIR_OFFSETS: Record<Direction, Position> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
  NONE: { x: 0, y: 0 },
};

export const OPPOSITE_DIR: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
  NONE: 'NONE',
};

// Check if a tile coordinate is walkable for Pacman
export function isWalkableTile(grid: number[][], col: number, row: number, allowGate: boolean = false): boolean {
  // Wrap around tunnel check
  if (row === 14 && (col < 0 || col >= MAP_COLS)) return true;
  if (row < 0 || row >= MAP_ROWS || col < 0 || col >= MAP_COLS) return false;
  
  const tile = grid[row][col];
  if (tile === 1) return false; // Wall
  if (tile === 4 && !allowGate) return false; // Ghost House Gate
  return true;
}

// Count total dots and power pellets in grid
export function countRemainingPellets(grid: number[][]): number {
  let count = 0;
  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      if (grid[r][c] === 2 || grid[r][c] === 3) {
        count++;
      }
    }
  }
  return count;
}

// Calculate target tile for ghost AI
export function getGhostTargetTile(
  ghostType: GhostType,
  ghostState: GhostState,
  pacmanPos: Position,
  pacmanDir: Direction,
  blinkyPos: Position
): Position {
  if (ghostState === 'scatter') {
    switch (ghostType) {
      case 'blinky': return { x: MAP_COLS - 2, y: 0 };
      case 'pinky': return { x: 2, y: 0 };
      case 'inky': return { x: MAP_COLS - 1, y: MAP_ROWS - 1 };
      case 'clyde': return { x: 0, y: MAP_ROWS - 1 };
    }
  }

  if (ghostState === 'eaten') {
    return { x: 13, y: 14 }; // Return to ghost house center
  }

  if (ghostState === 'frightened') {
    // Random target
    return {
      x: Math.floor(Math.random() * MAP_COLS),
      y: Math.floor(Math.random() * MAP_ROWS),
    };
  }

  // Chase Mode Target Logic
  switch (ghostType) {
    case 'blinky':
      // Direct chase Pacman position
      return { x: Math.floor(pacmanPos.x), y: Math.floor(pacmanPos.y) };

    case 'pinky': {
      // 4 tiles ahead of Pacman
      const offset = DIR_OFFSETS[pacmanDir] || { x: 0, y: 0 };
      return {
        x: Math.floor(pacmanPos.x + offset.x * 4),
        y: Math.floor(pacmanPos.y + offset.y * 4),
      };
    }

    case 'inky': {
      // Vector calculation using Pacman + Blinky positions
      const offset = DIR_OFFSETS[pacmanDir] || { x: 0, y: 0 };
      const intermediateX = pacmanPos.x + offset.x * 2;
      const intermediateY = pacmanPos.y + offset.y * 2;
      const vecX = intermediateX - blinkyPos.x;
      const vecY = intermediateY - blinkyPos.y;
      return {
        x: Math.floor(blinkyPos.x + vecX * 2),
        y: Math.floor(blinkyPos.y + vecY * 2),
      };
    }

    case 'clyde': {
      // Direct chase if distance > 8 tiles, otherwise scatter corner
      const dx = pacmanPos.x - blinkyPos.x;
      const dy = pacmanPos.y - blinkyPos.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 64) {
        return { x: Math.floor(pacmanPos.x), y: Math.floor(pacmanPos.y) };
      } else {
        return { x: 0, y: MAP_ROWS - 1 };
      }
    }
  }
}

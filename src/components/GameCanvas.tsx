import React, { useRef, useEffect } from 'react';
import type {
  PacmanState,
  Ghost,
  FloatingScore,
  Particle,
  Direction,
} from '../types/game';
import { MAP_COLS, MAP_ROWS, TILE_SIZE } from '../utils/maze';

interface GameCanvasProps {
  grid: number[][];
  pacman: PacmanState;
  ghosts: Ghost[];
  floatingScores: FloatingScore[];
  particles: Particle[];
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  grid,
  pacman,
  ghosts,
  floatingScores,
  particles,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High DPI Canvas Scaling
    const width = MAP_COLS * TILE_SIZE;
    const height = MAP_ROWS * TILE_SIZE;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear screen
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // 1. DRAW MAZE WALLS & PELLETS
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tile = grid[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (tile === 1) {
          // Wall - Neon Blue Glow
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 6;
          ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.shadowBlur = 0; // reset shadow
        } else if (tile === 4) {
          // Ghost Gate / Barrier
          ctx.fillStyle = '#f472b6';
          ctx.fillRect(x, y + TILE_SIZE / 2 - 2, TILE_SIZE, 4);
        } else if (tile === 2) {
          // Small Dot / Pellet
          ctx.fillStyle = '#fef08a';
          ctx.shadowColor = '#fef08a';
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (tile === 3) {
          // Power Pellet (Pulsing size)
          const pulse = Math.sin(Date.now() * 0.01) * 1.5 + 5.5;
          ctx.fillStyle = '#60a5fa';
          ctx.shadowColor = '#3b82f6';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }

    // 2. DRAW PACMAN
    const px = pacman.x * TILE_SIZE + TILE_SIZE / 2;
    const py = pacman.y * TILE_SIZE + TILE_SIZE / 2;
    const pRadius = TILE_SIZE * 0.7;

    // Determine mouth orientation rotation angle
    let rot = 0;
    if (pacman.dir === 'RIGHT') rot = 0;
    if (pacman.dir === 'DOWN') rot = Math.PI / 2;
    if (pacman.dir === 'LEFT') rot = Math.PI;
    if (pacman.dir === 'UP') rot = (Math.PI * 3) / 2;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);

    ctx.fillStyle = '#facc15';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.arc(
      0,
      0,
      pRadius,
      pacman.mouthAngle * Math.PI,
      (2 - pacman.mouthAngle) * Math.PI
    );
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. DRAW GHOSTS
    ghosts.forEach(ghost => {
      const gx = ghost.x * TILE_SIZE + TILE_SIZE / 2;
      const gy = ghost.y * TILE_SIZE + TILE_SIZE / 2;
      const gRadius = TILE_SIZE * 0.7;

      ctx.save();
      ctx.translate(gx, gy);

      if (ghost.state === 'eaten') {
        // Render Floating Eyes Only
        drawGhostEyes(ctx, ghost.dir);
      } else {
        // Render Full Ghost Body
        let fillColor = ghost.color;
        if (ghost.state === 'frightened') {
          // Flash white near end of frightened state
          fillColor = ghost.frightenedColor;
        }

        ctx.fillStyle = fillColor;
        ctx.shadowColor = fillColor;
        ctx.shadowBlur = 8;

        // Dome Head & Wavy Skirt
        ctx.beginPath();
        ctx.arc(0, -gRadius * 0.2, gRadius, Math.PI, 0, false);
        ctx.lineTo(gRadius, gRadius);

        // Skirt waves
        const waveCount = 3;
        const step = (gRadius * 2) / waveCount;
        for (let i = 0; i < waveCount; i++) {
          const waveX = gRadius - (i + 0.5) * step;
          const waveY = gRadius + (i % 2 === 0 ? -3 : 2);
          ctx.quadraticCurveTo(waveX, waveY, gRadius - (i + 1) * step, gRadius);
        }
        ctx.lineTo(-gRadius, -gRadius * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Eyes
        drawGhostEyes(ctx, ghost.dir, ghost.state === 'frightened');
      }

      ctx.restore();
    });

    // Helper: Draw eyes and directional pupils
    function drawGhostEyes(cCtx: CanvasRenderingContext2D, dir: Direction, frightened: boolean = false) {
      if (frightened) {
        // Frightened eyes (Simple blue expression)
        cCtx.fillStyle = '#ffffff';
        cCtx.beginPath();
        cCtx.arc(-4, -2, 2.5, 0, Math.PI * 2);
        cCtx.arc(4, -2, 2.5, 0, Math.PI * 2);
        cCtx.fill();
        return;
      }

      let eyeOffsetX = 0;
      let eyeOffsetY = 0;
      if (dir === 'LEFT') eyeOffsetX = -2;
      if (dir === 'RIGHT') eyeOffsetX = 2;
      if (dir === 'UP') eyeOffsetY = -2;
      if (dir === 'DOWN') eyeOffsetY = 2;

      // Eye Whites
      cCtx.fillStyle = '#ffffff';
      cCtx.beginPath();
      cCtx.ellipse(-4, -3, 3.5, 4.5, 0, 0, Math.PI * 2);
      cCtx.ellipse(4, -3, 3.5, 4.5, 0, 0, Math.PI * 2);
      cCtx.fill();

      // Eye Pupils (Blue)
      cCtx.fillStyle = '#1e40af';
      cCtx.beginPath();
      cCtx.arc(-4 + eyeOffsetX, -3 + eyeOffsetY, 2, 0, Math.PI * 2);
      cCtx.arc(4 + eyeOffsetX, -3 + eyeOffsetY, 2, 0, Math.PI * 2);
      cCtx.fill();
    }

    // 4. DRAW PARTICLES
    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.globalAlpha = 1 - p.life / p.maxLife;
      ctx.beginPath();
      ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // 5. DRAW FLOATING SCORES
    floatingScores.forEach(fs => {
      ctx.fillStyle = fs.color;
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.shadowColor = fs.color;
      ctx.shadowBlur = 6;
      ctx.fillText(fs.text, fs.x * TILE_SIZE - 10, fs.y * TILE_SIZE);
    });
    ctx.shadowBlur = 0;
  }, [grid, pacman, ghosts, floatingScores, particles]);

  return (
    <div className="relative flex justify-center items-center">
      <canvas
        ref={canvasRef}
        className="rounded-lg shadow-[0_0_30px_rgba(6,182,212,0.3)] border-2 border-cyan-500/60 max-w-full h-auto"
        style={{
          width: MAP_COLS * TILE_SIZE,
          height: MAP_ROWS * TILE_SIZE,
        }}
      />
    </div>
  );
};

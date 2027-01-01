import type { Difficulty } from './balance';
import type { AppleType, DroneId, Point } from './types';
import { peachFlowX } from './river';

const radiusByMode: Record<Difficulty, number> = { easy: 180, normal: 150, hard: 120 };

export function magnetRange(item: boolean, drone: DroneId, difficulty: Difficulty) {
  return item || drone === 'MAGNET' ? radiusByMode[difficulty] : 0;
}

// One fixed 60 Hz step. A fruit keeps falling at full speed, so a near miss
// stays a near miss unless the pilot moves to intercept it.
export function moveFruit(fruit: Point & { type?: AppleType }, player: Point, radius: number) {
  fruit.y += 3;
  if (radius && fruit.y <= player.y) {
    const dx = player.x - fruit.x;
    const dy = player.y - fruit.y;
    if (dx * dx + dy * dy <= radius * radius) {
      fruit.x += Math.max(-3, Math.min(3, dx));
    }
  }
  if (fruit.type === 'PEACH') fruit.x = peachFlowX(fruit.x, fruit.y);
}

// Draw underneath the warnings, fruit and shots. The arc always matches the
// physical field; only the small inward arrows move.
export function drawMagnet(
  ctx: CanvasRenderingContext2D,
  player: Point,
  radius: number,
  now: number,
  reducedMotion: boolean,
) {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI, Math.PI * 2);
  ctx.fillStyle = 'rgba(72, 246, 155, 0.09)';
  ctx.fill();
  ctx.setLineDash([9, 7]);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(6, 68, 47, 0.7)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = '#97ffc5';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);
  const offset = reducedMotion ? 0 : 5 * Math.cos(now / 190);
  for (const side of [-1, 1]) {
    const x = side * (radius * 0.73 + offset);
    const y = -radius * 0.32;
    ctx.beginPath();
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x - side * 7, y);
    ctx.lineTo(x, y + 7);
    ctx.strokeStyle = '#075940';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#97ffc5';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

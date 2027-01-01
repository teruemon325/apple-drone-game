import { drawBoss } from './bossArt';
import { FIELD_HEIGHT, FIELD_WIDTH } from './renderScale';
import type { GameStage } from './types';
export const BOSS_INTRO_MS = 2400;

export function drawBossIntro(
  c: CanvasRenderingContext2D,
  remaining: number,
  name: string,
  stage: GameStage,
  color: string,
  reduced: boolean,
  line: string,
) {
  const t = 1 - remaining / BOSS_INTRO_MS;
  const fade = Math.min(1, t * 7, (1 - t) * 7);
  const motion = reduced ? 0 : 1;
  const w = FIELD_WIDTH,
    h = FIELD_HEIGHT;
  c.save();
  c.globalAlpha = fade;
  c.fillStyle = '#07091f8c';
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h * 0.43);
  // Spotlight and speed lines fan out from behind the incoming boss.
  const glow = c.createRadialGradient(0, 0, 20, 0, 0, 315);
  glow.addColorStop(0, color + 'b0');
  glow.addColorStop(1, color + '00');
  c.fillStyle = glow;
  c.fillRect(-320, -320, 640, 640);
  c.save();
  c.rotate(t * 0.19 * motion);
  for (let i = 0; i < 44; i++) {
    c.rotate(Math.PI / 22);
    const start = 125 + ((i * 31 + t * motion * 140) % 100);
    c.fillStyle = i % 2 ? color + '55' : '#ffffff30';
    c.beginPath();
    c.moveTo(start, 0);
    c.lineTo(600, -10);
    c.lineTo(600, 14);
    c.fill();
  }
  c.restore();
  c.translate((t < 0.5 ? -1 : 1) * (1 - fade) ** 2 * w * motion, 0);
  c.rotate(-0.055);
  c.fillStyle = '#0e132c';
  c.fillRect(-335, -68, 670, 136);
  for (const side of [-1, 1]) {
    c.fillStyle = color;
    c.fillRect(-335, side * 69 - 3, 670, 6);
    c.save();
    c.translate(0, side * 85);
    c.transform(1, 0, -0.55, 1, 0, 0);
    for (let i = -12; i <= 12; i++) c.fillRect(i * 32 + side * ((t * 96) % 32) * motion, -7, 17, 14);
    c.restore();
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  drawBoss(c, stage, -199, 0, 123);
  c.font = '900 26px sans-serif';
  c.fillStyle = color;
  c.fillText('⚠  ボス出現！', 58, -26);
  c.font = '900 44px sans-serif';
  c.fillStyle = '#fff';
  c.fillText(name, 58, 22, 382);
  c.rotate(0.055);
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(-270, 132, 540, 68, 24);
  c.moveTo(-170, 134);
  c.lineTo(-190, 108);
  c.lineTo(-130, 134);
  c.fill();
  c.font = '900 28px "M PLUS Rounded 1c", sans-serif';
  c.fillStyle = '#1e1b4b';
  c.fillText(line, 0, 167, 500);
  c.restore();
}

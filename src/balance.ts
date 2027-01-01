export const modes = {
  easy: {
    name: 'かんたん',
    damage: 0.65,
    hp: 0.78,
    pace: 0.85,
    rate: 1.18,
    grace: 1200,
    warning: 1500,
    pressure: 9,
  },
  normal: { name: 'ふつう', damage: 1, hp: 1, pace: 1, rate: 1, grace: 950, warning: 1150, pressure: 15 },
  hard: {
    name: 'むずかしい',
    damage: 1.22,
    hp: 1.18,
    pace: 1.12,
    rate: 0.85,
    grace: 850,
    warning: 900,
    pressure: 20,
  },
};
export type Difficulty = keyof typeof modes;

export const bombDamage = (maxHealth: number, difficulty: Difficulty = 'normal') =>
  Math.min(180, Math.floor(maxHealth / (difficulty === 'hard' ? 25 : 10)));
export const initialContinues = (difficulty: Difficulty) => (difficulty === 'hard' ? 1 : 2);
export const recovery = (hp: number, difficulty: Difficulty) => (difficulty === 'hard' ? hp / 2 : hp);
export const shotInterval = (base: number, difficulty: Difficulty, fraction: number) =>
  base * modes[difficulty].rate * (fraction < 0.45 ? 0.85 : 1);

export function hitDamage(base: number, difficulty: Difficulty, shielded: boolean, lane: boolean) {
  const damage = Math.round(base * modes[difficulty].damage);
  if (!shielded) return damage;
  return lane && difficulty === 'hard' ? Math.ceil(damage / 2) : 0;
}
export const boostPower = (level: number) => 1 + Math.min(6, level) * 0.03;

// A rolling allowance absorbs burst damage. Normal hits below it retain full
// value, including after a dodge. Excess shots always do some damage.
export function bossHit(raw: number, allowance: number) {
  const full = Math.min(raw, Math.max(0, allowance));
  return { damage: full + (raw - full) * 0.18, remaining: Math.max(0, allowance - full) };
}
export function starsFor(hits: number, revived: boolean) {
  return revived ? 1 : hits === 0 ? 3 : hits <= 3 ? 2 : 1;
}

export type Hazard = {
  axis: 'x' | 'y';
  centers: number[];
  halfWidth: number;
  fireAt: number;
  end: number;
  fired: boolean;
};
export function prepareHazard(
  now: number,
  x: number,
  level: number,
  mode: Difficulty,
  round: number,
): Hazard {
  const halfWidth = mode === 'easy' ? 44 : mode === 'hard' ? 64 : 54;
  const clamp = (n: number) => Math.max(halfWidth, Math.min(600 - halfWidth, n));
  const centers = [clamp(x)];
  if (mode === 'hard' || (level >= 5 && mode === 'normal')) {
    centers.push(clamp(centers[0] + (x < 300 ? 225 : -225)));
  }
  if (mode === 'hard' && level >= 5 && round % 2 === 1) {
    const extra = [72, 300, 528].find((c) => centers.every((v) => Math.abs(c - v) > 160));
    if (extra !== undefined) centers.push(extra);
  }
  const fireAt = now + modes[mode].warning;
  return { axis: 'x', centers, halfWidth, fireAt, end: fireAt + 260, fired: false };
}
// Lock onto the new altitude only once the previous beam has faded.
export function crossStrike(now: number, y: number): Hazard {
  const fireAt = now + modes.hard.warning;
  return {
    axis: 'y',
    centers: [Math.min(736, Math.max(64, y))],
    halfWidth: 64,
    fireAt,
    end: fireAt + 260,
    fired: false,
  };
}

export function inHazard(zone: Hazard, position: { x: number; y: number }) {
  return zone.centers.some((center) => Math.abs(position[zone.axis] - center) <= zone.halfWidth);
}

export function drawHazard(c: CanvasRenderingContext2D, zone: Hazard, now: number) {
  c.save();
  const active = now >= zone.fireAt;
  const horizontal = zone.axis === 'y';
  const length = horizontal ? 600 : 800;
  for (const x of zone.centers) {
    c.save();
    if (horizontal) c.transform(0, 1, 1, 0, 0, 0);
    const left = x - zone.halfWidth,
      w = 2 * zone.halfWidth;
    c.fillStyle = active ? '#ff3a1ceb' : 'rgba(237,24,59,.33)';
    c.fillRect(left, 0, w, length);
    c.save();
    c.beginPath();
    c.rect(left, 0, w, length);
    c.clip();
    c.lineWidth = 16;
    c.strokeStyle = active ? '#ffd756' : '#fc11163d';
    c.beginPath();
    for (let y = -180; y < length + 40; y += 60) {
      c.moveTo(left, y);
      c.lineTo(left + w, y + w);
    }
    c.stroke();
    c.restore();
    c.lineWidth = 4;
    c.strokeStyle = active ? '#fff4af' : '#ff4355';
    c.strokeRect(left, -5, w, length + 15);
    if (active) {
      c.fillStyle = '#fff5bc';
      c.fillRect(x - 7, 0, 14, length);
    }
    c.restore();
    if (!active) {
      // Duplicate the altitude countdown near the edges so the drone and
      // player's finger cannot cover the only warning.
      const labels = horizontal ? [76, 524] : [x];
      for (const label of labels) {
        c.save();
        c.translate(label, horizontal ? x : 382);
        c.fillStyle = '#b41427';
        c.beginPath();
        c.roundRect(-39, -32, 78, 64, 14);
        c.fill();
        c.fillStyle = 'white';
        c.textAlign = 'center';
        c.font = 'bold 20px sans-serif';
        c.fillText(horizontal ? '上下へ' : 'よけて', 0, -7);
        c.font = 'bold 22px sans-serif';
        c.fillText(((zone.fireAt - now) / 1000).toFixed(1), 0, 19);
        c.restore();
      }
    }
  }
  c.restore();
}

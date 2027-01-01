// Canvas coordinates shared by the scenery and the floating peaches.
export const RIVER_WIDTH = 80;
export const OPEN_WATER = RIVER_WIDTH - 13; // Leave room for the stones along the right bank.
const margin = 28; // Even the widest ripple (25.6px plus stroke) stays in the water.

export function peachSpawnX(random: number) {
  return OPEN_WATER / 2 + (random - 0.5) * 5;
}

export function peachFlowX(x: number, y: number) {
  // A gentle current at the fixed 60 Hz step. Limit the actual position after
  // magnetic pull so the sprite, ripples and pickup all follow the same path.
  const drift = 0.14 * Math.cos(y / 56);
  return Math.max(margin, Math.min(OPEN_WATER - margin, x + drift));
}

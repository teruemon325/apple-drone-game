import { renderScale } from './renderScale';
import type { DroneId } from './types';

type Brush = CanvasRenderingContext2D;
type Point = [number, number];
const TAU = Math.PI * 2;
const models: Record<
  DroneId,
  {
    rotors: Point[];
    paint: string;
    shade: string;
    trim: string;
    glass: string;
  }
> = {
  AURORA: {
    rotors: [
      [-24, -18],
      [24, -18],
      [-28, 5],
      [28, 5],
      [-16, 24],
      [16, 24],
    ],
    paint: '#47fff6',
    shade: '#2a2190',
    trim: '#ffe357',
    glass: '#ce8bff',
  },
  BLAZE: {
    rotors: [
      [-25, -7],
      [25, -7],
      [-27, 19],
      [27, 19],
    ],
    paint: '#ff720c',
    shade: '#a41912',
    trim: '#fff158',
    glass: '#50faff',
  },
  BLOOM: {
    rotors: [
      [-25, -18],
      [25, -18],
      [-24, 18],
      [24, 18],
    ],
    paint: '#ff62ad',
    shade: '#96156a',
    trim: '#ffeafc',
    glass: '#62ffe4',
  },
  STANDARD: {
    rotors: [
      [-24, -17],
      [24, -17],
      [-26, 16],
      [26, 16],
    ],
    paint: '#ff3b32',
    shade: '#941830',
    trim: '#f9fbff',
    glass: '#44efff',
  },
  SPEEDSTER: {
    rotors: [
      [-20, -10],
      [20, -10],
      [-29, 17],
      [29, 17],
    ],
    paint: '#238aff',
    shade: '#1e3490',
    trim: '#ffda4f',
    glass: '#fff573',
  },
  MAGNET: {
    rotors: [
      [-26, -18],
      [26, -18],
      [-22, 17],
      [22, 17],
    ],
    paint: '#18c997',
    shade: '#04634f',
    trim: '#cbff51',
    glass: '#eaff74',
  },
  GUARD: {
    rotors: [
      [-27, -16],
      [27, -16],
      [-27, 16],
      [27, 16],
    ],
    paint: '#9757fe',
    shade: '#391b83',
    trim: '#ffd662',
    glass: '#56f5ff',
  },
};

// Render the paint, canopy and rotor guards once. Both the shop and flight
// view use the same silhouettes, even on displays with high pixel density.
function buildHull(id: DroneId) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 252;
  const c = canvas.getContext('2d')!;
  c.scale(3, 3);
  c.translate(42, 42);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const { rotors, paint, shade, trim, glass } = models[id];
  const ink = '#101c38';
  const enamel = c.createLinearGradient(-12, -18, 10, 20);
  enamel.addColorStop(0, '#fff8ef');
  enamel.addColorStop(0.25, paint);
  enamel.addColorStop(0.63, paint);
  enamel.addColorStop(1, shade);
  const visor = c.createLinearGradient(0, -15, 4, 7);
  visor.addColorStop(0, '#ffffff');
  visor.addColorStop(0.4, glass);
  visor.addColorStop(1, ink);
  function shape(path: string, fill: string | CanvasGradient, line = ink, width = 2) {
    const p = new Path2D(path);
    if (width) {
      c.strokeStyle = line;
      c.lineWidth = width;
      c.stroke(p);
    }
    c.fillStyle = fill;
    c.fill(p);
  }
  for (const [x, y] of rotors) {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(x, y);
    for (const [width, color] of [
      [9, ink],
      [6, trim],
      [3, shade],
    ] as const) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  for (const [x, y] of rotors) {
    c.fillStyle = '#08122e';
    c.beginPath();
    c.ellipse(x, y + 3, 11.4, 11, 0, 0, TAU);
    c.fill();
    const rim = c.createLinearGradient(x - 6, y - 10, x + 5, y + 11);
    for (const [t, color] of [
      [0, '#ffffff'],
      [0.26, trim],
      [0.52, '#9aa8c4'],
      [0.7, shade],
      [1, '#effcff'],
    ] as const)
      rim.addColorStop(t, color);
    for (const [r, color] of [
      [11.7, '#fffef5'],
      [10.5, ink],
      [9.6, rim],
      [7.4, '#142641'],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
  }
  const body = {
    AURORA: 'M0 -31 L11 -8 L27 -17 L19 8 L23 19 L7 14 L0 28 L-7 14 L-23 19 L-19 8 L-27 -17 L-11 -8Z',
    BLAZE: 'M0 -28 L10 -10 L20 -23 L18 -2 L25 14 L10 9 L0 23 L-10 9 L-25 14 L-18 -2 L-20 -23 L-10 -10Z',
    BLOOM: 'M0 -17 C19 -36 26 -8 16 0 C35 17 9 24 0 13 C-9 24 -35 17 -16 0 C-26 -8 -19 -36 0 -17Z',
    STANDARD: 'M0 -23 L15 -13 L18 4 L12 17 L0 22 L-12 17 L-18 4 L-15 -13Z',
    SPEEDSTER: 'M0 -28 L12 -6 L28 12 L25 18 L9 13 L0 23 L-9 13 L-25 18 L-28 12 L-12 -6Z',
    MAGNET: 'M-20 -22 H-10 V-5 Q0 2 10 -5 V-22 H20 V5 Q20 17 0 22 Q-20 17 -20 5Z',
    GUARD: 'M-22 -11 L0 -21 L22 -11 L20 8 L10 19 L0 24 L-10 19 L-20 8Z',
  }[id];
  // Extruded fuselage with a beveled hull and reflected sky light.
  c.save();
  c.translate(0, 3.5);
  shape(body, shade, ink, 3.5);
  c.restore();
  shape(body, shade, '#fff', 5);
  shape(body, enamel, ink, 2.8);
  c.save();
  c.clip(new Path2D(body));
  shape('M-32 -32 H32 V-26 L-24 16Z', '#ffffff63', ink, 0);
  shape('M0 -32 L32 -20 V32 H0Z', '#10143438', ink, 0);
  c.scale(0.87, 0.88);
  c.lineWidth = 1.3;
  c.strokeStyle = '#ffffffb0';
  c.stroke(new Path2D(body));
  c.restore();
  for (const side of [1, -1]) {
    c.save();
    c.scale(side, 1);
    if (id === 'AURORA') {
      shape('M10 1 L26 -16 18 5 21 16 9 10 0 25 0 14Z', trim, ink, 1.6);
      shape('M10 2 L21 -8 15 6 18 11 8 8Z', shade, ink, 1);
    } else if (id === 'BLAZE') {
      shape('M3 9 L16 -10 L13 3 L19 8 L8 9 L0 20Z', trim, ink, 1);
    } else if (id === 'BLOOM') {
      shape('M0 12 Q17 5 13 17 Q5 26 0 20Z', '#43d89c', ink, 1.4);
      shape('M10 -10 Q16 -23 19 -14 Q18 -10 10 -10Z', trim, ink, 0);
    } else if (id === 'STANDARD') {
      shape('M4 16 L12 2 L13 -10 L17 4 L11 16Z', trim, ink, 1);
      shape('M0 20 L3 9 L0 7Z', shade, shade, 0);
    } else if (id === 'SPEEDSTER') {
      shape('M5 4 L24 13 L21 7 L9 -4Z', trim, ink, 1);
      shape('M0 -27 L4 -14 L0 -11Z', trim, ink, 0);
    } else if (id === 'MAGNET') {
      shape('M10 -23 H20 V-14 H10Z', side === 1 ? '#38bdf8' : '#ff3549', '#fff', 2.5);
      shape('M13 -11 H18 V5 L12 12 L9 9 L13 3Z', trim, ink, 1.2);
    } else {
      shape('M0 20 L17 6 L18 -6 L12 -2 L10 5 L0 13Z', trim, ink, 1.5);
      shape('M0 -23 L6 -16 L13 -20 L10 -9 H0Z', trim, ink, 1.6);
    }
    c.restore();
  }
  c.save();
  if (id === 'MAGNET') {
    c.translate(0, 7);
    c.scale(0.81, 0.81);
  }
  if (id === 'GUARD') c.translate(0, 3);
  if (id === 'SPEEDSTER') c.scale(0.75, 1.25);
  shape('M0 -15 Q13 -10 10 1 L6 8 H-6 L-10 1 Q-13 -10 0 -15Z', ink, trim, 2.5);
  shape('M0 -13 Q10 -9 8 -2 L0 4 L-8 -2 Q-10 -9 0 -13Z', visor, ink, 0);
  shape('M-7 -4 L-1 -11 L2 -10 L-5 -3Z', '#ffffffb8', ink, 0);
  c.restore();
  if (id === 'BLOOM') shape('M-6 9 H-2 V5 H2 V9 H6 V13 H2 V17 H-2 V13 H-6Z', '#fff', shade, 1);
  if (id === 'STANDARD' || id === 'SPEEDSTER') shape('M-6 11 L0 14 L6 11 L0 18Z', trim, ink, 1);
  return canvas;
}

const hulls = new Map<DroneId, HTMLCanvasElement>();
export function drawDrone(c: Brush, id: DroneId, time: number, level: number) {
  let hull = hulls.get(id);
  if (!hull) {
    hull = buildHull(id);
    hulls.set(id, hull);
  }
  c.save();
  c.imageSmoothingQuality = 'high';
  c.shadowColor = '#03091a99';
  c.shadowBlur = 3 * renderScale(c);
  c.shadowOffsetY = 3 * renderScale(c);
  c.drawImage(hull, -42, -42, 84, 84);
  c.restore();
  const spin = time * (0.018 + 0.0015 * level + (id === 'SPEEDSTER' ? 0.009 : 0));
  for (const [x, y] of models[id].rotors) {
    c.save();
    c.translate(x, y);
    c.rotate((x * y > 0 ? 1 : -1) * spin);
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.strokeStyle = level >= 6 ? '#ffd452' : '#e2f8ff';
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(0, 0, 5, (i * TAU) / 3, (i * TAU) / 3 + 1.04);
      c.stroke();
    }
    c.fillStyle = models[id].paint;
    c.beginPath();
    c.arc(0, 0, 2, 0, TAU);
    c.fill();
    c.restore();
  }
  if (level >= 7) {
    c.fillStyle = '#fff68d';
    for (const x of [-16, 16]) {
      c.beginPath();
      c.arc(x, 0, 3, 0, TAU);
      c.fill();
    }
  }
}

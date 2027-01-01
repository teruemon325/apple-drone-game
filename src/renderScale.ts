// The game always plays on a 600 x 800 field. Only the number of pixels used
// to draw it changes, so speed, aim and collisions are identical everywhere.
export const FIELD_WIDTH = 600;
export const FIELD_HEIGHT = 800;
const MAX_SCALE = 2;
// Slower than about 36 fps across this many frames: prefer smooth movement.
const SLOW_FRAME_MS = 28;
const SAMPLE_FRAMES = 90;

const scales = new WeakMap<object, number>();
let sharp = true;

export function scaleFor(cssWidth: number, pixelRatio: number) {
  const wanted = (cssWidth * pixelRatio) / FIELD_WIDTH;
  return Number.isFinite(wanted) ? Math.min(MAX_SCALE, Math.max(1, Math.ceil(wanted * 4) / 4)) : 1;
}

/** Canvas shadows ignore transforms, so their sizes need this factor too. */
export const renderScale = (c: { canvas: object }) => scales.get(c.canvas) ?? 1;

function resize(canvas: HTMLCanvasElement, scale: number) {
  const width = FIELD_WIDTH * scale;
  const height = FIELD_HEIGHT * scale;
  scales.set(canvas, scale);
  // Assigning a size clears the canvas, even when the value is unchanged.
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}

export function watchCanvasSize(canvas: HTMLCanvasElement) {
  const fit = () => resize(canvas, sharp ? scaleFor(canvas.clientWidth, window.devicePixelRatio) : 1);
  fit();
  const observer = new ResizeObserver(fit);
  observer.observe(canvas);
  return () => observer.disconnect();
}

export function fallBackToStandard(canvas: HTMLCanvasElement) {
  sharp = false;
  resize(canvas, 1);
}

/** Returns true once when a run of frames is too slow for the extra pixels. */
export function createPaceCheck() {
  let frames = 0;
  let total = 0;
  return (delta: number) => {
    if (!sharp || delta <= 0 || delta > 250) return false;
    frames++;
    total += delta;
    if (frames < SAMPLE_FRAMES) return false;
    const slow = total / frames > SLOW_FRAME_MS;
    frames = total = 0;
    return slow;
  };
}

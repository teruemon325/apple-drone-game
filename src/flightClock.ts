// Movement and volley tuning use the original 60 Hz frame as one simulation step.
// Keep fractional time between repaints. Discard long stalls rather than letting
// enemies race past the player after returning from another tab.
export const STEP_MS = 1000 / 60;

export function createFlightClock() {
  let remainder = 0;
  return (elapsed: number, step: (dt: number) => false | void) => {
    remainder += Math.max(0, Math.min(elapsed, 100));
    while (remainder + 1e-7 >= STEP_MS) {
      remainder -= STEP_MS;
      if (step(STEP_MS) === false) {
        remainder = 0;
        break;
      }
    }
  };
}

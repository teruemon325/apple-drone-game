// Drawing and input pieces shared by every orchard job.
import { useEffect, useRef, type FC, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { pests } from '../bossArt';
import type { BugBook, BugId } from '../bugBook';
import type { Bug } from '../school';
import { art } from '../seasonArt';
import type { AppleVariety } from '../types';
import { Backdrop, skyOf, type Season } from './schoolArt';

export type JobProps = {
  variety: AppleVariety;
  /** What the player has met in flight; known insects give a hint. */
  bugBook: BugBook;
  /** Famurobo-kun is pleased, unless it is only a friendly nudge. */
  say: (text: string, mood?: 'happy' | 'hint') => void;
  miss: (text: string) => void;
  done: (text: string) => void;
};
export const Tap: FC<{ label: string; onTap: () => void; children: ReactNode; disabled?: boolean }> = ({
  label, onTap, children, disabled = false,
}) => {
  return (
    <g
      role="button" tabIndex={disabled ? -1 : 0} aria-label={label} aria-disabled={disabled}
      className="school-tap"
      onClick={disabled ? undefined : onTap}
      onKeyDown={(e: KeyboardEvent) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        onTap();
      }}
    >
      {children}
    </g>
  );
};

export function Scene({ season, sun, label, children, ...events }: {
  season: Season; sun?: boolean; label: string; children: ReactNode;
  onPointerDown?: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (e: PointerEvent<SVGSVGElement>) => void;
}) {
  return (
    <svg viewBox="0 0 320 250" className="school-scene" role="group" aria-label={label} style={{ background: skyOf(season) }} {...events}>
      <Backdrop season={season} sun={sun} />
      {children}
    </svg>
  );
}
/** A question with buttons, in front of the same orchard. */
export const Choice = ({ season, children }: { season: Season; children: ReactNode }) => (
  <>
    <svg viewBox="0 0 320 250" className="school-scene" aria-hidden="true" style={{ background: skyOf(season) }}><Backdrop season={season} /></svg>
    <div className="school-choice">{children}</div>
  </>
);
export const Image: FC<{ src: string; x: number; y: number; size: number }> = ({ src, x, y, size }) => (
  <image href={src} x={x - size / 2} y={y - size / 2} width={size} height={size} />
);

export function BugImage({ bug }: { bug: Pick<Bug, 'art'> & { name?: string } }) {
  const picture = bug.art === 'bee' || bug.art === 'ladybug' ? art[bug.art] : pests[bug.art];
  return typeof picture === 'string' ? <span>{picture}</span> : <img src={picture.src} alt={bug.name ?? ''} />;
}
export const bugSource = (id: BugId) => {
  const picture = id === 'bee' || id === 'ladybug' ? art[id] : pests[id];
  return typeof picture === 'string' ? '' : picture.src;
};

/** Position of a touch in the scene's own 320 x 250 units. */
export function scenePoint(e: PointerEvent<SVGElement>) {
  const svg = e.currentTarget instanceof SVGSVGElement ? e.currentTarget : e.currentTarget.ownerSVGElement;
  const matrix = svg?.getScreenCTM();
  return matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse()) : undefined;
}

/** Runs once per frame while active. A hidden page stops, then continues. */
export function useLoop(active: boolean, step: (ms: number) => void) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!active) return;
    let last = performance.now();
    let id = requestAnimationFrame(function frame(now) {
      latest.current(Math.min(50, Math.max(0, now - last)));
      last = now;
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [active]);
}
export const HintButton = ({ onHint }: { onHint: () => void }) => (
  <button type="button" className="school-hint" onClick={onHint}>📖 図鑑のヒント</button>
);
export const StartGate = ({ onStart }: { onStart: () => void }) => (
  <div className="school-gate"><button type="button" onClick={onStart}>はじめる！</button></div>
);

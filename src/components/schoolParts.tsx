// Drawing and input pieces shared by every orchard job.
import { useEffect, useRef, type FC, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { pests } from '../bossArt';
import type { BugBook, BugId } from '../bugBook';
import type { Bug } from '../school';
import { art } from '../seasonArt';
import type { AppleVariety } from '../types';

export type JobProps = {
  variety: AppleVariety;
  /** What the player has met in flight; known insects give a hint. */
  bugBook: BugBook;
  say: (text: string) => void;
  miss: (text: string) => void;
  done: (text: string) => void;
};
export const FRUIT = 'M0 -20C-25 -32 -34 -4 -19 16Q-12 24 0 20Q12 24 19 16C34 -4 25 -32 0 -20Z';
export const LEAF = 'M0 0Q-20 -14 0 -44Q20 -14 0 0Z';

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

export function Scene({ sky, hill, label, children, ...events }: {
  sky: string; hill: string; label: string; children: ReactNode;
  onPointerDown?: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (e: PointerEvent<SVGSVGElement>) => void;
}) {
  return (
    <svg viewBox="0 0 320 250" className="school-scene" role="group" aria-label={label}
      style={{ background: `linear-gradient(${sky}, ${hill} 88%)` }} {...events}>
      <path d="M-400 206Q-100 172 60 200T330 190T720 200V700H-400Z" fill={hill} />
      {children}
    </svg>
  );
}
export const Image = ({ src, x, y, size }: { src: string; x: number; y: number; size: number }) => (
  <image href={src} x={x - size / 2} y={y - size / 2} width={size} height={size} />
);

export const Flower = ({ on }: { on: boolean }) => (
  <>
    {[0, 72, 144, 216, 288].map(a => <ellipse key={a} transform={`rotate(${a})`} cy="-12" rx="8" ry="11"
      fill={on ? '#fff' : '#ffe3ef'} stroke="#f3a6c4" />)}
    <circle r="6" fill={on ? '#ffb703' : '#d9e8a0'} />
  </>
);
export const YoungFruit = ({ r = 1, hurt = false }: { r?: number; hurt?: boolean }) => (
  <g transform={`scale(${r})`}>
    <path d="M0 -16Q1 -28 7 -36" stroke="#6b8b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d={FRUIT} fill="#9ccc55" stroke="#4d7c2a" strokeWidth="2" />
    <ellipse cx="-9" cy="-7" rx="4" ry="7" fill="#fff" opacity=".55" />
    {hurt && <path d="M3 0L13 -6M4 6L16 2M1 11L9 11" stroke="#70451f" strokeWidth="3.5" strokeLinecap="round" />}
  </g>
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

import { useEffect, useRef } from 'react';
import type { Dispatch, PointerEvent, RefObject, SetStateAction } from 'react';
import type { Player } from './types';
import { FIELD_HEIGHT, FIELD_WIDTH } from './renderScale';
import { soundManager } from './sound';

interface Drag {
  id: number;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

/** Both the playfield and the pad use relative movement. */
export function useDroneDrag(
  enabled: boolean,
  sensitivity: number,
  canvas: RefObject<HTMLCanvasElement | null>,
  setPlayer: Dispatch<SetStateAction<Player>>,
) {
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    const reset = () => { drag.current = null; };
    window.addEventListener('resize', reset);
    window.addEventListener('blur', reset);
    return () => {
      reset();
      window.removeEventListener('resize', reset);
      window.removeEventListener('blur', reset);
    };
  }, [enabled]);

  function onPointerDown(e: PointerEvent<HTMLElement>) {
    const field = canvas.current;
    if (!enabled || !field || drag.current || e.button !== 0) return;
    soundManager.unlock();
    const rect = field.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY,
      scaleX: FIELD_WIDTH / rect.width, scaleY: FIELD_HEIGHT / rect.height,
    };
  }

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    const field = canvas.current;
    if (!enabled || !field || !d || e.pointerId !== d.id) return;
    const moveX = (e.clientX - d.x) * d.scaleX * sensitivity;
    const moveY = (e.clientY - d.y) * d.scaleY * sensitivity;
    if (!moveX && !moveY) return;
    d.x = e.clientX;
    d.y = e.clientY;
    setPlayer(prev => ({
      ...prev,
      x: Math.max(25, Math.min(FIELD_WIDTH - 25, prev.x + moveX)),
      y: Math.max(25, Math.min(FIELD_HEIGHT - 25, prev.y + moveY)),
    }));
  }

  function endDrag(e: PointerEvent<HTMLElement>) {
    if (drag.current?.id !== e.pointerId) return;
    // A quick swipe can finish between two pointermove events.
    if (e.type === 'pointerup') onPointerMove(e);
    drag.current = null;
  }

  return {
    onPointerDown, onPointerMove, onPointerUp: endDrag,
    onPointerCancel: endDrag, onLostPointerCapture: endDrag,
  };
}

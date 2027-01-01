import { usePlayerStorage } from './playerContext';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameStage } from './types';
import type { Difficulty } from './balance';

export function useSaved<T>(key: string, fallback: T, valid: (value: T) => boolean) {
  const storage = usePlayerStorage();
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = JSON.parse(storage.getItem(key) ?? 'null');
      if (raw != null && valid(raw)) return raw as T;
    } catch {}
    return fallback;
  });
  useEffect(() => {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, storage]);
  return [value, setValue] as const;
}
export type Ratings = Partial<Record<Difficulty, Partial<Record<GameStage, number>>>>;
export function useRatings() {
  const [ratings, set] = useSaved<Ratings>('orchard_stars_v1', {}, (v) => typeof v === 'object');
  const save = useCallback(
    (stage: GameStage, mode: Difficulty, stars: number) => {
      set((prev) => ({
        ...prev,
        [mode]: { ...prev[mode], [stage]: Math.max(stars, prev[mode]?.[stage] || 0) },
      }));
    },
    [set],
  );
  return { ratings, save };
}

const tasks = [
  ['fruit', 8, 'アイテムを8こ集めよう'],
  ['bugs', 20, '敵を20体たおそう'],
  ['quiz', 1, 'クイズに1問正解しよう'],
  ['boss', 1, 'ボスを1体たおそう'],
  ['fruit', 12, 'アイテムを12こ集めよう'],
  ['bugs', 30, '敵を30体たおそう'],
  ['orin', 3, '強化アイテムを3こ集めよう'],
] as const;
type DailyEvent = (typeof tasks)[number][0];
function today() {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export function useDaily(earn: (n: number) => void) {
  const [day, setDay] = useState(today);
  const [saved, setSaved] = useSaved(
    'orchard_today_v1',
    { day, count: 0 },
    (v) => Number.isSafeInteger(v.count) && v.count >= 0,
  );
  const ref = useRef(saved);
  useEffect(() => {
    const check = () => setDay(today());
    const id = window.setInterval(check, 30000);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', check);
    };
  }, []);
  const tick = useCallback(
    (event: DailyEvent) => {
      const date = today();
      const [kind, limit] = tasks[date % tasks.length];
      if (kind !== event) return;
      const n = ref.current.day === date ? ref.current.count : 0;
      if (n >= limit) return;
      ref.current = { day: date, count: n + 1 };
      setDay(date);
      setSaved(ref.current);
      if (n + 1 === limit) earn(5);
    },
    [earn, setSaved],
  );
  const [, goal, title] = tasks[day % tasks.length];
  return { tick, title, goal, count: saved.day === day ? saved.count : 0 };
}

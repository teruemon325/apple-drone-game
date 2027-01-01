import { usePlayerStorage } from './playerContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GameStage } from './types';

const STORAGE_KEY = 'apple_catch_missions_v1';
type Counter = 'fruit' | 'peach' | 'bugs' | 'combo' | 'fever' | GameStage;
export type Mission = {
  key: Counter;
  title: string;
  task: string;
  icon: string;
  goal: number;
  boss?: boolean;
};
export type Badge = Mission & { progress: number; earned: boolean };

export const farmMissions: Mission[] = [
  { key: 'fruit', title: 'はじめての収集', task: 'アイテムを1こ集めよう', goal: 1, icon: '🍎' },
  { key: 'bugs', title: '畑の見張り番', task: 'ボス以外の敵を10体たおそう', goal: 10, icon: '🐛' },
  { key: 'combo', title: '連続ヒット', task: '5コンボを決めよう', goal: 5, icon: '⚡' },
  { key: 'peach', title: '川の探検家', task: '川の宝物を3こ集めよう', goal: 3, icon: '🎁' },
  { key: 'fever', title: '虹のパイロット', task: 'フィーバーを発動しよう', goal: 1, icon: '🌈' },
  { key: 'fruit', title: '大豊作', task: 'アイテムを50こ集めよう', goal: 50, icon: '🧺' },
  { key: 'bugs', title: '農園のヒーロー', task: 'ボス以外の敵を100体たおそう', goal: 100, icon: '🛡️' },
  { key: 'combo', title: 'コンボマスター', task: '20コンボを決めよう', goal: 20, icon: '🔥' },
];

type Progress = Partial<Record<Counter, number>>;
type RecordBook = { counts: Progress; notices: Mission[] };

function readProgress(missions: Mission[], storage: ReturnType<typeof usePlayerStorage>): RecordBook {
  const counts: Progress = {};
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY) || '{}');
    for (const { key } of missions) {
      if (Number.isSafeInteger(data?.[key]) && data[key] > 0) counts[key] = data[key];
    }
  } catch {
    // Bad or unavailable storage must never stop a flight.
  }
  return { counts, notices: [] };
}

export function useMissions(missions: Mission[], paused: boolean) {
  const storage = usePlayerStorage();
  const [book, setBook] = useState(() => readProgress(missions, storage));
  const notice = book.notices[0];
  const record = useCallback(
    (key: Counter, value = 1) => {
      setBook((prev) => {
        const old = prev.counts[key] || 0;
        const next = key === 'combo' ? Math.max(old, value) : old + value;
        const pending = missions.filter((m) => m.key === key && old < m.goal);
        if (next === old || !pending.length) return prev;
        const awards = pending.filter((m) => m.goal <= next);
        return { counts: { ...prev.counts, [key]: next }, notices: [...prev.notices, ...awards] };
      });
    },
    [missions],
  );

  useEffect(() => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(book.counts));
    } catch {
      // Progress is still available until the page is closed.
    }
  }, [book.counts, storage]);

  useEffect(() => {
    if (paused || !notice) return;
    const timer = window.setTimeout(
      () => setBook((prev) => ({ ...prev, notices: prev.notices.slice(1) })),
      2100,
    );
    return () => window.clearTimeout(timer);
  }, [notice, paused]);

  const badges: Badge[] = useMemo(
    () =>
      missions.map((m) => {
        const progress = Math.min(m.goal, book.counts[m.key] || 0);
        return { ...m, progress, earned: progress === m.goal };
      }),
    [book.counts, missions],
  );
  return { record, notice, badges };
}

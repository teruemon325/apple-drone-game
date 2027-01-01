import { usePlayerStorage } from './playerContext';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameStage } from './types';
import type { Ratings } from './progress';
import { total, type SchoolRecord } from './school';
import type { BugBook } from './bugBook';
import type { Decor } from './decor';
import type { FestivalRecord } from './festival';
import { STAGES } from './checkpoint';

const STORAGE_KEY = 'apple_catch_missions_v1';
type Reached = 'perfect' | 'rush' | 'king' | 'festival' | 'school' | 'gold' | 'insects' | 'decor' | 'decorKinds';
type Counter = 'fruit' | 'peach' | 'bugs' | 'combo' | 'fever' | 'bosses' | Reached | GameStage;
export type Mission = {
  key: Counter;
  title: string;
  task: string;
  icon: string;
  goal: number;
  boss?: boolean;
  /** Set on the badges added after the first 16, which still decide the old title. */
  area?: 'flight' | 'mode' | 'farm';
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

export const extraMissions: Mission[] = [
  { key: 'combo', title: '30コンボの風', task: '30コンボを決めよう', goal: 30, icon: '🌪️', area: 'flight' },
  { key: 'fever', title: 'フィーバー名人', task: 'フィーバーを10回発動しよう', goal: 10, icon: '🎆', area: 'flight' },
  { key: 'peach', title: '川の宝物ハンター', task: '川の宝物を20こ集めよう', goal: 20, icon: '💎', area: 'flight' },
  { key: 'bosses', title: 'ボスハンター', task: 'ボスを10体たおそう', goal: 10, icon: '⚔️', area: 'flight' },
  { key: 'fruit', title: 'りんご運びの名人', task: 'アイテムを200こ集めよう', goal: 200, icon: '🚚', area: 'flight' },
  { key: 'bugs', title: '畑の守り手', task: 'ボス以外の敵を500体たおそう', goal: 500, icon: '🏹', area: 'flight' },
  { key: 'combo', title: '50コンボの伝説', task: '50コンボを決めよう', goal: 50, icon: '☄️', area: 'flight' },
  { key: 'fever', title: '虹の王さま', task: 'フィーバーを50回発動しよう', goal: 50, icon: '🦄', area: 'flight' },
  { key: 'peach', title: '川の主', task: '川の宝物を60こ集めよう', goal: 60, icon: '🐟', area: 'flight' },
  { key: 'bosses', title: 'ボスもびっくり', task: 'ボスを30体たおそう', goal: 30, icon: '🏆', area: 'flight' },
  { key: 'fruit', title: '収穫の王さま', task: 'アイテムを1000こ集めよう', goal: 1000, icon: '👑', area: 'flight' },
  { key: 'bugs', title: '伝説の見張り番', task: 'ボス以外の敵を2000体たおそう', goal: 2000, icon: '🦸', area: 'flight' },
  { key: 'perfect', title: 'きらめく星', task: '3つのステージで星3つをとろう', goal: 3, icon: '⭐', area: 'mode' },
  { key: 'perfect', title: '満天の星', task: '全8ステージで星3つをとろう', goal: 8, icon: '🌌', area: 'mode' },
  { key: 'rush', title: '連戦チャンピオン', task: 'ボスラッシュを制覇しよう', goal: 1, icon: '🥊', area: 'mode' },
  { key: 'festival', title: 'まつりの大豊作', task: '収穫まつりで、1年目の秋まで飛ぼう', goal: 2, icon: '🏮', area: 'mode' },
  { key: 'festival', title: '季節の旅人', task: '収穫まつりで、2年目の春まで飛ぼう', goal: 4, icon: '🧭', area: 'mode' },
  { key: 'king', title: 'ひみつの勝者', task: '隠しステージのボスをたおそう', goal: 1, icon: '🗝️', area: 'mode' },
  { key: 'school', title: 'りんご農家１年生', task: 'りんご教室で、りんごを1品種育てよう', goal: 1, icon: '🎒', area: 'farm' },
  { key: 'gold', title: '金賞コレクター', task: 'りんご教室で、全5品種の金賞をとろう', goal: 5, icon: '🥇', area: 'farm' },
  { key: 'insects', title: '虫めがね探検隊', task: '「虫と敵の図鑑」に7種類を登録しよう', goal: 7, icon: '🔍', area: 'farm' },
  { key: 'insects', title: '図鑑はかせ', task: '「虫と敵の図鑑」に全14種類を登録しよう', goal: 14, icon: '📖', area: 'farm' },
  { key: 'decor', title: 'はじめての模様がえ', task: '農園の飾りを3こ買おう', goal: 3, icon: '🌷', area: 'farm' },
  { key: 'decorKinds', title: '飾り付けの達人', task: '農園の飾りを全15種類集めよう', goal: 15, icon: '🎨', area: 'farm' },
];

/** Badges that follow the other saves, so earlier play counts as well. */
export function reachedGoals(save: {
  ratings: Ratings; rushWon: boolean; festivals: FestivalRecord; school: SchoolRecord; bugBook: BugBook; decor: Decor[];
}): Record<Reached, number> {
  const modes = Object.values(save.ratings).filter(r => !!r);
  const grades = Object.values(save.school).filter(g => !!g);
  return {
    perfect: STAGES.filter(stage => modes.some(r => r[stage] === 3)).length,
    rush: Number(save.rushWon),
    king: Number(modes.some(r => !!r.KING)),
    festival: Math.max(0, ...Object.values(save.festivals).map(best => best?.season ?? 0)),
    school: grades.length,
    gold: grades.filter(g => total(g) === 9).length,
    insects: Object.values(save.bugBook).filter(n => !!n).length,
    decor: save.decor.length,
    decorKinds: new Set(save.decor.map(d => d.id)).size,
  };
}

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

export function useMissions(missions: Mission[], paused: boolean, reached: Progress) {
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

  // Goals already met when the game opens are awarded quietly.
  const opened = useRef(false);
  useEffect(() => {
    const quiet = !opened.current;
    opened.current = true;
    setBook((prev) => {
      const grown = (Object.keys(reached) as Counter[]).filter(key => reached[key]! > (prev.counts[key] ?? 0));
      if (!grown.length) return prev;
      const awards = quiet ? [] : missions.filter(m =>
        grown.includes(m.key) && (prev.counts[m.key] ?? 0) < m.goal && reached[m.key]! >= m.goal);
      return {
        counts: { ...prev.counts, ...Object.fromEntries(grown.map(key => [key, reached[key]])) },
        notices: [...prev.notices, ...awards],
      };
    });
  }, [reached, missions]);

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

import { Coin } from './Coin';
import { useState, useEffect, useRef } from 'react';
import { FestivalRanking, FestivalRules, type FestivalStanding } from './Festival';
import { X, Lock, UsersRound, Volume2, VolumeX, PartyPopper, Swords, MapPinned, SlidersHorizontal } from 'lucide-react';
import { releaseDate, releases, versionLabel } from '../version';
import { modes, type Difficulty } from '../balance';
import { bossSprite } from '../bossArt';
import { drawDrone } from '../droneArt';
import { appleSprite } from '../apples';
import type { GameStage, DroneId } from '../types';
import type { Ratings, useDaily } from '../progress';

export function Daily({ data }: { data: ReturnType<typeof useDaily> }) {
  const { title, goal, count } = data;
  return (
    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl text-left p-2 text-xs font-bold text-amber-950">
      <span className="text-xl">{count === goal ? '🏅' : '🌞'}</span>
      <div className="flex-1">
        <p className="text-[11px] text-amber-700">
          今日のチャレンジ ・ <Coin />＋5 {count === goal ? '獲得！' : ''}
        </p>
        {title}
      </div>
      <span>
        {count}/{goal}
      </span>
    </div>
  );
}
export function Sensitivity({ value, change }: { value: number; change: (value: number) => void }) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700 min-h-11 w-full">
      <span className="whitespace-nowrap">操作感度</span>
      <input
        aria-label="操作感度"
        className="accent-emerald-600 flex-1 min-w-0 h-10"
        type="range"
        min={60}
        max={160}
        step={10}
        value={value}
        onChange={(e) => change(Number(e.target.value))}
      />
      <span className="w-10 tabular-nums">{value}%</span>
    </label>
  );
}
export type MenuPage = 'stage' | 'festival' | 'settings';
type Props = {
  page: MenuPage;
  muted: boolean;
  toggleSound: () => void;
  switchPlayer: () => void;
  stages: GameStage[];
  names: Record<GameStage, string>;
  cleared: GameStage[];
  ura: boolean;
  ratings: Ratings;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  sensitivity: number;
  setSensitivity: (n: number) => void;
  onStart: (stage: GameStage, rush: boolean) => void;
  onFestival: () => void;
  standing: FestivalStanding;
  close: () => void;
  daily: ReturnType<typeof useDaily>;
};
export function FlightMenu({
  page,
  muted,
  toggleSound,
  switchPlayer,
  stages,
  names,
  cleared,
  ura,
  ratings,
  difficulty,
  setDifficulty,
  sensitivity,
  setSensitivity,
  onStart,
  onFestival,
  standing,
  close,
  daily,
}: Props) {
  const unlocked = stages.every(id => cleared.includes(id));
  const kingStars = ratings[difficulty]?.KING || 0;
  const [stage, select] = useState(stages[0]);
  const [mode, setMode] = useState<'stage' | 'rush'>('stage');
  const rush = mode === 'rush';
  const festival = page === 'festival';
  const settings = page === 'settings';
  const title = festival ? '収穫まつり' : settings ? '設定' : 'ステージ選択';
  const Icon = festival ? PartyPopper : settings ? SlidersHorizontal : MapPinned;
  return (
    <div
      className="flight-menu absolute inset-0 z-40 flex flex-col bg-emerald-50 text-slate-900 font-bold"
      role="dialog"
      aria-label={title}
    >
      <header className="flex items-center justify-between text-white px-4 bg-gradient-to-r from-emerald-700 to-teal-600">
        <h2 className="flex gap-2 items-center">
          <Icon size={19} />
          {title}
        </h2>
        <button
          type="button"
          aria-label={title + 'を閉じる'}
          className="size-11 grid place-items-center"
          onClick={close}
        >
          <X />
        </button>
      </header>
      <div className="overflow-y-auto flex-1 p-3 space-y-2">
        <div className="grid grid-cols-3 gap-1 bg-emerald-100 rounded-xl p-1">
          {(Object.keys(modes) as Difficulty[]).map((d) => (
            <button
              key={d}
              aria-pressed={difficulty === d}
              onClick={() => setDifficulty(d)}
              className="rounded-lg min-h-11 text-xs aria-pressed:bg-emerald-700 aria-pressed:text-white"
            >
              {modes[d].name}
            </button>
          ))}
        </div>
        {difficulty === 'hard' && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-950">
            <p className="text-rose-700">{festival ? '' : '復活は1回だけ ・ '}アイテムの回復量は半分</p>
            {festival ? '飛んでいる間も、縦の赤い帯が来るよ。' : 'ボスのHPが半分になったら、縦の赤い帯のあとに横の帯が来るよ。'}バリアでも半分のダメージを受けるよ！
          </div>
        )}
        {page === 'stage' && <div className="flight-modes grid grid-cols-2 gap-1 text-xs">
          <button className="mode-tab" aria-pressed={mode === 'stage'} onClick={() => setMode('stage')}>
            <MapPinned size={16} />
            ステージ
          </button>
          <button className="mode-tab" aria-pressed={rush} onClick={() => setMode('rush')}>
            <Swords size={16} />
            ボスラッシュ
          </button>
        </div>}
        {settings ? (
          <>
            <div className="bg-white rounded-xl border border-emerald-100 px-3">
              <Sensitivity value={sensitivity} change={setSensitivity} />
            </div>
            <button type="button" className="setting-row" aria-pressed={!muted} onClick={toggleSound}>
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}音楽と効果音<span>{muted ? 'オフ' : 'オン'}</span>
            </button>
            <button type="button" className="setting-row" onClick={switchPlayer}>
              <UsersRound size={20} />ユーザーの切替・記録の控え<span>ひらく</span>
            </button>
            <p className="text-center text-xs text-slate-600">難易度は、ステージと収穫まつりの両方に使うよ。</p>
            <details className="version-info">
              <summary>{versionLabel}</summary>
              {releases.map(r => (
                <section key={r.version}>
                  <h3>{r.version}　<small>{releaseDate(r.date)}</small></h3>
                  <ul>{r.notes.map(note => <li key={note}>・{note}</li>)}</ul>
                </section>
              ))}
            </details>
          </>
        ) : festival ? (
          <><FestivalRules /><FestivalRanking {...standing} fixed /></>
        ) : rush ? (
          <div className="bg-indigo-950 p-3 rounded-2xl text-white text-center">
            <div className="flex justify-center mb-2">
              {stages.map((s) => (
                <img key={s} className="w-[12%] aspect-square" src={bossSprite(s).src} alt="" />
              ))}
            </div>
            <h3 className="text-amber-200">8体連続！ ボスラッシュ</h3>
            <p className="text-xs mt-1 leading-relaxed">
              Lv.5からボスと連戦！
              勝つと元気＋18、レベル＋1。途中のショップとクイズはお休み。星や図鑑は通常のステージで集めよう。
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-1.5">
              {stages.map((s, i) => {
                const open =
                  !i || cleared.includes(s) || cleared.includes(stages[i - 1]) || (i === 4 && ura);
                const stars = ratings[difficulty]?.[s] || 0;
                return (
                  <button
                    key={s}
                    disabled={!open}
                    aria-label={names[s]}
                    aria-pressed={s === stage}
                    onClick={() => select(s)}
                    className="rounded-xl bg-white border-2 border-emerald-100 aria-pressed:border-orange-500 aria-pressed:bg-orange-50 disabled:bg-slate-100 flex flex-col items-center justify-center py-1"
                  >
                    <span className="text-[11px] text-slate-600">
                      {i + 1} {names[s].split('：')[0]}
                    </span>
                    {open ? (
                      <img src={bossSprite(s).src} alt="" className="size-8 sm:size-10" />
                    ) : (
                      <Lock className="size-8 text-slate-400 p-1" />
                    )}
                    <span className="text-xs text-amber-600">
                      {'★'.repeat(stars)}
                      <span className="text-slate-400">{'☆'.repeat(3 - stars)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {unlocked ? (
              <button className="flex w-full gap-2 items-center justify-center bg-indigo-950 rounded-xl text-white text-xs border-2 border-transparent aria-pressed:border-amber-400"
                aria-pressed={stage === 'KING'} onClick={() => select('KING')}>
                <img src={bossSprite('KING').src} className="size-11" alt="" />
                {names.KING}
                <span className="text-amber-300">{'★'.repeat(kingStars)}{'☆'.repeat(3 - kingStars)}</span>
              </button>
            ) : <p className="text-center text-xs text-indigo-900">🔒 全8面クリアで隠しステージが出現！</p>}
            <p className="text-[11px] text-slate-600">
              難易度ごとに最高の星を記録。復活なしで被弾3回以内なら★★、ノーダメージで★★★！
              バリアで完全に防いだ分は数えないよ。
            </p>
          </>
        )}
        {!settings && <Daily data={daily} />}
      </div>
      {!settings && <footer className="shrink-0 bg-white px-3 py-2 text-center border-t border-emerald-100">
        <button
          className="bg-orange-500 text-white min-h-11 w-full rounded-full text-sm shadow-md"
          onClick={() => (festival ? onFestival() : onStart(rush ? stages[0] : stage, rush))}
        >
          {festival ? '収穫まつりへ出発！' : rush ? 'ボスラッシュに挑戦！' : names[stage] + ' へ進む'}
        </button>
      </footer>}
    </div>
  );
}
export function TitleFlight({ id }: { id: DroneId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0;
    const render = (now: number) => {
      c.setTransform(2, 0, 0, 2, 84, 84);
      c.clearRect(-42, -42, 84, 84);
      drawDrone(c, id, now, 1);
      if (!reduce) timer = requestAnimationFrame(render);
    };
    render(0);
    return () => cancelAnimationFrame(timer);
  }, [id]);
  return (
    <div className="title-flight" aria-hidden="true">
      {(['FUJI', 'ORIN', 'TSUGARU', 'SHINANO'] as const).map((a) => (
        <img key={a} src={appleSprite(a).src} alt="" />
      ))}
      <canvas width="168" height="168" ref={ref} />
    </div>
  );
}

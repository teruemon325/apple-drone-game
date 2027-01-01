import type { FC } from 'react';
import { RotateCcw, ShoppingBag } from 'lucide-react';
import { appleSprite, varieties } from '../apples';
import { modes, type Difficulty } from '../balance';
import { festivalRanking, seasonName, type FestivalRecord } from '../festival';
import { listPlayers, type PlayerSave } from '../players';
import { Coin } from './Coin';

export type FestivalStanding = { playerName: string | null; difficulty: Difficulty; record: FestivalRecord };

function playersHere(): PlayerSave[] {
  try { return listPlayers(window.localStorage); }
  catch { return []; }
}

export function FestivalRanking({ playerName, difficulty, record }: FestivalStanding) {
  const rows = festivalRanking(playersHere(), difficulty, { name: playerName, record });
  return (
    <section className="rounded-2xl border border-amber-200 bg-white p-2 text-left text-xs text-slate-800">
      <h3 className="text-center text-sm text-orange-800">みんなの記録（{modes[difficulty].name}）</h3>
      {rows.length ? (
        <ol className="mt-1 space-y-1">
          {rows.map(row => (
            <li key={row.name} className={'flex items-center gap-2 rounded-lg px-2 py-1 ' + (row.me ? 'bg-amber-100' : 'bg-slate-50')}>
              <span className="w-7 shrink-0 text-center">{['🥇', '🥈', '🥉'][row.place - 1] ?? row.place + '位'}</span>
              <span className="min-w-0 flex-1"><bdi className="block truncate">{row.name}{row.me && '（あなた）'}</bdi>
                <small className="block text-stone-600">{seasonName(row.season)}まで</small></span>
              <span className="shrink-0 tabular-nums">{row.score.toLocaleString()}点</span>
            </li>
          ))}
        </ol>
      ) : <p className="py-2 text-center">まだ記録がないよ。いちばん乗りをめざそう！</p>}
    </section>
  );
}

export const FestivalRules = () => (
  <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 p-3 text-center text-xs leading-relaxed text-white">
    <div className="mb-1 flex justify-center gap-1">
      {varieties.map(id => <img key={id} src={appleSprite(id).src} alt="" className="size-8" />)}
    </div>
    <h3 className="text-sm">どこまで飛べる？ 収穫まつり</h3>
    <p className="mt-1">
      春夏秋冬が何度もめぐるよ。季節が変わるたびに得点ボーナスと<Coin />2枚、元気も少し回復！
      秋は大豊作。だんだん手ごわくなって、復活はなし！
    </p>
  </div>
);

type ResultProps = {
  score: number; season: number; before: number; standing: FestivalStanding; coins: number;
  onRetry: () => void; onShop: () => void; onHome: () => void;
};
export const FestivalResult: FC<ResultProps> = ({ score, season, before, standing, coins, onRetry, onShop, onHome }) => {
  const fresh = score > before;
  return (
    <div className="results-screen absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-amber-400/95 to-rose-600/95 p-3 text-center font-bold">
      <div className="w-full max-w-xs space-y-2">
        <h2 className="text-2xl font-extrabold text-white drop-shadow-md">{fresh ? '🎉 新記録！' : 'おつかれさま！'}</h2>
        <div className="rounded-2xl bg-white p-2 text-slate-800">
          <p className="text-xs">「{seasonName(season)}」まで飛んだよ！</p>
          <p className="text-3xl font-extrabold leading-tight text-rose-600 tabular-nums">{score.toLocaleString()}<small className="text-sm">点</small></p>
          {before > 0 && <p className="text-[11px] text-stone-600">{fresh ? `これまでのベスト ${before.toLocaleString()}点` : `ベストまで あと${(before - score).toLocaleString()}点`}</p>}
        </div>
        <FestivalRanking {...standing} />
        <button type="button" onClick={onRetry} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-base text-rose-600 shadow-md">
          <RotateCcw className="size-5" /> もう一度おまつりへ！
        </button>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button type="button" onClick={onShop} className="flex min-h-11 items-center justify-center gap-1 rounded-full bg-amber-300 text-slate-950 shadow-md">
            <ShoppingBag className="size-4" /> ショップ <Coin />{coins}
          </button>
          <button type="button" onClick={onHome} className="min-h-11 rounded-full border border-white text-white">ホームに戻る</button>
        </div>
      </div>
    </div>
  );
};

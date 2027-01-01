import { useEffect, useMemo, useState, type FC } from 'react';
import { RotateCcw, ShoppingBag } from 'lucide-react';
import { appleSprite, varieties } from '../apples';
import { modes, type Difficulty } from '../balance';
import terubo from '../assets/characters/terubo.webp';
import { festivalNews, festivalRanking, seasonName, type FestivalBest, type FestivalNews, type FestivalRecord } from '../festival';
import { listPlayers, type PlayerSave } from '../players';
import { Coin } from './Coin';
import { Confetti } from './TitleMenu';

export type FestivalStanding = { playerName: string | null; difficulty: Difficulty; record: FestivalRecord };

function playersHere(): PlayerSave[] {
  try { return listPlayers(window.localStorage); }
  catch { return []; }
}

const metals = [['#fff3a8', '#f5b301', '#a86400'], ['#ffffff', '#b9c6d6', '#5d6f86'], ['#ffd9b0', '#d1803f', '#7f4315']];
const Trophy: FC<{ place: number; size?: number }> = ({ place, size = 30 }) => {
  const [light, main, dark] = metals[place - 1];
  const id = 'metal' + place;
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className="shrink-0" role="img" aria-label={['金', '銀', '銅'][place - 1] + 'のトロフィー'}>
      <defs><linearGradient id={id} x1="0" x2="1"><stop stopColor={main} /><stop offset=".35" stopColor={light} /><stop offset="1" stopColor={main} /></linearGradient></defs>
      <path d="M11 7H4Q4 18 13 19M29 7H36Q36 18 27 19" fill="none" stroke={dark} strokeWidth="5" /><path d="M11 7H4Q4 18 13 19M29 7H36Q36 18 27 19" fill="none" stroke={main} strokeWidth="2" />
      <path d="M10 3H30V14Q29 24 20 25Q11 24 10 14ZM17 24H23V31H17ZM11 31H29V37H11Z" fill={`url(#${id})`} stroke={dark} strokeWidth="2" strokeLinejoin="round" />
      <text x="20" y="17.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={dark}>{place}</text>
    </svg>
  );
};

export function FestivalRanking({ playerName, difficulty, record, fixed = false }: FestivalStanding & { fixed?: boolean }) {
  const [mode, setMode] = useState(difficulty);
  // The difficulty can also be changed outside, above this list.
  useEffect(() => setMode(difficulty), [difficulty]);
  const rows = useMemo(() => festivalRanking(playersHere(), mode, { name: playerName, record }), [mode, playerName, record]);
  return (
    <section className="festival-ranking">
      <h3>みんなの記録{fixed && `（${modes[difficulty].name}）`}<small>この端末のユーザー</small></h3>
      {!fixed && <div role="group" aria-label="ランキングの難易度">
        {(Object.keys(modes) as Difficulty[]).map(id => (
          <button type="button" key={id} aria-pressed={id === mode} onClick={() => setMode(id)}>{modes[id].name}</button>
        ))}
      </div>}
      {rows.length ? (
        <ol>
          {rows.map(row => (
            <li key={row.name + row.me} data-me={row.me} data-place={row.place}>
              {row.place <= 3 ? <Trophy place={row.place} /> : <span className="festival-place">{row.place}位</span>}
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

function encourage({ goal }: FestivalNews) {
  switch (goal.kind) {
    case 'season': return `あと${goal.seconds}秒で「${seasonName(goal.season)}」だったよ！ 次はとどきそう！`;
    case 'self': return `自己ベストまで あと${goal.gap.toLocaleString()}点！ りんごを続けて取ってみよう。`;
    case 'rival': return `${goal.name}さんまで あと${goal.gap.toLocaleString()}点！ 追いつけるかな？`;
    case 'further': return `次は「${seasonName(goal.season)}」をめざそう！`;
  }
}
type ResultProps = {
  score: number; season: number; progress: number; before?: FestivalBest; standing: FestivalStanding; coins: number;
  onRetry: () => void; onShop: () => void; onHome: () => void;
};
export const FestivalResult: FC<ResultProps> = ({ score, season, progress, before, standing, coins, onRetry, onShop, onHome }) => {
  // Decided once: the saved ranking already holds this flight a moment later.
  const [news] = useState(() => festivalNews({ score, season, progress }, before,
    festivalRanking(playersHere(), standing.difficulty, { name: standing.playerName, record: standing.record })));
  const { fresh, diff, seasons } = news;
  return (
    <div className="festival-result absolute inset-0" data-fresh={fresh}>
      {fresh && <><div className="festival-rays" aria-hidden="true" /><Confetti /></>}
      <div className="festival-body">
        <div className="festival-hero">
          <h2>{fresh ? (before ? '新記録！' : 'はじめての記録！') : 'おつかれさま！'}</h2>
          <div className="festival-terubo">
            <img src={terubo} alt={fresh ? 'よろこぶファムロボくん' : 'ファムロボくん'} />
            <p>{fresh && <b>{before ? 'やったね！ すごいよ！ ' : 'すてきなデビューだね！ '}</b>}{encourage(news)}</p>
          </div>
          <div className="festival-score">
            <p>「<b>{seasonName(season)}</b>」まで飛んだよ！{!!seasons && seasons > 0 && <em>前より{seasons}つ先の季節！</em>}</p>
            <p className="festival-points">{score.toLocaleString()}<small>点</small></p>
            {before && <p className="festival-diff" data-up={fresh}>
              <span>前のベスト {before.score.toLocaleString()}点</span>
              <b>{diff! > 0 ? '＋' + diff!.toLocaleString() : diff === 0 ? '同じ点！' : '−' + (-diff!).toLocaleString()}</b>
            </p>}
          </div>
        </div>
        <FestivalRanking {...standing} />
      </div>
      <footer>
        <button type="button" className="festival-retry" onClick={onRetry}><RotateCcw className="size-5" />もう一度おまつりへ！</button>
        <button type="button" className="festival-shop" onClick={onShop}><ShoppingBag className="size-4" />ショップ<Coin />{coins}</button>
        <button type="button" className="festival-home" onClick={onHome}>ホームに戻る</button>
      </footer>
    </div>
  );
};

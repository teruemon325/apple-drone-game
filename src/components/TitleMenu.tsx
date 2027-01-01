// The home screen: one big way to start, three main pages, and a small dock.
import { useState, type FC, type ReactNode } from 'react';
import { Apple, BookOpen, Medal, Play, Settings, ShoppingBag, Sprout } from 'lucide-react';
import { apples, appleSprite } from '../apples';
import terubo from '../assets/characters/terubo.webp';

const line = { stroke: '#3b2416', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const MapIcon = () => (
  <svg viewBox="0 0 48 40" aria-hidden="true">
    <path d="M4 9L17 4L31 9L44 4V31L31 36L17 31L4 36Z" fill="#fdf1c7" {...line} />
    <path d="M17 4V31L4 36V9ZM31 9L44 4V31L31 36Z" fill="#8fd46b" {...line} />
    <path d="M9 28Q14 20 22 24T38 15" fill="none" stroke="#e4572e" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" />
    <path d="M38 17C31 9 33 1 38.5 1S46 9 38 17Z" fill="#ef4444" {...line} strokeWidth="2" /><circle cx="38.5" cy="7" r="2.3" fill="#fff" />
  </svg>
);
const FestivalIcon = () => (
  <svg viewBox="0 0 48 40" aria-hidden="true">
    <path d="M3 5Q24 15 45 5" fill="none" {...line} />
    {[[8, '#f43f5e'], [18, '#facc15'], [28, '#38bdf8'], [38, '#a3e635']].map(([x, c]) => <path key={x} d={`M${x} ${x === 8 || x === 38 ? 7 : 9}h7l-3 9Z`} fill={c as string} {...line} strokeWidth="1.6" />)}
    {[[14, 24], [24, 21], [34, 24]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="6" fill="#ef3340" {...line} strokeWidth="2" /><circle cx={x - 2} cy={y - 2} r="1.5" fill="#fff" /></g>)}
    <path d="M7 25H41L37 38H11Z" fill="#e0a350" {...line} /><path d="M9 31H39M18 26l2 11M30 26l-2 11" fill="none" stroke="#8a5320" strokeWidth="1.8" />
  </svg>
);
export const SchoolIcon = () => (
  <svg viewBox="0 0 48 40" aria-hidden="true">
    <path d="M24 34Q14 28 3 31V13Q14 10 24 17Q34 10 45 13V31Q34 28 24 34Z" fill="#fff" {...line} />
    <path d="M24 17V34M8 19q6-1 11 2M8 25q6-1 11 2M40 19q-6-1-11 2M40 25q-6-1-11 2" fill="none" stroke="#7aa7c7" strokeWidth="2" strokeLinecap="round" />
    <path d="M24 8C14 3 11 13 17 20Q20.5 23 24 21Q27.5 23 31 20C37 13 34 3 24 8Z" fill="#ef3340" {...line} /><path d="M24 8Q24 4 22 2" fill="none" {...line} />
    <path d="M25 5Q27 0 33 2Q31 7 25 5Z" fill="#4caf3f" {...line} strokeWidth="1.6" /><ellipse cx="18.5" cy="11" rx="1.6" ry="2.6" fill="#fff" opacity=".85" />
  </svg>
);

type Page = 'stage' | 'festival' | 'school' | 'shop' | 'farm' | 'apples' | 'badges' | 'howto' | 'settings';
const greetings = [
  'ボクはファムロボくん！\nいっしょにりんご畑を守ろう！',
  ...Object.values(apples).map(a => `${a.name}は、${a.fact}`),
  '下のりんご教室では、農家さんの1年を体験できるよ！',
];

export const TitleMenu: FC<{
  /** What waits behind "continue", if anything. */
  resume?: string;
  firstTime: boolean;
  schoolNew: boolean;
  difficulty: string;
  festivalBest: number;
  prizes: number;
  earned: string;
  coins: ReactNode;
  onResume: () => void;
  onStart: () => void;
  open: (page: Page) => void;
}> = ({ resume, firstTime, schoolNew, difficulty, festivalBest, prizes, earned, coins, onResume, onStart, open }) => {
  const [tap, setTap] = useState(0);
  const hello = firstTime ? '「スタート」で、畑を守りに行こう！'
    : schoolNew ? '「りんご教室」で育ててみよう！'
    : resume ? 'おかえり！ つづきから飛べるよ！'
    : 'おかえり！ 今日も元気に出動しよう！';
  return (
    <div className="title-menu">
      <button type="button" className="title-terubo" aria-label="ファムロボくんに話しかける" onClick={() => setTap(tap + 1)}>
        <img key={tap} src={terubo} alt="" />
        <span role="status">{tap ? greetings[(tap - 1) % greetings.length] : hello}</span>
      </button>
      <div className={'title-start' + (resume ? ' has-resume' : '')}>
        {resume ? <>
          <button type="button" className="title-go" onClick={onResume}>
            <span><Play fill="currentColor" aria-hidden="true" />つづきから</span><small>{resume}</small>
          </button>
          <button type="button" className="title-again" onClick={onStart}>はじめから</button>
        </> : (
          <button type="button" className="title-go" data-first={firstTime} onClick={onStart}>
            <span><Play fill="currentColor" aria-hidden="true" />スタート！</span>
          </button>
        )}
      </div>
      <nav className="title-cards" aria-label="メインメニュー">
        <button type="button" onClick={() => open('stage')}>
          <MapIcon /><b>ステージ選択</b><small>{difficulty}</small>
        </button>
        <button type="button" data-kind="festival" onClick={() => open('festival')}>
          <FestivalIcon /><b>収穫まつり</b><small>{festivalBest ? `最高 ${festivalBest.toLocaleString()}` : 'エンドレス'}</small>
        </button>
        <button type="button" data-kind="school" onClick={() => open('school')}>
          {schoolNew && <em>NEW</em>}
          <SchoolIcon /><b>りんご教室</b><small>{prizes ? `品種 ${prizes}/5` : '育てて学ぶ'}</small>
        </button>
      </nav>
      <nav className="title-dock" aria-label="サブメニュー">
        {([
          ['shop', 'ショップ', ShoppingBag, coins], ['farm', '農園', Sprout], ['apples', '図鑑', Apple],
          ['badges', 'バッジ', Medal, earned], ['howto', '遊び方', BookOpen], ['settings', '設定', Settings],
        ] as const).map(([page, name, Icon, note]) => (
          <button type="button" key={page} aria-label={page === 'farm' ? '自分の農園' : undefined} onClick={() => open(page)}>
            <Icon aria-hidden="true" /><span>{name}</span>{note !== undefined && <small>{note}</small>}
          </button>
        ))}
      </nav>
    </div>
  );
};

/** Falling petals of paper and apples for a new record. */
export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 22 }, (_, i) => (
      <i key={i} style={{
        left: `${(i * 37 + 4) % 100}%`, animationDelay: `${-(i * 0.43) % 4}s`, animationDuration: `${3.2 + (i % 5) * 0.5}s`,
        background: i % 6 ? ['#f43f5e', '#facc15', '#38bdf8', '#a3e635', '#fff'][i % 5] : `center/contain url("${appleSprite('FUJI').src}")`,
        width: i % 6 ? 8 : 20, height: i % 6 ? 13 : 20,
      }} />
    ))}
  </div>
);

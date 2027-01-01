import { Coin } from './Coin';
import type { Difficulty } from '../balance';
import { useState } from 'react';
import type { Badge } from '../missions';
import terubo from '../assets/characters/terubo.webp';
import { goldenApple } from '../bossArt';
import type { Harvest } from '../apples';
import type { BugBook } from '../bugBook';
import { AppleBook } from './AppleBook';
import { BugBookPage } from './BugBookPage';

const tactics = {
  SPRING: ['こちらをねらう金色のしずく3つ', 'しずくが飛んだら横にずれよう。3つのしずくの間を抜けるのがコツ！'],
  SUMMER: ['山なりに飛ぶ4つの種', '種が上がったところで、落ちてくる位置のすき間を探そう。'],
  AUTUMN: ['扇形の羽と速い2連弾', '羽が広がるように下がって、ねらい撃ちは横へかわせるよ。'],
  FINAL: ['吹雪と氷の輪', '吹雪で道具が流されるよ。氷の輪を抜けたら、4連射を横によけよう！'],
  URA_SPRING: ['8の字飛行と花びらの輪', '中央を何度も通るよ。花びらのすき間から中央をねらおう。'],
  URA_SUMMER: [
    '左右のダッシュとカーブするはり',
    '端で向きを変えるよ。少し内側で待ちぶせして、はりは大きくよけよう。',
  ],
  URA_AUTUMN: ['羽の波と魔法の星', '急降下したら距離をとって。羽を抜けたあとに横へ動こう。'],
  URA_FINAL: ['星の輪、炎、隕石の3段攻撃', '星→炎→隕石の順。隕石の前に片側へ寄り、反対側へ逃げよう。'],
};
const seasons = [
  [
    '春',
    '花が開く',
    'ミツバチやマメコバチが花から花へ花粉を運ぶよ。別の品種の花粉がめしべにつくと、実ができやすくなるんだ。',
    '#bce8ff',
    '#8cce73',
    '#fff0fc',
  ],
  [
    '夏',
    '実を育てる',
    '小さな実を少し摘み取る「摘果」で、残した実に養分が届くよ。枝や葉の様子も見て回るんだ。',
    '#82deff',
    '#54b269',
    '#beef4c',
  ],
  [
    '秋',
    '色づきと収穫',
    '赤くなる品種は、実を回して光を当てる「玉回し」をするよ。色や味を確かめて一つずつ収穫！',
    '#ffdaa0',
    '#9abe53',
    '#ff382d',
  ],
  [
    '冬',
    '枝を整える',
    '葉が落ちたら枝を切り整える「剪定」。春から日当たりが良くなるように、木の形を考えるよ。',
    '#c1d5fa',
    '#fafaff',
    '#fff',
  ],
];
function OrchardScene({ season }: { season: number }) {
  const [, , , sky, hill, fruit] = seasons[season];
  return (
    <svg
      viewBox="0 0 288 102"
      className="w-full rounded-xl"
      aria-label={seasons[season][0] + 'のりんごの木'}
      role="img"
    >
      <path fill={sky} d="M0 0H288V102H0Z" />
      <circle cx="244" cy="24" r="14" fill="#fff6bf" />
      <path fill="#fff" opacity=".85" d="M10 31q2-9 12-7q6-18 24-4q12-2 15 11Z" />
      <path fill={hill} d="M0 62Q52 42 139 73Q234 50 288 66V102H0Z" />
      <path fill="#166d7340" d="M0 84Q149 50 288 92V102H0Z" />
      {[42, 244, 144].map((x, i) => (
        <g
          key={x}
          transform={
            'translate(' + x + ' ' + (i === 2 ? 94 : 80) + ') scale(' + (i === 2 ? 1 : 0.56) + ')'
          }
        >
          <ellipse rx="36" ry="4" fill="#12325333" />
          {season < 3 && (
            <path
              d="M-38 -32Q-66 -49 -38 -67Q-31 -88 -7 -82Q14 -98 32 -74Q70 -61 43 -35Q18 -21 -38 -32"
              fill={['#62b557', '#25804f', '#bb7127'][season]}
            />
          )}
          <path
            d="M0 0V-32L-23 -54L-25 -68M-23 -54L-40 -51M0 -30L23 -44L34 -66M23 -44L43 -48M0 -32L3 -76M2 -56L-9 -65"
            fill="none"
            stroke="#794230"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {season < 3 &&
            [
              [-32, -66],
              [-39, -46],
              [-14, -43],
              [-7, -72],
              [12, -58],
              [29, -71],
              [38, -51],
              [18, -35],
            ].map(([x, y]) => (
              <g transform={'translate(' + x + ' ' + y + ')'} key={x}>
                {season === 0 ? (
                  <>
                    {[0, 72, 144, 216, 288].map((angle) => (
                      <circle
                        key={angle}
                        transform={'rotate(' + angle + ')'}
                        cy="-5"
                        r="4.6"
                        fill={fruit}
                      />
                    ))}
                    <circle r="3" fill="#ffb011" />
                  </>
                ) : (
                  <>
                    <circle r={season === 1 ? 5.5 : 8} fill={fruit} stroke="#692420" strokeWidth="1" />
                    <circle cx="-2" cy="-2" r="1.8" fill="white" opacity=".75" />
                    <path d="M0 -6Q2 -15 9 -11Q7 -6 0 -6" fill="#80de56" />
                  </>
                )}
              </g>
            ))}
        </g>
      ))}
      {season === 3 &&
        Array.from({ length: 21 }, (_, i) => (
          <circle key={i} cx={13 + i * 13} cy={4 + ((i * 23) % 71)} r="2.2" fill="white" />
        ))}
    </svg>
  );
}
const jobs = [
  [
    '空から見回る',
    '広い田畑を撮影し、葉の色や育ち方に違いがある場所を探すよ。農家さんがそこへ行き、原因を調べるんだ。',
  ],
  [
    '種をまく',
    '田んぼに種もみを直接まく方法があるよ。専用の装置を使って、飛ぶ速さと種の量を調整するんだ。',
  ],
  ['肥料を届ける', '育ち方を記録した地図に合わせて、場所ごとに肥料の量を調整できる機体があるよ。'],
  [
    '病気や害虫から守る',
    '訓練を受けた人が、風や周囲の安全、薬剤の決まりを確かめて農薬を散布するよ。実際の農園では弾は撃たないよ。',
  ],
];
export function FarmBook({ harvest, bugBook, badges, difficulty }: { harvest: Harvest; bugBook: BugBook; badges: Badge[]; difficulty: Difficulty }) {
  const [tab, select] = useState(0);
  const bosses = badges.filter((b) => b.boss);
  return (
    <section className="text-slate-800 text-xs font-bold space-y-2">
      <nav className="grid grid-cols-5 gap-1">
        {['りんご', '虫と敵', 'ボス', '春夏秋冬', 'ドローン'].map((title, i) => (
          <button
            type="button"
            className="rounded-lg bg-emerald-50 text-emerald-800 text-[11px] min-h-11 aria-pressed:bg-teal-700 aria-pressed:text-white"
            key={title}
            onClick={() => select(i)}
            aria-pressed={tab === i}
          >
            {title}
          </button>
        ))}
      </nav>
      {tab === 0 ? (
        <>
          <AppleBook harvest={harvest} difficulty={difficulty} />
          <div className="flex items-center gap-2 rounded-xl bg-amber-100 p-3">
            <img className="size-12" src={goldenApple.src} alt="" />
            <div>
              <h3>レアアイテム ・ 黄金のりんご</h3>
              <p>秋とうらでときどき出現！ 3,000点と<Coin />5枚。図鑑の5品種とは別の特別なアイテムだよ。</p>
            </div>
          </div>
        </>
      ) : tab === 1 ? (
        <BugBookPage book={bugBook} />
      ) : tab === 2 ? (
        <>
          <h3 className="text-base text-indigo-900">
            ボス図鑑　{bosses.filter((b) => b.earned).length} / 8
          </h3>
          <p>通常ステージでたおすと攻略のコツが読めるよ。</p>
          <p className="rounded-xl bg-amber-50 p-2">ボスの姿や技はゲームの中のお話だよ。実際のりんご畑では、フクロウは木の根をかじるネズミを捕まえてくれるんだ。</p>
          {bosses.map((b) => {
            const [move, tip] = tactics[b.key as keyof typeof tactics];
            return (
              <article
                className="rounded-xl border border-indigo-100 bg-indigo-50 p-2 flex gap-2 items-center"
                key={b.key}
              >
                <img
                  className={'size-14 ' + (b.earned ? '' : 'brightness-0 opacity-30')}
                  alt=""
                  src={b.icon}
                />
                <div>
                  <h4 className="text-sm text-indigo-950">{b.title}</h4>
                  {b.earned ? (
                    <>
                      <p className="text-indigo-700">{move}</p>
                      <p className="mt-1 leading-relaxed">{tip}</p>
                    </>
                  ) : (
                    <p>{b.task}で解放</p>
                  )}
                </div>
              </article>
            );
          })}
        </>
      ) : (
        <>
          <header className="flex items-center gap-2 bg-gradient-to-r from-sky-100 to-emerald-50 pt-2 px-2 rounded-xl">
            <img src={terubo} alt="ファムロボくん" className="size-20 shrink-0" />
            <div>
              <p className="text-teal-800">ファムロボくんの農園教室</p>
              <h3 className="text-base">{tab === 3 ? 'りんご畑の1年' : '農業で働くドローン'}</h3>
            </div>
          </header>
          {tab === 3 && (
            <aside className="rounded-xl bg-amber-50 p-3 leading-relaxed space-y-1">
              <h4 className="text-amber-900 text-sm">りんご畑の小さな味方</h4>
              <p>🐝 ミツバチの働きバチは、花粉を運んで受粉を手伝うよ。女王バチは巣で卵を産むんだ。</p>
              <p>🐞 ナナホシテントウは、幼虫も成虫も、新しい芽や葉から汁を吸うアブラムシを食べてくれるよ。</p>
            </aside>
          )}
          {tab === 3 && (
            <aside className="rounded-xl bg-emerald-50 p-3 leading-relaxed space-y-1">
              <h4 className="text-emerald-900 text-sm">木のどこを見回る？</h4>
              <p>🌿 葉の裏には、汁を吸う小さなハダニがいることがあるよ。くるっと巻いた葉の中にはハマキムシがかくれているかも。</p>
              <p>🌳 幹の根元に木くずがあったら、カミキリムシの幼虫が中をかじっているかもしれないよ。</p>
              <p>🍎 夜になると、アケビコノハというガが熟したりんごの汁を吸いに来ることがあるよ。</p>
            </aside>
          )}
          {tab === 3
            ? seasons.map(([season, title, desc], i) => (
                <article key={season} className="rounded-xl border p-2 border-emerald-100">
                  <OrchardScene season={i} />
                  <h4 className="text-emerald-800 text-sm my-1">
                    {season} ・ {title}
                  </h4>
                  <p className="leading-relaxed">{desc}</p>
                </article>
              ))
            : jobs.map(([title, desc], i) => (
                <article key={title} className="rounded-xl border p-3 border-sky-200 bg-sky-50">
                  <h4 className="text-sky-900 text-sm mb-1">
                    {i + 1}. {title}
                  </h4>
                  <p className="leading-relaxed">{desc}</p>
                </article>
              ))}
        </>
      )}
    </section>
  );
}

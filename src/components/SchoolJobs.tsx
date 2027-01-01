import { useMemo, useRef, useState, type FC, type PointerEvent } from 'react';
import { appleSprite, apples } from '../apples';
import { bugEntries, pagesOpen } from '../bugBook';
import { patrolRound, plants, shuffle, type Job } from '../school';
import { soundManager } from '../sound';
import type { AppleVariety } from '../types';
import { extraViews } from './SchoolGames';
import { BugImage, HintButton, Flower, FRUIT, Image, LEAF, scenePoint, Scene, Tap, YoungFruit, type JobProps } from './schoolParts';

const keep = [
  'M160 176Q110 164 46 122', 'M160 176Q212 164 276 122', 'M160 138Q122 104 84 46', 'M160 138Q198 104 238 46',
];
const layouts = [
  [['M108 158Q96 116 124 66', '重なる枝'], ['M212 158Q224 116 198 66', '重なる枝'], ['M160 130Q148 86 166 30', '内がわの枝'],
    ['M66 134Q76 96 128 104', '重なる枝'], ['M256 134Q244 96 194 104', '重なる枝']],
  [['M84 146Q62 104 78 68Q86 84 112 74', '重なる枝'], ['M236 146Q262 108 222 56', '重なる枝'], ['M152 130Q134 84 148 34', '内がわの枝'],
    ['M168 130Q188 84 174 34', '内がわの枝'], ['M120 162Q150 132 108 82', '重なる枝']],
  [['M100 156Q130 128 92 58', '重なる枝'], ['M224 154Q200 120 232 62', '重なる枝'], ['M118 96Q150 82 142 44', '内がわの枝'],
    ['M204 92Q176 80 178 40', '内がわの枝'], ['M62 130Q50 96 104 72', '重なる枝']],
];
const Prune: FC<JobProps> = ({ say, miss, done }) => {
  const [cut, setCut] = useState<number[]>([]);
  const crowded = useMemo(() => shuffle(layouts)[0].map(([d, why]) => ({ d, why })), []);
  return (
    <Scene sky="#c7dcf7" hill="#f5f8ff" label="冬のりんごの木">
      {[70, 160, 250].map((x, i) => (
        <path key={x} d={`M${x - 14} -20L${x + 14} -20L${x + 34} 190L${x - 34} 190Z`} fill="#ffe98a"
          opacity={0.07 + Math.max(0, cut.length - i) * 0.1} />
      ))}
      <path d="M138 232Q152 190 150 128L170 128Q168 190 184 232Z" fill="#7a4b32" />
      {keep.map((d, i) => (
        <Tap key={d} label="外へ広がる太い枝" onTap={() => miss('外へ広がる太い枝は、実をつける大事な枝。残しておこう！')}>
          <path d={d} className="school-hit" />
          <path d={d} fill="none" stroke="#7a4b32" strokeWidth="11" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#a66b46" strokeWidth="3" strokeLinecap="round" />
          {[0, 1].map(n => <circle key={n} cx={[46, 276, 84, 238][i] + (i % 2 ? -1 : 1) * n * 24}
            cy={[122, 122, 46, 46][i] + n * (i < 2 ? 15 : 34)} r="5" fill="#b9d27c" stroke="#64833a" />)}
        </Tap>
      ))}
      {crowded.map(({ d, why }, i) => !cut.includes(i) && (
        <Tap key={d} label={why} onTap={() => {
          const next = [...cut, i];
          setCut(next);
          soundManager.playCorrect();
          if (next.length === crowded.length) {
            done('光が木の内がわまで届いたよ！ 混んだ枝をへらすと、春からの日当たりがよくなるんだ。');
          } else say(`チョキン！ いいね、あと${crowded.length - next.length}本。`);
        }}>
          <path d={d} className="school-hit" />
          <path d={d} fill="none" stroke="#5b4038" strokeWidth="6" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#c19a7b" strokeWidth="1.6" strokeLinecap="round" />
        </Tap>
      ))}
    </Scene>
  );
};

const blossoms = [[56, 66], [116, 40], [184, 56], [256, 44], [272, 116], [204, 124], [132, 112], [60, 140]];
const Pollen: FC<JobProps> = ({ variety, say, miss, done }) => {
  const { partner } = plants[variety];
  const choices = useMemo(() => shuffle([variety, partner]), [variety, partner]);
  const dishes = useMemo(() => shuffle<AppleVariety>(['JONAGOLD', 'FUJI', 'ORIN']), []);
  const [chosen, setChosen] = useState(false);
  const [brush, setBrush] = useState({ x: 160, y: 205 });
  const touched = useRef(new Set<number>());
  const [count, setCount] = useState(0);
  function touch(i: number) {
    if (touched.current.has(i)) return;
    touched.current.add(i);
    setCount(touched.current.size);
    soundManager.playAppleCollect('FUJI');
    if (touched.current.size === blossoms.length) {
      done(`受粉できたよ！「${apples[partner].name}」の花粉で、「${apples[variety].name}」の実が育ち始めるよ。ミツバチやマメコバチも花粉を運ぶんだ。`);
    }
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    if (!chosen || (e.pointerType === 'mouse' && !e.buttons)) return;
    const p = scenePoint(e);
    if (!p) return;
    setBrush({ x: p.x, y: p.y });
    blossoms.forEach(([x, y], i) => { if (Math.hypot(p.x - x, p.y - y) < 26) touch(i); });
  }
  if (!chosen && variety === 'JONAGOLD') {
    return (
      <div className="school-choice" style={{ background: 'linear-gradient(#bce8ff,#a8dc8c)' }}>
        <p>顕微鏡で見ると、ほとんど芽が出ていない花粉があるよ。受粉に使えないのはどれ？</p>
        <div>
          {dishes.map(id => (
            <button type="button" key={id} onClick={() => {
              if (id !== 'JONAGOLD') return miss('この花粉は元気に芽（花粉管）をのばしているよ。芽の出ていない花粉をさがそう！');
              setChosen(true);
              soundManager.playCorrect();
              say('正解！「ジョナゴールド」の花粉は受粉に使えないんだ。「ふじ」の花粉で花をなぞろう！');
            }}>
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle cx="40" cy="40" r="37" fill="#eef9ff" stroke="#7ba6bd" strokeWidth="4" />
                {[[24, 24], [50, 20], [60, 42], [38, 42], [20, 50], [44, 62]].map(([x, y], i) => (
                  <g key={x}>
                    {(id !== 'JONAGOLD' || i === 3) && <path d={`M${x} ${y}q8 -8 6 6t8 6`} fill="none" stroke="#e59f1a" strokeWidth="3" strokeLinecap="round" />}
                    <circle cx={x} cy={y} r="5" fill="#ffd34d" stroke="#b97909" />
                  </g>
                ))}
              </svg>
              {apples[id].name}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (!chosen) {
    return (
      <div className="school-choice" style={{ background: 'linear-gradient(#bce8ff,#a8dc8c)' }}>
        <p>「{apples[variety].name}」の花につけるのは、どっちの花粉？</p>
        <div>
          {choices.map(id => (
            <button type="button" key={id} onClick={() => {
              if (id === variety) miss('同じ品種どうしの花粉では、実がつきにくいよ。別の品種をえらんでみよう！');
              else {
                setChosen(true);
                soundManager.playCorrect();
                say('正解！ 花粉のついた綿の棒で、花をなぞろう！');
              }
            }}>
              <img src={appleSprite(id).src} alt="" />
              {apples[id].name}の花粉
              <small>{id === variety ? '同じ品種' : '別の品種'}</small>
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <Scene sky="#bce8ff" hill="#9ad47c" label="春のりんごの花" onPointerDown={move} onPointerMove={move}>
      <path d="M-20 170Q70 90 160 96T340 70M90 122Q110 80 116 40M210 88Q190 70 184 56M160 96Q190 130 204 124" fill="none"
        stroke="#8a5a3c" strokeWidth="9" strokeLinecap="round" />
      {blossoms.map(([x, y], i) => (
        <g key={x + '-' + y} transform={`translate(${x} ${y})`}>
          <Tap label={touched.current.has(i) ? '受粉した花' : '花'} disabled={touched.current.has(i)} onTap={() => touch(i)}>
            <circle r="26" fill={touched.current.has(i) ? '#fff3b0' : '#fff'} opacity={touched.current.has(i) ? 0.75 : 0.25} />
            <Flower on={touched.current.has(i)} />
          </Tap>
        </g>
      ))}
      <g transform={`translate(${brush.x} ${brush.y})`} pointerEvents="none">
        <path d="M4 6L26 44" stroke="#a66b46" strokeWidth="6" strokeLinecap="round" />
        <circle r="12" fill="#fff6c9" stroke="#eab308" strokeWidth="2" />
      </g>
      <text x="160" y="238" textAnchor="middle" className="school-count">{count} / {blossoms.length}</text>
    </Scene>
  );
};

const Thin: FC<JobProps> = ({ variety, say, miss, done }) => {
  const [gone, setGone] = useState<number[]>([]);
  const [second, setSecond] = useState(false);
  const [kept, setKept] = useState<number | null>(null);
  const candidates = useMemo(() => shuffle([
    { r: 1.18, hurt: false, label: '大きくて元気な実' }, { r: 0.7, hurt: false, label: '小さな実' },
    { r: 1, hurt: true, label: '傷のある実' }, { r: 0.78, hurt: false, label: '小さめの実' },
  ]), []);
  const sides = [[86, 110], [234, 110], [110, 172], [210, 172]];
  return (
    <Scene sky="#a9e4ff" hill="#7cc46c" label={second ? '4つの枝先の実' : 'ひとかたまりの小さな実'}>
      {!second ? (
        <>
          <path d="M160 -10V70" stroke="#8a5a3c" strokeWidth="12" strokeLinecap="round" />
          <path d="M160 62Q90 20 40 52Q90 80 160 62M160 62Q230 20 280 52Q230 80 160 62" fill="#4b9f4a" />
          {sides.map(([x, y], i) => !gone.includes(i) && <path key={x} d={`M160 62Q${(x + 160) / 2} 70 ${x + 6} ${y - 28}`}
            fill="none" stroke="#6b8b3a" strokeWidth="4" />)}
          {sides.map(([x, y], i) => !gone.includes(i) && (
            <g key={x} transform={`translate(${x} ${y})`}>
              <Tap label="まわりの実" onTap={() => {
                const next = [...gone, i];
                setGone(next);
                soundManager.playCorrect();
                if (next.length < 4) return say(`その調子！ まわりの実をあと${4 - next.length}こ。`);
                window.setTimeout(() => {
                  setSecond(true);
                  say('次は4つの枝先から、育てる実を1つだけ残すよ。いちばん元気な実はどれ？');
                }, 500);
              }}>
                <circle r="30" fill="transparent" />
                <YoungFruit r={0.82} />
              </Tap>
            </g>
          ))}
          <g transform="translate(160 126)">
            <Tap label="まん中の実" onTap={() => miss('まん中の実は大きく育ちやすいよ。まわりの実を取ろう！')}>
              <circle r="30" fill="transparent" />
              <YoungFruit r={1.12} />
            </Tap>
          </g>
        </>
      ) : (
        <>
          <path d="M-10 60Q160 20 330 60M44 52V92M122 40V92M200 40V92M278 52V92" stroke="#8a5a3c" strokeWidth="9" fill="none" />
          {candidates.map((c, i) => (kept === null || kept === i) && (
            <g key={c.label} transform={`translate(${44 + i * 78} 134)`}>
              <Tap label={c.label} disabled={kept !== null} onTap={() => {
                if (c.r < 1.1) return miss(c.hurt ? '傷のある実だね。もっと元気な実をさがそう！' : 'もっと大きくて元気な実があるよ！');
                setKept(i);
                soundManager.playCorrect();
                done(variety === 'FUJI'
                  ? '実を4分の1にへらしたよ。もったいない？ でも残った実に栄養が集まって、大きく育つんだ。「ふじ」は枝先の芽4つに実1つがめやす。'
                  : 'もったいない？ でも実の数をへらすと、残った実に栄養が集まって大きく育つんだ。残す数は品種や木の元気さで変わるよ。');
              }}>
                <rect x="-37" y="-46" width="74" height="88" rx="18" fill="#fff" opacity=".35" />
                <YoungFruit r={c.r} hurt={c.hurt} />
              </Tap>
            </g>
          ))}
        </>
      )}
    </Scene>
  );
};

const Patrol: FC<JobProps> = ({ bugBook, say, miss, done }) => {
  const round = useMemo(() => patrolRound(), []);
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState(false);
  const bug = round[i];
  function answer(friend: boolean) {
    const text = `${bug.name}は${bug.friend ? '味方' : '害虫'}！ ${bug.fact}`;
    if (friend === bug.friend) {
      soundManager.playCorrect();
      say('正解！ ' + text);
    } else miss('おしい！ ' + text);
    setSolved(true);
  }
  return (
    <div className="school-choice" style={{ background: 'linear-gradient(#a9e4ff,#6fbf66)' }}>
      <p>葉っぱに虫がいたよ！　{i + 1} / {round.length}</p>
      <div className="school-leaf">
        <svg viewBox="0 0 200 110" aria-hidden="true">
          <path d="M6 62Q50 -12 150 14Q186 26 196 54Q160 112 80 104Q30 98 6 62Z" fill="#3f9748" stroke="#23692f" strokeWidth="4" />
          <path d="M10 62Q100 40 190 54M60 54L84 22M60 54L80 92M110 48L136 20M110 48L132 94" stroke="#8fd07c" strokeWidth="3" fill="none" />
        </svg>
        <BugImage bug={bug} />
      </div>
      <div className="school-name">
        <b>{bug.name}</b>
        {!solved && pagesOpen(bugBook, bug.art) > 0 && <HintButton onHint={() => say(`図鑑のメモ：${bugEntries[bug.art].hint} 味方かな？ 害虫かな？`)} />}
      </div>
      <div>
        {!solved ? (
          <>
            <button type="button" onClick={() => answer(true)}>🌱 畑の味方</button>
            <button type="button" onClick={() => answer(false)}>⚠️ 害虫</button>
          </>
        ) : (
          <button type="button" className="school-next" onClick={() => {
            soundManager.playButtonClick();
            if (i + 1 < round.length) {
              setI(i + 1);
              setSolved(false);
              say('この虫は、畑の味方かな？ それとも害虫かな？');
            } else done('見回りかんりょう！ 虫をぜんぶやっつけるのではなく、味方の虫も大切にするんだよ。');
          }}>{i + 1 < round.length ? '次の葉っぱへ' : '見回りをおわる'}</button>
        )}
      </div>
    </div>
  );
};

// The first three leaves lie between the sun and the fruit.
const leaves = [[116, 96, 62], [150, 74, 20], [190, 86, -24], [52, 176, 80], [262, 74, 24], [272, 170, -70]];
const Coloring: FC<JobProps> = ({ variety, say, miss, done }) => {
  const a = apples[variety];
  const { red } = plants[variety];
  const [off, setOff] = useState<number[]>([]);
  const [turn, setTurn] = useState(0);
  const open = off.length === 3;
  if (!red) {
    const late = () => done(`そのとおり！「${a.name}」は赤くならない品種。赤く色づけるための葉つみや玉回しがいらないから、葉を残して栄養を作ってもらおう。`);
    return (
      <div className="school-choice" style={{ background: 'linear-gradient(#ffe2b0,#a9c75f)' }}>
        <p>「{a.name}」は熟しても赤くならないよ。どう育てる？</p>
        <div className="school-leaf"><img src={appleSprite(variety).src} alt={a.name} /></div>
        <div>
          <button type="button" onClick={() => miss('葉は日光をあびて、実の栄養を作っているよ。取りすぎると甘くなりにくいんだ。')}>葉をたくさん取る</button>
          <button type="button" onClick={() => { soundManager.playCorrect(); late(); }}>葉を残して見守る</button>
        </div>
      </div>
    );
  }
  return (
    <Scene sky="#ffe2b0" hill="#a9c75f" label="秋のりんご">
      <circle cx="52" cy="40" r="25" fill="#ffd43b" stroke="#fff3bf" strokeWidth="6" />
      <path d="M72 54L128 104L176 84L86 40Z" fill="#fff3a3" opacity={open ? 0.7 : 0.16} />
      <path d="M340 30Q230 20 160 66V104" stroke="#8a5a3c" strokeWidth="10" fill="none" strokeLinecap="round" />
      <g transform="translate(160 150)">
        <Tap label="りんごを回す" disabled={!open || turn >= 3} onTap={() => {
          const next = turn + 1;
          setTurn(next);
          soundManager.playCorrect();
          if (next < 3) say(`くるっ！ 反対がわにも日光が当たったよ。あと${3 - next}回。`);
          else done('ぜんたいが赤く色づいたよ！ 葉つみは早すぎたり取りすぎたりすると、甘さが下がるんだ。');
        }}>
          <g transform="scale(2.5)">
            <path d={FRUIT} fill="#c9d968" stroke="#fff" strokeWidth="1.6" />
            <path d={FRUIT} fill={a.skin} opacity={[0, 0.3, 0.65, 1][turn]} className="school-ripen" />
            <path d="M-13 -13Q-18 0 -11 12M0 -16Q-4 0 0 16M13 -13Q18 0 11 12" stroke={a.highlight} strokeWidth="1.7" fill="none"
              opacity=".75" className="school-ripen" transform={`translate(${[0, 4, -4, 0][turn]} 0)`} />
            <ellipse cx="-11" cy="-9" rx="3.5" ry="6" fill="#fff" opacity=".6" />
          </g>
          {open && turn < 3 && <path d="M-36 60Q0 82 36 60M36 60L24 58M36 60L30 72" stroke="#9a3412" strokeWidth="5" fill="none" strokeLinecap="round" />}
        </Tap>
      </g>
      {leaves.map(([x, y, angle], i) => !off.includes(i) && (
        <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <Tap label={i < 3 ? '日光をさえぎる葉' : '実にかからない葉'} onTap={() => {
            if (i >= 3) return miss('その葉は実にかかっていないよ。栄養を作ってくれるから残そう！');
            const next = [...off, i];
            setOff(next);
            soundManager.playCorrect();
            say(next.length < 3 ? `日光が少し当たったよ。かげを作る葉はあと${3 - next.length}まい。` : 'よし！ 今度は実をタップして、回しながら日光を当てよう！');
          }}>
            <circle cy="-12" r="26" fill="transparent" />
            <path d={LEAF} transform="translate(0 16) scale(1.35)" fill="#4f9a3f" stroke="#2b6a2c" strokeWidth="1.5" />
            <path d="M0 14V-36" stroke="#a5d67c" strokeWidth="2" />
          </Tap>
        </g>
      ))}
    </Scene>
  );
};

const spots = [[64, 62], [130, 44], [196, 50], [262, 74], [50, 128], [116, 110], [184, 116], [252, 140], [150, 174]];
const Harvest: FC<JobProps> = ({ variety, say, miss, done }) => {
  const ripe = useMemo(() => shuffle([1, 1, 1, 1, 1, 0, 0, 0, 0]), []);
  const [got, setGot] = useState<number[]>([]);
  return (
    <Scene sky="#ffdca8" hill="#b6c968" label="収穫をむかえた木">
      <path d="M146 250L150 150H174L182 250Z" fill="#7a4b32" />
      <path d="M26 156Q-8 110 34 70Q40 18 104 22Q160 -14 212 22Q278 16 290 70Q332 114 288 160Q250 206 190 194Q150 214 110 192Q56 206 26 156Z" fill="#4b8b41" />
      {spots.map(([x, y], i) => !got.includes(i) && (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Tap label={ripe[i] ? '色づいた実' : '青みの残る実'} onTap={() => {
            if (!ripe[i]) return miss('まだ青みが残っているよ。早くとると、おいしさが足りないんだ。もう少し待とう！');
            const next = [...got, i];
            setGot(next);
            soundManager.playCorrect();
            if (next.length === 5) done('大収穫！ ' + plants[variety].harvest);
            else say(`色づいた実を、そっともぎとったよ。あと${5 - next.length}こ。`);
          }}>
            <circle r="30" fill="transparent" />
            {ripe[i] ? <Image src={appleSprite(variety).src} x={0} y={0} size={54} />
              : <g transform="scale(.8)"><path d="M0 -16Q1 -26 7 -32" stroke="#5b3a24" strokeWidth="4" fill="none" />
                <path d={FRUIT} fill="#86b04a" stroke="#dcebb5" strokeWidth="2.5" /><ellipse cx="-9" cy="-7" rx="4" ry="6" fill="#fff" opacity=".4" /></g>}
          </Tap>
        </g>
      ))}
    </Scene>
  );
};

export const views: Record<Job, FC<JobProps>> = {
  ...extraViews,
  prune: Prune, pollen: Pollen, thin: Thin, patrol: Patrol, color: Coloring, harvest: Harvest,
};
const openings: Record<Job, string> = {
  prune: '重なった細い枝と、内がわの混んだ枝を5本切ろう。外へ広がる太い枝は残してね！',
  snow: '雪の重みで枝が折れそう！ つもった枝をタップして、折れる前に雪を落とそう！',
  pollen: '花粉がつくと実が育つよ。まず花粉をえらぼう！',
  bee: 'ハチになって飛ぼう！ 黄色い花で花粉をもらい、ピンクの花へ運んでね。雨雲に注意！',
  thin: '1か所にたくさん実がついたね。まん中の1つを残して、まわりの実をタップ！',
  race: 'いちばん大きくて元気な実を1つだけ残して、ほかの実を取ろう。まん中とはかぎらないよ！',
  bag: '実を守る袋をかけるよ。傷のない、元気な実を4つえらんでタップ！',
  patrol: 'この虫は、畑の味方かな？ それとも害虫かな？',
  whack: '葉っぱから虫が顔を出すよ！ 害虫だけを10ぴき見つけよう。味方はタップしないでね！',
  clue: '畑にのこった手がかりから、だれのしわざか当てよう！',
  color: '実にかげを作っている葉だけを、3まい取ろう！',
  unbag: '赤く色づける前に袋をはずすよ。まず、外がわの茶色い袋を4つタップ！',
  chart: '見本の5番と同じ色の実が、とりごろだよ。どれかな？',
  harvest: '食べごろの色になった実だけを、5こ収穫しよう！',
  drop: '「つがる」は収穫前に落ちやすいんだ。かごを左右に動かして、落ちる実を受け止めよう！',
  pluck: '実を指でおさえて、そっと上へ動かしてみよう。6こ収穫するよ！',
  sort: '傷のある実はジュースへ。傷のない実は、大きさで箱に分けよう！',
};
export function opening(job: Job, variety: AppleVariety) {
  if (job === 'pollen' && variety === 'JONAGOLD') return 'この品種の花粉には、ひみつがあるんだ。顕微鏡でしらべてみよう！';
  if (job === 'color' && !plants[variety].red) return '品種の色に合わせて、育て方を考えよう！';
  return openings[job];
}

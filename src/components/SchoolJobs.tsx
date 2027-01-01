import { useMemo, useRef, useState, type FC, type PointerEvent } from 'react';
import { appleSprite, apples } from '../apples';
import { bugEntries, pagesOpen } from '../bugBook';
import { patrolRound, plants, shuffle, type Job } from '../school';
import { soundManager } from '../sound';
import type { AppleVariety } from '../types';
import { extraViews } from './SchoolGames';
import { APPLE, Basket, basketSlot, BigLeaf, Bough, Canopy, Falling, Flower, Flying, GreenApple, Leaf, Leaves, Sparkle, Trunk, YoungFruit } from './schoolArt';
import { BugImage, Choice, HintButton, Image, scenePoint, Scene, Tap, type JobProps } from './schoolParts';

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
    <Scene season="winter" label="冬のりんごの木">
      {[70, 160, 250].map((x, i) => (
        <path key={x} d={`M${x - 14} -20L${x + 14} -20L${x + 34} 190L${x - 34} 190Z`} fill="url(#s-beam)" pointerEvents="none"
          className="school-ripen" opacity={0.05 + Math.max(0, cut.length - i) * 0.11} />
      ))}
      <Trunk snow d="M130 240Q151 204 149 128Q160 120 171 128Q169 204 192 240Z" />
      {keep.map((d, i) => (
        <Tap key={d} label="外へ広がる太い枝" onTap={() => miss('外へ広がる太い枝は、実をつける大事な枝。残しておこう！')}>
          <path d={d} className="school-hit" />
          <Bough d={d} w={11} />
          <path d={['M62 126Q76 133 92 141', 'M258 126Q244 133 228 141', 'M92 50Q100 62 110 76', 'M230 50Q222 62 212 76'][i]} stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
          {[0, 1].map(n => <circle key={n} cx={[46, 276, 84, 238][i] + (i % 2 ? -1 : 1) * n * 24}
            cy={[122, 122, 46, 46][i] + n * (i < 2 ? 15 : 34)} r="4.5" fill="#d9b08c" stroke="#3a2417" strokeWidth="2" />)}
        </Tap>
      ))}
      {crowded.map(({ d }, i) => {
        const [, x, y] = d.match(/M(\d+) (\d+)/)!;
        return cut.includes(i) && <g key={d} pointerEvents="none">
          <ellipse cx={x} cy={y} rx="5" ry="4.5" fill="#f3d6a2" stroke="#3a2417" strokeWidth="2" />
          <Falling spin={i % 2 ? 34 : -30} dx={i % 2 ? 22 : -22}><Bough d={d} w={6} tone="young" /></Falling>
        </g>;
      })}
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
          <Bough d={d} w={6} tone="young" />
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
      <Choice season="spring">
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
      </Choice>
    );
  }
  if (!chosen) {
    return (
      <Choice season="spring">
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
      </Choice>
    );
  }
  return (
    <Scene season="spring" label="春のりんごの花" onPointerDown={move} onPointerMove={move}>
      <Bough w={9} d="M-200 210L-20 170Q70 90 160 96T340 70L520 40M90 122Q110 80 116 40M210 88Q190 70 184 56M160 96Q190 130 204 124" />
      <Leaves at={[[30, 118, -40], [86, 100, -70], [148, 92, 150], [232, 78, 20], [166, 64, -60], [300, 78, 150], [224, 100, 120]]} />
      {blossoms.map(([x, y], i) => (
        <g key={x + '-' + y} transform={`translate(${x} ${y})`}>
          <Tap label={touched.current.has(i) ? '受粉した花' : '花'} disabled={touched.current.has(i)} onTap={() => touch(i)}>
            <circle r="27" fill={touched.current.has(i) ? '#fff3b0' : '#fff'} opacity={touched.current.has(i) ? 0.55 : 0.4} />
            <Flower fruit on={touched.current.has(i)} />
          </Tap>
        </g>
      ))}
      <g transform={`translate(${brush.x} ${brush.y})`} pointerEvents="none">
        <Bough d="M4 6L26 44" w={4} tone="young" />
        <path d="M-12 1Q-14 -11 -3 -12Q7 -15 12 -5Q16 6 5 11Q-7 15 -12 1Z" fill="#fffbe6" stroke="#c98a06" strokeWidth="2" />
        {[[-5, -5], [3, -7], [6, 1], [-3, 4], [2, 7]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill="#ffc21c" />)}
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
    <Scene season="summer" label={second ? '4つの枝先の実' : 'ひとかたまりの小さな実'}>
      {!second ? (
        <>
          <Bough d="M160 -400V58" w={12} />
          <Leaves at={[[150, 62, -74, 1.9], [170, 62, 74, 1.9], [156, 50, -38, 1.2], [164, 50, 38, 1.2]]} />
          {sides.map(([x, y], i) => !gone.includes(i) && <path key={x} d={`M160 62Q${(x + 160) / 2} 70 ${x + 6} ${y - 28}`}
            fill="none" stroke="#6b8b3a" strokeWidth="4" />)}
          <path d="M160 60Q163 74 166 88" stroke="#6b8b3a" strokeWidth="5" strokeLinecap="round" />
          {sides.map(([x, y], i) => gone.includes(i) && <g key={x} transform={`translate(${x} ${y})`}><Falling spin={i % 2 ? 80 : -80}><YoungFruit r={0.82} /></Falling></g>)}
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
                }, 1000);
              }}>
                <circle r="30" fill="transparent" />
                <YoungFruit r={0.82} />
              </Tap>
            </g>
          ))}
          <g transform="translate(160 126)">
            <Tap label="まん中の実" onTap={() => miss('まん中の実は大きく育ちやすいよ。まわりの実を取ろう！')}>
              <circle r="30" fill="transparent" />
              <YoungFruit r={1.12 + gone.length * 0.13} />
              {gone.length === 4 && <Sparkle />}
            </Tap>
          </g>
        </>
      ) : (
        <>
          <Bough d="M-170 88L-10 60Q160 20 330 60L490 88M44 52V92M122 40V92M200 40V92M278 52V92" w={9} />
          <Leaves at={[44, 122, 200, 278].flatMap(x => [[x - 3, 90, -62, 0.9], [x + 3, 90, 62, 0.9]])} />
          {kept !== null && candidates.map((c, i) => i !== kept && <g key={c.label} transform={`translate(${44 + i * 78} 134)`}><Falling spin={i % 2 ? 80 : -80}><YoungFruit r={c.r} hurt={c.hurt} /></Falling></g>)}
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
                <rect x="-37" y="-46" width="74" height="88" rx="18" fill="#fff" opacity=".4" />
                <YoungFruit r={kept === i ? 1.45 : c.r} hurt={c.hurt} />
                {kept === i && <Sparkle />}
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
    <Choice season="summer">
      <p>葉っぱに虫がいたよ！　{i + 1} / {round.length}</p>
      <div className="school-leaf">
        <svg viewBox="-8 0 208 112" aria-hidden="true"><BigLeaf /></svg>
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
    </Choice>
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
      <Choice season="autumn">
        <p>「{a.name}」は熟しても赤くならないよ。どう育てる？</p>
        <div className="school-leaf"><img src={appleSprite(variety).src} alt={a.name} /></div>
        <div>
          <button type="button" onClick={() => miss('葉は日光をあびて、実の栄養を作っているよ。取りすぎると甘くなりにくいんだ。')}>葉をたくさん取る</button>
          <button type="button" onClick={() => { soundManager.playCorrect(); late(); }}>葉を残して見守る</button>
        </div>
      </Choice>
    );
  }
  return (
    <Scene season="autumn" sun={false} label="秋のりんご">
      <g transform="translate(52 40)" pointerEvents="none">
        {Array.from({ length: 10 }, (_, i) => <path key={i} d="M-5 -29L0 -41L5 -29Z" transform={`rotate(${i * 36})`} fill="#ffb81c" stroke="#b96a00" strokeWidth="1.5" />)}
        <circle r="25" fill="#ffd93b" stroke="#b96a00" strokeWidth="2.5" /><ellipse cx="-8" cy="-10" rx="8" ry="5" fill="#fff8c9" opacity=".8" />
      </g>
      <path d="M72 62L112 138L196 104L86 46Z" fill="url(#s-beam)" opacity={0.18 + off.length * 0.2} className="school-ripen" pointerEvents="none" />
      <Bough d="M520 20L340 30Q230 20 160 66V104" w={10} />
      <Leaves gold at={[[300, 26, 30], [226, 36, 160], [318, 30, 160]]} />
      <g transform="translate(160 150)">
        <Tap label="りんごを回す" disabled={!open || turn >= 3} onTap={() => {
          const next = turn + 1;
          setTurn(next);
          soundManager.playCorrect();
          if (next < 3) say(`くるっ！ 反対がわにも日光が当たったよ。あと${3 - next}回。`);
          else done('ぜんたいが赤く色づいたよ！ 葉つみは早すぎたり取りすぎたりすると、甘さが下がるんだ。');
        }}>
          <g transform="scale(2.5)">
            <radialGradient id="s-skin" cx=".36" cy=".3" r=".8"><stop stopColor={a.highlight} /><stop offset=".5" stopColor={a.skin} /><stop offset="1" stopColor={a.shade} /></radialGradient>
            <path d="M0 -16Q1 -24 0 -30" stroke="#3a2417" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d={APPLE} fill="#d5e27a" stroke="#3a2417" strokeWidth="1.8" />
            <path d={APPLE} fill="url(#s-skin)" opacity={[0.08, 0.38, 0.7, 1][turn]} className="school-ripen" />
            <path d="M-13 -13Q-18 0 -11 12M0 -16Q-4 0 0 16M13 -13Q18 0 11 12" stroke={a.highlight} strokeWidth="1.7" fill="none"
              opacity=".75" className="school-ripen" transform={`translate(${[0, 4, -4, 0][turn]} 0)`} />
            <ellipse cx="-11" cy="-9" rx="3.5" ry="6" fill="#fff" opacity=".6" />
          </g>
          {open && turn < 3 && <path d="M-36 60Q0 82 36 60M36 60L24 58M36 60L30 72" stroke="#9a3412" strokeWidth="5" fill="none" strokeLinecap="round" />}
          {turn === 3 && <g transform="scale(2.4)"><Sparkle /></g>}
        </Tap>
      </g>
      {leaves.map(([x, y, angle], i) => off.includes(i) && <g key={x} transform={`translate(${x} ${y})`}><Falling spin={120}><g transform={`rotate(${angle}) translate(0 16) scale(1.35)`}><Leaf /></g></Falling></g>)}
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
            <g transform="translate(0 16) scale(1.35)"><Leaf /></g>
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
    <Scene season="autumn" label="収穫をむかえた木">
      <Trunk d="M134 246Q150 212 149 150H173Q172 212 190 246Z" />
      <Canopy d="M26 156Q-8 110 34 70Q40 18 104 22Q160 -14 212 22Q278 16 290 70Q332 114 288 160Q250 206 190 194Q150 214 110 192Q56 206 26 156Z" />
      <g transform="translate(252 214)"><Basket>
        {got.map((i, n) => { const [x, y] = basketSlot(n); return <Flying key={i} fx={spots[i][0] - 252 - x} fy={spots[i][1] - 214 - y}><Image src={appleSprite(variety).src} x={x} y={y} size={34} /></Flying>; })}
      </Basket></g>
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
              : <g transform="scale(.8)"><GreenApple /></g>}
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

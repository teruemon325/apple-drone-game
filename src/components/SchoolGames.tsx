// Jobs that give each apple variety a lesson of its own.
import { useMemo, useRef, useState, type FC, type PointerEvent } from 'react';
import { appleSprite, apples } from '../apples';
import { pagesOpen } from '../bugBook';
import { bugs, clues, shuffle, type Job } from '../school';
import { soundManager } from '../sound';
import {
  BugImage, bugSource, Choice, HintButton, Image, scenePoint, Scene, StartGate, Tap, useLoop, type JobProps,
} from './schoolParts';
import { APPLE, Basket, basketSlot, BigLeaf, Bough, Canopy, Falling, Flower, Flying, INK, Leaves, PaperBag, Sparkle, Trunk, YoungFruit } from './schoolArt';

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

// --- Winter: shake off the snow before a branch gives way.
const boughs = [[40, 118], [88, 62], [160, 34], [232, 62], [280, 118]];
const SNOW_MS = 16000;
const Snow: FC<JobProps> = ({ say, miss, done }) => {
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const load = useRef(boughs.map((_, i) => 0.1 + ((i * 3) % 5) * 0.12));
  const rate = useRef(shuffle([0.15, 0.18, 0.21, 0.24, 0.27]));
  const time = useRef(0);
  const shaken = useRef<{ id: number; i: number }[]>([]);
  const [, draw] = useState(0);
  useLoop(started && !over, ms => {
    time.current += ms;
    load.current = load.current.map((n, i) => {
      const next = n + rate.current[i] * (1 + time.current / SNOW_MS * 0.45) * ms / 1000;
      if (next < 1) return next;
      miss('あっ、重みで枝が折れそう！ 雪が多い枝から落とそう！');
      return 0;
    });
    if (time.current >= SNOW_MS) {
      setOver(true);
      done('木を守れたよ！ 枝の雪は、新しくて軽いうちに、早めに落とすのがコツなんだ。');
    }
    draw(n => n + 1);
  });
  return (
    <>
      <Scene season="winter" label="雪のつもる木">
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} cx={(i * 53 + 17) % 320} cy={(i * 41 + time.current * (0.03 + (i % 4) * 0.008)) % 240} r="3" fill="#fff" />
        ))}
        <Trunk snow d="M130 240Q151 204 149 128Q160 118 171 128Q169 204 192 240Z" />
        {shaken.current.map(s => <g key={s.id} transform={`translate(${boughs[s.i][0]} ${boughs[s.i][1]})`}><Falling spin={12} dx={6}><path d="M-32 4Q-28 -24 -6 -20Q12 -32 30 -8Q38 8 20 9Q-4 14 -32 4Z" fill="url(#s-snow)" stroke="#8fb0d6" strokeWidth="2" /></Falling></g>)}
        {boughs.map(([x, y], i) => {
          const n = load.current[i];
          const dip = n * 26;
          return (
            <Tap key={x} label={`雪のつもった枝${i + 1}`} onTap={() => {
              if (!started || over) return;
              if (load.current[i] < 0.25) return say('まだ雪が少ないよ。たくさんつもった枝から落とそう！', 'hint');
              load.current[i] = 0;
              shaken.current = [...shaken.current.slice(-4), { id: time.current, i }];
              soundManager.playCorrect();
              say('ドサッ！ 枝が軽くなったよ。');
              draw(v => v + 1);
            }}>
              <circle cx={x} cy={y + dip} r="34" fill="transparent" />
              <Bough d={`M160 ${150 - (i === 2 ? 20 : 0)}Q${(x + 160) / 2} ${(y + 150) / 2 - 8} ${x} ${y + dip}`} w={10} tone={n > 0.72 ? 'strain' : 'old'} />
              <g transform={`translate(${x} ${y + dip - 4}) scale(${0.3 + n * 0.75} ${0.2 + n * 0.95})`}>
                <path d="M-36 4Q-40 -8 -26 -12Q-20 -32 -2 -24Q14 -38 24 -16Q40 -14 36 3Q20 11 0 6Q-20 12 -36 4Z" fill="url(#s-snow)"
                  stroke={n > 0.72 ? '#ef4444' : '#7fa3cc'} strokeWidth={n > 0.72 ? 3.5 : 2.5} vectorEffect="non-scaling-stroke" />
                <path d="M-22 -8Q-14 -22 -3 -17" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>
            </Tap>
          );
        })}
        <rect x="90" y="238" width="140" height="7" rx="3.5" fill="#cbd5e1" />
        <rect x="90" y="238" width={140 * Math.max(0, 1 - time.current / SNOW_MS)} height="7" rx="3.5" fill="#0ea5e9" />
      </Scene>
      {!started && <StartGate onStart={() => setStarted(true)} />}
    </>
  );
};

// --- Spring: carry pollen as a bee.
const sources = [[36, 70], [36, 160]];
const Bee: FC<JobProps> = ({ say, miss, done }) => {
  const targets = useMemo(() => shuffle([[150, 48], [205, 92], [150, 134], [212, 168], [270, 52], [282, 126], [118, 190], [262, 206]]).slice(0, 6), []);
  const [bee, setBee] = useState({ x: 76, y: 116 });
  const load = useRef(0);
  const found = useRef(new Set<number>());
  const cloud = useRef({ x: 104, y: 40, vy: 46, wet: 0 });
  const [, draw] = useState(0);
  const over = found.current.size === targets.length;
  function visit(x: number, y: number) {
    if (found.current.size === targets.length) return;
    setBee({ x, y });
    if (load.current < 3 && sources.some(([a, b]) => Math.hypot(x - a, y - b) < 28)) {
      load.current = 3;
      soundManager.playAppleCollect('FUJI');
      say('花粉を3つもらったよ！ 別の品種のピンクの花へ運ぼう。');
    }
    targets.forEach(([a, b], i) => {
      if (!load.current || found.current.has(i) || Math.hypot(x - a, y - b) > 26) return;
      load.current--;
      found.current.add(i);
      soundManager.playCorrect();
      if (found.current.size === targets.length) {
        done('ぜんぶの花に届いたよ！ りんご畑では、ミツバチやマメコバチが受粉を手伝ってくれるんだ。');
      } else if (!load.current) say('花粉がなくなったよ。黄色い花へ、もらいに戻ろう！', 'hint');
    });
  }
  useLoop(!over, ms => {
    const c = cloud.current;
    c.y += c.vy * ms / 1000;
    if (c.y > 196) c.vy = -Math.abs(c.vy);
    if (c.y < 34) c.vy = Math.abs(c.vy);
    c.wet = Math.max(0, c.wet - ms);
    if (!c.wet && Math.abs(bee.x - c.x) < 24 && Math.abs(bee.y - c.y) < 28) {
      c.wet = 1600;
      load.current = 0;
      miss('雨雲にぶつかって、花粉が落ちちゃった！ 雲が通りすぎてから飛ぼう。');
    }
    draw(n => n + 1);
  });
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && !e.buttons) return;
    const p = scenePoint(e);
    if (p) visit(Math.max(10, Math.min(310, p.x)), Math.max(10, Math.min(240, p.y)));
  };
  const c = cloud.current;
  return (
    <Scene season="spring" label="ハチが飛ぶ春の畑" onPointerDown={move} onPointerMove={move}>
      <Bough d="M500 130L330 74Q240 20 140 52M500 130L330 138Q240 150 138 134M500 210L330 214Q230 216 112 188" w={6} />
      <rect x="-4" y="26" width="76" height="180" rx="26" fill="#fff7cf" opacity=".75" />
      {sources.map(([x, y]) => (
        <g key={y} transform={`translate(${x} ${y}) scale(1.3)`}>
          <Tap label="花粉をもらう花" onTap={() => visit(x, y)}><circle r="23" fill="#fde047" opacity=".85" stroke="#c98a06" strokeWidth="1.5" strokeDasharray="4 3" /><Flower on /></Tap>
        </g>
      ))}
      {targets.map(([x, y], i) => (
        <g key={x + '-' + y} transform={`translate(${x} ${y})`}>
          <Tap label={found.current.has(i) ? '受粉した花' : '花粉を届ける花'} disabled={found.current.has(i)} onTap={() => visit(x, y)}>
            <circle r="26" fill={found.current.has(i) ? '#fff3b0' : '#f472b6'} opacity=".5" /><Flower fruit on={found.current.has(i)} />
          </Tap>
        </g>
      ))}
      <g transform={`translate(${c.x} ${c.y})`} pointerEvents="none">
        <path d="M-12 14l-4 12M0 14l-4 12M12 14l-4 12" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
        <path d="M-22 12a10 10 0 0 1 2-20a14 14 0 0 1 26-4a12 12 0 0 1 16 12a8 8 0 0 1-2 12Z" fill="#71839c" stroke="#26344a" strokeWidth="2.5" />
        <path d="M-17 -4a11 11 0 0 1 19 -6" stroke="#c6d3e3" strokeWidth="3.5" strokeLinecap="round" fill="none" /><path d="M-9 1l6 2M10 1l-6 2M-3 9q3 -3 6 0" stroke="#26344a" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
      <g transform={`translate(${bee.x} ${bee.y})`} pointerEvents="none" opacity={c.wet ? 0.5 : 1}>
        <image href={bugSource('bee')} x="-21" y="-21" width="42" height="42" />
        {Array.from({ length: load.current }, (_, i) => <circle key={i} cx={-10 + i * 10} cy="22" r="5" fill="#facc15" stroke="#a16207" />)}
      </g>
      <text x="160" y="244" textAnchor="middle" className="school-count">{found.current.size} / {targets.length}</text>
    </Scene>
  );
};

// --- Early summer: the best fruit is not always in the middle.
const places = [[160, 126], [84, 92], [236, 92], [106, 176], [214, 176]];
function cluster(best: number) {
  const rest = shuffle([{ r: 0.68, hurt: false }, { r: 0.8, hurt: false }, { r: 1, hurt: true }, { r: 0.74, hurt: false }]);
  return places.map((_, i) => (i === best ? { r: 1.2, hurt: false } : rest.pop()!));
}
const Race: FC<JobProps> = ({ say, miss, done }) => {
  const rounds = useMemo(() => shuffle([0, 1 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 5)]).map(best => ({ best, fruit: cluster(best) })), []);
  const [n, setN] = useState(0);
  const [gone, setGone] = useState<number[]>([]);
  const { best, fruit } = rounds[n];
  return (
    <Scene season="summer" label={`${n + 1}つめの実のかたまり`}>
      <Bough d="M160 -400V48" w={12} />
      <Leaves at={[[150, 52, -76, 1.8], [170, 52, 76, 1.8], [156, 42, -40, 1.2], [164, 42, 40, 1.2]]} />
      {places.map(([x, y], i) => gone.includes(i) && <g key={`${n}-${i}-off`} transform={`translate(${x} ${y})`}><Falling spin={i % 2 ? 80 : -80}><YoungFruit {...fruit[i]} /></Falling></g>)}
      {places.map(([x, y], i) => !gone.includes(i) && (
        <g key={`${n}-${i}`}>
          <path d={`M160 50Q${(x + 160) / 2} 60 ${x + 5} ${y - 28}`} fill="none" stroke="#6b8b3a" strokeWidth="4" />
          <g transform={`translate(${x} ${y})`}>
            <Tap label={i === best ? 'いちばん元気な実' : fruit[i].hurt ? '傷のある実' : '小さな実'} disabled={gone.length === 4} onTap={() => {
              if (i === best) return miss('それがいちばん大きくて元気な実だよ。残しておこう！');
              const next = [...gone, i];
              setGone(next);
              soundManager.playCorrect();
              if (next.length < 4) return;
              if (n === 2) return done('3つのかたまりで、いちばんの実を残せたね！ ふつうはまん中の実を残すけど、形や大きさが悪いときは、まわりの実を残すこともあるよ。');
              window.setTimeout(() => {
                setN(n + 1);
                setGone([]);
                say(`いい目をしているね！ 次のかたまりだよ。あと${2 - n}つ。`);
              }, 1100);
            }}>
              <circle r="32" fill="transparent" />
              <YoungFruit {...fruit[i]} r={fruit[i].r + (i === best ? gone.length * 0.09 : 0)} />
              {i === best && gone.length === 4 && <Sparkle />}
            </Tap>
          </g>
        </g>
      ))}
      <text x="160" y="240" textAnchor="middle" className="school-count">{n + 1} / 3</text>
    </Scene>
  );
};

const bagSpots = [[58, 82], [160, 82], [262, 82], [58, 172], [160, 172], [262, 172]];
const Bag: FC<JobProps> = ({ say, miss, done }) => {
  const hurt = useMemo(() => shuffle([true, true, false, false, false, false]), []);
  const [on, setOn] = useState<number[]>([]);
  return (
    <Scene season="summer" label="袋をかける前の実">
      <Bough d="M-170 64L-10 36Q160 14 330 36L490 64M-170 154L-10 126Q160 110 330 126L490 154" w={9} />
      <path d="M62 34V54M162 28V54M264 32V54M62 124V146M164 120V146M264 122V146" stroke="#7fae3e" strokeWidth="4" />
      <Leaves at={bagSpots.flatMap(([x, y], i) => [[x - 2, y - 40, i % 2 ? -66 : -50, 0.85], [x + 8, y - 40, i % 2 ? 48 : 68, 0.85]])} />
      {bagSpots.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Tap label={on.includes(i) ? '袋をかけた実' : hurt[i] ? '傷のある実' : '元気な実'} disabled={on.includes(i)} onTap={() => {
            if (hurt[i]) return miss('よく見ると傷があるよ。傷のない実にだけ袋をかけよう！');
            const next = [...on, i];
            setOn(next);
            soundManager.playCorrect();
            if (next.length === 4) done('袋かけかんりょう！ 外と内の二重の袋で、日光をさえぎって育てるよ。秋に袋をはずすと、きれいに色づくんだ。');
            else say(`ふわっ！ あと${4 - next.length}まい。`);
          }}>
            <circle r="36" fill="transparent" />
            <YoungFruit hurt={hurt[i]} r={0.95} />
            {on.includes(i) && <PaperBag />}
          </Tap>
        </g>
      ))}
    </Scene>
  );
};

// --- Summer: two more ways to get to know the insects.
const leafSpots = [[58, 64], [160, 54], [262, 64], [58, 164], [160, 174], [262, 164]];
const Whack: FC<JobProps> = ({ say, miss, done }) => {
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const shown = useRef<{ id: number; spot: number; bug: (typeof bugs)[number]; left: number }[]>([]);
  const wait = useRef(0);
  const serial = useRef(0);
  const [, draw] = useState(0);
  useLoop(started && count < 10, ms => {
    shown.current = shown.current.map(s => ({ ...s, left: s.left - ms })).filter(s => s.left > 0);
    wait.current -= ms;
    if (wait.current <= 0) {
      const free = leafSpots.map((_, i) => i).filter(i => !shown.current.some(s => s.spot === i));
      if (free.length > 2) {
        const friend = serial.current % 3 === 2;
        shown.current.push({ id: serial.current++, spot: pick(free), bug: pick(bugs.filter(b => b.friend === friend)), left: 1900 });
      }
      wait.current = 620;
    }
    draw(n => n + 1);
  });
  return (
    <>
      <Scene season="summer" label="虫がかくれている葉">
        {leafSpots.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y + 6}) scale(${i % 2 ? -0.5 : 0.5} .58) translate(-100 -55)`}><BigLeaf /></g>
        ))}
        {shown.current.map(s => {
          const [x, y] = leafSpots[s.spot];
          const pop = Math.min(1, (1900 - s.left) / 160, s.left / 160);
          return (
            <g key={s.id} transform={`translate(${x} ${y}) scale(${Math.max(0.05, pop)})`}>
              <Tap label={s.bug.name} onTap={() => {
                shown.current = shown.current.filter(v => v !== s);
                if (s.bug.friend) return miss(`${s.bug.name}は味方だよ！ ${s.bug.fact}`);
                soundManager.playCorrect();
                setCount(count + 1);
                if (count + 1 === 10) done('見回りかんりょう！ 味方の虫をのこすと、害虫がふえすぎるのをおさえてくれるんだ。');
                else say(`${s.bug.name}を見つけた！ ${s.bug.fact}`);
              }}>
                <circle r="38" fill="transparent" />
                <image href={bugSource(s.bug.art)} x="-31" y="-31" width="62" height="62" />
              </Tap>
            </g>
          );
        })}
        <text x="160" y="244" textAnchor="middle" className="school-count">{count} / 10ぴき</text>
      </Scene>
      {!started && <StartGate onStart={() => setStarted(true)} />}
    </>
  );
};

const Clue: FC<JobProps> = ({ bugBook, say, miss, done }) => {
  const rounds = useMemo(() => shuffle(clues).slice(0, 5).map(clue => ({
    ...clue, choices: shuffle([clue, ...shuffle(clues.filter(c => c.art !== clue.art)).slice(0, 2)]).map(c => bugs.find(b => b.art === c.art)!),
  })), []);
  const [n, setN] = useState(0);
  const [solved, setSolved] = useState(false);
  const [ruledOut, setRuledOut] = useState<string>();
  const round = rounds[n];
  return (
    <Choice season="summer">
      <p><small>手がかり {n + 1} / {rounds.length}</small>
        {!solved && !ruledOut && pagesOpen(bugBook, round.art) > 1 && <HintButton onHint={() => {
          const wrong = round.choices.find(bug => bug.art !== round.art)!;
          setRuledOut(wrong.art);
          say(`図鑑でしらべると、${wrong.name}ではなさそう。のこりは2ひき！`);
        }} />}<br /><span className="text-xl">{round.icon}</span> {round.text}</p>
      <div>
        {round.choices.filter(bug => (!solved || bug.art === round.art) && bug.art !== ruledOut).map(bug => (
          <button type="button" key={bug.art} className="school-suspect" onClick={() => {
            if (solved) return;
            if (bug.art !== round.art) return miss(`${bug.name}ではなさそう。${bug.fact}`);
            soundManager.playCorrect();
            setSolved(true);
            say(`名推理！ ${bug.name}だね。${bug.fact}`);
          }}>
            <BugImage bug={bug} />{bug.name}
          </button>
        ))}
        {solved && <button type="button" className="school-next" onClick={() => {
        soundManager.playButtonClick();
        if (n + 1 === rounds.length) return done('ぜんぶ解決！ 農家さんも、葉や幹の小さな変化を見のがさないように見回っているよ。');
        setN(n + 1);
        setSolved(false);
        setRuledOut(undefined);
        say('次の手がかりだよ。だれのしわざかな？');
      }}>{n + 1 < rounds.length ? '次の手がかりへ' : '報告する'}</button>}
      </div>
    </Choice>
  );
};

// --- Autumn: two-layer bags, and the colour chart for yellow apples.
const Unbag: FC<JobProps> = ({ variety, say, miss, done }) => {
  const [off, setOff] = useState<number[]>([]);
  const [phase, setPhase] = useState<'outer' | 'wait' | 'hour' | 'inner'>('outer');
  const layer = phase === 'inner' ? 'inner' : 'outer';
  if (phase === 'wait' || phase === 'hour') {
    const waiting = phase === 'wait';
    const options = waiting
      ? [['すぐに内がわも取る', false], ['3〜5日、外になれさせる', true]] as const
      : [['日が高い日中', true], ['ひんやりした早朝', false]] as const;
    return (
      <Choice season="autumn">
        <p>{waiting ? '赤い内がわの袋が見えたよ。次はどうする？' : '数日たったよ。内がわの袋は、いつ取るのがいい？'}</p>
        <svg viewBox="-60 -50 120 90" width="130"><PaperBag inner /></svg>
        <div>
          {options.map(([text, right]) => (
            <button type="button" key={text} onClick={() => {
              if (!right) return miss(waiting ? '急に強い日光を当てると、実が日焼けしてしまうよ。少しずつならそう！' : '朝の冷えた実に急に日が当たると、日焼けしやすいよ。くもりの日か、日中がいいんだ。');
              soundManager.playCorrect();
              if (waiting) {
                setPhase('hour');
                say('そう！ 日焼けをふせぐために、少しずつ外の空気にならすんだ。');
              } else {
                setOff([]);
                setPhase('inner');
                say('正解！ さあ、赤い内がわの袋を4つタップして取ろう！');
              }
            }}>{text}</button>
          ))}
        </div>
      </Choice>
    );
  }
  return (
    <Scene season="autumn" label="袋をかけた実">
      <Bough d="M-170 64L-10 36Q160 14 330 36L490 64M-170 158L-10 130Q160 112 330 130L490 158" w={9} />
      <path d="M92 20V60M228 20V60M92 120V154M228 120V154" stroke={INK} strokeWidth="5" />
      <Leaves gold at={[[40, 36, -60], [150, 28, 40], [176, 28, 120], [290, 36, 60], [30, 128, 130], [160, 124, 60], [282, 128, 40]]} />
      {[[92, 84], [228, 84], [92, 178], [228, 178]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(1.15)`}>
          <Tap label={off.includes(i) ? '袋を取った実' : layer === 'outer' ? '外がわの袋' : '内がわの袋'} disabled={off.includes(i)} onTap={() => {
            const next = [...off, i];
            setOff(next);
            soundManager.playCorrect();
            if (next.length < 4) return say(`ぺりっ！ あと${4 - next.length}まい。`);
            if (layer === 'outer') window.setTimeout(() => { setPhase('wait'); say('外がわの袋が取れたね。ここからが大事だよ！'); }, 600);
            else done(`日光をあびて、「${apples[variety].name}」が赤く色づいていくよ！ 袋を2回に分けて取るのは、実の日焼けをふせぐためなんだ。`);
          }}>
            <circle r="36" fill="transparent" />
            {layer === 'outer' ? <PaperBag key={String(off.includes(i))} inner={off.includes(i)} />
              : off.includes(i) ? <Image src={appleSprite(variety).src} x={0} y={0} size={62} /> : <PaperBag inner />}
            {off.includes(i) && <Falling key={layer} spin={i % 2 ? 70 : -70}><PaperBag inner={layer === 'inner'} /></Falling>}
          </Tap>
        </g>
      ))}
    </Scene>
  );
};

const chartColors = ['#6f9a35', '#95b43c', '#b9c741', '#dbd352', '#ffc928'];
const Chart: FC<JobProps> = ({ say, miss, done }) => {
  // The other apples come closer to the right colour round by round.
  const rounds = useMemo(() => [[0, 1, 2, 4], [1, 2, 2, 4], [1, 2, 3, 4], [2, 3, 3, 4]].map(r => shuffle(r)), []);
  const [n, setN] = useState(0);
  return (
    <Choice season="autumn">
      <p>色の見本　<small>{n + 1} / {rounds.length}</small></p>
      <ol className="school-chart">
        {chartColors.map((color, i) => <li key={color} style={{ background: color }} data-goal={i === 4}>{i + 1}</li>)}
      </ol>
      <div className="school-chart-fruit">
        {rounds[n].map((c, i) => (
          <button type="button" key={`${n}-${i}`} aria-label={`${c + 1}番の色の実`} onClick={() => {
            if (c !== 4) return miss(`この実は見本の${c + 1}番くらい。まだ早いから、もっと黄色い実をさがそう！`);
            soundManager.playCorrect();
            if (n + 1 === rounds.length) return done('みごとな目ききだね！「シナノゴールド」は色見本で5番くらいが収穫のめやす。食べて味もたしかめて、とる日を決めるんだよ。');
            setN(n + 1);
            say('ぴったり！ 次は少しむずかしいよ。');
          }}>
            <svg viewBox="-36 -36 72 64" aria-hidden="true">
              <path d="M0 -16Q1 -26 7 -32" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d={APPLE} fill={chartColors[c]} stroke={INK} strokeWidth="2" /><path d="M21 -10Q24 8 15 16Q10 21 1 18Q20 12 21 -10Z" fill="#5a3a00" opacity=".16" />
              <ellipse cx="-10" cy="-8" rx="4" ry="7" fill="#fff" opacity=".65" transform="rotate(18 -10 -8)" />
            </svg>
          </button>
        ))}
      </div>
    </Choice>
  );
};

// --- Harvest: catch, lift or sort.
const DROPS = 12;
const Drop: FC<JobProps> = ({ variety, say, miss, done }) => {
  const [started, setStarted] = useState(false);
  const [settled, setSettled] = useState(0);
  const caught = useRef(0);
  const ended = useRef(0);
  const basket = useRef(160);
  const fruit = useRef<{ id: number; x: number; y: number; hang: number; speed: number }[]>([]);
  const made = useRef(0);
  const wait = useRef(0);
  const [, draw] = useState(0);
  useLoop(started && settled < DROPS, ms => {
    wait.current -= ms;
    if (wait.current <= 0 && made.current < DROPS) {
      const before = fruit.current.at(-1)?.x ?? 160;
      // Always reachable, never twice in the same place.
      const side = before < 90 ? 1 : before > 230 ? -1 : pick([-1, 1]);
      fruit.current.push({
        id: made.current, x: Math.max(28, Math.min(292, before + side * (50 + Math.random() * 65))), y: 62 + Math.random() * 26,
        hang: 650, speed: 92 + made.current * 5,
      });
      made.current++;
      wait.current = Math.max(780, 1250 - made.current * 40);
    }
    fruit.current = fruit.current.filter(f => {
      if (f.hang > 0) f.hang -= ms;
      else f.y += f.speed * ms / 1000;
      const hit = f.y > 200 && f.y < 226 && Math.abs(f.x - basket.current) < 40;
      if (!hit && f.y < 246) return true;
      ended.current++;
      if (hit) {
        caught.current++;
        soundManager.playCorrect();
      } else miss('ころん… 地面に落ちると傷がついちゃう。ゆれている実の下に先回りしよう！');
      if (ended.current === DROPS) done(`${caught.current}こキャッチ！「つがる」は収穫前に実が落ちやすい品種。だから農家さんは、落ちる前にとれるように気をつけているんだ。`);
      return false;
    });
    if (ended.current !== settled) setSettled(ended.current);
    draw(n => n + 1);
  });
  const follow = (e: PointerEvent<SVGSVGElement>) => {
    const p = scenePoint(e);
    if (p) basket.current = Math.max(30, Math.min(290, p.x));
  };
  return (
    <>
      <Scene season="autumn" label="実が落ちてくる木" onPointerDown={follow} onPointerMove={follow}>
        <g opacity=".75"><Trunk d="M134 246Q150 200 147 86H173Q170 200 190 246Z" /></g>
        <Canopy top={16} height={68} d="M-10 84Q-30 -20 60 -14Q160 -50 260 -14Q350 -20 330 84Q290 112 240 92Q160 122 84 92Q30 112 -10 84Z" />
        {fruit.current.map(f => (
          <g key={f.id} transform={`translate(${f.x + (f.hang > 0 ? Math.sin(f.hang / 28) * 4 : 0)} ${f.y})`}>
            <image href={appleSprite(variety).src} x="-20" y="-20" width="40" height="40" />
          </g>
        ))}
        <g transform={`translate(${basket.current} 216)`}><Basket>
          {Array.from({ length: Math.min(6, caught.current) }, (_, k) => <Image key={k} src={appleSprite(variety).src} x={basketSlot(k)[0]} y={basketSlot(k)[1]} size={30} />)}
        </Basket></g>
        <text x="308" y="26" textAnchor="end" className="school-count">🍎 {caught.current} / {DROPS}</text>
      </Scene>
      {started && settled < DROPS && (
        <div className="school-keys">
          {([['◀', -46], ['▶', 46]] as const).map(([mark, by]) => (
            <button type="button" key={mark} aria-label={by < 0 ? 'かごを左へ' : 'かごを右へ'}
              onClick={() => { basket.current = Math.max(30, Math.min(290, basket.current + by)); }}>{mark}</button>
          ))}
        </div>
      )}
      {!started && <StartGate onStart={() => { setStarted(true); say('ゆれた実が落ちてくるよ。画面をなぞって、かごを動かそう！'); }} />}
    </>
  );
};

const Pluck: FC<JobProps> = ({ variety, say, miss, done }) => {
  const spots = useMemo(() => [[62, 72], [160, 58], [258, 72], [62, 168], [160, 158], [258, 168]].map(([x, y]) => [x + Math.random() * 20 - 10, y + Math.random() * 14 - 7]), []);
  const [got, setGot] = useState<number[]>([]);
  const held = useRef<{ i: number; x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<{ i: number; dx: number; dy: number } | null>(null);
  function take(i: number) {
    if (got.includes(i)) return;
    const next = [...got, i];
    setGot(next);
    soundManager.playCorrect();
    if (next.length === spots.length) done('じょうずにもげたね！ 実をそっと上へ持ち上げると、枝からきれいにはなれるよ。');
    else say(`ぽきっ！ きれいにもげたよ。あと${spots.length - next.length}こ。`);
  }
  function release(e: PointerEvent<SVGGElement>) {
    const start = held.current;
    const p = scenePoint(e);
    held.current = null;
    setDrag(null);
    if (!start || !p) return;
    const dx = p.x - start.x, dy = p.y - start.y;
    if (dy < -18 && -dy > Math.abs(dx)) take(start.i);
    else if (Math.hypot(dx, dy) > 18) miss('ひっぱると、枝や実をいためてしまうよ。上へそっと持ち上げよう！');
    else say('実をおさえたまま、指を上へすっと動かしてみよう！', 'hint');
  }
  return (
    <Scene season="autumn" label="もぎとりを待つ実">
      <Bough d="M-170 52L-10 24Q160 0 330 24L490 52M-170 146L-10 118Q160 98 330 118L490 146" w={9} />
      <Leaves at={[[26, 20, 150], [110, 14, 30], [208, 14, 150], [300, 20, 40], [22, 114, 30], [112, 108, 160], [206, 108, 30], [300, 114, 150]]} />
      <g transform="translate(160 226)"><Basket>
        {got.map((i, k) => { const [bx, by] = basketSlot(k); return <Flying key={i} fx={spots[i][0] - 160 - bx} fy={spots[i][1] - 246 - by}><Image src={appleSprite(variety).src} x={bx} y={by} size={34} /></Flying>; })}
      </Basket></g>
      {spots.map(([x, y], i) => !got.includes(i) && (
        <g key={i} transform={`translate(${x + (drag?.i === i ? drag.dx * 0.5 : 0)} ${y + (drag?.i === i ? drag.dy * 0.5 : 0)})`}
          role="button" tabIndex={0} aria-label="実を上へ持ち上げる" className="school-tap"
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take(i); } }}
          onPointerDown={e => {
            const p = scenePoint(e);
            if (!p) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = { i, x: p.x, y: p.y };
          }}
          onPointerMove={e => {
            const p = held.current?.i === i ? scenePoint(e) : undefined;
            if (p) setDrag({ i, dx: p.x - held.current!.x, dy: p.y - held.current!.y });
          }}
          onPointerUp={release} onPointerCancel={() => { held.current = null; setDrag(null); }}>
          <circle r="36" fill="transparent" />
          <path d="M0 -18Q2 -34 0 -46" stroke={INK} strokeWidth="4" fill="none" />
          <Image src={appleSprite(variety).src} x={0} y={0} size={60} />
        </g>
      ))}
      {!got.length && !drag && <path d={`M${spots[1][0] + 42} ${spots[1][1] + 18}v-34m-9 10l9 -10l9 10`} stroke="#c2410c" strokeWidth="5" fill="none" strokeLinecap="round" />}
    </Scene>
  );
};

const crates = [['big', '大きい箱'], ['small', '小さい箱'], ['juice', 'ジュース']] as const;
const Crate = ({ kind }: { kind: (typeof crates)[number][0] }) => (
  <svg viewBox="0 0 64 34" aria-hidden="true">
    {kind === 'juice' ? <>
      <path d="M25 5H39V10Q45 13 45 19V30Q45 33 42 33H22Q19 33 19 30V19Q19 13 25 10Z" fill="#ffd257" stroke={INK} strokeWidth="2.2" /><path d="M24 2H40V7H24Z" fill="#e5484d" stroke={INK} strokeWidth="2" />
      <circle cx="32" cy="22" r="6.5" fill="#fff" /><circle cx="32" cy="22.5" r="4.5" fill="#e5484d" />
    </> : <>
      {(kind === 'big' ? [18, 32, 46] : [16, 24, 32, 40, 48]).map(cx => <circle key={cx} cx={cx} cy={kind === 'big' ? 11 : 13} r={kind === 'big' ? 8 : 5} fill="#ef3f3f" stroke={INK} strokeWidth="1.8" />)}
      <path d="M7 15H57L54 32H10Z" fill="url(#s-basket)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /><path d="M9 23H55" stroke="#8d5520" strokeWidth="2" />
    </>}
  </svg>
);
const Sort: FC<JobProps> = ({ variety, say, miss, done }) => {
  const line = useMemo(() => shuffle([...'bbbsssjjj'].concat(pick(['b', 's', 'j']))).map(k => ({
    kind: k === 'b' ? 'big' : k === 's' ? 'small' : 'juice', big: k === 'b' || (k === 'j' && Math.random() < 0.5),
  })), []);
  const [started, setStarted] = useState(false);
  const [n, setN] = useState(0);
  const [boxed, setBoxed] = useState<{ n: number; x: number; to: number; size: number }>();
  const x = useRef(-30);
  const [, draw] = useState(0);
  const over = n >= line.length;
  const advance = (right: boolean, text: string) => {
    if (right) {
      soundManager.playCorrect();
      setBoxed({ n, x: x.current, to: 55 + crates.findIndex(c => c[0] === apple.kind) * 105, size });
      say(text);
    } else miss(text);
    x.current = -30;
    setN(n + 1);
    if (n + 1 === line.length) done('出荷のじゅんびができたよ！ 大きさや色、傷を見て分ける仕事を「選果（せんか）」というんだ。傷のある実も、ジュースになって活やくするよ。');
  };
  useLoop(started && !over, ms => {
    x.current += (62 + n * 5) * ms / 1000;
    if (x.current > 345) advance(false, 'あっ、通りすぎちゃった！ 次の実をよく見よう。');
    draw(v => v + 1);
  });
  const apple = line[Math.min(n, line.length - 1)];
  const size = apple.big ? 78 : 46;
  return (
    <>
      <Scene season="indoor" label="りんごが流れる台">
        <path d="M-380 138V190M-60 138V190M40 138V190M280 138V190M380 138V190M700 138V190" stroke="#3f4d63" strokeWidth="10" />
        <rect x="-500" y="110" width="1320" height="32" rx="4" fill="#5b6c86" stroke="#232f42" strokeWidth="3" />
        <rect x="-500" y="110" width="1320" height="8" fill="#2f9e74" stroke="#232f42" strokeWidth="2" />
        {Array.from({ length: 28 }, (_, i) => <g key={i} transform={`translate(${-400 + i * 42} 130) rotate(${x.current * 6})`}><circle r="8" fill="#cbd5e1" stroke="#232f42" strokeWidth="2" /><path d="M-5 0H5" stroke="#64748b" strokeWidth="2.5" /></g>)}
        {boxed && <g key={boxed.n} transform={`translate(${boxed.to} 210)`}><Flying fx={boxed.x - boxed.to} fy={-120}><g className="school-fade"><Image src={appleSprite(variety).src} x={0} y={0} size={boxed.size} /></g></Flying></g>}
        {!over && <g transform={`translate(${started ? x.current : 160} ${112 - size * 0.42})`}>
          <Image src={appleSprite(variety).src} x={0} y={0} size={size} />
          {apple.kind === 'juice' && <path d="M-9 -2L5 -9M-6 6L9 -1M-2 13L8 9" stroke="#3f2413" strokeWidth="4" strokeLinecap="round" />}
        </g>}
        <text x="160" y="24" textAnchor="middle" className="school-count">{Math.min(n + 1, line.length)} / {line.length}</text>
      </Scene>
      <div className="school-crates">
        {crates.map(([kind, name], i) => (
          <button type="button" key={kind} disabled={!started || over} onClick={() => advance(apple.kind === kind,
            apple.kind === kind ? '正解！ その調子！' : apple.kind === 'juice' ? '傷があったよ。傷のある実はジュースへ！' : `傷のない${apple.kind === 'big' ? '大きな' : '小さな'}実だったよ。`)}>
            <Crate kind={kind} />{name}
          </button>
        ))}
      </div>
      {!started && <StartGate onStart={() => { x.current = -30; setStarted(true); }} />}
    </>
  );
};

type Extra = Exclude<Job, 'prune' | 'pollen' | 'thin' | 'patrol' | 'color' | 'harvest'>;
export const extraViews: Record<Extra, FC<JobProps>> = {
  snow: Snow, bee: Bee, race: Race, bag: Bag, whack: Whack, clue: Clue,
  unbag: Unbag, chart: Chart, drop: Drop, pluck: Pluck, sort: Sort,
};

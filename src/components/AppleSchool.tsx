import { useEffect, useRef, useState } from 'react';
import { ChevronRight, LockKeyhole, X } from 'lucide-react';
import { apples, appleSprite } from '../apples';
import terubo from '../assets/characters/terubo.webp';
import {
  features, grade, gradeNames, jobInfo, planLesson, prize, schoolOrder, starsForMisses, unlocked, weakest,
  type Grade, type Job, type SchoolRecord,
} from '../school';
import { soundManager } from '../sound';
import type { BugBook } from '../bugBook';
import type { AppleVariety } from '../types';
import { Coin } from './Coin';
import { opening, views } from './SchoolJobs';
import { ArtDefs } from './schoolArt';

const Stars = ({ n }: { n: number }) => (
  <span className="text-amber-500" aria-label={`星${n}つ`}>{'★'.repeat(n)}{'☆'.repeat(3 - n)}</span>
);

export function SchoolShelf({ record, start }: { record: SchoolRecord; start: (id: AppleVariety) => void }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-2 space-y-2">
      <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-2">
        <img src={terubo} alt="ファムロボくん" className="size-14 shrink-0" />
        <p className="text-xs leading-relaxed">
          <b className="block text-sm text-emerald-900">ファムロボくんの<span className="inline-block">りんごづくり教室</span></b>
          枝切りから収穫まで、本物の農家さんの1年を体験！ 品種で仕事が変わるよ。
        </p>
      </div>
      <ol className="school-year" aria-label="体験できる1年">
        {[['冬', '枝切り・雪おろし'], ['春', '花粉つけ'], ['夏', '実えらび・見回り'], ['秋', '色づけ・収穫']].map(([name, work]) => <li key={name}><b>{name}</b>{work}</li>)}
      </ol>
      <h3 className="text-center text-sm text-amber-900">品評会の棚 ・ 育てる品種をえらぼう</h3>
      {schoolOrder.map((id, i) => {
        const best = record[id];
        const open = unlocked(record, id);
        return (
          <button type="button" key={id} className="farm-title" disabled={!open} onClick={() => start(id)}>
            <img src={appleSprite(id).src} alt="" className={'size-11 shrink-0 ' + (open ? '' : 'grayscale opacity-40')} />
            <span className="flex-1 text-left">
              <span className="block text-sm font-extrabold">{apples[id].name}{best && <small className="ml-1 text-amber-700">{prize(best)}</small>}</span>
              {best ? (
                <span className="flex flex-wrap gap-x-2 text-[11px] text-stone-600">
                  {gradeNames.map((name, n) => <span key={name} className="whitespace-nowrap">{name}<Stars n={best[n]} /></span>)}
                </span>
              ) : (
                <span className="text-[11px] text-stone-600">{open ? features[id] : `「${apples[schoolOrder[i - 1]].name}」を育てると登場`}</span>
              )}
            </span>
            {open ? <span className="flex items-center text-xs text-emerald-800">育てる<ChevronRight size={16} /></span> : <LockKeyhole size={18} />}
          </button>
        );
      })}
      <p className="text-center text-[11px] text-stone-600">仕事の時期や方法は、品種・地域・年によって変わるよ。</p>
    </div>
  );
}

// Kept while the page is open, so two lessons in a row differ.
const lastRoute: Partial<Record<AppleVariety, Job[]>> = {};

export function AppleLesson({ variety, grown, bugBook, close, finish }: {
  variety: AppleVariety;
  grown: boolean;
  bugBook: BugBook;
  close: () => void;
  finish: (id: AppleVariety, result: Grade) => number;
}) {
  const [step, setStep] = useState(0);
  const [route] = useState(() => planLesson(variety, grown, lastRoute[variety]));
  // Timed jobs report from an animation frame, so the count is not state.
  const misses = useRef(0);
  const [stars, setStars] = useState<number[]>([]);
  const [talk, setTalk] = useState<{ text: string; mood?: 'happy' | 'hint'; n: number }>(() => ({ text: opening(route[0], variety), n: 0 }));
  const speak = (text: string, mood?: 'happy' | 'hint') => setTalk(prev => ({ text, mood, n: prev.n + 1 }));
  const [result, setResult] = useState<{ grade: Grade; coins: number }>();
  const root = useRef<HTMLElement>(null);
  const job = jobInfo(route[step]);
  const Work = views[route[step]];
  const complete = stars[step];
  useEffect(() => { lastRoute[variety] = route; }, [variety, route]);
  useEffect(() => root.current?.focus({ preventScroll: true }), [step, result]);

  function leave() {
    if (result || (step === 0 && !complete) || window.confirm('育てているとちゅうのりんごは消えます。教室にもどりますか？')) close();
  }
  // Listen on the window: a picked fruit or leaf takes the focus away with it.
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      leave();
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  });
  function next() {
    soundManager.playButtonClick();
    if (step + 1 < route.length) {
      setStep(step + 1);
      misses.current = 0;
      speak(opening(route[step + 1], variety));
      return;
    }
    const final = grade(stars);
    setResult({ grade: final, coins: finish(variety, final) });
    soundManager.playLevelUp();
  }
  const advice = result && weakest(route, stars);
  return (
    <section ref={root} tabIndex={-1} className="school h-full flex flex-col outline-none" aria-label="りんごづくり教室">
      <ArtDefs />
      <header className="shrink-0 flex items-center gap-2 bg-emerald-800 pl-3 text-white">
        <img src={appleSprite(variety).src} alt="" className="size-7" />
        <h3 className="min-w-0 flex-1 text-sm font-extrabold leading-tight">
          {result ? `${apples[variety].name}の品評会` : <>
            <small className="mr-1 rounded bg-white/20 px-1">{job.season}</small>{job.name}
            {job.term && <span className="text-xs">（<ruby>{job.term}<rt className="text-[9px]">{job.reading}</rt></ruby>）</span>}
          </>}
        </h3>
        {!result && <span className="text-xs tabular-nums">{step + 1} / {route.length}</span>}
        <button type="button" aria-label="教室にもどる" className="grid size-11 place-items-center" onClick={leave}><X /></button>
      </header>
      {result ? (
        <>
        <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-amber-100 to-orange-50 p-3 text-center">
          <div className="flex min-h-full flex-col items-center justify-center gap-2">
            <p className="text-2xl font-extrabold text-orange-700">{prize(result.grade)}！</p>
            <img src={appleSprite(variety).src} alt={apples[variety].name}
              style={{ width: 60 + result.grade[0] * 14, filter: `saturate(${0.55 + result.grade[1] * 0.15})` }} />
            <dl className="flex gap-4 text-sm">
              {gradeNames.map((name, i) => <div key={name}><dt className="text-xs text-stone-600">{name}</dt><dd><Stars n={result.grade[i]} /></dd></div>)}
            </dl>
            <p className="text-sm text-amber-900">ごほうび <Coin /> ＋{result.coins}枚</p>
            <div className="flex items-center gap-2 rounded-2xl bg-white p-2 text-left text-xs leading-relaxed">
              <img src={terubo} alt="ファムロボくん" className="size-12 shrink-0" />
              <p>{advice ? `次のコツは「${advice.name}」。${advice.tip}` : 'かんぺき！ キミはもう、りんごづくりの名人だね！'}</p>
            </div>
          </div>
        </div>
        <footer className="shrink-0 border-t border-amber-200 bg-white p-2">
          <button type="button" className="farm-action" onClick={close}>教室の棚にかざる</button>
        </footer>
        </>
      ) : (
        <div className="school-body">
          <div className="school-work" inert={!!complete}>
            <Work key={route[step]} variety={variety} bugBook={bugBook} say={(text: string, mood: 'happy' | 'hint' = 'happy') => speak(text, mood)}
              miss={text => { misses.current++; speak(text, 'hint'); soundManager.playWrong(); }}
              done={text => {
                setStars(prev => [...prev, starsForMisses(misses.current)]);
                speak(text, 'happy');
                // Let the chime of the last right answer ring first.
                window.setTimeout(() => soundManager.playBugMilestone(), 450);
              }} />
          </div>
          <div className="school-talk" data-mood={complete ? 'done' : talk.mood}>
            <span className="school-terubo" key={complete ? 'done' : talk.n}>
              <img src={terubo} alt={complete ? 'よろこぶファムロボくん' : 'ファムロボくん'} />
              {complete || talk.mood ? <i aria-hidden="true">{complete ? '🎉' : talk.mood === 'hint' ? '💡' : '✨'}</i> : null}
            </span>
            <div className="min-w-0 flex-1">
              {complete && <p className="text-sm"><Stars n={complete} /> できた！</p>}
              <p role="status">{talk.mood === 'hint' && !complete && <b>ヒント</b>}{talk.text}</p>
              {complete && <button type="button" className="farm-action mt-1" onClick={next}>
                {step + 1 < route.length ? `次の仕事へ（${jobInfo(route[step + 1]).season}）` : '品評会へ！'}
              </button>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

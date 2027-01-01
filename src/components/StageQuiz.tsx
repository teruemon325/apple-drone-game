import { Coin } from './Coin';
import { useRef, useState, type FC } from 'react';
import { motion } from 'motion/react';
import { Check, Drone, Sprout } from 'lucide-react';
import type { GameStage } from '../types';
import { soundManager } from '../sound';

import terubo from '../assets/characters/terubo.webp';
import type { questions } from '../questions';
export const QUIZ_REWARD = 3;
type Props = {
  question: (typeof questions)[number];
  stars: number;
  stage: GameStage;
  onReward: () => void;
  onContinue: () => void;
};

export const StageQuiz: FC<Props> = ({ stage, stars, question: q, onReward, onContinue }) => {
  const [answer, setAnswer] = useState<number | null>(null);
  const locked = useRef(false);
  const done = answer !== null;
  const correct = answer === q.correct;
  const Icon = q.topic === '農園' ? Sprout : Drone;
  function choose(i: number) {
    if (locked.current) return;
    locked.current = true;
    setAnswer(i);
    if (i === q.correct) {
      onReward();
      soundManager.playShopBuy();
    } else soundManager.playButtonClick();
  }
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="stage-quiz absolute inset-0 flex flex-col items-center overflow-y-auto bg-gradient-to-b from-emerald-700/95 to-teal-950/95 px-3 py-3 text-center backdrop-blur-sm"
    >
      <section aria-label="クリアクイズ" className="w-full max-w-md my-auto font-bold">
        <div className="quiz-heading text-sm tracking-widest text-amber-200 mb-2">
          {'★'.repeat(stars)}
          {'☆'.repeat(3 - stars)}　ステージクリア！
        </div>
        <div className="quiz-card rounded-3xl bg-amber-50 p-3 sm:px-5 shadow-lg border-2 border-white">
          <h2 className="flex justify-center gap-1 text-emerald-800 items-center text-base">
            <Icon size={20} />
            <span className="text-balance">ファムロボくんの<wbr />{q.topic}クイズ</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-800 leading-snug text-balance my-2 font-extrabold">
            {q.prompt}
          </p>
          <div className="grid gap-2 min-[480px]:grid-cols-2">
            {q.choices.map((label, i) => (
              <button
                key={i}
                type="button"
                disabled={done}
                onClick={() => choose(i)}
                className={`flex text-sm leading-tight items-center gap-2 text-left rounded-xl min-h-11 px-2 py-1.5 border-2 font-extrabold
            ${done ? (i === q.correct ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-slate-500 border-slate-200') : 'bg-white text-teal-900 border-emerald-300 shadow-sm cursor-pointer active:bg-emerald-100 hover:border-emerald-600'}`}
              >
                <span className="rounded-full bg-emerald-100 text-emerald-900 size-6 shrink-0 grid place-items-center">
                  {done && i === q.correct ? <Check size={18} /> : i === 0 ? 'A' : 'B'}
                </span>
                {label}
              </button>
            ))}
          </div>
          <div role="status" className="mt-2 text-sm text-amber-800">
            {done ? (
              <>
                <strong className={correct ? 'text-emerald-800' : 'text-orange-800'}>
                  {correct
                    ? <>正解！ <Coin /> ＋{QUIZ_REWARD}枚</>
                    : `おしい！ 正解は${q.correct === 0 ? 'A' : 'B'}だよ`}
                </strong>
                <div className="mt-1 flex items-center gap-2 text-left">
                  <img className="size-16 shrink-0 object-contain" alt="ファムロボくん" src={terubo} />
                  <p className="text-[12px] leading-snug text-slate-700">{q.fact}</p>
                </div>
              </>
            ) : (
              <>正解で <Coin /> ＋{QUIZ_REWARD}枚！</>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            locked.current = true;
            onContinue();
          }}
          className={`mt-2 px-7 min-h-11 text-sm rounded-full cursor-pointer ${done ? 'bg-orange-500 text-white shadow-md' : 'text-white underline underline-offset-4'}`}
        >
          {!done ? 'スキップ' : stage === 'URA_FINAL' ? 'エンディングへ' : '結果を見る'}
        </button>
      </section>
    </motion.div>
  );
};

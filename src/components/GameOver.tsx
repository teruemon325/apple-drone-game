import type { FC } from 'react';
import { motion } from 'motion/react';
import { Heart, RotateCcw, ShoppingBag, Skull } from 'lucide-react';
import { Coin } from './Coin';
import { getNextPilotRank, getPilotRank, getPilotRankProgressPct } from '../ranks';
import type { Player } from '../types';

type Props = {
  stageName: string;
  player: Player;
  totalScore: number;
  coins: number;
  continuesLeft: number;
  atBoss: boolean;
  restartLabel: string;
  onRevive: () => void;
  onShop: () => void;
  // Starts a fresh run here, exactly like picking the stage from the menu.
  onRetryStage?: () => void;
  onRestart: () => void;
  onHome: () => void;
};

export const GameOver: FC<Props> = ({
  stageName, player, totalScore, coins, continuesLeft, atBoss, restartLabel,
  onRevive, onShop, onRetryStage, onRestart, onHome,
}) => {
  const pilotRank = getPilotRank(totalScore);
  const nextPilotRank = getNextPilotRank(totalScore);
  const pilotRankPct = getPilotRankProgressPct(totalScore);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="results-screen absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-orange-500/95 to-rose-600/95 backdrop-blur-md p-4 sm:p-6 text-center"
    >
      <Skull className="size-8 text-white mb-1 drop-shadow-lg shrink-0" />
      <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5 drop-shadow-md">
        ざんねん！
      </h2>
      <p className="text-white/95 font-bold text-xs sm:text-sm mb-3">
        {continuesLeft > 0
          ? atBoss
            ? 'ボス戦から復活してやり直せるよ！'
            : 'このステージから復活して続けられるよ！'
          : '敵に負けちゃった…農園コインと機体は残っているよ！'}
      </p>

      <div className="bg-white rounded-2xl p-3 sm:p-4 mb-3 sm:mb-4 w-full max-w-[290px] sm:max-w-xs shadow-xl border border-rose-200 ">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-bold text-zinc-500">スコア</span>
          <span className="text-[11px] sm:text-xs font-bold text-emerald-700 truncate">
            {stageName}
          </span>
        </div>
        <div className="text-2xl sm:text-4xl font-extrabold text-rose-600 tabular-nums leading-tight">
          {player.score.toLocaleString()}
        </div>

        <details>
          <summary className="cursor-pointer py-1 text-xs font-bold text-rose-700">得点の内訳</summary>
        {/* Detailed Score Breakdown */}
        <div className="mt-2 pt-2 border-t border-zinc-200 space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600">💥 敵・ボス撃破（{player.bugsDefeated}体）</span>
            <span className="text-zinc-900">+{player.scoreBreakdown.bugs.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600">🧺 アイテム（{player.harvestCount}こ）</span>
            <span className="text-zinc-900">+{player.scoreBreakdown.fruits.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-600">✨ たいじ・クリアボーナス</span>
            <span className="text-orange-600">+{player.scoreBreakdown.bonus.toLocaleString()}</span>
          </div>
        </div>

        </details>
        <div className={`mt-2 rounded-xl px-2.5 py-1.5 border text-left ${pilotRank.bgColor} ${pilotRank.borderColor}`}>
          <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold tabular-nums">
            <span className={pilotRank.textColor}>
              {pilotRank.emoji} {pilotRank.title}
            </span>
            <span className="text-zinc-600">合計 {totalScore.toLocaleString()}点</span>
          </div>
          <div className="mt-1 h-1.5 w-full bg-white/90 rounded-full overflow-hidden border border-black/5">
            <div
              className={`h-full ${pilotRank.barColor}`}
              style={{ width: `${pilotRankPct}%` }}
            />
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-zinc-600 tabular-nums">
            {nextPilotRank
              ? `つぎの「${nextPilotRank.emoji} ${nextPilotRank.title}」まで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点`
              : '最高ランク達成！'}
          </div>
        </div>
      </div>

      <div className="grid w-full max-w-[290px] sm:max-w-xs gap-2 font-bold text-xs">
        {continuesLeft > 0 && (
          <button type="button" onClick={onRevive}
            className="min-h-11 flex items-center justify-center gap-2 rounded-full bg-white text-rose-600 text-base shadow-md">
            <Heart className="size-5 fill-rose-500" /> 復活して続ける！（あと{continuesLeft}回）
          </button>
        )}
        {continuesLeft <= 0 && onRetryStage && (
          <button type="button" onClick={onRetryStage}
            className="min-h-11 flex items-center justify-center gap-2 rounded-full bg-white text-rose-600 text-base shadow-md">
            <RotateCcw className="size-5" /> このステージに再挑戦
          </button>
        )}
        <button type="button" onClick={onShop} className="flex justify-center items-center gap-1.5 min-h-11 rounded-full bg-amber-300 text-slate-950 shadow-md">
          <ShoppingBag className="size-4" /> 農園ショップで強化する（<Coin />{coins}）
        </button>
        <div className="grid grid-cols-2 gap-2 text-white">
          <button type="button" onClick={onRestart}
            className="min-h-11 flex justify-center items-center gap-1 bg-rose-800/70 rounded-full">
            <RotateCcw className="size-4" /> {restartLabel}
          </button>
          <button type="button" onClick={onHome} className="min-h-11 rounded-full border border-white">
            ホームに戻る
          </button>
        </div>
      </div>
    </motion.div>
  );
};

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  ArrowLeft,
  Sparkles,
  Trophy,
  Check,
  Gamepad2,
  ShoppingBag,
  Award,
} from 'lucide-react';
import {
  PILOT_RANKS,
  getPilotRank,
  getNextPilotRank,
  getPilotRankProgressPct,
} from '../ranks';

interface GameGuideProps {
  totalScore: number;
  highScore: number;
  onClose: () => void;
}

type GuideTab = 'HOWTO' | 'SCORE' | 'RANK';

export const GameGuide: React.FC<GameGuideProps> = ({
  totalScore,
  highScore,
  onClose,
}) => {
  const [tab, setTab] = useState<GuideTab>('HOWTO');

  const currentRank = getPilotRank(totalScore);
  const nextRank = getNextPilotRank(totalScore);
  const rankPct = getPilotRankProgressPct(totalScore);

  return (
    <motion.div
      key="game-guide"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-40 flex flex-col bg-slate-950/75 backdrop-blur-md p-2.5 sm:p-4"
    >
      <div className="h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl border border-white/90 text-left">
        {/* Fixed Top Header */}
        <div className="shrink-0 bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 sm:px-5 py-2.5 sm:py-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <BookOpen className="w-5 h-5 shrink-0" />
              <h2 className="text-base sm:text-xl font-extrabold truncate">
                ゲームの説明
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl shrink-0">
              りんご畑へドローン出動！
            </span>
          </div>
          <p className="text-[11px] sm:text-xs font-bold text-emerald-50 mt-0.5">
            あそびかた・フィーバー・スコア・パイロットランクが見られるよ！
          </p>
        </div>

        {/* 3-Tab Switcher */}
        <div className="shrink-0 grid grid-cols-3 gap-1.5 px-3 sm:px-4 pt-2.5 pb-1.5 bg-emerald-50/70 border-b border-emerald-100">
          <button
            type="button"
            onClick={() => setTab('HOWTO')}
            className={`py-1.5 px-2 rounded-xl font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'HOWTO'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-zinc-600 hover:bg-emerald-100/60 border border-emerald-200/70'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            <span>あそびかた</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('SCORE')}
            className={`py-1.5 px-2 rounded-xl font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'SCORE'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white text-zinc-600 hover:bg-amber-50 border border-amber-200/70'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>スコア・お店</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('RANK')}
            className={`py-1.5 px-2 rounded-xl font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === 'RANK'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-zinc-600 hover:bg-indigo-50 border border-indigo-200/70'
            }`}
          >
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span>ランク一覧</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-3 space-y-2.5">
          {tab === 'HOWTO' && (
            <>
              {/* Controls */}
              <div className="bg-sky-50/80 border border-sky-200/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-sky-800 flex items-center gap-1.5">
                  <span>🚁</span> ドローンの操作（そうさ）
                </h3>
                <ul className="space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 leading-snug">
                  <li>・うごかす：スマホは指でなぞる ／ PCは矢印キー・WASD</li>
                  <li>・攻撃：たまは自動でうてるよ！虫やボスに当てよう</li>
                  <li>・りんごボム：画面下の爆弾ボタン（または Space / B キー）</li>
                  <li>・一時停止：画面下の一時停止ボタン（または P / Esc キー）</li>
                </ul>
              </div>

              {/* Health Bar (under the drone) */}
              <div className="bg-rose-50/85 border border-rose-200/90 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-rose-800 flex items-center gap-1.5">
                  <span>❤️</span> 元気（HP）バー
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  元気バーは、ボスと同じように <span className="text-rose-700 font-extrabold">ドローン機体のすぐ下</span> にいつも表示されているよ！バーのよこに <span className="text-rose-700 font-extrabold">のこりの数字</span> も出るのでひと目でわかるよ。
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-extrabold">
                  <span className="inline-flex items-center gap-1 text-rose-700">
                    <span className="w-5 h-2 rounded-full bg-rose-500 inline-block" /> 元気
                  </span>
                  <span className="text-zinc-400">→</span>
                  <span className="inline-flex items-center gap-1 text-orange-600">
                    <span className="w-5 h-2 rounded-full bg-orange-500 inline-block" /> ちゅうい
                  </span>
                  <span className="text-zinc-400">→</span>
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <span className="w-5 h-2 rounded-full bg-amber-400 ring-1 ring-red-500 inline-block" /> 点滅ピンチ！
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] font-bold text-zinc-600 leading-snug">
                  減ってきたら 🍎ふじ（赤いりんご）を取って回復しよう！なくなっても2回まで復活できるよ。
                </p>
              </div>

              {/* Fruits */}
              <div className="bg-rose-50/75 border border-rose-200/80 rounded-xl p-3 space-y-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-rose-700 flex items-center gap-1.5">
                  <span>🍎</span> くだものの効果
                </h3>
                <div className="space-y-1.5 text-[11px] sm:text-xs font-bold text-zinc-700">
                  <div className="flex items-start gap-2 bg-white/85 rounded-lg p-2 border border-rose-100">
                    <span className="text-lg leading-none shrink-0">🍎</span>
                    <div>
                      <div className="text-zinc-900 font-extrabold">ふじ（赤いりんご）</div>
                      <div className="text-[10px] sm:text-[11px] text-zinc-600">
                        元気（HP）が回復するよ！スコア +500点
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 bg-white/85 rounded-lg p-2 border border-lime-200/80">
                    <span className="text-lg leading-none shrink-0">🍏</span>
                    <div>
                      <div className="text-zinc-900 font-extrabold">王林（青いりんご）</div>
                      <div className="text-[10px] sm:text-[11px] text-zinc-600">
                        集めるとドローンがパワーアップ！（Lv.1〜Lv.10 MAX）
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 bg-white/85 rounded-lg p-2 border border-pink-200/80">
                    <span className="text-lg leading-none inline-block rotate-180 shrink-0">🍑</span>
                    <div>
                      <div className="text-zinc-900 font-extrabold">もも（左の川から流れるよ）</div>
                      <div className="text-[10px] sm:text-[11px] text-zinc-600">
                        ドローンの動きがスピードアップ！スコア +1,000点
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fruit Fever */}
              <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-sky-50 border border-amber-300/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-800 flex items-center gap-1.5">
                  <span>🌈</span> フルーツフィーバー！
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  果物を <span className="text-rose-600 font-extrabold">14こ</span> 集めると自動で発動！
                  発動まで <span className="text-amber-700 font-extrabold">あと3こ・2こ・1こ</span> になると、ドローンの上に予告が出るよ。
                </p>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  フィーバー中は <span className="text-indigo-700 font-extrabold">4.5秒間、無敵＆レインボー連射</span> になって一気に虫をやっつけられるよ！
                </p>
              </div>

              {/* Drone Power Level (Lv.1 ~ Lv.10 MAX + Overboost) */}
              <div className="bg-lime-50/85 border border-lime-300/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-lime-800 flex items-center gap-1.5">
                  <span>⚡</span> ドローンのレベル（Lv.1〜MAX＋★）
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  画面下の「<span className="text-lime-700 font-extrabold">⚡ Lv.1〜MAX</span>」は、ドローンの攻撃の強さだよ！
                  レベルが上がると、たまの数（1本→最大7本）や威力がアップして、Lv.5・7・9で連射も速くなるよ。
                </p>
                <div className="bg-amber-50/95 border border-amber-300/80 rounded-lg p-2 text-[10px] sm:text-[11px] font-bold text-zinc-700 leading-snug">
                  <span className="text-amber-800 font-extrabold">🌟 MAXのあと「オーバーブースト（MAX+1〜）」！</span>
                  <br />
                  Lv.MAXになってからも王林を5こ集める（またはステージクリア）たびに <span className="text-orange-600 font-extrabold">★ MAX+1, +2…</span> とさらに進化！
                  攻撃力アップ＋ドローンのまわりに金の星がふえて、<span className="text-rose-600 font-extrabold">🍎+2・元気回復・+2,000点</span> のごほうびももらえるよ！
                </div>
                <ul className="space-y-0.5 text-[10px] sm:text-[11px] font-bold text-zinc-700 leading-snug bg-white/85 rounded-lg p-2 border border-lime-200/80">
                  <li>・🍏 王林（青いりんご）を取って、下のマーク（●や★）がいっぱいになるとLvUP！</li>
                  <li>・🐛 虫を15匹倒すごとのボーナスでもマークが増えるよ</li>
                  <li>・🏁 ステージをクリアすると次のステージで自動で＋1（MAX後は★+1）！</li>
                  <li>・🚁 ショップで選んだ機体によって色や形も変わるよ！</li>
                </ul>
              </div>
            </>
          )}

          {tab === 'SCORE' && (
            <>
              {/* Score Rules */}
              <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 space-y-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-800 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  スコアの計算（内訳）
                </h3>
                <div className="space-y-1.5 text-[11px] sm:text-xs font-bold text-zinc-700 leading-snug">
                  <div className="bg-white/90 rounded-lg p-2 border border-amber-100">
                    <div className="font-extrabold text-zinc-900">🐛 虫・ボスたいじ</div>
                    <div className="text-[10px] sm:text-[11px] text-zinc-600">
                      ふつうの虫 110〜240点 ／ ボス 5,000〜8,000点。
                      連続で倒すとコンボ倍率UP（5コンボ1.5倍・10コンボ2倍・20コンボ3倍）！
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-2 border border-amber-100">
                    <div className="font-extrabold text-zinc-900">🍎 果物しゅうかく</div>
                    <div className="text-[10px] sm:text-[11px] text-zinc-600">
                      ふじ・王林 +500点（レベルUP時 +800点）、もも +1,000点！
                      マグネット機ならさらに1.2倍！
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-2 border border-amber-100">
                    <div className="font-extrabold text-zinc-900">✨ たいじ・クリアボーナス</div>
                    <div className="text-[10px] sm:text-[11px] text-zinc-600">
                      15匹倒すごとに +1,000点〜＆🍎+3＆元気回復！
                      ボスを倒すとステージの虫たいじボーナスももらえるよ！
                    </div>
                  </div>
                </div>
              </div>

              {/* Shop */}
              <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-emerald-800 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600 shrink-0" />
                  わくわくハイテク農園ショップ
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  集めた果物（🍎）は <span className="text-rose-600 font-extrabold">ゲームオーバーになっても残る</span> よ！
                </p>
                <ul className="space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 leading-snug">
                  <li>・🛡️ バリア / 🧲 じしゃく / 🤖 ミニドローン / 💣 りんごボムでバトルを有利に！</li>
                  <li>・🚁 新しいドローン機体や「初期パワーUP」はずっと残る強化だよ！</li>
                </ul>
              </div>

              {/* Stages & Ura */}
              <div className="bg-purple-50/80 border border-purple-200/80 rounded-xl p-3 space-y-1">
                <h3 className="text-xs sm:text-sm font-extrabold text-purple-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-500 shrink-0" />
                  全8ステージ（表4＋うら4）
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  春・夏・秋・冬の4ステージをクリアすると、手ごわい「うらステージ」が出現！
                  2回まで復活できるので、あきらめずに挑戦しよう！
                </p>
              </div>
            </>
          )}

          {tab === 'RANK' && (
            <>
              {/* Current Player Rank Summary */}
              <div className={`rounded-xl p-3 border ${currentRank.bgColor} ${currentRank.borderColor}`}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold text-zinc-500">きみの今のランク</div>
                    <div className={`text-sm sm:text-base font-extrabold ${currentRank.textColor}`}>
                      {currentRank.emoji} {currentRank.title}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[10px] font-bold text-zinc-500">合計スコア</div>
                    <div className="text-sm sm:text-base font-extrabold text-zinc-900">
                      {totalScore.toLocaleString()}点
                    </div>
                  </div>
                </div>
                <div className="mt-2 h-2 w-full bg-white/90 rounded-full overflow-hidden border border-black/5">
                  <div
                    className={`h-full ${currentRank.barColor}`}
                    style={{ width: `${rankPct}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-bold text-zinc-600 tabular-nums">
                  <span>
                    {nextRank
                      ? `つぎまで あと ${(nextRank.minScore - totalScore).toLocaleString()}点`
                      : '最高ランク達成！おめでとう！'}
                  </span>
                  {highScore > 0 && (
                    <span className="text-amber-700 shrink-0">
                      BEST {highScore.toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[10px] sm:text-[11px] font-extrabold text-rose-600">
                  🎁 ランクアップするたびに 🍎+5 のごほうびがもらえるよ！
                </p>
              </div>

              {/* All 8 Ranks Table */}
              <div className="space-y-1.5">
                {PILOT_RANKS.map((rank, index) => {
                  const isCurrent = rank.id === currentRank.id;
                  const isReached = totalScore >= rank.minScore;
                  return (
                    <div
                      key={rank.id}
                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 border transition ${
                        isCurrent
                          ? `${rank.bgColor} ${rank.borderColor} ring-2 ring-indigo-400 shadow-sm`
                          : isReached
                          ? 'bg-emerald-50/50 border-emerald-200/70'
                          : 'bg-zinc-50 border-zinc-200/80'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-extrabold text-zinc-400 w-4 text-center tabular-nums shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-lg leading-none shrink-0">{rank.emoji}</span>
                        <div className="min-w-0">
                          <div
                            className={`text-xs sm:text-sm font-extrabold truncate ${
                              isReached ? rank.textColor : 'text-zinc-600'
                            }`}
                          >
                            {rank.title}
                          </div>
                          <div className="text-[10px] font-bold text-zinc-500 tabular-nums">
                            {rank.minScore === 0
                              ? '0点〜'
                              : `${rank.minScore.toLocaleString()}点〜`}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isCurrent ? (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                            いまココ！
                          </span>
                        ) : isReached ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <Check className="w-3 h-3" /> 達成
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-zinc-400 tabular-nums">
                            あと {(rank.minScore - totalScore).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Fixed Bottom Footer */}
        <div className="shrink-0 px-3 sm:px-4 py-2.5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-xs font-bold text-zinc-500 truncate">
            合計スコアは遊ぶたびに自動でたまるよ！
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            もどる
          </button>
        </div>
      </div>
    </motion.div>
  );
};

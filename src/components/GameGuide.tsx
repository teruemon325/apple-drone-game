import { Coin } from './Coin';
import { questions } from '../questions';
import type { Difficulty } from '../balance';
import { QUIZ_REWARD } from './StageQuiz';
import terubo from '../assets/characters/terubo.webp';
import { FarmBook } from './FarmBook';
import type { Harvest } from '../apples';
import type { BugBook } from '../bugBook';
import React, { useState } from 'react';
import type { Badge } from '../missions';
import { BadgeBook } from './BadgeBook';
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
  Medal,
  Apple,
} from 'lucide-react';
import {
  PILOT_RANKS,
  getPilotRank,
  getNextPilotRank,
  getPilotRankProgressPct,
} from '../ranks';

interface GameGuideProps {
  difficulty: Difficulty;
  badges: Badge[];
  harvest: Harvest;
  bugBook: BugBook;
  initialTab: GuideTab;
  totalScore: number;
  highScore: number;
  onClose: () => void;
}

export type GuideTab = 'HOWTO' | 'SCORE' | 'RANK' | 'BADGES' | 'APPLES';

export const GameGuide: React.FC<GameGuideProps> = ({
  badges,
  difficulty,
  harvest,
  bugBook,
  initialTab,
  totalScore,
  highScore,
  onClose,
}) => {
  const [tab, setTab] = useState<GuideTab>(initialTab);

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
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <BookOpen className="w-5 h-5 shrink-0" />
              <h2 className="text-base sm:text-xl font-extrabold truncate">
                {tab === 'BADGES' ? '実績バッジ' : tab === 'APPLES' ? '農園図鑑' : 'ゲームの説明'}
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl shrink-0">
              りんご畑へドローン出動！
            </span>
          </div>
        </div>
        <div className="shrink-0 grid grid-cols-5 gap-1 px-1.5 pt-1.5 pb-1 border-b border-emerald-100 bg-emerald-50/70">
          {([
            ['HOWTO', '遊び方', Gamepad2],
            ['APPLES', '図鑑', Apple],
            ['SCORE', 'スコア', Trophy],
            ['RANK', 'ランク', Award],
            ['BADGES', 'バッジ', Medal],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-11 rounded-lg font-extrabold text-[11px] sm:text-xs flex flex-col items-center justify-center cursor-pointer ${
                tab === id ? 'bg-emerald-700 text-white shadow-sm' : 'bg-white text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <div key={tab} className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-3 space-y-2.5">
          {tab === 'APPLES' && <FarmBook harvest={harvest} bugBook={bugBook} badges={badges} difficulty={difficulty} />}
          {tab === 'BADGES' && <BadgeBook badges={badges} />}
          {tab === 'HOWTO' && (
            <>
              <section className="flex items-center gap-1 rounded-2xl border border-emerald-100 bg-gradient-to-br from-sky-100 to-emerald-50 py-2 pr-2 text-emerald-950">
                <img src={terubo} alt="ファムロボくん" className="w-[32%] max-w-28 shrink-0" />
                <div className="text-xs font-bold leading-relaxed">
                  <h3 className="text-base text-emerald-800">ボクは<span className="inline-block">ファムロボくん！</span></h3>
                  <p>わくわくハイテク農園で働く農業支援AIロボットだよ。りんごづくりのことも、ドローンの操作も、まかせてね。いっしょにりんご畑を守ろう！</p>
                  <p className="mt-1 text-[11px] text-teal-700">テルえもんAIオフィス所属</p>
                </div>
              </section>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1.5 text-slate-800 font-bold">
                <h3 className="text-amber-900">新しい遊び方</h3>
                <p>難易度はホームの「ステージ選択」、操作感度と音は「設定」で変えられるよ。ボスラッシュはボスだけの8連戦、収穫まつりは季節がめぐるエンドレス！ りんご教室では、農家さんの1年を体験できるよ。</p>
                <p>赤い帯は大技の予告。カウントが0になる前に帯から出よう。ボスへの集中攻撃は少しずつ効きにくくなるよ。よけている間に元に戻るよ。</p>
                {difficulty === 'hard' && (
                  <div className="rounded-lg bg-rose-50 p-2 text-rose-950 space-y-1">
                    <h4>「むずかしい」のルール</h4>
                    <p>道中も赤い帯に注意！ ボスのHPが半分になると縦のあとに横の帯が来るよ。左右によけたら、次は上下に動こう。</p>
                    <p>バリアで赤い帯のダメージは半分に。ボムはボスのHPを最大4％減らし、0.5秒間無敵になるよ。</p>
                    <p>アイテムと強化ボーナスの回復量は半分。復活は冒険全体で1回だけ。ハートの買い足しはできないよ。</p>
                  </div>
                )}
                <button type="button" onClick={()=>setTab('APPLES')} className="min-h-11 px-2 w-full rounded-lg text-white bg-teal-700">農園図鑑を開く（りんご・虫と敵・ボス）</button>
              </div>
              {/* Controls */}
              <div className="bg-sky-50/80 border border-sky-200/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-sky-800 flex items-center gap-1.5">
                  <span>🚁</span> ドローンの操作（そうさ）
                </h3>
                <ul className="space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 leading-snug">
                  <li>・ゲーム画面のどこをなぞっても、指を動かした分だけドローンが動くよ。</li>
                  <li>・ドローンが指でかくれないように、少し離れた場所をなぞろう。スマホを横にすると右のパッドでも動かせるよ。</li>
                  <li>・PCは矢印キーか WASD で移動</li>
                  <li>・攻撃：たまは自動でうてるよ！敵やボスに当てよう</li>
                  <li>・りんごボム：爆弾ボタン（または Space / B キー）</li>
                  <li>・一時停止：一時停止ボタン（または P / Esc キー）</li>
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
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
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
                <p className="text-xs font-bold text-zinc-600 leading-snug">
                  減ってきたら 水や修理キット、ふじを取って回復しよう！なくなっても{difficulty === 'hard' ? 1 : 2}回まで復活できるよ。
                </p>
              </div>

              {/* Fruits */}
              <div className="bg-rose-50/75 border border-rose-200/80 rounded-xl p-3 space-y-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-rose-700 flex items-center gap-1.5">
                  <span><Coin /></span> 季節のアイテムと農園コイン
                </h3>
                <button type="button" onClick={() => setTab('APPLES')} className="rounded-lg px-2 py-2 bg-rose-600 text-white font-bold text-xs w-full cursor-pointer">
                  つがる・ジョナゴールド・シナノゴールドも登場！ りんご図鑑を見る
                </button>
                <div className="space-y-1.5 text-[11px] sm:text-xs font-bold text-zinc-700">
                  <p>春は花粉、夏は栄養剤、秋とうらは王林、冬はエネルギーでパワーUP。水や太陽の光、修理キット、王林以外のりんごで元気回復！</p>
                  <p>味方の虫には自動射撃もボムも当たらないよ。ミツバチにふれると＋800点。テントウムシは4.5秒間、敵を最大3体たおすよ。</p>
                  <p>左の川で速さUP＆1,000点！ 春は桜の花びら入りの宝箱、夏は桃、秋は栗、冬は氷の宝箱、うらは黄金の桃が流れてくるよ。</p>
                  <p>アイテム1こで農園コイン1枚。金のコインと黄金のりんごは5枚！ ショップと自分の農園で使えるよ。</p>
                </div>
              </div>

              {/* Fruit Fever */}
              <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-sky-50 border border-amber-300/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-amber-800 flex items-center gap-1.5">
                  <span>🌈</span> 農園フィーバー！
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  アイテムを <span className="text-rose-600 font-extrabold">14こ</span> 集めると自動で発動！
                  発動まで <span className="text-amber-700 font-extrabold">あと3こ・2こ・1こ</span> になると、ドローンの上に予告が出るよ。
                </p>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  フィーバー中は <span className="text-indigo-700 font-extrabold">4.5秒間、無敵＆レインボー連射</span> になって一気に敵をやっつけられるよ！
                </p>
              </div>

              {/* Drone Power Level (Lv.1 ~ Lv.10 MAX + Overboost) */}
              <div className="bg-lime-50/85 border border-lime-300/80 rounded-xl p-3 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-lime-800 flex items-center gap-1.5">
                  <span>⚡</span> ドローンのレベル（Lv.1〜MAX＋★）
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-zinc-700 leading-relaxed">
                  「<span className="text-lime-700 font-extrabold">⚡ Lv.1〜MAX</span>」は、ドローンの攻撃の強さだよ！
                  レベルが上がると、たまの数（1本→最大7本）や威力がアップして、Lv.5・7・9で連射も速くなるよ。
                </p>
                <div className="bg-amber-50/95 border border-amber-300/80 rounded-lg p-2 text-xs font-bold text-zinc-700 leading-snug">
                  <span className="text-amber-800 font-extrabold">🌟 MAXのあと「オーバーブースト（MAX+1〜）」！</span>
                  <br />
                  Lv.MAXになってからも強化アイテムを5こ集める（またはステージクリア）たびに <span className="text-orange-600 font-extrabold">★ MAX+1, +2…</span> とさらに進化！
                  攻撃力はMAX＋6まで1段階ごとに3％アップ。そのあとも<span className="text-rose-600 font-extrabold"><Coin />+2・元気回復・+2,000点</span> のごほうびももらえるよ！
                </div>
                <ul className="space-y-0.5 text-xs font-bold text-zinc-700 leading-snug bg-white/85 rounded-lg p-2 border border-lime-200/80">
                  <li>・⚡ 強化アイテムを取って、レベルのマーク（●や★）がいっぱいになるとLvUP！</li>
                  <li>・🐛 敵を15体倒すごとのボーナスでもマークが増えるよ</li>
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
                    <div className="font-extrabold text-zinc-900">🐛 敵・ボスたいじ</div>
                    <div className="text-xs text-zinc-600">
                      ふつうの敵 110〜240点 ／ ボス 5,000〜8,000点。
                      連続で倒すとコンボ倍率UP（5コンボ1.5倍・10コンボ2倍・20コンボ3倍）！
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-2 border border-amber-100">
                    <div className="font-extrabold text-zinc-900">🧺 アイテム集め</div>
                    <div className="text-xs text-zinc-600">
                      りんごは品種によって500〜1,200点。王林でレベルUPすると800点、川の宝物は1,000点！
                      マグネット機ならさらに1.2倍！
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-lg p-2 border border-amber-100">
                    <div className="font-extrabold text-zinc-900">✨ たいじ・クリアボーナス</div>
                    <div className="text-xs text-zinc-600">
                      15体倒すごとに +1,000点〜＆<Coin />+3＆元気回復！
                      ボスを倒すとステージの敵たいじボーナスももらえるよ！<br />
                      全{questions.length}問からランダムに出るクリア後のクイズに正解すると、ショップで使える農園コインが{QUIZ_REWARD}枚もらえるよ。スキップもできるよ！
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
                  農園コインは <span className="text-rose-600 font-extrabold">ゲームオーバーになっても残る</span> よ！
                </p>
                <ul className="space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 leading-snug">
                  <li>・🛡️ バリア / 🧲 じしゃく / 🤖 ミニドローン / 💣 りんごボムでバトルを有利に！</li>
                  <li>・🧲 アイテムの下に回りこもう！ じしゃくは機体の上の緑の半円で、アイテムを横に引き寄せるよ。端に入ったら自分も少し近づこう。</li>
                  <li>・機体より下に落ちたアイテムは引き戻せないよ。難しいほど範囲は狭くなるよ。マグネット機も同じだよ。</li>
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
                  春・夏・秋・冬の4ステージをクリアすると、手ごわい「うらステージ」が出現！ 全8面クリアで、ステージ選択に隠しステージが追加されるよ。
                  {difficulty === 'hard' ? 1 : 2}回まで復活できるので、あきらめずに挑戦しよう！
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
                    <div className="text-[11px] font-bold text-zinc-500">きみの今のランク</div>
                    <div className={`text-sm sm:text-base font-extrabold ${currentRank.textColor}`}>
                      {currentRank.emoji} {currentRank.title}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[11px] font-bold text-zinc-500">合計スコア</div>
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
                <div className="mt-1 flex items-center justify-between gap-2 text-xs font-bold text-zinc-600 tabular-nums">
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
                <p className="mt-1.5 text-xs font-extrabold text-rose-600">
                  🎁 ランクアップするたびに <Coin />+5 のごほうびがもらえるよ！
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
                        <span className="text-[11px] font-extrabold text-zinc-400 w-4 text-center tabular-nums shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-lg leading-none shrink-0">{rank.emoji}</span>
                        <div className="min-w-0">
                          <div
                            className={`text-xs sm:text-sm font-extrabold truncate ${
                              isReached ? rank.textColor : 'text-zinc-600'
                            }`}
                          >
                            <ruby>{rank.title}<rt className="text-[9px]">{rank.reading}</rt></ruby>
                          </div>
                          <div className="text-[11px] font-bold text-zinc-500 tabular-nums">
                            {rank.minScore === 0
                              ? '0点〜'
                              : `${rank.minScore.toLocaleString()}点〜`}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isCurrent ? (
                          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                            いまココ！
                          </span>
                        ) : isReached ? (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            <Check className="w-3 h-3" /> 達成
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-zinc-400 tabular-nums">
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
          <span className="text-xs font-bold text-zinc-500 truncate">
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

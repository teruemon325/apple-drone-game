import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ShoppingBag,
  Sparkles,
  Check,
  Lock,
  ArrowLeft,
  Shield,
  Zap,
  Heart,
  Magnet,
  Bomb,
  Bot,
} from 'lucide-react';
import { DroneId, PermanentUpgrades, ShopLoadout } from '../types';

export const MAX_SHIELD_CHARGES = 4;
export const MAX_MINI_DRONES = 2;
export const MAX_BOMBS = 2;
export const MAX_CONTINUES_CAP = 3;
export const MAX_START_POWER_BONUS = 3;

export const SHOP_ITEM_COSTS = {
  SHIELD: 12,
  MAGNET: 16,
  BOMB: 15,
  MINI_DRONE: 20,
  CONTINUE: 22,
} as const;

export const START_POWER_COSTS = [25, 45, 70] as const;

export interface DroneSpec {
  id: DroneId;
  name: string;
  cost: number;
  emoji: string;
  perk: string;
  accentBg: string;
  accentBorder: string;
}

export const DRONE_CATALOG: DroneSpec[] = [
  {
    id: 'STANDARD',
    name: 'スタンダード機',
    cost: 0,
    emoji: '🚁',
    perk: '赤＆白のバランス型！クセがなくて使いやすい基本ドローン',
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-300',
  },
  {
    id: 'SPEEDSTER',
    name: 'スピードスター機',
    cost: 35,
    emoji: '⚡',
    perk: '青＆金のジェット型！動きがずっと速い（スピード＋2.0）',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-300',
  },
  {
    id: 'MAGNET',
    name: 'マグネット機',
    cost: 55,
    emoji: '🧲',
    perk: '緑＆ライムのU字アーム型！最初から「じしゃく」＆果物スコア1.2倍',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-300',
  },
  {
    id: 'GUARD',
    name: 'ガードキング機',
    cost: 80,
    emoji: '🛡️',
    perk: '紫＆金の重装甲キング型！毎ステージバリア1枚＆最大元気115%',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-300',
  },
];

const DronePreviewSvg: React.FC<{ id: DroneId }> = ({ id }) => {
  if (id === 'SPEEDSTER') {
    return (
      <svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
        <circle cx="14" cy="20" r="7" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="50" cy="20" r="7" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="16" cy="48" r="6" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="48" cy="48" r="6" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="5 3" />
        <polygon points="32,8 54,44 38,40 32,52 26,40 10,44" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
        <polygon points="32,12 46,38 32,34 18,38" fill="#60a5fa" opacity="0.5" />
        <path d="M22 36 L32 20 L42 36" fill="none" stroke="#facc15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="32,18 37,30 27,30" fill="#fde047" />
      </svg>
    );
  }
  if (id === 'MAGNET') {
    return (
      <svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
        <circle cx="12" cy="18" r="7" fill="none" stroke="#a3e635" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="52" cy="18" r="7" fill="none" stroke="#a3e635" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="14" cy="48" r="7" fill="none" stroke="#a3e635" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="50" cy="48" r="7" fill="none" stroke="#a3e635" strokeWidth="2.5" strokeDasharray="5 3" />
        <path d="M18 18 L18 34 C18 46 46 46 46 34 L46 18 L39 18 L39 33 C39 39 25 39 25 33 L25 18 Z" fill="#10b981" stroke="#065f46" strokeWidth="2" />
        <rect x="17" y="13" width="9" height="6" rx="1.5" fill="#ef4444" />
        <rect x="38" y="13" width="9" height="6" rx="1.5" fill="#3b82f6" />
        <circle cx="32" cy="34" r="7" fill="#065f46" stroke="#a3e635" strokeWidth="2" />
        <circle cx="32" cy="34" r="3.5" fill="#bef264" />
      </svg>
    );
  }
  if (id === 'GUARD') {
    return (
      <svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
        <circle cx="13" cy="17" r="7" fill="#e0e7ff" stroke="#f59e0b" strokeWidth="2.5" />
        <circle cx="51" cy="17" r="7" fill="#e0e7ff" stroke="#f59e0b" strokeWidth="2.5" />
        <circle cx="13" cy="47" r="7" fill="#e0e7ff" stroke="#f59e0b" strokeWidth="2.5" />
        <circle cx="51" cy="47" r="7" fill="#e0e7ff" stroke="#f59e0b" strokeWidth="2.5" />
        <polygon points="32,10 50,20 47,46 32,54 17,46 14,20" fill="#4f46e5" stroke="#fbbf24" strokeWidth="2.8" />
        <polygon points="24,18 28,12 32,17 36,12 40,18" fill="#fde047" />
        <rect x="23" y="23" width="18" height="14" rx="4" fill="#1e1b4b" stroke="#fde047" strokeWidth="2" />
        <rect x="27" y="26" width="10" height="5" rx="2" fill="#38bdf8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
      <circle cx="14" cy="16" r="7" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 3" />
      <circle cx="50" cy="16" r="7" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 3" />
      <circle cx="14" cy="48" r="7" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 3" />
      <circle cx="50" cy="48" r="7" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 3" />
      <line x1="16" y1="18" x2="48" y2="46" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <line x1="48" y1="18" x2="16" y2="46" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <rect x="17" y="19" width="30" height="26" rx="8" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
      <rect x="24" y="24" width="16" height="12" rx="4" fill="#0f172a" />
      <rect x="27" y="26" width="10" height="4" rx="2" fill="#38bdf8" />
    </svg>
  );
};

interface OrchardShopProps {
  fruitBank: number;
  loadout: ShopLoadout;
  upgrades: PermanentUpgrades;
  continuesLeft: number;
  context: 'START' | 'STAGE_INTRO' | 'STAGE_CLEAR' | 'GAMEOVER';
  onBuyShield: () => void;
  onBuyMagnet: () => void;
  onBuyBomb: () => void;
  onBuyMiniDrone: () => void;
  onBuyContinue: () => void;
  onBuyStartPower: () => void;
  onUnlockOrSelectDrone: (id: DroneId) => void;
  onClose: () => void;
}

export const OrchardShop: React.FC<OrchardShopProps> = ({
  fruitBank,
  loadout,
  upgrades,
  continuesLeft,
  context,
  onBuyShield,
  onBuyMagnet,
  onBuyBomb,
  onBuyMiniDrone,
  onBuyContinue,
  onBuyStartPower,
  onUnlockOrSelectDrone,
  onClose,
}) => {
  const [tab, setTab] = useState<'ITEMS' | 'GARAGE'>('ITEMS');
  const [feedback, setFeedback] = useState<string>('');

  const showFeedback = (msg: string) => {
    setFeedback(msg);
  };

  const hasBuiltInMagnet = upgrades.selectedDrone === 'MAGNET';
  const magnetOwned = loadout.hasMagnet || hasBuiltInMagnet;
  const nextStartPowerCost =
    upgrades.startPowerBonus < MAX_START_POWER_BONUS
      ? START_POWER_COSTS[upgrades.startPowerBonus]
      : null;

  const canBuyContinue =
    context === 'STAGE_INTRO' || context === 'STAGE_CLEAR' || context === 'GAMEOVER';

  return (
    <motion.div
      key="orchard-shop"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-40 flex flex-col bg-slate-950/75 backdrop-blur-md p-2.5 sm:p-4"
    >
      <div className="h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl border border-white/90 text-left">
        {/* Fixed Top Header */}
        <div className="shrink-0 bg-gradient-to-r from-amber-500 to-orange-600 px-3.5 sm:px-5 py-2.5 sm:py-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <ShoppingBag className="w-5 h-5 shrink-0" />
              <h2 className="text-base sm:text-xl font-extrabold truncate">
                わくわくハイテク農園ショップ
              </h2>
            </div>
            <div className="flex items-center gap-1 bg-white/95 text-rose-600 rounded-xl px-2.5 py-1 shadow-sm shrink-0">
              <span className="text-sm sm:text-base leading-none">🍎</span>
              <span className="text-sm sm:text-base font-extrabold tabular-nums">
                {fruitBank}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-zinc-500">こ</span>
            </div>
          </div>

          <p className="text-[11px] sm:text-xs font-bold text-amber-50 mt-1">
            {context === 'GAMEOVER'
              ? '負けても果物は残るよ！アイテムで強くなって再挑戦しよう！'
              : context === 'STAGE_CLEAR' || context === 'STAGE_INTRO'
              ? '集めた果物で次のステージのじゅんびをしよう！'
              : '集めた果物でおたすけアイテムや強いドローンを手に入れよう！'}
          </p>

          {/* Clean Segmented Tabs */}
          <div className="grid grid-cols-2 gap-1.5 mt-2.5 p-1 bg-black/15 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('ITEMS')}
              className={`py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer whitespace-nowrap ${
                tab === 'ITEMS'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              おたすけアイテム
            </button>
            <button
              type="button"
              onClick={() => setTab('GARAGE')}
              className={`py-1.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                tab === 'GARAGE'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              ずっと強化・機体
            </button>
          </div>
        </div>

        {/* Scrollable Shop Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-2.5 sm:py-3 space-y-2 bg-zinc-50/70">
          {feedback && (
            <div className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 text-center">
              {feedback}
            </div>
          )}

          {tab === 'ITEMS' ? (
            <>
              <p className="text-[11px] font-bold text-zinc-500">
                今回の冒険で使えるアイテムだよ！（全滅すると装備はリセット）
              </p>

              {/* Shield */}
              <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-zinc-200/90 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        バリア（＋2枚）
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-sky-700 tabular-nums">
                        もち数 {loadout.shieldCharges}/{MAX_SHIELD_CHARGES}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                      敵のたまや体当たりを2回まで防ぎ、コンボも守るよ！
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={
                    fruitBank < SHOP_ITEM_COSTS.SHIELD ||
                    loadout.shieldCharges >= MAX_SHIELD_CHARGES
                  }
                  onClick={() => {
                    onBuyShield();
                    showFeedback('バリアを装備したよ！');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95 tabular-nums"
                >
                  {loadout.shieldCharges >= MAX_SHIELD_CHARGES
                    ? 'MAX'
                    : `🍎 ${SHOP_ITEM_COSTS.SHIELD}`}
                </button>
              </div>

              {/* Fruit Magnet */}
              <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-zinc-200/90 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Magnet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        フルーツじしゃく
                      </span>
                      {magnetOwned && (
                        <span className="text-[10px] sm:text-xs font-extrabold text-emerald-700">
                          装備中
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                      りんごやももが自動で吸い寄せられるよ！
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={fruitBank < SHOP_ITEM_COSTS.MAGNET || magnetOwned}
                  onClick={() => {
                    onBuyMagnet();
                    showFeedback('フルーツじしゃくを装備したよ！');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95 tabular-nums"
                >
                  {magnetOwned ? 'OK' : `🍎 ${SHOP_ITEM_COSTS.MAGNET}`}
                </button>
              </div>

              {/* Apple Bomb */}
              <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-zinc-200/90 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <Bomb className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        りんごボム（＋1こ）
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-rose-600 tabular-nums">
                        もち数 {loadout.bombs}/{MAX_BOMBS}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                      ボタン（またはSpace）で敵のたまを消して大ダメージ！
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={fruitBank < SHOP_ITEM_COSTS.BOMB || loadout.bombs >= MAX_BOMBS}
                  onClick={() => {
                    onBuyBomb();
                    showFeedback('りんごボムを手に入れたよ！');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95 tabular-nums"
                >
                  {loadout.bombs >= MAX_BOMBS ? 'MAX' : `🍎 ${SHOP_ITEM_COSTS.BOMB}`}
                </button>
              </div>

              {/* Mini Drone */}
              <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-zinc-200/90 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        ミニドローン（＋1機）
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-violet-700 tabular-nums">
                        もち数 {loadout.miniDrones}/{MAX_MINI_DRONES}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                      横について一緒にたまをうってくれる頼れる相棒！
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={
                    fruitBank < SHOP_ITEM_COSTS.MINI_DRONE ||
                    loadout.miniDrones >= MAX_MINI_DRONES
                  }
                  onClick={() => {
                    onBuyMiniDrone();
                    showFeedback('ミニドローンが仲間になったよ！');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95 tabular-nums"
                >
                  {loadout.miniDrones >= MAX_MINI_DRONES
                    ? 'MAX'
                    : `🍎 ${SHOP_ITEM_COSTS.MINI_DRONE}`}
                </button>
              </div>

              {/* Extra Continue Heart (available mid-run / gameover) */}
              {canBuyContinue && (
                <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-2.5 border border-rose-200 shadow-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-500 flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5 fill-rose-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                          復活ハート（＋1回）
                        </span>
                        <span className="text-[10px] sm:text-xs font-bold text-rose-600 tabular-nums">
                          のこり {continuesLeft}/{MAX_CONTINUES_CAP}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                        その場から続きを遊べる復活回数が1回ふえるよ！
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={
                      fruitBank < SHOP_ITEM_COSTS.CONTINUE ||
                      continuesLeft >= MAX_CONTINUES_CAP
                    }
                    onClick={() => {
                      onBuyContinue();
                      showFeedback('復活ハートが＋1回ふえたよ！');
                    }}
                    className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-rose-500 hover:bg-rose-600 text-white shadow-sm active:scale-95 tabular-nums"
                  >
                    {continuesLeft >= MAX_CONTINUES_CAP
                      ? 'MAX'
                      : `🍎 ${SHOP_ITEM_COSTS.CONTINUE}`}
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-[11px] font-bold text-zinc-500">
                ここで解放したパワーと機体は、負けてもずっと残るよ！
              </p>

              {/* Permanent Starting Power Upgrade */}
              <div className="flex items-center justify-between gap-2 bg-amber-50/90 rounded-xl p-2.5 border border-amber-300 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 fill-amber-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                        はじめのパワーUP
                      </span>
                      <span className="text-[10px] sm:text-xs font-extrabold text-amber-700 tabular-nums">
                        現在 Lv.{1 + upgrades.startPowerBonus}スタート
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                      毎回ステージ1から強いドローンで出発できるよ！
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={nextStartPowerCost === null || fruitBank < nextStartPowerCost}
                  onClick={() => {
                    onBuyStartPower();
                    showFeedback('はじめのパワーがずっとUPしたよ！');
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-amber-500 hover:bg-amber-600 text-white shadow-sm active:scale-95 tabular-nums"
                >
                  {nextStartPowerCost === null ? 'MAX' : `🍎 ${nextStartPowerCost}`}
                </button>
              </div>

              {/* Unlockable Drone Models */}
              <div className="space-y-2 pt-0.5">
                {DRONE_CATALOG.map(drone => {
                  const unlocked = upgrades.unlockedDrones.includes(drone.id);
                  const selected = upgrades.selectedDrone === drone.id;
                  const canAfford = fruitBank >= drone.cost;
                  return (
                    <div
                      key={drone.id}
                      className={`flex items-center justify-between gap-2 rounded-xl p-2.5 border transition ${
                        selected
                          ? `${drone.accentBg} ${drone.accentBorder} shadow-sm`
                          : 'bg-white border-zinc-200/90'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-slate-900/90 border border-slate-700 flex items-center justify-center shrink-0 shadow-inner">
                          <DronePreviewSvg id={drone.id} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-extrabold text-zinc-900">
                              {drone.name}
                            </span>
                            {selected && (
                              <span className="text-[10px] font-extrabold text-emerald-700">
                                出撃中
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] sm:text-xs font-bold text-zinc-600 leading-snug">
                            {drone.perk}
                          </p>
                        </div>
                      </div>

                      {unlocked ? (
                        <button
                          type="button"
                          disabled={selected}
                          onClick={() => {
                            onUnlockOrSelectDrone(drone.id);
                            showFeedback(`${drone.name}にのりかえたよ！`);
                          }}
                          className={`shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition flex items-center gap-1 ${
                            selected
                              ? 'bg-emerald-600 text-white cursor-default'
                              : 'bg-zinc-900 hover:bg-zinc-800 text-white cursor-pointer active:scale-95'
                          }`}
                        >
                          {selected ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" /> 選択中
                            </>
                          ) : (
                            'えらぶ'
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            onUnlockOrSelectDrone(drone.id);
                            showFeedback(`${drone.name}を解放して装備したよ！`);
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm active:scale-95 flex items-center gap-1 tabular-nums"
                        >
                          <Lock className="w-3 h-3 shrink-0" /> 🍎 {drone.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Fixed Bottom Footer */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 bg-white border-t border-zinc-200 flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-bold text-zinc-500">
            果物14こでフィーバー・虫15匹ごとに🍎+3！
          </span>
          <button
            type="button"
            onClick={onClose}
            className="child-button !text-sm sm:!text-base !px-6 sm:!px-8 !py-2 whitespace-nowrap shrink-0"
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeft className="w-4 h-4 shrink-0" /> もどる
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

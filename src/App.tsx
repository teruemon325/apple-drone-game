/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Drone, 
  Target, 
  Shield, 
  Zap, 
  Skull, 
  Trophy, 
  Play, 
  Pause,
  Home,
  Heart,
  Sparkles,
  RotateCcw,
  Cpu,
  Leaf,
  Wind,
  Bug,
  Volume2,
  VolumeX,
  ShoppingBag,
  Bomb,
  Magnet,
  Bot,
  BookOpen
} from 'lucide-react';
import { 
  Player, 
  Enemy, 
  Bullet, 
  Apple, 
  Particle, 
  FloatingText,
  GameState, 
  GameStage, 
  EnemyType,
  AppleType,
  DroneId,
  ShopLoadout,
  PermanentUpgrades
} from './types';
import { soundManager } from './sound';
import { EndingSequence } from './components/EndingSequence';
import { GameGuide } from './components/GameGuide';
import {
  OrchardShop,
  DRONE_CATALOG,
  SHOP_ITEM_COSTS,
  START_POWER_COSTS,
  MAX_SHIELD_CHARGES,
  MAX_MINI_DRONES,
  MAX_BOMBS,
  MAX_CONTINUES_CAP,
  MAX_START_POWER_BONUS,
} from './components/OrchardShop';
import { getPilotRank, getNextPilotRank, getPilotRankProgressPct } from './ranks';
import titleBackdropUrl from './assets/images/title_orchard_action_1798689393985.jpg';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 800;

const STAGES: GameStage[] = [
  'SPRING',
  'SUMMER',
  'AUTUMN',
  'FINAL',
  'URA_SPRING',
  'URA_SUMMER',
  'URA_AUTUMN',
  'URA_FINAL',
];

const isUraStage = (stage: GameStage): boolean => stage.startsWith('URA_');

const STAGES_JP: Record<GameStage, string> = {
  SPRING: '春：おはな',
  SUMMER: '夏：ぐんぐん',
  AUTUMN: '秋：しゅうかく',
  FINAL: '冬：あらし',
  URA_SPRING: 'うら春：ほたるの森',
  URA_SUMMER: 'うら夏：砂ばく',
  URA_AUTUMN: 'うら秋：まほうの月夜',
  URA_FINAL: 'うら最後：大魔王の城',
};

const MAX_WEAPON_LEVEL = 10;
const OVERBOOST_EXP_NEEDED = 5;
const MAX_CONTINUES = 2;
const FEVER_TARGET = 14;
const FEVER_DURATION_MS = 4500;
const BUG_MILESTONE_STEP = 15;
const COMBO_WINDOW_MS = 2800;
const HIGH_SCORE_KEY = 'apple_catch_high_score';
const URA_UNLOCKED_KEY = 'apple_catch_ura_unlocked';
const FRUIT_BANK_KEY = 'apple_catch_fruit_bank';
const TOTAL_SCORE_KEY = 'apple_catch_total_score';
const UPGRADES_KEY = 'apple_catch_permanent_upgrades';
const LOADOUT_KEY = 'apple_catch_shop_loadout';

const DEFAULT_UPGRADES: PermanentUpgrades = {
  unlockedDrones: ['STANDARD'],
  selectedDrone: 'STANDARD',
  startPowerBonus: 0,
};

const DEFAULT_LOADOUT: ShopLoadout = {
  shieldCharges: 0,
  miniDrones: 0,
  hasMagnet: false,
  bombs: 0,
};

// Number of green apples (王林) required to advance from each weapon level
const WEAPON_EXP_TABLE: Record<number, number> = {
  1: 2,
  2: 3,
  3: 3,
  4: 4,
  5: 4,
  6: 5,
  7: 5,
  8: 6,
  9: 7,
  10: 0,
};

const STAGE_DURATION_MS: Record<GameStage, number> = {
  SPRING: 32000,
  SUMMER: 34000,
  AUTUMN: 36000,
  FINAL: 38000,
  URA_SPRING: 36000,
  URA_SUMMER: 38000,
  URA_AUTUMN: 36000,
  URA_FINAL: 40000,
};

const BOSS_CONFIG: Record<
  GameStage,
  {
    name: string;
    hp: number;
    speed: number;
    shootInterval: number;
    bulletDamage: number;
    accentColor: string;
  }
> = {
  SPRING: { name: '女王バチ', hp: 250, speed: 2.2, shootInterval: 1650, bulletDamage: 11, accentColor: '#facc15' },
  SUMMER: { name: '大バッタ', hp: 460, speed: 3.0, shootInterval: 1520, bulletDamage: 13, accentColor: '#a3e635' },
  AUTUMN: { name: '大カラス', hp: 700, speed: 3.8, shootInterval: 1360, bulletDamage: 16, accentColor: '#c084fc' },
  FINAL: { name: '虫キング', hp: 1080, speed: 4.2, shootInterval: 1220, bulletDamage: 19, accentColor: '#f87171' },
  URA_SPRING: { name: 'まぼろしチョウ', hp: 1280, speed: 3.4, shootInterval: 1350, bulletDamage: 16, accentColor: '#f472b6' },
  URA_SUMMER: { name: '砂ばく大サソリ', hp: 1500, speed: 4.2, shootInterval: 1320, bulletDamage: 17, accentColor: '#fb923c' },
  URA_AUTUMN: { name: 'まほう大フクロウ', hp: 1620, speed: 3.7, shootInterval: 1420, bulletDamage: 16, accentColor: '#a78bfa' },
  URA_FINAL: { name: '大魔王ドラゴン', hp: 2200, speed: 4.4, shootInterval: 1250, bulletDamage: 20, accentColor: '#ef4444' },
};

const STAGE_SPAWN_RATE: Record<GameStage, number> = {
  SPRING: 720,
  SUMMER: 540,
  AUTUMN: 400,
  FINAL: 320,
  URA_SPRING: 460,
  URA_SUMMER: 420,
  URA_AUTUMN: 440,
  URA_FINAL: 350,
};

const STAGE_COLLISION_DAMAGE: Record<GameStage, number> = {
  SPRING: 16,
  SUMMER: 20,
  AUTUMN: 24,
  FINAL: 26,
  URA_SPRING: 22,
  URA_SUMMER: 22,
  URA_AUTUMN: 22,
  URA_FINAL: 26,
};

const getComboMultiplier = (combo: number): number => {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
};

const getDroneColors = (droneId: DroneId) => {
  switch (droneId) {
    case 'SPEEDSTER':
      return {
        main: '#2563eb',
        dark: '#1e3a8a',
        light: '#93c5fd',
        accent: '#facc15',
        visor: '#fde047',
        bulletMain: '#38bdf8',
        bulletLight: '#bae6fd',
      };
    case 'MAGNET':
      return {
        main: '#10b981',
        dark: '#065f46',
        light: '#a3e635',
        accent: '#bef264',
        visor: '#ecfccb',
        bulletMain: '#34d399',
        bulletLight: '#a7f3d0',
      };
    case 'GUARD':
      return {
        main: '#4f46e5',
        dark: '#1e1b4b',
        light: '#c4b5fd',
        accent: '#fbbf24',
        visor: '#38bdf8',
        bulletMain: '#a78bfa',
        bulletLight: '#fde047',
      };
    case 'STANDARD':
    default:
      return {
        main: '#ef4444',
        dark: '#991b1b',
        light: '#fca5a5',
        accent: '#ffffff',
        visor: '#38bdf8',
        bulletMain: '#fb7185',
        bulletLight: '#fecdd3',
      };
  }
};

interface StageEnemyInfo {
  emoji: string;
  name: string;
  desc: string;
  isNew?: boolean;
}

const STAGE_BRIEFING: Record<
  GameStage,
  {
    stageNum: number;
    tagline: string;
    headerGradient: string;
    accentText: string;
    bossEmoji: string;
    bossAttackDesc: string;
    enemies: StageEnemyInfo[];
  }
> = {
  SPRING: {
    stageNum: 1,
    tagline: 'あたたかい春の農園を守ろう！',
    headerGradient: 'from-emerald-600 to-green-700',
    accentText: 'text-emerald-700',
    bossEmoji: '🐝',
    bossAttackDesc: '黄色いはりを3本、ねらってうってくるよ！',
    enemies: [
      { emoji: '🐛', name: 'イモムシ', desc: 'ゆっくりおりてくるよ', isNew: true },
    ],
  },
  SUMMER: {
    stageNum: 2,
    tagline: '元気な夏の虫たちがやってきた！',
    headerGradient: 'from-sky-600 to-emerald-700',
    accentText: 'text-sky-700',
    bossEmoji: '🦗',
    bossAttackDesc: 'ぴょんぴょんとびはねて、たねを4つ投げてくるよ！',
    enemies: [
      { emoji: '🐛', name: 'イモムシ', desc: 'ゆっくりおりてくるよ' },
      { emoji: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ！', isNew: true },
    ],
  },
  AUTUMN: {
    stageNum: 3,
    tagline: 'もうすぐしゅうかく！空からも気をつけて！',
    headerGradient: 'from-amber-600 to-orange-700',
    accentText: 'text-amber-700',
    bossEmoji: '🐦‍⬛',
    bossAttackDesc: 'むらさきのはね5まいと、速い2れんしゃで攻撃！',
    enemies: [
      { emoji: '🐛', name: 'イモムシ', desc: 'ゆっくりおりてくるよ' },
      { emoji: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { emoji: '🐦', name: '鳥', desc: 'とっても速いよ！', isNew: true },
    ],
  },
  FINAL: {
    stageNum: 4,
    tagline: '表ステージの最後！あらしの中で農園を守ろう！',
    headerGradient: 'from-slate-700 to-indigo-900',
    accentText: 'text-indigo-700',
    bossEmoji: '👾',
    bossAttackDesc: '星のたま6こと、レーザー4れんしゃの強敵ボス！',
    enemies: [
      { emoji: '🐛', name: 'イモムシ', desc: 'ゆっくりおりてくるよ' },
      { emoji: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { emoji: '🐦', name: '鳥', desc: 'とっても速いよ！' },
      { emoji: '🦠', name: 'カビ', desc: 'かたいよ！たくさん当てよう', isNew: true },
    ],
  },
  URA_SPRING: {
    stageNum: 5,
    tagline: 'うらステージ開幕！光る森の虫たちを止めよう！',
    headerGradient: 'from-teal-700 to-emerald-900',
    accentText: 'text-teal-700',
    bossEmoji: '🦋',
    bossAttackDesc: '8の字にとびながら、花びらの輪と3本ショットをうつよ！',
    enemies: [
      { emoji: '🕷️', name: 'クモ', desc: 'ゆらゆら動いてねらいうち！', isNew: true },
      { emoji: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { emoji: '🐛', name: 'イモムシ', desc: 'パワーアップして登場' },
    ],
  },
  URA_SUMMER: {
    stageNum: 6,
    tagline: 'あつい砂ばくのオアシスを守りぬこう！',
    headerGradient: 'from-orange-700 to-amber-900',
    accentText: 'text-orange-700',
    bossEmoji: '🦂',
    bossAttackDesc: 'すばやく走って、カーブするはりと3本攻撃をだすよ！',
    enemies: [
      { emoji: '🦇', name: 'コウモリ', desc: 'ななめに素早く飛んでくるよ！', isNew: true },
      { emoji: '🕷️', name: 'クモ', desc: 'ゆらゆら動いてねらいうち' },
      { emoji: '🐦', name: '鳥', desc: 'とっても速いよ！' },
      { emoji: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ' },
    ],
  },
  URA_AUTUMN: {
    stageNum: 7,
    tagline: 'ふしぎな月夜！手ごわい虫たちが勢ぞろい！',
    headerGradient: 'from-purple-700 to-indigo-950',
    accentText: 'text-purple-700',
    bossEmoji: '🦉',
    bossAttackDesc: '5まいのはねの波と、3本のまほう星で攻撃してくるよ！',
    enemies: [
      { emoji: '🦂', name: 'サソリ', desc: 'かたくて2本のたまをうつよ！', isNew: true },
      { emoji: '🦇', name: 'コウモリ', desc: 'ななめに素早く飛んでくる' },
      { emoji: '🕷️', name: 'クモ', desc: 'ゆらゆら動いてねらいうち' },
      { emoji: '🦠', name: 'カビ', desc: 'かたいよ！たくさん当てよう' },
    ],
  },
  URA_FINAL: {
    stageNum: 8,
    tagline: 'ほんとうの最終決戦！大魔王ドラゴンをたおそう！',
    headerGradient: 'from-rose-800 to-slate-950',
    accentText: 'text-rose-700',
    bossEmoji: '🐉',
    bossAttackDesc: '8本の星の輪・5本のほのお・4れんメテオの最強ラスボス！',
    enemies: [
      { emoji: '🕷️', name: 'クモ', desc: 'ゆらゆら動いてねらいうち' },
      { emoji: '🦇', name: 'コウモリ', desc: 'ななめに素早く飛んでくる' },
      { emoji: '🦂', name: 'サソリ', desc: 'かたくて2本のたまをうつ' },
      { emoji: '🦠', name: 'カビ', desc: 'かたいよ！たくさん当てよう' },
    ],
  },
};

const FRUIT_GUIDE = [
  { icon: '🍎', name: 'ふじ', shortDesc: '元気回復', flip: false },
  { icon: '🍏', name: '王林', shortDesc: 'パワーUP', flip: false },
  { icon: '🍑', name: 'もも', shortDesc: '川でスピードUP', flip: true },
] as const;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    stage: 'SPRING',
    level: 1,
    time: 0,
    stageProgress: 0,
    continuesLeft: MAX_CONTINUES,
    reviveToBoss: false,
  });

  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [uraUnlocked, setUraUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(URA_UNLOCKED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [fruitBank, setFruitBank] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FRUIT_BANK_KEY) || '0');
      return Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0;
    } catch {
      return 0;
    }
  });

  const [totalScore, setTotalScore] = useState<number>(() => {
    try {
      const savedTotal = Number(localStorage.getItem(TOTAL_SCORE_KEY) || '0');
      const savedHigh = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
      const validTotal = Number.isFinite(savedTotal) && savedTotal > 0 ? Math.floor(savedTotal) : 0;
      const validHigh = Number.isFinite(savedHigh) && savedHigh > 0 ? Math.floor(savedHigh) : 0;
      return Math.max(validTotal, validHigh);
    } catch {
      return 0;
    }
  });

  const [upgrades, setUpgrades] = useState<PermanentUpgrades>(() => {
    try {
      const raw = localStorage.getItem(UPGRADES_KEY);
      if (!raw) return DEFAULT_UPGRADES;
      const parsed = JSON.parse(raw) as Partial<PermanentUpgrades>;
      const validIds: DroneId[] = ['STANDARD', 'SPEEDSTER', 'MAGNET', 'GUARD'];
      const unlocked = Array.isArray(parsed.unlockedDrones)
        ? parsed.unlockedDrones.filter((id): id is DroneId => validIds.includes(id))
        : ['STANDARD'];
      if (!unlocked.includes('STANDARD')) unlocked.unshift('STANDARD');
      const selected =
        parsed.selectedDrone && unlocked.includes(parsed.selectedDrone)
          ? parsed.selectedDrone
          : 'STANDARD';
      const bonus =
        typeof parsed.startPowerBonus === 'number'
          ? Math.max(0, Math.min(MAX_START_POWER_BONUS, Math.floor(parsed.startPowerBonus)))
          : 0;
      return { unlockedDrones: unlocked, selectedDrone: selected, startPowerBonus: bonus };
    } catch {
      return DEFAULT_UPGRADES;
    }
  });

  const [loadout, setLoadout] = useState<ShopLoadout>(() => {
    try {
      const raw = localStorage.getItem(LOADOUT_KEY);
      if (!raw) return DEFAULT_LOADOUT;
      const parsed = JSON.parse(raw) as Partial<ShopLoadout>;
      return {
        shieldCharges: Math.max(0, Math.min(MAX_SHIELD_CHARGES, Number(parsed.shieldCharges) || 0)),
        miniDrones: Math.max(0, Math.min(MAX_MINI_DRONES, Number(parsed.miniDrones) || 0)),
        hasMagnet: Boolean(parsed.hasMagnet),
        bombs: Math.max(0, Math.min(MAX_BOMBS, Number(parsed.bombs) || 0)),
      };
    } catch {
      return DEFAULT_LOADOUT;
    }
  });

  const [showShop, setShowShop] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [feverActive, setFeverActive] = useState<boolean>(false);
  const [stageClearBonus, setStageClearBonus] = useState<{
    bugs: number;
    scoreBonus: number;
    fruitBonus: number;
    rank: string;
  } | null>(null);

  const [isMuted, setIsMuted] = useState<boolean>(() => soundManager.isMuted());
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const isPausedRef = useRef<boolean>(false);
  const loadoutRef = useRef<ShopLoadout>(loadout);
  const upgradesRef = useRef<PermanentUpgrades>(upgrades);
  const feverActiveRef = useRef<boolean>(false);
  const totalScoreRef = useRef<number>(totalScore);

  const canPause = gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE';

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    loadoutRef.current = loadout;
    try {
      localStorage.setItem(LOADOUT_KEY, JSON.stringify(loadout));
    } catch {
      // ignore storage errors
    }
  }, [loadout]);

  useEffect(() => {
    upgradesRef.current = upgrades;
    try {
      localStorage.setItem(UPGRADES_KEY, JSON.stringify(upgrades));
    } catch {
      // ignore storage errors
    }
  }, [upgrades]);

  useEffect(() => {
    try {
      localStorage.setItem(FRUIT_BANK_KEY, String(fruitBank));
    } catch {
      // ignore storage errors
    }
  }, [fruitBank]);

  useEffect(() => {
    totalScoreRef.current = totalScore;
    try {
      localStorage.setItem(TOTAL_SCORE_KEY, String(totalScore));
    } catch {
      // ignore storage errors
    }
  }, [totalScore]);

  const earnFruit = useCallback((amount = 1) => {
    setFruitBank(prev => prev + amount);
  }, []);

  const spendFruit = useCallback((cost: number): boolean => {
    let ok = false;
    setFruitBank(prev => {
      if (prev >= cost) {
        ok = true;
        return prev - cost;
      }
      return prev;
    });
    return ok;
  }, []);

  const handleBuyShield = useCallback(() => {
    if (fruitBank < SHOP_ITEM_COSTS.SHIELD || loadout.shieldCharges >= MAX_SHIELD_CHARGES) return;
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.SHIELD);
    setLoadout(prev => ({
      ...prev,
      shieldCharges: Math.min(MAX_SHIELD_CHARGES, prev.shieldCharges + 2),
    }));
  }, [fruitBank, loadout.shieldCharges, spendFruit]);

  const handleBuyMagnet = useCallback(() => {
    if (
      fruitBank < SHOP_ITEM_COSTS.MAGNET ||
      loadout.hasMagnet ||
      upgrades.selectedDrone === 'MAGNET'
    ) {
      return;
    }
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.MAGNET);
    setLoadout(prev => ({ ...prev, hasMagnet: true }));
  }, [fruitBank, loadout.hasMagnet, upgrades.selectedDrone, spendFruit]);

  const handleBuyBomb = useCallback(() => {
    if (fruitBank < SHOP_ITEM_COSTS.BOMB || loadout.bombs >= MAX_BOMBS) return;
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.BOMB);
    setLoadout(prev => ({ ...prev, bombs: Math.min(MAX_BOMBS, prev.bombs + 1) }));
  }, [fruitBank, loadout.bombs, spendFruit]);

  const handleBuyMiniDrone = useCallback(() => {
    if (fruitBank < SHOP_ITEM_COSTS.MINI_DRONE || loadout.miniDrones >= MAX_MINI_DRONES) return;
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.MINI_DRONE);
    setLoadout(prev => ({ ...prev, miniDrones: Math.min(MAX_MINI_DRONES, prev.miniDrones + 1) }));
  }, [fruitBank, loadout.miniDrones, spendFruit]);

  const handleBuyContinue = useCallback(() => {
    if (fruitBank < SHOP_ITEM_COSTS.CONTINUE || gameState.continuesLeft >= MAX_CONTINUES_CAP) {
      return;
    }
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.CONTINUE);
    setGameState(prev => ({
      ...prev,
      continuesLeft: Math.min(MAX_CONTINUES_CAP, prev.continuesLeft + 1),
    }));
  }, [fruitBank, gameState.continuesLeft, spendFruit]);

  const handleBuyStartPower = useCallback(() => {
    if (upgrades.startPowerBonus >= MAX_START_POWER_BONUS) return;
    const cost = START_POWER_COSTS[upgrades.startPowerBonus];
    if (fruitBank < cost) return;
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(cost);
    setUpgrades(prev => ({
      ...prev,
      startPowerBonus: Math.min(MAX_START_POWER_BONUS, prev.startPowerBonus + 1),
    }));
    if (
      gameState.status === 'STAGE_INTRO' ||
      gameState.status === 'STAGE_CLEAR' ||
      gameState.status === 'GAMEOVER'
    ) {
      setPlayer(prev => {
        const nextLevel = Math.min(MAX_WEAPON_LEVEL, prev.weaponLevel + 1);
        const updated = { ...prev, weaponLevel: nextLevel };
        playerRef.current = updated;
        return updated;
      });
    }
  }, [fruitBank, upgrades.startPowerBonus, spendFruit, gameState.status]);

  const handleUnlockOrSelectDrone = useCallback(
    (id: DroneId) => {
      const spec = DRONE_CATALOG.find(d => d.id === id);
      if (!spec) return;
      soundManager.unlock();
      const alreadyUnlocked = upgrades.unlockedDrones.includes(id);
      if (alreadyUnlocked) {
        soundManager.playButtonClick();
        setUpgrades(prev => ({ ...prev, selectedDrone: id }));
      } else {
        if (fruitBank < spec.cost) return;
        soundManager.playShopBuy();
        spendFruit(spec.cost);
        setUpgrades(prev => ({
          ...prev,
          unlockedDrones: [...prev.unlockedDrones, id],
          selectedDrone: id,
        }));
      }

      // Apply selected drone stats cleanly if currently between stages
      const nextMaxHp = id === 'GUARD' ? 115 : 100;
      const baseSpeed = (isUraStage(gameState.stage) ? 7.5 : 6) + (id === 'SPEEDSTER' ? 2.0 : 0);
      setPlayer(prev => {
        const updated = {
          ...prev,
          maxHealth: nextMaxHp,
          health: Math.min(nextMaxHp, Math.max(prev.health, id === 'GUARD' ? nextMaxHp : prev.health)),
          speed: baseSpeed,
        };
        playerRef.current = updated;
        return updated;
      });
      if (id === 'GUARD') {
        setLoadout(prev => ({ ...prev, shieldCharges: Math.max(prev.shieldCharges, 1) }));
      }
    },
    [fruitBank, upgrades.unlockedDrones, spendFruit, gameState.stage]
  );

  const handleToggleMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const togglePause = useCallback(() => {
    if (gameState.status !== 'PLAYING' && gameState.status !== 'BOSS_BATTLE') return;
    soundManager.unlock();
    soundManager.playButtonClick();
    setIsPaused(prev => {
      const next = !prev;
      isPausedRef.current = next;
      if (next) {
        entitiesRef.current.keys.clear();
        entitiesRef.current.lastTouchPos = null;
      } else {
        setShowGuide(false);
        entitiesRef.current.lastFrameTime = performance.now();
      }
      return next;
    });
  }, [gameState.status]);

  const resumeGame = useCallback(() => {
    if (!isPausedRef.current) return;
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowGuide(false);
    entitiesRef.current.lastFrameTime = performance.now();
  }, []);

  const returnToTitle = useCallback(() => {
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowGuide(false);
    setShowShop(false);
    entitiesRef.current.keys.clear();
    entitiesRef.current.lastTouchPos = null;
    entitiesRef.current.enemies = [];
    entitiesRef.current.bullets = [];
    entitiesRef.current.apples = [];
    entitiesRef.current.particles = [];
    entitiesRef.current.floatingTexts = [];
    entitiesRef.current.bossSpawned = false;
    setGameState({
      status: 'START',
      stage: 'SPRING',
      level: 1,
      time: 0,
      stageProgress: 0,
      continuesLeft: MAX_CONTINUES,
      reviveToBoss: false,
    });
  }, []);

  useEffect(() => {
    if (gameState.status === 'PLAYING') {
      if (isPaused) {
        soundManager.pauseBgm();
      } else {
        soundManager.startBgm(gameState.stage);
        soundManager.resumeBgm();
      }
    } else if (gameState.status === 'BOSS_BATTLE') {
      if (isPaused) {
        soundManager.pauseBgm();
      } else {
        soundManager.startBgm(isUraStage(gameState.stage) ? 'URA_BOSS' : 'BOSS');
        soundManager.resumeBgm();
      }
    } else if (gameState.status === 'STAGE_CLEAR') {
      setIsPaused(false);
      isPausedRef.current = false;
      soundManager.stopBgm();
      soundManager.playStageClear();
      if (gameState.stage === 'FINAL') {
        setUraUnlocked(true);
        try {
          localStorage.setItem(URA_UNLOCKED_KEY, 'true');
        } catch {
          // ignore storage errors
        }
      }
    } else if (gameState.status === 'ENDING') {
      setIsPaused(false);
      isPausedRef.current = false;
      soundManager.stopBgm();
      soundManager.playGrandFanfare();
      const bgmTimer = window.setTimeout(() => {
        soundManager.startBgm('ENDING');
      }, 1150);
      return () => {
        window.clearTimeout(bgmTimer);
      };
    } else if (gameState.status === 'GAMEOVER') {
      setIsPaused(false);
      isPausedRef.current = false;
      soundManager.stopBgm();
      soundManager.playGameOver();
    } else {
      setIsPaused(false);
      isPausedRef.current = false;
      soundManager.stopBgm();
    }
  }, [gameState.status, gameState.stage, isPaused]);

  useEffect(() => {
    return () => {
      soundManager.stopBgm();
    };
  }, []);

  const [player, setPlayer] = useState<Player>({
    id: 'player',
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - 100,
    width: 50,
    height: 50,
    speed: 6,
    health: 100,
    maxHealth: 100,
    weaponLevel: 1,
    weaponExp: 0,
    overboostLevel: 0,
    score: 0,
    scoreBreakdown: { bugs: 0, fruits: 0, bonus: 0 },
    harvestCount: 0,
    bugsDefeated: 0,
    stageBugsDefeated: 0,
  });

  // Game objects refs for the loop
  const entitiesRef = useRef<{
    enemies: Enemy[];
    bullets: Bullet[];
    apples: Apple[];
    particles: Particle[];
    floatingTexts: FloatingText[];
    keys: Set<string>;
    lastFrameTime: number;
    elapsedMs: number;
    frameCount: number;
    spawnTimer: number;
    stageTimer: number;
    bgOffset: number;
    lastTouchPos: { x: number; y: number } | null;
    screenShake: number;
    damageFlash: number;
    invincibleUntil: number;
    feverCharge: number;
    feverUntil: number;
    bombWave: { x: number; y: number; radius: number; alpha: number } | null;
    bugCombo: number;
    comboExpiresAt: number;
    bossSpawned: boolean;
  }>({
    enemies: [],
    bullets: [],
    apples: [],
    particles: [],
    floatingTexts: [],
    keys: new Set(),
    lastFrameTime: 0,
    elapsedMs: 0,
    frameCount: 0,
    spawnTimer: 0,
    stageTimer: 0,
    bgOffset: 0,
    lastTouchPos: null,
    screenShake: 0,
    damageFlash: 0,
    invincibleUntil: 0,
    feverCharge: 0,
    feverUntil: 0,
    bombWave: null,
    bugCombo: 0,
    comboExpiresAt: 0,
    bossSpawned: false,
  });

  const playerRef = useRef<Player>(player);

  useEffect(() => {
    playerRef.current = player;
    if (player.score > highScore) {
      setHighScore(player.score);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(player.score));
      } catch {
        // ignore storage errors
      }
    }
  }, [player, highScore]);

  const startRun = (startingStage: GameStage, startWeaponLevel: number) => {
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowShop(false);
    setShowGuide(false);
    setFeverActive(false);
    setStageClearBonus(null);
    feverActiveRef.current = false;

    const curUpgrades = upgradesRef.current;
    const isGuard = curUpgrades.selectedDrone === 'GUARD';
    const isSpeedster = curUpgrades.selectedDrone === 'SPEEDSTER';
    const effectiveWeaponLevel = Math.min(
      MAX_WEAPON_LEVEL,
      startWeaponLevel + curUpgrades.startPowerBonus
    );
    const maxHp = isGuard ? 115 : 100;
    const baseSpeed = (startWeaponLevel >= 5 ? 7.5 : 6) + (isSpeedster ? 2.0 : 0);

    if (isGuard) {
      setLoadout(prev => ({ ...prev, shieldCharges: Math.max(prev.shieldCharges, 1) }));
    }

    const stageIdx = STAGES.indexOf(startingStage);
    setGameState({
      status: 'STAGE_INTRO',
      stage: startingStage,
      level: stageIdx + 1,
      time: 0,
      stageProgress: 0,
      continuesLeft: MAX_CONTINUES,
      reviveToBoss: false,
    });
    const nextPlayer: Player = {
      id: 'player',
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 100,
      width: 50,
      height: 50,
      speed: baseSpeed,
      health: maxHp,
      maxHealth: maxHp,
      weaponLevel: effectiveWeaponLevel,
      weaponExp: 0,
      overboostLevel: 0,
      score: 0,
      scoreBreakdown: { bugs: 0, fruits: 0, bonus: 0 },
      harvestCount: 0,
      bugsDefeated: 0,
      stageBugsDefeated: 0,
    };
    playerRef.current = nextPlayer;
    setPlayer(nextPlayer);
    entitiesRef.current = {
      enemies: [],
      bullets: [],
      apples: [],
      particles: [],
      floatingTexts: [],
      keys: entitiesRef.current.keys,
      lastFrameTime: performance.now(),
      elapsedMs: 0,
      frameCount: 0,
      spawnTimer: 0,
      stageTimer: 0,
      bgOffset: 0,
      lastTouchPos: null,
      screenShake: 0,
      damageFlash: 0,
      invincibleUntil: 0,
      feverCharge: 0,
      feverUntil: 0,
      bombWave: null,
      bugCombo: 0,
      comboExpiresAt: 0,
      bossSpawned: false,
    };
  };

  const startGame = () => startRun('SPRING', 1);
  const startUraGame = () => startRun('URA_SPRING', 5);

  const beginStagePlay = useCallback(() => {
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowShop(false);
    setFeverActive(false);
    setStageClearBonus(null);
    feverActiveRef.current = false;

    if (upgradesRef.current.selectedDrone === 'GUARD') {
      setLoadout(prev => ({ ...prev, shieldCharges: Math.max(prev.shieldCharges, 1) }));
    }

    playerRef.current = { ...playerRef.current, stageBugsDefeated: 0 };
    setPlayer(prev => ({ ...prev, stageBugsDefeated: 0 }));

    entitiesRef.current.lastFrameTime = performance.now();
    entitiesRef.current.elapsedMs = 0;
    entitiesRef.current.stageTimer = 0;
    entitiesRef.current.spawnTimer = 0;
    entitiesRef.current.enemies = [];
    entitiesRef.current.bullets = [];
    entitiesRef.current.apples = [];
    entitiesRef.current.screenShake = 0;
    entitiesRef.current.damageFlash = 0;
    entitiesRef.current.invincibleUntil = 1200;
    entitiesRef.current.feverUntil = 0;
    entitiesRef.current.bombWave = null;
    entitiesRef.current.bugCombo = 0;
    entitiesRef.current.comboExpiresAt = 0;
    entitiesRef.current.bossSpawned = false;
    setGameState(prev => ({ ...prev, status: 'PLAYING', stageProgress: 0, reviveToBoss: false }));
  }, []);

  const spawnBoss = (stage: GameStage) => {
    if (entitiesRef.current.bossSpawned || entitiesRef.current.enemies.some(e => e.isBoss)) {
      return;
    }
    entitiesRef.current.bossSpawned = true;
    const cfg = BOSS_CONFIG[stage];
    const boss: Enemy = {
      id: 'boss-' + stage,
      x: CANVAS_WIDTH / 2,
      y: -100,
      width: 120,
      height: 120,
      type: 'BOSS',
      health: cfg.hp,
      maxHealth: cfg.hp,
      speed: cfg.speed,
      vx: cfg.speed,
      vy: 2.5,
      scoreValue: isUraStage(stage) ? 8000 : 5000,
      lastShotTime: entitiesRef.current.elapsedMs,
      isBoss: true,
      shotCount: 0,
    };
    entitiesRef.current.enemies.push(boss);
    entitiesRef.current.spawnTimer = 0;
    soundManager.playBossAppear();
    setGameState(prev => ({ ...prev, status: 'BOSS_BATTLE' }));
  };

  const reviveGame = () => {
    if (gameState.continuesLeft <= 0) return;
    soundManager.unlock();
    soundManager.playRevive();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowShop(false);
    setFeverActive(false);
    feverActiveRef.current = false;

    const isGuard = upgradesRef.current.selectedDrone === 'GUARD';
    if (isGuard) {
      setLoadout(prev => ({ ...prev, shieldCharges: Math.max(prev.shieldCharges, 1) }));
    }

    const restoredPlayer: Player = {
      ...playerRef.current,
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT - 100,
      health: playerRef.current.maxHealth,
    };
    playerRef.current = restoredPlayer;
    setPlayer(restoredPlayer);

    entitiesRef.current.lastFrameTime = performance.now();
    entitiesRef.current.elapsedMs = 0;
    entitiesRef.current.stageTimer = 0;
    entitiesRef.current.spawnTimer = 0;
    entitiesRef.current.enemies = [];
    entitiesRef.current.bullets = [];
    entitiesRef.current.apples = [];
    entitiesRef.current.particles = [];
    entitiesRef.current.screenShake = 0;
    entitiesRef.current.damageFlash = 0;
    entitiesRef.current.invincibleUntil = 2200;
    entitiesRef.current.feverUntil = 0;
    entitiesRef.current.bombWave = null;
    entitiesRef.current.bugCombo = 0;
    entitiesRef.current.comboExpiresAt = 0;
    entitiesRef.current.floatingTexts = [
      {
        id: 'revive-' + Date.now(),
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 150,
        text: '復活！ がんばろう！',
        color: '#fde047',
        life: 1.3,
      },
    ];

    if (gameState.reviveToBoss) {
      entitiesRef.current.bossSpawned = true;
      const cfg = BOSS_CONFIG[gameState.stage];
      entitiesRef.current.enemies.push({
        id: 'boss-' + gameState.stage + '-' + Date.now(),
        x: CANVAS_WIDTH / 2,
        y: -100,
        width: 120,
        height: 120,
        type: 'BOSS',
        health: cfg.hp,
        maxHealth: cfg.hp,
        speed: cfg.speed,
        vx: cfg.speed,
        vy: 2.5,
        scoreValue: isUraStage(gameState.stage) ? 8000 : 5000,
        lastShotTime: 0,
        isBoss: true,
        shotCount: 0,
      });
      setGameState(prev => ({
        ...prev,
        status: 'BOSS_BATTLE',
        continuesLeft: Math.max(0, prev.continuesLeft - 1),
      }));
    } else {
      entitiesRef.current.bossSpawned = false;
      setGameState(prev => ({
        ...prev,
        status: 'PLAYING',
        stageProgress: 0,
        continuesLeft: Math.max(0, prev.continuesLeft - 1),
      }));
    }
  };

  const spawnEnemy = (stage: GameStage) => {
    let types: EnemyType[] = ['CATERPILLAR'];
    if (stage === 'SUMMER') types = ['CATERPILLAR', 'STINKBUG'];
    else if (stage === 'AUTUMN') types = ['CATERPILLAR', 'STINKBUG', 'BIRD'];
    else if (stage === 'FINAL') types = ['CATERPILLAR', 'STINKBUG', 'BIRD', 'MOLD'];
    else if (stage === 'URA_SPRING') types = ['SPIDER', 'SPIDER', 'STINKBUG', 'CATERPILLAR'];
    else if (stage === 'URA_SUMMER') types = ['BAT', 'BAT', 'SPIDER', 'BIRD', 'STINKBUG'];
    else if (stage === 'URA_AUTUMN') types = ['SCORPION', 'BAT', 'SPIDER', 'CATERPILLAR', 'MOLD'];
    else if (stage === 'URA_FINAL') types = ['SCORPION', 'BAT', 'SPIDER', 'MOLD', 'STINKBUG'];

    const type = types[Math.floor(Math.random() * types.length)];
    const x = Math.random() * (CANVAS_WIDTH - 120) + 95;
    
    const stageIdx = STAGES.indexOf(stage);
    const healthMult = 1 + Math.min(stageIdx, 4) * 0.5 + Math.max(0, stageIdx - 4) * 0.28;
    const baseHp =
      type === 'MOLD'
        ? 18
        : type === 'SCORPION'
        ? 15
        : type === 'SPIDER'
        ? 8
        : type === 'BIRD'
        ? 7
        : 6;
    const hp = Math.ceil(baseHp * healthMult);

    const enemy: Enemy = {
      id: Math.random().toString(36).substr(2, 9),
      x,
      y: -50,
      width: 40,
      height: 40,
      type,
      health: hp,
      maxHealth: hp,
      speed: type === 'BIRD' ? 9.8 : type === 'BAT' ? 6.3 : 3.2,
      vx: 0,
      vy: type === 'BIRD' ? 9.8 : type === 'BAT' ? 5.8 : 3.2,
      scoreValue: type === 'SCORPION' || type === 'MOLD' ? 240 : type === 'SPIDER' || type === 'BAT' ? 170 : 110,
      lastShotTime: entitiesRef.current.elapsedMs - 700,
      spawnX: x,
      phase: Math.random() * Math.PI * 2,
    };

    if (type === 'STINKBUG') {
      enemy.vy = 2.5;
      enemy.vx = (Math.random() - 0.5) * 3;
    } else if (type === 'SPIDER') {
      enemy.vy = 2.2;
    } else if (type === 'BAT') {
      const dir = playerRef.current.x > x ? 1 : -1;
      enemy.vx = dir * (2.6 + Math.random() * 1.6);
      enemy.vy = 5.4;
    } else if (type === 'SCORPION') {
      enemy.vy = 1.9;
      enemy.vx = (Math.random() - 0.5) * 1.6;
    }

    entitiesRef.current.enemies.push(enemy);
  };

  const spawnApple = (x?: number, y?: number) => {
    const rand = Math.random();
    let type: AppleType;
    
    if (rand < 0.58) {
      type = 'FUJI';
    } else {
      type = 'ORIN';
    }
    
    const apple: Apple = {
      id: Math.random().toString(36).substr(2, 9),
      x: x !== undefined ? x : Math.random() * (CANVAS_WIDTH - 110) + 95, // Avoid river
      y: y !== undefined ? y : -30,
      width: 30,
      height: 30,
      type,
      health: 1,
      isFalling: true,
    };
    entitiesRef.current.apples.push(apple);
  };

  const spawnPeach = () => {
    const peach: Apple = {
      id: Math.random().toString(36).substr(2, 9),
      x: Math.random() * 50 + 15, // Inside river
      y: -30,
      width: 35,
      height: 35,
      type: 'PEACH',
      health: 1,
      isFalling: true,
    };
    entitiesRef.current.apples.push(peach);
  };

  const createExplosion = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      entitiesRef.current.particles.push({
        id: Math.random().toString(36).substr(2, 9),
        x,
        y,
        width: 4,
        height: 4,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1,
        maxLife: 1,
        color,
        size: Math.random() * 4 + 2,
      });
    }
  };

  const spawnFloatingText = (x: number, y: number, text: string, color: string) => {
    entitiesRef.current.floatingTexts.push({
      id: Math.random().toString(36).substr(2, 9),
      x,
      y,
      text,
      color,
      life: 1,
    });
  };

  const recordScoreGain = useCallback(
    (points: number) => {
      if (points <= 0) return;
      const p = playerRef.current;
      const prevTotal = totalScoreRef.current;
      const nextTotal = prevTotal + points;
      totalScoreRef.current = nextTotal;
      setTotalScore(nextTotal);

      const prevRank = getPilotRank(prevTotal);
      const nextRank = getPilotRank(nextTotal);
      if (nextRank.id !== prevRank.id) {
        earnFruit(5);
        soundManager.playLevelUp();
        createExplosion(p.x, p.y, '#facc15', 28);
        spawnFloatingText(
          CANVAS_WIDTH / 2,
          Math.max(115, p.y - 76),
          `${nextRank.emoji} ランクアップ！${nextRank.title}！（🍎+5）`,
          '#fef08a'
        );
      }
    },
    [earnFruit]
  );

  const recordEnemyDefeat = useCallback(
    (e: Enemy, now: number) => {
      const refs = entitiesRef.current;
      const p = playerRef.current;

      const nextBugs = p.bugsDefeated + 1;
      const nextStageBugs = p.stageBugsDefeated + 1;

      refs.bugCombo = now <= refs.comboExpiresAt ? refs.bugCombo + 1 : 1;
      refs.comboExpiresAt = now + COMBO_WINDOW_MS;
      const comboMult = getComboMultiplier(refs.bugCombo);
      const killScore = Math.round(e.scoreValue * comboMult);

      if (!e.isBoss && (refs.bugCombo === 5 || refs.bugCombo === 10 || refs.bugCombo === 20)) {
        spawnFloatingText(
          e.x,
          Math.max(54, e.y - 24),
          `🔥 ${refs.bugCombo}コンボ！ 得点×${comboMult}`,
          '#fde047'
        );
      }

      let bonusScore = 0;
      let bonusHp = 0;
      let nextLevel = p.weaponLevel;
      let nextExp = p.weaponExp;
      let nextOverboost = p.overboostLevel;
      let didMilestoneLevelUp = false;
      let didMilestoneOverboost = false;

      // Every 15 bugs defeated triggers a Bug-Buster Milestone reward!
      if (nextBugs % BUG_MILESTONE_STEP === 0) {
        const milestoneIndex = nextBugs / BUG_MILESTONE_STEP;
        const milestoneScore = 1000 * milestoneIndex;
        bonusScore += milestoneScore;
        bonusHp += 8;
        earnFruit(3);

        if (nextLevel < MAX_WEAPON_LEVEL) {
          const needed = WEAPON_EXP_TABLE[nextLevel] || 0;
          nextExp += 1;
          if (needed > 0 && nextExp >= needed) {
            nextLevel += 1;
            nextExp = 0;
            didMilestoneLevelUp = true;
          }
        } else {
          nextExp += 1;
          if (nextExp >= OVERBOOST_EXP_NEEDED) {
            nextOverboost += 1;
            nextExp = 0;
            bonusScore += 2000;
            bonusHp += 10;
            earnFruit(2);
            didMilestoneOverboost = true;
          }
        }

        soundManager.playBugMilestone();
        createExplosion(p.x, p.y, '#4ade80', 20);
        spawnFloatingText(
          p.x,
          Math.max(64, p.y - 52),
          `🐛 ${nextBugs}匹たいじ！ 🍎+3 & +${milestoneScore.toLocaleString()}`,
          '#86efac'
        );
        if (didMilestoneLevelUp) {
          soundManager.playLevelUp();
          spawnFloatingText(
            p.x,
            Math.max(88, p.y - 78),
            nextLevel >= MAX_WEAPON_LEVEL ? '最強！ Lv.MAX' : `パワーアップ！ Lv.${nextLevel}`,
            '#fde047'
          );
        } else if (didMilestoneOverboost) {
          soundManager.playLevelUp();
          createExplosion(p.x, p.y, '#facc15', 26);
          spawnFloatingText(
            p.x,
            Math.max(88, p.y - 78),
            `🌟 オーバーブースト MAX+${nextOverboost}！（🍎+2）`,
            '#fef08a'
          );
        }
      }

      // Stage Clear Bug-Buster Bonus on Boss defeat
      if (e.isBoss) {
        const stageScoreBonus = nextStageBugs * 60;
        const stageFruitBonus = Math.min(8, Math.max(1, Math.floor(nextStageBugs / 6)));
        const rank =
          nextStageBugs >= 35
            ? '虫マスター！'
            : nextStageBugs >= 22
            ? 'すご腕ハンター'
            : 'がんばったね';
        bonusScore += stageScoreBonus;
        earnFruit(stageFruitBonus);
        setStageClearBonus({
          bugs: nextStageBugs,
          scoreBonus: stageScoreBonus,
          fruitBonus: stageFruitBonus,
          rank,
        });
      }

      const gainedScore = killScore + bonusScore;
      const updatedPlayer: Player = {
        ...p,
        score: p.score + gainedScore,
        scoreBreakdown: {
          bugs: p.scoreBreakdown.bugs + killScore,
          fruits: p.scoreBreakdown.fruits,
          bonus: p.scoreBreakdown.bonus + bonusScore,
        },
        health: Math.min(p.maxHealth, p.health + bonusHp),
        weaponLevel: nextLevel,
        weaponExp: nextExp,
        overboostLevel: nextOverboost,
        bugsDefeated: nextBugs,
        stageBugsDefeated: nextStageBugs,
      };
      playerRef.current = updatedPlayer;
      setPlayer(updatedPlayer);
      recordScoreGain(gainedScore);
    },
    [earnFruit, recordScoreGain]
  );

  const useBomb = useCallback(() => {
    if (gameState.status !== 'PLAYING' && gameState.status !== 'BOSS_BATTLE') return;
    if (isPausedRef.current) return;
    if (loadoutRef.current.bombs <= 0) return;

    const refs = entitiesRef.current;
    const p = playerRef.current;
    const now = refs.elapsedMs;

    const nextBombs = loadoutRef.current.bombs - 1;
    loadoutRef.current = { ...loadoutRef.current, bombs: nextBombs };
    setLoadout(prev => ({ ...prev, bombs: Math.max(0, prev.bombs - 1) }));

    soundManager.unlock();
    soundManager.playBomb();
    refs.screenShake = 12;
    refs.invincibleUntil = Math.max(refs.invincibleUntil, now + 1000);
    refs.bombWave = { x: p.x, y: p.y, radius: 20, alpha: 1 };
    spawnFloatingText(p.x, p.y - 44, '💣 りんごボム！！', '#fda4af');

    // Clear all enemy bullets into cheerful golden sparkles
    refs.bullets = refs.bullets.filter(b => {
      if (!b.isPlayer) {
        createExplosion(b.x, b.y, '#fde047', 4);
        return false;
      }
      return true;
    });

    // Blast all enemies on screen (strong hit to boss, instant clear to bugs)
    let defeatedBoss = false;
    refs.enemies.forEach(e => {
      if (e.health <= 0) return;
      const dmg = e.isBoss ? 180 : 999;
      e.health -= dmg;
      e.hitFlash = 1;
      createExplosion(e.x, e.y, e.isBoss ? '#fb7185' : '#fde047', e.isBoss ? 30 : 12);
      if (e.health <= 0) {
        recordEnemyDefeat(e, now);
        if (e.isBoss) {
          defeatedBoss = true;
        } else if (Math.random() < 0.2) {
          spawnApple(e.x, e.y);
        }
      }
    });

    if (defeatedBoss) {
      soundManager.playBossDefeat();
      if (gameState.stage === 'URA_FINAL') {
        setLoadout(DEFAULT_LOADOUT);
        setGameState(prev => ({ ...prev, status: 'ENDING' }));
      } else {
        setGameState(prev => ({ ...prev, status: 'STAGE_CLEAR' }));
      }
    }
  }, [gameState.status, gameState.stage, recordEnemyDefeat]);

  const shoot = (isFever = false) => {
    const p = playerRef.current;
    const refs = entitiesRef.current;
    const bullets: Bullet[] = [];
    const playerColors = getDroneColors(upgradesRef.current.selectedDrone);
    const rainbowHue = (refs.elapsedMs * 0.45) % 360;
    const feverColor = `hsl(${rainbowHue}, 95%, 62%)`;
    const mainColor = isFever ? feverColor : playerColors.bulletMain;
    const lightColor = isFever ? `hsl(${(rainbowHue + 60) % 360}, 95%, 70%)` : playerColors.bulletLight;
    const overboostMult = 1 + Math.min(10, p.overboostLevel) * 0.06;

    const makeBullet = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      damage: number,
      width: number,
      height: number,
      color: string
    ): Bullet => ({
      id: Math.random().toString(36).substr(2, 9),
      x,
      y,
      width,
      height,
      vx,
      vy,
      damage: damage * overboostMult * (isFever ? 1.15 : 1),
      isPlayer: true,
      color,
    });

    // Gradual 10-tier power-up curve (1.0 -> 15.4 dmg/volley across Surface & Ura stages)
    if (p.weaponLevel === 1) {
      bullets.push(makeBullet(p.x, p.y - 20, 0, -12, 1.0, 6, 14, mainColor));
    } else if (p.weaponLevel === 2) {
      bullets.push(makeBullet(p.x, p.y - 22, 0, -13, 1.6, 8, 18, mainColor));
    } else if (p.weaponLevel === 3) {
      bullets.push(
        makeBullet(p.x - 11, p.y - 16, 0, -12.5, 1.2, 6, 15, mainColor),
        makeBullet(p.x + 11, p.y - 16, 0, -12.5, 1.2, 6, 15, mainColor)
      );
    } else if (p.weaponLevel === 4) {
      bullets.push(
        makeBullet(p.x - 14, p.y - 12, -2.0, -12.5, 1.1, 6, 15, lightColor),
        makeBullet(p.x, p.y - 22, 0, -13, 1.4, 7, 17, mainColor),
        makeBullet(p.x + 14, p.y - 12, 2.0, -12.5, 1.1, 6, 15, lightColor)
      );
    } else if (p.weaponLevel === 5) {
      bullets.push(
        makeBullet(p.x - 16, p.y - 12, -2.3, -13, 1.4, 7, 17, lightColor),
        makeBullet(p.x, p.y - 22, 0, -13.5, 1.8, 8, 19, mainColor),
        makeBullet(p.x + 16, p.y - 12, 2.3, -13, 1.4, 7, 17, lightColor)
      );
    } else if (p.weaponLevel === 6) {
      bullets.push(
        makeBullet(p.x - 20, p.y - 8, -3.2, -13, 1.4, 7, 17, lightColor),
        makeBullet(p.x - 7, p.y - 20, -0.7, -13.5, 1.7, 7, 19, mainColor),
        makeBullet(p.x + 7, p.y - 20, 0.7, -13.5, 1.7, 7, 19, mainColor),
        makeBullet(p.x + 20, p.y - 8, 3.2, -13, 1.4, 7, 17, lightColor)
      );
    } else if (p.weaponLevel === 7) {
      bullets.push(
        makeBullet(p.x - 24, p.y - 4, -4.0, -13, 1.4, 7, 18, lightColor),
        makeBullet(p.x - 12, p.y - 15, -1.6, -13.5, 1.7, 7, 19, mainColor),
        makeBullet(p.x, p.y - 24, 0, -14, 2.2, 8, 21, mainColor),
        makeBullet(p.x + 12, p.y - 15, 1.6, -13.5, 1.7, 7, 19, mainColor),
        makeBullet(p.x + 24, p.y - 4, 4.0, -13, 1.4, 7, 18, lightColor)
      );
    } else if (p.weaponLevel === 8) {
      bullets.push(
        makeBullet(p.x - 26, p.y - 2, -4.2, -13.5, 1.8, 8, 20, lightColor),
        makeBullet(p.x - 13, p.y - 15, -1.8, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x, p.y - 26, 0, -14.5, 2.8, 10, 24, isFever ? feverColor : '#fde047'),
        makeBullet(p.x + 13, p.y - 15, 1.8, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x + 26, p.y - 2, 4.2, -13.5, 1.8, 8, 20, lightColor)
      );
    } else if (p.weaponLevel === 9) {
      bullets.push(
        makeBullet(p.x - 28, p.y, -4.5, -13.5, 1.9, 8, 20, lightColor),
        makeBullet(p.x - 16, p.y - 12, -2.0, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x - 6, p.y - 25, 0, -15, 2.5, 9, 24, isFever ? feverColor : '#fde047'),
        makeBullet(p.x + 6, p.y - 25, 0, -15, 2.5, 9, 24, isFever ? feverColor : '#fde047'),
        makeBullet(p.x + 16, p.y - 12, 2.0, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x + 28, p.y, 4.5, -13.5, 1.9, 8, 20, lightColor)
      );
    } else {
      bullets.push(
        makeBullet(p.x - 30, p.y + 2, -5.0, -13.5, 1.9, 8, 20, lightColor),
        makeBullet(p.x - 20, p.y - 10, -2.8, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x - 10, p.y - 20, -1.0, -14.5, 2.3, 9, 22, isFever ? feverColor : '#fde047'),
        makeBullet(p.x, p.y - 28, 0, -15.5, 3.0, 11, 26, isFever ? '#ffffff' : '#fef08a'),
        makeBullet(p.x + 10, p.y - 20, 1.0, -14.5, 2.3, 9, 22, isFever ? feverColor : '#fde047'),
        makeBullet(p.x + 20, p.y - 10, 2.8, -14, 2.1, 8, 21, mainColor),
        makeBullet(p.x + 30, p.y + 2, 5.0, -13.5, 1.9, 8, 20, lightColor)
      );
    }

    // Bonus rainbow side bolts during Fruit Fever
    if (isFever) {
      bullets.push(
        makeBullet(p.x - 24, p.y - 8, -3.4, -14, 1.1, 7, 17, `hsl(${(rainbowHue + 120) % 360}, 95%, 65%)`),
        makeBullet(p.x + 24, p.y - 8, 3.4, -14, 1.1, 7, 17, `hsl(${(rainbowHue + 240) % 360}, 95%, 65%)`)
      );
    }

    // Companion Mini Drones fire helpful support shots
    const miniCount = loadoutRef.current.miniDrones;
    if (miniCount >= 1) {
      const bobL = Math.sin(refs.elapsedMs * 0.008) * 5;
      bullets.push(makeBullet(p.x - 46, p.y + bobL, 0, -13.5, 0.7, 5, 14, '#c084fc'));
    }
    if (miniCount >= 2) {
      const bobR = Math.cos(refs.elapsedMs * 0.008) * 5;
      bullets.push(makeBullet(p.x + 46, p.y + bobR, 0, -13.5, 0.7, 5, 14, '#38bdf8'));
    }
    
    refs.bullets.push(...bullets);
    soundManager.playShoot(isFever ? 10 : p.weaponLevel);
  };

  const update = useCallback((rawDelta: number) => {
    if (gameState.status !== 'PLAYING' && gameState.status !== 'BOSS_BATTLE') return;
    if (isPausedRef.current) return;

    const delta = Math.min(Math.max(rawDelta, 0), 50);
    const refs = entitiesRef.current;
    const p = playerRef.current;

    refs.elapsedMs += delta;
    const now = refs.elapsedMs;

    if (refs.bugCombo > 0 && now > refs.comboExpiresAt) {
      refs.bugCombo = 0;
    }

    const isFever = now < refs.feverUntil;
    if (isFever !== feverActiveRef.current) {
      feverActiveRef.current = isFever;
      setFeverActive(isFever);
    }

    // Update expanding Apple Bomb shockwave
    if (refs.bombWave) {
      refs.bombWave.radius += delta * 1.15;
      refs.bombWave.alpha = Math.max(0, 1 - refs.bombWave.radius / 760);
      if (refs.bombWave.alpha <= 0) {
        refs.bombWave = null;
      }
    }

    // Background scrolling
    refs.bgOffset = (refs.bgOffset + delta * 0.1) % CANVAS_HEIGHT;

    // Player movement
    let dx = 0;
    let dy = 0;
    if (refs.keys.has('ArrowLeft') || refs.keys.has('a')) dx -= 1;
    if (refs.keys.has('ArrowRight') || refs.keys.has('d')) dx += 1;
    if (refs.keys.has('ArrowUp') || refs.keys.has('w')) dy -= 1;
    if (refs.keys.has('ArrowDown') || refs.keys.has('s')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      const nx = (dx / length) * p.speed;
      const ny = (dy / length) * p.speed;
      
      const nextX = Math.max(25, Math.min(CANVAS_WIDTH - 25, p.x + nx));
      const nextY = Math.max(25, Math.min(CANVAS_HEIGHT - 25, p.y + ny));
      
      setPlayer(prev => ({ ...prev, x: nextX, y: nextY }));
    }

    // Shooting (fire rate speeds up at Lv.5/7/9 and boosts during Fruit Fever)
    refs.frameCount++;
    const baseFireInterval = p.weaponLevel >= 9 ? 7 : p.weaponLevel >= 7 ? 8 : p.weaponLevel >= 5 ? 9 : 10;
    const fireInterval = isFever ? Math.max(5, baseFireInterval - 2) : baseFireInterval;
    if (refs.frameCount % fireInterval === 0) {
      shoot(isFever);
    }

    // Spawning
    refs.spawnTimer += delta;
    const spawnRate = STAGE_SPAWN_RATE[gameState.stage];
    if (refs.spawnTimer > spawnRate && gameState.status === 'PLAYING') {
      spawnEnemy(gameState.stage);
      const appleThreshold = isUraStage(gameState.stage) ? 0.78 : 0.83;
      if (Math.random() > appleThreshold) spawnApple();
      if (Math.random() > 0.982) spawnPeach();
      refs.spawnTimer = 0;
    } else if (refs.spawnTimer > (isUraStage(gameState.stage) ? 4800 : 5600) && gameState.status === 'BOSS_BATTLE') {
      // Drop helpful apples periodically during boss battles
      spawnApple();
      refs.spawnTimer = 0;
    }

    // Stage progress
    if (gameState.status === 'PLAYING') {
      refs.stageTimer += delta;
      const stageDuration = STAGE_DURATION_MS[gameState.stage];
      const progress = Math.min(100, (refs.stageTimer / stageDuration) * 100);
      if (progress !== gameState.stageProgress) {
        setGameState(prev => ({ ...prev, stageProgress: progress }));
      }
      
      if (progress >= 100 && !refs.bossSpawned) {
        spawnBoss(gameState.stage);
      }
    }

    // Update Enemies
    const bossCfg = BOSS_CONFIG[gameState.stage];
    const isInvincible = now < refs.invincibleUntil || isFever;
    refs.enemies.forEach(e => {
      if (e.isBoss) {
        // Boss entrance then distinct per-boss movement & attack pattern
        if (e.vy > 0) {
          e.y += e.vy;
          if (e.y >= 145) {
            e.y = 145;
            e.vy = 0;
            e.lastShotTime = now;
          }
        } else {
          if (gameState.stage === 'URA_SPRING') {
            // Phantom Butterfly: graceful figure-8 Lissajous flutter
            e.x = CANVAS_WIDTH / 2 + Math.sin(now / 720) * 195;
            e.y = 155 + Math.sin(now / 360) * 42;
          } else {
            e.x += e.vx;
            if (e.x < 95 || e.x > CANVAS_WIDTH - 95) e.vx *= -1;

            // Distinct vertical motion per boss character
            if (gameState.stage === 'SPRING') {
              e.y = 145 + Math.sin(now / 550) * 18;
            } else if (gameState.stage === 'SUMMER') {
              e.y = 160 - Math.abs(Math.sin(now / 360)) * 42;
            } else if (gameState.stage === 'AUTUMN') {
              e.y = 145 + Math.sin(now / 480) * 26;
            } else if (gameState.stage === 'FINAL') {
              e.y = 145 + Math.sin(now / 700) * 12;
            } else if (gameState.stage === 'URA_SUMMER') {
              // Desert Scorpion: quick low scuttle bounce
              e.y = 150 + Math.abs(Math.sin(now / 280)) * 22;
            } else if (gameState.stage === 'URA_AUTUMN') {
              // Magic Owl: deep moonlit swoop
              e.y = 150 + Math.sin(now / 420) * 40;
            } else {
              // Dragon Overlord: majestic wing-flap sweep
              e.y = 145 + Math.sin(now / 520) * 32;
            }
          }

          // Boss signature attacks (distinct personality per boss across all 8 stages)
          if (now - e.lastShotTime > bossCfg.shootInterval) {
            const shotIndex = e.shotCount ?? 0;
            const aimAngle = Math.atan2(p.y - e.y, p.x - e.x);

            if (gameState.stage === 'SPRING') {
              // Queen Bee: 3-way aimed golden stingers
              [-0.28, 0, 0.28].forEach(offset => {
                const a = aimAngle + offset;
                refs.bullets.push({
                  id: Math.random().toString(36).substr(2, 9),
                  x: e.x,
                  y: e.y + 20,
                  width: 12,
                  height: 12,
                  vx: Math.cos(a) * 4.5,
                  vy: Math.sin(a) * 4.5,
                  damage: bossCfg.bulletDamage,
                  isPlayer: false,
                  color: '#facc15',
                  shape: 'STINGER',
                });
              });
            } else if (gameState.stage === 'SUMMER') {
              // Giant Locust: 4 gravity-arcing green seed lobs
              [-3.2, -1.1, 1.1, 3.2].forEach(vx => {
                refs.bullets.push({
                  id: Math.random().toString(36).substr(2, 9),
                  x: e.x,
                  y: e.y,
                  width: 14,
                  height: 14,
                  vx,
                  vy: -2.4,
                  ay: 0.11,
                  damage: bossCfg.bulletDamage,
                  isPlayer: false,
                  color: '#a3e635',
                  shape: 'SEED',
                });
              });
            } else if (gameState.stage === 'AUTUMN') {
              // Giant Crow: alternates 5-feather downward fan and 2 fast aimed twin feathers
              if (shotIndex % 2 === 0) {
                [-0.62, -0.31, 0, 0.31, 0.62].forEach(offset => {
                  const a = Math.PI / 2 + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 12,
                    height: 12,
                    vx: Math.cos(a) * 5.2,
                    vy: Math.sin(a) * 5.2,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#c084fc',
                    shape: 'FEATHER',
                  });
                });
              } else {
                [-0.14, 0.14].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 13,
                    height: 13,
                    vx: Math.cos(a) * 6.4,
                    vy: Math.sin(a) * 6.4,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#e879f9',
                    shape: 'FEATHER',
                  });
                });
              }
            } else if (gameState.stage === 'FINAL') {
              // Pest King: alternates 6-star rotating plasma ring and 4-bolt aimed cyan volley
              if (shotIndex % 2 === 0) {
                const count = 6;
                const spinOffset = shotIndex * 0.45;
                for (let i = 0; i < count; i++) {
                  const a = (i / count) * Math.PI * 2 + spinOffset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y,
                    width: 14,
                    height: 14,
                    vx: Math.cos(a) * 5.2,
                    vy: Math.sin(a) * 5.2,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#f87171',
                    shape: 'STAR',
                  });
                }
              } else {
                [-0.36, -0.12, 0.12, 0.36].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 10,
                    width: 13,
                    height: 13,
                    vx: Math.cos(a) * 6.0,
                    vy: Math.sin(a) * 6.0,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#38bdf8',
                    shape: 'STAR',
                  });
                });
              }
            } else if (gameState.stage === 'URA_SPRING') {
              // Phantom Butterfly: blooming 6-petal ring alternating with 3 aimed sparkling petals
              if (shotIndex % 2 === 0) {
                const count = 6;
                const spinOffset = shotIndex * 0.35;
                for (let i = 0; i < count; i++) {
                  const a = (i / count) * Math.PI * 2 + spinOffset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y,
                    width: 14,
                    height: 14,
                    vx: Math.cos(a) * 4.7,
                    vy: Math.sin(a) * 4.7,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#f472b6',
                    shape: 'PETAL',
                  });
                }
              } else {
                [-0.26, 0, 0.26].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 13,
                    height: 13,
                    vx: Math.cos(a) * 5.8,
                    vy: Math.sin(a) * 5.8,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#f0abfc',
                    shape: 'PETAL',
                  });
                });
              }
            } else if (gameState.stage === 'URA_SUMMER') {
              // Desert Giant Scorpion: arcing twin pincer lob & 3 fast venom stingers
              if (shotIndex % 2 === 0) {
                [-3.8, -1.6, 1.6, 3.8].forEach(vx => {
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 10,
                    width: 14,
                    height: 14,
                    vx,
                    vy: -1.8,
                    ay: 0.12,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#fb923c',
                    shape: 'STINGER',
                  });
                });
              } else {
                [-0.24, 0, 0.24].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 13,
                    height: 13,
                    vx: Math.cos(a) * 6.4,
                    vy: Math.sin(a) * 6.4,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#fde047',
                    shape: 'STINGER',
                  });
                });
              }
            } else if (gameState.stage === 'URA_AUTUMN') {
              // Magic Giant Owl: 5-feather crescent wave & 3-shot aimed magic stars
              if (shotIndex % 2 === 0) {
                [-0.72, -0.36, 0, 0.36, 0.72].forEach(offset => {
                  const a = Math.PI / 2 + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 12,
                    height: 12,
                    vx: Math.cos(a) * 4.7,
                    vy: Math.sin(a) * 4.7,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#a78bfa',
                    shape: 'FEATHER',
                  });
                });
              } else {
                [-0.24, 0, 0.24].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 14,
                    height: 14,
                    vx: Math.cos(a) * 5.3,
                    vy: Math.sin(a) * 5.3,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#38bdf8',
                    shape: 'STAR',
                  });
                });
              }
            } else {
              // Dragon Overlord (URA_FINAL): 3-pattern cycle (8-star nova / 5-flame fan / 4 aimed meteors)
              const pat = shotIndex % 3;
              if (pat === 0) {
                const count = 8;
                const spinOffset = shotIndex * 0.4;
                for (let i = 0; i < count; i++) {
                  const a = (i / count) * Math.PI * 2 + spinOffset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y,
                    width: 14,
                    height: 14,
                    vx: Math.cos(a) * 5.2,
                    vy: Math.sin(a) * 5.2,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#facc15',
                    shape: 'STAR',
                  });
                }
              } else if (pat === 1) {
                [-0.6, -0.3, 0, 0.3, 0.6].forEach(offset => {
                  const a = Math.PI / 2 + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 20,
                    width: 15,
                    height: 15,
                    vx: Math.cos(a) * 5.8,
                    vy: Math.sin(a) * 5.8,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#f97316',
                    shape: 'FLAME',
                  });
                });
              } else {
                [-0.3, -0.1, 0.1, 0.3].forEach(offset => {
                  const a = aimAngle + offset;
                  refs.bullets.push({
                    id: Math.random().toString(36).substr(2, 9),
                    x: e.x,
                    y: e.y + 15,
                    width: 14,
                    height: 14,
                    vx: Math.cos(a) * 6.5,
                    vy: Math.sin(a) * 6.5,
                    damage: bossCfg.bulletDamage,
                    isPlayer: false,
                    color: '#ef4444',
                    shape: 'FLAME',
                  });
                });
              }
            }

            e.shotCount = shotIndex + 1;
            e.lastShotTime = now;
          }
        }
      } else {
        if (e.type === 'SPIDER') {
          e.y += e.vy;
          const baseX = e.spawnX ?? e.x;
          e.x = Math.max(35, Math.min(CANVAS_WIDTH - 35, baseX + Math.sin(now * 0.0045 + (e.phase ?? 0)) * 70));
        } else if (e.type === 'BAT') {
          e.x += e.vx;
          e.y += e.vy;
          if (e.x < 25 || e.x > CANVAS_WIDTH - 25) e.vx *= -1;
        } else {
          e.x += e.vx;
          e.y += e.vy;
          if ((e.type === 'STINKBUG' || e.type === 'SCORPION') && (e.x < 25 || e.x > CANVAS_WIDTH - 25)) {
            e.vx *= -1;
          }
        }
      }

      const stageIdx = STAGES.indexOf(gameState.stage);
      const stinkbugInterval = Math.max(820, 1400 - stageIdx * 115);
      if (e.type === 'STINKBUG' && now - e.lastShotTime > stinkbugInterval) {
        refs.bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 20,
          width: 10,
          height: 10,
          vx: 0,
          vy: 7.0,
          damage: 15,
          isPlayer: false,
          color: '#fbbf24',
        });
        e.lastShotTime = now;
      } else if (e.type === 'SPIDER' && now - e.lastShotTime > 2000) {
        const aim = Math.atan2(p.y - e.y, p.x - e.x);
        refs.bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: e.x,
          y: e.y + 16,
          width: 11,
          height: 11,
          vx: Math.cos(aim) * 5.0,
          vy: Math.sin(aim) * 5.0,
          damage: 12,
          isPlayer: false,
          color: '#e2e8f0',
        });
        e.lastShotTime = now;
      } else if (e.type === 'SCORPION' && now - e.lastShotTime > 2050) {
        const aim = Math.atan2(p.y - e.y, p.x - e.x);
        [-0.22, 0.22].forEach(off => {
          refs.bullets.push({
            id: Math.random().toString(36).substr(2, 9),
            x: e.x,
            y: e.y + 18,
            width: 12,
            height: 12,
            vx: Math.cos(aim + off) * 5.2,
            vy: Math.sin(aim + off) * 5.2,
            damage: 13,
            isPlayer: false,
            color: '#fb923c',
            shape: 'STINGER',
          });
        });
        e.lastShotTime = now;
      }

      // Decay hit flash
      if (e.hitFlash && e.hitFlash > 0) {
        e.hitFlash = Math.max(0, e.hitFlash - 0.14);
      }

      // Collision with player (respects Fever, invincibility frames, and Barrier Shield)
      const dist = Math.sqrt((e.x - p.x) ** 2 + (e.y - p.y) ** 2);
      if (!isInvincible && dist < (e.width + p.width) / 2) {
        if (!e.isBoss) {
          e.health = 0;
        }
        if (loadoutRef.current.shieldCharges > 0) {
          const nextShield = loadoutRef.current.shieldCharges - 1;
          loadoutRef.current = { ...loadoutRef.current, shieldCharges: nextShield };
          setLoadout(prev => ({ ...prev, shieldCharges: Math.max(0, prev.shieldCharges - 1) }));
          if (e.isBoss) {
            setPlayer(prev => ({ ...prev, y: Math.min(CANVAS_HEIGHT - 25, prev.y + 70) }));
          }
          refs.invincibleUntil = now + 850;
          refs.screenShake = 5;
          createExplosion(p.x, p.y, '#38bdf8', 18);
          soundManager.playShieldBlock();
          spawnFloatingText(
            p.x,
            p.y - 34,
            nextShield > 0 ? `🛡️ バリア残り ${nextShield}` : '🛡️ バリアで防いだ！',
            '#7dd3fc'
          );
        } else {
          const collisionDmg = STAGE_COLLISION_DAMAGE[gameState.stage];
          refs.bugCombo = 0;
          refs.comboExpiresAt = 0;
          setPlayer(prev => ({
            ...prev,
            health: Math.max(0, prev.health - collisionDmg),
            y: e.isBoss ? Math.min(CANVAS_HEIGHT - 25, prev.y + 70) : prev.y,
          }));
          refs.invincibleUntil = now + 650;
          refs.screenShake = 8;
          refs.damageFlash = 0.42;
          createExplosion(e.isBoss ? p.x : e.x, e.isBoss ? p.y : e.y, '#ef4444');
          soundManager.playPlayerHit();
        }
      }
    });

    // Update Bullets
    refs.bullets.forEach(b => {
      if (b.ay) b.vy += b.ay;
      b.x += b.vx;
      b.y += b.vy;

      if (b.isPlayer) {
        let bulletConsumed = false;
        refs.enemies.forEach(e => {
          if (bulletConsumed || e.health <= 0) return;
          const dist = Math.sqrt((b.x - e.x) ** 2 + (b.y - e.y) ** 2);
          if (dist < (b.width + e.width) / 2) {
            e.health = Math.max(0, e.health - b.damage);
            e.hitFlash = 1;
            bulletConsumed = true;
            b.y = -999; // Remove bullet cleanly
            if (e.health <= 0) {
              createExplosion(e.x, e.y, e.isBoss ? '#f87171' : '#ef4444', e.isBoss ? 50 : 10);
              if (e.isBoss) {
                refs.screenShake = 10;
              }
              recordEnemyDefeat(e, now);
              
              if (e.isBoss) {
                soundManager.playBossDefeat();
                if (gameState.stage === 'URA_FINAL') {
                  setLoadout(DEFAULT_LOADOUT);
                  setGameState(prev => ({ ...prev, status: 'ENDING' }));
                } else {
                  setGameState(prev => ({ ...prev, status: 'STAGE_CLEAR' }));
                }
              } else {
                soundManager.playEnemyDefeat();
              }

              // Spawn apple on enemy death
              if (Math.random() < 0.13 || e.isBoss) {
                spawnApple(e.x, e.y);
              }
            } else {
              soundManager.playEnemyHit();
            }
          }
        });
      } else {
        const dist = Math.sqrt((b.x - p.x) ** 2 + (b.y - p.y) ** 2);
        if (dist < (b.width + p.width) / 2) {
          b.y = CANVAS_HEIGHT + 100; // Remove bullet
          if (!isInvincible) {
            if (loadoutRef.current.shieldCharges > 0) {
              const nextShield = loadoutRef.current.shieldCharges - 1;
              loadoutRef.current = { ...loadoutRef.current, shieldCharges: nextShield };
              setLoadout(prev => ({ ...prev, shieldCharges: Math.max(0, prev.shieldCharges - 1) }));
              refs.invincibleUntil = now + 750;
              refs.screenShake = 4;
              createExplosion(p.x, p.y, '#38bdf8', 16);
              soundManager.playShieldBlock();
              spawnFloatingText(
                p.x,
                p.y - 34,
                nextShield > 0 ? `🛡️ バリア残り ${nextShield}` : '🛡️ バリアで防いだ！',
                '#7dd3fc'
              );
            } else {
              refs.bugCombo = 0;
              refs.comboExpiresAt = 0;
              setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - b.damage) }));
              refs.invincibleUntil = now + 550;
              refs.screenShake = 7;
              refs.damageFlash = 0.36;
              createExplosion(p.x, p.y, getDroneColors(upgradesRef.current.selectedDrone).main, 5);
              soundManager.playPlayerHit();
            }
          }
        }
      }
    });

    // Update Apples (with Fruit Magnet pull + persistent Fruit Bank + Fruit Fever charging)
    const magnetActive =
      loadoutRef.current.hasMagnet || upgradesRef.current.selectedDrone === 'MAGNET';
    const fruitScoreMult = upgradesRef.current.selectedDrone === 'MAGNET' ? 1.2 : 1;

    const recordFruitPickup = () => {
      earnFruit(1);
      if (now >= refs.feverUntil) {
        refs.feverCharge += 1;
        if (refs.feverCharge >= FEVER_TARGET) {
          refs.feverCharge = 0;
          refs.feverUntil = now + FEVER_DURATION_MS;
          feverActiveRef.current = true;
          setFeverActive(true);
          soundManager.playFeverStart();
          createExplosion(p.x, p.y, '#fde047', 26);
          spawnFloatingText(p.x, Math.max(64, p.y - 44), '🌈 フルーツフィーバー！！', '#fde047');
        } else {
          const remaining = FEVER_TARGET - refs.feverCharge;
          if (remaining <= 3) {
            spawnFloatingText(
              Math.max(130, Math.min(CANVAS_WIDTH - 130, p.x)),
              Math.max(64, p.y - 54),
              `🌈 あと${remaining}こでフィーバー！`,
              remaining === 1 ? '#f472b6' : '#fde047'
            );
          }
        }
      }
    };

    refs.apples.forEach(a => {
      a.y += 3;
      if (magnetActive) {
        const mdx = p.x - a.x;
        const mdy = p.y - a.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 190 && mDist > 1) {
          a.x += (mdx / mDist) * 5.8;
          a.y += (mdy / mDist) * 5.8;
        }
      }
      const dist = Math.sqrt((a.x - p.x) ** 2 + (a.y - p.y) ** 2);
      if (dist < (a.width + p.width) / 2) {
        let explosionColor = '#ef4444';
        recordFruitPickup();
        
        if (a.type === 'FUJI') {
          // Red: Health
          const pts = Math.round(500 * fruitScoreMult);
          setPlayer(prev => ({ 
            ...prev, 
            score: prev.score + pts, 
            scoreBreakdown: {
              ...prev.scoreBreakdown,
              fruits: prev.scoreBreakdown.fruits + pts,
            },
            harvestCount: prev.harvestCount + 1,
            health: Math.min(prev.maxHealth, prev.health + 16)
          }));
          recordScoreGain(pts);
          explosionColor = '#ef4444';
        } else if (a.type === 'ORIN') {
          // Green: Gradual weapon XP & level-up, then Overboost (MAX+1, MAX+2...) after Lv.MAX!
          const curLevel = playerRef.current.weaponLevel;
          const curExp = playerRef.current.weaponExp;
          const curOverboost = playerRef.current.overboostLevel;
          const isAtMax = curLevel >= MAX_WEAPON_LEVEL;
          const needed = isAtMax ? OVERBOOST_EXP_NEEDED : WEAPON_EXP_TABLE[curLevel] || 1;
          let nextLevel = curLevel;
          let nextExp = curExp + 1;
          let nextOverboost = curOverboost;
          let didLevelUp = false;
          let didOverboost = false;
          let overboostBonusScore = 0;
          let overboostHpHeal = 0;

          if (!isAtMax) {
            if (nextExp >= needed) {
              nextLevel = curLevel + 1;
              nextExp = 0;
              didLevelUp = true;
            }
          } else if (nextExp >= OVERBOOST_EXP_NEEDED) {
            nextOverboost = curOverboost + 1;
            nextExp = 0;
            didOverboost = true;
            overboostBonusScore = 2000;
            overboostHpHeal = 10;
            earnFruit(2);
          }

          const fruitPts = Math.round((isAtMax ? 1000 : didLevelUp ? 800 : 500) * fruitScoreMult);
          const totalGain = fruitPts + overboostBonusScore;
          playerRef.current = {
            ...playerRef.current,
            weaponLevel: nextLevel,
            weaponExp: nextExp,
            overboostLevel: nextOverboost,
          };

          setPlayer(prev => ({
            ...prev,
            score: prev.score + totalGain,
            scoreBreakdown: {
              ...prev.scoreBreakdown,
              fruits: prev.scoreBreakdown.fruits + fruitPts,
              bonus: prev.scoreBreakdown.bonus + overboostBonusScore,
            },
            harvestCount: prev.harvestCount + 1,
            health: Math.min(prev.maxHealth, prev.health + overboostHpHeal),
            weaponLevel: nextLevel,
            weaponExp: nextExp,
            overboostLevel: nextOverboost,
          }));
          recordScoreGain(totalGain);

          a.y = CANVAS_HEIGHT + 100;
          if (didOverboost) {
            createExplosion(p.x, p.y, '#facc15', 30);
            soundManager.playLevelUp();
            spawnFloatingText(
              Math.max(150, Math.min(CANVAS_WIDTH - 150, p.x)),
              Math.max(66, p.y - 38),
              `🌟 オーバーブースト MAX+${nextOverboost}！（🍎+2）`,
              '#fef08a'
            );
          } else if (didLevelUp) {
            createExplosion(p.x, p.y, '#facc15', 24);
            soundManager.playLevelUp();
            spawnFloatingText(
              p.x,
              p.y - 36,
              nextLevel >= MAX_WEAPON_LEVEL ? '最強！ Lv.MAX' : `パワーアップ！ Lv.${nextLevel}`,
              '#fde047'
            );
          } else {
            createExplosion(a.x, a.y, isAtMax ? '#facc15' : '#84cc16', 14);
            soundManager.playAppleCollect('ORIN');
            spawnFloatingText(
              p.x,
              p.y - 30,
              isAtMax ? `★ブースト ${nextExp}/${OVERBOOST_EXP_NEEDED}` : `パワー ${nextExp}/${needed}`,
              isAtMax ? '#fde047' : '#bef264'
            );
          }
          return;
        } else if (a.type === 'PEACH') {
          // Peach: Speed Boost
          const pts = Math.round(1000 * fruitScoreMult);
          setPlayer(prev => ({ 
            ...prev, 
            score: prev.score + pts, 
            scoreBreakdown: {
              ...prev.scoreBreakdown,
              fruits: prev.scoreBreakdown.fruits + pts,
            },
            harvestCount: prev.harvestCount + 1,
            speed: Math.min(15, prev.speed + 1.5)
          }));
          recordScoreGain(pts);
          explosionColor = '#fb7185'; // Pinkish
          spawnFloatingText(p.x, p.y - 30, 'スピードアップ！', '#fda4af');
        }

        a.y = CANVAS_HEIGHT + 100; // Remove apple
        createExplosion(a.x, a.y, explosionColor, 15);
        soundManager.playAppleCollect(a.type);
      }
    });

    // Update Particles
    refs.particles.forEach(part => {
      part.x += part.vx;
      part.y += part.vy;
      part.life -= 0.02;
    });

    // Update Floating Texts & Screen Feedback
    refs.floatingTexts.forEach(ft => {
      ft.y -= 1.1;
      ft.life -= 0.018;
    });
    if (refs.screenShake > 0) {
      refs.screenShake = Math.max(0, refs.screenShake - 0.6);
    }
    if (refs.damageFlash > 0) {
      refs.damageFlash = Math.max(0, refs.damageFlash - 0.035);
    }

    // Cleanup
    refs.enemies = refs.enemies.filter(e => e.y < CANVAS_HEIGHT + 50 && e.health > 0);
    refs.bullets = refs.bullets.filter(
      b => b.x > -50 && b.x < CANVAS_WIDTH + 50 && b.y > -80 && b.y < CANVAS_HEIGHT + 50
    );
    refs.apples = refs.apples.filter(a => a.y < CANVAS_HEIGHT + 50);
    refs.particles = refs.particles.filter(part => part.life > 0);
    refs.floatingTexts = refs.floatingTexts.filter(ft => ft.life > 0);

    if (p.health <= 0) {
      const diedOnBoss = gameState.status === 'BOSS_BATTLE';
      if (gameState.continuesLeft <= 0) {
        loadoutRef.current = DEFAULT_LOADOUT;
        setLoadout(DEFAULT_LOADOUT);
      }
      setGameState(prev => ({ ...prev, status: 'GAMEOVER', reviveToBoss: diedOnBoss }));
    }
  }, [gameState.status, gameState.stage, gameState.level, gameState.continuesLeft, earnFruit, recordEnemyDefeat, recordScoreGain]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showGuide) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowGuide(false);
        }
        return;
      }
      if (showShop) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowShop(false);
        }
        return;
      }
      if (
        (gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE') &&
        (e.key === 'Escape' || e.key === 'p' || e.key === 'P')
      ) {
        e.preventDefault();
        togglePause();
        return;
      }
      if (isPausedRef.current) return;
      if (
        (gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE') &&
        (e.key === ' ' || e.key === 'b' || e.key === 'B')
      ) {
        e.preventDefault();
        useBomb();
        return;
      }
      entitiesRef.current.keys.add(e.key);
      if (gameState.status === 'STAGE_INTRO' && !showShop && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginStagePlay();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => entitiesRef.current.keys.delete(e.key);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState.status, showShop, showGuide, beginStagePlay, togglePause, useBomb]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isPausedRef.current) return;
    soundManager.unlock();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    entitiesRef.current.lastTouchPos = {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isPausedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas || !entitiesRef.current.lastTouchPos) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    
    const currentX = (touch.clientX - rect.left) * scaleX;
    const currentY = (touch.clientY - rect.top) * scaleY;
    
    const dx = currentX - entitiesRef.current.lastTouchPos.x;
    const dy = currentY - entitiesRef.current.lastTouchPos.y;
    
    setPlayer(prev => ({
      ...prev,
      x: Math.max(25, Math.min(CANVAS_WIDTH - 25, prev.x + dx)),
      y: Math.max(25, Math.min(CANVAS_HEIGHT - 25, prev.y + dy))
    }));
    
    entitiesRef.current.lastTouchPos = { x: currentX, y: currentY };
  };

  const handleTouchEnd = () => {
    entitiesRef.current.lastTouchPos = null;
  };

  useEffect(() => {
    let animationFrameId: number;
    
    const loop = (time: number) => {
      const delta = time - entitiesRef.current.lastFrameTime;
      entitiesRef.current.lastFrameTime = time;
      
      update(delta);
      draw();
      
      animationFrameId = requestAnimationFrame(loop);
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const refs = entitiesRef.current;
      const p = playerRef.current;
      const now = refs.elapsedMs;

      ctx.save();
      if (refs.screenShake > 0.2 && !isPausedRef.current) {
        const sx = (Math.random() - 0.5) * refs.screenShake;
        const sy = (Math.random() - 0.5) * refs.screenShake;
        ctx.translate(sx, sy);
      }

      // Background - Clean, Lively Seasonal Orchard (bright natural tones so emojis pop cheerfully)
      let grassLight = '#1d7a40'; // Spring (Lively Deep Green)
      let grassBase = '#166534';
      let riverColor = '#38bdf8';
      let riverDeep = '#0284c7';
      let bankColor = '#14532d';
      let waveColor = '#e0f2fe';

      if (gameState.stage === 'SUMMER') {
        grassLight = '#166534'; // Summer (Lush Emerald)
        grassBase = '#14532d';
        riverColor = '#0ea5e9';
        riverDeep = '#0369a1';
        bankColor = '#0f3d21';
        waveColor = '#bae6fd';
      } else if (gameState.stage === 'AUTUMN') {
        grassLight = '#92400e'; // Autumn (Warm Harvest Amber)
        grassBase = '#78350f';
        riverColor = '#0ea5e9';
        riverDeep = '#0369a1';
        bankColor = '#451a03';
        waveColor = '#bae6fd';
      } else if (gameState.stage === 'FINAL') {
        grassLight = '#1e293b'; // Winter Storm (Stormy Night Slate)
        grassBase = '#0f172a';
        riverColor = '#334155';
        riverDeep = '#1e293b';
        bankColor = '#1e293b';
        waveColor = '#64748b';
      } else if (gameState.stage === 'URA_SPRING') {
        grassLight = '#115e59'; // Ura Spring (Twilight Firefly Forest)
        grassBase = '#134e4a';
        riverColor = '#38bdf8';
        riverDeep = '#0369a1';
        bankColor = '#0f3f3c';
        waveColor = '#ccfbf1';
      } else if (gameState.stage === 'URA_SUMMER') {
        grassLight = '#9a3412'; // Ura Summer (Sunset Desert Dunes)
        grassBase = '#7c2d12';
        riverColor = '#06b6d4';
        riverDeep = '#0e7490';
        bankColor = '#6c2710';
        waveColor = '#cffafe';
      } else if (gameState.stage === 'URA_AUTUMN') {
        grassLight = '#581c87'; // Ura Autumn (Magic Moonlit Orchard)
        grassBase = '#3b0764';
        riverColor = '#6366f1';
        riverDeep = '#3730a3';
        bankColor = '#2e1065';
        waveColor = '#e0e7ff';
      } else if (gameState.stage === 'URA_FINAL') {
        grassLight = '#450a0a'; // Ura Final (Dragon Castle Crimson Night)
        grassBase = '#1c0912';
        riverColor = '#9a3412';
        riverDeep = '#4c0519';
        bankColor = '#3b0712';
        waveColor = '#fed7aa';
      }

      // Clean bright sunlit orchard gradient (no dark vignette)
      const grassGrad = ctx.createLinearGradient(80, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      grassGrad.addColorStop(0, grassLight);
      grassGrad.addColorStop(1, grassBase);
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Gentle warm sunshine highlight over the field
      const lightGlow = ctx.createRadialGradient(
        CANVAS_WIDTH * 0.55,
        CANVAS_HEIGHT * 0.25,
        20,
        CANVAS_WIDTH * 0.55,
        CANVAS_HEIGHT * 0.25,
        380
      );
      lightGlow.addColorStop(0, 'rgba(255, 255, 224, 0.12)');
      lightGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = lightGlow;
      ctx.fillRect(80, 0, CANVAS_WIDTH - 80, CANVAS_HEIGHT);

      // River (Scrolling with depth gradient & clean shoreline)
      const riverWidth = 80;
      const offset = refs.bgOffset % 40;
      const riverGrad = ctx.createLinearGradient(0, 0, riverWidth, 0);
      riverGrad.addColorStop(0, riverDeep);
      riverGrad.addColorStop(0.55, riverColor);
      riverGrad.addColorStop(1, riverDeep);
      ctx.fillStyle = riverGrad;
      ctx.fillRect(0, 0, riverWidth, CANVAS_HEIGHT);

      // Soft scrolling river shimmer highlights
      ctx.strokeStyle = waveColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let y = -40; y < CANVAS_HEIGHT + 40; y += 40) {
        ctx.beginPath();
        ctx.moveTo(14, y + offset);
        ctx.bezierCurveTo(28, y + offset + 10, 50, y + offset - 10, 64, y + offset);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2;
      for (let y = -20; y < CANVAS_HEIGHT + 40; y += 40) {
        ctx.beginPath();
        ctx.moveTo(22, y + offset + 18);
        ctx.bezierCurveTo(36, y + offset + 24, 48, y + offset + 12, 58, y + offset + 18);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Clean river bank shoreline bevel
      ctx.fillStyle = bankColor;
      ctx.fillRect(riverWidth - 3, 0, 6, CANVAS_HEIGHT);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(riverWidth - 4, 0, 2, CANVAS_HEIGHT);

      // Grid effect (Very Subtle)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 80; i < CANVAS_WIDTH; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let i = 0; i < CANVAS_HEIGHT; i += 40) {
        ctx.beginPath();
        ctx.moveTo(80, i);
        ctx.lineTo(CANVAS_WIDTH, i);
        ctx.stroke();
      }

      // Draw Particles
      refs.particles.forEach(part => {
        ctx.globalAlpha = Math.max(0, part.life);
        ctx.fillStyle = part.color;
        ctx.beginPath();
        ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';

      // Draw Apples & River Peach (explicit opaque fillStyle so emojis render 100% vibrant!)
      refs.apples.forEach(a => {
        const bob = Math.sin(now * 0.008 + a.x) * 2.5;
        ctx.save();
        
        let emoji = '🍎';
        let glowColor = '#fb7185';
        let haloColor = 'rgba(255, 241, 242, 0.28)';
        
        if (a.type === 'ORIN') {
          emoji = '🍏';
          glowColor = '#a3e635';
          haloColor = 'rgba(236, 252, 203, 0.3)';
        } else if (a.type === 'PEACH') {
          emoji = '🍑';
          glowColor = '#fda4af';
          haloColor = 'rgba(255, 228, 230, 0.32)';
        }

        if (a.type === 'PEACH') {
          // Cheerful river water ripple ring around floating peach
          const ripple = (now * 0.04) % 16;
          ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0, 0.7 - ripple / 16)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(a.x, a.y + 2, 16 + ripple * 0.6, 11 + ripple * 0.4, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Soft ground shadow for floating apples
          ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
          ctx.beginPath();
          ctx.ellipse(a.x + 2, a.y + 19, 11, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright cheerful halo behind fruit so it pops vibrantly against the orchard
        const fruitY = a.type === 'PEACH' ? a.y + bob * 0.5 : a.y + bob;
        ctx.fillStyle = haloColor;
        ctx.beginPath();
        ctx.arc(a.x, fruitY, 21, 0, Math.PI * 2);
        ctx.fill();

        // Reset fillStyle & alpha to fully opaque before drawing color emoji!
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.font = '32px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 12;
        ctx.shadowColor = glowColor;
        
        if (a.type === 'PEACH') {
          ctx.save();
          ctx.translate(a.x, fruitY);
          ctx.rotate(Math.PI);
          ctx.fillText(emoji, 0, 0);
          ctx.restore();
        } else {
          ctx.fillText(emoji, a.x, fruitY);
        }

        // Tiny playful sparkle dot beside the fruit
        ctx.shadowBlur = 0;
        const sparkleAlpha = 0.5 + 0.5 * Math.sin(now * 0.012 + a.x);
        ctx.fillStyle = `rgba(255, 255, 255, ${sparkleAlpha})`;
        ctx.beginPath();
        ctx.arc(a.x + 12, fruitY - 12, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });

      // Draw Enemies (explicit opaque fillStyle so every bug & boss renders 100% crisp and bright!)
      const drawBossCfg = BOSS_CONFIG[gameState.stage];
      refs.enemies.forEach(e => {
        // Grounded drop shadow
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
        ctx.beginPath();
        ctx.ellipse(
          e.x + (e.isBoss ? 8 : 3),
          e.y + (e.isBoss ? 52 : 20),
          e.isBoss ? 44 : 14,
          e.isBoss ? 14 : 5.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();

        // Boss pre-shot telegraph glow in each boss's signature color
        if (e.isBoss && e.vy === 0) {
          const timeUntilShot = drawBossCfg.shootInterval - (now - e.lastShotTime);
          if (timeUntilShot > 0 && timeUntilShot < 420) {
            const pulse = 1 - timeUntilShot / 420;
            ctx.save();
            ctx.globalAlpha = 0.35 + pulse * 0.6;
            ctx.strokeStyle = drawBossCfg.accentColor;
            ctx.lineWidth = 4 + pulse * 4;
            ctx.beginPath();
            ctx.arc(e.x, e.y, 70 - pulse * 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Crisp white hit-flash ring when struck
        if (e.hitFlash && e.hitFlash > 0) {
          ctx.save();
          ctx.globalAlpha = e.hitFlash * 0.55;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.isBoss ? 50 : 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.font = e.isBoss ? '80px serif' : '32px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        let emoji = '🐛';
        if (e.type === 'STINKBUG') emoji = '🐞';
        if (e.type === 'BIRD') emoji = '🐦';
        if (e.type === 'MOLD') emoji = '🦠';
        if (e.type === 'SPIDER') emoji = '🕷️';
        if (e.type === 'BAT') emoji = '🦇';
        if (e.type === 'SCORPION') emoji = '🦂';
        if (e.type === 'BOSS') {
          if (gameState.stage === 'SPRING') emoji = '🐝'; // Queen Bee
          if (gameState.stage === 'SUMMER') emoji = '🦗'; // Giant Locust
          if (gameState.stage === 'AUTUMN') {
            emoji = '🐦‍⬛'; // Giant Crow
            ctx.shadowBlur = 12;
            ctx.shadowColor = 'rgba(233, 213, 255, 0.75)';
          }
          if (gameState.stage === 'FINAL') emoji = '👾'; // Pest King
          if (gameState.stage === 'URA_SPRING') emoji = '🦋'; // Phantom Butterfly
          if (gameState.stage === 'URA_SUMMER') emoji = '🦂'; // Giant Desert Scorpion
          if (gameState.stage === 'URA_AUTUMN') emoji = '🦉'; // Magic Giant Owl
          if (gameState.stage === 'URA_FINAL') emoji = '🐉'; // Dragon Overlord
        }
        ctx.fillText(emoji, e.x, e.y);
        ctx.restore();
        
        // Health bar (and boss name) for tough enemies (mold/scorpion) or boss
        if (e.type === 'MOLD' || e.type === 'SCORPION' || e.isBoss) {
          const barWidth = e.isBoss ? 156 : 42;
          const barHeight = e.isBoss ? 10 : 6;
          const barY = e.isBoss ? -62 : -25;
          const drawBarY = e.isBoss ? Math.max(28, e.y + barY) : e.y + barY;
          if (e.isBoss) {
            ctx.save();
            ctx.font = 'bold 16px "M PLUS Rounded 1c", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.strokeStyle = 'rgba(24, 24, 27, 0.9)';
            ctx.lineWidth = 4;
            ctx.strokeText(drawBossCfg.name, e.x, drawBarY - 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(drawBossCfg.name, e.x, drawBarY - 6);
            ctx.restore();
          }
          ctx.fillStyle = 'rgba(24, 24, 27, 0.85)';
          ctx.beginPath();
          ctx.roundRect(e.x - barWidth / 2 - 2, drawBarY - 2, barWidth + 4, barHeight + 4, 6);
          ctx.fill();
          ctx.fillStyle = '#3f3f46';
          ctx.beginPath();
          ctx.roundRect(e.x - barWidth / 2, drawBarY, barWidth, barHeight, 4);
          ctx.fill();
          const hpRatio = e.maxHealth > 0 ? Math.max(0, Math.min(1, e.health / e.maxHealth)) : 0;
          const fillW = barWidth * hpRatio;
          if (fillW > 0) {
            ctx.fillStyle = e.isBoss ? drawBossCfg.accentColor : '#ef4444';
            ctx.beginPath();
            ctx.roundRect(
              e.x - barWidth / 2,
              drawBarY,
              fillW,
              barHeight,
              Math.min(4, fillW / 2)
            );
            ctx.fill();
          }
        }
      });

      // Draw Bullets
      refs.bullets.forEach(b => {
        ctx.fillStyle = b.color;
        if (b.isPlayer) {
          ctx.save();
          ctx.shadowBlur = 10;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.roundRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height, b.width / 2);
          ctx.fill();
          // Bright crisp inner energy core
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          const coreW = Math.max(2, b.width * 0.42);
          const coreH = Math.max(4, b.height * 0.65);
          ctx.beginPath();
          ctx.roundRect(b.x - coreW / 2, b.y - coreH / 2, coreW, coreH, coreW / 2);
          ctx.fill();
          ctx.restore();
        } else if (b.shape === 'STINGER') {
          // Queen Bee: golden pointed stinger
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 8;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.moveTo(11, 0);
          ctx.lineTo(-7, -5);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-7, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (b.shape === 'SEED') {
          // Giant Locust: plump glowing lime seed
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 8;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ecfccb';
          ctx.beginPath();
          ctx.arc(2, -1, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (b.shape === 'FEATHER') {
          // Giant Crow: sleek feather dart
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 10;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(0, -5);
          ctx.lineTo(-10, 0);
          ctx.lineTo(0, 5);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#faf5ff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-8, 0);
          ctx.lineTo(10, 0);
          ctx.stroke();
          ctx.restore();
        } else if (b.shape === 'STAR') {
          // Pest King: glowing 4-point arcade star bolt
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(now * 0.008);
          ctx.shadowBlur = 10;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 9 : 4;
            const a = (i / 8) * Math.PI * 2;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (b.shape === 'PETAL') {
          // Phantom Butterfly: glowing pink blossom petal
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 10;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 10, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fdf2f8';
          ctx.beginPath();
          ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (b.shape === 'FLAME') {
          // Dragon Overlord: blazing fire teardrop
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 12;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.quadraticCurveTo(2, -8, -10, 0);
          ctx.quadraticCurveTo(2, 8, 12, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          ctx.shadowBlur = 6;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.width / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Expanding Apple Bomb shockwave ring
      if (refs.bombWave) {
        ctx.save();
        ctx.globalAlpha = refs.bombWave.alpha * 0.85;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(refs.bombWave.x, refs.bombWave.y, refs.bombWave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(
          refs.bombWave.x,
          refs.bombWave.y,
          Math.max(4, refs.bombWave.radius - 16),
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      // Draw Player (Drone) + Shop Companions, Shield, Magnet, Overboost Stars & Rainbow Fever
      if (gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE') {
        const curLoadout = loadoutRef.current;
        const curDrone = upgradesRef.current.selectedDrone;
        const colors = getDroneColors(curDrone);
        const invincRemaining = refs.invincibleUntil - now;
        const feverRemaining = refs.feverUntil - now;
        const isFeverNow = feverRemaining > 0;
        const blinkHide = !isFeverNow && invincRemaining > 0 && Math.floor(now / 80) % 2 === 0;
        const hasMagnetDraw = curLoadout.hasMagnet || curDrone === 'MAGNET';

        // Soft pulsing Fruit Magnet field ring
        if (hasMagnetDraw) {
          const magPulse = (now * 0.04) % 34;
          ctx.save();
          ctx.strokeStyle = `rgba(163, 230, 53, ${Math.max(0, 0.35 - magPulse / 100)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 44 + magPulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Ground shadow beneath the hovering drone
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x + 6, p.y + 26, 26, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Companion Mini Drones (Left / Right)
        const drawMiniDrone = (mx: number, my: number, accent: string) => {
          ctx.save();
          ctx.translate(mx, my);
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(-10, -7, 20, 14, 5);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.roundRect(-5, -4, 10, 6, 3);
          ctx.fill();
          const mRot = now * 0.03;
          [[-12, -9], [12, -9], [-12, 9], [12, 9]].forEach(([rx, ry]) => {
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate(mRot);
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-6, 0);
            ctx.lineTo(6, 0);
            ctx.stroke();
            ctx.restore();
          });
          ctx.restore();
        };

        if (curLoadout.miniDrones >= 1) {
          drawMiniDrone(p.x - 46, p.y + 10 + Math.sin(now * 0.008) * 5, '#a855f7');
        }
        if (curLoadout.miniDrones >= 2) {
          drawMiniDrone(p.x + 46, p.y + 10 + Math.cos(now * 0.008) * 5, '#0ea5e9');
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        if (blinkHide) {
          ctx.globalAlpha = 0.45;
        }

        // Fruit Fever: Sparkling Rainbow Invincible Aura
        if (isFeverNow) {
          const hue = (now * 0.5) % 360;
          ctx.save();
          ctx.strokeStyle = `hsl(${hue}, 95%, 65%)`;
          ctx.shadowColor = `hsl(${hue}, 95%, 60%)`;
          ctx.shadowBlur = 18;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 44 + Math.sin(now * 0.025) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (invincRemaining > 0) {
          // Invincibility protective ring (after revive or hit)
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 36, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Propulsion thrusters (Speedster gets long turbo jet flames!)
        const thrustH = (curDrone === 'SPEEDSTER' ? 14 : 8) + Math.sin(now * 0.04) * 3;
        ctx.fillStyle =
          isFeverNow
            ? '#fde047'
            : curDrone === 'SPEEDSTER'
            ? '#38bdf8'
            : curDrone === 'MAGNET'
            ? '#bef264'
            : p.overboostLevel > 0 || p.weaponLevel >= 9
            ? '#fde047'
            : colors.light;
        ctx.globalAlpha = blinkHide ? 0.35 : 0.72;
        ctx.beginPath();
        ctx.ellipse(-9, 18 + thrustH * 0.35, curDrone === 'SPEEDSTER' ? 4.5 : 3.5, thrustH * 0.6, 0, 0, Math.PI * 2);
        ctx.ellipse(9, 18 + thrustH * 0.35, curDrone === 'SPEEDSTER' ? 4.5 : 3.5, thrustH * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = blinkHide ? 0.45 : 1;

        // Lv.8+: Radiant golden aura behind drone (extra luminous in Overboost!)
        if (p.weaponLevel >= 8 && !isFeverNow) {
          const auraPulse = 0.35 + Math.sin(now * 0.01) * 0.2;
          ctx.strokeStyle =
            p.overboostLevel >= 3
              ? `hsla(${(now * 0.2) % 360}, 95%, 70%, ${auraPulse + 0.3})`
              : p.weaponLevel >= 10
              ? `rgba(254, 240, 138, ${auraPulse + 0.25})`
              : `rgba(253, 224, 71, ${auraPulse})`;
          ctx.lineWidth = p.overboostLevel > 0 ? 5.5 : p.weaponLevel >= 10 ? 5 : 4;
          ctx.beginPath();
          ctx.arc(0, 0, (p.weaponLevel >= 10 ? 42 : 38) + Math.sin(now * 0.01) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Lv.5+: Sleek power wing fins behind non-delta drones
        if (p.weaponLevel >= 5 && curDrone !== 'SPEEDSTER') {
          ctx.fillStyle = curDrone === 'GUARD' ? '#f59e0b' : colors.dark;
          ctx.beginPath();
          ctx.moveTo(-18, -4);
          ctx.lineTo(-33, 10);
          ctx.lineTo(-16, 12);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(18, -4);
          ctx.lineTo(33, 10);
          ctx.lineTo(16, 12);
          ctx.closePath();
          ctx.fill();
        }

        // Lv.3+: Twin side blaster tips
        if (p.weaponLevel >= 3) {
          ctx.fillStyle = colors.accent;
          ctx.fillRect(-16, -21, 5, 8);
          ctx.fillRect(11, -21, 5, 8);
        }

        // Lv.2+: Center front nozzle
        if (p.weaponLevel >= 2) {
          ctx.fillStyle = p.weaponLevel >= 8 ? '#fde047' : colors.accent;
          ctx.fillRect(-3, -24, 6, 9);
        }

        // Rotor positions (customized per drone silhouette)
        const rotorPositions: [number, number][] =
          curDrone === 'SPEEDSTER'
            ? [[-24, -14], [24, -14], [-22, 18], [22, 18]]
            : curDrone === 'MAGNET'
            ? [[-26, -18], [26, -18], [-24, 18], [24, 18]]
            : [[-25, -20], [25, -20], [-25, 20], [25, 20]];

        // Structural arms connecting hull to rotors
        ctx.strokeStyle = curDrone === 'GUARD' ? '#fbbf24' : curDrone === 'STANDARD' ? '#e2e8f0' : colors.dark;
        ctx.lineWidth = curDrone === 'GUARD' ? 5 : 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rotorPositions[0][0], rotorPositions[0][1]);
        ctx.lineTo(rotorPositions[3][0], rotorPositions[3][1]);
        ctx.moveTo(rotorPositions[1][0], rotorPositions[1][1]);
        ctx.lineTo(rotorPositions[2][0], rotorPositions[2][1]);
        ctx.stroke();

        // === Custom Silhouette & Paint Job per Shop Drone ===
        if (curDrone === 'SPEEDSTER') {
          // Thunder Blue & Gold Swept Delta-Wing Interceptor
          ctx.fillStyle = colors.main;
          ctx.strokeStyle = colors.dark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -25);
          ctx.lineTo(29, 13);
          ctx.lineTo(10, 9);
          ctx.lineTo(0, 20);
          ctx.lineTo(-10, 9);
          ctx.lineTo(-29, 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Glossy blue inner wing highlight
          ctx.fillStyle = 'rgba(147, 197, 253, 0.35)';
          ctx.beginPath();
          ctx.moveTo(0, -21);
          ctx.lineTo(18, 6);
          ctx.lineTo(0, 2);
          ctx.lineTo(-18, 6);
          ctx.closePath();
          ctx.fill();

          // Golden lightning chevron trim
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 3;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-15, 6);
          ctx.lineTo(0, -10);
          ctx.lineTo(15, 6);
          ctx.stroke();

          // Pointed golden canopy
          ctx.fillStyle = colors.dark;
          ctx.beginPath();
          ctx.moveTo(0, -15);
          ctx.lineTo(7, 1);
          ctx.lineTo(0, 6);
          ctx.lineTo(-7, 1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = colors.visor;
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(4, -1);
          ctx.lineTo(-4, -1);
          ctx.closePath();
          ctx.fill();
        } else if (curDrone === 'MAGNET') {
          // Emerald Green & Lime U-Shaped Horseshoe Magnet Collector
          ctx.fillStyle = colors.main;
          ctx.strokeStyle = colors.dark;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-19, -18);
          ctx.lineTo(-19, 4);
          ctx.quadraticCurveTo(-19, 20, 0, 20);
          ctx.quadraticCurveTo(19, 20, 19, 4);
          ctx.lineTo(19, -18);
          ctx.lineTo(10, -18);
          ctx.lineTo(10, 2);
          ctx.quadraticCurveTo(10, 10, 0, 10);
          ctx.quadraticCurveTo(-10, 10, -10, 2);
          ctx.lineTo(-10, -18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Red N-pole & Blue S-pole magnetic prong tips
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(-20, -23, 11, 7, 2);
          ctx.fill();
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath();
          ctx.roundRect(9, -23, 11, 7, 2);
          ctx.fill();

          // Glowing central lime collector core
          ctx.fillStyle = colors.dark;
          ctx.beginPath();
          ctx.arc(0, 6, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = colors.light;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = colors.accent;
          ctx.beginPath();
          ctx.arc(0, 6, 4.5 + Math.sin(now * 0.012) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (curDrone === 'GUARD') {
          // Royal Indigo & Gold Heavy Hexagonal Shield-King
          ctx.fillStyle = colors.main;
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, -23);
          ctx.lineTo(22, -11);
          ctx.lineTo(19, 15);
          ctx.lineTo(0, 23);
          ctx.lineTo(-19, 15);
          ctx.lineTo(-22, -11);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Golden king crown crest on nose
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-10, -12);
          ctx.lineTo(-6, -19);
          ctx.lineTo(0, -14);
          ctx.lineTo(6, -19);
          ctx.lineTo(10, -12);
          ctx.closePath();
          ctx.fill();

          // Heavy armored cockpit + cyan visor
          ctx.fillStyle = colors.dark;
          ctx.beginPath();
          ctx.roundRect(-11, -8, 22, 17, 5);
          ctx.fill();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = colors.visor;
          ctx.beginPath();
          ctx.roundRect(-7, -5, 14, 6, 2.5);
          ctx.fill();
        } else {
          // STANDARD: Rescue Red & White Heroic Quad-Rotor
          ctx.fillStyle = colors.main;
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-20, -16, 40, 32, 9);
          ctx.fill();
          ctx.stroke();

          // White sheen band on upper hull
          ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.beginPath();
          ctx.roundRect(-17, -13, 34, 9, 5);
          ctx.fill();

          // Dark cockpit + glossy cyan visor
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.roundRect(-10, -10, 20, 15, 4);
          ctx.fill();
          ctx.fillStyle = colors.visor;
          ctx.beginPath();
          ctx.roundRect(-7, -8, 14, 5, 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.beginPath();
          ctx.roundRect(-6, -7, 7, 2.5, 1);
          ctx.fill();
        }

        // Lv.6+: Golden cockpit trim on non-Guard drones
        if (p.weaponLevel >= 6 && curDrone === 'STANDARD') {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-10, -10, 20, 15, 4);
          ctx.stroke();
        }

        // Lv.7+: Glowing twin wingtip energy pods
        if (p.weaponLevel >= 7) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(-28, 8, 4, 0, Math.PI * 2);
          ctx.arc(28, 8, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Rotors (with drone-themed spin rings & armored guards on Guard King)
        const rotorAngle = now * (0.02 + p.weaponLevel * 0.002 + (curDrone === 'SPEEDSTER' ? 0.01 : 0));
        rotorPositions.forEach(([rx, ry]) => {
          ctx.save();
          ctx.translate(rx, ry);
          ctx.strokeStyle =
            curDrone === 'GUARD' ? 'rgba(251, 191, 36, 0.85)' : 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = curDrone === 'GUARD' ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.stroke();

          ctx.rotate(rotorAngle);
          ctx.strokeStyle = curDrone === 'STANDARD' ? '#ffffff' : colors.light;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-11, 0);
          ctx.lineTo(11, 0);
          ctx.stroke();
          ctx.restore();
        });

        // Lv.MAX Overboost Orbiting Golden Stars (1 star per Overboost ★, up to 5)
        if (p.overboostLevel > 0) {
          const starCount = Math.min(5, p.overboostLevel);
          const orbitRadius = 46;
          for (let i = 0; i < starCount; i++) {
            const angle = now * 0.0042 + (i / starCount) * Math.PI * 2;
            const sx = Math.cos(angle) * orbitRadius;
            const sy = Math.sin(angle) * orbitRadius;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.fillStyle = '#fef08a';
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            for (let k = 0; k < 5; k++) {
              const aOuter = (k * 2 * Math.PI) / 5 - Math.PI / 2;
              const aInner = aOuter + Math.PI / 5;
              const rOuter = 6;
              const rInner = 2.6;
              if (k === 0) ctx.moveTo(Math.cos(aOuter) * rOuter, Math.sin(aOuter) * rOuter);
              else ctx.lineTo(Math.cos(aOuter) * rOuter, Math.sin(aOuter) * rOuter);
              ctx.lineTo(Math.cos(aInner) * rInner, Math.sin(aInner) * rInner);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // Barrier Shield Bubble + Remaining Shield Pips
        if (curLoadout.shieldCharges > 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Small crisp shield pips orbiting top of bubble
          const count = curLoadout.shieldCharges;
          for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (i - (count - 1) / 2) * 0.28;
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * 38, Math.sin(angle) * 38, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore();

        // Always-visible Health (元気) Bar right beneath the drone:
        // High-contrast rose-red heart bar (pops against green orchard & all seasons) + crisp outlined HP number beside it
        const hpBarW = 56;
        const hpBarH = 9;
        const heartW = 13;
        const numW = 28;
        const totalHudW = heartW + 3 + hpBarW + 5 + numW;
        const hpRatio = p.maxHealth > 0 ? Math.max(0, Math.min(1, p.health / p.maxHealth)) : 0;
        const hpNum = Math.max(0, Math.ceil(p.health));
        const isCritical = hpRatio <= 0.25;
        const isCaution = hpRatio > 0.25 && hpRatio <= 0.5;
        const dangerBlink = isCritical && Math.floor(now / 170) % 2 === 0;

        const groupLeft = Math.max(10, Math.min(CANVAS_WIDTH - totalHudW - 10, p.x - totalHudW / 2));
        const heartCx = groupLeft + heartW / 2;
        const barX = groupLeft + heartW + 3;
        const hpBarY = Math.min(CANVAS_HEIGHT - (isFeverNow ? 24 : 14), p.y + 38);
        const barMidY = hpBarY + hpBarH / 2;

        ctx.save();
        ctx.globalAlpha = 1;

        // Crisp drawn heart icon on the left
        ctx.save();
        ctx.translate(heartCx, barMidY);
        const hs = dangerBlink ? 1.18 : 1;
        ctx.scale(hs, hs);
        ctx.beginPath();
        ctx.moveTo(0, 4.5);
        ctx.bezierCurveTo(-6.5, 0.5, -6.5, -4.8, -3, -4.8);
        ctx.bezierCurveTo(-1.1, -4.8, 0, -3.2, 0, -2);
        ctx.bezierCurveTo(0, -3.2, 1.1, -4.8, 3, -4.8);
        ctx.bezierCurveTo(6.5, -4.8, 6.5, 0.5, 0, 4.5);
        ctx.closePath();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.stroke();
        ctx.fillStyle = dangerBlink ? '#fde047' : isCaution ? '#fb923c' : '#f43f5e';
        ctx.fill();
        ctx.restore();

        // Dark outer backing + crisp white rim so bar pops on every stage background
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        ctx.roundRect(barX - 2, hpBarY - 2, hpBarW + 4, hpBarH + 4, 6);
        ctx.fill();

        ctx.strokeStyle = dangerBlink ? '#fde047' : 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(barX - 1.5, hpBarY - 1.5, hpBarW + 3, hpBarH + 3, 5.5);
        ctx.stroke();

        // Empty track
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(barX, hpBarY, hpBarW, hpBarH, 4);
        ctx.fill();

        // Filled HP bar (Vivid Rose-Red → Orange → Flashing Red/Yellow)
        const hpFillW = hpBarW * hpRatio;
        if (hpFillW > 0) {
          const fillGrad = ctx.createLinearGradient(barX, hpBarY, barX, hpBarY + hpBarH);
          if (isCritical) {
            fillGrad.addColorStop(0, dangerBlink ? '#fef08a' : '#fb7185');
            fillGrad.addColorStop(1, dangerBlink ? '#f59e0b' : '#dc2626');
          } else if (isCaution) {
            fillGrad.addColorStop(0, '#fdba74');
            fillGrad.addColorStop(1, '#ea580c');
          } else {
            fillGrad.addColorStop(0, '#fb7185');
            fillGrad.addColorStop(0.55, '#f43f5e');
            fillGrad.addColorStop(1, '#be123c');
          }
          ctx.fillStyle = fillGrad;
          ctx.beginPath();
          ctx.roundRect(barX, hpBarY, hpFillW, hpBarH, Math.min(4, hpFillW / 2));
          ctx.fill();

          // Subtle top gloss strip for readability
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.beginPath();
          ctx.roundRect(barX + 1, hpBarY + 1, Math.max(0, hpFillW - 2), 2.5, 1.5);
          ctx.fill();
        }

        // Crisp outlined HP number right beside the bar (unobstructed even when HP is low)
        ctx.font = '800 13px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.6;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeText(`${hpNum}`, barX + hpBarW + 5, barMidY + 0.5);
        ctx.fillStyle = dangerBlink ? '#fde047' : isCaution ? '#fed7aa' : '#ffffff';
        ctx.fillText(`${hpNum}`, barX + hpBarW + 5, barMidY + 0.5);

        // Slim Rainbow Fever Countdown Bar stacked cleanly beneath the HP bar
        if (isFeverNow) {
          const pct = Math.max(0, Math.min(1, feverRemaining / FEVER_DURATION_MS));
          const feverY = hpBarY + hpBarH + 5;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.beginPath();
          ctx.roundRect(barX, feverY, hpBarW, 5, 3);
          ctx.fill();
          const feverFillW = (hpBarW - 2) * pct;
          if (feverFillW > 0) {
            ctx.fillStyle = `hsl(${(now * 0.5) % 360}, 95%, 62%)`;
            ctx.beginPath();
            ctx.roundRect(barX + 1, feverY + 1, feverFillW, 3, Math.min(1.5, feverFillW / 2));
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Live Arcade Combo Badge (appears top-left during active 3+ bug defeat streaks)
      if (
        (gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE') &&
        refs.bugCombo >= 3 &&
        now <= refs.comboExpiresAt
      ) {
        const comboLeftPct = Math.max(0, Math.min(1, (refs.comboExpiresAt - now) / COMBO_WINDOW_MS));
        const mult = getComboMultiplier(refs.bugCombo);
        const badgeW = mult > 1 ? 182 : 136;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.strokeStyle = mult >= 2 ? '#fde047' : '#fb923c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(14, 14, badgeW, 38, 12);
        ctx.fill();
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          mult > 1 ? `🔥 ${refs.bugCombo}コンボ  ×${mult}` : `🔥 ${refs.bugCombo}コンボ！`,
          24,
          30
        );

        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.roundRect(22, 43, badgeW - 16, 4, 2);
        ctx.fill();
        ctx.fillStyle = mult >= 2 ? '#fde047' : '#fb923c';
        ctx.beginPath();
        ctx.roundRect(22, 43, (badgeW - 16) * comboLeftPct, 4, 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Floating Level-Up / Power-Up Texts
      refs.floatingTexts.forEach(ft => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = 'bold 18px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.9)';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      // Gentle red edge border pulse when player takes damage (keeps center clear & bright)
      if (refs.damageFlash > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${refs.damageFlash * 0.75})`;
        ctx.lineWidth = 18;
        ctx.strokeRect(9, 9, CANVAS_WIDTH - 18, CANVAS_HEIGHT - 18);
        ctx.restore();
      }

      ctx.restore();
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [update]);

  const nextStage = () => {
    soundManager.unlock();
    soundManager.playButtonClick();
    const nextIndex = STAGES.indexOf(gameState.stage) + 1;
    if (nextIndex < STAGES.length) {
      setGameState(prev => ({ 
        ...prev, 
        status: 'STAGE_INTRO', 
        stage: STAGES[nextIndex], 
        level: prev.level + 1,
        stageProgress: 0 
      }));
      entitiesRef.current.stageTimer = 0;
      entitiesRef.current.bossSpawned = false;
      entitiesRef.current.enemies = [];
      entitiesRef.current.bullets = [];
      entitiesRef.current.apples = [];
      setPlayer(prev => {
        const leveled = prev.weaponLevel < MAX_WEAPON_LEVEL;
        return {
          ...prev,
          weaponLevel: leveled ? prev.weaponLevel + 1 : MAX_WEAPON_LEVEL,
          weaponExp: 0,
          overboostLevel: leveled ? prev.overboostLevel : prev.overboostLevel + 1,
        };
      });
    } else {
      setGameState(prev => ({ ...prev, status: 'ENDING' }));
    }
  };

  const currentBriefing = STAGE_BRIEFING[gameState.stage];
  const currentBossCfg = BOSS_CONFIG[gameState.stage];
  const isSurfaceFinale = gameState.stage === 'FINAL';
  const isGrandFinale = gameState.stage === 'URA_FINAL';
  const inUraWorld = isUraStage(gameState.stage);
  const pilotRank = getPilotRank(totalScore);
  const nextPilotRank = getNextPilotRank(totalScore);
  const pilotRankPct = getPilotRankProgressPct(totalScore);

  return (
    <div className="relative w-full h-[100dvh] flex flex-col xl:flex-row items-center justify-center bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-50 font-sans select-none p-2 sm:p-3 overflow-hidden">
      {/* Game Container (Top Stage & Score Bar + 3:4 Playfield + Bottom Status & Items Bar) */}
      <div className="flex flex-col w-full max-w-[min(600px,calc((100dvh-146px)*0.75))] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.3)] border-[5px] border-white ring-1 ring-emerald-900/10 rounded-[28px] overflow-hidden bg-white">
        {/* Dedicated Top Bar: Stage (春 etc.), Apple Count & Score (plenty of room so stage name never clips!) */}
        <div className="w-full bg-white border-b-2 border-emerald-100 px-3 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-emerald-700 shrink-0">
            <Leaf className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold whitespace-nowrap">
              {STAGES_JP[gameState.stage]}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* Fruit Bank Count */}
            <div
              className={`flex items-center gap-0.5 leading-none shrink-0 ${
                feverActive ? 'text-amber-500 animate-pulse' : 'text-rose-600'
              }`}
              title="ショップで使える果物の数"
            >
              <span className="text-xs sm:text-sm leading-none">
                {feverActive ? '🌈' : '🍎'}
              </span>
              <span className="text-xs sm:text-base font-extrabold tabular-nums">
                {fruitBank}
              </span>
            </div>

            <div className="flex items-center gap-1 leading-none text-orange-600" title="いまのスコア">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
              <span className="text-sm sm:text-lg font-extrabold tabular-nums">
                {player.score.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Playfield Area - 100% clear of HUD overlays */}
        <div className="relative w-full aspect-[3/4] overflow-hidden bg-emerald-900">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="w-full h-full object-contain bg-emerald-900 touch-none block"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          />

          {/* Overlays */}
          <AnimatePresence mode="wait">
            {gameState.status === 'START' && (
              <motion.div
                key="start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex flex-col items-center justify-between px-3 py-3 sm:px-5 sm:py-4 text-center overflow-hidden bg-gradient-to-b from-sky-400 via-emerald-500 to-green-800"
              >
                {/* Illustrated Orchard Hero Backdrop (Apples, Drone & Bugs) */}
                <img
                  src={titleBackdropUrl}
                  alt="りんごとドローンと虫たちのわくわくハイテク農園"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-sky-950/15 via-transparent to-emerald-950/55" />

                {/* Top Title Lockup (High-contrast sticker typography & crisp score card over open sky) */}
                <motion.div
                  initial={{ scale: 0.92, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="relative z-10 flex flex-col items-center gap-1"
                >
                  <p className="inline-block px-3 py-0.5 rounded-full bg-emerald-700/95 border border-white/85 text-[10px] sm:text-xs font-extrabold tracking-wider text-white shadow-md">
                    わくわくハイテク農園
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mt-0.5 flex flex-col items-center">
                    <span className="block text-red-500 [text-shadow:2.5px_0_0_#fff,-2.5px_0_0_#fff,0_2.5px_0_#fff,0_-2.5px_0_#fff,2px_2px_0_#fff,-2px_2px_0_#fff,2px_-2px_0_#fff,-2px_-2px_0_#fff,0_5px_0_rgba(127,29,29,0.9),0_7px_10px_rgba(15,23,42,0.3)]">
                      りんご畑へ
                    </span>
                    <span className="block text-emerald-600 [text-shadow:2.5px_0_0_#fff,-2.5px_0_0_#fff,0_2.5px_0_#fff,0_-2.5px_0_#fff,2px_2px_0_#fff,-2px_2px_0_#fff,2px_-2px_0_#fff,-2px_-2px_0_#fff,0_5px_0_rgba(6,78,59,0.95),0_7px_10px_rgba(15,23,42,0.3)]">
                      ドローン出動！
                    </span>
                  </h1>
                  <p className="text-slate-900 font-black text-xs sm:text-sm [text-shadow:1.5px_0_0_#fff,-1.5px_0_0_#fff,0_1.5px_0_#fff,0_-1.5px_0_#fff,1.5px_1.5px_0_#fff,-1.5px_1.5px_0_#fff,1.5px_-1.5px_0_#fff,-1.5px_-1.5px_0_#fff,0_2px_4px_rgba(15,23,42,0.22)]">
                    ドローンでりんご畑を守ろう！
                  </p>

                  {/* Crisp High-Contrast Rank & Score Card */}
                  <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 bg-white/95 backdrop-blur-md border-2 border-amber-300/90 rounded-xl px-3 py-1 shadow-lg">
                    <span className={`text-[11px] sm:text-xs font-extrabold tabular-nums ${pilotRank.textColor}`}>
                      {pilotRank.emoji} {pilotRank.title}
                    </span>
                    <span className="text-[11px] sm:text-xs font-extrabold text-zinc-700 tabular-nums">
                      合計 {totalScore.toLocaleString()}点
                    </span>
                    {highScore > 0 && (
                      <span className="flex items-center gap-1 text-xs sm:text-sm font-black text-orange-600 tabular-nums border-l border-zinc-200 pl-2">
                        <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        ベスト {highScore.toLocaleString()}
                      </span>
                    )}
                  </div>
                </motion.div>

                {/* Compact Bottom Bar (Keeps center drone, apples & bugs fully visible) */}
                <div className="relative z-10 w-full flex flex-col items-center gap-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startGame}
                      className="child-button !text-xl sm:!text-2xl !px-8 sm:!px-11 !py-2.5 sm:!py-3 whitespace-nowrap"
                    >
                      <span className="flex items-center gap-2">
                        スタート！ <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowGuide(false);
                        setShowShop(true);
                      }}
                      className="px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      ショップ 🍎{fruitBank}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(false);
                        setShowGuide(true);
                      }}
                      className="px-4 py-2.5 rounded-full bg-white/95 hover:bg-emerald-50 text-emerald-800 border-2 border-emerald-400 font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                      ゲームの説明
                    </button>

                    {uraUnlocked && (
                      <button
                        type="button"
                        onClick={startUraGame}
                        className="px-4 py-2 rounded-full bg-purple-700/95 hover:bg-purple-600 text-white border-2 border-purple-300/80 font-bold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        うらから遊ぶ（Lv.5〜）
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 w-full max-w-md bg-white/92 backdrop-blur-md rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-left shadow-lg border border-white/90">
                    <div className="pr-2 border-r border-zinc-200/90">
                      <div className="flex items-center gap-1 text-emerald-700">
                        <Target className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] sm:text-xs font-extrabold">遊び方</span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-zinc-700 font-bold leading-snug">
                        全8ステージ・2回まで復活OK
                      </p>
                    </div>
                    <div className="pl-0.5">
                      <div className="flex items-center gap-1 text-orange-600">
                        <Cpu className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] sm:text-xs font-extrabold">操作</span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-zinc-700 font-bold leading-snug">
                        なぞる / キー移動（たま自動）
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {gameState.status === 'STAGE_INTRO' && (
              <motion.div
                key={`intro-${gameState.stage}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex flex-col bg-slate-950/75 backdrop-blur-md p-2.5 sm:p-4"
              >
                <div className="h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl border border-white/80">
                  {/* Seasonal Header (Fixed) */}
                  <div className={`shrink-0 bg-gradient-to-r ${currentBriefing.headerGradient} px-3.5 sm:px-5 py-2 sm:py-3 text-white text-left`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight leading-tight">
                        {STAGES_JP[gameState.stage]}
                      </h2>
                      <span className="text-[11px] sm:text-xs font-bold text-white/95 shrink-0 tabular-nums">
                        {inUraWorld ? 'うら ' : ''}ステージ {currentBriefing.stageNum} / {STAGES.length}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs font-bold text-white/95 mt-0.5 leading-snug">
                      {currentBriefing.tagline}
                    </p>
                  </div>

                  {/* Scrollable Compact Briefing Body */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-2 sm:py-3 flex flex-col justify-between gap-2 sm:gap-2.5 text-left">
                    {/* Enemies in this stage */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-zinc-800 mb-1">
                        <Bug className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>出てくる虫たち</span>
                      </div>
                      <div className={`grid gap-1.5 ${currentBriefing.enemies.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                        {currentBriefing.enemies.map(enemy => (
                          <div
                            key={enemy.name}
                            className="flex items-center gap-2 bg-zinc-50 rounded-xl px-2 py-1.5 border border-zinc-200/80"
                          >
                            <span className="text-xl sm:text-2xl leading-none shrink-0">{enemy.emoji}</span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="text-[11px] sm:text-xs font-bold text-zinc-900 truncate">
                                  {enemy.name}
                                </span>
                                {enemy.isNew && (
                                  <span className="text-[9px] sm:text-[10px] font-extrabold text-orange-600 shrink-0">
                                    NEW
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] font-bold text-zinc-600 leading-tight">
                                {enemy.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="h-px bg-zinc-200/80 shrink-0" />

                    {/* Stage Boss Spotlight */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-zinc-800 mb-1">
                        <Shield className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>このステージのボス</span>
                      </div>
                      <div className="flex items-center gap-2.5 bg-amber-50/80 rounded-xl px-2.5 py-2 border border-amber-200/90">
                        <span className="text-3xl sm:text-4xl leading-none shrink-0">
                          {currentBriefing.bossEmoji}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-zinc-900">
                            {currentBossCfg.name}
                          </div>
                          <p className="text-[10px] sm:text-xs font-bold text-zinc-700 leading-snug mt-0.5">
                            {currentBriefing.bossAttackDesc}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-zinc-200/80 shrink-0" />

                    {/* Fruits & Items */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-zinc-800 mb-1">
                        <Leaf className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>りんご と もも</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        {FRUIT_GUIDE.map(item => (
                          <div
                            key={item.name}
                            className="bg-zinc-50 rounded-xl px-1 py-1.5 border border-zinc-200/80 flex flex-col items-center"
                          >
                            <span
                              className={`text-lg sm:text-xl leading-none inline-block ${
                                item.flip ? 'rotate-180' : ''
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span className="text-[10px] sm:text-xs font-bold text-zinc-900 mt-0.5">
                              {item.name}
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-bold text-zinc-600 leading-tight">
                              {item.shortDesc}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pinned Launch Footer (Always Visible) */}
                  <div className="shrink-0 px-3 sm:px-5 py-2.5 sm:py-3 bg-zinc-50/90 border-t border-zinc-200/80 flex items-center justify-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(true);
                      }}
                      className="px-4 sm:px-5 py-2 sm:py-3 rounded-full bg-amber-300 hover:bg-amber-200 text-slate-950 border-2 border-amber-400 font-extrabold text-xs sm:text-base shadow-md flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                      ショップ 🍎{fruitBank}
                    </button>
                    <button
                      type="button"
                      onClick={beginStagePlay}
                      className="child-button !text-base sm:!text-xl !px-8 sm:!px-12 !py-2 sm:!py-3 whitespace-nowrap"
                    >
                      <span className="flex items-center gap-2">
                        出発！ <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                      </span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {gameState.status === 'STAGE_CLEAR' && (
              <motion.div
                key="clear"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`absolute inset-0 flex flex-col items-center justify-center backdrop-blur-md p-5 sm:p-8 text-center ${
                  isSurfaceFinale
                    ? 'bg-gradient-to-b from-indigo-600/95 to-purple-800/95'
                    : isGrandFinale
                    ? 'bg-gradient-to-b from-amber-500/95 to-orange-700/95'
                    : 'bg-gradient-to-b from-emerald-500/95 to-green-700/95'
                }`}
              >
                <Trophy className="w-11 h-11 sm:w-14 sm:h-14 text-amber-300 mb-1.5 drop-shadow-lg shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-1 drop-shadow-md">
                  {isGrandFinale
                    ? '全8ステージ 完全クリア！'
                    : isSurfaceFinale
                    ? '表ステージ クリア！'
                    : 'やったね！'}
                </h2>
                <p className="text-white/95 font-bold text-xs sm:text-sm mb-3 leading-snug">
                  {isGrandFinale ? (
                    <>表もうらも最後まで守りきったよ！きみは最強のパイロット！</>
                  ) : isSurfaceFinale ? (
                    <>わくわくハイテク農園の1年を守りきったよ！手ごわい「うらステージ」出現！</>
                  ) : (
                    <>{STAGES_JP[gameState.stage]} を守りきったよ！</>
                  )}
                </p>

                <div className="bg-white rounded-2xl p-3 sm:p-4 mb-3 sm:mb-4 w-full max-w-[290px] sm:max-w-xs shadow-xl border border-amber-200 max-h-[62%] overflow-y-auto">
                  <div className="text-[11px] sm:text-xs font-bold text-zinc-500">スコア</div>
                  <div className="text-2xl sm:text-4xl font-extrabold text-orange-600 tabular-nums leading-tight">
                    {player.score.toLocaleString()}
                  </div>

                  {/* Detailed Score Breakdown */}
                  <div className="mt-2 pt-2 border-t border-zinc-200 space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">🐛 虫・ボスたいじ（{player.bugsDefeated}匹）</span>
                      <span className="text-zinc-900">+{player.scoreBreakdown.bugs.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">🍎 果物しゅうかく（{player.harvestCount}こ）</span>
                      <span className="text-zinc-900">+{player.scoreBreakdown.fruits.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">✨ たいじ・クリアボーナス</span>
                      <span className="text-orange-600">+{player.scoreBreakdown.bonus.toLocaleString()}</span>
                    </div>
                  </div>

                  {stageClearBonus && (
                    <div className="mt-2 bg-emerald-50/90 rounded-xl px-2.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-emerald-800 tabular-nums border border-emerald-200/80">
                      このステージ：{stageClearBonus.bugs}匹（{stageClearBonus.rank}） → +{stageClearBonus.scoreBonus.toLocaleString()}点 ＆ 🍎+{stageClearBonus.fruitBonus}
                    </div>
                  )}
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
                    <div className="mt-0.5 text-[10px] font-bold text-zinc-600 tabular-nums">
                      {nextPilotRank
                        ? `つぎの「${nextPilotRank.emoji} ${nextPilotRank.title}」まで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点`
                        : '最高ランク達成！わくわくハイテク農園の最強パイロット！'}
                    </div>
                  </div>
                </div>

                {!isGrandFinale && (
                  <p className="text-amber-100 text-[11px] sm:text-xs font-bold mb-2.5">
                    次のステージでドローンがパワーアップするよ！
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.unlock();
                      soundManager.playButtonClick();
                      setShowShop(true);
                    }}
                    className="px-5 py-2.5 sm:py-3 rounded-full bg-amber-300 hover:bg-amber-200 text-slate-950 border-2 border-white font-extrabold text-sm sm:text-base shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    農園ショップ 🍎{fruitBank}
                  </button>

                  <button
                    type="button"
                    onClick={nextStage}
                    className="child-button !text-base sm:!text-xl !px-7 sm:!px-10 !py-2.5 sm:!py-3 whitespace-nowrap"
                  >
                    <span className="flex items-center gap-2">
                      {isGrandFinale
                        ? 'エンディングへ'
                        : isSurfaceFinale
                        ? 'うらステージへ！'
                        : '次のステージへ！'}
                      <Play className="w-5 h-5 fill-current" />
                    </span>
                  </button>
                </div>
              </motion.div>
            )}

            {gameState.status === 'ENDING' && (
              <EndingSequence
                key="ending"
                score={player.score}
                scoreBreakdown={player.scoreBreakdown}
                highScore={highScore}
                harvestCount={player.harvestCount}
                bugsDefeated={player.bugsDefeated}
                totalScore={totalScore}
                weaponLevel={player.weaponLevel}
                maxWeaponLevel={MAX_WEAPON_LEVEL}
                continuesLeft={gameState.continuesLeft}
                maxContinues={MAX_CONTINUES}
                isPreview={false}
                onReturnToTitle={returnToTitle}
              />
            )}

            {gameState.status === 'GAMEOVER' && (
              <motion.div
                key="gameover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-orange-500/95 to-rose-600/95 backdrop-blur-md p-4 sm:p-6 text-center"
              >
                <Skull className="w-10 h-10 sm:w-12 sm:h-12 text-white mb-1 drop-shadow-lg shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5 drop-shadow-md">
                  ざんねん！
                </h2>
                <p className="text-white/95 font-bold text-xs sm:text-sm mb-3">
                  {gameState.continuesLeft > 0
                    ? gameState.reviveToBoss
                      ? 'ボス戦から復活してやり直せるよ！'
                      : 'このステージから復活して続けられるよ！'
                    : '虫たちに負けちゃった…果物と機体は残っているよ！'}
                </p>

                <div className="bg-white rounded-2xl p-3 sm:p-4 mb-3 sm:mb-4 w-full max-w-[290px] sm:max-w-xs shadow-xl border border-rose-200 max-h-[60%] overflow-y-auto">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold text-zinc-500">スコア</span>
                    <span className="text-[10px] sm:text-xs font-bold text-emerald-700 truncate">
                      {STAGES_JP[gameState.stage]}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-4xl font-extrabold text-rose-600 tabular-nums leading-tight">
                    {player.score.toLocaleString()}
                  </div>

                  {/* Detailed Score Breakdown */}
                  <div className="mt-2 pt-2 border-t border-zinc-200 space-y-1 text-[11px] sm:text-xs font-bold text-zinc-700 tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">🐛 虫・ボスたいじ（{player.bugsDefeated}匹）</span>
                      <span className="text-zinc-900">+{player.scoreBreakdown.bugs.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">🍎 果物しゅうかく（{player.harvestCount}こ）</span>
                      <span className="text-zinc-900">+{player.scoreBreakdown.fruits.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-600">✨ たいじ・クリアボーナス</span>
                      <span className="text-orange-600">+{player.scoreBreakdown.bonus.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-zinc-200 flex items-center justify-center gap-1.5 text-xs font-bold text-rose-600">
                    <span>のこり復活：</span>
                    {Array.from({ length: Math.max(MAX_CONTINUES, gameState.continuesLeft) }).map(
                      (_, idx) => (
                        <Heart
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < gameState.continuesLeft
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-zinc-300'
                          }`}
                        />
                      )
                    )}
                    <span className="tabular-nums text-zinc-700 ml-0.5">
                      ({gameState.continuesLeft}/{Math.max(MAX_CONTINUES, gameState.continuesLeft)})
                    </span>
                  </div>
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
                    <div className="mt-0.5 text-[10px] font-bold text-zinc-600 tabular-nums">
                      {nextPilotRank
                        ? `つぎの「${nextPilotRank.emoji} ${nextPilotRank.title}」まで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点`
                        : '最高ランク達成！'}
                    </div>
                  </div>
                </div>

                {gameState.continuesLeft > 0 ? (
                  <div className="flex flex-col items-center gap-2 w-full max-w-[270px] sm:max-w-xs">
                    <button
                      type="button"
                      onClick={reviveGame}
                      className="child-button w-full !bg-none !bg-white hover:!bg-amber-50 !text-orange-600 !shadow-[0_5px_0_0_rgba(228,228,231,1)] !text-base sm:!text-lg !py-2.5 sm:!py-3 !px-6 whitespace-nowrap"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                        復活して続ける！（あと{gameState.continuesLeft}回）
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(true);
                      }}
                      className="w-full px-5 py-2 rounded-full bg-amber-300 hover:bg-amber-200 text-slate-950 border-2 border-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      農園ショップで強化する（🍎{fruitBank}）
                    </button>
                    <button
                      type="button"
                      onClick={startGame}
                      className="px-5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/40 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> ステージ1からやり直す
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2.5 w-full max-w-[270px] sm:max-w-xs">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(true);
                      }}
                      className="w-full px-5 py-2.5 rounded-full bg-amber-300 hover:bg-amber-200 text-slate-950 border-2 border-white font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      農園ショップで強化！（🍎{fruitBank}）
                    </button>
                    <button
                      type="button"
                      onClick={startGame}
                      className="child-button w-full !bg-none !bg-white hover:!bg-amber-50 !text-orange-600 !shadow-[0_5px_0_0_rgba(228,228,231,1)] !text-lg sm:!text-xl whitespace-nowrap"
                    >
                      <span className="flex items-center justify-center gap-2">
                        もう一回！ <RotateCcw className="w-5 h-5" />
                      </span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
            {isPaused && canPause && (
              <motion.div
                key="paused"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-5 text-center"
              >
                <div className="w-full max-w-[300px] sm:max-w-xs bg-white rounded-2xl p-5 sm:p-7 shadow-2xl border-2 border-amber-200 flex flex-col items-center">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
                    <Pause className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mb-1">
                    一時停止
                  </h2>
                  <p className="text-xs sm:text-sm font-bold text-zinc-600 mb-2">
                    {STAGES_JP[gameState.stage]}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-bold text-rose-600 mb-5">
                    <span>のこり復活：</span>
                    {Array.from({ length: Math.max(MAX_CONTINUES, gameState.continuesLeft) }).map(
                      (_, idx) => (
                        <Heart
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < gameState.continuesLeft
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-zinc-300'
                          }`}
                        />
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={resumeGame}
                    className="child-button w-full !text-lg sm:!text-xl !py-2.5 sm:!py-3 !px-6 whitespace-nowrap mb-2.5"
                  >
                    <span className="flex items-center justify-center gap-2">
                      続ける！ <Play className="w-5 h-5 fill-current" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.unlock();
                      soundManager.playButtonClick();
                      setShowGuide(true);
                    }}
                    className="w-full py-2.5 px-4 rounded-full bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-800 font-extrabold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer mb-2.5"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" /> ゲームの説明
                  </button>

                  <button
                    type="button"
                    onClick={returnToTitle}
                    className="w-full py-2.5 px-4 rounded-full border-2 border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Home className="w-4 h-4" /> タイトルへ戻る
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Orchard Shop overlay sits in its own AnimatePresence so it layers cleanly over START/STAGE_INTRO/STAGE_CLEAR/GAMEOVER */}
          <AnimatePresence>
            {showShop &&
              (gameState.status === 'START' ||
                gameState.status === 'STAGE_INTRO' ||
                gameState.status === 'STAGE_CLEAR' ||
                gameState.status === 'GAMEOVER') && (
                <OrchardShop
                  key="shop"
                  fruitBank={fruitBank}
                  loadout={loadout}
                  upgrades={upgrades}
                  continuesLeft={gameState.continuesLeft}
                  context={gameState.status}
                  onBuyShield={handleBuyShield}
                  onBuyMagnet={handleBuyMagnet}
                  onBuyBomb={handleBuyBomb}
                  onBuyMiniDrone={handleBuyMiniDrone}
                  onBuyContinue={handleBuyContinue}
                  onBuyStartPower={handleBuyStartPower}
                  onUnlockOrSelectDrone={handleUnlockOrSelectDrone}
                  onClose={() => {
                    soundManager.playButtonClick();
                    setShowShop(false);
                  }}
                />
              )}
          </AnimatePresence>

          {/* Game Guide overlay */}
          <AnimatePresence>
            {showGuide && (gameState.status === 'START' || (isPaused && canPause)) && (
              <GameGuide
                key="guide"
                totalScore={totalScore}
                highScore={highScore}
                onClose={() => {
                  soundManager.playButtonClick();
                  setShowGuide(false);
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Dedicated Bottom HUD Bar: Drone Level / Overboost, Equipped Items & Pause/Audio Controls */}
        <div className="w-full bg-white border-t-2 border-amber-200 px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-2">
          {/* Drone Power Level & Discrete Apple/Star Pips (bar-free so it's never confused with HP) */}
          {(() => {
            const isMax = player.weaponLevel >= MAX_WEAPON_LEVEL;
            const needed = isMax
              ? OVERBOOST_EXP_NEEDED
              : WEAPON_EXP_TABLE[player.weaponLevel] || 1;
            const filledCount = Math.min(needed, Math.max(0, player.weaponExp));
            const remaining = Math.max(0, needed - filledCount);
            return (
              <div
                className={`flex flex-col justify-center px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl border shrink-0 ${
                  isMax
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-lime-50/90 border-lime-300/90'
                }`}
                title={
                  isMax
                    ? `オーバーブースト Lv.${player.overboostLevel}（王林あと${remaining}こでさらに強化！）`
                    : `ドローンの強さ Lv.${player.weaponLevel}（王林あと${remaining}こでLvUP！）`
                }
              >
                <div className="flex items-center justify-between gap-2 leading-none mb-0.5">
                  <div className="flex items-center gap-0.5">
                    <Zap
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isMax
                          ? 'text-orange-500 fill-amber-400'
                          : 'text-amber-500 fill-amber-400'
                      }`}
                    />
                    <span
                      className={`text-[11px] sm:text-xs font-black tabular-nums whitespace-nowrap ${
                        isMax ? 'text-orange-600' : 'text-lime-800'
                      }`}
                    >
                      {isMax
                        ? player.overboostLevel > 0
                          ? `MAX+${player.overboostLevel}`
                          : 'MAX'
                        : `Lv.${player.weaponLevel}`}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] font-extrabold tabular-nums whitespace-nowrap ${
                      isMax ? 'text-amber-700' : 'text-lime-700/80'
                    }`}
                  >
                    あと{remaining}
                  </span>
                </div>

                {isMax ? (
                  <div
                    className="flex items-center justify-between gap-0.5 leading-none"
                    aria-label={`あと${remaining}こでオーバーブースト`}
                  >
                    {Array.from({ length: needed }).map((_, i) => {
                      const isLit = i < filledCount;
                      return (
                        <span
                          key={i}
                          className={`text-[11px] sm:text-xs leading-none transition-transform duration-200 ${
                            isLit
                              ? 'text-amber-500 scale-110'
                              : 'text-amber-300/70 scale-95'
                          }`}
                        >
                          {isLit ? '★' : '☆'}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-1 leading-none"
                    aria-label={`王林あと${remaining}こでレベルアップ`}
                  >
                    <span className="text-[10px] sm:text-[11px] leading-none">🍏</span>
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      {Array.from({ length: needed }).map((_, i) => {
                        const isLit = i < filledCount;
                        return (
                          <span
                            key={i}
                            className={`inline-block w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-all duration-200 ${
                              isLit
                                ? 'bg-lime-500 border border-lime-700 scale-105'
                                : 'bg-white border border-lime-300'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Active Battle Items + Pause & Mute Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {loadout.shieldCharges > 0 && (
              <div
                className="flex items-center gap-0.5 bg-sky-50 border border-sky-200 rounded-lg px-1.5 py-1 text-sky-700 font-extrabold text-[11px] sm:text-xs tabular-nums whitespace-nowrap"
                title={`バリア残り ${loadout.shieldCharges}枚`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>{loadout.shieldCharges}</span>
              </div>
            )}

            {(loadout.hasMagnet || upgrades.selectedDrone === 'MAGNET') && (
              <div
                className="flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-lg px-1.5 py-1 text-emerald-700"
                title="フルーツじしゃく装備中"
              >
                <Magnet className="w-3.5 h-3.5 shrink-0" />
              </div>
            )}

            {loadout.miniDrones > 0 && (
              <div
                className="flex items-center gap-0.5 bg-violet-50 border border-violet-200 rounded-lg px-1.5 py-1 text-violet-700 font-extrabold text-[11px] sm:text-xs tabular-nums whitespace-nowrap"
                title={`ミニドローン ${loadout.miniDrones}機`}
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>{loadout.miniDrones}</span>
              </div>
            )}

            {loadout.bombs > 0 && (
              <button
                type="button"
                onClick={useBomb}
                disabled={!canPause || isPaused}
                aria-label="りんごボムをつかう"
                title="りんごボム (Space / B)"
                className="flex items-center justify-center gap-0.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-45 disabled:cursor-not-allowed border border-rose-600 rounded-xl px-2 py-1 text-white font-extrabold text-xs active:scale-95 transition cursor-pointer whitespace-nowrap tabular-nums"
              >
                <Bomb className="w-3.5 h-3.5 shrink-0" />
                <span>{loadout.bombs}</span>
              </button>
            )}

            <div className="flex items-center gap-1 pl-0.5 border-l border-zinc-200">
              <button
                type="button"
                onClick={togglePause}
                disabled={!canPause}
                aria-label={isPaused ? 'ゲームを再開する' : '一時停止する'}
                title={isPaused ? '続ける' : '一時停止 (P / Esc)'}
                className={`flex items-center justify-center rounded-xl px-1.5 sm:px-2 py-1 border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap ${
                  !canPause
                    ? 'bg-zinc-50 border-zinc-200 text-zinc-300 cursor-not-allowed'
                    : isPaused
                    ? 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white active:scale-95 cursor-pointer'
                    : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-700 active:scale-95 cursor-pointer'
                }`}
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                ) : (
                  <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? '音をオンにする' : '音をオフにする'}
                title={isMuted ? '音：オフ' : '音：オン'}
                className="flex items-center justify-center bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl px-1.5 sm:px-2 py-1 text-sky-700 active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side Reference Panel (Desktop Only) */}
      <aside className="hidden xl:flex flex-col gap-5 ml-10 w-72">
        <div className="bg-white/95 rounded-2xl p-5 shadow-lg border border-emerald-200/80">
          <h3 className="text-base font-extrabold text-emerald-700 mb-3 flex items-center gap-2">
            <Bug className="w-5 h-5" /> {inUraWorld ? 'うらステージの虫たち' : 'わるい虫たち'}
          </h3>
          <div className="space-y-3">
            {(inUraWorld
              ? [
                  { icon: '🕷️', name: 'クモ', desc: 'ゆらゆら動いてねらいうち' },
                  { icon: '🦇', name: 'コウモリ', desc: 'ななめに素早く飛んでくる' },
                  { icon: '🦂', name: 'サソリ', desc: 'かたくて2本のたまをうつ' },
                  { icon: '🦠', name: 'カビ', desc: 'たくさんたまを当てよう' },
                ]
              : [
                  { icon: '🐛', name: 'イモムシ', desc: 'ゆっくり動くよ' },
                  { icon: '🐞', name: 'カメムシ', desc: 'たまを出してくるよ' },
                  { icon: '🐦', name: '鳥', desc: 'とっても速いよ！' },
                  { icon: '🦠', name: 'カビ', desc: 'たくさんたまを当てよう' },
                ]
            ).map(pest => (
              <div key={pest.name} className="flex items-center gap-3">
                <span className="text-2xl leading-none">{pest.icon}</span>
                <div>
                  <div className="text-sm font-bold text-zinc-800">{pest.name}</div>
                  <div className="text-xs text-zinc-600 font-bold leading-tight">{pest.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className={`mt-3 pt-2.5 border-t border-emerald-100 rounded-xl p-2.5 border ${pilotRank.bgColor} ${pilotRank.borderColor}`}>
            <div className="flex items-center justify-between gap-1 text-xs font-extrabold tabular-nums">
              <span className={pilotRank.textColor}>
                {pilotRank.emoji} {pilotRank.title}
              </span>
              <span className="text-zinc-600">{totalScore.toLocaleString()}点</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-white/90 rounded-full overflow-hidden border border-black/5">
              <div className={`h-full ${pilotRank.barColor}`} style={{ width: `${pilotRankPct}%` }} />
            </div>
            <p className="mt-1 text-[10px] font-bold text-zinc-600 leading-snug tabular-nums">
              {nextPilotRank
                ? `つぎまで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点（ランクUPで🍎+5！）`
                : '最高ランク達成！'}
            </p>
          </div>
          <p className="mt-2.5 text-[11px] font-extrabold text-emerald-700 leading-snug">
            🔥 連続で倒すとコンボ得点UP！15匹ごとに🍎+3＆ボーナス！
          </p>
        </div>

        <div className="bg-white/95 rounded-2xl p-5 shadow-lg border border-amber-200/80">
          <h3 className="text-base font-extrabold text-orange-600 mb-3 flex items-center gap-2">
            <Leaf className="w-5 h-5" /> りんご と もも
          </h3>
          <div className="space-y-3">
            {[
              { icon: '🍎', name: 'ふじ', desc: '元気（HP）が回復します。', flip: false },
              { icon: '🍏', name: '王林', desc: '集めるとドローンがだんだんパワーアップ（Lv.1〜10）。', flip: false },
              { icon: '🍑', name: 'もも', desc: '川から流れてくるよ！スピードがアップします。', flip: true },
              { icon: '🌈', name: 'フルーツフィーバー', desc: '果物を14こ集めると無敵＋連射！たまった果物は農園ショップで使えるよ。', flip: false },
            ].map(item => (
              <div key={item.name} className="flex gap-3 items-center">
                <span className={`text-2xl leading-none inline-block ${item.flip ? 'rotate-180' : ''}`}>
                  {item.icon}
                </span>
                <div>
                  <div className="text-xs font-bold text-zinc-800">{item.name}</div>
                  <div className="text-[11px] text-zinc-600 font-bold leading-tight">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

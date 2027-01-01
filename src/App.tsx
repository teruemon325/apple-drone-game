/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coin } from './components/Coin';
import { PickupGuide, SeasonGuide, PilotTip, ItemIcon } from './components/SeasonGuide';
import { GOLD_POINTS, pickupScoreMultiplier, seasonalItem, names, friendAt, gust, type Friend } from './seasons';
import { drawItem, drawFriend, drawWeather } from './seasonArt';
import { usePlayerStorage } from './playerContext';
import { FarmEntry, MyFarm } from './components/MyFarm';
import { farmSteps, farmTitles, growFarm, validFarmName } from './farm';
import React, { useMemo, useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UsersRound,
  Sprout,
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
  BookOpen,
  Move,
  Medal,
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
  DroneId,
  ShopLoadout,
  PermanentUpgrades
} from './types';
import { farmMissions, useMissions, type Mission } from './missions';
import { bossNames, bossSprite, drawBoss, pests, goldenApple, type Pest } from './bossArt';
import { shuffledQuiz, questions } from './questions';
import { FlightMenu, TitleFlight, Daily, Sensitivity } from './components/FlightMenu';
import { useDaily, useRatings, useSaved } from './progress';
import {
  initialContinues, recovery, hitDamage, shotInterval, inHazard, crossStrike, modes,
  bombDamage, boostPower, bossHit, starsFor, drawHazard, prepareHazard, type Difficulty, type Hazard,
} from './balance';
import { STAGES, MAX_WEAPON_LEVEL, checkpointFor, resumePlayer, validCheckpoint, type Checkpoint } from './checkpoint';
import { createFlightClock } from './flightClock';
import { apples, appleSprite, chooseApple, useHarvest } from './apples';
import { drawDrone } from './droneArt';
import { drawMagnet, magnetRange, moveFruit } from './magnet';
import { drawOrchard } from './orchard';
import { peachSpawnX } from './river';
import { BOSS_INTRO_MS, drawBossIntro } from './bossIntro';
import { useDroneDrag } from './useDroneDrag';
import { soundManager } from './sound';
import { EndingSequence } from './components/EndingSequence';
import { TouchGuide, shouldShowTouchGuide } from './components/TouchGuide';
import { StageQuiz, QUIZ_REWARD } from './components/StageQuiz';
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
import titleBackdropUrl from './assets/images/orchard-battle.webp';

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 800;

const isUraStage = (stage: GameStage): boolean => stage.startsWith('URA_');

const STAGES_JP: Record<GameStage, string> = {
  SPRING: '春：おはな',
  SUMMER: '夏：ぐんぐん',
  AUTUMN: '秋：しゅうかく',
  FINAL: '冬：雪の農園',
  KING: '虫キングの逆襲',
  URA_SPRING: 'ほたるの森',
  URA_SUMMER: '砂ばく',
  URA_AUTUMN: 'まほうの月夜',
  URA_FINAL: '大魔王の城',
};

const OVERBOOST_EXP_NEEDED = 5;
const FIELD_STRIKE_INTERVAL = 7000;
const FEVER_TARGET = 14;
const FEVER_DURATION_MS = 4500;
const BUG_MILESTONE_STEP = 15;
const COMBO_WINDOW_MS = 2800;
const HIGH_SCORE_KEY = 'apple_catch_high_score';
const URA_UNLOCKED_KEY = 'apple_catch_ura_unlocked';
const FARM_LEVEL_KEY = 'orchard_farm_level_v1';
// Farm coins retain the old balance 1:1 for every local profile.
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

// Number of weapon pickups required to advance from each weapon level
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
  KING: 1,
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
  SPRING: { name: bossNames.SPRING, hp: 250, speed: 2.2, shootInterval: 1650, bulletDamage: 11, accentColor: '#ec4899' },
  SUMMER: { name: bossNames.SUMMER, hp: 460, speed: 3.0, shootInterval: 1520, bulletDamage: 13, accentColor: '#fb923c' },
  AUTUMN: { name: bossNames.AUTUMN, hp: 700, speed: 3.8, shootInterval: 1360, bulletDamage: 16, accentColor: '#c084fc' },
  FINAL: { name: bossNames.FINAL, hp: 1080, speed: 4.2, shootInterval: 1220, bulletDamage: 19, accentColor: '#6cdeff' },
  KING: { name: bossNames.KING, hp: 2400, speed: 4.6, shootInterval: 1050, bulletDamage: 21, accentColor: '#ffbb18' },
  URA_SPRING: { name: bossNames.URA_SPRING, hp: 1280, speed: 3.4, shootInterval: 1350, bulletDamage: 16, accentColor: '#f472b6' },
  URA_SUMMER: { name: bossNames.URA_SUMMER, hp: 1500, speed: 4.2, shootInterval: 1320, bulletDamage: 17, accentColor: '#fb923c' },
  URA_AUTUMN: { name: bossNames.URA_AUTUMN, hp: 1620, speed: 3.7, shootInterval: 1420, bulletDamage: 16, accentColor: '#a78bfa' },
  URA_FINAL: { name: bossNames.URA_FINAL, hp: 2200, speed: 4.4, shootInterval: 1250, bulletDamage: 20, accentColor: '#ef4444' },
};

const STAGE_SPAWN_RATE: Record<GameStage, number> = {
  SPRING: 720,
  SUMMER: 540,
  AUTUMN: 400,
  FINAL: 320,
  KING: 320,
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
  KING: 28,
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
    case 'AURORA':
      return { main:'#36dfeb',dark:'#20207b',light:'#f6fcff',accent:'#ffe357',visor:'#ba9bfc',bulletMain:'#24ffed',bulletLight:'#ffe357' };
    case 'BLAZE':
      return { main: '#fb6514', dark: '#94200c', light: '#ffcd73', accent: '#ffef87', visor: '#7ffaff', bulletMain: '#ff8617', bulletLight: '#ffdf52' };
    case 'BLOOM':
      return { main: '#ec4899', dark: '#93216a', light: '#ffbee1', accent: '#fff3fe', visor: '#88fff5', bulletMain: '#ff67b5', bulletLight: '#ffcee8' };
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
  kind: Pest;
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
    bossAttackDesc: string;
    enemies: StageEnemyInfo[];
  }
> = {
  SPRING: {
    stageNum: 1,
    tagline: 'りんごの花を守れ！',
    headerGradient: 'from-emerald-600 to-green-700',
    accentText: 'text-emerald-700',
    bossAttackDesc: '金色のしずくを3つ、ねらって飛ばすよ！',
    enemies: [
      { kind: 'APHID', name: 'アブラムシ', desc: 'まっすぐ下りてくるよ', isNew: true },
      { kind: 'CATERPILLAR', name: 'ハマキムシ', desc: 'ゆっくりおりてくるよ', isNew: true },
    ],
  },
  SUMMER: {
    stageNum: 2,
    tagline: 'りんごを大きく育てよう！',
    headerGradient: 'from-sky-600 to-emerald-700',
    accentText: 'text-sky-700',
    bossAttackDesc: '上下に動いて、たねを4つ投げてくるよ！',
    enemies: [
      { kind: 'LONGHORN', name: 'カミキリムシ', desc: '真下に進むよ。横へよけよう' },
      { kind: 'MITE', name: 'ハダニ', desc: 'ゆらゆら動いてねらうよ' },
      { kind: 'STINKBUG', name: 'カメムシ', desc: 'たまを出してくるよ！', isNew: true },
    ],
  },
  AUTUMN: {
    stageNum: 3,
    tagline: '実りの秋！収穫大作戦！',
    headerGradient: 'from-amber-600 to-orange-700',
    accentText: 'text-amber-700',
    bossAttackDesc: 'むらさきのはね5まいと、速い2れんしゃで攻撃！',
    enemies: [
      { kind: 'MOTH', name: 'アケビコノハ', desc: '斜めに飛んでくるよ' },
      { kind: 'STINKBUG', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { kind: 'BIRD', name: 'カラス', desc: 'とっても速いよ！', isNew: true },
    ],
  },
  FINAL: {
    stageNum: 4,
    tagline: '雪から農園を守れ！',
    headerGradient: 'from-sky-700 to-indigo-900',
    accentText: 'text-indigo-700',
    bossAttackDesc: '吹雪と氷の輪、4連射の氷のつぶてに注意！',
    enemies: [
      { kind: 'SNOWBALL', name: '雪玉', desc: '氷の粒が飛び出すよ' },
      { kind: 'ICICLE', name: 'つらら', desc: '真下に急降下！' },
      { kind: 'ICE', name: '氷のかたまり', desc: 'かたいよ！ 連射しよう' },
    ],
  },
  KING: {
    stageNum: 9,
    tagline: '決戦！ 農園をもう一度守ろう！',
    headerGradient: 'from-purple-800 to-rose-800',
    accentText: 'text-purple-800',
    bossAttackDesc: '星の輪と4連レーザーを交互に放つよ！',
    enemies: [],
  },
  URA_SPRING: {
    stageNum: 5,
    tagline: 'うらステージ開幕！ほたるの森で力だめし！',
    headerGradient: 'from-teal-700 to-emerald-900',
    accentText: 'text-teal-700',
    bossAttackDesc: '8の字にとびながら、花びらの輪と3本ショットをうつよ！',
    enemies: [
      { kind: 'MITE', name: 'ハダニ', desc: 'ゆらゆら動いてねらいうち！' },
      { kind: 'STINKBUG', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { kind: 'CATERPILLAR', name: 'ハマキムシ', desc: 'パワーアップして登場' },
    ],
  },
  URA_SUMMER: {
    stageNum: 6,
    tagline: 'あつい砂ばくのオアシスを守りぬこう！',
    headerGradient: 'from-orange-700 to-amber-900',
    accentText: 'text-orange-700',
    bossAttackDesc: 'すばやく走って、カーブするはりと3本攻撃をだすよ！',
    enemies: [
      { kind: 'MOTH', name: 'アケビコノハ', desc: 'ななめに素早く飛んでくるよ！' },
      { kind: 'MITE', name: 'ハダニ', desc: 'ゆらゆら動いてねらいうち' },
      { kind: 'BIRD', name: '実をつつく鳥', desc: 'とっても速いよ！' },
      { kind: 'STINKBUG', name: 'カメムシ', desc: 'たまを出してくるよ' },
    ],
  },
  URA_AUTUMN: {
    stageNum: 7,
    tagline: 'ふしぎな月夜！手ごわい敵が勢ぞろい！',
    headerGradient: 'from-purple-700 to-indigo-950',
    accentText: 'text-purple-700',
    bossAttackDesc: '5まいのはねの波と、3本のまほう星で攻撃してくるよ！',
    enemies: [
      { kind: 'CATERPILLAR', name: 'ハマキムシ', desc: 'ゆっくりおりてくるよ' },
      { kind: 'SCORPION', name: 'サソリ', desc: 'かたくて2本のたまをうつよ！', isNew: true },
      { kind: 'MOTH', name: 'アケビコノハ', desc: 'ななめに素早く飛んでくる' },
      { kind: 'MITE', name: 'ハダニ', desc: 'ゆらゆら動いてねらいうち' },
      { kind: 'MOLD', name: 'カビ', desc: 'かたいよ！たくさん当てよう' },
    ],
  },
  URA_FINAL: {
    stageNum: 8,
    tagline: 'ほんとうの最終決戦！大魔王ドラゴンをたおそう！',
    headerGradient: 'from-rose-800 to-slate-950',
    accentText: 'text-rose-700',
    bossAttackDesc: '8本の星の輪・5本のほのお・4れんメテオの最強ラスボス！',
    enemies: [
      { kind: 'STINKBUG', name: 'カメムシ', desc: 'たまを出してくるよ' },
      { kind: 'MITE', name: 'ハダニ', desc: 'ゆらゆら動いてねらいうち' },
      { kind: 'MOTH', name: 'アケビコノハ', desc: 'ななめに素早く飛んでくる' },
      { kind: 'SCORPION', name: 'サソリ', desc: 'かたくて2本のたまをうつ' },
      { kind: 'MOLD', name: 'カビ', desc: 'かたいよ！たくさん当てよう' },
    ],
  },
};

function EnemyGuide({ stage, rush, bossFirst, badge }: {
  stage: GameStage;
  rush: boolean;
  bossFirst?: boolean;
  badge?: string;
}) {
  const { enemies, bossAttackDesc } = STAGE_BRIEFING[stage];
  const boss = (
    <section className="flex gap-2 items-center rounded-xl border border-rose-100 bg-rose-50 p-2">
      <img src={bossSprite(stage).src} alt="" className="size-11 shrink-0" />
      <div>
        <h3 className="flex flex-wrap items-center gap-x-1 text-xs font-extrabold text-rose-900">
          <Shield size={14} /> ボス　{bossNames[stage]}
          {badge && <span className="ml-auto text-[10px] text-amber-900">{badge}</span>}
        </h3>
        <p className="mt-0.5">{bossAttackDesc} 赤い帯の外へ逃げよう！</p>
      </div>
    </section>
  );
  return (
    <div className="space-y-2 text-left text-[11px] sm:text-xs font-bold leading-snug text-slate-700">
      {bossFirst && boss}
      {!rush && enemies.length > 0 && (
        <section>
          <h3 className="mb-1 flex items-center gap-1 text-xs font-extrabold text-emerald-800">
            <Bug size={15} /> このステージの敵
          </h3>
          <ul className="enemy-cards grid grid-cols-2 gap-1">
            {enemies.map(enemy => (
              <li key={enemy.kind} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                <img className="size-8 shrink-0" src={pests[enemy.kind].src} alt="" />
                <div>
                  <strong className="text-slate-950">{enemy.name}</strong>
                  {badge && enemy.isNew && <span className="ml-1 text-[9px] text-orange-700">NEW</span>}
                  <p>{enemy.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!bossFirst && boss}
    </div>
  );
}

const MISSIONS: Mission[] = [
  ...farmMissions,
  ...STAGES.map(stage => ({
    key: stage,
    title: BOSS_CONFIG[stage].name,
    task: STAGES_JP[stage] + ' をクリア',
    goal: 1,
    icon: bossSprite(stage).src,
    boss: true,
  })),
];

export default function App({ playerName, initiallyMuted, onSwitch }: {
  playerName: string | null;
  initiallyMuted: boolean;
  onSwitch: (muted: boolean) => void;
}) {
  const storage = usePlayerStorage();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    stage: 'SPRING',
    level: 1,
    time: 0,
    stageProgress: 0,
    continuesLeft: initialContinues('normal'),
    reviveToBoss: false,
  });

  const [difficulty, setDifficulty] = useSaved<Difficulty>('orchard_difficulty', 'normal', (v) =>
    Object.hasOwn(modes, v),
  );
  const mode = modes[difficulty];
  const [sensitivity, setSensitivity] = useSaved(
    'orchard_sensitivity',
    100,
    (v) => Number.isFinite(v) && v >= 60 && v <= 160,
  );
  const [menu, setMenu] = useState(false);
  const [rush, setRush] = useState(false);
  const [checkpoint, setCheckpoint] = useSaved<Checkpoint | null>('orchard_checkpoint_v1', null, validCheckpoint);
  const { ratings, save: saveRating } = useRatings();
  const [quizPool, setQuizPool] = useSaved<number[]>(
    'orchard_quiz_v1',
    [],
    (v) => Array.isArray(v) && v.every((i) => Number.isInteger(i) && questions[i]),
  );
  const [question, setQuestion] = useState(questions[0]);
  const [stars, setStars] = useState(0);
  const runStats = useRef({ hits: 0, revived: false });
  const special = useRef<{ zone?: Hazard; next: number; round: number; allowance: number }>({
    next: 0,
    round: 0,
    allowance: 0,
  });
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = Number(storage.getItem(HIGH_SCORE_KEY) || '0');
      return Number.isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [uraUnlocked, setUraUnlocked] = useState<boolean>(() => {
    try {
      return storage.getItem(URA_UNLOCKED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [farmName, setFarmName] = useSaved('orchard_farm_name_v1', '', validFarmName);
  const [farmOpen, setFarmOpen] = useState(false);
  const [selectedTitle, setSelectedTitle] = useSaved('orchard_title_v1', 'farmer', v => typeof v === 'string');
  const [seenTitles, setSeenTitles] = useSaved<string[]>('orchard_seen_titles_v1', ['farmer'], Array.isArray);
  const [rushWon, setRushWon] = useSaved('orchard_rush_win_v1', false, v => typeof v === 'boolean');
  // The shop and orchard spend from the same balance. Keep both values in one
  // update so a repeated confirmation cannot buy a level twice.
  const [{balance: fruitBank, level: farmLevel}, setFarm] = useState(() => {
    try {
      const saved = Number(storage.getItem(FRUIT_BANK_KEY));
      const level = Number(storage.getItem(FARM_LEVEL_KEY));
      return {
        balance: Number.isFinite(saved) && saved >= 0 ? Math.floor(saved) : 0,
        level: Number.isInteger(level) && farmSteps[level] ? level : 0,
      };
    } catch {
      return {balance: 0, level: 0};
    }
  });

  const [totalScore, setTotalScore] = useState<number>(() => {
    try {
      const savedTotal = Number(storage.getItem(TOTAL_SCORE_KEY) || '0');
      const savedHigh = Number(storage.getItem(HIGH_SCORE_KEY) || '0');
      const validTotal = Number.isFinite(savedTotal) && savedTotal > 0 ? Math.floor(savedTotal) : 0;
      const validHigh = Number.isFinite(savedHigh) && savedHigh > 0 ? Math.floor(savedHigh) : 0;
      return Math.max(validTotal, validHigh);
    } catch {
      return 0;
    }
  });

  const [upgrades, setUpgrades] = useState<PermanentUpgrades>(() => {
    try {
      const raw = storage.getItem(UPGRADES_KEY);
      if (!raw) return DEFAULT_UPGRADES;
      const parsed = JSON.parse(raw) as Partial<PermanentUpgrades>;
      const validIds = DRONE_CATALOG.map(d => d.id);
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
      const raw = storage.getItem(LOADOUT_KEY);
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
  const [showTouchGuide, setShowTouchGuide] = useState(() => shouldShowTouchGuide(storage));
  const [showGuide, setShowGuide] = useState<'HOWTO' | 'BADGES' | null>(null);
  const [feverActive, setFeverActive] = useState<boolean>(false);
  const [stageClearBonus, setStageClearBonus] = useState<{
    bugs: number;
    scoreBonus: number;
    fruitBonus: number;
    rank: string;
  } | null>(null);

  const [isMuted, setIsMuted] = useSaved('apple_catch_muted', initiallyMuted, v => typeof v === 'boolean');
  useEffect(() => { soundManager.setMuted(isMuted); }, [isMuted]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const isPausedRef = useRef<boolean>(false);
  const loadoutRef = useRef<ShopLoadout>(loadout);
  const upgradesRef = useRef<PermanentUpgrades>(upgrades);
  const feverActiveRef = useRef<boolean>(false);
  const totalScoreRef = useRef<number>(totalScore);

  const bossIntro = useRef(0);
  const [announcingBoss, setAnnouncingBoss] = useState(false);
  const { harvest, collect } = useHarvest();
  const { record, badges, notice } = useMissions(MISSIONS, isPaused || announcingBoss);
  const canPause = gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE';

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    loadoutRef.current = loadout;
    try {
      storage.setItem(LOADOUT_KEY, JSON.stringify(loadout));
    } catch {
      // ignore storage errors
    }
  }, [loadout]);

  useEffect(() => {
    upgradesRef.current = upgrades;
    try {
      storage.setItem(UPGRADES_KEY, JSON.stringify(upgrades));
    } catch {
      // ignore storage errors
    }
  }, [upgrades]);

  useEffect(() => {
    try {
      storage.setItem(FRUIT_BANK_KEY, String(fruitBank));
      storage.setItem(FARM_LEVEL_KEY, String(farmLevel));
    } catch {
      // ignore storage errors
    }
  }, [fruitBank, farmLevel]);

  useEffect(() => {
    totalScoreRef.current = totalScore;
    try {
      storage.setItem(TOTAL_SCORE_KEY, String(totalScore));
    } catch {
      // ignore storage errors
    }
  }, [totalScore]);

  const earnFruit = useCallback((amount = 1) => {
    setFarm(prev => ({ ...prev, balance: prev.balance + amount }));
  }, []);

  const daily = useDaily(earnFruit);
  const dailyTick = daily.tick;
  const cleared = STAGES.filter((stage) => badges.some((b) => b.key === stage && b.earned));
  const mastered = cleared.length === STAGES.length;
  useEffect(() => {
    if (mastered)
      setUpgrades((prev) =>
        prev.unlockedDrones.includes('AURORA')
          ? prev
          : {
              ...prev,
              unlockedDrones: [...prev.unlockedDrones, 'AURORA'],
            },
      );
  }, [mastered]);

  const spendFruit = useCallback((cost: number) => {
    setFarm(prev => prev.balance < cost ? prev : { ...prev, balance: prev.balance - cost });
  }, []);

  const titles = useMemo(() => farmTitles(badges, ratings, Object.keys(harvest).length, farmLevel, rushWon),
    [badges, ratings, harvest, farmLevel, rushWon]);
  const activeTitle = titles.find(t => t.earned && t.id === selectedTitle) ?? titles[0];
  const unread = useMemo(
    () => titles.filter(t => t.earned && !seenTitles.includes(t.id)).map(t => t.id),
    [titles, seenTitles],
  );
  function advanceFarm() {
    if (!growFarm(farmLevel, fruitBank)) return;
    setFarm(prev => prev.level === farmLevel ? growFarm(prev.level, prev.balance) ?? prev : prev);
    soundManager.playLevelUp();
  }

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
    if (difficulty === 'hard' || fruitBank < SHOP_ITEM_COSTS.CONTINUE || gameState.continuesLeft >= MAX_CONTINUES_CAP) {
      return;
    }
    soundManager.unlock();
    soundManager.playShopBuy();
    spendFruit(SHOP_ITEM_COSTS.CONTINUE);
    setGameState(prev => ({
      ...prev,
      continuesLeft: Math.min(MAX_CONTINUES_CAP, prev.continuesLeft + 1),
    }));
  }, [difficulty, fruitBank, gameState.continuesLeft, spendFruit]);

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
        return updated;
      });
    }
  }, [fruitBank, upgrades.startPowerBonus, spendFruit, gameState.status]);

  const handleUnlockOrSelectDrone = useCallback(
    (id: DroneId) => {
      const spec = DRONE_CATALOG.find(d => d.id === id);
      if (!spec || (id === 'AURORA' && !upgrades.unlockedDrones.includes(id))) return;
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
      // Changing equipment keeps the current HP ratio. Guard's shield is
      // granted at takeoff, so switching aircraft cannot refill either stat.
      setPlayer(prev => ({
        ...prev,
        maxHealth: nextMaxHp,
        health: prev.health > 0 ? Math.max(1, Math.round(prev.health * nextMaxHp / prev.maxHealth)) : 0,
        speed: baseSpeed,
      }));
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
      } else {
        setShowGuide(null);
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
    setShowGuide(null);
    entitiesRef.current.lastFrameTime = performance.now();
  }, []);

  const returnToTitle = useCallback(() => {
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowGuide(null);
    setShowShop(false);
    setRush(false);
    setMenu(false);
    special.current.zone=undefined;
    entitiesRef.current.keys.clear();
    entitiesRef.current.enemies = [];
    entitiesRef.current.bullets = [];
    entitiesRef.current.apples = [];
    entitiesRef.current.particles = [];
    entitiesRef.current.floatingTexts = [];
    entitiesRef.current.bossSpawned = false;
    bossIntro.current = 0;
    setAnnouncingBoss(false);
    setGameState({
      status: 'START',
      stage: 'SPRING',
      level: 1,
      time: 0,
      stageProgress: 0,
      continuesLeft: initialContinues('normal'),
      reviveToBoss: false,
    });
  }, []);

  useEffect(() => {
    if (gameState.status === 'START' || gameState.status === 'STAGE_INTRO') {
      setIsPaused(false);
      isPausedRef.current = false;
      void soundManager.startOpening('TITLE');
    } else if (gameState.status === 'PLAYING') {
      if (isPaused) {
        soundManager.pauseBgm();
      } else {
        soundManager.startBgm(gameState.stage === 'KING' ? 'BOSS' : gameState.stage);
        soundManager.resumeBgm();
      }
    } else if (gameState.status === 'BOSS_BATTLE') {
      if (isPaused) {
        soundManager.pauseBgm();
      } else {
        soundManager.startBgm(isUraStage(gameState.stage) ? 'URA_BOSS' : 'BOSS');
        soundManager.resumeBgm();
      }
    } else if (gameState.status === 'QUIZ') {
      setIsPaused(false);
      isPausedRef.current = false;
      soundManager.stopBgm();
      soundManager.playStageClear();
      if (gameState.stage === 'FINAL') {
        setUraUnlocked(true);
        try {
          storage.setItem(URA_UNLOCKED_KEY, 'true');
        } catch {
          // ignore storage errors
        }
      }
    } else if(gameState.status==='RUSH_CLEAR'){
      soundManager.stopBgm();
      soundManager.playGrandFanfare();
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

  const [player, setPlayerState] = useState<Player>({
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
  // A slow display can run multiple simulation steps before React renders.
  // Each step must see all previous movement, damage and pickups immediately.
  const setPlayer = useCallback((action: React.SetStateAction<Player>) => {
    const next = typeof action === 'function' ? action(playerRef.current) : action;
    playerRef.current = next;
    setPlayerState(next);
  }, []);
  const dragHandlers = useDroneDrag(
    canPause && !isPaused && !announcingBoss, sensitivity/100, canvasRef, setPlayer,
  );

  useEffect(() => {
    if (player.score > highScore) {
      setHighScore(player.score);
      try {
        storage.setItem(HIGH_SCORE_KEY, String(player.score));
      } catch {
        // ignore storage errors
      }
    }
  }, [player, highScore]);

  // The briefing can change through purchases. Flight position and damage
  // must never overwrite the departure snapshot while the stage is running.
  const departure = useRef<Checkpoint | null>(null);
  const briefingPlayer = gameState.status === 'STAGE_INTRO' ? player : null;
  useEffect(() => {
    const { stage, status, continuesLeft } = gameState;
    if (briefingPlayer) {
      departure.current = checkpointFor(stage, difficulty, rush, continuesLeft, upgrades, briefingPlayer);
      setCheckpoint(departure.current);
    } else if (rush && status === 'PLAYING' && departure.current?.stage !== stage) {
      // Subsequent boss rush rounds skip the briefing.
      departure.current = checkpointFor(stage, difficulty, true, continuesLeft, upgrades, playerRef.current);
      setCheckpoint(departure.current);
    } else if (status === 'GAMEOVER') {
      // Returning via the title after a loss costs the same heart as reviving.
      const entry = departure.current;
      setCheckpoint(entry && continuesLeft > 0 ? { ...entry, continuesLeft: continuesLeft - 1 } : null);
    } else if ((status === 'VICTORY' && (stage === 'URA_FINAL' || stage === 'KING')) || status === 'ENDING' || status === 'RUSH_CLEAR') {
      setCheckpoint(null);
    }
  }, [briefingPlayer, gameState.status, gameState.stage, gameState.continuesLeft, difficulty, rush, upgrades, setCheckpoint]);

  const startRun = (startingStage: GameStage, startWeaponLevel: number, bossRush=false, saved?: Checkpoint) => {
    if (!saved && checkpoint && gameState.status === 'START' &&
        !window.confirm('今の「つづきから」を上書きして、新しく始めますか？')) return;
    if (saved) {
      setDifficulty(saved.difficulty);
      setShowTouchGuide(false);
    }
    setMenu(false);
    setRush(bossRush);
    special.current.zone=undefined;
    soundManager.unlock();
    soundManager.playButtonClick();
    isPausedRef.current = false;
    setIsPaused(false);
    setShowShop(false);
    setShowGuide(null);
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


    setGameState({
      status: 'STAGE_INTRO',
      stage: startingStage,
      level: STAGE_BRIEFING[startingStage].stageNum,
      time: 0,
      stageProgress: 0,
      continuesLeft: saved?.continuesLeft ?? initialContinues(difficulty),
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
    setPlayer(saved ? resumePlayer(nextPlayer, saved, curUpgrades) : nextPlayer);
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

  const helpers = useRef({ taken: new Set<Friend>(), until: 0, nextHit: 0 });
  const startGame = () => startRun('SPRING', 1);
  const chooseStage = (stage: GameStage, bossRush: boolean, saved?: Checkpoint) => {
    if (stage === 'KING' && (!mastered || bossRush)) return;
    startRun(stage, bossRush ? 5 : Math.min(8, STAGE_BRIEFING[stage].stageNum), bossRush, saved);
  };

  const beginStagePlay = useCallback(() => {
    runStats.current={hits:0,revived:false};
    special.current = { next: FIELD_STRIKE_INTERVAL, round: 0, allowance: 0 };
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

    setPlayer(prev => ({ ...prev, stageBugsDefeated: 0 }));

    entitiesRef.current.lastFrameTime = performance.now();
    helpers.current = { taken: new Set(), until: 0, nextHit: 0 };
    entitiesRef.current.elapsedMs = 0;
    entitiesRef.current.stageTimer = rush || gameState.stage === 'KING' ? STAGE_DURATION_MS[gameState.stage] : 0;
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
  }, [rush,gameState.stage]);

  const spawnBoss = (stage: GameStage) => {
    if (entitiesRef.current.bossSpawned || entitiesRef.current.enemies.some(e => e.isBoss)) {
      return;
    }
    entitiesRef.current.bossSpawned = true;
    const cfg = BOSS_CONFIG[stage];
    const maxHp = Math.round(cfg.hp * mode.hp * (rush ? 0.78 : 1));
    special.current = {
      next: entitiesRef.current.elapsedMs + 3700,
      round: 0,
      allowance: maxHp / mode.pressure,
    };
    const boss: Enemy = {
      id: 'boss-' + stage,
      x: CANVAS_WIDTH / 2,
      y: -100,
      width: 120,
      height: 120,
      type: 'BOSS',
      health: maxHp,
      maxHealth: maxHp,
      speed: cfg.speed*mode.pace,
      vx: cfg.speed*mode.pace,
      vy: 2.5,
      scoreValue: isUraStage(stage) ? 8000 : 5000,
      lastShotTime: entitiesRef.current.elapsedMs,
      isBoss: true,
      shotCount: 0,
    };
    entitiesRef.current.enemies.push(boss);
    entitiesRef.current.spawnTimer = 0;
    bossIntro.current = BOSS_INTRO_MS;
    setAnnouncingBoss(true);
    soundManager.playBossAppear();
    setGameState(prev => ({ ...prev, status: 'BOSS_BATTLE' }));
  };

  const reviveGame = () => {
    if (gameState.continuesLeft <= 0) return;
    soundManager.unlock();
    soundManager.playRevive();
    runStats.current.revived=true;
    special.current = { next: FIELD_STRIKE_INTERVAL, round: 0, allowance: 0 };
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
    setPlayer(restoredPlayer);

    entitiesRef.current.lastFrameTime = performance.now();
    helpers.current = { taken: new Set(), until: 0, nextHit: 0 };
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
      entitiesRef.current.stageTimer = STAGE_DURATION_MS[gameState.stage];
      entitiesRef.current.bossSpawned = false;
      spawnBoss(gameState.stage);
      setGameState(prev => ({
        ...prev,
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
    if (stage === 'KING') return;
    const types: EnemyType[] = STAGE_BRIEFING[stage].enemies.map(enemy => enemy.kind);
    if (stage === 'URA_SPRING') types.push('MITE');
    if (stage === 'URA_SUMMER') types.push('MOTH');

    const type = types[Math.floor(Math.random() * types.length)];
    const x = Math.random() * (CANVAS_WIDTH - 120) + 95;
    
    const stageIdx = STAGES.indexOf(stage);
    const healthMult = 1 + Math.min(stageIdx, 4) * 0.5 + Math.max(0, stageIdx - 4) * 0.28;
    const baseHp =
      type === 'MOLD' || type === 'ICE'
        ? 18
        : type === 'SCORPION'
        ? 15
        : type === 'MITE'
        ? 8
        : type === 'BIRD'
        ? 7
        : 6;
    const hp = Math.ceil(baseHp * healthMult * mode.hp * (stageIdx>=4 ? 1.12 : 1));

    const enemy: Enemy = {
      id: Math.random().toString(36).substr(2, 9),
      x,
      y: -50,
      width: 40,
      height: 40,
      type,
      health: hp,
      maxHealth: hp,
      speed: type === 'BIRD' || type === 'ICICLE' ? 9.8 : type === 'MOTH' ? 6.3 : 3.2,
      vx: 0,
      vy: type === 'BIRD' || type === 'ICICLE' ? 9.8 : type === 'MOTH' ? 5.8 : 3.2,
      scoreValue: type === 'SCORPION' || type === 'MOLD' || type === 'ICE' ? 240 : type === 'MITE' || type === 'MOTH' ? 170 : 110,
      lastShotTime: entitiesRef.current.elapsedMs - 700,
      spawnX: x,
      phase: Math.random() * Math.PI * 2,
    };

    if (type === 'STINKBUG' || type === 'SNOWBALL') {
      enemy.vy = 2.5;
      enemy.vx = (Math.random() - 0.5) * 3;
    } else if (type === 'MITE') {
      enemy.vy = 2.2;
    } else if (type === 'MOTH') {
      const dir = playerRef.current.x > x ? 1 : -1;
      enemy.vx = dir * (2.6 + Math.random() * 1.6);
      enemy.vy = 5.4;
    } else if (type === 'SCORPION') {
      enemy.vy = 1.9;
      enemy.vx = (Math.random() - 0.5) * 1.6;
    }

    enemy.vy*=mode.pace;
    enemy.vx*=mode.pace;
    entitiesRef.current.enemies.push(enemy);
  };

  const spawnApple = (x?: number, y?: number, type: Exclude<Apple['type'], 'PEACH'> = Math.random() < .03 ? 'GOLD' : chooseApple(Math.random())) => {
    const apple: Apple = {
      id: Math.random().toString(36).substr(2, 9),
      x: x !== undefined ? x : Math.random() * (CANVAS_WIDTH - 110) + 95, // Avoid river
      y: y !== undefined ? y : -30,
      width: 30,
      height: 30,
      type,
      item: seasonalItem(gameState.stage, type, entitiesRef.current.stageTimer / STAGE_DURATION_MS[gameState.stage]),
      health: 1,
      isFalling: true,
    };
    entitiesRef.current.apples.push(apple);
  };

  const spawnPeach = () => {
    const peach: Apple = {
      id: Math.random().toString(36).substr(2, 9),
      x: peachSpawnX(Math.random()),
      y: -30,
      width: 35,
      height: 35,
      type: 'PEACH',
      item: seasonalItem(gameState.stage, 'PEACH', 0),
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
          `${nextRank.emoji} ランクアップ！${nextRank.title}！（コイン+5）`,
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
      record('combo', refs.bugCombo);
      if (!e.isBoss) record('bugs');
      else if (!rush && gameState.stage !== 'KING') record(gameState.stage);
      dailyTick(e.isBoss?'boss':'bugs');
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
        bonusHp += 4;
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
            bonusHp += 4;
            earnFruit(2);
            didMilestoneOverboost = true;
          }
        }

        soundManager.playBugMilestone();
        createExplosion(p.x, p.y, '#4ade80', 20);
        spawnFloatingText(
          p.x,
          Math.max(64, p.y - 52),
          `💥 ${nextBugs}体撃破！ コイン+3 & +${milestoneScore.toLocaleString()}`,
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
            `🌟 オーバーブースト MAX+${nextOverboost}！（コイン+2）`,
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
            ? '農園防衛名人'
            : nextStageBugs >= 22
            ? '凄腕の狩人'
            : '農園の助っ人';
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
        health: Math.min(p.maxHealth, p.health + recovery(bonusHp, difficulty)),
        weaponLevel: nextLevel,
        weaponExp: nextExp,
        overboostLevel: nextOverboost,
        bugsDefeated: nextBugs,
        stageBugsDefeated: nextStageBugs,
      };
      setPlayer(updatedPlayer);
      recordScoreGain(gainedScore);
    },
    [earnFruit, recordScoreGain, gameState.stage, record, dailyTick, rush, difficulty]
  );

  const finishBoss = useCallback(() => {
    soundManager.playBossDefeat();
    const rating = starsFor(runStats.current.hits, runStats.current.revived);
    if (!rush) {
      saveRating(gameState.stage, difficulty, rating);
      const draw = shuffledQuiz(quizPool);
      setQuizPool(draw.pool);
      setQuestion(draw.question);
    }
    setStars(rating);
    special.current.zone = undefined;
    bossIntro.current = 0;
    setFeverActive(false);
    entitiesRef.current.keys.clear();
    entitiesRef.current.screenShake = 0;
    entitiesRef.current.enemies = [];
    entitiesRef.current.bullets = [];
    if (gameState.stage === 'URA_FINAL') {
      setLoadout(DEFAULT_LOADOUT);
      if (rush) setRushWon(true);
    }
    setGameState((prev) => ({ ...prev, status: 'VICTORY' }));
  }, [gameState.stage, rush, difficulty, saveRating, quizPool, setQuizPool, setRushWon]);

  // Boss rush skips the orchard, shops and quizzes between fights.
  useEffect(() => {
    if (gameState.status !== 'VICTORY') return;
    const timer = window.setTimeout(() => {
      if (!rush || gameState.stage === 'URA_FINAL') {
        setGameState((prev) => ({ ...prev, status: rush ? 'RUSH_CLEAR' : 'QUIZ' }));
        return;
      }
      const next = STAGES.indexOf(gameState.stage) + 1;
      const refs = entitiesRef.current;
      refs.apples = [];
      refs.particles = [];
      refs.floatingTexts = [];
      refs.stageTimer = STAGE_DURATION_MS[STAGES[next]];
      refs.bossSpawned = false;
      refs.feverUntil = 0;
      refs.invincibleUntil = refs.elapsedMs + 1200;
      refs.bombWave = null;
      refs.lastFrameTime = performance.now();
      setPlayer((prev) => ({
        ...prev,
        x: 300,
        y: 700,
        health: Math.min(prev.maxHealth, prev.health + 18),
        weaponLevel: Math.min(MAX_WEAPON_LEVEL, prev.weaponLevel + 1),
        weaponExp: 0,
      }));
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        stage: STAGES[next],
        level: next + 1,
        stageProgress: 100,
      }));
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [gameState.status, gameState.stage, rush, setPlayer]);

  const useBomb = useCallback(() => {
    if (gameState.status !== 'PLAYING' && gameState.status !== 'BOSS_BATTLE') return;
    if (isPausedRef.current) return;
    if (bossIntro.current > 0 || loadoutRef.current.bombs <= 0) return;

    const refs = entitiesRef.current;
    const p = playerRef.current;
    const now = refs.elapsedMs;

    const nextBombs = loadoutRef.current.bombs - 1;
    loadoutRef.current = { ...loadoutRef.current, bombs: nextBombs };
    setLoadout(prev => ({ ...prev, bombs: Math.max(0, prev.bombs - 1) }));

    soundManager.unlock();
    soundManager.playBomb();
    refs.screenShake = 12;
    refs.invincibleUntil = Math.max(refs.invincibleUntil, now + (difficulty === 'hard' ? 500 : 1000));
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
      const dmg = e.isBoss ? bombDamage(e.maxHealth, difficulty) : 999;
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

    if (defeatedBoss) finishBoss();
  }, [gameState.status, difficulty, finishBoss, recordEnemyDefeat]);

  const shoot = (isFever = false) => {
    const p = playerRef.current;
    const refs = entitiesRef.current;
    const bullets: Bullet[] = [];
    const playerColors = getDroneColors(upgradesRef.current.selectedDrone);
    const attackMult = upgradesRef.current.selectedDrone === 'BLAZE' ? 1.2 : 1;
    const rainbowHue = (refs.elapsedMs * 0.45) % 360;
    const feverColor = `hsl(${rainbowHue}, 95%, 62%)`;
    const mainColor = isFever ? feverColor : playerColors.bulletMain;
    const lightColor = isFever ? `hsl(${(rainbowHue + 60) % 360}, 95%, 70%)` : playerColors.bulletLight;
    const overboostMult = boostPower(p.overboostLevel);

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
      damage: damage * attackMult * overboostMult * (isFever ? 1.05 : 1),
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

  const update = useCallback((delta: number): false | void => {
    if (gameState.status !== 'PLAYING' && gameState.status !== 'BOSS_BATTLE') return;
    if (isPausedRef.current) return;

    const refs = entitiesRef.current;
    let p = playerRef.current;

    // Only the introduction clock advances during the cut-in. Nothing can
    // hit the player or consume a power-up while the view is obscured.
    if (bossIntro.current > 0) {
      bossIntro.current = Math.max(0, bossIntro.current - delta);
      if (bossIntro.current === 0) setAnnouncingBoss(false);
      return;
    }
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
      p = playerRef.current;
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
    const spawnRate = STAGE_SPAWN_RATE[gameState.stage] * mode.rate;
    if (refs.spawnTimer > spawnRate && gameState.status === 'PLAYING') {
      spawnEnemy(gameState.stage);
      const appleThreshold = isUraStage(gameState.stage) ? 0.78 : 0.83;
      if (Math.random() > appleThreshold) spawnApple();
      if (refs.stageTimer > 22000 && Math.random() > 0.982) spawnPeach();
      refs.spawnTimer = 0;
    } else if (refs.spawnTimer > (isUraStage(gameState.stage) ? 4800 : 5600) && gameState.status === 'BOSS_BATTLE') {
      // Drop helpful apples periodically during boss battles
      spawnApple();
      refs.spawnTimer = 0;
    }

    // Stage progress
    if (gameState.status === 'PLAYING') {
      const before = refs.stageTimer;
      refs.stageTimer += delta;
      if (before < 11000 && refs.stageTimer >= 11000) spawnPeach();
      if (gameState.stage === 'SUMMER' && before < 25500 && refs.stageTimer >= 25500) {
        spawnApple(undefined, undefined, 'TSUGARU');
      }
      const stageDuration = STAGE_DURATION_MS[gameState.stage];
      const progress = Math.min(100, (refs.stageTimer / stageDuration) * 100);
      if (progress !== gameState.stageProgress) {
        setGameState(prev => ({ ...prev, stageProgress: progress }));
      }
      
      if (progress >= 100 && !refs.bossSpawned) {
        spawnBoss(gameState.stage);
        return false;
      }
    }

    // Friendly visitors never enter the enemy list or bullet collision loop.
    const helper = helpers.current;
    const friend = gameState.status === 'PLAYING' && friendAt(gameState.stage, refs.stageTimer);
    if (friend && !helper.taken.has(friend.kind) && Math.hypot(friend.x - p.x, friend.y - p.y) < 49) {
      helper.taken.add(friend.kind);
      soundManager.playAppleCollect('ORIN');
      if (friend.kind === 'bee') {
        setPlayer(prev => ({ ...prev, score: prev.score + 800,
          scoreBreakdown: { ...prev.scoreBreakdown, bonus: prev.scoreBreakdown.bonus + 800 } }));
        recordScoreGain(800);
        spawnFloatingText(p.x, p.y - 60, '花粉ボーナス ＋800', '#ffea68');
      } else {
        helper.until = now + 4500;
        spawnFloatingText(p.x, p.y - 60, 'テントウムシが応援！', '#95ffcd');
      }
    }
    if (gameState.status === 'PLAYING' && now < helper.until && now >= helper.nextHit) {
      const target = refs.enemies.find(e => !e.isBoss && e.health > 0 && e.y > 0 && e.y < CANVAS_HEIGHT);
      if (target) {
        helper.nextHit = now + 1600;
        target.health = 0;
        createExplosion(target.x, target.y, '#54ffbb');
        recordEnemyDefeat(target, now);
        refs.enemies = refs.enemies.filter(e => e !== target);
      }
    }
    const wind = gust(gameState.stage, now);
    // Update Enemies
    const bossCfg = BOSS_CONFIG[gameState.stage];
    const protectedNow = () => now < refs.invincibleUntil || isFever;
    const takeHit = (damage: number, source: 'bullet' | 'boss' | 'lane' = 'bullet') => {
      if (protectedNow()) return;
      const shield = loadoutRef.current.shieldCharges;
      const lost = hitDamage(damage, difficulty, shield > 0, source === 'lane');
      const left = Math.max(0, shield - 1);
      if (shield) {
        loadoutRef.current = { ...loadoutRef.current, shieldCharges: left };
        setLoadout((prev) => ({ ...prev, shieldCharges: left }));
        soundManager.playShieldBlock();
        createExplosion(p.x, p.y, '#38bdf8', 16);
        spawnFloatingText(p.x, p.y - 34, lost ? '半減！ HP−' + lost : left ? 'バリア残り ' + left : 'バリアで防いだ！', '#7dd3fc');
      }
      if (lost) {
        runStats.current.hits++;
        refs.bugCombo = 0;
        refs.comboExpiresAt = 0;
        refs.damageFlash = 0.38;
        soundManager.playPlayerHit();
        createExplosion(p.x, p.y, getDroneColors(upgradesRef.current.selectedDrone).main, 8);
      }
      refs.invincibleUntil = now + mode.grace;
      refs.screenShake = shield ? 4 : 7;
      setPlayer((prev) => ({
        ...prev,
        health: Math.max(0, prev.health - lost),
        y: source === 'boss' ? Math.min(CANVAS_HEIGHT - 25, prev.y + 70) : prev.y,
      }));
    };
    const attack = special.current;
    const boss = gameState.status === 'BOSS_BATTLE' ? refs.enemies.find(e => e.isBoss) : undefined;
    const hard = difficulty === 'hard';
    if (boss) {
      const perSecond = boss.maxHealth / mode.pressure;
      attack.allowance = Math.min(perSecond, attack.allowance + (perSecond * delta) / 1000);
      if (!attack.zone && now >= attack.next) {
        attack.zone = prepareHazard(now, p.x, gameState.level, difficulty, attack.round++);
        const low = boss.health < boss.maxHealth * 0.45;
        attack.next = now + (hard ? (low ? 3100 : 3600) : (low ? 3800 : 5200) * mode.rate);
      }
    } else if ((hard || gameState.stage === 'SUMMER') && gameState.status === 'PLAYING' && now >= attack.next &&
               refs.stageTimer + 1400 < STAGE_DURATION_MS[gameState.stage]) {
      attack.zone = prepareHazard(now, p.x, gameState.level, difficulty, attack.round++);
      attack.next = now + (hard ? FIELD_STRIKE_INTERVAL : 13500);
    }
    const zone = attack.zone;
    if (zone && now >= zone.fireAt && !zone.fired) {
      zone.fired = true;
      if (inHazard(zone, p)) takeHit(bossCfg.bulletDamage + (boss ? 4 : 0), 'lane');
    }
    if (zone && now >= zone.end) {
      attack.zone = hard && boss && boss.health <= boss.maxHealth / 2 && zone.axis === 'x'
        ? crossStrike(now, p.y) : undefined;
    }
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
            } else if (gameState.stage === 'FINAL' || gameState.stage === 'KING') {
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
          if (now - e.lastShotTime > shotInterval(bossCfg.shootInterval, difficulty, e.health / e.maxHealth)) {
            const shotIndex = e.shotCount ?? 0;
            const aimAngle = Math.atan2(p.y - e.y, p.x - e.x);

            if (gameState.stage === 'SPRING') {
              // Aphid queen: three aimed drops of honeydew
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
                  shape: 'SEED',
                });
              });
            } else if (gameState.stage === 'SUMMER') {
              // Longhorn beetle: 4 gravity-arcing green seed lobs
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
            } else if (gameState.stage === 'FINAL' || gameState.stage === 'KING') {
              const winter = gameState.stage === 'FINAL';
              if (shotIndex % 2 === 0) {
                const count = winter ? 6 : 8;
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
                    color: winter ? '#7deaff' : '#f87171',
                    shape: winter ? 'FROST' : 'STAR',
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
                    shape: winter ? 'FROST' : 'STAR',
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
        if (e.type === 'MITE') {
          e.y += e.vy;
          const baseX = e.spawnX ?? e.x;
          e.x = Math.max(35, Math.min(CANVAS_WIDTH - 35, baseX + Math.sin(now * 0.0045 + (e.phase ?? 0)) * 70));
        } else if (e.type === 'MOTH') {
          e.x += e.vx;
          e.y += e.vy;
          if (e.x < 25 || e.x > CANVAS_WIDTH - 25) e.vx *= -1;
        } else {
          e.x += e.vx;
          e.y += e.vy;
          if ((e.type === 'STINKBUG' || e.type === 'SNOWBALL' || e.type === 'SCORPION') && (e.x < 25 || e.x > CANVAS_WIDTH - 25)) {
            e.vx *= -1;
          }
        }
      }

      const stageIdx = STAGES.indexOf(gameState.stage);
      const stinkbugInterval = Math.max(820, 1400 - stageIdx * 115);
      if ((e.type === 'STINKBUG' || e.type === 'SNOWBALL') && now - e.lastShotTime > stinkbugInterval) {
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
          color: e.type === 'SNOWBALL' ? '#a0ecff' : '#fbbf24',
        });
        e.lastShotTime = now;
      } else if (e.type === 'MITE' && now - e.lastShotTime > 2000) {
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
      if (!protectedNow() && dist < (e.width+p.width)/2) {
        if(!e.isBoss)e.health=0;
        takeHit(STAGE_COLLISION_DAMAGE[gameState.stage], e.isBoss ? 'boss' : 'bullet');
      }
    });

    // Update Bullets
    let bossDefeated = false;
    refs.bullets.forEach(b => {
      if (bossDefeated) return;
      if (b.ay) b.vy += b.ay;
      b.x += b.vx;
      b.y += b.vy;

      if (b.isPlayer) {
        let bulletConsumed = false;
        refs.enemies.forEach(e => {
          if (bulletConsumed || e.health <= 0) return;
          const dist = Math.sqrt((b.x - e.x) ** 2 + (b.y - e.y) ** 2);
          if (dist < (b.width + e.width) / 2) {
            let damage = b.damage;
            if (e.isBoss) {
              const hit = bossHit(damage, special.current.allowance);
              special.current.allowance = hit.remaining;
              damage = hit.damage;
            }
            e.health = Math.max(0, e.health - damage);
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
                bossDefeated = true;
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
          takeHit(b.damage);
        }
      }
    });

    if (bossDefeated) {
      finishBoss();
      return false;
    }

    // Update Apples (with Fruit Magnet pull + persistent Fruit Bank + Fruit Fever charging)
    const pullRadius = magnetRange(loadoutRef.current.hasMagnet, upgradesRef.current.selectedDrone, difficulty);
    const fruitScoreMult = pickupScoreMultiplier(upgradesRef.current.selectedDrone);

    const recordFruitPickup = () => {
      earnFruit(1);
      if (now >= refs.feverUntil) {
        refs.feverCharge += 1;
        if (refs.feverCharge >= FEVER_TARGET) {
          refs.feverCharge = 0;
          refs.feverUntil = now + FEVER_DURATION_MS;
          feverActiveRef.current = true;
          record('fever');
          setFeverActive(true);
          soundManager.playFeverStart();
          createExplosion(p.x, p.y, '#fde047', 26);
          spawnFloatingText(p.x, Math.max(64, p.y - 44), '🌈 農園フィーバー！！', '#fde047');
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
      if (wind && a.type !== 'PEACH') a.x = Math.max(96, Math.min(CANVAS_WIDTH - 20, a.x + wind));
      moveFruit(a, p, pullRadius);
      const dist = Math.sqrt((a.x - p.x) ** 2 + (a.y - p.y) ** 2);
      if (dist < (a.width + p.width) / 2) {
        let explosionColor = '#ef4444';
        record('fruit');
        dailyTick('fruit');
        if (a.type === 'ORIN') dailyTick('orin');
        if (a.type === 'GOLD') {
          const pts = Math.round(GOLD_POINTS * fruitScoreMult);
          recordFruitPickup();
          earnFruit(4);
          const extra = upgradesRef.current.selectedDrone === 'BLOOM' ? 4 : 0;
          setPlayer((prev) => ({
            ...prev,
            health: Math.min(prev.maxHealth, prev.health + extra),
            score: prev.score + pts,
            harvestCount: prev.harvestCount + 1,
            scoreBreakdown: { ...prev.scoreBreakdown, fruits: prev.scoreBreakdown.fruits + pts },
          }));
          recordScoreGain(pts);
          soundManager.playShopBuy();
          createExplosion(a.x, a.y, '#fde047', 24);
          spawnFloatingText(
            Math.max(145, Math.min(455, p.x)),
            Math.max(45, p.y - 80),
            a.item ? '農園コイン ＋5！' : '黄金のりんご！ コイン＋5',
            '#ffee54',
          );
          a.y = CANVAS_HEIGHT + 100;
          return;
        }
        if (a.type === 'PEACH') record('peach');
        else {
          if (!a.item) collect(a.type);
          spawnFloatingText(Math.min(505, Math.max(95, a.x)), Math.max(32, a.y - (a.type === 'ORIN' ? 82 : 42)), a.item ? names[a.item] : apples[a.type].name, '#fff7bb');
        }
        recordFruitPickup();
        if (upgradesRef.current.selectedDrone === 'BLOOM') {
          setPlayer(prev => ({...prev, health: Math.min(prev.maxHealth, prev.health + 4)}));
        }
        
        if (a.type !== 'PEACH' && a.type !== 'ORIN') {
          const variety = apples[a.type];
          const pts = Math.round(variety.points * fruitScoreMult);
          setPlayer(prev => ({ 
            ...prev, 
            score: prev.score + pts, 
            scoreBreakdown: {
              ...prev.scoreBreakdown,
              fruits: prev.scoreBreakdown.fruits + pts,
            },
            harvestCount: prev.harvestCount + 1,
            health: Math.min(prev.maxHealth, prev.health + recovery(variety.hp, difficulty))
          }));
          recordScoreGain(pts);
          explosionColor = variety.skin;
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
            overboostHpHeal = 4;
            earnFruit(2);
          }

          const fruitPts = Math.round((isAtMax ? 1000 : didLevelUp ? 800 : 500) * fruitScoreMult);
          const totalGain = fruitPts + overboostBonusScore;
          setPlayer(prev => ({
            ...prev,
            score: prev.score + totalGain,
            scoreBreakdown: {
              ...prev.scoreBreakdown,
              fruits: prev.scoreBreakdown.fruits + fruitPts,
              bonus: prev.scoreBreakdown.bonus + overboostBonusScore,
            },
            harvestCount: prev.harvestCount + 1,
            health: Math.min(prev.maxHealth, prev.health + recovery(overboostHpHeal, difficulty)),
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
              `🌟 オーバーブースト MAX+${nextOverboost}！（コイン+2）`,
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
          spawnFloatingText(Math.max(p.x, 155), p.y - 30, (a.item ? names[a.item] : '桃') + ' 速さUP！', '#fda4af');
        }

        createExplosion(a.x, a.y, explosionColor, 15);
        a.y = CANVAS_HEIGHT + 100; // Remove apple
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

    if (playerRef.current.health <= 0) {
      const diedOnBoss = gameState.status === 'BOSS_BATTLE';
      if (gameState.continuesLeft <= 0) {
        loadoutRef.current = DEFAULT_LOADOUT;
        setLoadout(DEFAULT_LOADOUT);
      }
      setGameState(prev => ({ ...prev, status: 'GAMEOVER', reviveToBoss: diedOnBoss }));
      return false;
    }
  }, [gameState.status, gameState.stage, gameState.level, gameState.continuesLeft, earnFruit, recordEnemyDefeat, recordScoreGain, record, collect, finishBoss, dailyTick, mode, difficulty]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (farmOpen) {
        if (e.defaultPrevented || e.isComposing) return;
        if (e.key === 'Escape') setFarmOpen(false);
        return;
      }
      if(menu){
        if(e.key==='Escape')setMenu(false);
        return;
      }
      if (gameState.status === 'QUIZ' || (gameState.status === 'STAGE_INTRO' && showTouchGuide)) return;
      if (showGuide) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowGuide(null);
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
      if (gameState.status === 'STAGE_INTRO' && !showShop && !(e.target instanceof HTMLButtonElement) &&
          (e.key === 'Enter' || e.key === ' ')) {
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
  }, [gameState.status, farmOpen, menu, showShop, showGuide, showTouchGuide, beginStagePlay, togglePause, useBomb]);

  useEffect(() => {
    let animationFrameId: number;
    
    const advance = createFlightClock();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const loop = (time: number) => {
      const delta = time - entitiesRef.current.lastFrameTime;
      entitiesRef.current.lastFrameTime = time;
      
      if (!document.hidden && !isPausedRef.current) advance(delta, update);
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

      drawOrchard(ctx, gameState.stage, refs.bgOffset, now);


      if (gameState.status === 'PLAYING' || gameState.status === 'BOSS_BATTLE') {
        const radius = magnetRange(loadoutRef.current.hasMagnet, upgradesRef.current.selectedDrone, difficulty);
        if (radius) drawMagnet(ctx, p, radius, now, reducedMotion.matches);
      }
      if (special.current.zone) drawHazard(ctx, special.current.zone, now);
      drawWeather(ctx, gameState.stage, now, special.current.zone);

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
        const bob = Math.sin(now * 0.008 + (a.type === 'PEACH' ? 0 : a.x)) * 2.5;
        ctx.save();
        
        const glowColor = a.item ? '#fffbd4' : a.type === 'PEACH' ? '#fda4af' : a.type==='GOLD'?'#ffd800':apples[a.type].skin;
        const haloColor = 'rgba(255,255,240,0.28)';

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
        
        if (a.item) {
          drawItem(ctx, a.item, a.x, fruitY);
        } else if (a.type === 'PEACH') {
          ctx.save();
          ctx.translate(a.x, fruitY);
          ctx.rotate(Math.PI);
          ctx.fillText('🍑', 0, 0);
          ctx.restore();
        } else {
          const sprite = a.type==='GOLD'?goldenApple:appleSprite(a.type);
          if (sprite.naturalWidth) ctx.drawImage(sprite, a.x - 20, fruitY - 20, 40, 40);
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

      if (gameState.status === 'PLAYING') {
        const friend = friendAt(gameState.stage, refs.stageTimer);
        if (friend && !helpers.current.taken.has(friend.kind)) drawFriend(ctx, friend);
        if (now < helpers.current.until) drawItem(ctx, 'ladybug', p.x + (p.x > 520 ? -44 : 44), p.y - 23, 35);
      }

      // Draw Enemies (explicit opaque fillStyle so every bug & boss renders 100% crisp and bright!)
      const drawBossCfg = BOSS_CONFIG[gameState.stage];
      refs.enemies.forEach(e => {
        if (e.isBoss && bossIntro.current > 0) return;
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
          const timeUntilShot = shotInterval(drawBossCfg.shootInterval, difficulty, e.health / e.maxHealth) - (now - e.lastShotTime);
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
        ctx.font = '32px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        if (e.type === 'BOSS') {
          drawBoss(ctx, gameState.stage, e.x, e.y, 120);
        } else {
          const img = pests[e.type];
          if (img.naturalWidth) ctx.drawImage(img, e.x-21, e.y-21, 42, 42);
        }
        ctx.restore();
        
        // Health bar (and boss name) for tough enemies (mold/scorpion) or boss
        if (e.type === 'MOLD' || e.type === 'SCORPION' || e.isBoss) {
          const barWidth = e.isBoss ? 156 : 42;
          const barHeight = e.isBoss ? 10 : 6;
          // Leave room for wings, crowns and the scorpion's tail.
          const bossBarY = -76;
          const barY = e.isBoss ? bossBarY : -25;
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
        } else if (b.shape === 'FROST') {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(now / 460);
          ctx.lineCap = 'round';
          for (const [color, width] of [['#065687', 7], ['#bdf6ff', 4]] as const) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              ctx.rotate(Math.PI / 3);
              ctx.moveTo(0, 0);
              ctx.lineTo(0, 9);
              ctx.moveTo(-3, 7);
              ctx.lineTo(0, 4);
              ctx.lineTo(3, 7);
            }
            ctx.stroke();
          }
          ctx.restore();
        } else if (b.shape === 'STINGER') {
          // Scorpion stinger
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
          // Honeydew drops and seeds share a rounded silhouette.
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.shadowBlur = 8;
          ctx.shadowColor = b.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffdc';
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

        drawDrone(ctx, curDrone, now, p.weaponLevel);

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
      if (bossIntro.current > 0) {
        drawBossIntro(ctx, bossIntro.current, drawBossCfg.name, gameState.stage,
          drawBossCfg.accentColor, reducedMotion.matches);
      }
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [update, difficulty]);

  const nextStage = () => {
    if (gameState.stage === 'KING') return returnToTitle();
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

  const hasMagnet = magnetRange(loadout.hasMagnet, upgrades.selectedDrone, difficulty) > 0;
  const isKing = gameState.stage === 'KING';
  const powerItem = seasonalItem(gameState.stage, 'ORIN', 0);
  const powerName = powerItem ? names[powerItem] : '王林';
  const isMax = player.weaponLevel >= MAX_WEAPON_LEVEL;
  const needed = isMax
    ? OVERBOOST_EXP_NEEDED
    : WEAPON_EXP_TABLE[player.weaponLevel] || 1;
  const filledCount = Math.min(needed, Math.max(0, player.weaponExp));
  const remaining = Math.max(0, needed - filledCount);
  const currentBriefing = STAGE_BRIEFING[gameState.stage];
  const currentBossCfg = BOSS_CONFIG[gameState.stage];
  const nextMission = badges.find(b => !b.earned && !b.boss);
  const stageBadge = badges.find(b => b.key === gameState.stage);
  const isSurfaceFinale = gameState.stage === 'FINAL';
  const isGrandFinale = gameState.stage === 'URA_FINAL';
  const inUraWorld = isUraStage(gameState.stage);
  const pilotRank = getPilotRank(totalScore);
  const nextPilotRank = getNextPilotRank(totalScore);
  const pilotRankPct = getPilotRankProgressPct(totalScore);

  return (
    <div className="game-screen relative w-full h-[100dvh] flex flex-col xl:flex-row items-center justify-center bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-50 font-sans select-none p-2 sm:p-3 overflow-hidden">
      {/* Game Container (Top Stage & Score Bar + 3:4 Playfield + Bottom Status & Items Bar) */}
      <div
        className="game-frame relative flex flex-col w-full shadow-[0_24px_60px_-15px_rgba(15,23,42,0.3)] border-[5px] border-white ring-1 ring-emerald-900/10 rounded-[28px] overflow-hidden bg-white"
        data-overlay={!canPause || isPaused}
        data-show-sound={(gameState.status === 'START' || isPaused) && !showGuide && !showShop && !menu && !farmOpen}
      >
        {notice && !showGuide && !isPaused && !announcingBoss && gameState.status !== 'START' && (
          <motion.div
            key={notice.title}
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="badge-notice pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-full border-2 border-amber-300 bg-indigo-950 px-3 py-1 text-xs font-bold text-white shadow-lg"
          >
            <span className="text-amber-300">バッジ獲得！</span> {notice.boss ? <img className="inline size-5" src={notice.icon} alt="" /> : notice.icon} {notice.title}
          </motion.div>
        )}
        {/* Dedicated Top Bar: Stage (春 etc.), Apple Count & Score (plenty of room so stage name never clips!) */}
        <div className="scoreboard w-full bg-white border-b-2 border-emerald-100 px-3 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2">
          {gameState.status === 'START' ? (
            <button type="button" className="player-switch" onClick={() => onSwitch(isMuted)}
              disabled={farmOpen || !!showGuide || menu || showShop}
              aria-label={`ユーザー切替　${playerName ?? 'ゲスト'}`}>
              <UsersRound size={17} className="shrink-0" />
              <bdi className="truncate">{playerName ?? 'ゲスト'}</bdi>
              <span className="shrink-0">切替</span>
            </button>
          ) : (
          <div className="flex items-center gap-1.5 text-emerald-700 shrink-0">
            <Leaf className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold whitespace-nowrap">
              {rush ? '連戦 ' + gameState.level + '/8' : STAGES_JP[gameState.stage]}
            </span>
          </div>
          )}

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {!isPaused && <div
              className={`flex items-center gap-0.5 leading-none shrink-0 ${
                feverActive ? 'text-amber-500 animate-pulse' : 'text-rose-600'
              }`}
              title="農園コインの枚数"
            >
              <span className="text-xs sm:text-sm leading-none">
                {feverActive ? '🌈' : <Coin />}
              </span>
              <span className="text-xs sm:text-base font-extrabold tabular-nums">
                {fruitBank}
              </span>
            </div>}

            <div className="flex items-center gap-1 leading-none text-orange-600" title="いまのスコア">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
              <span className="text-sm sm:text-lg font-extrabold tabular-nums">
                {player.score.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Playfield Area - 100% clear of HUD overlays */}
        <div className="playfield relative w-full aspect-[3/4] overflow-hidden bg-emerald-900">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="w-full h-full object-contain bg-emerald-900 touch-none block"
            {...dragHandlers}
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
                inert={farmOpen}
                className="title-screen absolute inset-0 flex flex-col items-center justify-between px-3 py-3 sm:px-5 sm:py-4 text-center overflow-x-hidden bg-gradient-to-b from-sky-400 via-emerald-500 to-green-800"
              >
                {/* Illustrated Orchard Hero Backdrop (Apples, Drone & Bugs) */}
                <img
                  src={titleBackdropUrl}
                  alt="りんご畑でアブラムシ女王とカミキリ大将に立ち向かうドローン"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-sky-950/15 via-transparent to-emerald-950/55" />

                <TitleFlight id={upgrades.selectedDrone} />

                {/* Top Title Lockup (High-contrast sticker typography & crisp score card over open sky) */}
                <motion.div
                  initial={{ scale: 0.92, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="title-heading relative z-10 flex flex-col items-center gap-1"
                >
                  <div className="farm-sign">
                    <Sprout size={16} aria-hidden="true" />わくわくハイテク農園
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mt-0.5 flex flex-col items-center whitespace-nowrap">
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
                <div className="title-menu relative z-10 w-full flex flex-col items-center gap-2">
                  <div className="title-actions">
                    {checkpoint ? (
                      <div className="run-options">
                        <button type="button" className="resume-run"
                          onClick={() => chooseStage(checkpoint.stage, checkpoint.rush, checkpoint)}>
                          <span className="flex items-center justify-center gap-1">つづきから <Play size={16} fill="currentColor" /></span>
                          <small>{checkpoint.stage === 'KING' ? '隠しステージ' : (checkpoint.rush ? '連戦 ' : 'ステージ ') + (STAGES.indexOf(checkpoint.stage) + 1)} ・ {STAGES_JP[checkpoint.stage].split('：')[0]} ・ {modes[checkpoint.difficulty].name}</small>
                        </button>
                        <button type="button" className="new-run" onClick={startGame}>はじめから</button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={startGame}
                        className="child-button !text-xl sm:!text-2xl !px-8 sm:!px-11 !py-2.5 sm:!py-3 whitespace-nowrap"
                      >
                        <span className="flex items-center gap-2">
                          スタート！ <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowGuide(null);
                        setShowShop(true);
                      }}
                      className="px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>ショップ <Coin />{fruitBank}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(false);
                        setShowGuide('HOWTO');
                      }}
                      className="px-4 py-2.5 rounded-full bg-white/95 hover:bg-emerald-50 text-emerald-800 border-2 border-emerald-400 font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                      ゲームの説明
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowGuide('BADGES');
                      }}
                      className="rounded-full bg-indigo-600 border-2 border-white text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap active:scale-95"
                    >
                      <Medal className="size-4 text-amber-300" />
                      バッジ {badges.filter(b => b.earned).length}/{badges.length}
                    </button>

                    <button type="button" onClick={()=>{soundManager.unlock();setMenu(true)}}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-950/95 text-xs font-bold text-white border border-white shadow-md">
                      <span>ステージ選択・設定</span>
                      <span className="text-amber-200">ボスラッシュ</span>
                      <span className="rounded-lg bg-white/20 px-1.5 py-1 text-[10px]">{mode.name}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {gameState.status === 'STAGE_INTRO' && showTouchGuide && (
              <TouchGuide
                key="touch-guide"
                onClose={() => {
                  soundManager.playButtonClick();
                  setShowTouchGuide(false);
                }}
              />
            )}

            {gameState.status === 'STAGE_INTRO' && !showTouchGuide && (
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
                        {isKing ? '隠しステージ' : (inUraWorld ? 'うら ' : '') + 'ステージ ' + currentBriefing.stageNum + ' / ' + STAGES.length}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs font-bold text-white/95 mt-0.5 leading-snug">
                      {mode.name} ・ {rush?'ボスラッシュ':currentBriefing.tagline}
                    </p>
                  </div>

                  {/* Scrollable Compact Briefing Body */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 py-2 sm:py-3 flex flex-col justify-between gap-2 sm:gap-2.5 text-left">
                    {difficulty === 'hard' && (
                      <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold leading-relaxed text-rose-900">
                        {rush ? '赤い帯はバリアでも半分のダメージ！' : '道中も赤い帯に注意！'}
                        ボスのHPが半分になったら、左右によけたあとに上下にもよけよう。復活はあと{gameState.continuesLeft}回。
                      </p>
                    )}
                    {hasMagnet && (
                      <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900">
                        <Magnet className="size-4 shrink-0" />
                        アイテムの下に回りこもう！ 緑の半円に入ると、じしゃくが横から引き寄せるよ。
                      </p>
                    )}
                    {!rush && <PilotTip stage={gameState.stage} />}
                    {rush ? <p className="text-xs font-bold">アイテムで回復・強化！ 川の宝物と味方は道中だけに出るよ。</p>
                      : <SeasonGuide stage={gameState.stage} difficulty={difficulty} />}
                    <EnemyGuide stage={gameState.stage} rush={rush}
                      badge={isKing ? '★ 星に挑戦！' : rush ? '連続バトル' : stageBadge?.earned ? '🏅 獲得済み' : '🏅 初勝利でバッジ！'} />
                    <div className="h-px bg-zinc-200/80 shrink-0" />
                    <Daily data={daily}/>
                    {rush && <p className="text-sm text-indigo-800 font-bold">ボスラッシュ！ 8体連続。1勝ごとに元気＋18、レベル＋1。</p>}
                    {!rush && nextMission && (
                      <div className="flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-2 text-indigo-950">
                        <span aria-hidden="true" className="text-xl">{nextMission.icon}</span>
                        <div className="flex-1">
                          <p className="text-[10px] font-extrabold text-indigo-700">ミッション</p>
                          <p className="text-xs font-bold">{nextMission.task}</p>
                        </div>
                        <span className="text-xs font-extrabold tabular-nums">{nextMission.progress} / {nextMission.goal}</span>
                      </div>
                    )}
                  </div>

                  {/* Pinned Launch Footer (Always Visible) */}
                  <div className="stage-actions shrink-0 bg-zinc-50 border-t border-zinc-200">
                    <button type="button" className="stage-home" onClick={returnToTitle}>
                      <Home size={16} />タイトルに戻る
                    </button>
                    <button type="button" className="stage-shop"
                      onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowShop(true);
                      }}>
                      <span className="flex items-center gap-1"><ShoppingBag size={14} />ショップ</span>
                      <span><Coin />{fruitBank}</span>
                    </button>
                    <button type="button" onClick={beginStagePlay} className="stage-launch">
                      出発！ <Play className="size-4 fill-current" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {gameState.status==='VICTORY' && (
             <div key="victory" className="victory absolute inset-0 flex flex-col justify-center items-center text-white font-extrabold">
               <div className="burst">{Array.from({length:24},(_,i)=><i key={i} style={{transform:'rotate('+i*15+'deg)'}}/>)}</div>
               <p className="relative text-3xl drop-shadow-lg">{rush?'撃破！ '+gameState.level+' / 8':'ステージクリア！'}</p>
               {!rush && <p className="relative text-yellow-300 text-4xl">{'★'.repeat(stars)}{'☆'.repeat(3-stars)}</p>}
               <p className="relative text-sm mt-2">{rush?(isGrandFinale?'全ボス撃破！':'元気＋18 ・ 次のボスへ！'):isKing?'虫キングの逆襲を食い止めた！':mastered && isGrandFinale?'隠しステージ「虫キングの逆襲」解放！':mastered?'全8面達成！ オーロラ機を使えるよ！':currentBossCfg.name+' をたおした！'}</p>
             </div>
            )}
            {gameState.status==='RUSH_CLEAR' && (
              <div key="rush-won" className="absolute inset-0 bg-indigo-950 text-white text-center flex flex-col items-center justify-center gap-3 p-4 font-bold">
                <Trophy size={48} className="text-yellow-300"/>
                <h2 className="text-2xl text-amber-200">ボスラッシュ制覇！</h2>
                <div className="flex">{STAGES.map(s=><img key={s} className="w-[12.5%]" src={bossSprite(s).src} alt=""/>)}</div>
                <p>{mode.name} ・ {player.score.toLocaleString()}点</p>
                <p className="text-amber-200 text-sm">称号「連戦覇者」獲得！</p>
                <button onClick={returnToTitle} className="child-button">ホームに戻る</button>
              </div>
            )}
            {gameState.status === 'QUIZ' && (
              <StageQuiz
                key="quiz"
                stage={gameState.stage}
                stars={stars} question={question}
                onReward={() => {earnFruit(QUIZ_REWARD);dailyTick('quiz')}}
                onContinue={() => setGameState(prev => ({
                  ...prev, status: prev.stage === 'URA_FINAL' ? 'ENDING' : 'STAGE_CLEAR',
                }))}
              />
            )}

            {gameState.status === 'STAGE_CLEAR' && (
              <motion.div
                key="clear"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`results-screen absolute inset-0 flex flex-col items-center justify-center backdrop-blur-md p-5 sm:p-8 text-center ${
                  isSurfaceFinale
                    ? 'bg-gradient-to-b from-indigo-600/95 to-purple-800/95'
                    : isGrandFinale
                    ? 'bg-gradient-to-b from-amber-500/95 to-orange-700/95'
                    : 'bg-gradient-to-b from-emerald-500/95 to-green-700/95'
                }`}
              >
                <div className="text-3xl text-amber-300 drop-shadow-md">{'★'.repeat(stars)}{'☆'.repeat(3-stars)}</div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-1 drop-shadow-md">
                  {isGrandFinale
                    ? '全8ステージ 完全クリア！'
                    : isSurfaceFinale
                    ? '表ステージ クリア！'
                    : 'やったね！'}
                </h2>
                <p className="text-white/95 font-bold text-xs sm:text-sm mb-3 leading-snug">
                  {isKing ? <>虫キングをたおしたよ！ 農園はもう安心だ！</> : isGrandFinale ? (
                    <>表もうらも最後まで守りきったよ！</>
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

                  {stageClearBonus && (
                    <div className="mt-2 bg-emerald-50/90 rounded-xl px-2.5 py-1.5 text-[10px] sm:text-[11px] font-extrabold text-emerald-800 tabular-nums border border-emerald-200/80">
                      このステージ：{stageClearBonus.bugs}体（{stageClearBonus.rank}） → +{stageClearBonus.scoreBonus.toLocaleString()}点 ＆ <Coin />+{stageClearBonus.fruitBonus}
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

                {!isGrandFinale && !isKing && (
                  <p className="text-amber-100 text-[11px] sm:text-xs font-bold mb-2.5">
                    次のステージでドローンがパワーアップするよ！
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {!isKing && <button
                    type="button"
                    onClick={() => {
                      soundManager.unlock();
                      soundManager.playButtonClick();
                      setShowShop(true);
                    }}
                    className="px-5 py-2.5 sm:py-3 rounded-full bg-amber-300 hover:bg-amber-200 text-slate-950 border-2 border-white font-extrabold text-sm sm:text-base shadow-lg flex items-center gap-1.5 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    農園ショップ <Coin />{fruitBank}
                  </button>}

                  <button
                    type="button"
                    onClick={nextStage}
                    className="child-button !text-base sm:!text-xl !px-7 sm:!px-10 !py-2.5 sm:!py-3 whitespace-nowrap"
                  >
                    <span className="flex items-center gap-2">
                      {isKing ? 'タイトルに戻る' : isGrandFinale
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
                farmName={farmName}
                title={activeTitle.name}
                score={player.score}
                scoreBreakdown={player.scoreBreakdown}
                highScore={highScore}
                harvestCount={player.harvestCount}
                bugsDefeated={player.bugsDefeated}
                totalScore={totalScore}
                weaponLevel={player.weaponLevel}
                maxWeaponLevel={MAX_WEAPON_LEVEL}
                continuesLeft={gameState.continuesLeft}
                maxContinues={initialContinues(difficulty)}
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
                className="results-screen absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-orange-500/95 to-rose-600/95 backdrop-blur-md p-4 sm:p-6 text-center"
              >
                <Skull className="size-8 text-white mb-1 drop-shadow-lg shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5 drop-shadow-md">
                  ざんねん！
                </h2>
                <p className="text-white/95 font-bold text-xs sm:text-sm mb-3">
                  {gameState.continuesLeft > 0
                    ? gameState.reviveToBoss
                      ? 'ボス戦から復活してやり直せるよ！'
                      : 'このステージから復活して続けられるよ！'
                    : '敵に負けちゃった…農園コインと機体は残っているよ！'}
                </p>

                <div className="bg-white rounded-2xl p-3 sm:p-4 mb-3 sm:mb-4 w-full max-w-[290px] sm:max-w-xs shadow-xl border border-rose-200 ">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold text-zinc-500">スコア</span>
                    <span className="text-[10px] sm:text-xs font-bold text-emerald-700 truncate">
                      {STAGES_JP[gameState.stage]}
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
                    <div className="mt-0.5 text-[10px] font-bold text-zinc-600 tabular-nums">
                      {nextPilotRank
                        ? `つぎの「${nextPilotRank.emoji} ${nextPilotRank.title}」まで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点`
                        : '最高ランク達成！'}
                    </div>
                  </div>
                </div>

                <div className="grid w-full max-w-[290px] sm:max-w-xs gap-2 font-bold text-xs">
                  {gameState.continuesLeft > 0 && (
                    <button type="button" onClick={reviveGame}
                      className="min-h-11 flex items-center justify-center gap-2 rounded-full bg-white text-rose-600 text-base shadow-md">
                      <Heart className="size-5 fill-rose-500" /> 復活して続ける！（あと{gameState.continuesLeft}回）
                    </button>
                  )}
                  <button type="button" onClick={() => {
                    soundManager.unlock();
                    soundManager.playButtonClick();
                    setShowShop(true);
                  }} className="flex justify-center items-center gap-1.5 min-h-11 rounded-full bg-amber-300 text-slate-950 shadow-md">
                    <ShoppingBag className="size-4" /> 農園ショップで強化する（<Coin />{fruitBank}）
                  </button>
                  <div className="grid grid-cols-2 gap-2 text-white">
                    <button type="button" onClick={() => rush ? chooseStage('SPRING', true) : isKing ? chooseStage('KING', false) : startGame()}
                      className="min-h-11 flex justify-center items-center gap-1 bg-rose-800/70 rounded-full">
                      <RotateCcw className="size-4" /> {rush ? '連戦をやり直す' : isKing ? '再挑戦' : '春からやり直す'}
                    </button>
                    <button type="button" onClick={returnToTitle} className="min-h-11 rounded-full border border-white">
                      ホームに戻る
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
            {isPaused && canPause && (
              <motion.div
                key="paused"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="pause-screen absolute inset-0 flex bg-slate-950/60 backdrop-blur-sm p-2"
              >
                <section className="pause-panel w-full max-w-2xl rounded-2xl bg-white shadow-xl overflow-hidden"
                  aria-label="一時停止">
                  <header className="flex items-center justify-between gap-1 bg-emerald-800 text-white px-3 py-2 font-bold">
                    <h2 className="flex items-center gap-1 text-sm">
                      <Pause className="size-4 fill-current" /> 一時停止
                    </h2>
                    <span className="text-xs">{STAGES_JP[gameState.stage]}</span>
                    <span className="flex items-center gap-1 text-xs">
                      復活 <Heart className="size-3.5 fill-rose-400 text-rose-200" /> {gameState.continuesLeft}
                    </span>
                  </header>

                  <div className="pause-details min-h-0 overflow-y-auto overscroll-contain px-2.5 py-2 space-y-2">
                    <PickupGuide stage={gameState.stage} difficulty={difficulty} rush={rush}
                      drone={upgrades.selectedDrone}
                      powerHint={`あと${remaining}こ集めると${isMax ? player.overboostLevel >= 6 ? 'ボーナス' : 'さらに強化' : '攻撃レベルUP'}！`} />
                    <Sensitivity value={sensitivity} change={setSensitivity} />
                    <div className="grid grid-cols-2 gap-1 text-xs font-bold">
                      <button type="button" onClick={() => {
                        soundManager.unlock();
                        soundManager.playButtonClick();
                        setShowGuide('HOWTO');
                      }} className="min-h-11 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center gap-1">
                        <BookOpen size={15} /> ゲームの説明
                      </button>
                      <button type="button" onClick={returnToTitle}
                        className="min-h-11 rounded-full border border-slate-300 text-slate-800 flex items-center justify-center gap-1">
                        <Home size={15} /> タイトルへ戻る
                      </button>
                    </div>
                    <p className="text-center text-[11px] font-bold text-slate-600">
                      「つづきから」でこのステージの最初から再開できます。
                    </p>
                  </div>
                  <footer className="border-t border-slate-100 px-3 py-2 text-center">
                    <button type="button" onClick={resumeGame} className="child-button w-full max-w-xs !text-base !py-2 min-h-11">
                      <span className="flex items-center justify-center gap-2">続ける！ <Play className="size-4 fill-current" /></span>
                    </button>
                  </footer>
                </section>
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
                  difficulty={difficulty}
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

          {menu && gameState.status==='START' && <FlightMenu stages={STAGES} names={STAGES_JP} cleared={cleared} ura={uraUnlocked}
            ratings={ratings} difficulty={difficulty} setDifficulty={setDifficulty} sensitivity={sensitivity} setSensitivity={setSensitivity}
            onStart={chooseStage} close={()=>setMenu(false)} daily={daily} />}
          {farmOpen && gameState.status === 'START' && (
            <MyFarm name={farmName} rename={setFarmName} level={farmLevel} balance={fruitBank} titles={titles} active={activeTitle.id}
              unread={unread} grow={advanceFarm}
              markSeen={() => setSeenTitles(titles.filter(t => t.earned).map(t => t.id))}
              equip={id => { setSelectedTitle(id); soundManager.playButtonClick(); }}
              close={() => { setFarmOpen(false); soundManager.playButtonClick(); }}
            />
          )}
          {/* Game Guide overlay */}
          <AnimatePresence>
            {showGuide && (gameState.status === 'START' || (isPaused && canPause)) && (
              <GameGuide
                difficulty={difficulty}
                key="guide"
                initialTab={showGuide}
                badges={badges}
                harvest={harvest}
                totalScore={totalScore}
                highScore={highScore}
                onClose={() => {
                  soundManager.playButtonClick();
                  setShowGuide(null);
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Landscape only: the side pad also supports relative movement. */}
        <div className="flight-pad touch-none" {...dragHandlers}>
          <Move size={36} aria-hidden="true" />
          <span>ここをなぞって移動</span>
        </div>

        {/* Dedicated Bottom HUD Bar: Drone Level / Overboost, Equipped Items & Pause/Audio Controls */}
        <div className="flight-controls w-full bg-white border-t-2 border-amber-200 px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-2">
          {gameState.status === 'START' && (
            <FarmEntry name={farmName} level={farmLevel} title={activeTitle.name} fresh={unread.length}
              disabled={farmOpen || !!showGuide || menu || showShop}
              onOpen={() => { soundManager.unlock(); soundManager.playButtonClick(); setFarmOpen(true); }}
            />
          )}
          {/* Drone Power Level & Discrete Apple/Star Pips (bar-free so it's never confused with HP) */}
          {(() => {
            return (
              <div
                className={`flex flex-col justify-center px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl border shrink-0 ${
                  isMax
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-lime-50/90 border-lime-300/90'
                }`}
                title={
                  isMax
                    ? `オーバーブースト Lv.${player.overboostLevel}（${powerName}あと${remaining}こで${player.overboostLevel >= 6 ? "ボーナス" : "さらに強化"}！）`
                    : `ドローンの強さ Lv.${player.weaponLevel}（${powerName}あと${remaining}こでLvUP！）`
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
                    aria-label={`${powerName}あと${remaining}こでレベルアップ`}
                  >
                    <span className="text-[10px] sm:text-[11px] leading-none">{powerItem ? <ItemIcon item={powerItem}/> : '🍏'}</span>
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
          <div className="equipment flex flex-wrap items-center justify-center gap-1">
            {loadout.shieldCharges > 0 && (
              <div
                className="flex items-center gap-0.5 bg-sky-50 border border-sky-200 rounded-lg px-1.5 py-1 text-sky-700 font-extrabold text-[11px] sm:text-xs tabular-nums whitespace-nowrap"
                title={`バリア残り ${loadout.shieldCharges}枚`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>{loadout.shieldCharges}</span>
              </div>
            )}

            {hasMagnet && (
              <div
                className="flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-lg px-1.5 py-1 text-emerald-700"
                title="アイテムじしゃく装備中"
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
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {loadout.bombs > 0 && (
              <button
                type="button"
                onClick={useBomb}
                disabled={!canPause || isPaused || announcingBoss}
                aria-label="りんごボムをつかう"
                title="りんごボム (Space / B)"
                className="flex items-center justify-center gap-0.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-45 disabled:cursor-not-allowed border border-rose-600 rounded-xl px-2 py-1 text-white font-extrabold text-xs active:scale-95 transition cursor-pointer whitespace-nowrap tabular-nums"
              >
                <Bomb className="w-3.5 h-3.5 shrink-0" />
                <span>{loadout.bombs}</span>
              </button>
            )}

            <button
              type="button"
              onClick={togglePause}
              disabled={!canPause}
              aria-label={isPaused ? 'ゲームを再開する' : '一時停止する'}
              title={isPaused ? '続ける' : '一時停止 (P / Esc)'}
              className={`flex items-center justify-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap ${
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
              className="sound-control flex items-center justify-center bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-xl text-sky-700 active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap"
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

      {/* Side Reference Panel (Desktop Only) */}
      <aside className={`hidden xl:flex flex-col gap-5 ml-10 w-72 ${isPaused ? 'invisible' : ''}`}>
        <div className="bg-white/95 rounded-2xl p-5 shadow-lg border border-emerald-200/80">
          <EnemyGuide stage={gameState.stage} rush={rush} bossFirst={gameState.status === 'BOSS_BATTLE'} />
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
                ? `つぎまで あと${(nextPilotRank.minScore - totalScore).toLocaleString()}点（ランクUPでコイン+5！）`
                : '最高ランク達成！'}
            </p>
          </div>
          <p className="mt-2.5 text-[11px] font-extrabold text-emerald-700 leading-snug">
            🔥 連続で倒すとコンボ得点UP！15体ごとにコイン+3＆ボーナス！
          </p>
        </div>

        <div className="bg-white/95 rounded-2xl p-5 shadow-lg border border-amber-200/80">
          <h3 className="text-base font-extrabold text-orange-600 mb-3 flex items-center gap-2">
            <Leaf className="w-5 h-5" /> 今のステージのアイテム
          </h3>
          <SeasonGuide stage={gameState.stage} difficulty={difficulty} />
          <p className="text-xs mt-3 font-bold">🌈 14こ集めると無敵＋連射！ 農園コインはショップと自分の農園で使えるよ。</p>
        </div>
      </aside>
    </div>
  );
}

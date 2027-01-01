// Names, pacing and briefing text for every stage.
import { bossNames, type Pest } from './bossArt';
import type { GameStage } from './types';

export const isUraStage = (stage: GameStage): boolean => stage.startsWith('URA_');

export const STAGES_JP: Record<GameStage, string> = {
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

export const STAGE_DURATION_MS: Record<GameStage, number> = {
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

export const BOSS_CONFIG: Record<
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

export const STAGE_SPAWN_RATE: Record<GameStage, number> = {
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

export const STAGE_COLLISION_DAMAGE: Record<GameStage, number> = {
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

export interface StageEnemyInfo {
  kind: Pest;
  name: string;
  desc: string;
  isNew?: boolean;
}

export const STAGE_BRIEFING: Record<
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

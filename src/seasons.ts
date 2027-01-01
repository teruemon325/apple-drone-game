import type { AppleType, DroneId, GameStage } from './types';

export const GOLD_POINTS = 3000;
export const pickupScoreMultiplier = (drone: DroneId) =>
  drone === 'AURORA' ? 1.25 : drone === 'MAGNET' ? 1.2 : 1;

export const names = {
  pollen: '花粉', sun: '太陽の光', water: '水', nutrients: '栄養剤',
  energy: 'エネルギー', repair: '修理キット', coin: '農園コイン',
  springChest: '桜の宝箱', chestnut: '栗', iceChest: '氷の宝箱', goldPeach: '黄金の桃',
} as const;
export type Item = keyof typeof names;
export type Friend = 'bee' | 'ladybug';

// Keep the pickup's existing effect profile (healing, XP, score, river motion).
// Only unskinned varieties are actual harvests for the collection.
export function seasonalItem(stage: GameStage, effect: AppleType, progress: number): Item | undefined {
  if (effect === 'PEACH') {
    switch (stage) {
      case 'SPRING': return 'springChest';
      case 'SUMMER': return undefined;
      case 'AUTUMN': return 'chestnut';
      case 'FINAL': return 'iceChest';
      default: return 'goldPeach';
    }
  }
  if (stage === 'AUTUMN' || stage.startsWith('URA_')) return;
  if (effect === 'GOLD') return 'coin';
  if (stage === 'FINAL' || stage === 'KING') return effect === 'ORIN' ? 'energy' : 'repair';
  if (effect === 'ORIN') return stage === 'SPRING' ? 'pollen' : 'nutrients';
  if (stage === 'SUMMER' && effect === 'TSUGARU' && progress >= 0.7) return;
  return effect === 'FUJI' ? 'water' : 'sun';
}

export const advice: Record<GameStage, string> = {
  SPRING: '花粉が花につくと実が育つよ。味方にふれてみよう！',
  SUMMER: '葉っぱは光を浴びて実に栄養を送るよ。夕立が来たら赤い帯の外へ！',
  AUTUMN: '実をそっと持ち上げて収穫するよ。風の矢印を見て先回りしよう！',
  FINAL: '木が休む冬は、雪の重みで枝が折れることも。吹雪に流される道具を追いかけよう！',
  URA_SPRING: 'ここからはふしぎな世界！ うらステージでは、どこでも5品種のりんごが実るよ。',
  URA_SUMMER: '砂ばくでも川に注目！ 黄金の桃を取ると速く飛べるよ。',
  URA_AUTUMN: 'フクロウが急降下してきたら、左右に逃げよう！',
  URA_FINAL: 'ドラゴンの炎をよけたら、次は隕石が来るよ！',
  KING: '8つのステージを守った君への挑戦状だ！ 星の輪のすき間を抜けて、連射は横へかわそう！',
};

// A short gust in alternating directions. Player control is never displaced.
export function gust(stage: GameStage, ms: number) {
  if (stage !== 'AUTUMN' && stage !== 'FINAL') return 0;
  const phase = ms % 9000;
  if (phase < 4500 || phase >= 8000) return 0;
  const direction = Math.floor(ms / 9000) % 2 ? -1 : 1;
  return direction * (stage === 'FINAL' ? 1.15 : 0.85) * Math.sin(Math.PI * (phase - 4500) / 3500);
}

export function friendAt(stage: GameStage, ms: number, beeAt = 5500, ladybugAt = 18500) {
  if (stage !== 'SPRING' && stage !== 'SUMMER') return;
  const bee = stage === 'SPRING' && ms < ladybugAt;
  const age = ms - (bee ? beeAt : ladybugAt);
  if (age < 0 || age >= 6500) return;
  const kind: Friend = bee ? 'bee' : 'ladybug';
  return {kind, x: (bee ? 225 : 390) + Math.sin(age / 600) * 62, y: age * 0.14 - 55};
}

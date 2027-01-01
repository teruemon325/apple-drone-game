import { renderScale } from './renderScale';
import type { GameStage, EnemyType } from './types';
import spirit from './assets/seasons/spirit.webp';
import snowball from './assets/seasons/snowball.webp';
import icicle from './assets/seasons/icicle.webp';
import ice from './assets/seasons/ice.webp';
import desertScorpion from './assets/images/desert-scorpion.webp';
import aphidQueen from './assets/characters/aphid-queen.webp';
import longhorn from './assets/characters/longhorn.webp';
import raven from './assets/characters/raven.webp';
import king from './assets/characters/king.webp';
import butterfly from './assets/characters/butterfly.webp';
import owl from './assets/characters/owl.webp';
import dragon from './assets/characters/dragon.webp';
import worm from './assets/characters/worm.webp';
import bug from './assets/characters/bug.webp';
import bird from './assets/characters/bird.webp';
import mold from './assets/characters/mold.webp';
import mite from './assets/characters/mite.webp';
import moth from './assets/characters/moth.webp';
import scorpion from './assets/characters/scorpion.webp';
import gold from './assets/characters/gold.webp';

// The canvas, field guide and result cards all share the same decoded assets.
function sprite(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}
export const bossNames: Record<GameStage, string> = {
  SPRING: 'アブラムシ女王',
  SUMMER: 'カミキリ大将',
  AUTUMN: '大カラス',
  FINAL: '吹雪の精霊',
  KING: '虫キング',
  URA_SPRING: 'まぼろしチョウ',
  URA_SUMMER: '砂ばく大サソリ',
  URA_AUTUMN: 'まほう大フクロウ',
  URA_FINAL: '大魔王ドラゴン',
};

const bosses: Record<GameStage, HTMLImageElement> = {
  SPRING: sprite(aphidQueen),
  SUMMER: sprite(longhorn),
  AUTUMN: sprite(raven),
  FINAL: sprite(spirit),
  KING: sprite(king),
  URA_SPRING: sprite(butterfly),
  URA_SUMMER: sprite(desertScorpion),
  URA_AUTUMN: sprite(owl),
  URA_FINAL: sprite(dragon),
};
export type Pest = Exclude<EnemyType, 'BOSS'>;
export const pests: Record<Pest, HTMLImageElement> = {
  APHID: sprite(aphidQueen),
  LONGHORN: sprite(longhorn),
  SNOWBALL: sprite(snowball),
  ICICLE: sprite(icicle),
  ICE: sprite(ice),
  CATERPILLAR: sprite(worm),
  STINKBUG: sprite(bug),
  BIRD: sprite(bird),
  MOLD: sprite(mold),
  MITE: sprite(mite),
  MOTH: sprite(moth),
  SCORPION: sprite(scorpion),
};
export const goldenApple = sprite(gold);
export const bossSprite = (stage: GameStage) => bosses[stage];

export function drawBoss(
  c: CanvasRenderingContext2D,
  stage: GameStage,
  x: number,
  y: number,
  size: number,
) {
  const sprite = bossSprite(stage);
  if (!sprite.naturalWidth) return;
  c.save();
  c.shadowColor = '#120c30aa';
  c.shadowOffsetY = 4 * renderScale(c);
  c.shadowBlur = 7 * renderScale(c);
  c.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  c.restore();
}

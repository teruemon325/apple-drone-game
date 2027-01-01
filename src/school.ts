// "Grow an apple": one year of orchard work in six short jobs.
// Sources for the facts are listed in docs/apple-school-sources.md.
import type { AppleVariety } from './types';

export const schoolOrder: AppleVariety[] = ['FUJI', 'TSUGARU', 'ORIN', 'JONAGOLD', 'SHINANO'];

type Plant = { red: boolean; partner: AppleVariety; harvest: string };
export const plants: Record<AppleVariety, Plant> = {
  FUJI: { red: true, partner: 'ORIN', harvest: '「ふじ」は、秋のおわりごろにとれる「晩生（ばんせい）」の品種だよ。' },
  TSUGARU: { red: true, partner: 'FUJI', harvest: '「つがる」は、秋のはじめにとれる「早生（わせ）」の品種だよ。' },
  ORIN: { red: false, partner: 'FUJI', harvest: '「王林」は、秋のおわりごろにとれる「晩生（ばんせい）」の品種だよ。' },
  JONAGOLD: { red: true, partner: 'FUJI', harvest: '「ジョナゴールド」は、秋のなかばにとれる「中生（ちゅうせい）」の品種だよ。' },
  SHINANO: { red: false, partner: 'FUJI', harvest: '「シナノゴールド」は、実の色が黄色くなり始めたら収穫の合図だよ。' },
};

export const jobs = [
  { id: 'prune', season: '冬', name: '枝を切る', term: '剪定', reading: 'せんてい',
    tip: '重なった枝と、内がわの混んだ枝をよく見て切ろう。' },
  { id: 'pollen', season: '春', name: '花粉つけ', term: '受粉', reading: 'じゅふん',
    tip: '別の品種の花粉をえらぶと、実がつきやすいよ。' },
  { id: 'thin', season: '初夏', name: '実をへらす', term: '摘果', reading: 'てきか',
    tip: 'まん中の実を残して、元気で大きな実をえらぼう。' },
  { id: 'patrol', season: '夏', name: '虫しらべ', term: '見回り', reading: 'みまわり',
    tip: '虫の見た目とくらしをおぼえて、味方を見つけよう。' },
  { id: 'color', season: '秋', name: '光を当てる', term: '色づけ', reading: 'いろづけ',
    tip: '品種の色を思い出そう。葉は取りすぎないのがコツだよ。' },
  { id: 'harvest', season: '収穫', name: 'りんごをとる', term: 'もぎとり', reading: 'もぎとり',
    tip: '青みの残る実は待って、色づいた実からとろう。' },
] as const;
export type Job = (typeof jobs)[number]['id'];

export type Bug = {
  art: 'ladybug' | 'bee' | 'APHID' | 'MITE' | 'CATERPILLAR' | 'LONGHORN' | 'STINKBUG' | 'MOTH';
  name: string; friend: boolean; fact: string;
};
export const bugs: Bug[] = [
  { art: 'ladybug', name: 'テントウムシ', friend: true, fact: '葉の汁を吸うアブラムシを食べてくれる、畑の味方だよ。' },
  { art: 'bee', name: 'ミツバチ', friend: true, fact: '花から花へ花粉を運んで、実がなるのを手伝ってくれるよ。' },
  { art: 'APHID', name: 'アブラムシ', friend: false, fact: '新しい芽や葉に集まって、汁を吸うよ。' },
  { art: 'MITE', name: 'ハダニ', friend: false, fact: 'とても小さくて、葉のうらから汁を吸うよ。' },
  { art: 'CATERPILLAR', name: 'ハマキムシ', friend: false, fact: '葉をくるっと巻いて、その中にかくれるよ。' },
  { art: 'LONGHORN', name: 'カミキリムシ', friend: false, fact: '幼虫が幹の中を食べて、木を弱らせることがあるよ。' },
  { art: 'STINKBUG', name: 'カメムシ', friend: false, fact: '実にくちをさして汁を吸うよ。' },
  { art: 'MOTH', name: 'アケビコノハ', friend: false, fact: '夜に来て、熟した実の汁を吸うガだよ。' },
];

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
/** Both friends always appear, with four of the six pests. */
export const patrolRound = (random = Math.random) => shuffle([
  ...bugs.filter(b => b.friend),
  ...shuffle(bugs.filter(b => !b.friend), random).slice(0, 4),
], random);

export const starsForMisses = (misses: number) => (misses <= 0 ? 3 : misses <= 2 ? 2 : 1);

export type Grade = [size: number, color: number, sweet: number];
export const gradeNames = ['大きさ', '色', '甘さ'] as const;
/** Two jobs influence each quality; the weaker one decides it. */
export function grade(stars: Record<Job, number>): Grade {
  return [
    Math.min(stars.pollen, stars.thin),
    Math.min(stars.prune, stars.color),
    Math.min(stars.patrol, stars.harvest),
  ];
}
export const total = (g: Grade) => g[0] + g[1] + g[2];
export const prize = (g: Grade) => (total(g) === 9 ? '金賞' : total(g) >= 7 ? '銀賞' : '銅賞');
export const weakest = (stars: Record<Job, number>) => {
  const job = jobs.reduce((a, b) => (stars[b.id] < stars[a.id] ? b : a));
  return stars[job.id] < 3 ? job : undefined;
};

export type SchoolRecord = Partial<Record<AppleVariety, Grade>>;
export function validSchool(value: SchoolRecord): boolean {
  return typeof value === 'object' && !Array.isArray(value) && schoolOrder.every(id => {
    const g = value[id];
    return g === undefined || (Array.isArray(g) && g.length === 3 && g.every(n => n === 1 || n === 2 || n === 3));
  });
}
export function unlocked(record: SchoolRecord, id: AppleVariety) {
  const i = schoolOrder.indexOf(id);
  return i === 0 || !!record[id] || !!record[schoolOrder[i - 1]];
}
export function finishApple(record: SchoolRecord, id: AppleVariety, result: Grade) {
  const old = record[id];
  return {
    record: !old || total(result) > total(old) ? { ...record, [id]: result } : record,
    coins: old ? 5 : 10,
  };
}

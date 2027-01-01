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

type JobInfo = { season: string; name: string; term?: string; reading?: string; tip: string };
export const jobs = {
  // Winter
  prune: { season: '冬', name: '枝を切る', term: '剪定', reading: 'せんてい', tip: '重なった枝と、内がわの混んだ枝をよく見て切ろう。' },
  snow: { season: '冬', name: '雪おろし', tip: '雪がたくさんつもった枝から、早めに落とそう。' },
  // Spring
  pollen: { season: '春', name: '花粉つけ', term: '受粉', reading: 'じゅふん', tip: '花粉の組み合わせをよく考えよう。' },
  bee: { season: '春', name: 'ハチと受粉', tip: '雨雲の動きを見て、通りすぎてから飛ぼう。' },
  // Early summer
  thin: { season: '初夏', name: '実をへらす', term: '摘果', reading: 'てきか', tip: 'まん中の実を残して、元気で大きな実をえらぼう。' },
  race: { season: '初夏', name: '実えらび', term: '摘果', reading: 'てきか', tip: '残す実は、いちばん大きくて傷のない実だよ。' },
  bag: { season: '初夏', name: '袋かけ', tip: '傷のない、元気な実だけに袋をかけよう。' },
  // Summer
  patrol: { season: '夏', name: '虫しらべ', term: '見回り', reading: 'みまわり', tip: '虫の見た目とくらしをおぼえて、味方を見つけよう。' },
  whack: { season: '夏', name: '害虫をさがせ', tip: 'あわてずに、味方の虫はそっとしておこう。' },
  clue: { season: '夏', name: '虫の名探偵', tip: '葉・幹・実の、どこに何がおきたかを見よう。' },
  // Autumn
  color: { season: '秋', name: '光を当てる', term: '色づけ', reading: 'いろづけ', tip: '品種の色を思い出そう。葉は取りすぎないのがコツだよ。' },
  unbag: { season: '秋', name: '袋はずし', tip: '外がわの袋から。数日ならして、日中に内がわを取ろう。' },
  chart: { season: '秋', name: '色の見きわめ', tip: '見本の5番と、じっくり見くらべよう。' },
  // Harvest
  harvest: { season: '収穫', name: 'りんごをとる', tip: '青みの残る実は待って、色づいた実からとろう。' },
  drop: { season: '収穫', name: '落ちる実キャッチ', tip: 'ゆれている実の下に、先回りしよう。' },
  pluck: { season: '収穫', name: 'やさしくもぐ', tip: '実を上へそっと持ち上げるように、指を動かそう。' },
  sort: { season: '出荷', name: '箱づめ', term: '選果', reading: 'せんか', tip: 'まず傷がないかを見て、次に大きさをくらべよう。' },
} satisfies Record<string, JobInfo>;
export type Job = keyof typeof jobs;
export const jobInfo = (id: Job): JobInfo => jobs[id];

/** The first lesson of each variety: its own jobs, in the order of the year. */
export const firstRoute: Record<AppleVariety, Job[]> = {
  FUJI: ['prune', 'pollen', 'thin', 'patrol', 'color', 'harvest'],
  TSUGARU: ['prune', 'bee', 'race', 'whack', 'color', 'drop'],
  ORIN: ['snow', 'pollen', 'race', 'clue', 'color', 'pluck'],
  JONAGOLD: ['prune', 'pollen', 'bag', 'whack', 'unbag', 'harvest'],
  SHINANO: ['snow', 'bee', 'race', 'clue', 'chart', 'sort'],
};
export const features: Record<AppleVariety, string> = {
  FUJI: 'りんごづくりの基本をおぼえよう！',
  TSUGARU: 'ハチと飛んで、落ちる実をキャッチ！',
  ORIN: '雪おろしと、虫の名探偵！',
  JONAGOLD: '花粉のひみつと、袋かけ！',
  SHINANO: '色を見きわめて、箱づめ！',
};

/** Later lessons mix the jobs that suit the variety, never repeating `last`. */
export function planLesson(id: AppleVariety, grown: boolean, last?: Job[], random = Math.random): Job[] {
  if (!grown) return firstRoute[id];
  const { red } = plants[id];
  const pick = (...list: Job[]) => list[Math.floor(random() * list.length)];
  for (let tries = 0; ; tries++) {
    const summer = red ? pick('thin', 'race', 'bag') : pick('thin', 'race');
    const route: Job[] = [
      pick('prune', 'snow'), pick('pollen', 'bee'), summer, pick('patrol', 'whack', 'clue'),
      summer === 'bag' ? 'unbag' : id === 'SHINANO' ? 'chart' : 'color',
      id === 'TSUGARU' ? pick('drop', 'harvest', 'pluck', 'sort') : pick('harvest', 'pluck', 'sort'),
    ];
    const same = (other?: Job[]) => other?.join() === route.join();
    if (tries >= 20 || (!same(last) && !same(firstRoute[id]))) return route;
  }
}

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

/** Traces of each insect, for the detective job. */
export const clues: { art: Bug['art']; icon: string; text: string }[] = [
  { art: 'CATERPILLAR', icon: '🍃', text: '葉がくるっと巻かれて、中に何かがいる！' },
  { art: 'LONGHORN', icon: '🌳', text: '幹の根元に、木くずが落ちている！' },
  { art: 'APHID', icon: '🌱', text: '新しい芽に、汁を吸う虫がびっしり！' },
  { art: 'MITE', icon: '🔍', text: '葉のうらに、とても小さな虫がいる！' },
  { art: 'MOTH', icon: '🌙', text: '夜のうちに、熟した実の汁を吸われた！' },
  { art: 'ladybug', icon: '✨', text: 'アブラムシが食べられて、へっている！' },
  { art: 'bee', icon: '🌸', text: '花から花へ、花粉が運ばれている！' },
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
/** Stars of the six jobs in order. Two influence each quality; the weaker decides. */
export function grade(s: number[]): Grade {
  return [Math.min(s[1], s[2]), Math.min(s[0], s[4]), Math.min(s[3], s[5])];
}
export const total = (g: Grade) => g[0] + g[1] + g[2];
export const prize = (g: Grade) => (total(g) === 9 ? '金賞' : total(g) >= 7 ? '銀賞' : '銅賞');
export function weakest(route: Job[], stars: number[]) {
  const low = Math.min(...stars);
  return low < 3 ? jobInfo(route[stars.indexOf(low)]) : undefined;
}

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

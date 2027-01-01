import type { GameStage } from './types';
import type { Ratings } from './progress';
import type { Badge } from './missions';

export const farmSteps = [
  { name: '苗木', cost: 0, story: '小さな苗木を一本植えたよ。大切に育てよう！', action: '苗木を育てる' },
  {
    name: '開花',
    cost: 10,
    story: '白と桃色の花が満開！ ミツバチが花粉を運んでいるよ。',
    action: '実を育てる',
  },
  {
    name: '収穫',
    cost: 25,
    story: '真っ赤なりんごが実ったよ。初めての収穫だ！',
    action: '直売所を建てる',
  },
  {
    name: '直売所',
    cost: 50,
    story: '赤い屋根の直売所が開店！ 称号「直売所店主」を獲得！',
    action: '農園を広げる',
  },
  {
    name: '大農園',
    cost: 100,
    story: '丘いっぱいのりんご畑に風車が回るよ。称号「大農園主」を獲得！',
    action: '加工工場を建てる',
  },
  {
    name: '加工工場',
    cost: 150,
    story: '採れたてのりんごを搾ってジュースに！ 称号「加工職人」を獲得！',
    action: '観光農園を開く',
  },
  {
    name: '観光農園',
    cost: 200,
    story: 'りんご狩りのお客さんがやって来たよ。称号「観光大使」を獲得！',
    action: 'りんご王国を築く',
  },
  {
    name: 'りんご王国',
    cost: 300,
    story: '小さな苗木から始まった農園に、金のりんごが輝くお城が完成！',
    action: '',
  },
] as const;

export function growFarm(level: number, balance: number) {
  const next = farmSteps[level + 1];
  if (!farmSteps[level] || !next || !Number.isSafeInteger(balance) || balance < next.cost) return null;
  return { level: level + 1, balance: balance - next.cost };
}

export function farmTitles(
  badges: Badge[],
  ratings: Ratings,
  varieties: number,
  level: number,
  rush: boolean,
) {
  const value = (key: Badge['key']) =>
    Math.max(0, ...badges.filter((b) => b.key === key).map((b) => b.progress));
  const bosses = badges.filter((b) => b.boss).map((b) => b.key as GameStage);
  // Badges added later must not take this title away from anyone.
  const won = badges.filter((b) => b.earned && !b.area);
  const title = (id: string, name: string, reading: string, task: string, count: number, goal: number) => ({
    id,
    name,
    reading,
    task,
    progress: Math.min(count, goal),
    goal,
    earned: count >= goal,
  });
  return [
    title('farmer', '新米農家', 'しんまいのうか', '農園に苗木を植えた最初の称号', 1, 1),
    title('fruit', '収穫名人', 'しゅうかくめいじん', 'アイテムを50個集める', value('fruit'), 50),
    title('apple', '林檎博士', 'りんごはかせ', 'りんごを全5品種集める', varieties, 5),
    title('bugs', '百戦錬磨', 'ひゃくせんれんま', 'ボス以外の敵を100体倒す', value('bugs'), 100),
    title('combo', '連撃の達人', 'れんげきのたつじん', '20コンボを決める', value('combo'), 20),
    title(
      'dodge',
      '神回避', 'かみかいひ',
      'どこかのステージで星3つを獲得',
      Math.max(0, ...Object.values(ratings).flatMap((r) => bosses.map((stage) => r?.[stage] ?? 0))),
      3,
    ),
    title('pilot', 'ドローンの達人', 'ドローンのたつじん', '通常ステージ全8面をクリア', won.filter((b) => b.boss).length, 8),
    title('rush', '連戦覇者', 'れんせんはしゃ', 'ボスラッシュを制覇', Number(rush), 1),
    title('hero', '農園の守護神', 'のうえんのしゅごしん', '農園ミッションとボスの、16個のバッジを獲得', won.length, 16),
    title(
      'legend',
      '伝説の農園守り', 'でんせつののうえんまもり',
      '「むずかしい」で全8面をクリア',
      bosses.filter((stage) => ratings.hard?.[stage]).length,
      8,
    ),
    title('shop', '直売所店主', 'ちょくばいじょてんしゅ', '直売所を建てる', level, 3),
    title('land', '大農園主', 'だいのうえんぬし', '大農園を完成させる', level, 4),
    title('factory', '加工職人', 'かこうしょくにん', '加工工場を建てる', level, 5),
    title('tourism', '観光大使', 'かんこうたいし', '観光農園を開く', level, 6),
    title('kingdom', '林檎王', 'りんごおう', 'りんご王国を築く', level, 7),
  ];
}
export type FarmTitle = ReturnType<typeof farmTitles>[number];

export const FARM_NAME_LIMIT = 12;
const letters =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja', { granularity: 'grapheme' }) : null;

export function farmNameLength(value: string) {
  return letters ? Array.from(letters.segment(value)).length : Array.from(value).length;
}

export function validFarmName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /[^\s\p{C}\p{M}]/u.test(value) &&
    !/[\p{Cc}\u2028-\u202e\u2066-\u2069]/u.test(value) &&
    farmNameLength(value.trim()) <= FARM_NAME_LIMIT
  );
}

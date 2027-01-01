// Decorations for the player's own farm: bought once, then moved or put away freely.
export const DECOR_KEY = 'orchard_decor_v1';
/** How many of each kind one farm can own. */
export const DECOR_LIMIT = 3;

export const decorations = [
  { id: 'FLOWERS', name: '花壇', cost: 15, note: '赤や黄色の花で、農園が明るくなるよ。' },
  { id: 'SUNFLOWER', name: 'ひまわり', cost: 15, note: '夏の飾り。太陽みたいな大きな花！' },
  { id: 'PUMPKIN', name: 'かぼちゃ', cost: 20, note: '秋の飾り。にっこり顔のかぼちゃだよ。' },
  { id: 'BENCH', name: 'ベンチ', cost: 20, note: '畑をながめて、ひと休みしよう。' },
  { id: 'SCARECROW', name: 'かかし', cost: 25, note: '畑を見守る、むかしからの人気者。' },
  { id: 'SNOWMAN', name: '雪だるま', cost: 25, note: '冬の飾り。りんご色のマフラーつき！' },
  { id: 'HIVE', name: 'ミツバチの巣箱', cost: 30, note: 'ミツバチは花粉を運んで、実がなるのを助けるよ。' },
  { id: 'CHICKEN', name: 'にわとり', cost: 30, note: 'コケコッコー！ 朝を知らせるよ。' },
  { id: 'KOI', name: 'こいのぼり', cost: 40, note: '春の飾り。空を元気に泳ぐよ。' },
  { id: 'SHEEP', name: 'ひつじ', cost: 45, note: 'もこもこの毛で、草が大好き。' },
  { id: 'DOG', name: 'いぬ', cost: 50, note: '農園を元気に走る、たのもしい友だち。' },
  { id: 'POND', name: '池', cost: 60, note: 'あひるが泳ぐ、すずしい池だよ。' },
  { id: 'TRACTOR', name: 'トラクター', cost: 80, note: '重い荷物もひっぱる、農園の力持ち。' },
  { id: 'FOUNTAIN', name: 'りんごの噴水', cost: 120, note: 'りんごの上から水がわき出るよ！' },
  { id: 'GOLD', name: '金のりんご像', cost: 200, note: '農園のじまん！ きらきら光る像だよ。' },
] as const;
export type DecorId = (typeof decorations)[number]['id'];

/** One bought decoration, standing at (x, y) in the 400×200 farm picture. */
export type Decor = { id: DecorId; x: number; y: number; flip: boolean; out: boolean };

const area = { left: 18, right: 382, top: 122, bottom: 194 };
const between = (value: number, low: number, high: number) => Math.round(Math.min(high, Math.max(low, value)));
export const onFarm = (x: number, y: number) => ({
  x: between(x, area.left, area.right),
  y: between(y, area.top, area.bottom),
});
/** Things further back look smaller. */
export const decorScale = (y: number) => 0.62 + ((y - area.top) / (area.bottom - area.top)) * 0.33;

export function validDecor(value: unknown): value is Decor[] {
  // The id stays open, so a save from a newer version is kept as it is.
  return Array.isArray(value) && value.length <= 300 && value.every(d =>
    !!d && typeof d === 'object' && typeof d.id === 'string' && Number.isFinite(d.x) && Number.isFinite(d.y)
    && typeof d.flip === 'boolean' && typeof d.out === 'boolean');
}

/** The emptiest place, so that a new decoration never hides behind another. */
export function freeSpot(items: Decor[]) {
  const taken = items.filter(d => d.out);
  let best = { x: 200, y: 180 }, room = -1;
  for (const y of [180, 158, 190]) {
    for (const x of [200, 140, 260, 80, 320, 40, 360, 110, 170, 230, 290]) {
      const near = Math.min(120, ...taken.map(d => Math.hypot(d.x - x, (d.y - y) * 1.5)));
      if (near > room) { best = { x, y }; room = near; }
    }
  }
  return best;
}

export function buyDecor(items: Decor[], id: DecorId, balance: number) {
  const kind = decorations.find(d => d.id === id);
  if (!kind || balance < kind.cost || items.filter(d => d.id === id).length >= DECOR_LIMIT) return null;
  return { items: [...items, { id, ...freeSpot(items), flip: false, out: true }], balance: balance - kind.cost };
}

export const changeDecor = (items: Decor[], index: number, change: Partial<Omit<Decor, 'id'>>) =>
  items.map((d, i) => {
    if (i !== index) return d;
    const next = { ...d, ...change };
    return { ...next, ...onFarm(next.x, next.y) };
  });

/** The decoration nearest to a finger, or -1. */
export function decorAt(items: Decor[], x: number, y: number) {
  let found = -1, nearest = 38;
  items.forEach((d, i) => {
    const distance = d.out ? Math.hypot(d.x - x, d.y - 24 * decorScale(d.y) - y) : Infinity;
    if (distance < nearest) { nearest = distance; found = i; }
  });
  return found;
}

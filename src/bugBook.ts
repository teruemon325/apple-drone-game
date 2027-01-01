// Field guide of insects and other visitors. Pages open as more are met in flight.
// Sources for the facts are listed in docs/apple-school-sources.md.
import type { Pest } from './bossArt';
import type { Friend } from './seasons';

export type BugId = Pest | Friend;
export type BugBook = Partial<Record<BugId, number>>;
type Entry = {
  name: string;
  group: 'pest' | 'friend' | 'other';
  /** What it is, where to notice it, and what farmers do. */
  pages: [string, string, string];
  /** For the apple school: a clue that does not give the answer away. */
  hint?: string;
};

export const bugEntries: Record<BugId, Entry> = {
  APHID: { name: 'アブラムシ', group: 'pest', hint: '新しい芽や葉から、汁を吸うよ。', pages: [
    '新しい芽や葉に集まって、汁を吸う小さな虫だよ。',
    '葉がちぢれたり巻いたりしていたら、中にいるかも。',
    'テントウムシなどの天敵が食べてくれるよ。農家さんは、天敵も大切にしながら見回るんだ。',
  ] },
  CATERPILLAR: { name: 'ハマキムシ', group: 'pest', hint: '葉をくるっと巻いて、中で食べるよ。', pages: [
    'ガの幼虫だよ。葉をくるっと巻いて、その中にかくれるんだ。',
    '巻いた葉が目じるし。そっと開くと、中に幼虫がいることがあるよ。',
    'メスのにおいに似た成分を畑にただよわせて、オスがメスを見つけにくくする方法があるよ。',
  ] },
  LONGHORN: { name: 'カミキリムシ', group: 'pest', hint: '幼虫が、木の幹の中を食べるよ。', pages: [
    '長い触角がじまんの虫。幼虫は幹の中を食べて、木を弱らせることがあるよ。',
    '幹の根元に木くずが落ちていたら、中に幼虫がいるかもしれないよ。',
    '木くずの出ている穴をさがして、中の幼虫を退治するよ。早く見つけるのが大切なんだ。',
  ] },
  MITE: { name: 'ハダニ', group: 'pest', hint: 'とても小さくて、葉から汁を吸うよ。', pages: [
    'とても小さな、クモに近いなかま。葉のうらから汁を吸うよ。',
    '小さくて見つけにくいから、葉のうらをじっくり見よう。',
    'ハダニを食べる「カブリダニ」が味方。すみかになる下草を、短く刈りすぎない工夫があるよ。',
  ] },
  STINKBUG: { name: 'カメムシ', group: 'pest', hint: '実にくちをさして、汁を吸うよ。', pages: [
    '細長いくちを実にさして、汁を吸う虫だよ。',
    '汁を吸われた実は、そこがへこむことがあるよ。スギやヒノキの林から飛んでくるんだ。',
    '畑を網でおおって守る方法があるよ。林から飛んでくる数は、年によって大きく変わるんだ。',
  ] },
  MOTH: { name: 'アケビコノハ', group: 'pest', hint: '夜に来て、熟した実の汁を吸うよ。', pages: [
    '枯れ葉そっくりの羽をもつガ。夜に来て、熟した実の汁を吸うよ。',
    '日がしずむと飛んでくるよ。汁を吸われた実には、小さな穴があくんだ。',
    '明るいと実を吸いにくくなるから、夜に黄色い明かりをつける果樹園があるよ。',
  ] },
  BIRD: { name: 'カラス', group: 'other', pages: [
    'とてもかしこい鳥。りんごやぶどうなどの実を食べに来ることがあるよ。',
    '鳥による農作物の被害のうち、およそ半分はカラスによるものといわれているよ。',
    '畑の上に細い糸（テグス）を張り、横を網でふさいで入りにくくするよ。',
  ] },
  MOLD: { name: 'カビ', group: 'other', pages: [
    '虫ではないよ。りんごの病気には、カビが原因のものがあるんだ。',
    '「黒星病」もカビの病気。病気の葉が地面に落ちると、春に次の病気のもとになるよ。',
    '落ち葉を集めて畑の外へ運び出すと、病気のもとをへらせるんだ。',
  ] },
  SCORPION: { name: 'サソリ', group: 'other', pages: [
    'クモに近いなかま。このゲームでは、ふしぎな世界の敵として登場するよ。',
    '昆虫のあしは6本だけど、サソリのあしは8本。はさみは、あしとは別なんだ。',
    '紫外線という光を当てると、体が青緑色に光るんだって！',
  ] },
  SNOWBALL: { name: '雪玉', group: 'other', pages: [
    '雪国の冬のりんご畑には、たくさんの雪がつもるよ。',
    '木の上に雪がつもると、重みで枝が折れることがあるんだ。',
    '農家さんは、雪が新しくて軽いうちに、早めに枝から落とすよ。',
  ] },
  ICICLE: { name: 'つらら', group: 'other', pages: [
    'つららは、とけた雪の水が、落ちる前にまた凍ってできるよ。',
    '水が流れては凍るのをくり返して、下へ下へとのびていくんだ。',
    'とても寒い日は太く短く、少しあたたかい日は細く長くなりやすいよ。',
  ] },
  ICE: { name: '氷のかたまり', group: 'other', pages: [
    '寒さは、春にも強敵！ りんごの花は、霜がおりるほどの寒さに弱いんだ。',
    '花が咲くころは、木がいちばん低温に弱い時期だよ。',
    '寒い夜は「防霜ファン」という大きな扇風機で空気をまぜて、花を守るよ。',
  ] },
  bee: { name: 'ミツバチ', group: 'friend', hint: '花から花へ、花粉を運ぶよ。', pages: [
    '花から花へ花粉を運んで、実がなるのを手伝ってくれる味方だよ。',
    'りんごの花が咲く春に大かつやく！ 別の品種の花粉が届くと、実がなりやすいよ。',
    'りんご畑では「マメコバチ」というハチも働いているよ。農家さんは巣箱を用意して大切にするんだ。',
  ] },
  ladybug: { name: 'テントウムシ', group: 'friend', hint: 'アブラムシを、ぱくぱく食べるよ。', pages: [
    '葉の汁を吸うアブラムシを食べてくれる、畑の味方だよ。',
    'アブラムシのいる芽や葉をさがすと、近くで見つかるかも。',
    'ナナホシテントウは、幼虫のときも成虫になっても、アブラムシを食べるよ。',
  ] },
};
export const bugGroups = [
  ['friend', '🌱 畑の味方'], ['pest', '🔍 畑の害虫'], ['other', '❄️ 鳥・病気・寒さなど'],
] as const;
export const pageNames = ['どんな相手？', '見つけ方・とくちょう', 'もっとくわしく'] as const;
export const bugIds = Object.keys(bugEntries) as BugId[];

/** Number needed for each page. Friends visit only once in a stage. */
export const pageGoals = (id: BugId) => (bugEntries[id].group === 'friend' ? [1, 2, 4] : [1, 15, 40]);
export const pagesOpen = (book: BugBook, id: BugId) =>
  pageGoals(id).filter(goal => (book[id] ?? 0) >= goal).length;

export function meetBug(book: BugBook, id: BugId) {
  const next = { ...book, [id]: Math.min(99999, (book[id] ?? 0) + 1) };
  const pages = pagesOpen(next, id);
  const { name } = bugEntries[id];
  const news = pages === pagesOpen(book, id) ? undefined
    : pages === 1 ? `📖 図鑑に「${name}」を登録！`
      : pages === 2 ? `📖 「${name}」の新しいページ！` : `🏅 「${name}」のページがそろった！`;
  return { book: next, news };
}

export function validBugBook(value: unknown): value is BugBook {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && bugIds.every(id => {
      const n = (value as BugBook)[id];
      return n === undefined || (Number.isSafeInteger(n) && n > 0);
    });
}

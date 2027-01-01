// Short lines for Famurobo-kun and the bosses. In flight they share one narrow
// strip above the field, so each must stay within STRIP_LIMIT characters.
import type { GameStage } from './types';

export const STRIP_LIMIT = 20;
type Lines = { start: string; boss: string; tip: string; rage: string; defeat: string; cheer: string };

export const story: Record<GameStage, Lines> = {
  SPRING: {
    start: '花を守って、実を育てよう！', boss: 'あま〜い新芽は、わたしのものよ！', tip: 'しずくは横へよけよう！',
    rage: 'もう、おこったわよ！', defeat: 'ま、まいったわ〜！', cheer: 'りんごの花が守られたよ！',
  },
  SUMMER: {
    start: '実がぐんぐん育つ季節だね！', boss: 'この木はオレさまの基地だ！', tip: '種が落ちるすき間をさがそう！',
    rage: '大将の本気を見せてやる！', defeat: 'こ、こうさんだ〜！', cheer: 'みんなの木が元気になったね！',
  },
  AUTUMN: {
    start: 'いよいよ収穫だ！行こう！', boss: '食べごろの実、いただくカァ！', tip: '羽は下がってよけよう！',
    rage: 'まだまだ飛べるカァ！', defeat: 'カァ〜！出直してくるカァ！', cheer: 'おいしいりんごがいっぱいだ！',
  },
  FINAL: {
    start: '雪から木を守りに行こう！', boss: '畑をぜんぶ、雪でつつもう…', tip: '氷の輪のすき間をぬけよう！',
    rage: '吹雪よ、もっと強く！', defeat: 'とけていく…いい戦いだった…', cheer: '1年間、よくがんばったね！',
  },
  URA_SPRING: {
    start: 'ほたるの光がきれいだね！', boss: 'まぼろしの森へ、ようこそ。', tip: '花びらのすき間をねらおう！',
    rage: '夢の中で、まいなさい！', defeat: '夢から、さめてしまったわ…', cheer: 'ほたるもよろこんでいるよ！',
  },
  URA_SUMMER: {
    start: 'あついね！川に注目だよ！', boss: '砂の中から、とうじょうだ！', tip: 'はりは大きくよけよう！',
    rage: 'しっぽのはりが、うずくぜ！', defeat: '砂ばくに…帰るとするか…', cheer: 'ボクも冷たい水がほしいな！',
  },
  URA_AUTUMN: {
    start: '月の光が畑を照らしているよ！', boss: 'ホッホー、魔法を見せよう。', tip: '急降下したら左右へよけて！',
    rage: 'ホー！とっておきの魔法だ！', defeat: 'ホッホー、みごとじゃ！', cheer: '月もキミをほめているよ！',
  },
  URA_FINAL: {
    start: 'いよいよ大魔王の城だ！', boss: 'よく来たな、小さなドローンよ！', tip: '星、炎、隕石の順に来るよ！',
    rage: 'わが炎を受けてみよ！', defeat: 'りんごが…まぶしすぎる…！', cheer: '農園の平和を守りぬいたね！',
  },
  KING: {
    start: 'キミならぜったい勝てるよ！', boss: 'われこそ虫の王！勝負だ！', tip: '輪をぬけたら横へよけよう！',
    rage: '王の力は、これからだ！', defeat: 'おまえこそ、真の王者だ！', cheer: 'キミは農園のヒーローだ！',
  },
};
export const PINCH = 'ピンチ！回復アイテムを取ろう！';

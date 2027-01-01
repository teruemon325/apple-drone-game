import type { GameStage, DroneId, AppleVariety } from '../types';
import { recovery, type Difficulty } from '../balance';
import { apples, appleEffect, appleSprite, varieties } from '../apples';
import terubo from '../assets/characters/terubo.webp';
import { art } from '../seasonArt';
import { advice, GOLD_POINTS, pickupScoreMultiplier, names, seasonalItem, type Friend, type Item } from '../seasons';
import { goldenApple } from '../bossArt';
import { Coin } from './Coin';

export function ItemIcon({ item }: { item: Item | Friend }) {
  const icon = art[item];
  return typeof icon === 'string' ? <span>{icon}</span> : <img src={icon.src} alt="" className="inline-block size-[1.3em]" />;
}

export function PilotTip({ stage }: { stage: GameStage }) {
  return (
    <div className="flex gap-2 items-center bg-teal-50 border border-teal-200 rounded-xl p-2 text-[11px] sm:text-xs font-bold text-teal-950">
      <img src={terubo} alt="ファムロボくん" className="size-12 shrink-0" />
      <div>
        <p className="text-teal-700 font-extrabold">ファムロボくんのひとこと</p>
        {advice[stage]}
        {(stage === 'SPRING' || stage === 'SUMMER') && (
          <div className="flex items-center gap-x-2 flex-wrap mt-1">
            {stage === 'SPRING' && <span className="whitespace-nowrap"><span className="text-lg"><ItemIcon item="bee" /></span> ＋800点</span>}
            <span className="whitespace-nowrap"><span className="text-lg"><ItemIcon item="ladybug" /></span> ふれると最大3体退治</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function SeasonGuide({ stage, difficulty }: { stage: GameStage; difficulty: Difficulty }) {
  const river = seasonalItem(stage, 'PEACH', 0);
  const supplies: Item[] = stage === 'SPRING' ? ['pollen', 'water', 'sun'] :
    stage === 'SUMMER' ? ['nutrients', 'water', 'sun'] :
    stage === 'FINAL' || stage === 'KING' ? ['energy', 'repair'] : [];
  const fruit = varieties.filter(id => !seasonalItem(stage, id, 1));
  const power = seasonalItem(stage, 'ORIN', 0);
  return (
    <div className="text-[11px] text-slate-800 font-bold">
      <div className="flex items-center justify-between gap-1 mb-1">
        <span>農園コイン</span>
        <span>1こで1枚 ・ {supplies.length ? <><Coin /> を拾うと</> : '黄金のりんごは'}5枚</span>
      </div>
      <div className={'grid gap-1 text-center ' + (stage === 'KING' ? 'grid-cols-2' : 'grid-cols-3')}>
        {supplies.map(item => (
          <div key={item} className="bg-emerald-50 rounded-xl py-1">
            <div className="text-xl"><ItemIcon item={item} /></div>
            {names[item]}
            <div className="text-emerald-800">{item === power ? 'パワーUP' : '元気回復'}</div>
          </div>
        ))}
        {fruit.map(id => (
          <div key={id} className="bg-rose-50 rounded-xl py-1">
            <img className="size-7 mx-auto" src={appleSprite(id).src} alt="" />
            {apples[id].name}{stage === 'SUMMER' && '（後半）'}
            <div className="text-rose-800">{appleEffect(id, difficulty)}</div>
          </div>
        ))}
        {stage !== 'KING' && (
          <div className={'bg-sky-50 rounded-xl py-1 ' + (stage === 'SPRING' ? 'col-span-3 flex items-center justify-center gap-2' : stage === 'SUMMER' ? 'col-span-2' : '')}>
            <div className="text-xl">{river ? <ItemIcon item={river} /> : '🍑'}</div>
            {stage === 'SPRING' ? '川を流れる桜の宝箱' : '川の' + (river ? names[river] : '桃')}
            <div className="text-sky-800">スピードUP</div>
          </div>
        )}
      </div>
    </div>
  );
}

function isVariety(id: AppleVariety | Item): id is AppleVariety {
  return Object.hasOwn(apples, id);
}

// Use the same skins and recovery profiles as the falling items. Several
// varieties can share one icon (sunlight or a repair kit) with different HP.
export function PickupGuide({ stage, difficulty, drone, rush, powerHint }: {
  stage: GameStage;
  difficulty: Difficulty;
  drone: DroneId;
  rush: boolean;
  powerHint: string;
}) {
  const power = seasonalItem(stage, 'ORIN', 0);
  const river = seasonalItem(stage, 'PEACH', 0);
  const healing = new Map<Item | AppleVariety, number[]>();
  for (const id of varieties) {
    if (id === 'ORIN') continue;
    // Late summer replaces some sunlight with real Tsugaru apples.
    for (const progress of stage === 'SUMMER' && !rush ? [0, 1] : [1]) {
      const key = seasonalItem(stage, id, progress) ?? id;
      const amounts = healing.get(key) ?? [];
      amounts.push(recovery(apples[id].hp, difficulty));
      healing.set(key, amounts);
    }
  }
  const showGold = !seasonalItem(stage, 'GOLD', 1);
  return (
    <section className="pickup-guide font-bold text-slate-900">
      <h3 className="mb-1.5 text-sm text-emerald-900">アイテムの効果</h3>
      <ul className="pickup-list grid grid-cols-2 gap-1.5">
        {[...healing].map(([id, amounts]) => {
          const lo = Math.min(...amounts);
          const hi = Math.max(...amounts);
          return (
            <li key={id} className="bg-emerald-50 text-emerald-800">
              {isVariety(id) ? <img src={appleSprite(id).src} alt="" /> : <ItemIcon item={id} />}
              <div>
                <strong>{isVariety(id) ? apples[id].name : names[id]}{stage === 'SUMMER' && id === 'TSUGARU' && !rush && '（後半）'}</strong>
                元気＋{lo}{hi !== lo && '〜' + hi}
              </div>
            </li>
          );
        })}
        <li className="bg-orange-50 text-orange-800">
          {power ? <ItemIcon item={power} /> : <img src={appleSprite('ORIN').src} alt="" />}
          <div><strong>{power ? names[power] : apples.ORIN.name}</strong>パワー＋1</div>
        </li>
        {!rush && stage !== 'KING' && (
          <li className="bg-sky-50 text-sky-800">
            {river ? <ItemIcon item={river} /> : <span className="rotate-180">🍑</span>}
            <div><strong>{river ? names[river] : '桃'}</strong>移動速度UP</div>
          </li>
        )}
        {showGold && (
          <li className="bg-amber-50 text-amber-900">
            <img src={goldenApple.src} alt="" />
            <div><strong>黄金のりんご</strong>＋{(GOLD_POINTS * pickupScoreMultiplier(drone)).toLocaleString()}点</div>
          </li>
        )}
      </ul>
      <p className="mt-2 text-xs text-slate-700">{power ? names[power] : apples.ORIN.name}を{powerHint}</p>
      {drone === 'BLOOM' && <p className="text-xs text-emerald-800">ブルーム機はどのアイテムでもさらに元気＋4！</p>}
    </section>
  );
}

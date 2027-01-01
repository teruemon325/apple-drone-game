import type { Difficulty } from '../balance';
import { apples, appleEffect, appleSprite, varieties, type Harvest } from '../apples';

export function AppleBook({ harvest, difficulty }: { harvest: Harvest; difficulty: Difficulty }) {
  const found = varieties.filter((id) => harvest[id]).length;
  return (
    <section>
      <header className="rounded-xl bg-gradient-to-br from-rose-700 to-orange-600 p-3 text-white">
        <div className="flex items-center justify-between text-sm font-extrabold">
          <h3>りんご図鑑</h3>
          <span>
            {found} / {varieties.length} 品種
          </span>
        </div>
        <div className="flex justify-between my-2 px-1">
          {varieties.map((id) => (
            <img
              key={id}
              src={appleSprite(id).src}
              alt={apples[id].name}
              className={'size-9 sm:size-12 ' + (harvest[id] ? 'drop-shadow' : 'grayscale opacity-50')}
            />
          ))}
        </div>
        <p className="text-xs font-bold">
          {found === varieties.length
            ? '全品種を収穫したよ！ おめでとう！'
            : '秋とうらで全5品種、夏の後半は「つがる」を探そう！'}
        </p>
      </header>
      <div className="space-y-2 mt-2">
        {varieties.map((id) => {
          const a = apples[id],
            count = harvest[id] || 0;
          return (
            <article
              key={id}
              className={
                'p-2 border rounded-xl flex gap-2 items-start ' +
                (count ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200')
              }
            >
              <img src={appleSprite(id).src} className="size-11 sm:size-14 shrink-0" alt="" />
              <div className="flex-1 text-[11px] sm:text-xs font-bold text-slate-700">
                <div className="flex flex-wrap justify-between items-center gap-1">
                  <h4 className="text-sm font-extrabold text-slate-900">{a.name}</h4>
                  <span className={count ? 'text-emerald-700' : 'text-slate-500'}>
                    {count ? count + 'こ収穫' : '未収穫'}
                  </span>
                </div>
                <p className="text-rose-700">
                  {appleEffect(id, difficulty)} ・ {a.points.toLocaleString()}点{id === 'ORIN' ? '〜' : ''}
                </p>
                <p className="mt-1 leading-relaxed">{count ? a.fact : 'このりんごを見つけよう！'}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

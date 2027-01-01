import { Check, LockKeyhole } from 'lucide-react';
import type { Badge } from '../missions';

const groups: [string, (b: Badge) => boolean][] = [
  ['農園ミッション', b => !b.boss && !b.area],
  ['ボスをたおして集めよう', b => !!b.boss],
  ['やりこみミッション', b => b.area === 'flight'],
  ['腕だめし', b => b.area === 'mode'],
  ['農園と学び', b => b.area === 'farm'],
];

export function BadgeBook({ badges }: { badges: Badge[] }) {
  const count = badges.filter((b) => b.earned).length;
  return (
    <section className="text-slate-800">
      <div className="rounded-xl bg-gradient-to-br from-emerald-800 to-teal-700 p-3 text-white shadow-sm">
        <div className="flex items-center justify-between gap-1 font-extrabold">
          <h3 className="text-sm sm:text-base">ミッションと実績</h3>
          <span className="tabular-nums text-amber-200">
            🏅 {count} / {badges.length}
          </span>
        </div>
        <div className="h-2 mt-1 bg-black/25 rounded-full overflow-hidden">
          <div className="h-full bg-amber-300" style={{ width: (count / badges.length) * 100 + '%' }} />
        </div>
        <p className="mt-2 text-[11px] font-bold leading-snug">
          {count === badges.length
            ? '全バッジを集めたよ！ おめでとう！'
            : '何度遊んでも記録は続くよ。コンボは自己ベストに挑戦！'}
        </p>
      </div>
      {groups.map(([name, inGroup]) => (
        <div key={name}>
          <h4 className="flex justify-between text-xs font-extrabold text-emerald-900 mt-3 mb-1.5">
            {name} <span className="tabular-nums">{badges.filter(b => inGroup(b) && b.earned).length} / {badges.filter(inGroup).length}</span>
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {badges.filter(inGroup).map((b) => (
              <div
                key={b.title}
                className={
                  'flex items-center gap-2 p-2 border rounded-xl ' +
                  (b.earned ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200')
                }
              >
                <div
                  aria-hidden="true"
                  className={
                    'grid place-items-center size-10 shrink-0 rounded-full border-[3px] text-xl ' +
                    (b.earned
                      ? 'bg-amber-100 border-amber-400 shadow-sm'
                      : 'bg-slate-100 border-slate-200 grayscale opacity-60')
                  }
                >
                  {b.boss ? <img src={b.icon} alt="" /> : b.icon}
                </div>
                <div className="flex-1 min-w-0 text-[11px] leading-snug font-bold">
                  <div className="flex justify-between items-center">
                    <strong className="text-xs">{b.title}</strong>
                    {b.earned ? (
                      <Check className="text-emerald-700" size={15} />
                    ) : (
                      <LockKeyhole className="text-slate-500" size={12} />
                    )}
                  </div>
                  <p className="text-slate-600">{b.task}</p>
                  {b.earned ? (
                    <span className="text-emerald-700">獲得済み</span>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-600 tabular-nums">
                      <div className="flex-1 rounded-full bg-slate-200 h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full"
                          style={{ width: (b.progress / b.goal) * 100 + '%' }}
                        />
                      </div>
                      {b.progress} / {b.goal}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

import { bugEntries, bugGroups, bugIds, pageGoals, pageNames, pagesOpen, type BugBook, type BugId } from '../bugBook';
import { isUraStage, STAGE_BRIEFING, STAGES_JP } from '../stageData';
import type { GameStage } from '../types';
import { bugSource } from './schoolParts';

function whereToMeet(id: BugId) {
  if (id === 'bee') return '春のステージの前半に飛んでくるよ。ドローンでふれよう！';
  if (id === 'ladybug') return '春と夏のステージの後半に飛んでくるよ。ドローンでふれよう！';
  const stages = (Object.keys(STAGE_BRIEFING) as GameStage[])
    .filter(stage => STAGE_BRIEFING[stage].enemies.some(enemy => enemy.kind === id));
  const normal = stages.filter(stage => !isUraStage(stage));
  return normal.length ? `「${normal.map(stage => STAGES_JP[stage]).join('」「')}」に登場。たおすと登録！`
    : 'うらステージに登場。たおすと登録！';
}

export function BugBookPage({ book }: { book: BugBook }) {
  const found = bugIds.filter(id => pagesOpen(book, id)).length;
  const full = bugIds.filter(id => pagesOpen(book, id) === 3).length;
  return (
    <section>
      <header className="rounded-xl bg-gradient-to-br from-emerald-800 to-teal-600 p-3 text-white">
        <div className="flex items-center justify-between text-sm font-extrabold">
          <h3>虫と敵の図鑑</h3>
          <span>{found} / {bugIds.length}　🏅 {full}</span>
        </div>
        <p className="mt-1">
          {full === bugIds.length ? 'ぜんぶのページがそろったよ！ キミは虫はかせだ！'
            : 'たくさん出会うと、ページがふえるよ。りんご教室のヒントにもなるんだ！'}
        </p>
      </header>
      {bugGroups.map(([group, title]) => (
        <div key={group} className="mt-3 space-y-2">
          <h4 className="text-sm text-emerald-900">{title}</h4>
          {bugIds.filter(id => bugEntries[id].group === group).map(id => {
            const entry = bugEntries[id];
            const count = book[id] ?? 0;
            const open = pagesOpen(book, id);
            const goal = pageGoals(id)[open];
            return (
              <article key={id} className={'flex items-start gap-2 rounded-xl border p-2 '
                + (open === 3 ? 'border-amber-400 bg-amber-50' : open ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50')}>
                <img src={bugSource(id)} alt="" className={'size-12 shrink-0 object-contain sm:size-14 ' + (open ? '' : 'brightness-0 opacity-30')} />
                <div className="min-w-0 flex-1 leading-relaxed">
                  <div className="flex flex-wrap items-center justify-between gap-x-2">
                    <h5 className="text-sm font-extrabold text-slate-900">{open ? entry.name : '？？？'}{open === 3 && ' 🏅'}</h5>
                    {count > 0 && <span className="text-emerald-800">{count.toLocaleString()}{group === 'friend' ? '回出会った' : '体たおした'}</span>}
                  </div>
                  {!open && <p>{whereToMeet(id)}</p>}
                  {entry.pages.slice(0, open).map((text, i) => (
                    <p key={pageNames[i]} className="mt-1"><b className="block text-[11px] text-teal-800">{pageNames[i]}</b>{text}</p>
                  ))}
                  {open > 0 && goal && (
                    <div className="mt-1.5 text-[11px] text-stone-600">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white">
                        <div className="h-full bg-emerald-500" style={{ width: `${Math.round(count / goal * 100)}%` }} />
                      </div>
                      あと{goal - count}{group === 'friend' ? '回' : '体'}で、次のページ
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}

import { Coin } from './Coin';
import { useEffect, useState } from 'react';
import type { BugBook } from '../bugBook';
import type { Grade, SchoolRecord } from '../school';
import type { AppleVariety } from '../types';
import { AppleLesson, SchoolShelf } from './AppleSchool';
import { Apple, Award, Check, ChevronRight, Flower2, LockKeyhole, Pencil, Sprout, X } from 'lucide-react';
import { FARM_NAME_LIMIT, farmNameLength, validFarmName, farmSteps, type FarmTitle } from '../farm';
import { soundManager } from '../sound';
import { FarmScene } from './FarmScene';
import { DecorPage, type DecorProps } from './DecorPage';

type Summary = { name: string; level: number; title: string; fresh: number };
export function FarmEntry({
  name,
  level,
  title,
  fresh,
  decor,
  onOpen,
  disabled,
}: Summary & Pick<DecorProps, 'decor'> & { onOpen: () => void; disabled: boolean }) {
  return (
    <button
      className="farm-entry"
      type="button"
      onClick={onOpen}
      disabled={disabled}
      aria-haspopup="dialog"
    >
      <FarmScene level={level} decor={decor} />
      <span className="min-w-0 text-left leading-tight">
        <span className="block text-[13px]">
          農園・称号{' '}
          {fresh > 0 && (
            <span className="bg-rose-600 rounded-md text-white px-1 text-[11px]">新着 {fresh}</span>
          )}
        </span>
        {name && <bdi className="block truncate text-[11px] text-emerald-950">{name}</bdi>}
        <span className="block truncate text-[11px] text-emerald-800">
          {farmSteps[level].name} ・ {title}
        </span>
      </span>
      {!disabled && <ChevronRight className="ml-auto shrink-0" />}
    </button>
  );
}

type Props = DecorProps & {
  start: 'farm' | 'school';
  seeSchool: () => void;
  name: string;
  rename: (value: string) => void;
  level: number;
  balance: number;
  titles: FarmTitle[];
  active: string;
  unread: string[];
  close: () => void;
  grow: () => void;
  equip: (id: string) => void;
  markSeen: () => void;
  school: SchoolRecord;
  bugBook: BugBook;
  finishLesson: (id: AppleVariety, result: Grade) => number;
};

function NameEditor({ name, rename, cancel }: Pick<Props, 'name' | 'rename'> & { cancel: () => void }) {
  const [draft, setDraft] = useState(name);
  const value = draft.trim();
  const length = farmNameLength(value);
  const valid = validFarmName(value);
  return (
    <form
      className="h-full overflow-y-auto p-4 bg-emerald-50"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          if (!event.nativeEvent.isComposing) cancel();
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) rename(value);
      }}
    >
      <div className="max-w-sm mx-auto space-y-3">
        <label htmlFor="farm-name" className="flex justify-between items-center text-emerald-900">
          農園の名前{' '}
          <span className={length > FARM_NAME_LIMIT ? 'text-rose-700' : ''}>
            {length} / {FARM_NAME_LIMIT}
          </span>
        </label>
        <input
          autoFocus
          id="farm-name"
          type="text"
          value={draft}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="例　青空りんご農園"
          aria-describedby="name-help"
          className="w-full min-h-12 rounded-xl border-2 border-emerald-600 bg-white px-3 select-text text-base"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)
            )
              event.stopPropagation();
          }}
        />
        <p id="name-help" className="text-xs leading-relaxed text-stone-600">
          1〜{FARM_NAME_LIMIT}文字。ホーム画面と認定証に表示されるよ。あとから何度でも変更できるよ。
        </p>
        {draft && !valid && (
          <p role="alert" className="text-xs text-rose-700">
            {length > FARM_NAME_LIMIT ? '12文字以内にしてね。' : '名前を入力してね。'}
          </p>
        )}
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            className="flex-1 rounded-xl bg-white border border-stone-300"
            onClick={cancel}
          >
            やめる
          </button>
          <button type="submit" disabled={!valid} className="farm-action flex-1">
            保存する
          </button>
        </div>
        {name && (
          <button
            type="button"
            className="w-full min-h-11 text-sm underline text-emerald-900"
            onClick={() => rename('')}
          >
            最初の名前に戻す
          </button>
        )}
      </div>
    </form>
  );
}

export function MyFarm({
  start,
  seeSchool,
  name,
  rename,
  level,
  balance,
  titles,
  active,
  unread,
  close,
  grow,
  equip,
  markSeen,
  school,
  bugBook,
  finishLesson,
  decor,
  setDecor,
  buyDecor,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [page, setPage] = useState<'farm' | 'school' | 'titles' | 'decor'>(start);
  useEffect(() => { if (page === 'school') seeSchool(); }, [page]);
  const showTitles = page === 'titles';
  const [lesson, setLesson] = useState<AppleVariety | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [newIds, setNewIds] = useState<string[]>([]);
  const step = farmSteps[level],
    next = farmSteps[level + 1];
  const current = titles.find((t) => t.id === active)!;
  const earned = titles.filter((t) => t.earned);
  function tab(target: typeof page) {
    setConfirm(false);
    if (target === 'titles' && !showTitles) {
      setNewIds(unread);
      markSeen();
    }
    setPage(target);
    soundManager.playButtonClick();
  }
  const decorate = (
    <button type="button" className="decor-tool shrink-0 px-2.5" onClick={() => tab('decor')}>
      <Flower2 size={17} />
      飾り付け
    </button>
  );
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={page === 'school' ? 'りんご教室' : '自分の農園'}
      className="absolute inset-0 z-40 flex flex-col bg-[#fff9e9] font-bold text-stone-800"
    >
      {lesson ? (
        <AppleLesson variety={lesson} grown={!!school[lesson]} bugBook={bugBook} finish={finishLesson}
          close={() => { setLesson(null); soundManager.playButtonClick(); }} />
      ) : editing ? (
        <NameEditor
          name={name}
          cancel={() => setEditing(false)}
          rename={(value) => {
            rename(value);
            setEditing(false);
            soundManager.playButtonClick();
          }}
        />
      ) : (
        <>
          <header className="flex justify-between items-center pl-3 pr-1 shrink-0 bg-emerald-800 text-white">
            <button
              type="button"
              aria-label="農園の名前を変更"
              onClick={() => {
                setConfirm(false);
                setEditing(true);
              }}
              className="min-w-0 min-h-11 flex items-center gap-1 pr-2 text-sm font-extrabold"
            >
              <bdi className="truncate">{name || '自分の農園'}</bdi>
              <span className="flex items-center gap-1 px-1.5 py-1 text-[11px] bg-white/20 rounded-lg shrink-0">
                <Pencil size={13} />
                {name ? '変更' : '名前'}
              </span>
            </button>
            <span className="ml-auto shrink-0 rounded-full bg-black/20 px-2 py-1 text-xs">
              <Coin /> {balance.toLocaleString()}
            </span>
            <button
              autoFocus
              aria-label="農園を閉じる"
              className="size-11 shrink-0 grid place-items-center"
              onClick={close}
            >
              <X />
            </button>
          </header>
          {page !== 'decor' && <nav className="flex gap-1 p-2 shrink-0 bg-white border-b border-amber-200">
            <button className="farm-tab" aria-pressed={page === 'farm'} onClick={() => tab('farm')}>
              <Sprout size={17} />
              農園
            </button>
            <button className="farm-tab" aria-pressed={page === 'school'} onClick={() => tab('school')}>
              <Apple size={17} />
              りんご教室
            </button>
            <button className="farm-tab" aria-pressed={showTitles} onClick={() => tab('titles')}>
              <Award size={17} />
              称号 {earned.length}/{titles.length}
              {unread.length > 0 && (
                <span className="bg-rose-600 text-white rounded-full px-1.5 text-[11px]">新着</span>
              )}
            </button>
          </nav>}
          {page === 'decor' ? (
            <DecorPage level={level} balance={balance} decor={decor} setDecor={setDecor} buyDecor={buyDecor} close={() => tab('farm')} />
          ) : page === 'school' ? (
            <SchoolShelf record={school} start={id => { soundManager.playButtonClick(); setLesson(id); }} />
          ) : showTitles ? (
            <div key="titles" className="min-h-0 flex-1 overflow-y-auto p-2 space-y-1.5">
              <p role="status" className="font-extrabold text-center text-sm text-indigo-950">
                使用中の称号「<ruby>{current.name}<rt className="text-[9px]">{current.reading}</rt></ruby>」
              </p>
              <p className="text-center text-xs text-stone-600">
                獲得した称号を選ぶと、ホームと認定証に表示されるよ。
              </p>
              {titles.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  disabled={!t.earned}
                  aria-pressed={t.id === active}
                  onClick={() => equip(t.id)}
                  className="farm-title"
                >
                  {t.earned ? (
                    <Award size={24} className="text-amber-600 shrink-0" />
                  ) : (
                    <LockKeyhole size={20} className="shrink-0" />
                  )}
                  <span className="flex-1 text-left">
                    <span className="block text-sm font-extrabold">
                      <ruby>{t.name}<rt className="text-[9px]">{t.reading}</rt></ruby> {newIds.includes(t.id) && <small className="text-rose-700">新着</small>}
                    </span>
                    <span className="text-[11px] text-stone-600">{t.task}</span>
                  </span>
                  <span className="text-xs whitespace-nowrap">
                    {t.id === active ? (
                      <span className="flex items-center gap-0.5 text-emerald-800">
                        <Check size={15} />
                        使用中
                      </span>
                    ) : t.earned ? (
                      '選ぶ'
                    ) : (
                      t.progress + '/' + t.goal
                    )}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <div key="farm" className="farm-view min-h-0 flex-1 overflow-y-auto">
                <div className="farm-layout">
                  <div className="overflow-hidden rounded-2xl border-2 border-white shadow-sm">
                    <FarmScene key={level} level={level} decor={decor} />
                  </div>
                  <div className="space-y-2 text-center">
                    <h3 className="text-emerald-900 text-lg font-extrabold" aria-live="polite">
                      第{level + 1}段階 ・ {step.name}
                    </h3>
                    <ol className="grid grid-cols-4 gap-x-1 gap-y-1.5">
                      {farmSteps.map((s, i) => (
                        <li
                          key={s.name}
                          aria-current={level === i ? 'step' : undefined}
                          className={
                            'text-[11px] border-t-[3px] leading-tight pt-0.5 ' +
                            (level === i
                              ? 'border-orange-500 text-orange-800'
                              : level > i
                                ? 'border-emerald-500 text-emerald-800'
                                : 'border-stone-300 text-stone-500')
                          }
                        >
                          {s.name}
                        </li>
                      ))}
                    </ol>
                    <p className="text-xs leading-relaxed">{step.story}</p>
                  </div>
                </div>
              </div>
              <footer className="shrink-0 text-center bg-white border-t border-amber-200 p-2 text-xs space-y-1.5">
                {!next ? (
                  <div className="flex gap-2">
                    {decorate}
                    <button className="farm-action" onClick={() => tab('titles')}>
                      「林檎王」獲得！ 称号へ
                    </button>
                  </div>
                ) : confirm ? (
                  <>
                    <p>
                      <Coin /> {next.cost}枚を使って「{next.name}」に進む？ 残り {balance - next.cost}枚
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirm(false)}
                        className="flex-1 rounded-xl bg-stone-100"
                      >
                        やめる
                      </button>
                      <button
                        className="farm-action flex-1"
                        onClick={() => {
                          setConfirm(false);
                          grow();
                        }}
                      >
                        決定する
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-stone-600">
                      {balance >= next.cost
                        ? 'ショップと共通の農園コインを使うよ。'
                        : '出動して農園コインをあと' + (next.cost - balance) + '枚集めよう！'}
                    </p>
                    <div className="flex gap-2">
                      {decorate}
                      <button
                        className="farm-action"
                        disabled={balance < next.cost}
                        onClick={() => setConfirm(true)}
                      >
                        {step.action} <span className="whitespace-nowrap"><Coin /> {next.cost}</span>
                      </button>
                    </div>
                  </>
                )}
              </footer>
            </>
          )}
        </>
      )}
    </div>
  );
}

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, Check, FlipHorizontal2, PackageOpen } from 'lucide-react';
import { changeDecor, decorations, decorAt, DECOR_LIMIT, freeSpot, type Decor, type DecorId } from '../decor';
import { soundManager } from '../sound';
import { Coin } from './Coin';
import { DecorIcon, Decorations } from './DecorArt';
import { FarmScene } from './FarmScene';

export type DecorProps = {
  decor: Decor[];
  setDecor: (items: Decor[]) => void;
  /** Returns false when the coins are short. */
  buyDecor: (id: DecorId) => boolean;
};

const arrows: Record<string, [number, number]> = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] };

export function DecorPage({ level, balance, decor, setDecor, buyDecor, close }: DecorProps & {
  level: number; balance: number; close: () => void;
}) {
  const [selected, setSelected] = useState(-1);
  const [picked, setPicked] = useState<DecorId | null>(null);
  // Only the finished move is saved, not every step of the finger.
  const [moving, setMoving] = useState<{ x: number; y: number } | null>(null);
  const grab = useRef<{ id: number; index: number; dx: number; dy: number } | null>(null);
  const shown = moving && selected >= 0 ? changeDecor(decor, selected, moving) : decor;
  const item = decor[selected];
  const kind = decorations.find(d => d.id === (item?.id ?? picked));
  const own = decor.filter(d => d.id === kind?.id);
  const stored = decor.findIndex(d => d.id === kind?.id && !d.out);

  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - box.left) * 400 / box.width, y: (event.clientY - box.top) * 200 / box.height };
  };
  const down = (event: PointerEvent<HTMLElement>) => {
    if (grab.current) return;
    const p = point(event);
    const index = decorAt(decor, p.x, p.y);
    setSelected(index);
    setPicked(null);
    if (index < 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = { id: event.pointerId, index, dx: decor[index].x - p.x, dy: decor[index].y - p.y };
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const held = grab.current;
    if (held?.id !== event.pointerId) return;
    const p = point(event);
    setMoving({ x: p.x + held.dx, y: p.y + held.dy });
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    const held = grab.current;
    if (held?.id !== event.pointerId) return;
    grab.current = null;
    if (moving) setDecor(changeDecor(decor, held.index, moving));
    setMoving(null);
  };
  const nudge = (event: KeyboardEvent) => {
    const step = arrows[event.key];
    if (!step || !item) return;
    event.preventDefault();
    setDecor(changeDecor(decor, selected, { x: item.x + step[0], y: item.y + step[1] }));
  };
  const change = (next: Partial<Decor>) => {
    soundManager.playButtonClick();
    setDecor(changeDecor(decor, selected, next));
  };

  return (
    <div className="decor-page min-h-0 flex-1">
      <div className="decor-body">
        <div className="decor-stage" role="application" tabIndex={0} aria-label="農園。飾りを選んで動かせます"
          onPointerDown={down} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onKeyDown={nudge}>
          <FarmScene level={level} />
          <svg viewBox="0 0 400 200" aria-hidden="true"><Decorations items={shown} selected={selected} /></svg>
        </div>
        <div className="decor-side">
          <div className="decor-shelf">
            {decorations.map(d => {
              const mine = decor.filter(x => x.id === d.id);
              return (
                <button key={d.id} type="button" className="decor-card" aria-pressed={kind?.id === d.id}
                  onClick={() => { soundManager.playButtonClick(); setSelected(-1); setPicked(d.id); }}>
                  <DecorIcon id={d.id} />
                  <span className="block leading-tight">{d.name}</span>
                  <span className="block whitespace-nowrap text-stone-600">
                    {mine.length < DECOR_LIMIT && <><Coin />{d.cost}</>}
                    {mine.length > 0 && <b className="ml-1 text-emerald-800">{mine.length}/{DECOR_LIMIT}こ</b>}
                  </span>
                </button>
              );
            })}
          </div>
          <footer className="shrink-0 space-y-1.5 border-t border-amber-200 bg-white p-2 text-center text-xs" aria-live="polite">
            {item ? (
              <>
                <p>「{kind?.name}」を、指で好きな場所へ動かしてね。</p>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="decor-tool" onClick={() => change({ flip: !item.flip })}><FlipHorizontal2 size={16} />向き</button>
                  <button type="button" className="decor-tool" onClick={() => { change({ out: false }); setSelected(-1); setPicked(item.id); }}><PackageOpen size={16} />しまう</button>
                  <button type="button" className="decor-tool decor-done" onClick={() => { soundManager.playButtonClick(); setSelected(-1); setPicked(null); }}><Check size={16} />できた</button>
                </div>
              </>
            ) : kind ? (
              <>
                <p>{kind.note}</p>
                <div className="flex gap-1.5">
                  <button type="button" aria-label="選ぶのをやめる" className="decor-tool w-11 shrink-0" onClick={() => { soundManager.playButtonClick(); setPicked(null); }}><ArrowLeft size={16} /></button>
                  {stored >= 0 && (
                    <button type="button" className="decor-tool flex-1" onClick={() => {
                      soundManager.playButtonClick();
                      setDecor(changeDecor(decor, stored, { ...freeSpot(decor), out: true }));
                      setSelected(stored);
                    }}>しまった物を出す</button>
                  )}
                  <button type="button" className="farm-action flex-1" disabled={own.length >= DECOR_LIMIT || balance < kind.cost}
                    onClick={() => { if (buyDecor(kind.id)) { soundManager.playShopBuy(); setSelected(decor.length); } }}>
                    {own.length >= DECOR_LIMIT ? `${DECOR_LIMIT}こまで持てるよ`
                      : balance < kind.cost ? <>あと<Coin />{kind.cost - balance}枚</>
                        : <>買って置く <Coin />{kind.cost}枚</>}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>{decor.some(d => d.out) ? '農園の飾りにさわると、動かせるよ。' : '飾りを選んで、自分だけの農園を作ろう！'}</p>
                <button type="button" className="decor-tool w-full" onClick={close}><ArrowLeft size={16} />農園にもどる</button>
              </>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}

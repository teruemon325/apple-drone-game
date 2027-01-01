import { usePlayerStorage } from '../playerContext';
import { type FC, useState } from 'react';
import { motion } from 'motion/react';
import { Apple, Drone, Pointer } from 'lucide-react';

const HIDE_GUIDE_KEY = 'apple_catch_hide_touch_guide_v2';

export function shouldShowTouchGuide(storage: ReturnType<typeof usePlayerStorage>) {
  if (!navigator.maxTouchPoints && !window.matchMedia('(any-pointer: coarse)').matches) return false;
  try {
    return storage.getItem(HIDE_GUIDE_KEY) !== 'true';
  } catch {
    return true;
  }
}

export const TouchGuide: FC<{ onClose: () => void }> = ({ onClose }) => {
  const storage = usePlayerStorage();
  const [hideNextTime, setHideNextTime] = useState(false);

  function dismiss() {
    if (hideNextTime) {
      try {
        storage.setItem(HIDE_GUIDE_KEY, 'true');
      } catch {
        // Closing the guide still works when Safari blocks storage.
      }
    }
    onClose();
  }

  return (
    <motion.section
      aria-labelledby="touch-guide-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="touch-guide absolute inset-0 overflow-y-auto bg-gradient-to-b from-sky-100 to-emerald-50 text-center text-emerald-950 font-bold"
    >
      <div className="touch-demo relative overflow-hidden rounded-2xl border-2 border-white shadow-sm" aria-hidden="true">
        <div className="absolute inset-y-0 left-0 w-[11%] bg-gradient-to-r from-sky-600 to-sky-400 border-r-2 border-sky-200/70" />
        <Apple className="absolute left-[15%] bottom-[12%] text-white fill-rose-500" size={20} />
        <Apple className="absolute right-[4%] top-[22%] text-white fill-rose-500" size={17} />
        <div className="touch-demo-motion absolute inset-0 flex flex-col items-center">
          <Drone className="absolute top-[15%] h-[32%] w-auto text-white fill-red-500 drop-shadow-md" strokeWidth={1.8} />
          <Pointer className="absolute bottom-[11%] left-[50%] h-[32%] w-auto text-emerald-950 fill-white drop-shadow-md" />
        </div>
      </div>
      <div className="touch-guide-copy">
        <h2 id="touch-guide-title" className="text-emerald-800 font-extrabold">画面のどこでもOK！</h2>
        <p>ドローンから少し離れたところを<br />指でなぞってみよう。<br />指を動かした分だけ飛ぶよ！</p>
        <label className="inline-flex min-h-11 items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" className="size-5 accent-emerald-600" checked={hideNextTime}
            onChange={e => setHideNextTime(e.target.checked)} />
          次から表示しない
        </label>
        <button type="button" className="child-button block mx-auto" onClick={dismiss}>わかった！</button>
      </div>
    </motion.section>
  );
};

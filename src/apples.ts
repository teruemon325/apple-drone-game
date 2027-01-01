import { usePlayerStorage } from './playerContext';
import { recovery, type Difficulty } from './balance';
import { useState, useCallback, useEffect } from 'react';
import type { AppleVariety } from './types';

type Variety = {
  name: string;
  skin: string;
  shade: string;
  highlight: string;
  hp: number;
  points: number;
  fact: string;
};
export const apples: Record<AppleVariety, Variety> = {
  FUJI: {
    name: 'ふじ',
    skin: '#ff3030',
    shade: '#990b28',
    highlight: '#ffba71',
    hp: 16,
    points: 500,
    fact: '青森県で生まれた品種。歯ごたえがよく、甘みと酸味のバランスがいいよ。',
  },
  ORIN: {
    name: '王林',
    skin: '#a1d72e',
    shade: '#377b17',
    highlight: '#faff8e',
    hp: 0,
    points: 500,
    fact: '福島県で生まれた、香りのよい青りんご。皮に小さな茶色い点があるよ。',
  },
  TSUGARU: {
    name: 'つがる',
    skin: '#ff8041',
    shade: '#d53236',
    highlight: '#ffec87',
    hp: 12,
    points: 700,
    fact: '夏の終わりごろから収穫が始まるよ。果汁が多く、酸味はひかえめ。',
  },
  JONAGOLD: {
    name: 'ジョナゴールド',
    skin: '#ed2960',
    shade: '#8e113e',
    highlight: '#ffcb56',
    hp: 8,
    points: 900,
    fact: 'アメリカ生まれ。さわやかな酸味があり、アップルパイにもぴったり！',
  },
  SHINANO: {
    name: 'シナノゴールド',
    skin: '#ffcc14',
    shade: '#db7c09',
    highlight: '#ffff93',
    hp: 6,
    points: 1200,
    fact: '長野県で生まれた黄色いりんご。シャキッとした歯ごたえが特長だよ。',
  },
};
export const varieties = Object.keys(apples) as AppleVariety[];
export const appleEffect = (id: AppleVariety, difficulty: Difficulty) => (id === 'ORIN' ? 'パワーUP' : '元気＋' + recovery(apples[id].hp, difficulty));

// Preserve the original 42% chance of a weapon upgrade.
export function chooseApple(roll: number): AppleVariety {
  if (roll >= 0.58) return 'ORIN';
  if (roll < 0.26) return 'FUJI';
  if (roll < 0.4) return 'TSUGARU';
  if (roll < 0.51) return 'JONAGOLD';
  return 'SHINANO';
}

function makeApple(id: AppleVariety) {
  const a = apples[id];
  const pattern = {
    FUJI: '<path d="M17 28 Q21 19 29 23" stroke="white" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    ORIN: '<g fill="#597220"><circle cx="41" cy="24" r="1.6"/><circle cx="48" cy="32" r="1.6"/><circle cx="44" cy="40" r="1.6"/><circle cx="19" cy="38" r="1.6"/></g>',
    TSUGARU:
      '<path d="M15 27Q15 39 22 48 M25 22Q22 31 26 39 M44 21Q48 31 40 48" stroke="#ffec78" stroke-width="3.5" stroke-linecap="round" fill="none"/>',
    JONAGOLD: '<path d="M12 37Q32 50 53 32 Q49 53 40 53 Q17 57 12 37Z" fill="#ffc548"/>',
    SHINANO: '<path d="M37 21L40 30 50 34 40 37 37 47 34 37 24 34 34 30Z" fill="#fff" />',
  }[id];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">
   <defs><radialGradient id="a" cx=".35" cy=".3" r=".73"><stop stop-color="${a.highlight}"/><stop offset=".54" stop-color="${a.skin}"/><stop offset="1" stop-color="${a.shade}"/></radialGradient></defs>
   <path d="M32 17C7 5 1 35 17 55Q22 61 32 57Q42 61 47 55C63 35 57 5 32 17Z" fill="url(#a)" stroke="white" stroke-width="3"/>
   ${pattern}
   <path d="M32 20Q32 11 26 5" fill="none" stroke="#61351d" stroke-linecap="round" stroke-width="5"/>
   <path d="M33 14Q34 2 50 4Q47 16 33 14Z" fill="#49b73f" stroke="#154f38" stroke-width="2"/>
   <ellipse cx="19" cy="26" rx="3" ry="5" transform="rotate(34 19 26)" fill="#ffffffb0"/>
  </svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return img;
}
const art = new Map(varieties.map((id) => [id, makeApple(id)]));
export const appleSprite = (id: AppleVariety) => art.get(id)!;

export type Harvest = Partial<Record<AppleVariety, number>>;
const KEY = 'apple_catch_varieties_v1';
function readHarvest(storage: ReturnType<typeof usePlayerStorage>): Harvest {
  const harvest: Harvest = {};
  try {
    const raw = JSON.parse(storage.getItem(KEY) || '{}');
    for (const id of varieties) if (Number.isSafeInteger(raw?.[id]) && raw[id] > 0) harvest[id] = raw[id];
  } catch {
    /* Start with an empty field guide if storage is unavailable. */
  }
  return harvest;
}
export function useHarvest() {
  const storage = usePlayerStorage();
  const [harvest, setHarvest] = useState(() => readHarvest(storage));
  const collect = useCallback((id: AppleVariety) => {
    setHarvest((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }, []);
  useEffect(() => {
    try {
      storage.setItem(KEY, JSON.stringify(harvest));
    } catch {
      /* Still usable in this tab. */
    }
  }, [harvest, storage]);
  return { harvest, collect };
}

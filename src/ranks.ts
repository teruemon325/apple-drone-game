export interface PilotRank {
  id: string;
  title: string;
  reading: string;
  emoji: string;
  minScore: number;
  textColor: string;
  bgColor: string;
  borderColor: string;
  barColor: string;
}

export const PILOT_RANKS: PilotRank[] = [
  {
    id: 'APPRENTICE',
    title: '見習い操縦士',
    reading: 'みならいそうじゅうし',
    emoji: '🌱',
    minScore: 0,
    textColor: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    barColor: 'bg-emerald-500',
  },
  {
    id: 'ROOKIE',
    title: '新人操縦士',
    reading: 'しんじんそうじゅうし',
    emoji: '🍀',
    minScore: 15000,
    textColor: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    barColor: 'bg-green-500',
  },
  {
    id: 'SKILLED',
    title: '熟練操縦士',
    reading: 'じゅくれんそうじゅうし',
    emoji: '⚡',
    minScore: 60000,
    textColor: 'text-sky-700',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    barColor: 'bg-sky-500',
  },
  {
    id: 'ACE',
    title: '精鋭操縦士',
    reading: 'せいえいそうじゅうし',
    emoji: '🌟',
    minScore: 180000,
    textColor: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    barColor: 'bg-amber-500',
  },
  {
    id: 'MASTER',
    title: '操縦名人',
    reading: 'そうじゅうめいじん',
    emoji: '🔥',
    minScore: 500000,
    textColor: 'text-orange-700',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    barColor: 'bg-orange-500',
  },
  {
    id: 'HERO',
    title: '農園の英雄',
    reading: 'のうえんのえいゆう',
    emoji: '👑',
    minScore: 1200000,
    textColor: 'text-violet-700',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
    barColor: 'bg-violet-500',
  },
  {
    id: 'SUPER',
    title: '天空の覇者',
    reading: 'てんくうのはしゃ',
    emoji: '🌈',
    minScore: 2500000,
    textColor: 'text-fuchsia-700',
    bgColor: 'bg-fuchsia-50',
    borderColor: 'border-fuchsia-200',
    barColor: 'bg-fuchsia-500',
  },
  {
    id: 'LEGEND',
    title: '伝説の操縦士',
    reading: 'でんせつのそうじゅうし',
    emoji: '🏆',
    minScore: 5000000,
    textColor: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-300',
    barColor: 'bg-gradient-to-r from-amber-400 via-rose-500 to-violet-500',
  },
];

export const getPilotRank = (totalScore: number): PilotRank => {
  const safe = Math.max(0, Math.floor(totalScore));
  let current = PILOT_RANKS[0];
  for (const rank of PILOT_RANKS) {
    if (safe >= rank.minScore) {
      current = rank;
    } else {
      break;
    }
  }
  return current;
};

export const getNextPilotRank = (totalScore: number): PilotRank | null => {
  const safe = Math.max(0, Math.floor(totalScore));
  for (const rank of PILOT_RANKS) {
    if (safe < rank.minScore) {
      return rank;
    }
  }
  return null;
};

export const getPilotRankProgressPct = (totalScore: number): number => {
  const current = getPilotRank(totalScore);
  const next = getNextPilotRank(totalScore);
  if (!next) return 100;
  const span = Math.max(1, next.minScore - current.minScore);
  return Math.max(0, Math.min(100, ((totalScore - current.minScore) / span) * 100));
};

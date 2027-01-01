// A player's record as a file. Restoring always adds a player and never
// touches the ones already here, so a mistaken restore cannot lose progress.
import { NAME_LIMIT, saveName, type PlayerSave } from './players';

const FORMAT = 'apple-drone-game/player';
const MAX_LENGTH = 1_000_000;
const gameKey = /^(apple_catch|orchard)_[a-z0-9_]{1,60}$/;

export function makeBackup(player: Pick<PlayerSave, 'name' | 'data'>) {
  return JSON.stringify({ format: FORMAT, version: 1, name: player.name, data: player.data }, null, 2);
}

export function backupFileName(name: string, date = new Date()) {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return `りんご畑の記録-${name.replace(/[\\/:*?"<>|.\s]/g, '_')}-${day}.json`;
}

// Star counts are drawn by repeating a character, so an impossible number
// would stop the menu from opening. Everything else is checked when loaded.
function cleanStars(raw: string) {
  const stars: Record<string, Record<string, number>> = {};
  try {
    for (const [mode, stages] of Object.entries(JSON.parse(raw) ?? {})) {
      for (const [stage, count] of Object.entries(stages ?? {})) {
        if (count === 1 || count === 2 || count === 3) (stars[mode] ??= {})[stage] = count;
      }
    }
  } catch { /* An unreadable list starts empty, as it does in the game. */ }
  return JSON.stringify(stars);
}

export function readBackup(text: string): Pick<PlayerSave, 'name' | 'data'> {
  const invalid = new Error('このファイルは読み込めません。「記録をファイルに保存」で作ったファイルを選んでね。');
  if (text.length > MAX_LENGTH) throw invalid;
  let file;
  try { file = JSON.parse(text); }
  catch { throw invalid; }
  if (file?.format !== FORMAT || typeof file.name !== 'string' ||
      !file.data || typeof file.data !== 'object' || Array.isArray(file.data)) throw invalid;
  if (file.version !== 1) throw new Error('新しい形式のファイルです。ゲームを読み込み直してからもう一度試してね。');
  const data: PlayerSave['data'] = {};
  for (const [key, value] of Object.entries(file.data)) {
    if (!gameKey.test(key) || typeof value !== 'string') continue;
    data[key] = key === 'orchard_stars_v1' ? cleanStars(value) : value;
  }
  return { name: file.name, data };
}

export function restoreBackup(db: Storage, text: string, taken: string[]) {
  const { name, data } = readBackup(text);
  const same = (value: string) => value.trim().normalize('NFKC').toLowerCase();
  const used = new Set([...taken, 'ゲスト'].map(same));
  const usable = !!name.trim() && !/[\p{Cc}\p{Cf}]/u.test(name);
  const base = [...(usable ? name.trim().normalize() : 'もどした記録')].slice(0, NAME_LIMIT);
  let free = base.join('');
  for (let n = 2; used.has(same(free)); n++) {
    const suffix = String(n);
    free = base.slice(0, NAME_LIMIT - suffix.length).join('') + suffix;
  }
  return saveName(db, free, undefined, data);
}

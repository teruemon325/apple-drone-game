export const MAX_PLAYERS = 6;
export const NAME_LIMIT = 12;
const PREFIX = 'apple_drone_player_v1:';
const legacyKeys = [
  'apple_catch_high_score', 'apple_catch_ura_unlocked', 'apple_catch_fruit_bank',
  'apple_catch_total_score', 'apple_catch_permanent_upgrades', 'apple_catch_shop_loadout',
  'apple_catch_varieties_v1', 'apple_catch_missions_v1', 'apple_catch_muted',
  'apple_catch_hide_touch_guide_v2', 'orchard_farm_level_v1', 'orchard_difficulty',
  'orchard_sensitivity', 'orchard_quiz_v1', 'orchard_farm_name_v1', 'orchard_title_v1',
  'orchard_seen_titles_v1', 'orchard_rush_win_v1', 'orchard_stars_v1', 'orchard_today_v1',
];

type Data = Record<string, string>;
export type PlayerSave = { id: string; name: string; generation: number; data: Data };
export type GameStorage = Pick<Storage, 'getItem' | 'setItem'> & { snapshot: () => Data };

function read(db: Storage, id: string): PlayerSave | null {
  const raw = db.getItem(PREFIX + id);
  if (!raw) return null;
  let save: PlayerSave;
  try { save = JSON.parse(raw); }
  catch { return null; }
  if (!save || save.id !== id || typeof save.name !== 'string' ||
      !Number.isInteger(save.generation) || !save.data || typeof save.data !== 'object') return null;
  return save;
}

function write(db: Storage, save: PlayerSave) {
  db.setItem(PREFIX + save.id, JSON.stringify(save));
  return save;
}

// Keep the legacy encodings intact. The single write must succeed before
// removing any old key. Retry interrupted cleanup without importing twice.
export function migratePlayers(db: Storage) {
  const data: Data = {};
  for (const key of legacyKeys) {
    const value = db.getItem(key);
    if (value !== null) data[key] = value;
  }
  if (!Object.keys(data).length) return;
  if (!read(db, 'original')) {
    write(db, { id: 'original', name: 'これまでの記録', generation: 0, data });
  }
  for (const key of Object.keys(data)) db.removeItem(key);
}

export function listPlayers(db: Storage) {
  const players: PlayerSave[] = [];
  for (let i = 0; i < db.length; i++) {
    const key = db.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    const save = read(db, key.slice(PREFIX.length));
    if (save) players.push(save);
  }
  return players.sort((a, b) => a.id.localeCompare(b.id));
}

export function currentPlayer(db: Storage, player: PlayerSave) {
  const latest = read(db, player.id);
  if (!latest || latest.generation !== player.generation) throw new Error('記録が変更されました。もう一度選んでね。');
  return latest;
}

export function saveName(db: Storage, input: string, player?: PlayerSave, data: Data = {}) {
  const name = input.trim().normalize();
  const players = listPlayers(db);
  if (!name || [...name].length > NAME_LIMIT || /[\p{Cc}\p{Cf}]/u.test(name)) {
    throw new Error('名前を1〜12文字で入力してね。');
  }
  const compare = (value: string) => value.normalize('NFKC').toLowerCase();
  if (compare(name) === 'ゲスト' || players.some(p => p.id !== player?.id && compare(p.name) === compare(name))) {
    throw new Error('その名前は使われています。別の名前にしてね。');
  }
  if (player) return write(db, { ...currentPlayer(db, player), name });
  if (players.length >= MAX_PLAYERS) throw new Error('登録できるのは6人までです。');
  const id = 'p' + Date.now() + '-' + crypto.getRandomValues(new Uint32Array(1))[0];
  return write(db, { id, name, generation: 0, data });
}

export function changeRecord(db: Storage, player: PlayerSave, action: 'reset' | 'delete') {
  const latest = currentPlayer(db, player);
  if (latest.name !== player.name) throw new Error('名前が変わりました。もう一度選んでね。');
  if (action === 'delete') db.removeItem(PREFIX + player.id);
  else write(db, { ...latest, generation: latest.generation + 1, data: {} });
}

// Bind a running game to one save. Old tabs cannot revive a deleted/reset save.
export function gameStorage(db: Storage | null, player: PlayerSave | null, onError: () => void): GameStorage {
  const data = { ...player?.data };
  return {
    getItem(key) { return data[key] ?? null; },
    snapshot: () => ({ ...data }),
    setItem(key, value) {
      if (data[key] === value) return;
      data[key] = value;
      if (!player || !db) return;
      try {
        const latest = currentPlayer(db, player);
        latest.data[key] = value;
        write(db, latest);
      } catch {
        onError();
      }
    },
  };
}

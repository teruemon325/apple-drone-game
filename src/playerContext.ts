import { createContext, useContext } from 'react';
import type { GameStorage } from './players';

export const PlayerContext = createContext<GameStorage | null>(null);

export function usePlayerStorage() {
  const storage = useContext(PlayerContext);
  if (!storage) throw new Error('No active player');
  return storage;
}

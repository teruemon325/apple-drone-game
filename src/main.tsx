import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { PlayerLobby } from './components/PlayerLobby';
import { migratePlayers } from './players';
import './index.css';

let db: Storage | null = null;
try {
  migratePlayers(window.localStorage);
  db = window.localStorage;
} catch {
  // Safari may block storage. Guest play never needs disk access.
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlayerLobby db={db} />
  </StrictMode>,
);

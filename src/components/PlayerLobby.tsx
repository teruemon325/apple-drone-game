import { useEffect, useRef, useState } from 'react';
import { versionLabel } from '../version';
import { ArrowLeft, ChevronRight, Download, FolderOpen, Music, Play, RotateCcw, Settings, Trash2, UserRoundPlus, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../sound';
import App from '../App';
import { backupFileName, makeBackup, restoreBackup } from '../backup';
import { PlayerContext } from '../playerContext';
import {
  changeRecord, currentPlayer, gameStorage, listPlayers, MAX_PLAYERS, NAME_LIMIT, saveName,
  type GameStorage, type PlayerSave,
} from '../players';
import { getPilotRank } from '../ranks';
import terubo from '../assets/characters/terubo.webp';
import orchard from '../assets/images/orchard-battle.webp';

type Page = { view: 'list' | 'new' } | { view: 'edit' | 'reset' | 'delete'; player: PlayerSave }
  | { view: 'guest'; storage: GameStorage };
const unavailable = 'このブラウザでは記録を保存できません。ゲストで遊べます。';

function download(record: Pick<PlayerSave, 'name' | 'data'>) {
  const url = URL.createObjectURL(new Blob([makeBackup(record)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = backupFileName(record.name);
  document.body.append(link);
  link.click();
  link.remove();
  // Safari starts the download after this function returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function summary(player: PlayerSave) {
  const score = Math.max(0, Number(player.data.apple_catch_total_score) || 0, Number(player.data.apple_catch_high_score) || 0);
  const rank = getPilotRank(score);
  return <small>{rank.emoji} {rank.title} ・ {score.toLocaleString()}点</small>;
}

export function PlayerLobby({ db }: { db: Storage | null }) {
  const [players, setPlayers] = useState<PlayerSave[]>(() => db ? listPlayers(db) : []);
  const [page, setPage] = useState<Page>({ view: 'list' });
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [session, setSession] = useState<{ player: PlayerSave | null; storage: ReturnType<typeof gameStorage> } | null>(null);
  const [failed, setFailed] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const [audio, setAudio] = useState<'idle' | 'on' | 'off'>('idle');

  useEffect(() => {
    if (session || audio === 'idle') return;
    soundManager.setMuted(audio === 'off');
    if (audio === 'on') void soundManager.startOpening('LOBBY');
    return () => soundManager.stopBgm();
  }, [session, audio]);

  function activateAudio() {
    // Safari needs the AudioContext resumed synchronously inside a gesture.
    soundManager.unlock();
    if (audio === 'idle') setAudio('on');
  }
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setScrollable(element.scrollHeight > element.clientHeight + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, [page, players, session]);

  function show(next: Page, notice = '') {
    setMessage(notice);
    setInput('player' in next ? next.player.name : '');
    setPage(next);
  }

  function back(notice = '') {
    setSession(null);
    show({ view: 'list' }, notice);
    if (db) setPlayers(listPlayers(db));
  }

  useEffect(() => {
    if (!db) return;
    const refresh = () => {
      if (!session) {
        setPlayers(listPlayers(db));
        if ('player' in page) {
          try { currentPlayer(db, page.player); }
          catch { back('ほかの画面で記録が変更されました。もう一度選んでね。'); }
        }
      }
      else if (session.player) {
        try { currentPlayer(db, session.player); }
        catch { back('ほかの画面で記録が変更されました。もう一度選んでね。'); }
      }
    };
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [db, session, page]);

  function attempt(action: () => void) {
    try { action(); }
    catch (e) {
      setMessage(e instanceof Error && !(e instanceof DOMException) ? e.message : unavailable);
    }
  }

  async function restore(file: File) {
    let text = '';
    try { text = file.size > 1_000_000 ? '' : await file.text(); }
    catch { /* An empty text shows the usual "cannot read" message. */ }
    attempt(() => {
      const saved = restoreBackup(db!, text, listPlayers(db!).map(p => p.name));
      back(`「${saved.name}」として記録を戻しました。`);
    });
  }

  function play(player: PlayerSave | null, guest?: GameStorage) {
    activateAudio();
    setFailed(false);
    setSession({ player, storage: guest ?? gameStorage(db, player, () => setFailed(true)) });
  }

  if (session) {
    const leave = (muted: boolean) => {
      setAudio(muted ? 'off' : 'on');
      back();
      if (!session.player) show({ view: 'guest', storage: session.storage });
    };
    return (
      <PlayerContext.Provider value={session.storage}>
        <App playerName={session.player?.name ?? null} initiallyMuted={audio === 'off'} onSwitch={leave} />
        {failed && <p role="alert" className="pointer-events-none fixed bottom-0 inset-x-0 z-50 bg-rose-800 p-1 text-center text-sm text-white">保存できませんでした。空き容量を確認してね。</p>}
      </PlayerContext.Provider>
    );
  }

  const selected = 'player' in page ? page.player : undefined;
  const deleting = page.view === 'delete';
  const editing = page.view === 'edit';
  const lastStep = deleting || page.view === 'reset';
  const guest = page.view === 'guest' ? page.storage : undefined;
  const canRegister = !!db && players.length < MAX_PLAYERS;
  const heading = { list: 'だれが遊ぶ？', new: 'ユーザー登録', guest: 'ゲストの記録を残す？', edit: 'ユーザー設定', reset: '記録をリセットしますか？', delete: 'ユーザーを削除しますか？' };
  return (
    <main className="player-lobby" onClick={activateAudio}>
      <section className="player-card" aria-labelledby="player-heading">
        <div className="player-art" style={{ backgroundImage: `url(${orchard})` }}>
          <button
            type="button"
            className="lobby-sound"
            aria-label={audio === 'on' ? '音をオフにする' : '音をオンにする'}
            onClick={event => {
              event.stopPropagation();
              soundManager.unlock();
              setAudio(audio === 'on' ? 'off' : 'on');
            }}
          >
            {audio === 'idle' ? <Music size={16} /> : audio === 'on' ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {audio === 'idle' ? '音を出す' : audio === 'on' ? '音あり' : '消音中'}
          </button>
          <img src={terubo} alt="りんごを持って手を振るファムロボくん" />
          <strong><span>わくわくハイテク農園</span>りんご畑へドローン出動！</strong>
        </div>
        <div className="player-panel" key={page.view}>
          <div className="flex items-center justify-between gap-1">
            <h1 id="player-heading" className="shrink-0">{heading[page.view]}</h1>
            {page.view === 'list' && db && <span className="text-[11px] text-right text-emerald-700">{players.length > 0 && scrollable ? '↕ スクロール　' : '登録 '}{players.length}/{MAX_PLAYERS}人</span>}
          </div>
          {(!db || message) && <p role="status" className="rounded-xl bg-amber-50 p-2 text-sm text-amber-900">{db ? message : unavailable}</p>}
          {page.view === 'list' ? (
            <>
              {players.length > 0 && (
                <ul ref={list} className="player-list">
                  {players.map((p, i) => (
                    <li key={p.id}>
                      <button className="min-w-0 flex-1" onClick={() => attempt(() => play(currentPlayer(db!, p)))}>
                        <span className="player-fruit" aria-hidden="true">{['🍎','🍐','🍑','🍊','🍇','🍒'][i]}</span>
                        <span className="min-w-0 flex-1 text-left"><bdi className="block truncate">{p.name}</bdi>{summary(p)}</span>
                        <ChevronRight size={18} />
                      </button>
                      <button className="player-settings" aria-label={p.name + 'の設定'} onClick={() => show({ view: 'edit', player: p })}>
                        <Settings size={19} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {db && players.length < MAX_PLAYERS && (
                <button className="player-primary" onClick={() => show({ view: 'new' })}>
                  <UserRoundPlus size={19} />ユーザーを登録
                </button>
              )}
              {db && <p className="player-note">記録はこの端末のブラウザに保存されます。{players.length > 0 && <><br />歯車から名前変更・リセット・削除ができます。</>}</p>}
              <div className="border-t border-emerald-100 pt-3">
                <button className="player-secondary w-full" onClick={() => play(null)}>
                  <Play size={16} fill="currentColor" />ゲストで遊ぶ
                </button>
                <p className="player-note mt-1.5">登録不要 ・ 再読み込みで記録が消えます。切替のときに登録して残せます。</p>
              </div>
              {canRegister && (
                <label className="player-restore">
                  <FolderOpen size={16} />ファイルから記録を戻す
                  <input type="file" accept=".json,application/json" onChange={e => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void restore(file);
                  }} />
                </label>
              )}
              <p className="text-center text-[11px] text-stone-500">{versionLabel}</p>
            </>
          ) : lastStep && selected ? (
            <>
              <p className="break-all text-lg">「<bdi>{selected.name}</bdi>」</p>
              <p className="rounded-xl bg-rose-50 p-3 text-sm leading-relaxed text-rose-900">
                {deleting ? '名前とすべての記録を削除します。' : '名前を残し、得点・農園・機体・設定などすべての記録を初期化します。'}
                <br />この操作は取り消せません。
              </p>
              <button className="player-secondary" onClick={() => show({ view: 'edit', player: selected })}>キャンセル</button>
              <button className="player-danger" onClick={() => attempt(() => {
                changeRecord(db!, selected, deleting ? 'delete' : 'reset');
                back(selected.name + (deleting ? ' を削除しました。' : ' の記録をリセットしました。'));
              })}>{deleting ? '削除する' : 'リセットする'}</button>
            </>
          ) : guest && !canRegister ? (
            <>
              <p className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
                {db ? `登録できるのは${MAX_PLAYERS}人までです。` : unavailable}<br />ファイルに保存しておくと、あとから戻せます。
              </p>
              <button className="player-primary" onClick={() => download({ name: 'もどした記録', data: guest.snapshot() })}>
                <Download size={17} />記録をファイルに保存
              </button>
            </>
          ) : (
            <>
              {guest && <p className="text-sm leading-relaxed text-slate-700">名前を付けて登録すると、今の得点・農園・機体をそのまま引き継げるよ。</p>}
              <form className="grid gap-3" onSubmit={e => {
                e.preventDefault();
                attempt(() => {
                  const saved = saveName(db!, input, selected, guest?.snapshot());
                  if (editing) back('名前を変更しました。');
                  else play(saved);
                });
              }}>
                <label className="text-sm">名前（1〜{NAME_LIMIT}文字）
                  <input autoComplete="off" placeholder="ニックネーム" value={input}
                    onChange={e => setInput(e.target.value)} />
                </label>
                <button type="submit" className="player-primary" disabled={!input.trim() || input === selected?.name}>
                  {editing ? '名前を変更' : guest ? '引き継いで登録' : '登録して遊ぶ'}
                </button>
              </form>
              {selected && (
                <div className="grid gap-2 border-t border-emerald-100 pt-3">
                  <button className="player-secondary" onClick={() => attempt(() => {
                    download(currentPlayer(db!, selected));
                    setMessage('記録のファイルを作りました。なくさない場所に保存してね。');
                  })}><Download size={17} />記録をファイルに保存</button>
                  <button className="player-secondary" onClick={() => show({ view: 'reset', player: selected })}><RotateCcw size={17} />記録をリセット</button>
                  <button className="player-remove" onClick={() => show({ view: 'delete', player: selected })}><Trash2 size={17} />ユーザーを削除</button>
                </div>
              )}
              {!guest && <button onClick={() => back()}><ArrowLeft size={17} />もどる</button>}
            </>
          )}
          {guest && (
            <div className="grid grid-cols-2 gap-2 border-t border-emerald-100 pt-3 text-sm">
              <button className="player-secondary" onClick={() => play(null, guest)}>ゲームに戻る</button>
              <button className="player-remove" onClick={() => {
                if (window.confirm('ゲストの記録は消えます。ユーザー選択に戻りますか？')) back();
              }}>登録せずに終わる</button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

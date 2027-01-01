import { createFlightClock } from '../flightClock';
import { bossNames, bossSprite } from '../bossArt';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
  Award,
  Star,
} from 'lucide-react';
import { soundManager } from '../sound';
import { getPilotRank } from '../ranks';
import { ScoreBreakdown } from '../types';
import peaceOrchardUrl from '../assets/images/ending_peace_orchard_1798688374683.jpg';
import harvestFestivalUrl from '../assets/images/ending_harvest_festival_1798688374758.jpg';
import starryFinaleUrl from '../assets/images/ending_starry_finale_1798688374549.jpg';

interface EndingSequenceProps {
  farmName: string;
  title: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  highScore: number;
  harvestCount: number;
  bugsDefeated: number;
  totalScore: number;
  weaponLevel: number;
  maxWeaponLevel: number;
  continuesLeft: number;
  maxContinues: number;
  isPreview: boolean;
  onReturnToTitle: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  decay: number;
  kind: 'spark' | 'confetti';
  rotation: number;
  vRot: number;
}

const BOSS_PARADE = [
  { art: bossSprite('SPRING').src, stage: '1', name: bossNames.SPRING, line: '「いい勝負だったわ！」' },
  { art: bossSprite('SUMMER').src, stage: '2', name: bossNames.SUMMER, line: '「見事な腕前だ！」' },
  { art: bossSprite('AUTUMN').src, stage: '3', name: bossNames.AUTUMN, line: '「カー！みごとなうで前だ！」' },
  { art: bossSprite('FINAL').src, stage: '4', name: bossNames.FINAL, line: '「つぎは負けないぞ！」' },
  { art: bossSprite('URA_SPRING').src, stage: '5', name: bossNames.URA_SPRING, line: '「きれいな戦いだったよ」' },
  { art: bossSprite('URA_SUMMER').src, stage: '6', name: bossNames.URA_SUMMER, line: '「あっぱれなドローンだ！」' },
  { art: bossSprite('URA_AUTUMN').src, stage: '7', name: bossNames.URA_AUTUMN, line: '「ホー！おみごとじゃ！」' },
  { art: bossSprite('URA_FINAL').src, stage: '8', name: bossNames.URA_FINAL, line: '「まいったぞ！りんご最高！」' },
] as const;

const FIREWORK_PALETTES = [
  ['#fde047', '#f59e0b', '#fef08a'],
  ['#fb7185', '#f43f5e', '#fecdd3'],
  ['#38bdf8', '#818cf8', '#bae6fd'],
  ['#4ade80', '#facc15', '#bbf7d0'],
  ['#f472b6', '#c084fc', '#fbcfe8'],
];

const TOTAL_SCENES = 4;
const AUTO_ADVANCE_MS = [7500, 7500, 9500, 0];

export const EndingSequence: React.FC<EndingSequenceProps> = ({
  score,
  scoreBreakdown,
  highScore,
  harvestCount,
  bugsDefeated,
  totalScore,
  weaponLevel,
  maxWeaponLevel,
  continuesLeft,
  maxContinues,
  farmName,
  title,
  isPreview,
  onReturnToTitle,
}) => {
  const [scene, setScene] = useState<number>(0);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [fireworkCount, setFireworkCount] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<FireworkParticle[]>([]);
  const sceneRef = useRef<number>(0);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  const spawnFireworkBurst = useCallback((cx: number, cy: number, withSound = false) => {
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 26;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const speed = 1.6 + Math.random() * 3.4;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[i % palette.length],
        size: 2.2 + Math.random() * 2.4,
        life: 1,
        decay: 0.014 + Math.random() * 0.01,
        kind: 'spark',
        rotation: 0,
        vRot: 0,
      });
    }
    if (withSound) {
      soundManager.playFirework();
    }
  }, []);

  const spawnConfettiWave = useCallback(() => {
    const colors = ['#fde047', '#fb7185', '#38bdf8', '#4ade80', '#f472b6', '#fb923c'];
    for (let i = 0; i < 24; i++) {
      particlesRef.current.push({
        x: Math.random() * 600,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.2 + Math.random() * 1.8,
        color: colors[i % colors.length],
        size: 5 + Math.random() * 4,
        life: 1,
        decay: 0.0045,
        kind: 'confetti',
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
      });
    }
  }, []);

  // Celebratory confetti & fireworks loop
  useEffect(() => {
    let rafId = 0;
    let lastBurst = 0;
    let lastTick = performance.now();
    const advance = createFlightClock();

    spawnConfettiWave();
    spawnFireworkBurst(180, 210, false);
    spawnFireworkBurst(430, 170, false);

    const tick = (now: number) => {
      const canvas = fxCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const interval = sceneRef.current === 3 ? 1150 : 2100;
          if (now - lastBurst > interval) {
            lastBurst = now;
            if (sceneRef.current >= 2) {
              spawnFireworkBurst(
                90 + Math.random() * 420,
                90 + Math.random() * 260,
                false
              );
            } else {
              spawnConfettiWave();
            }
          }

          const list = particlesRef.current;
          advance(now - lastTick, () => {
            for (let i = list.length - 1; i >= 0; i--) {
              const p = list[i];
              p.x += p.vx;
              p.y += p.vy;
              if (p.kind === 'spark') {
                p.vy += 0.045;
                p.vx *= 0.985;
                p.vy *= 0.985;
              } else {
                p.x += Math.sin(now * 0.004 + i) * 0.45;
                p.rotation += p.vRot;
              }
              p.life -= p.decay;
              if (p.life <= 0 || p.y > canvas.height + 30) list.splice(i, 1);
            }
          });
          lastTick = now;
          for (let i = list.length - 1; i >= 0; i--) {
            const p = list[i];
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
            ctx.fillStyle = p.color;
            if (p.kind === 'spark') {
              ctx.shadowColor = p.color;
              ctx.shadowBlur = 8;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rotation);
              ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
            }
            ctx.restore();
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [spawnConfettiWave, spawnFireworkBurst]);

  // Burst celebration whenever entering a new scene
  useEffect(() => {
    if (scene === 1) {
      spawnConfettiWave();
    } else if (scene === 2) {
      spawnFireworkBurst(150, 150, false);
      spawnFireworkBurst(450, 150, false);
    } else if (scene === 3) {
      spawnFireworkBurst(170, 160, true);
      setTimeout(() => spawnFireworkBurst(430, 140, false), 220);
      setTimeout(() => spawnFireworkBurst(300, 110, false), 460);
    }
  }, [scene, spawnConfettiWave, spawnFireworkBurst]);

  // Gentle auto-advance across story acts (stops on final certificate screen)
  useEffect(() => {
    if (!autoAdvance) return;
    const delay = AUTO_ADVANCE_MS[scene];
    if (!delay || scene >= TOTAL_SCENES - 1) return;
    const timer = window.setTimeout(() => {
      setScene(prev => Math.min(TOTAL_SCENES - 1, prev + 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [scene, autoAdvance]);

  const goNext = useCallback(() => {
    soundManager.unlock();
    soundManager.playButtonClick();
    setAutoAdvance(false);
    setScene(prev => Math.min(TOTAL_SCENES - 1, prev + 1));
  }, []);

  const goPrev = useCallback(() => {
    soundManager.unlock();
    soundManager.playButtonClick();
    setAutoAdvance(false);
    setScene(prev => Math.max(0, prev - 1));
  }, []);

  const replayEnding = useCallback(() => {
    soundManager.unlock();
    soundManager.playGrandFanfare();
    setAutoAdvance(true);
    setScene(0);
  }, []);

  const triggerManualFireworks = useCallback(() => {
    soundManager.unlock();
    setFireworkCount(c => c + 1);
    spawnFireworkBurst(110 + Math.random() * 140, 110 + Math.random() * 150, true);
    window.setTimeout(() => {
      spawnFireworkBurst(240 + Math.random() * 140, 80 + Math.random() * 140, false);
    }, 140);
    window.setTimeout(() => {
      spawnFireworkBurst(370 + Math.random() * 140, 110 + Math.random() * 150, false);
    }, 280);
  }, [spawnFireworkBurst]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        if (scene < TOTAL_SCENES - 1) {
          e.preventDefault();
          goNext();
        } else if (e.key === ' ') {
          e.preventDefault();
          triggerManualFireworks();
        }
      } else if (e.key === 'ArrowLeft' && scene > 0) {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [scene, goNext, goPrev, triggerManualFireworks]);

  const displayScore = isPreview ? Math.max(highScore, score) : score;
  const continuesUsed = Math.max(0, maxContinues - continuesLeft);
  const rank =
    isPreview
      ? 'S'
      : continuesUsed === 0 && score >= 60000
      ? 'S+'
      : continuesUsed === 0 || score >= 45000
      ? 'S'
      : score >= 28000
      ? 'A'
      : 'B';
  const grade = { 'S+': '特優', S: '優秀', A: '優良', B: '健闘' }[rank];
  const pilotRank = getPilotRank(totalScore);
  const heroTitle =
    !isPreview && continuesUsed === 0
      ? '伝説の英雄'
      : `${pilotRank.emoji} ${pilotRank.title}`;

  const sceneLabels = ['1. 朝の農園', '2. しゅうかく祭', '3. ボス大行進', '4. ヒーロー認定証'];

  return (
    <motion.div
      key="ending-sequence"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 flex flex-col bg-slate-950 text-white overflow-hidden"
    >
      {/* Animated Celebration Canvas Overlay */}
      <canvas
        ref={fxCanvasRef}
        width={600}
        height={800}
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />

      {/* Top Scene Progress Header (Fixed) */}
      <div className="relative z-30 shrink-0 px-3.5 sm:px-5 pt-3 pb-2 bg-gradient-to-b from-slate-950/90 via-slate-950/65 to-transparent">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-amber-300 text-xs sm:text-sm font-extrabold tracking-wide whitespace-nowrap">
            <Trophy className="w-4 h-4 shrink-0" />
            <span>{isPreview ? 'エンディング上映中' : '全8ステージ 完全クリア！'}</span>
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-white/80 whitespace-nowrap tabular-nums">
            {sceneLabels[scene]}
          </span>
        </div>

        {/* Interactive Chapter Progress Bars */}
        <div className="grid grid-cols-4 gap-1.5">
          {sceneLabels.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                soundManager.unlock();
                soundManager.playButtonClick();
                setAutoAdvance(false);
                setScene(idx);
              }}
              aria-label={label}
              className="h-1.5 rounded-full overflow-hidden bg-white/25 cursor-pointer transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx < scene
                    ? 'w-full bg-amber-300'
                    : idx === scene
                    ? 'w-full bg-amber-400'
                    : 'w-0 bg-transparent'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Story Stage (Flex-1, Never Clips) */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col">
        <AnimatePresence mode="wait">
          {scene === 0 && (
            <motion.div
              key="act-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="ending-story h-full flex flex-col px-3.5 sm:px-5 pb-2 justify-between gap-2.5 overflow-y-auto"
            >
              {/* Storybook Illustration Frame */}
              <div className="relative flex-1 min-h-[75px] rounded-2xl overflow-hidden border-2 border-amber-200/80 shadow-2xl bg-gradient-to-b from-sky-400 via-emerald-500 to-green-700">
                {!imgFailed.peace ? (
                  <motion.img
                    src={peaceOrchardUrl}
                    alt="あらしが晴れて虹が出たわくわくハイテク農園とドローン"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(prev => ({ ...prev, peace: true }))}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1.0 }}
                    transition={{ duration: 6, ease: 'easeOut' }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6">
                    <span className="text-6xl">🌈🍎🌳</span>
                    <span className="text-sm font-bold text-white">わくわくハイテク農園に朝日がもどった！</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  className="absolute bottom-2.5 right-3 text-2xl sm:text-3xl drop-shadow-lg"
                >
                  🌈
                </motion.div>
              </div>

              {/* Story Caption Box */}
              <div className="shrink-0 bg-white text-zinc-900 rounded-2xl p-3.5 sm:p-4 shadow-xl border border-amber-200 text-left">
                <h2 className="text-base sm:text-xl font-extrabold text-emerald-700 mb-1 leading-snug">
                  あらしが はれて、にじが出た！
                </h2>
                <p className="text-xs sm:text-sm font-bold text-zinc-700 leading-relaxed">
                  大魔王ドラゴンをたおし、わくわくハイテク農園に朝日がもどったよ！
                  春から冬、そしてふしぎなうらの世界まで、きみのドローンが農園を守りぬいたんだ！
                </p>
              </div>
            </motion.div>
          )}

          {scene === 1 && (
            <motion.div
              key="act-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="ending-story h-full flex flex-col px-3.5 sm:px-5 pb-2 justify-between gap-2.5 overflow-y-auto"
            >
              {/* Harvest Festival Illustration */}
              <div className="relative flex-1 min-h-[75px] rounded-2xl overflow-hidden border-2 border-orange-200/80 shadow-2xl bg-gradient-to-b from-amber-400 via-orange-500 to-amber-800">
                {!imgFailed.festival ? (
                  <motion.img
                    src={harvestFestivalUrl}
                    alt="りんごがいっぱいのしゅうかく祭"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(prev => ({ ...prev, festival: true }))}
                    initial={{ scale: 1.0 }}
                    animate={{ scale: 1.07 }}
                    transition={{ duration: 6.5, ease: 'easeOut' }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6">
                    <span className="text-6xl">🏮🍎🍏</span>
                    <span className="text-sm font-bold text-white">みんなでだいしゅうかく祭！</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
              </div>

              {/* Story Caption Box + Dancing Fruits */}
              <div className="shrink-0 bg-white text-zinc-900 rounded-2xl p-3.5 sm:p-4 shadow-xl border border-orange-200 text-left">
                <h2 className="text-base sm:text-xl font-extrabold text-orange-600 mb-1 leading-snug">
                  みんなで だいしゅうかく祭！
                </h2>
                <p className="text-xs sm:text-sm font-bold text-zinc-700 leading-relaxed mb-2.5">
                  まっかな「ふじ」も、さわやかな「王林」も、川から流れる「もも」も みんな元気いっぱい！
                  町じゅうの友だちが集まって、にぎやかなお祭りがはじまったよ！
                </p>
                <div className="flex items-center justify-around pt-2 border-t border-zinc-200/80 text-xs sm:text-sm font-extrabold text-zinc-800">
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.4, delay: 0 }}
                    className="flex items-center gap-1"
                  >
                    <span className="text-xl sm:text-2xl">🍎</span>
                    <span>ふじ</span>
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.4, delay: 0.25 }}
                    className="flex items-center gap-1"
                  >
                    <span className="text-xl sm:text-2xl">🍏</span>
                    <span>王林</span>
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.4, delay: 0.5 }}
                    className="flex items-center gap-1"
                  >
                    <span className="text-xl sm:text-2xl inline-block rotate-180">🍑</span>
                    <span>もも</span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {scene === 2 && (
            <motion.div
              key="act-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="relative h-full flex flex-col px-3.5 sm:px-5 pb-2 overflow-hidden"
            >
              {/* Starry Backdrop with Measured Scrim */}
              {!imgFailed.starry && (
                <img
                  src={starryFinaleUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(prev => ({ ...prev, starry: true }))}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-indigo-950/80 to-slate-950/90" />

              <div className="relative z-10 h-full flex flex-col min-h-0">
                <div className="shrink-0 text-center mb-2">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-amber-300 drop-shadow">
                    思い出のボスたち 大行進！
                  </h2>
                  <p className="text-[11px] sm:text-xs font-bold text-white/90">
                    手ごわかった8人のボスたちも、お祝いにかけつけたよ！
                  </p>
                </div>

                {/* Scrollable 2-column Boss Curtain Call */}
                <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-2 gap-1.5 sm:gap-2 content-start pr-0.5">
                  {BOSS_PARADE.map((boss, idx) => (
                    <motion.div
                      key={boss.name}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.14 }}
                      className="flex items-center gap-2 bg-white/95 text-zinc-900 rounded-xl px-2 sm:px-2.5 py-1.5 sm:py-2 shadow-md border border-white/80 text-left"
                    >
                      <span className="text-2xl sm:text-3xl leading-none shrink-0">
                        <img src={boss.art} className="size-9" alt="" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] sm:text-xs font-extrabold text-zinc-900 truncate">
                          <span className="text-indigo-600 mr-1 tabular-nums">
                            {boss.stage}.
                          </span>
                          {boss.name}
                        </div>
                        <p className="text-[10px] sm:text-[11px] font-bold text-zinc-600 leading-tight mt-0.5">
                          {boss.line}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {scene === 3 && (
            <motion.div
              key="act-4"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative h-full flex flex-col px-3.5 sm:px-5 pb-2 overflow-hidden"
            >
              {/* Starry Fireworks Backdrop */}
              {!imgFailed.starry && (
                <img
                  src={starryFinaleUrl}
                  alt="花火があがる星空のわくわくハイテク農園"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(prev => ({ ...prev, starry: true }))}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-indigo-950/60 to-slate-950/88" />

              <div className="relative z-10 h-full flex flex-col justify-between gap-2 min-h-0 overflow-y-auto py-1">
                {/* Interactive Fireworks Banner */}
                <div className="shrink-0 flex items-center justify-between gap-2">
                  <div className="text-left">
                    <p className="text-[11px] sm:text-xs font-bold text-amber-200">
                      わくわくハイテク農園
                    </p>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white drop-shadow">
                      <span className="inline-block">おめでとう！</span><span className="inline-block">完全クリア！</span>
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={triggerManualFireworks}
                    className="shrink-0 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    花火をあげる！
                  </button>
                </div>

                {/* Golden Hero Certificate Card */}
                <div className="shrink-0 bg-gradient-to-b from-amber-50 via-white to-amber-50 text-zinc-900 rounded-2xl p-3.5 sm:p-5 shadow-2xl border-[3px] border-amber-400 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-amber-700 text-[11px] sm:text-xs font-extrabold tracking-wider mb-1">
                    <Award className="w-4 h-4 shrink-0 text-amber-500" />
                    <span className="min-w-0 break-all"><bdi>{farmName || 'わくわくハイテク農園'}</bdi> ヒーロー認定証</span>
                    <Award className="w-4 h-4 shrink-0 text-amber-500" />
                  </div>

                  <div className="text-lg sm:text-2xl font-extrabold text-orange-600 leading-tight mb-2">
                    {heroTitle}
                    <div className="text-xs text-indigo-800 mt-1">称号「{title}」</div>
                  </div>

                  <p className="text-[11px] sm:text-xs font-bold text-zinc-600 mb-3 leading-relaxed">
                    表ステージもうらステージも さいごまで守りぬいた<br />
                    きみのゆうきとがんばりを ここにたたえます！
                  </p>

                  {/* Stats Summary Row */}
                  <div className="grid grid-cols-3 gap-2 pt-2.5 pb-2 border-y border-amber-200/90">
                    <div>
                      <div className="text-[10px] sm:text-xs font-bold text-zinc-500">
                        {isPreview ? 'ハイスコア' : 'スコア'}
                      </div>
                      <div className="text-sm sm:text-lg font-extrabold text-orange-600 tabular-nums">
                        {displayScore > 0 ? displayScore.toLocaleString() : '---'}
                      </div>
                    </div>
                    <div className="border-x border-amber-200/80 px-1">
                      <div className="text-[10px] sm:text-xs font-bold text-zinc-500">
                        クリアランク
                      </div>
                      <div className="text-sm sm:text-lg font-extrabold text-amber-600 flex items-center justify-center gap-0.5">
                        <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400 text-amber-500 shrink-0" />
                        <span>{grade} ({rank})</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] sm:text-xs font-bold text-zinc-500">
                        {isPreview ? '花火' : 'アイテム'}
                      </div>
                      <div className="text-sm sm:text-lg font-extrabold text-rose-600 tabular-nums">
                        {isPreview ? `${fireworkCount}発` : `${harvestCount}こ`}
                      </div>
                    </div>
                  </div>

                  {!isPreview && (
                    <div className="mt-2 space-y-1.5 text-[11px] sm:text-xs font-bold text-zinc-600 tabular-nums">
                      <div className="bg-amber-100/60 rounded-xl px-2.5 py-1.5 text-[10px] sm:text-[11px] text-zinc-700 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5">
                        <span>敵・ボス（{bugsDefeated}体）+{scoreBreakdown.bugs.toLocaleString()}</span>
                        <span aria-hidden="true">·</span>
                        <span>アイテム（{harvestCount}こ）+{scoreBreakdown.fruits.toLocaleString()}</span>
                        <span aria-hidden="true">·</span>
                        <span>ボーナス +{scoreBreakdown.bonus.toLocaleString()}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                        <span>
                          ドローン {weaponLevel >= maxWeaponLevel ? 'Lv.MAX' : `Lv.${weaponLevel}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          復活のこり {continuesLeft}/{maxContinues}
                        </span>
                      </div>
                      <div className={`font-extrabold ${pilotRank.textColor}`}>
                        ランク：{pilotRank.emoji} {pilotRank.title}（合計 {totalScore.toLocaleString()}点）
                      </div>
                    </div>
                  )}
                </div>

                {/* Warm Closing Staff Credits */}
                <div className="shrink-0 text-center space-y-0.5 pt-1">
                  <p className="text-xs sm:text-sm font-extrabold text-amber-200 drop-shadow">
                    遊んでくれて ありがとう！
                  </p>
                  <p className="text-[11px] font-bold text-white/75 tracking-widest">
                    りんご畑へドローン出動！ <span className="whitespace-nowrap">— THE END</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pinned Bottom Navigation Footer (Always Visible, Zero Clip) */}
      <div className="relative z-30 shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3 bg-slate-950/90 border-t border-white/15 flex items-center justify-between gap-2">
        {scene < TOTAL_SCENES - 1 ? (
          <>
            <button
              type="button"
              onClick={scene === 0 ? onReturnToTitle : goPrev}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              {scene === 0 ? (
                <>
                  <Home className="w-4 h-4 shrink-0" /> タイトルへ
                </>
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4 shrink-0" /> まえへ
                </>
              )}
            </button>

            <button
              type="button"
              onClick={goNext}
              className="child-button !text-sm sm:!text-base !px-6 sm:!px-8 !py-2 sm:!py-2.5 whitespace-nowrap shrink-0"
            >
              <span className="flex items-center gap-1.5">
                つぎへ <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              </span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={replayEnding}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" /> もう一回見る
            </button>

            <button
              type="button"
              onClick={onReturnToTitle}
              className="child-button !text-sm sm:!text-base !px-6 sm:!px-8 !py-2 sm:!py-2.5 whitespace-nowrap shrink-0"
            >
              <span className="flex items-center gap-1.5">
                <Home className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> タイトルへ戻る
              </span>
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

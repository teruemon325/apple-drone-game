import { modes, type Difficulty } from './balance';
import type { DroneId, GameStage, PermanentUpgrades, Player } from './types';

export const STAGES: GameStage[] = [
  'SPRING', 'SUMMER', 'AUTUMN', 'FINAL',
  'URA_SPRING', 'URA_SUMMER', 'URA_AUTUMN', 'URA_FINAL',
];
export const MAX_WEAPON_LEVEL = 10;

// Snapshot only the run at the start of the stage. Inventory, currency and
// lifetime records continue to use the player's live save, even on a retry.
export type Checkpoint = {
  stage: GameStage;
  difficulty: Difficulty;
  rush: boolean;
  continuesLeft: number;
  drone: DroneId;
  powerBonus: number;
  stats: Pick<Player, 'health' | 'maxHealth' | 'speed' | 'weaponLevel' | 'weaponExp' |
    'overboostLevel' | 'score' | 'scoreBreakdown' | 'harvestCount' | 'bugsDefeated'>;
};

export function checkpointFor(stage: GameStage, difficulty: Difficulty, rush: boolean,
  continuesLeft: number, upgrades: PermanentUpgrades, player: Player): Checkpoint {
  const { health, maxHealth, speed, weaponLevel, weaponExp, overboostLevel,
    score, scoreBreakdown, harvestCount, bugsDefeated } = player;
  return {
    stage, difficulty, rush, continuesLeft,
    drone: upgrades.selectedDrone, powerBonus: upgrades.startPowerBonus,
    stats: { health, maxHealth, speed, weaponLevel, weaponExp, overboostLevel,
      score, scoreBreakdown, harvestCount, bugsDefeated },
  };
}

/** The power a drone gains between two stages. */
export function powerUp(player: Player): Player {
  const leveled = player.weaponLevel < MAX_WEAPON_LEVEL;
  return {
    ...player,
    weaponLevel: leveled ? player.weaponLevel + 1 : MAX_WEAPON_LEVEL,
    weaponExp: 0,
    overboostLevel: leveled ? player.overboostLevel : player.overboostLevel + 1,
  };
}

/** The stage that follows a cleared one, or undefined after the last and the hidden stage. */
export const stageAfter = (stage: GameStage): GameStage | undefined =>
  stage === 'KING' ? undefined : STAGES[STAGES.indexOf(stage) + 1];

export function validCheckpoint(save: Checkpoint | null): boolean {
  if (!save?.stats?.scoreBreakdown) return false;
  const p = save.stats;
  const counts = [save.continuesLeft, save.powerBonus, p.weaponLevel, p.weaponExp,
    p.overboostLevel, p.score, p.harvestCount, p.bugsDefeated,
    p.scoreBreakdown.bugs, p.scoreBreakdown.fruits, p.scoreBreakdown.bonus];
  return (STAGES.includes(save.stage) || (save.stage === 'KING' && !save.rush)) && Object.hasOwn(modes, save.difficulty) &&
    typeof save.rush === 'boolean' && typeof save.drone === 'string' &&
    counts.every(n => Number.isSafeInteger(n) && n >= 0) &&
    save.continuesLeft <= 3 && save.powerBonus <= 3 &&
    p.weaponLevel >= 1 && p.weaponLevel <= MAX_WEAPON_LEVEL &&
    (p.maxHealth === 100 || p.maxHealth === 115) &&
    Number.isFinite(p.health) && p.health > 0 && p.health <= p.maxHealth &&
    Number.isFinite(p.speed) && p.speed > 0 && p.speed <= 15;
}

export function resumePlayer(base: Player, save: Checkpoint, upgrades: PermanentUpgrades): Player {
  const p = save.stats;
  const bonus = Math.max(0, upgrades.startPowerBonus - save.powerBonus);
  // Shopping on the title screen may change the aircraft or starting power.
  return {
    ...base,
    health: p.maxHealth === base.maxHealth ? p.health : Math.max(1, Math.round(p.health * base.maxHealth / p.maxHealth)),
    speed: save.drone === upgrades.selectedDrone ? p.speed : base.speed,
    weaponLevel: Math.min(MAX_WEAPON_LEVEL, p.weaponLevel + bonus),
    weaponExp: p.weaponExp,
    overboostLevel: p.overboostLevel,
    score: p.score,
    scoreBreakdown: p.scoreBreakdown,
    harvestCount: p.harvestCount,
    bugsDefeated: p.bugsDefeated,
  };
}

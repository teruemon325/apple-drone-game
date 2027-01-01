export type GameStage =
  | 'SPRING'
  | 'SUMMER'
  | 'AUTUMN'
  | 'FINAL'
  | 'URA_SPRING'
  | 'URA_SUMMER'
  | 'URA_AUTUMN'
  | 'URA_FINAL'
  | 'KING';

export interface Point {
  x: number;
  y: number;
}

export interface Entity extends Point {
  width: number;
  height: number;
  id: string;
}

export interface ScoreBreakdown {
  bugs: number;
  fruits: number;
  bonus: number;
}

export interface Player extends Entity {
  speed: number;
  health: number;
  maxHealth: number;
  weaponLevel: number;
  weaponExp: number;
  overboostLevel: number;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  harvestCount: number;
  bugsDefeated: number;
  stageBugsDefeated: number;
}

export type EnemyType =
  | 'CATERPILLAR'
  | 'STINKBUG'
  | 'BIRD'
  | 'MOLD'
  | 'MITE'
  | 'MOTH'
  | 'SCORPION'
  | 'APHID' | 'LONGHORN' | 'SNOWBALL' | 'ICICLE' | 'ICE'
  | 'BOSS';

export interface Enemy extends Entity {
  type: EnemyType;
  health: number;
  maxHealth: number;
  speed: number;
  vx: number;
  vy: number;
  scoreValue: number;
  lastShotTime: number;
  isBoss?: boolean;
  shotCount?: number;
  hitFlash?: number;
  spawnX?: number;
  phase?: number;
}

export interface Bullet extends Entity {
  vx: number;
  vy: number;
  damage: number;
  isPlayer: boolean;
  color: string;
  ay?: number;
  shape?: 'ORB' | 'STINGER' | 'SEED' | 'FEATHER' | 'STAR' | 'PETAL' | 'FLAME' | 'FROST';
}

export type AppleVariety = 'FUJI' | 'ORIN' | 'TSUGARU' | 'JONAGOLD' | 'SHINANO';
export type AppleType = AppleVariety | 'PEACH' | 'GOLD';

export interface Apple extends Entity {
  type: AppleType;
  item?: import('./seasons').Item;
  health: number;
  isFalling: boolean;
}

export interface Particle extends Entity {
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export type DroneId = 'STANDARD' | 'SPEEDSTER' | 'MAGNET' | 'GUARD' | 'BLAZE' | 'BLOOM' | 'AURORA';

export interface ShopLoadout {
  shieldCharges: number; // Blocks up to N hits (max 4)
  miniDrones: number;    // 0, 1, or 2 companion mini-drones
  hasMagnet: boolean;    // Pulls fruits toward the drone
  bombs: number;         // Screen-clearing Apple Bombs (max 2)
}

export interface PermanentUpgrades {
  unlockedDrones: DroneId[];
  selectedDrone: DroneId;
  startPowerBonus: number; // 0..3 extra starting weapon levels
}

export interface GameState {
  status: 'START' | 'STAGE_INTRO' | 'PLAYING' | 'GAMEOVER' | 'VICTORY' | 'RUSH_CLEAR' | 'QUIZ' | 'STAGE_CLEAR' | 'BOSS_BATTLE' | 'ENDING';
  stage: GameStage;
  level: number;
  time: number;
  stageProgress: number;
  continuesLeft: number;
  reviveToBoss: boolean;
}

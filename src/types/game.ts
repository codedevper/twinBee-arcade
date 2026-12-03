/**
 * TwinBee Game Engine Types & Interfaces
 */

export type BellColor = 'yellow' | 'white' | 'blue' | 'green' | 'red' | 'flashing';

export interface BellEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: BellColor;
  hitCount: number;
  scoreValue: number;
  rotation: number;
  scale: number;
}

export interface CloudEntity {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasBell: boolean;
  hp: number;
  maxHp: number;
  puffAnim: number;
  vy: number;
}

export type WeaponType = 'single' | 'twin' | 'threeway';

export interface PlayerState {
  id: 'p1' | 'p2';
  name: string; // 'TwinBee' | 'WinBee'
  colorTheme: 'blue' | 'pink';
  active: boolean;
  isAi: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  score: number;
  lives: number;
  
  // Speed level: 1 to 5
  speedLevel: number;
  
  // Arm damage system
  leftArm: boolean;
  rightArm: boolean;
  ambulanceUsedCount: number; // Max 1 per life / game run
  
  // Weapon & powerups
  weapon: WeaponType;
  barrierHp: number; // 0 if none, up to 5
  shadowCount: number; // Green bell creates 2 shadow copies (options)
  
  // Timers & cooldowns
  invulnerableTimer: number;
  shootCooldown: number;
  bombCooldown: number;
  
  // History trail for green shadow clones
  positionHistory: { x: number; y: number }[];
}

export interface BulletEntity {
  id: string;
  owner: 'p1' | 'p2' | 'enemy' | 'coop';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  piercing?: boolean;
  damage: number;
}

export interface BombEntity {
  id: string;
  owner: 'p1' | 'p2';
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  currentX: number;
  currentY: number;
  altitude: number; // Starts high, drops down to 0 for impact
  progress: number; // 0 to 1
  exploded: boolean;
}

export type EnemyType = 
  | 'radish' 
  | 'teapot' 
  | 'onion_bird' 
  | 'octopus' 
  | 'bell_clapper' 
  | 'clock_copter' 
  | 'ground_turret' 
  | 'ground_windmill' 
  | 'ground_hatch'
  | 'boss';

export interface EnemyEntity {
  id: string;
  type: EnemyType;
  isGround: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  scoreValue: number;
  shootTimer: number;
  patternTime: number;
  patternType: string;
  dropsStar?: boolean;
  dropsAlternateBell?: boolean;
  dropsFruit?: string;
  armored?: boolean;
}

export interface BossEntity {
  id: string;
  name: string;
  type: 'baron_onion' | 'king_teapot';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  phase: number;
  attackTimer: number;
  subTimer: number;
  orbitAngle: number;
  active: boolean;
  defeated: boolean;
}

export interface GroundTargetEntity {
  id: string;
  type: 'turret' | 'windmill' | 'base' | 'fruit_hatch';
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  scoreValue: number;
  hasSpecialDrop?: 'star' | 'flashing_bell' | 'cherry' | 'apple';
}

export interface AmbulanceEntity {
  id: string;
  targetPlayerId: 'p1' | 'p2';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  active: boolean;
  docked: boolean;
  departing: boolean;
  timer: number;
}

export interface ParticleEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  radius: number;
  life: number;
  maxLife: number;
  shape?: 'circle' | 'spark' | 'smoke' | 'star' | 'arm';
  rotation?: number;
}

export interface FloatingTextEntity {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
  life: number;
  maxLife: number;
}

export type GameMode = '1P_SOLO' | '1P_AI' | '2P_COOP';

export type GameStatus = 'TITLE' | 'PLAYING' | 'PAUSED' | 'STAGE_CLEAR' | 'GAME_OVER';

export interface CoOpLinkState {
  isLinked: boolean;
  orientation: 'horizontal' | 'vertical' | null;
  beamCharge: number;
  powerAttackCooldown: number;
}

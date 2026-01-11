
export interface Point {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  markedForDeletion?: boolean;
}

export interface Player extends Entity {
  vx: number;
  hp: number;
  maxHp: number;
  energy: number; // New: for fuel gauge
  maxEnergy: number; // New
  invincibleUntil: number;
  powerUps: {
    rapidFireUntil: number;
    doubleShotUntil: number;
    spreadShotUntil: number; // New
    shield: boolean; // New
  };
}

export interface Bullet extends Entity {
  vy: number;
  vx: number; // Added vx for spread shot
  damage: number;
  owner: 'player' | 'enemy';
  pierce: number;
  hitIds: string[];
  isTracking?: boolean; // New field for homing missiles
}

export interface Enemy extends Entity {
  vy: number;
  vx: number;
  hp: number;
  maxHp: number; 
  type: 'basic' | 'zigzag' | 'fast' | 'tank' | 'boss' | 'shooter'; // Added Shooter
  scoreValue: number;
}

export interface PowerUp extends Entity {
  type: 'rapid_fire' | 'double_shot' | 'spread_shot' | 'shield' | 'health'; // Added types
  vy: number;
}

export interface Particle extends Entity {
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}

export enum GameState {
  START,
  PLAYING,
  GAME_OVER,
}

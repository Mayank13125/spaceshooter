
export const CANVAS_WIDTH = 600;
export const CANVAS_HEIGHT = 800;

export const PLAYER_SPEED = 5;
export const PLAYER_WIDTH = 56;
export const PLAYER_HEIGHT = 56;
export const PLAYER_MAX_HP = 3;
export const PLAYER_MAX_ENERGY = 100;
export const PLAYER_ENERGY_REGEN = 0.4; 
export const PLAYER_SHOOT_COST = 5;
export const PLAYER_COOLDOWN = 15; // frames
export const PLAYER_RAPID_COOLDOWN = 6; // Fast fire rate
export const PLAYER_INVINCIBILITY_FRAMES = 60;

export const BULLET_SPEED = 12; 
export const BULLET_WIDTH = 12; 
export const BULLET_HEIGHT = 24; 

export const ENEMY_BULLET_SPEED = 6;
export const ENEMY_BULLET_WIDTH = 6;
export const ENEMY_BULLET_HEIGHT = 14;

export const ENEMY_SPAWN_RATE_INITIAL = 60; // Spawn every X frames
export const DIFFICULTY_RAMP_UP = 0.999; // Multiply spawn rate by this every frame

// Boss Constants
export const BOSS_SCORE_INTERVAL = 500; // Legacy (used for difficulty scaling mostly now)
export const BOSS_WIDTH = 120;
export const BOSS_HEIGHT = 100;
export const BOSS_HP_BASE = 50;
export const BOSS_SCORE_VALUE = 200;

export const POWERUP_SIZE = 32;
export const POWERUP_SPEED = 2.5;
export const POWERUP_DURATION = 600; // 10 seconds @ 60fps
export const POWERUP_DROP_CHANCE = 0.15; // 15% chance

// Background Gradients (Start Color -> End Color)
export const LEVEL_BACKGROUNDS = [
  ['#0f172a', '#334155'], // Lvl 1: Classic Slate
  ['#2e1065', '#581c87'], // Lvl 2: Deep Purple
  ['#450a0a', '#991b1b'], // Lvl 3: Red Alert
  ['#022c22', '#115e59'], // Lvl 4: Toxic Green
  ['#172554', '#1e40af'], // Lvl 5: Electric Blue
  ['#270a2a', '#701a75'], // Lvl 6: Magenta Void
];

export const COLORS = {
  player: '#3b82f6', 
  bullet: '#facc15', 
  enemyBullet: '#ef4444', 
  enemyBasic: '#ef4444', 
  enemyZigzag: '#a855f7', 
  enemyFast: '#f97316', 
  enemyTank: '#22c55e', 
  enemyShooter: '#eab308', // Yellow
  enemyBoss: '#db2777', 
  particle: '#ffffff',
  star: '#94a3b8', 
  powerUpRapid: '#eab308', 
  powerUpDouble: '#06b6d4', 
  powerUpSpread: '#ec4899', // Pink
  powerUpShield: '#6366f1', // Indigo
  powerUpHealth: '#ef4444', // Red
};

export const KEY_CODES = {
  LEFT: ['ArrowLeft', 'KeyA'],
  RIGHT: ['ArrowRight', 'KeyD'],
  SHOOT: ['Space', 'Enter'],
};

// Base64 SVG Sprites
export const SPRITES = {
  // Sleek Blue Interceptor
  player: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzIgMkw0MiA0Mkw1OCA1NEwzMiA0OEw2IDU0TDIyIDQyTDMyIDhaIiBmaWxsPSIjM0I4MkY2IiBzdHJva2U9IiM2MEE1RkEiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiAyTDMyIDQ4IiBzdHJva2U9IiMxRTQwQUYiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjMwIiB5PSI0OCIgd2lkdGg9IjQiIGhlaWdodD0iOCIgZmlsbD0iI0Y1OUUwQiIvPjwvc3ZnPg==',
  
  // Rocket Missile
  playerMissile: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAyNCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cGF0aCBkPSJNMTIgMEw0IDE2VjMyTDEyIDQwTDIwIDMyVjE2TDEyIDBaIiBmaWxsPSIjY2JkNTVlIiBzdHJva2U9IiMxZTI5M2IiIHN0cm9rZS13aWR0aD0iMSIvPgogIDxwYXRoIGQ9Ik0xMiAwTDEyIDQwIiBzdHJva2U9IiM5NDc2MDAiLz4KICA8cGF0aCBkPSJNOCAzNkwxMiA0OEwxNiAzNiIgZmlsbD0iI2VmNDQ0NCIvPgo8L3N2Zz4=',

  // Purple Saucer with Dome
  enemyBasic: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZWxsaXBzZSBjeD0iMzIiIGN5PSIzMiIgcng9IjI4IiByeT0iMTIiIGZpbGw9IiM3QzNBRUQiIHN0cm9rZT0iI0M0QjVGRCIgc3Ryb2tlLXdpZHRoPSIyIi8+PGVsbGlwc2UgY3g9IjMyIiBjeT0iMjgiIHJ4PSIxNCIgcnk9IjEwIiBmaWxsPSIjQTc4QkZBIiBzdHJva2U9IiM0QzFEOTUiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMzIiIHI9IjMiIGZpbGw9IiNGQ0QzNEQiLz48Y2lyY2xlIGN4PSI1MiIgY3k9IjMyIiByPSIzIiBmaWxsPSIjRkNEMzREIi8+PGNpcmNsZSBjeD0iMzIiIGN5PSIzOCIgcj0iMyIgZmlsbD0iI0ZDRDM0RCIvPjwvc3ZnPg==',
  
  // Orange Dart Fighter
  enemyFast: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzIgNjBMMTYgMTZMMzIgMjRMNDggMTZMMzIgNjBaIiBmaWxsPSIjRjk3MzE2IiBzdHJva2U9IiNGREJBNzQiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiAyNEwzMiA2MCIgc3Ryb2tlPSIjN0MyRDEyIiBzdHJva2Utd2lkdGg9IjEiLz48cmVjdCB4PSIxNiIgeT0iMTAiIHdpZHRoPSIyIiBoZWlnaHQ9IjEwIiBmaWxsPSIjRkRCQTc0Ii8+PHJlY3QgeD0iNDYiIHk9IjEwIiB3aWR0aD0iMiIgaGVpZ2h0PSIxMCIgZmlsbD0iI0ZEQkE3NCIvPjwvc3ZnPg==',
  
  // Green Fortress Box
  enemyTank: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSI0NCIgaGVpZ2h0PSI0NCIgcng9IjQiIGZpbGw9IiMxNTgwM0QiIHN0cm9rZT0iIzRBREU4MCIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTEwIDEwTDIwIDIwTTU0IDEwTDQ0IDIwTTEwIDU0TDIwIDQ0TTU0IDU0TDQ0IDQ0IiBzdHJva2U9IiMxNDUzMkQiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjEyIiBmaWxsPSIjMjJDNTVFIiBzdHJva2U9IiMxNDUzMkQiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjI4IiB5PSI4IiB3aWR0aD0iOCIgaGVpZ2h0PSIxMiIgZmlsbD0iIzRBREU4MCIvPjwvc3ZnPg==',

  // Gold Arrowhead Striker (New Shooter)
  enemyShooter: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzIgOEw1MiAyNEw1NiA1MkwzMiA0NEw4IDUyTDEyIDI0TDMyIDhaIiBmaWxsPSIjRUFCMzA4IiBzdHJva2U9IiNGRUYwOEEiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA4TDMyIDQ0IiBzdHJva2U9IiM3MTNGMTIiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMjQiIHI9IjYiIGZpbGw9IiNFRjQ0NDQiIHN0cm9rZT0iIzdGMUQxRCIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTEyIDI0TDggMTZNNTIgMjRMNTYgMTYiIHN0cm9rZT0iI0ZFRjA4QSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+',

  // Crimson Dreadnought (New Boss)
  enemyBoss: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEyMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTYwIDVMMTAwIDI1TDExNSA2NUw5MCA5MEw2MCA4MEwzMCA5MEw1IDY1TDIwIDI1TDYwIDVaIiBmaWxsPSIjODMxODQzIiBzdHJva2U9IiNGQkNGRTgiIHN0cm9rZS13aWR0aD0iMyIvPjxjaXJjbGUgY3g9IjYwIiBjeT0iNTAiIHI9IjE2IiBmaWxsPSIjQkUxODVEIiBzdHJva2U9IiNGQkNGRTgiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0yMCAyNUw0MCAzNU0xMDAgMjVMODAgMzVNNSA2NUwzMCA2ME0xMTUgNjVMOTAgNjAiIHN0cm9rZT0iIzUwMDcyNCIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3QgeD0iNTYiIHk9IjgwIiB3aWR0aD0iOCIgaGVpZ2h0PSIxNSIgZmlsbD0iI0Y1OUUwQiIgLz48L3N2Zz4=',

  // Power Up - Rapid Fire (Yellow Bolt)
  powerUpRapid: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iI2VhYjMwOCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8cGF0aCBkPSJNMTggNkwxMCAxNkgxNkwxNCAyNkwyMiAxNkgxNkwxOCA2WiIgZmlsbD0iI2ZmZiIvPgo8L3N2Zz4=',

  // Power Up - Double Shot (Cyan Bullets)
  powerUpDouble: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iIzA2YjZkNCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8cGF0aCBkPSJNMTIgMTJWMjBIMTQiIGZpbGw9IiNmZmYiLz4KICA8cGF0aCBkPSJNMjAgMTJWMjBIMjIiIGZpbGw9IiNmZmYiLz4KICA8cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSI0IiBoZWlnaHQ9IjEyIiBmaWxsPSIjZmZmIi8+CiAgPHJlY3QgeD0iMTgiIHk9IjEwIiB3aWR0aD0iNCIgaGVpZ2h0PSIxMiIgZmlsbD0iI2ZmZiIvPgo8L3N2Zz4=',

  // Power Up - Spread Shot (Pink Dots)
  powerUpSpread: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iI2VjNDg5OSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjEwIiByPSIzIiBmaWxsPSIjZmZmIi8+CiAgPGNpcmNsZSBjeD0iMTAiIGN5PSIyMiIgcj0iMyIgZmlsbD0iI2ZmZiIvPgogIDxjaXJjbGUgY3g9IjIyIiBjeT0iMjIiIHI9IjMiIGZpbGw9IiNmZmYiLz4KPC9zdmc+',

  // Power Up - Shield (Indigo Ring)
  powerUpShield: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iIzYzNjZmMSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSI4IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8L3N2Zz4=',

  // Power Up - Health (Red Cross)
  powerUpHealth: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxNSIgZmlsbD0iI2VmNDQ0NCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8cGF0aCBkPSJNMTQgOHY4SDh2NGg2djhoNHYtOGg2di00aC02VjhoLTR6IiBmaWxsPSIjZmZmIi8+Cjwvc3ZnPg=='
};

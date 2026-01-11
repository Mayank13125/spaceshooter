import React, { useEffect, useRef, useCallback } from 'react';
import { GameState, Player, Bullet, Enemy, Particle, Star, PowerUp } from '../types';
import * as Constants from '../constants';

interface GameEngineProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  setScore: (score: number) => void;
  setFinalScore: (score: number) => void;
  onStatsUpdate: (stats: { hp: number, maxHp: number, energy: number, maxEnergy: number }) => void;
}

const MAX_PARTICLES = 200; // Increased cap slightly for smoother trails + explosions

export const GameEngine: React.FC<GameEngineProps> = ({ 
  gameState, 
  setGameState, 
  setScore,
  setFinalScore,
  onStatsUpdate
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Music System Refs
  const musicNextNoteTimeRef = useRef(0);
  const musicNoteIndexRef = useRef(0);
  const musicTimerIDRef = useRef<number | null>(null);
  const isMusicPlayingRef = useRef(false);

  // Images Refs
  const playerImageRef = useRef<HTMLImageElement | null>(null);
  const playerMissileImageRef = useRef<HTMLImageElement | null>(null);
  const enemyBasicImageRef = useRef<HTMLImageElement | null>(null);
  const enemyFastImageRef = useRef<HTMLImageElement | null>(null);
  const enemyTankImageRef = useRef<HTMLImageElement | null>(null);
  const enemyShooterImageRef = useRef<HTMLImageElement | null>(null);
  const enemyBossImageRef = useRef<HTMLImageElement | null>(null);
  const powerUpRapidImageRef = useRef<HTMLImageElement | null>(null);
  const powerUpDoubleImageRef = useRef<HTMLImageElement | null>(null);
  const powerUpSpreadImageRef = useRef<HTMLImageElement | null>(null);
  const powerUpShieldImageRef = useRef<HTMLImageElement | null>(null);
  const powerUpHealthImageRef = useRef<HTMLImageElement | null>(null);
  
  // Mutable game state held in refs to avoid re-renders during game loop
  const scoreRef = useRef(0);
  const frameCountRef = useRef(0);
  const spawnRateRef = useRef(Constants.ENEMY_SPAWN_RATE_INITIAL);
  const isBossActiveRef = useRef(false);
  const bossCountRef = useRef(0);
  
  // Level System Refs
  const levelRef = useRef(1);
  const levelKillsRef = useRef(0);
  const notificationRef = useRef<{text: string, life: number} | null>(null);
  
  // Inputs
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const touchX = useRef<number | null>(null);
  const isTouching = useRef(false);

  // Entities
  const playerRef = useRef<Player>({
    id: 'player',
    x: Constants.CANVAS_WIDTH / 2 - Constants.PLAYER_WIDTH / 2,
    y: Constants.CANVAS_HEIGHT - Constants.PLAYER_HEIGHT - 20,
    width: Constants.PLAYER_WIDTH,
    height: Constants.PLAYER_HEIGHT,
    color: Constants.COLORS.player,
    vx: 0,
    hp: Constants.PLAYER_MAX_HP,
    maxHp: Constants.PLAYER_MAX_HP,
    energy: Constants.PLAYER_MAX_ENERGY,
    maxEnergy: Constants.PLAYER_MAX_ENERGY,
    invincibleUntil: 0,
    powerUps: {
        rapidFireUntil: 0,
        doubleShotUntil: 0,
        spreadShotUntil: 0,
        shield: false
    }
  });
  
  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<Star[]>([]);
  const playerCooldownRef = useRef(0);

  // Sound System
  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
    }
    return () => {
        if (musicTimerIDRef.current) clearTimeout(musicTimerIDRef.current);
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
            audioCtxRef.current.close().catch(() => {});
        }
    };
  }, []);

  const resumeAudioContext = useCallback(() => {
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  // Music Logic
  const startMusic = useCallback(() => {
      if (isMusicPlayingRef.current || !audioCtxRef.current) return;
      
      // Resume if suspended
      resumeAudioContext();

      isMusicPlayingRef.current = true;
      musicNextNoteTimeRef.current = audioCtxRef.current.currentTime + 0.1;
      musicNoteIndexRef.current = 0;
      scheduler();
  }, [resumeAudioContext]);

  const stopMusic = useCallback(() => {
      isMusicPlayingRef.current = false;
      if (musicTimerIDRef.current) {
          clearTimeout(musicTimerIDRef.current);
          musicTimerIDRef.current = null;
      }
  }, []);

  const scheduler = useCallback(() => {
      if (!isMusicPlayingRef.current || !audioCtxRef.current) return;

      const TEMPO = 110;
      const SECONDS_PER_BEAT = 60.0 / TEMPO;
      const NOTE_DURATION = SECONDS_PER_BEAT / 4; // 16th notes

      // Lookahead: Schedule notes for the next 0.1 seconds
      while (musicNextNoteTimeRef.current < audioCtxRef.current.currentTime + 0.1) {
          scheduleNote(musicNoteIndexRef.current, musicNextNoteTimeRef.current);
          musicNextNoteTimeRef.current += NOTE_DURATION;
          musicNoteIndexRef.current++;
      }
      musicTimerIDRef.current = window.setTimeout(scheduler, 25);
  }, []);

  const scheduleNote = useCallback((noteIndex: number, time: number) => {
      if (!audioCtxRef.current) return;
      
      const patternLength = 32;
      const step = noteIndex % patternLength;
      
      // Frequencies
      const C2 = 65.41, Eb2 = 77.78, F2 = 87.31, G2 = 98.00, Bb2 = 116.54;
      const C3 = 130.81, Eb3 = 155.56, F3 = 174.61, G3 = 196.00, Bb3 = 233.08;
      
      // Bass Line (Sawtooth)
      let bassFreq = null;
      // Driving 16th note bass pattern
      const bassPattern = [
          C2, C2, Eb2, C2, F2, C2, G2, Bb2,
          C2, C2, Eb2, C2, F2, C2, G2, Bb2,
          C2, C2, Eb2, C2, F2, C2, G2, Bb2,
          C2, C2, Eb2, C2, G2, F2, Eb2, 73.42 // 73.42 is D2
      ];
      
      bassFreq = bassPattern[step];

      if (bassFreq) {
          const osc = audioCtxRef.current.createOscillator();
          const gain = audioCtxRef.current.createGain();
          osc.connect(gain);
          gain.connect(audioCtxRef.current.destination);
          
          osc.type = 'sawtooth';
          osc.frequency.value = bassFreq;
          
          // Filter for retro bass punch
          gain.gain.setValueAtTime(0.08, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15); // Short snappy bass
          
          osc.start(time);
          osc.stop(time + 0.15);
      }

      // Lead Melody (Square - 8-bit style)
      // Play on specific steps
      let leadFreq = null;
      // Simple Arp/Melody
      if (step === 0) leadFreq = C3;
      if (step === 4) leadFreq = Eb3;
      if (step === 8) leadFreq = G3;
      if (step === 12) leadFreq = F3;
      if (step === 16) leadFreq = C3;
      if (step === 20) leadFreq = Bb3;
      if (step === 24) leadFreq = G3;
      if (step === 28) leadFreq = F3;

      if (leadFreq) {
          const osc = audioCtxRef.current.createOscillator();
          const gain = audioCtxRef.current.createGain();
          osc.connect(gain);
          gain.connect(audioCtxRef.current.destination);
          
          osc.type = 'square';
          osc.frequency.value = leadFreq;
          
          gain.gain.setValueAtTime(0.05, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4); 
          
          osc.start(time);
          osc.stop(time + 0.4);
      }
      
      // Hi-Hat Noise (White Noise Buffer)
      // Every 4 steps (quarter note)
      if (step % 4 === 2) { // Off-beat hat
          const bufferSize = audioCtxRef.current.sampleRate * 0.05; // 0.05s
          const buffer = audioCtxRef.current.createBuffer(1, bufferSize, audioCtxRef.current.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
              data[i] = Math.random() * 2 - 1;
          }
          const noise = audioCtxRef.current.createBufferSource();
          noise.buffer = buffer;
          const noiseGain = audioCtxRef.current.createGain();
          noise.connect(noiseGain);
          noiseGain.connect(audioCtxRef.current.destination);
          noiseGain.gain.setValueAtTime(0.03, time);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
          noise.start(time);
      }

  }, []);

  // Sync music state with game state
  useEffect(() => {
      if (gameState === GameState.PLAYING) {
          startMusic();
      } else {
          stopMusic();
      }
  }, [gameState, startMusic, stopMusic]);

  const playSound = useCallback((type: 'shoot' | 'explosion' | 'powerup' | 'hit' | 'levelup') => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    
    // Ensure we try to resume if suspended (common on mobile)
    if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
    }

    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'shoot') {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
        gain.gain.setValueAtTime(0.03, now); 
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'explosion') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.3);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'powerup') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.2);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.15);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'levelup') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554, now + 0.1);
        osc.frequency.setValueAtTime(659, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.0, now + 0.6);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.6);
    }
  }, []);

  // Initialization
  const initGame = useCallback(() => {
    scoreRef.current = 0;
    setScore(0);
    frameCountRef.current = 0;
    spawnRateRef.current = Constants.ENEMY_SPAWN_RATE_INITIAL;
    isBossActiveRef.current = false;
    bossCountRef.current = 0;
    levelRef.current = 1;
    levelKillsRef.current = 0;
    notificationRef.current = { text: "LEVEL 1", life: 120 };
    
    playerRef.current = {
      id: 'player',
      x: Constants.CANVAS_WIDTH / 2 - Constants.PLAYER_WIDTH / 2,
      y: Constants.CANVAS_HEIGHT - Constants.PLAYER_HEIGHT - 20,
      width: Constants.PLAYER_WIDTH,
      height: Constants.PLAYER_HEIGHT,
      color: Constants.COLORS.player,
      vx: 0,
      hp: Constants.PLAYER_MAX_HP,
      maxHp: Constants.PLAYER_MAX_HP,
      energy: Constants.PLAYER_MAX_ENERGY,
      maxEnergy: Constants.PLAYER_MAX_ENERGY,
      invincibleUntil: 0,
      powerUps: {
        rapidFireUntil: 0,
        doubleShotUntil: 0,
        spreadShotUntil: 0,
        shield: false
      }
    };
    
    bulletsRef.current = [];
    enemiesRef.current = [];
    powerUpsRef.current = [];
    particlesRef.current = [];
    playerCooldownRef.current = 0;

    // Create starfield
    const stars: Star[] = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * Constants.CANVAS_WIDTH,
        y: Math.random() * Constants.CANVAS_HEIGHT,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 3 + 0.5,
        brightness: Math.random(),
      });
    }
    starsRef.current = stars;
    playSound('levelup');
  }, [setScore, playSound]);

  // Load Sprites
  useEffect(() => {
    const pImg = new Image(); pImg.src = Constants.SPRITES.player; playerImageRef.current = pImg;
    const pmImg = new Image(); pmImg.src = Constants.SPRITES.playerMissile; playerMissileImageRef.current = pmImg;
    const eBasicImg = new Image(); eBasicImg.src = Constants.SPRITES.enemyBasic; enemyBasicImageRef.current = eBasicImg;
    const eFastImg = new Image(); eFastImg.src = Constants.SPRITES.enemyFast; enemyFastImageRef.current = eFastImg;
    const eTankImg = new Image(); eTankImg.src = Constants.SPRITES.enemyTank; enemyTankImageRef.current = eTankImg;
    const eShooterImg = new Image(); eShooterImg.src = Constants.SPRITES.enemyShooter; enemyShooterImageRef.current = eShooterImg;
    const eBossImg = new Image(); eBossImg.src = Constants.SPRITES.enemyBoss; enemyBossImageRef.current = eBossImg;
    
    const puRapidImg = new Image(); puRapidImg.src = Constants.SPRITES.powerUpRapid; powerUpRapidImageRef.current = puRapidImg;
    const puDoubleImg = new Image(); puDoubleImg.src = Constants.SPRITES.powerUpDouble; powerUpDoubleImageRef.current = puDoubleImg;
    const puSpreadImg = new Image(); puSpreadImg.src = Constants.SPRITES.powerUpSpread; powerUpSpreadImageRef.current = puSpreadImg;
    const puShieldImg = new Image(); puShieldImg.src = Constants.SPRITES.powerUpShield; powerUpShieldImageRef.current = puShieldImg;
    const puHealthImg = new Image(); puHealthImg.src = Constants.SPRITES.powerUpHealth; powerUpHealthImageRef.current = puHealthImg;
  }, []);

  // Input Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
        resumeAudioContext();
        keysPressed.current[e.code] = true; 
    };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [resumeAudioContext]);

  // Game Loop
  const update = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;

    frameCountRef.current++;
    const currentFrame = frameCountRef.current;

    // Regen Energy
    if (playerRef.current.energy < playerRef.current.maxEnergy) {
        playerRef.current.energy = Math.min(
            playerRef.current.maxEnergy, 
            playerRef.current.energy + Constants.PLAYER_ENERGY_REGEN
        );
    }

    // 1. Player Movement (Mobile Priority)
    if (touchX.current !== null) {
        // Smooth Follow Logic for Touch
        const targetX = touchX.current - playerRef.current.width / 2;
        // Clamp target to screen
        const clampedTarget = Math.max(0, Math.min(Constants.CANVAS_WIDTH - playerRef.current.width, targetX));
        
        // Lerp factor (0.1 = slow, 0.5 = medium, 1.0 = instant)
        // 0.3 provides a responsive but smooth feel
        const lerp = 0.3;
        playerRef.current.x += (clampedTarget - playerRef.current.x) * lerp;
    } else {
        // Keyboard Logic
        let dx = 0;
        if (Constants.KEY_CODES.LEFT.some(code => keysPressed.current[code])) dx = -1;
        if (Constants.KEY_CODES.RIGHT.some(code => keysPressed.current[code])) dx = 1;
        
        playerRef.current.x += dx * Constants.PLAYER_SPEED;
    }

    // Boundary Check
    if (playerRef.current.x < 0) playerRef.current.x = 0;
    if (playerRef.current.x > Constants.CANVAS_WIDTH - playerRef.current.width) 
      playerRef.current.x = Constants.CANVAS_WIDTH - playerRef.current.width;

    // Player Engine Trail
    if (frameCountRef.current % 3 === 0) { // Made subtle (less frequent)
       particlesRef.current.push({
           id: 'trail_p_' + Math.random(),
           x: playerRef.current.x + playerRef.current.width / 2 + (Math.random() * 4 - 2), // More centralized
           y: playerRef.current.y + playerRef.current.height - 5,
           vx: (Math.random() - 0.5) * 0.5,
           vy: Math.random() * 2 + 1, // Downward trail
           life: 10,
           maxLife: 10,
           width: Math.random() * 2 + 1, // Smaller particles
           height: Math.random() * 2 + 1,
           color: '#60a5fa' // Match player blue
       });
    }

    // 2. Shooting
    if (playerCooldownRef.current > 0) playerCooldownRef.current--;
    
    const isRapidFire = playerRef.current.powerUps.rapidFireUntil > currentFrame;
    const isDoubleShot = playerRef.current.powerUps.doubleShotUntil > currentFrame;
    const isSpreadShot = playerRef.current.powerUps.spreadShotUntil > currentFrame;

    if (playerCooldownRef.current <= 0 && playerRef.current.energy >= Constants.PLAYER_SHOOT_COST) {
      const cooldownTime = isRapidFire ? Constants.PLAYER_RAPID_COOLDOWN : Constants.PLAYER_COOLDOWN;
      
      const fireBullet = (xOffset: number, vx: number = 0) => {
        bulletsRef.current.push({
            id: Math.random().toString(),
            x: playerRef.current.x + playerRef.current.width / 2 - Constants.BULLET_WIDTH / 2 + xOffset,
            y: playerRef.current.y - 10,
            width: Constants.BULLET_WIDTH,
            height: Constants.BULLET_HEIGHT,
            color: Constants.COLORS.bullet,
            vy: -Constants.BULLET_SPEED,
            vx: vx,
            damage: 1,
            owner: 'player',
            pierce: 3,
            hitIds: []
          });
      };

      if (isSpreadShot) {
          fireBullet(0, 0); // Center
          fireBullet(-10, -2); // Left
          fireBullet(10, 2); // Right
      } else if (isDoubleShot) {
        fireBullet(-10);
        fireBullet(10);
      } else {
        fireBullet(0);
      }

      playerRef.current.energy -= Constants.PLAYER_SHOOT_COST;
      playSound('shoot');
      playerCooldownRef.current = cooldownTime;
    }

    // 3. Update Bullets
    bulletsRef.current.forEach(b => {
      // Homing Missile Logic
      if (b.owner === 'enemy' && b.isTracking && playerRef.current) {
         // Simple steering
         const cx = b.x + b.width / 2;
         const cy = b.y + b.height / 2;
         const px = playerRef.current.x + playerRef.current.width / 2;
         const py = playerRef.current.y + playerRef.current.height / 2;
         
         const dx = px - cx;
         const dy = py - cy;
         const angle = Math.atan2(dy, dx);
         
         // Turn rate (0.0 to 1.0)
         const turnRate = 0.08;
         const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
         
         // Interpolate velocity
         b.vx = b.vx * (1 - turnRate) + Math.cos(angle) * speed * turnRate;
         b.vy = b.vy * (1 - turnRate) + Math.sin(angle) * speed * turnRate;
      }

      b.y += b.vy;
      b.x += (b.vx || 0);
      if (b.y < -50 || b.y > Constants.CANVAS_HEIGHT + 50 || b.x < 0 || b.x > Constants.CANVAS_WIDTH) {
          b.markedForDeletion = true;
      }
      
      // Missile trail
      if (b.isTracking && frameCountRef.current % 4 === 0) {
         particlesRef.current.push({
             id: 'msl_' + Math.random(),
             x: b.x + b.width/2,
             y: b.y + b.height/2,
             vx: 0, vy: 0,
             life: 15, maxLife: 15,
             width: 4, height: 4,
             color: '#9ca3af'
         });
      }
    });

    // 4. Level System & Spawning
    
    // Check for Level Up
    const enemiesToKillForLevel = 10 + (levelRef.current * 2);
    // Boss appears every 5 levels
    const isBossLevel = levelRef.current % 5 === 0;

    if (!isBossActiveRef.current && levelKillsRef.current >= enemiesToKillForLevel && !isBossLevel) {
        levelRef.current++;
        levelKillsRef.current = 0;
        spawnRateRef.current = Constants.ENEMY_SPAWN_RATE_INITIAL; // Reset spawn rate slightly
        notificationRef.current = { text: `LEVEL ${levelRef.current}`, life: 120 };
        playSound('levelup');
    }
    else if (!isBossActiveRef.current && isBossLevel && levelKillsRef.current >= enemiesToKillForLevel) {
        // Trigger Boss
        isBossActiveRef.current = true;
        const bossHP = Constants.BOSS_HP_BASE + (bossCountRef.current * 30);
        enemiesRef.current.push({
            id: 'boss_' + Math.random().toString(),
            x: Constants.CANVAS_WIDTH / 2 - Constants.BOSS_WIDTH / 2,
            y: -Constants.BOSS_HEIGHT,
            width: Constants.BOSS_WIDTH,
            height: Constants.BOSS_HEIGHT,
            color: Constants.COLORS.enemyBoss,
            type: 'boss',
            vx: 2,
            vy: 1,
            hp: bossHP,
            maxHp: bossHP,
            scoreValue: Constants.BOSS_SCORE_VALUE
        });
        notificationRef.current = { text: "BOSS WARNING", life: 180 };
    }

    // Regular Spawning
    if (!isBossActiveRef.current) {
        spawnRateRef.current = Math.max(20, spawnRateRef.current * Constants.DIFFICULTY_RAMP_UP);
        if (frameCountRef.current % Math.floor(spawnRateRef.current) === 0) {
            let availableTypes: Enemy['type'][] = ['basic'];
            
            if (levelRef.current >= 2) availableTypes.push('fast');
            if (levelRef.current >= 3) availableTypes.push('zigzag');
            if (levelRef.current >= 4) availableTypes.push('shooter');
            if (levelRef.current >= 5) availableTypes.push('tank');

            const type = availableTypes[Math.floor(Math.random() * availableTypes.length)];
            
            let hp = 1;
            let width = 48;
            let height = 48;
            let vy = 2;
            let vx = 0;
            let color = Constants.COLORS.enemyBasic;
            let scoreValue = 10;

            if (type === 'zigzag') { color = Constants.COLORS.enemyZigzag; vy = 3; scoreValue = 20; }
            else if (type === 'fast') { color = Constants.COLORS.enemyFast; vy = 5; scoreValue = 30; width = 40; height = 40; }
            else if (type === 'tank') { color = Constants.COLORS.enemyTank; vy = 1; hp = 5; width = 64; height = 64; scoreValue = 100; }
            else if (type === 'shooter') { color = Constants.COLORS.enemyShooter; vy = 1.5; scoreValue = 40; }

            enemiesRef.current.push({
                id: Math.random().toString(),
                x: Math.random() * (Constants.CANVAS_WIDTH - width),
                y: -height,
                width, height, color, vy, vx, hp, maxHp: hp, type, scoreValue
            });
        }
    }

    // 5. Update Enemies & Logic
    enemiesRef.current.forEach(e => {
      
      // Enemy Engine Trail
      if (e.y > -50 && e.y < Constants.CANVAS_HEIGHT && frameCountRef.current % 10 === 0) {
          particlesRef.current.push({
              id: 'trail_e_' + Math.random(),
              x: e.x + e.width / 2 + (Math.random() * 4 - 2), // Slight spread
              y: e.y + 5, // Top of enemy
              vx: (Math.random() - 0.5) * 0.5,
              vy: - (Math.random() * 2 + 1), // Upward trail
              life: 12,
              maxLife: 12,
              width: 2, // Smaller, subtle
              height: 2,
              color: e.color
          });
      }

      if (e.type === 'boss') {
          // Boss Logic
          if (e.y < 50) {
              e.y += e.vy;
          } else {
              e.x += e.vx;
              if (e.x <= 0 || e.x + e.width >= Constants.CANVAS_WIDTH) {
                  e.vx = -e.vx;
              }
          }

          // Boss Shooting
          if (Math.random() < 0.03) { 
             [-1.5, 0, 1.5].forEach(vxOffset => {
                bulletsRef.current.push({
                    id: Math.random().toString(),
                    x: e.x + e.width / 2 - Constants.ENEMY_BULLET_WIDTH / 2,
                    y: e.y + e.height - 20,
                    width: Constants.ENEMY_BULLET_WIDTH * 1.5,
                    height: Constants.ENEMY_BULLET_HEIGHT * 1.5,
                    color: '#db2777',
                    vy: Constants.ENEMY_BULLET_SPEED,
                    vx: vxOffset * 1.5, // Add angled shots for boss
                    damage: 1,
                    owner: 'enemy',
                    pierce: 1,
                    hitIds: []
                });
             });
          }
      } else {
        // Normal Enemy Logic
        e.y += e.vy;
        if (e.type === 'zigzag') {
            e.x += Math.sin(e.y * 0.05) * 3;
            if (e.x < 0) e.x = 0;
            if (e.x > Constants.CANVAS_WIDTH - e.width) e.x = Constants.CANVAS_WIDTH - e.width;
        }
        if (e.y > Constants.CANVAS_HEIGHT) e.markedForDeletion = true;
        
        // Enemy Shooting
        let shootChance = 0;
        let bulletSpeed = Constants.ENEMY_BULLET_SPEED;
        let isTracking = false;
        
        if (e.type === 'basic') shootChance = 0.002; // Small chance for basic to shoot
        if (e.type === 'zigzag') shootChance = 0.005;
        if (e.type === 'tank') {
            shootChance = 0.015;
            isTracking = true; // Tank shoots homing missiles
            bulletSpeed = Constants.ENEMY_BULLET_SPEED * 0.7; // Slower for missiles
        }
        if (e.type === 'fast') shootChance = 0.008;
        if (e.type === 'shooter') {
            shootChance = 0.04; 
            bulletSpeed = Constants.ENEMY_BULLET_SPEED * 1.3; 
        }

        if (Math.random() < shootChance && e.y > 0 && e.y < Constants.CANVAS_HEIGHT - 200) {
            bulletsRef.current.push({
                id: Math.random().toString(),
                x: e.x + e.width / 2 - Constants.ENEMY_BULLET_WIDTH / 2,
                y: e.y + e.height,
                width: Constants.ENEMY_BULLET_WIDTH,
                height: Constants.ENEMY_BULLET_HEIGHT,
                color: isTracking ? '#ff0000' : (e.type === 'shooter' ? '#fb923c' : Constants.COLORS.enemyBullet),
                vy: bulletSpeed,
                vx: 0,
                damage: 1,
                owner: 'enemy',
                pierce: 1,
                hitIds: [],
                isTracking: isTracking
            });

            // Muzzle flash particle effect
            particlesRef.current.push({
                id: 'muzzle_' + Math.random(),
                x: e.x + e.width / 2 - 4,
                y: e.y + e.height - 4,
                vx: 0,
                vy: 0,
                life: 5,
                maxLife: 5,
                width: 8,
                height: 8,
                color: '#ffffff'
            });
        }
      }
    });

    // 6. Collision Detection
    bulletsRef.current.forEach(b => {
      // Player hitting Enemy
      if (b.owner === 'player') {
        enemiesRef.current.forEach(e => {
          if (!b.markedForDeletion && !e.markedForDeletion &&
              !b.hitIds.includes(e.id) && 
              b.x < e.x + e.width && b.x + b.width > e.x &&
              b.y < e.y + e.height && b.y + b.height > e.y) {
            
            e.hp -= b.damage;
            b.hitIds.push(e.id);
            b.pierce -= 1;
            if (b.pierce <= 0) b.markedForDeletion = true;
            
            // Hit Particles
            for(let i=0; i<3; i++) {
              particlesRef.current.push({
                id: Math.random().toString(),
                x: b.x, y: b.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
                life: 10, maxLife: 10, width: 2, height: 2, color: '#fff'
              });
            }

            if (e.hp <= 0) {
              e.markedForDeletion = true;
              scoreRef.current += e.scoreValue;
              setScore(scoreRef.current); 
              
              if (e.type !== 'boss') {
                  levelKillsRef.current++;
              }
              
              playSound('explosion');

              // Boss Death Specifics
              if (e.type === 'boss') {
                  isBossActiveRef.current = false;
                  bossCountRef.current += 1;
                  levelRef.current++; // Defeating boss advances level
                  levelKillsRef.current = 0;
                  notificationRef.current = { text: `LEVEL ${levelRef.current}`, life: 120 };
                  playSound('levelup');

                  // Massive Explosion
                  for(let i=0; i<80; i++) {
                    const speed = Math.random() * 12 + 4;
                    const angle = Math.random() * Math.PI * 2;
                    const pColor = [e.color, '#fff', '#fbbf24', '#ef4444'][Math.floor(Math.random() * 4)];
                    
                    particlesRef.current.push({
                        id: Math.random().toString(),
                        x: e.x + e.width/2, y: e.y + e.height/2,
                        vx: Math.cos(angle) * speed, 
                        vy: Math.sin(angle) * speed,
                        life: 50 + Math.random() * 50, 
                        maxLife: 100, 
                        width: Math.random() * 6 + 3, 
                        height: Math.random() * 6 + 3, 
                        color: pColor
                    });
                  }
                  
                  // Boss Drops Spread Shot or Shield
                  const puType = Math.random() > 0.5 ? 'spread_shot' : 'shield';
                  powerUpsRef.current.push({
                    id: Math.random().toString(),
                    x: e.x + e.width/2 - Constants.POWERUP_SIZE/2,
                    y: e.y + e.height/2,
                    width: Constants.POWERUP_SIZE,
                    height: Constants.POWERUP_SIZE,
                    color: puType === 'spread_shot' ? Constants.COLORS.powerUpSpread : Constants.COLORS.powerUpShield,
                    type: puType as 'spread_shot' | 'shield',
                    vy: Constants.POWERUP_SPEED
                  });

              } else {
                  // Normal Enemy Explosion
                  for(let i=0; i<20; i++) {
                    const speed = Math.random() * 6 + 2;
                    const angle = Math.random() * Math.PI * 2;
                    const pColor = [e.color, '#fbbf24', '#ffffff'][Math.floor(Math.random() * 3)];
                    particlesRef.current.push({
                        id: Math.random().toString(),
                        x: e.x + e.width/2, y: e.y + e.height/2,
                        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                        life: 20 + Math.random() * 20, maxLife: 40, width: Math.random() * 4 + 2, height: Math.random() * 4 + 2, color: pColor
                    });
                  }

                  // Drop PowerUp Chance
                  if (Math.random() < Constants.POWERUP_DROP_CHANCE) {
                      const rand = Math.random();
                      let type: PowerUp['type'] = 'rapid_fire';
                      let pColor = Constants.COLORS.powerUpRapid;

                      if (rand < 0.25) { type = 'double_shot'; pColor = Constants.COLORS.powerUpDouble; }
                      else if (rand < 0.50) { type = 'spread_shot'; pColor = Constants.COLORS.powerUpSpread; }
                      else if (rand < 0.75) { type = 'shield'; pColor = Constants.COLORS.powerUpShield; }
                      else { type = 'health'; pColor = Constants.COLORS.powerUpHealth; }

                      powerUpsRef.current.push({
                          id: Math.random().toString(),
                          x: e.x + e.width/2 - Constants.POWERUP_SIZE/2,
                          y: e.y + e.height/2,
                          width: Constants.POWERUP_SIZE,
                          height: Constants.POWERUP_SIZE,
                          color: pColor,
                          type: type,
                          vy: Constants.POWERUP_SPEED
                      });
                  }
              }
            } else {
                playSound('hit');
            }
          }
        });
      }
      
      // Enemy hitting Player
      if (b.owner === 'enemy') {
          if (!b.markedForDeletion && playerRef.current.invincibleUntil <= frameCountRef.current &&
              b.x < playerRef.current.x + playerRef.current.width - 10 && b.x + b.width > playerRef.current.x + 10 &&
              b.y < playerRef.current.y + playerRef.current.height - 5 && b.y + b.height > playerRef.current.y + 10) {
              
              b.markedForDeletion = true;
              
              if (playerRef.current.powerUps.shield) {
                  playerRef.current.powerUps.shield = false;
                  playerRef.current.invincibleUntil = frameCountRef.current + 30; // Short invincibility on shield break
                  playSound('hit');
                  // Shield break particles
                  for(let i=0; i<15; i++) {
                    particlesRef.current.push({
                        id: Math.random().toString(),
                        x: playerRef.current.x + playerRef.current.width/2, y: playerRef.current.y + playerRef.current.height/2,
                        vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10,
                        life: 20, maxLife: 20, width: 3, height: 3, color: Constants.COLORS.powerUpShield
                    });
                  }
              } else {
                  playerRef.current.hp -= b.damage;
                  playerRef.current.invincibleUntil = frameCountRef.current + Constants.PLAYER_INVINCIBILITY_FRAMES;
                  playSound('hit');
                  
                  // Hit Effect
                  for(let i=0; i<20; i++) {
                        particlesRef.current.push({
                            id: Math.random().toString(),
                            x: playerRef.current.x + playerRef.current.width/2, y: playerRef.current.y + playerRef.current.height/2,
                            vx: (Math.random() - 0.5) * 15, vy: (Math.random() - 0.5) * 15,
                            life: 40, maxLife: 40, width: 3, height: 3, color: Constants.COLORS.player
                        });
                  }
                  if (playerRef.current.hp <= 0) {
                      playSound('explosion');
                      setFinalScore(scoreRef.current);
                      setGameState(GameState.GAME_OVER);
                  }
              }
          }
      }
    });

    // Enemy Collision with Player
    if (playerRef.current.invincibleUntil <= frameCountRef.current) {
      enemiesRef.current.forEach(e => {
        if (!e.markedForDeletion && 
            e.x < playerRef.current.x + playerRef.current.width - 10 && e.x + e.width > playerRef.current.x + 10 &&
            e.y < playerRef.current.y + playerRef.current.height - 10 && e.y + e.height > playerRef.current.y + 10) {
          
          if (e.type !== 'boss') {
              e.markedForDeletion = true;
          }
          
          if (playerRef.current.powerUps.shield) {
              playerRef.current.powerUps.shield = false;
              playerRef.current.invincibleUntil = frameCountRef.current + 30;
              playSound('hit');
          } else {
              playerRef.current.hp--;
              playerRef.current.invincibleUntil = frameCountRef.current + Constants.PLAYER_INVINCIBILITY_FRAMES;
              playSound('hit');
              
              for(let i=0; i<20; i++) {
                 particlesRef.current.push({
                    id: Math.random().toString(),
                    x: playerRef.current.x + playerRef.current.width/2, y: playerRef.current.y + playerRef.current.height/2,
                    vx: (Math.random() - 0.5) * 15, vy: (Math.random() - 0.5) * 15,
                    life: 40, maxLife: 40, width: 3, height: 3, color: Constants.COLORS.player
                  });
              }
              if (playerRef.current.hp <= 0) {
                playSound('explosion');
                setFinalScore(scoreRef.current);
                setGameState(GameState.GAME_OVER);
              }
          }
        }
      });
    }

    // 7. Update PowerUps
    powerUpsRef.current.forEach(p => {
        p.y += p.vy;
        if (p.y > Constants.CANVAS_HEIGHT) p.markedForDeletion = true;

        // Check collision with player
        if (!p.markedForDeletion && 
            p.x < playerRef.current.x + playerRef.current.width &&
            p.x + p.width > playerRef.current.x &&
            p.y < playerRef.current.y + playerRef.current.height &&
            p.y + p.height > playerRef.current.y) {
            
            p.markedForDeletion = true;
            playSound('powerup');
            
            // Apply PowerUp
            if (p.type === 'rapid_fire') {
                playerRef.current.powerUps.rapidFireUntil = currentFrame + Constants.POWERUP_DURATION;
            } else if (p.type === 'double_shot') {
                playerRef.current.powerUps.doubleShotUntil = currentFrame + Constants.POWERUP_DURATION;
            } else if (p.type === 'spread_shot') {
                playerRef.current.powerUps.spreadShotUntil = currentFrame + Constants.POWERUP_DURATION;
            } else if (p.type === 'shield') {
                playerRef.current.powerUps.shield = true;
            } else if (p.type === 'health') {
                if (playerRef.current.hp < playerRef.current.maxHp) {
                    playerRef.current.hp++;
                }
            }

            // PowerUp Text/Particle Effect
            for(let i=0; i<10; i++) {
                particlesRef.current.push({
                  id: Math.random().toString(),
                  x: p.x + p.width/2, y: p.y + p.height/2,
                  vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5,
                  life: 30, maxLife: 30, width: 3, height: 3, color: p.color
                });
            }
        }
    });

    // 8. Particles & Stars
    // Optimized particle limiting
    if (particlesRef.current.length > MAX_PARTICLES) {
        // Remove oldest particles if exceeding limit
        particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
    
    particlesRef.current.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life--;
      if (p.life <= 0) p.markedForDeletion = true;
    });
    starsRef.current.forEach(s => {
      s.y += s.speed;
      if (s.y > Constants.CANVAS_HEIGHT) { s.y = 0; s.x = Math.random() * Constants.CANVAS_WIDTH; }
    });

    // Emit Stats Update
    onStatsUpdate({
        hp: playerRef.current.hp,
        maxHp: playerRef.current.maxHp,
        energy: playerRef.current.energy,
        maxEnergy: playerRef.current.maxEnergy
    });

    // Cleanup
    bulletsRef.current = bulletsRef.current.filter(e => !e.markedForDeletion);
    enemiesRef.current = enemiesRef.current.filter(e => !e.markedForDeletion);
    powerUpsRef.current = powerUpsRef.current.filter(e => !e.markedForDeletion);
    particlesRef.current = particlesRef.current.filter(e => !e.markedForDeletion);
    
    // Notification cleanup
    if (notificationRef.current) {
        notificationRef.current.life--;
        if (notificationRef.current.life <= 0) notificationRef.current = null;
    }

  }, [gameState, setFinalScore, setGameState, setScore, playSound, onStatsUpdate]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    const bgIndex = (levelRef.current - 1) % Constants.LEVEL_BACKGROUNDS.length;
    const bgColors = Constants.LEVEL_BACKGROUNDS[bgIndex];
    
    const gradient = ctx.createLinearGradient(0, 0, 0, Constants.CANVAS_HEIGHT);
    gradient.addColorStop(0, bgColors[0]);
    gradient.addColorStop(1, bgColors[1]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);

    // Stars
    starsRef.current.forEach(s => {
      ctx.fillStyle = `rgba(255, 255, 255, ${s.brightness})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill();
    });

    // PowerUps
    ctx.save();
    ctx.shadowBlur = 20;
    powerUpsRef.current.forEach(p => {
        ctx.shadowColor = p.color; // Glow effect matching the powerup color
        let pImg = null;
        if (p.type === 'rapid_fire') pImg = powerUpRapidImageRef.current;
        else if (p.type === 'double_shot') pImg = powerUpDoubleImageRef.current;
        else if (p.type === 'spread_shot') pImg = powerUpSpreadImageRef.current;
        else if (p.type === 'shield') pImg = powerUpShieldImageRef.current;
        else if (p.type === 'health') pImg = powerUpHealthImageRef.current;

        if (pImg) {
            ctx.drawImage(pImg, p.x, p.y, p.width, p.height);
        } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.width, p.height);
        }
    });
    ctx.restore();

    // Player
    if (gameState === GameState.PLAYING) {
      let drawPlayer = true;
      if (playerRef.current.invincibleUntil > frameCountRef.current) {
        if (Math.floor(frameCountRef.current / 4) % 2 !== 0) drawPlayer = false;
      }
      if (drawPlayer) {
        if (playerImageRef.current) ctx.drawImage(playerImageRef.current, playerRef.current.x, playerRef.current.y, playerRef.current.width, playerRef.current.height);
        else { ctx.fillStyle = playerRef.current.color; ctx.fillRect(playerRef.current.x, playerRef.current.y, playerRef.current.width, playerRef.current.height); }
        
        // Draw Shield
        if (playerRef.current.powerUps.shield) {
            ctx.strokeStyle = Constants.COLORS.powerUpShield;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(playerRef.current.x + playerRef.current.width/2, playerRef.current.y + playerRef.current.height/2, playerRef.current.width/1.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = Constants.COLORS.powerUpShield + "33"; // Transparent fill
            ctx.fill();
        }
      }
    }

    // Bullets
    bulletsRef.current.forEach(b => {
      if (b.owner === 'player' && playerMissileImageRef.current) ctx.drawImage(playerMissileImageRef.current, b.x, b.y, b.width, b.height);
      else if (b.owner === 'enemy') {
         // Subtle Glow
         ctx.shadowBlur = 5;
         ctx.shadowColor = b.color;
         
         if (b.isTracking) {
             // Draw Tracking Missile (Triangle)
             ctx.fillStyle = b.color;
             ctx.beginPath();
             const cx = b.x + b.width/2;
             const cy = b.y + b.height/2;
             // Rotate triangle towards velocity?
             // Simple version: just a downward triangle/arrow shape
             ctx.moveTo(cx, cy + 8);
             ctx.lineTo(cx - 5, cy - 5);
             ctx.lineTo(cx + 5, cy - 5);
             ctx.fill();
         } else {
             // Normal Bullet
             ctx.fillStyle = b.color; 
             ctx.beginPath(); 
             ctx.arc(b.x + b.width/2, b.y + b.height - 4, b.width/2, 0, Math.PI, false); 
             ctx.lineTo(b.x + b.width/2, b.y); 
             ctx.fill();
         }
         
         // White Core for visibility (smaller for tracking to avoid covering shape)
         ctx.fillStyle = '#ffffff';
         ctx.beginPath();
         ctx.arc(b.x + b.width/2, b.y + b.height/2, 2, 0, Math.PI * 2); 
         ctx.fill();

         ctx.shadowBlur = 0;
      } else { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.width, b.height); }
    });

    // Enemies
    enemiesRef.current.forEach(e => {
      let enemyImg = enemyBasicImageRef.current;
      if (e.type === 'fast') enemyImg = enemyFastImageRef.current;
      if (e.type === 'tank') enemyImg = enemyTankImageRef.current;
      if (e.type === 'shooter') enemyImg = enemyShooterImageRef.current;
      if (e.type === 'boss') enemyImg = enemyBossImageRef.current;
      
      if (enemyImg) {
          ctx.drawImage(enemyImg, e.x, e.y, e.width, e.height);
      } else { 
          ctx.fillStyle = e.color; ctx.fillRect(e.x, e.y, e.width, e.height); 
      }

      // Boss Health Bar
      if (e.type === 'boss') {
          const barWidth = e.width;
          const barHeight = 8;
          const pct = e.hp / e.maxHp;
          
          ctx.fillStyle = '#374151'; // Background
          ctx.fillRect(e.x, e.y - 15, barWidth, barHeight);
          
          ctx.fillStyle = '#ef4444'; // Health
          ctx.fillRect(e.x, e.y - 15, barWidth * pct, barHeight);
          
          ctx.strokeStyle = '#000';
          ctx.strokeRect(e.x, e.y - 15, barWidth, barHeight);
      }
    });

    // Particles
    particlesRef.current.forEach(p => {
      ctx.fillStyle = p.color; ctx.globalAlpha = p.life / p.maxLife; ctx.fillRect(p.x, p.y, p.width, p.height); ctx.globalAlpha = 1.0;
    });

    // Level Notification
    if (notificationRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, notificationRef.current.life / 30);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 20;
        ctx.fillText(notificationRef.current.text, Constants.CANVAS_WIDTH / 2, Constants.CANVAS_HEIGHT / 2);
        ctx.restore();
    }

    // HUD (Visuals moved to App.tsx mostly, keeping Level/Powerups here for now as they follow canvas)
    if (gameState === GameState.PLAYING) {
      ctx.fillStyle = '#fff';
      ctx.font = '20px sans-serif';
      // Removed Lives display here as it will be in the top bar
      ctx.fillText(`Level: ${levelRef.current}`, 10, 30); // Moved up
      
      // Boss Warning (optional visual)
      if (isBossActiveRef.current) {
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText("BOSS BATTLE", Constants.CANVAS_WIDTH / 2, 40);
          ctx.textAlign = 'left';
      }

      // PowerUp Indicators
      let yOffset = 60;
      const rfRemaining = playerRef.current.powerUps.rapidFireUntil - frameCountRef.current;
      const dsRemaining = playerRef.current.powerUps.doubleShotUntil - frameCountRef.current;
      const ssRemaining = playerRef.current.powerUps.spreadShotUntil - frameCountRef.current;

      if (rfRemaining > 0) {
          ctx.fillStyle = Constants.COLORS.powerUpRapid;
          ctx.font = '16px sans-serif';
          ctx.fillText(`RAPID FIRE: ${Math.ceil(rfRemaining / 60)}s`, 10, yOffset);
          yOffset += 25;
      }
      if (dsRemaining > 0) {
          ctx.fillStyle = Constants.COLORS.powerUpDouble;
          ctx.font = '16px sans-serif';
          ctx.fillText(`DOUBLE SHOT: ${Math.ceil(dsRemaining / 60)}s`, 10, yOffset);
          yOffset += 25;
      }
      if (ssRemaining > 0) {
          ctx.fillStyle = Constants.COLORS.powerUpSpread;
          ctx.font = '16px sans-serif';
          ctx.fillText(`SPREAD SHOT: ${Math.ceil(ssRemaining / 60)}s`, 10, yOffset);
      }
    }
  }, [gameState]);

  const loop = useCallback(() => { update(); draw(); requestRef.current = requestAnimationFrame(loop); }, [update, draw]);

  const handleTouchStart = (e: React.TouchEvent) => { 
      resumeAudioContext();
      isTouching.current = true; 
      updateTouchPos(e.touches[0]); 
  };
  const handleTouchMove = (e: React.TouchEvent) => { updateTouchPos(e.touches[0]); };
  const handleTouchEnd = () => { isTouching.current = false; touchX.current = null; };
  const updateTouchPos = (touch: React.Touch) => { 
      if (canvasRef.current) { 
          const rect = canvasRef.current.getBoundingClientRect(); 
          const scaleX = Constants.CANVAS_WIDTH / rect.width; 
          touchX.current = (touch.clientX - rect.left) * scaleX; 
      } 
  };

  useEffect(() => {
    if (gameState === GameState.START) { initGame(); draw(); }
    else if (gameState === GameState.PLAYING) { requestRef.current = requestAnimationFrame(loop); }
    else { cancelAnimationFrame(requestRef.current); }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState, initGame, loop, draw]);

  return (
    <div className="relative rounded-lg overflow-hidden shadow-2xl border-4 border-slate-700">
      <canvas 
        ref={canvasRef} 
        width={Constants.CANVAS_WIDTH} 
        height={Constants.CANVAS_HEIGHT} 
        className="w-full h-auto bg-slate-900 cursor-crosshair touch-none"
        style={{ maxHeight: '85vh', aspectRatio: `${Constants.CANVAS_WIDTH}/${Constants.CANVAS_HEIGHT}` }}
        onTouchStart={handleTouchStart} 
        onTouchMove={handleTouchMove} 
        onTouchEnd={handleTouchEnd} 
      />
      <div className="absolute bottom-4 left-0 right-0 text-center text-white/30 text-sm pointer-events-none md:hidden">Touch & Drag to Move</div>
    </div>
  );
};
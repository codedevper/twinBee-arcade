/**
 * TwinBee Game Engine Core
 * Handles game loop, physics, collisions, bell juggling, arm damage,
 * ambulance repair, 2-player co-op joint attacks, ground bombing, and stage waves.
 */

import { sound } from '../services/sound';
import {
  AmbulanceEntity,
  BellColor,
  BellEntity,
  BossEntity,
  BulletEntity,
  BombEntity,
  CloudEntity,
  CoOpLinkState,
  EnemyEntity,
  FloatingTextEntity,
  GameMode,
  GameStatus,
  GroundTargetEntity,
  ParticleEntity,
  PlayerState,
} from '../types/game';
import {
  renderAmbulance,
  renderBell,
  renderBomb,
  renderBombCrosshair,
  renderBoss,
  renderCloud,
  renderCoOpBeam,
  renderEnemy,
  renderPlayerShip,
  renderShadowClone,
} from './sprites';

export class TwinBeeEngine {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;

  public status: GameStatus = 'TITLE';
  public mode: GameMode = '1P_SOLO';
  public score: number = 0;
  public highScore: number = 20000;
  public stage: number = 1;
  public stageTime: number = 0;
  public totalTime: number = 0;

  // Players
  public p1: PlayerState;
  public p2: PlayerState;

  // Co-Op Link
  public coOpLink: CoOpLinkState = {
    isLinked: false,
    orientation: null,
    beamCharge: 0,
    powerAttackCooldown: 0,
  };

  // Entities
  public clouds: CloudEntity[] = [];
  public bells: BellEntity[] = [];
  public bullets: BulletEntity[] = [];
  public bombs: BombEntity[] = [];
  public enemies: EnemyEntity[] = [];
  public groundTargets: GroundTargetEntity[] = [];
  public ambulance: AmbulanceEntity | null = null;
  public boss: BossEntity | null = null;
  public particles: ParticleEntity[] = [];
  public floatingTexts: FloatingTextEntity[] = [];

  // Star Flash effect (screen wipe)
  public screenFlashTimer: number = 0;

  // Background Island & Ground elements
  public backgroundScrollY: number = 0;

  // Input states
  public keys: Record<string, boolean> = {};

  // Request Animation Frame ID
  private animId: number | null = null;
  private lastTimestamp: number = 0;

  // Yellow bell consecutive juggle multiplier
  private yellowBellComboP1: number = 500;
  private yellowBellComboP2: number = 500;

  // Callbacks for React HUD updates
  public onStateUpdate?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    // Load High Score from localStorage
    const saved = localStorage.getItem('twinbee_highscore');
    if (saved) {
      this.highScore = parseInt(saved, 10) || 20000;
    }

    this.p1 = this.createPlayer('p1', 'TwinBee', 'blue', 180, 520, false);
    this.p2 = this.createPlayer('p2', 'WinBee', 'pink', 300, 520, true);

    this.initControls();
  }

  private createPlayer(
    id: 'p1' | 'p2',
    name: string,
    colorTheme: 'blue' | 'pink',
    x: number,
    y: number,
    isAi: boolean
  ): PlayerState {
    return {
      id,
      name,
      colorTheme,
      active: id === 'p1',
      isAi,
      x,
      y,
      vx: 0,
      vy: 0,
      width: 32,
      height: 32,
      score: 0,
      lives: 3,
      speedLevel: 1,
      leftArm: true,
      rightArm: true,
      ambulanceUsedCount: 0,
      weapon: 'single',
      barrierHp: 0,
      shadowCount: 0,
      invulnerableTimer: 2.0,
      shootCooldown: 0,
      bombCooldown: 0,
      positionHistory: [],
    };
  }

  private initControls() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  public setMode(mode: GameMode) {
    this.mode = mode;
    if (mode === '1P_SOLO') {
      this.p1.active = true;
      this.p1.isAi = false;
      this.p2.active = false;
    } else if (mode === '1P_AI') {
      this.p1.active = true;
      this.p1.isAi = false;
      this.p2.active = true;
      this.p2.isAi = true;
    } else if (mode === '2P_COOP') {
      this.p1.active = true;
      this.p1.isAi = false;
      this.p2.active = true;
      this.p2.isAi = false;
    }
    if (this.onStateUpdate) this.onStateUpdate();
  }

  public startGame() {
    this.status = 'PLAYING';
    this.stage = 1;
    this.stageTime = 0;
    this.totalTime = 0;

    // Reset Players
    this.p1 = this.createPlayer('p1', 'TwinBee', 'blue', 180, 520, false);
    this.p2 = this.createPlayer(
      'p2',
      'WinBee',
      'pink',
      300,
      520,
      this.mode === '1P_AI'
    );

    this.p1.active = true;
    this.p2.active = this.mode !== '1P_SOLO';

    this.clouds = [];
    this.bells = [];
    this.bullets = [];
    this.bombs = [];
    this.enemies = [];
    this.groundTargets = [];
    this.ambulance = null;
    this.boss = null;
    this.particles = [];
    this.floatingTexts = [];
    this.screenFlashTimer = 0;

    this.seedInitialWorld();
    sound.startMusic();

    if (this.onStateUpdate) this.onStateUpdate();
  }

  public pauseGame() {
    if (this.status === 'PLAYING') {
      this.status = 'PAUSED';
      sound.stopMusic();
    } else if (this.status === 'PAUSED') {
      this.status = 'PLAYING';
      sound.startMusic();
    }
    if (this.onStateUpdate) this.onStateUpdate();
  }

  public restartGame() {
    this.startGame();
  }

  private seedInitialWorld() {
    // Generate initial clouds
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        id: `cloud-${Math.random()}`,
        x: 60 + Math.random() * 360,
        y: 80 + i * 110,
        width: 50,
        height: 30,
        hasBell: true,
        hp: 3,
        maxHp: 3,
        puffAnim: 0,
        vy: 0.6,
      });
    }

    // Initial ground targets
    for (let i = 0; i < 4; i++) {
      this.groundTargets.push({
        id: `ground-${Math.random()}`,
        type: i % 2 === 0 ? 'turret' : 'windmill',
        x: 80 + Math.random() * 320,
        y: -50 - i * 160,
        width: 24,
        height: 24,
        hp: 2,
        maxHp: 2,
        scoreValue: 300,
        hasSpecialDrop: i === 1 ? 'star' : (i === 3 ? 'flashing_bell' : undefined),
      });
    }
  }

  public startLoop() {
    const loop = (timestamp: number) => {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  public stopLoop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    sound.stopMusic();
  }

  // UPDATE LOOP
  private update(dt: number) {
    if (this.status !== 'PLAYING') return;

    this.totalTime += dt;
    this.stageTime += dt;
    this.backgroundScrollY += dt * 45;

    if (this.screenFlashTimer > 0) {
      this.screenFlashTimer -= dt;
    }

    // Check Co-Op alignment attacks if 2 players active
    this.updateCoOpJointAttacks(dt);

    // Update Players
    this.updatePlayer(this.p1, dt);
    if (this.p2.active) {
      this.updatePlayer(this.p2, dt);
    }

    // Check Friendly Bumping between P1 & P2
    if (this.p1.active && this.p2.active) {
      const dx = this.p2.x - this.p1.x;
      const dy = this.p2.y - this.p1.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 32 && dist > 0) {
        // Gentle bump separation
        const push = (32 - dist) * 0.5;
        this.p1.x -= (dx / dist) * push;
        this.p1.y -= (dy / dist) * push;
        this.p2.x += (dx / dist) * push;
        this.p2.y += (dy / dist) * push;
      }
    }

    // Update Entities
    this.updateClouds(dt);
    this.updateBells(dt);
    this.updateBullets(dt);
    this.updateBombs(dt);
    this.updateEnemies(dt);
    this.updateGroundTargets(dt);
    this.updateAmbulance(dt);
    this.updateBoss(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    // Spawners for waves & clouds
    this.handleWorldSpawning(dt);

    // Check Game Over condition
    if (
      (!this.p1.active || this.p1.lives <= 0) &&
      (!this.p2.active || this.p2.lives <= 0)
    ) {
      this.status = 'GAME_OVER';
      sound.stopMusic();
      if (this.onStateUpdate) this.onStateUpdate();
    }
  }

  // 2-Player Co-Op Joint Attacks (when aligned vertically or horizontally)
  private updateCoOpJointAttacks(dt: number) {
    if (!this.p1.active || !this.p2.active) {
      this.coOpLink.isLinked = false;
      return;
    }

    if (this.coOpLink.powerAttackCooldown > 0) {
      this.coOpLink.powerAttackCooldown -= dt;
    }

    const dx = Math.abs(this.p1.x - this.p2.x);
    const dy = Math.abs(this.p1.y - this.p2.y);

    // Horizontal Alignment: Ships are side by side within 35px Y-delta and 80px X-distance
    if (dy < 24 && dx < 95 && dx > 20) {
      this.coOpLink.isLinked = true;
      this.coOpLink.orientation = 'horizontal';
      this.coOpLink.beamCharge += dt;

      // Automatically fire Wide Twin Fire Wave
      if (this.coOpLink.powerAttackCooldown <= 0) {
        sound.playCoOpBeam();
        this.coOpLink.powerAttackCooldown = 0.28;

        // Spawn penetrating beam bullets
        const minX = Math.min(this.p1.x, this.p2.x);
        const maxX = Math.max(this.p1.x, this.p2.x);
        for (let bx = minX; bx <= maxX; bx += 18) {
          this.bullets.push({
            id: `coop-${Math.random()}`,
            owner: 'coop',
            x: bx,
            y: Math.min(this.p1.y, this.p2.y) - 15,
            vx: 0,
            vy: -700,
            radius: 5,
            color: '#FDE047',
            piercing: true,
            damage: 3,
          });
        }
      }
    }
    // Vertical Alignment: Ships are front and back within 24px X-delta and 80px Y-distance
    else if (dx < 24 && dy < 95 && dy > 20) {
      this.coOpLink.isLinked = true;
      this.coOpLink.orientation = 'vertical';
      this.coOpLink.beamCharge += dt;

      if (this.coOpLink.powerAttackCooldown <= 0) {
        sound.playCoOpBeam();
        this.coOpLink.powerAttackCooldown = 0.25;

        // Tandem Hyper Spread Laser
        const frontY = Math.min(this.p1.y, this.p2.y) - 15;
        const midX = (this.p1.x + this.p2.x) / 2;
        [-150, 0, 150].forEach((angleVx) => {
          this.bullets.push({
            id: `coop-vert-${Math.random()}`,
            owner: 'coop',
            x: midX,
            y: frontY,
            vx: angleVx,
            vy: -650,
            radius: 6,
            color: '#60A5FA',
            piercing: true,
            damage: 2,
          });
        });
      }
    } else {
      this.coOpLink.isLinked = false;
      this.coOpLink.orientation = null;
      this.coOpLink.beamCharge = 0;
    }
  }

  // Update Individual Player
  private updatePlayer(player: PlayerState, dt: number) {
    if (!player.active || player.lives <= 0) return;

    if (player.invulnerableTimer > 0) {
      player.invulnerableTimer -= dt;
    }
    if (player.shootCooldown > 0) {
      player.shootCooldown -= dt;
    }
    if (player.bombCooldown > 0) {
      player.bombCooldown -= dt;
    }

    // Record position history for shadow clones
    player.positionHistory.unshift({ x: player.x, y: player.y });
    if (player.positionHistory.length > 50) {
      player.positionHistory.pop();
    }

    // Base speed scaling (up to 5 speed levels from blue bells)
    const baseSpeed = 160 + (player.speedLevel - 1) * 45;

    let moveX = 0;
    let moveY = 0;

    if (player.isAi) {
      // AI Wingman Logic
      const nearestEnemy = this.enemies.find((e) => !e.isGround && e.y < player.y);
      const nearestBell = this.bells[0];
      const targetX = nearestBell ? nearestBell.x : (nearestEnemy ? nearestEnemy.x : this.p1.x + 60);
      const targetY = nearestBell ? nearestBell.y + 40 : 480;

      if (player.x < targetX - 5) moveX = 1;
      else if (player.x > targetX + 5) moveX = -1;

      if (player.y < targetY - 5) moveY = 1;
      else if (player.y > targetY + 5) moveY = -1;

      // Auto fire for AI
      if (player.shootCooldown <= 0) {
        this.firePlayerGun(player);
      }
      if (player.bombCooldown <= 0 && (player.leftArm || player.rightArm)) {
        this.dropPlayerBomb(player);
      }
    } else if (player.id === 'p1') {
      // Player 1 Controls (WASD / Arrows if solo, J for shoot, K for bomb, Space for shoot)
      if (this.keys['KeyA'] || (this.mode === '1P_SOLO' && this.keys['ArrowLeft'])) moveX -= 1;
      if (this.keys['KeyD'] || (this.mode === '1P_SOLO' && this.keys['ArrowRight'])) moveX += 1;
      if (this.keys['KeyW'] || (this.mode === '1P_SOLO' && this.keys['ArrowUp'])) moveY -= 1;
      if (this.keys['KeyS'] || (this.mode === '1P_SOLO' && this.keys['ArrowDown'])) moveY += 1;

      // Normalize diagonal
      if (moveX !== 0 && moveY !== 0) {
        moveX *= 0.7071;
        moveY *= 0.7071;
      }

      // Button 1: Air Shoot (KeyJ or Space)
      if ((this.keys['KeyJ'] || this.keys['Space']) && player.shootCooldown <= 0) {
        this.firePlayerGun(player);
      }

      // Button 2: Bomb Ground Enemies (KeyK or KeyX)
      if ((this.keys['KeyK'] || this.keys['KeyX']) && player.bombCooldown <= 0) {
        this.dropPlayerBomb(player);
      }
    } else if (player.id === 'p2') {
      // Player 2 Controls (Arrow Keys, Numpad 1 / Period for Shoot, Numpad 2 / Slash for Bomb)
      if (this.keys['ArrowLeft']) moveX -= 1;
      if (this.keys['ArrowRight']) moveX += 1;
      if (this.keys['ArrowUp']) moveY -= 1;
      if (this.keys['ArrowDown']) moveY += 1;

      if (moveX !== 0 && moveY !== 0) {
        moveX *= 0.7071;
        moveY *= 0.7071;
      }

      // P2 Shoot
      if ((this.keys['Numpad1'] || this.keys['Period'] || this.keys['KeyL']) && player.shootCooldown <= 0) {
        this.firePlayerGun(player);
      }

      // P2 Bomb
      if ((this.keys['Numpad2'] || this.keys['Slash'] || this.keys['Semicolon']) && player.bombCooldown <= 0) {
        this.dropPlayerBomb(player);
      }
    }

    player.vx = moveX * baseSpeed;
    player.vy = moveY * baseSpeed;

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Boundaries (Playfield 480 x 640)
    player.x = Math.max(22, Math.min(480 - 22, player.x));
    player.y = Math.max(40, Math.min(640 - 32, player.y));
  }

  // Button 1: Air Shoot (with Twin Cannon, 3-Way Gun, or Shadow options)
  public firePlayerGun(player: PlayerState) {
    player.shootCooldown = 0.16;
    sound.playPlayerShot();

    const spawnBullet = (x: number, y: number, vx: number, vy: number) => {
      this.bullets.push({
        id: `bullet-${Math.random()}`,
        owner: player.id,
        x,
        y,
        vx,
        vy,
        radius: 4,
        color: player.colorTheme === 'blue' ? '#38BDF8' : '#F472B6',
        damage: 1,
      });
    };

    if (player.weapon === 'single') {
      spawnBullet(player.x, player.y - 18, 0, -560);
    } else if (player.weapon === 'twin') {
      // White Bell Twin Cannon
      spawnBullet(player.x - 8, player.y - 18, 0, -560);
      spawnBullet(player.x + 8, player.y - 18, 0, -560);
    } else if (player.weapon === 'threeway') {
      // Alternate Bell 3-Way Gun
      spawnBullet(player.x, player.y - 18, 0, -560);
      spawnBullet(player.x - 6, player.y - 18, -120, -530);
      spawnBullet(player.x + 6, player.y - 18, 120, -530);
    }

    // Shadow Clones (Green Bell) mirroring air shots!
    if (player.shadowCount > 0) {
      const offsets = [10, 20];
      for (let s = 0; s < Math.min(player.shadowCount, 2); s++) {
        const histIndex = offsets[s];
        if (player.positionHistory[histIndex]) {
          const shadowPos = player.positionHistory[histIndex];
          spawnBullet(shadowPos.x, shadowPos.y - 14, 0, -560);
        }
      }
    }
  }

  // Button 2: Bomb Ground Enemies (Xevious-style projected reticle)
  public dropPlayerBomb(player: PlayerState) {
    // If BOTH arms are lost, player CANNOT drop bombs!
    if (!player.leftArm && !player.rightArm) {
      return;
    }

    player.bombCooldown = 0.35;
    sound.playBombDrop();

    // Crosshair sits 70px ahead of the ship
    const targetX = player.x;
    const targetY = player.y - 70;

    this.bombs.push({
      id: `bomb-${Math.random()}`,
      owner: player.id,
      startX: player.x,
      startY: player.y,
      targetX,
      targetY,
      currentX: player.x,
      currentY: player.y,
      altitude: 1.0,
      progress: 0,
      exploded: false,
    });
  }

  // Update Falling Ground Bombs
  private updateBombs(dt: number) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const bomb = this.bombs[i];
      bomb.progress += dt * 3.5; // ~0.28s flight time

      bomb.currentX = bomb.startX + (bomb.targetX - bomb.startX) * bomb.progress;
      bomb.currentY = bomb.startY + (bomb.targetY - bomb.startY) * bomb.progress;
      bomb.altitude = Math.max(0, 1 - bomb.progress);

      if (bomb.progress >= 1 && !bomb.exploded) {
        bomb.exploded = true;
        sound.playBombExplosion();

        // Spawn explosion particles
        this.createExplosionParticles(bomb.targetX, bomb.targetY, '#F59E0B', 12);

        // Check hits on Ground Targets
        for (const gt of this.groundTargets) {
          const dist = Math.hypot(gt.x - bomb.targetX, gt.y - bomb.targetY);
          if (dist < 26) {
            gt.hp -= 1;
            if (gt.hp <= 0) {
              this.destroyGroundTarget(gt, bomb.owner);
            }
          }
        }

        this.bombs.splice(i, 1);
      }
    }
  }

  // Destroy Ground Target & spawn powerups (Star, Alternate Bell, Fruits)
  private destroyGroundTarget(gt: GroundTargetEntity, ownerId: 'p1' | 'p2') {
    this.addScore(gt.scoreValue, ownerId, gt.x, gt.y);
    this.createExplosionParticles(gt.x, gt.y, '#EF4444', 16);

    // Spawn special drop if any
    if (gt.hasSpecialDrop === 'star') {
      // Star: eliminates all on-screen enemies and bullets!
      this.triggerStarScreenWipe();
    } else if (gt.hasSpecialDrop === 'flashing_bell') {
      // Alternate / Flashing Bell: grants 3-way gun!
      this.bells.push({
        id: `bell-alt-${Math.random()}`,
        x: gt.x,
        y: gt.y,
        vx: (Math.random() - 0.5) * 40,
        vy: -120,
        color: 'flashing',
        hitCount: 0,
        scoreValue: 1000,
        rotation: 0,
        scale: 1,
      });
    } else {
      // Fruit bonus
      this.addScore(500, ownerId, gt.x, gt.y - 10);
      this.floatingTexts.push({
        id: `fruit-${Math.random()}`,
        text: '500 PTS',
        x: gt.x,
        y: gt.y,
        color: '#F43F5E',
        fontSize: 10,
        life: 1.2,
        maxLife: 1.2,
      });
    }

    // Remove from ground targets
    const idx = this.groundTargets.indexOf(gt);
    if (idx !== -1) this.groundTargets.splice(idx, 1);
  }

  // Star Screen-Clearing Wipe
  public triggerStarScreenWipe() {
    this.screenFlashTimer = 0.4;
    sound.playStarWipe();

    this.floatingTexts.push({
      id: `star-wipe-${Math.random()}`,
      text: 'STAR FLASH!',
      x: 240,
      y: 280,
      color: '#FEF08A',
      fontSize: 16,
      life: 1.5,
      maxLife: 1.5,
    });

    // Clear all enemy bullets
    this.bullets = this.bullets.filter((b) => b.owner !== 'enemy');

    // Destroy all regular flying enemies
    for (const enemy of this.enemies) {
      if (enemy.type !== 'boss') {
        this.createExplosionParticles(enemy.x, enemy.y, '#FDE047', 15);
        this.addScore(enemy.scoreValue, 'p1', enemy.x, enemy.y);
      } else {
        enemy.hp -= 20;
      }
    }
    this.enemies = this.enemies.filter((e) => e.type === 'boss' && e.hp > 0);
  }

  // Update Clouds (shooting clouds uncovers Bells!)
  private updateClouds(dt: number) {
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      c.y += c.vy * 50 * dt;

      // Wrap around or despawn
      if (c.y > 680) {
        this.clouds.splice(i, 1);
      }
    }
  }

  // Update Bells (The Signature TwinBee Bell Juggling Mechanic!)
  private updateBells(dt: number) {
    for (let i = this.bells.length - 1; i >= 0; i--) {
      const bell = this.bells[i];

      // Gravity pulls bell downward
      bell.vy += 120 * dt;
      bell.y += bell.vy * dt;
      bell.x += bell.vx * dt;

      // Friction on horizontal drift
      bell.vx *= 0.98;
      bell.rotation = Math.sin(this.totalTime * 6) * 0.15;

      // Check player collection
      const checkCollect = (p: PlayerState) => {
        if (!p.active || p.lives <= 0) return false;
        const dist = Math.hypot(p.x - bell.x, p.y - bell.y);
        if (dist < 26) {
          this.applyBellPowerup(p, bell);
          return true;
        }
        return false;
      };

      if (checkCollect(this.p1) || (this.p2.active && checkCollect(this.p2))) {
        this.bells.splice(i, 1);
        continue;
      }

      // Despawn off bottom
      if (bell.y > 670) {
        this.bells.splice(i, 1);
      }
    }
  }

  // Apply Bell Powerup to Player
  private applyBellPowerup(player: PlayerState, bell: BellEntity) {
    sound.playBellCollect(bell.color);

    if (bell.color === 'yellow') {
      // Yellow Bell: Successive bonus points (500 -> 1000 -> 2000 -> 4000 -> 10,000!)
      const combo = player.id === 'p1' ? this.yellowBellComboP1 : this.yellowBellComboP2;
      this.addScore(combo, player.id, bell.x, bell.y);

      // Increase next combo
      const nextCombo = combo >= 10000 ? 10000 : combo * 2;
      if (player.id === 'p1') this.yellowBellComboP1 = nextCombo;
      else this.yellowBellComboP2 = nextCombo;

      this.floatingTexts.push({
        id: `bell-pts-${Math.random()}`,
        text: `+${combo}`,
        x: bell.x,
        y: bell.y,
        color: '#FACC15',
        fontSize: 12,
        life: 1.0,
        maxLife: 1.0,
      });
    } else if (bell.color === 'white') {
      // White Bell: Twin Cannon
      player.weapon = 'twin';
      this.floatingTexts.push({
        id: `bell-white-${Math.random()}`,
        text: 'TWIN CANNON!',
        x: bell.x,
        y: bell.y,
        color: '#FFFFFF',
        fontSize: 12,
        life: 1.2,
        maxLife: 1.2,
      });
    } else if (bell.color === 'blue') {
      // Blue Bell: Speed Up (up to 5 speed levels)
      player.speedLevel = Math.min(5, player.speedLevel + 1);
      this.floatingTexts.push({
        id: `bell-blue-${Math.random()}`,
        text: `SPEED UP Lv.${player.speedLevel}!`,
        x: bell.x,
        y: bell.y,
        color: '#38BDF8',
        fontSize: 12,
        life: 1.2,
        maxLife: 1.2,
      });
    } else if (bell.color === 'green') {
      // Green Bell: Image copies / Shadows (options)
      // Prompt Rule: The green and red bells cannot be combined!
      player.barrierHp = 0; // Clears barrier
      player.shadowCount = 2; // Spawns 2 shadow clones
      this.floatingTexts.push({
        id: `bell-green-${Math.random()}`,
        text: 'SHADOW CLONES!',
        x: bell.x,
        y: bell.y,
        color: '#4ADE80',
        fontSize: 12,
        life: 1.2,
        maxLife: 1.2,
      });
    } else if (bell.color === 'red') {
      // Red Bell: Barrier Shield (absorbs damage)
      // Prompt Rule: The green and red bells cannot be combined!
      player.shadowCount = 0; // Clears green shadows
      player.barrierHp = 5; // 5 hits shield
      this.floatingTexts.push({
        id: `bell-red-${Math.random()}`,
        text: 'BARRIER SHIELD!',
        x: bell.x,
        y: bell.y,
        color: '#F87171',
        fontSize: 12,
        life: 1.2,
        maxLife: 1.2,
      });
    } else if (bell.color === 'flashing') {
      // Alternate / Flashing Bell: 3-Way Gun!
      player.weapon = 'threeway';
      this.floatingTexts.push({
        id: `bell-alt-${Math.random()}`,
        text: '3-WAY GUN!',
        x: bell.x,
        y: bell.y,
        color: '#F472B6',
        fontSize: 12,
        life: 1.2,
        maxLife: 1.2,
      });
    }

    if (this.onStateUpdate) this.onStateUpdate();
  }

  // Update Bullets & Collisions with Clouds / Bells / Enemies / Players
  private updateBullets(dt: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Despawn off screen
      if (b.y < -30 || b.y > 670 || b.x < -30 || b.x > 510) {
        this.bullets.splice(i, 1);
        continue;
      }

      // PLAYER BULLETS / COOP BULLETS: Hit Clouds, Bells, Enemies, Bosses
      if (b.owner === 'p1' || b.owner === 'p2' || b.owner === 'coop') {
        // 1. Hit Clouds: Shoot cloud to uncover bell!
        let hitCloud = false;
        for (const cloud of this.clouds) {
          const cDist = Math.hypot(cloud.x - b.x, cloud.y - b.y);
          if (cDist < 28) {
            cloud.hp -= 1;
            hitCloud = true;
            if (cloud.hp <= 0 && cloud.hasBell) {
              cloud.hasBell = false;
              // Pop out bell!
              this.bells.push({
                id: `bell-${Math.random()}`,
                x: cloud.x,
                y: cloud.y,
                vx: (Math.random() - 0.5) * 50,
                vy: -140, // Pops upward
                color: 'yellow', // Starts yellow
                hitCount: 0,
                scoreValue: 500,
                rotation: 0,
                scale: 1,
              });
              this.createExplosionParticles(cloud.x, cloud.y, '#FFFFFF', 8);
            }
            break;
          }
        }
        if (hitCloud && !b.piercing) {
          this.bullets.splice(i, 1);
          continue;
        }

        // 2. Hit Bells: Shooting the bell makes it bounce up and cycles its color every 5 shots!
        let hitBell = false;
        for (const bell of this.bells) {
          const bDist = Math.hypot(bell.x - b.x, bell.y - b.y);
          if (bDist < 20) {
            hitBell = true;
            bell.hitCount += 1;
            bell.vy = -180; // Bounces upward!
            bell.vx += (b.vx ? Math.sign(b.vx) * 20 : (Math.random() - 0.5) * 30);

            sound.playBellHit(bell.hitCount);
            this.createExplosionParticles(bell.x, bell.y, '#FEF08A', 4);

            // Cycle colors after every 5 shots:
            // Yellow -> White -> Blue -> Green -> Red -> Yellow...
            if (bell.hitCount % 5 === 0) {
              const cycle: BellColor[] = ['yellow', 'white', 'blue', 'green', 'red'];
              const currentIdx = cycle.indexOf(bell.color);
              const nextIdx = (currentIdx + 1) % cycle.length;
              bell.color = cycle[nextIdx];

              this.floatingTexts.push({
                id: `bell-shift-${Math.random()}`,
                text: bell.color.toUpperCase(),
                x: bell.x,
                y: bell.y - 15,
                color: bell.color === 'white' ? '#FFFFFF' : (bell.color === 'blue' ? '#38BDF8' : (bell.color === 'green' ? '#4ADE80' : '#EF4444')),
                fontSize: 10,
                life: 0.8,
                maxLife: 0.8,
              });
            }
            break;
          }
        }
        if (hitBell && !b.piercing) {
          this.bullets.splice(i, 1);
          continue;
        }

        // 3. Hit Flying Enemies
        let hitEnemy = false;
        for (const enemy of this.enemies) {
          if (enemy.isGround) continue; // Air shots don't hit ground targets
          const eDist = Math.hypot(enemy.x - b.x, enemy.y - b.y);
          if (eDist < 22) {
            hitEnemy = true;
            enemy.hp -= b.damage;
            sound.playExplosion();
            this.createExplosionParticles(b.x, b.y, '#F59E0B', 5);

            if (enemy.hp <= 0) {
              this.destroyEnemy(enemy, b.owner);
            }
            break;
          }
        }
        if (hitEnemy && !b.piercing) {
          this.bullets.splice(i, 1);
          continue;
        }

        // 4. Hit Boss
        if (this.boss && this.boss.active) {
          const bossDist = Math.hypot(this.boss.x - b.x, this.boss.y - b.y);
          if (bossDist < 38) {
            this.boss.hp -= b.damage;
            sound.playExplosion();
            this.createExplosionParticles(b.x, b.y, '#A855F7', 6);
            if (!b.piercing) {
              this.bullets.splice(i, 1);
              continue;
            }
          }
        }
      }

      // ENEMY BULLETS: Hit Player (TwinBee / WinBee)
      if (b.owner === 'enemy') {
        const checkPlayerHit = (player: PlayerState) => {
          if (!player.active || player.lives <= 0 || player.invulnerableTimer > 0) return false;

          const dx = b.x - player.x;
          const dy = b.y - player.y;
          const dist = Math.hypot(dx, dy);

          // Hit detection
          if (dist < 20) {
            this.handlePlayerHit(player, dx, dy);
            return true;
          }
          return false;
        };

        if (checkPlayerHit(this.p1) || (this.p2.active && checkPlayerHit(this.p2))) {
          this.bullets.splice(i, 1);
          continue;
        }
      }
    }
  }

  // Destroy Enemy
  private destroyEnemy(enemy: EnemyEntity, owner: string) {
    this.createExplosionParticles(enemy.x, enemy.y, '#EF4444', 16);
    this.addScore(enemy.scoreValue, owner === 'p2' ? 'p2' : 'p1', enemy.x, enemy.y);

    const idx = this.enemies.indexOf(enemy);
    if (idx !== -1) {
      this.enemies.splice(idx, 1);
    }
  }

  // THE ICONIC ARM DAMAGE & AMBULANCE MECHANIC:
  // "Getting shot by a single enemy bullet will cause the player to lose a life,
  // but if the bullet only strikes either side of the ship instead, the player's ship
  // will only lose one of its arms. If the player's ship loses both arms, it will lose
  // the ability to throw bombs and the player must wait for an ambulance to arrive...
  // If the player's ship loses both arms for the second time, no ambulance will arrive."
  private handlePlayerHit(player: PlayerState, dx: number, _dy: number) {
    // 1. Barrier Shield absorbs hit!
    if (player.barrierHp > 0) {
      player.barrierHp -= 1;
      player.invulnerableTimer = 0.6;
      sound.playExplosion();
      this.createExplosionParticles(player.x, player.y, '#EF4444', 10);
      this.floatingTexts.push({
        id: `shield-hit-${Math.random()}`,
        text: `SHIELD ${player.barrierHp}`,
        x: player.x,
        y: player.y - 18,
        color: '#FCA5A5',
        fontSize: 10,
        life: 0.8,
        maxLife: 0.8,
      });
      if (this.onStateUpdate) this.onStateUpdate();
      return;
    }

    // 2. Side Hit Check: If dx < -8, Left side was struck; if dx > 8, Right side was struck!
    if (dx < -7 && player.leftArm) {
      // Left Arm Blown Off!
      player.leftArm = false;
      player.invulnerableTimer = 1.0;
      sound.playArmLost();
      this.spawnFlyingArmParticle(player.x - 16, player.y, -1);
      this.checkBothArmsLost(player);
      if (this.onStateUpdate) this.onStateUpdate();
      return;
    }

    if (dx > 7 && player.rightArm) {
      // Right Arm Blown Off!
      player.rightArm = false;
      player.invulnerableTimer = 1.0;
      sound.playArmLost();
      this.spawnFlyingArmParticle(player.x + 16, player.y, 1);
      this.checkBothArmsLost(player);
      if (this.onStateUpdate) this.onStateUpdate();
      return;
    }

    // 3. Center Fatal Hit: Player loses a life!
    this.killPlayer(player);
  }

  // Check when both arms are lost -> dispatch ambulance or display warning
  private checkBothArmsLost(player: PlayerState) {
    if (!player.leftArm && !player.rightArm) {
      this.floatingTexts.push({
        id: `arms-lost-${Math.random()}`,
        text: 'NO BOMBS!',
        x: player.x,
        y: player.y - 25,
        color: '#EF4444',
        fontSize: 12,
        life: 1.5,
        maxLife: 1.5,
      });

      // Check ambulance dispatch count
      if (player.ambulanceUsedCount === 0 && !this.ambulance) {
        // First time: Ambulance dispatched!
        player.ambulanceUsedCount = 1;
        this.dispatchAmbulance(player.id);
      } else {
        // Second time: No ambulance will arrive!
        this.floatingTexts.push({
          id: `no-amb-${Math.random()}`,
          text: 'NO MORE AMBULANCE!',
          x: player.x,
          y: player.y - 40,
          color: '#F59E0B',
          fontSize: 11,
          life: 2.0,
          maxLife: 2.0,
        });
      }
    }
  }

  // Dispatch Flying Ambulance
  private dispatchAmbulance(targetPlayerId: 'p1' | 'p2') {
    sound.playAmbulanceSiren();
    this.ambulance = {
      id: `amb-${Math.random()}`,
      targetPlayerId,
      x: 240,
      y: -30,
      vx: 0,
      vy: 120,
      width: 36,
      height: 24,
      active: true,
      docked: false,
      departing: false,
      timer: 0,
    };

    this.floatingTexts.push({
      id: `amb-call-${Math.random()}`,
      text: 'AMBULANCE DISPATCHED!',
      x: 240,
      y: 120,
      color: '#38BDF8',
      fontSize: 14,
      life: 2.0,
      maxLife: 2.0,
    });
  }

  // Update Ambulance behavior and player docking/repair
  private updateAmbulance(dt: number) {
    if (!this.ambulance || !this.ambulance.active) return;

    const amb = this.ambulance;
    amb.timer += dt;

    const targetPlayer = amb.targetPlayerId === 'p1' ? this.p1 : this.p2;

    if (!amb.docked && !amb.departing) {
      // Fly towards target player or loiter
      const dx = targetPlayer.x - amb.x;
      const dy = (targetPlayer.y - 70) - amb.y;

      amb.x += Math.sign(dx) * Math.min(Math.abs(dx), 90 * dt);
      amb.y += Math.sign(dy) * Math.min(Math.abs(dy), 110 * dt);

      // Periodically play wee-woo siren
      if (Math.floor(amb.timer * 2) % 2 === 0 && Math.random() < 0.1) {
        sound.playAmbulanceSiren();
      }

      // Check player rendezvous / touch
      const dist = Math.hypot(targetPlayer.x - amb.x, targetPlayer.y - amb.y);
      if (dist < 32) {
        // REPAIR SUCCESS!
        amb.docked = true;
        sound.playRepairSuccess();

        // Re-attach both arms!
        targetPlayer.leftArm = true;
        targetPlayer.rightArm = true;
        targetPlayer.invulnerableTimer = 1.5;

        this.createExplosionParticles(amb.x, amb.y, '#38BDF8', 25);
        this.floatingTexts.push({
          id: `repaired-${Math.random()}`,
          text: 'ARMS REPAIRED!',
          x: targetPlayer.x,
          y: targetPlayer.y - 30,
          color: '#22C55E',
          fontSize: 14,
          life: 2.0,
          maxLife: 2.0,
        });

        // Depart
        setTimeout(() => {
          if (this.ambulance) {
            this.ambulance.departing = true;
          }
        }, 600);

        if (this.onStateUpdate) this.onStateUpdate();
      }
    } else if (amb.departing) {
      // Fly away up to top-right
      amb.y -= 250 * dt;
      amb.x += 100 * dt;
      if (amb.y < -50) {
        this.ambulance = null;
      }
    }
  }

  // Kill player & respawn
  private killPlayer(player: PlayerState) {
    sound.playPlayerDeath();
    this.createExplosionParticles(player.x, player.y, '#EF4444', 30);

    player.lives -= 1;
    // Reset powerups on death
    player.weapon = 'single';
    player.speedLevel = 1;
    player.barrierHp = 0;
    player.shadowCount = 0;
    player.leftArm = true;
    player.rightArm = true;
    player.invulnerableTimer = 3.0;

    // Reset yellow bell combo
    if (player.id === 'p1') this.yellowBellComboP1 = 500;
    else this.yellowBellComboP2 = 500;

    // Reposition
    player.x = player.id === 'p1' ? 180 : 300;
    player.y = 540;

    if (this.onStateUpdate) this.onStateUpdate();
  }

  // Flying Arm Particle when hit
  private spawnFlyingArmParticle(x: number, y: number, dir: number) {
    this.particles.push({
      id: `arm-${Math.random()}`,
      x,
      y,
      vx: dir * (100 + Math.random() * 50),
      vy: -150 - Math.random() * 50,
      color: '#FFFFFF',
      radius: 6,
      life: 1.5,
      maxLife: 1.5,
      shape: 'arm',
      rotation: 0,
    });
  }

  // Update Flying Enemies & patterns
  private updateEnemies(dt: number) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.patternTime += dt;
      e.shootTimer += dt;

      // Flight movement patterns
      if (e.patternType === 'sine') {
        e.y += e.vy * dt;
        e.x += Math.sin(e.patternTime * 3) * 120 * dt;
      } else if (e.patternType === 'swoop') {
        e.y += e.vy * dt;
        if (e.y > 200 && e.y < 350) {
          e.x += e.vx * dt * 2;
        } else {
          e.x += e.vx * dt;
        }
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }

      // Enemy firing bullets
      if (e.shootTimer > 2.0 && Math.random() < 0.04 && !e.isGround) {
        e.shootTimer = 0;
        const targetPlayer = this.p1.active ? this.p1 : this.p2;
        const angle = Math.atan2(targetPlayer.y - e.y, targetPlayer.x - e.x);
        const bulletSpeed = 190;
        this.bullets.push({
          id: `ebullet-${Math.random()}`,
          owner: 'enemy',
          x: e.x,
          y: e.y + 12,
          vx: Math.cos(angle) * bulletSpeed,
          vy: Math.sin(angle) * bulletSpeed,
          radius: 4,
          color: '#F43F5E',
          damage: 1,
        });
      }

      // Despawn off bottom
      if (e.y > 670) {
        this.enemies.splice(i, 1);
      }
    }
  }

  // Update Ground Targets
  private updateGroundTargets(dt: number) {
    for (let i = this.groundTargets.length - 1; i >= 0; i--) {
      const gt = this.groundTargets[i];
      gt.y += dt * 45; // Scrolls with ground islands

      if (gt.y > 680) {
        this.groundTargets.splice(i, 1);
      }
    }
  }

  // Update Boss
  private updateBoss(dt: number) {
    if (!this.boss || !this.boss.active) return;

    const b = this.boss;
    b.attackTimer += dt;
    b.subTimer += dt;
    b.orbitAngle += dt * 2.5;

    // Boss Entrance / Hover movement
    if (b.y < 120) {
      b.y += 60 * dt;
    } else {
      b.x = 240 + Math.sin(b.subTimer * 1.5) * 140;
    }

    // Boss Attack Patterns
    if (b.attackTimer > 1.8) {
      b.attackTimer = 0;

      // Circular bullet ring
      const bulletsCount = b.hp < b.maxHp * 0.5 ? 12 : 8;
      for (let i = 0; i < bulletsCount; i++) {
        const angle = (i * Math.PI * 2) / bulletsCount + b.subTimer;
        this.bullets.push({
          id: `boss-bullet-${Math.random()}`,
          owner: 'enemy',
          x: b.x,
          y: b.y + 20,
          vx: Math.cos(angle) * 160,
          vy: Math.sin(angle) * 160,
          radius: 5,
          color: '#A855F7',
          damage: 1,
        });
      }
    }

    // Boss Defeat Check
    if (b.hp <= 0 && !b.defeated) {
      b.defeated = true;
      b.active = false;
      this.createExplosionParticles(b.x, b.y, '#FDE047', 60);
      sound.playExplosion();
      this.addScore(10000, 'p1', b.x, b.y);

      this.floatingTexts.push({
        id: `boss-clear-${Math.random()}`,
        text: 'STAGE CLEAR!',
        x: 240,
        y: 260,
        color: '#22C55E',
        fontSize: 20,
        life: 3.0,
        maxLife: 3.0,
      });

      // Advance stage after delay
      setTimeout(() => {
        this.stage += 1;
        this.stageTime = 0;
        this.boss = null;
        if (this.onStateUpdate) this.onStateUpdate();
      }, 3000);
    }
  }

  // World Spawners
  private handleWorldSpawning(dt: number) {
    // 1. Clouds
    if (Math.random() < 0.015 && this.clouds.length < 7) {
      this.clouds.push({
        id: `cloud-${Math.random()}`,
        x: 40 + Math.random() * 400,
        y: -40,
        width: 50,
        height: 30,
        hasBell: true,
        hp: 3,
        maxHp: 3,
        puffAnim: 0,
        vy: 0.6,
      });
    }

    // 2. Flying Enemy Squadrons
    if (!this.boss && Math.random() < 0.022 && this.enemies.length < 8) {
      const types: ('radish' | 'teapot' | 'onion_bird')[] = ['radish', 'teapot', 'onion_bird'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      const spawnX = 60 + Math.random() * 360;

      // Spawn wave of 3
      for (let s = 0; s < 3; s++) {
        this.enemies.push({
          id: `enemy-${Math.random()}`,
          type: chosenType,
          isGround: false,
          x: spawnX + (s - 1) * 35,
          y: -40 - s * 35,
          vx: (Math.random() - 0.5) * 60,
          vy: 90 + Math.random() * 40,
          width: 24,
          height: 24,
          hp: 1,
          maxHp: 1,
          scoreValue: 200,
          shootTimer: Math.random() * 1.5,
          patternTime: 0,
          patternType: Math.random() < 0.5 ? 'sine' : 'swoop',
        });
      }
    }

    // 3. Ground Targets
    if (Math.random() < 0.012 && this.groundTargets.length < 6) {
      this.groundTargets.push({
        id: `ground-${Math.random()}`,
        type: Math.random() < 0.5 ? 'turret' : 'windmill',
        x: 60 + Math.random() * 360,
        y: -40,
        width: 24,
        height: 24,
        hp: 2,
        maxHp: 2,
        scoreValue: 300,
        hasSpecialDrop: Math.random() < 0.25 ? 'star' : (Math.random() < 0.4 ? 'flashing_bell' : undefined),
      });
    }

    // 4. Boss Trigger after ~45 seconds of stage
    if (!this.boss && this.stageTime > 45) {
      sound.playBossAlarm();
      this.boss = {
        id: `boss-${this.stage}`,
        name: this.stage === 1 ? 'Baron Onion' : 'King Teapot',
        type: this.stage === 1 ? 'baron_onion' : 'king_teapot',
        x: 240,
        y: -60,
        vx: 0,
        vy: 40,
        width: 72,
        height: 84,
        hp: 50 + this.stage * 25,
        maxHp: 50 + this.stage * 25,
        phase: 1,
        attackTimer: 0,
        subTimer: 0,
        orbitAngle: 0,
        active: true,
        defeated: false,
      };

      this.floatingTexts.push({
        id: `boss-warn-${Math.random()}`,
        text: 'WARNING! BOSS APPROACHING!',
        x: 240,
        y: 200,
        color: '#EF4444',
        fontSize: 14,
        life: 2.5,
        maxLife: 2.5,
      });
    }
  }

  // Update Particles
  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.shape === 'arm') {
        p.vy += 220 * dt; // Gravity on lost arm
        p.rotation = (p.rotation || 0) + dt * 10;
      }

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  // Update Floating Texts
  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 25 * dt;

      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private createExplosionParticles(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 120;
      this.particles.push({
        id: `part-${Math.random()}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        radius: 2 + Math.random() * 3,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
      });
    }
  }

  private addScore(amount: number, playerId: 'p1' | 'p2', x?: number, y?: number) {
    if (playerId === 'p1') {
      this.p1.score += amount;
    } else {
      this.p2.score += amount;
    }
    this.score = this.p1.score + (this.p2.active ? this.p2.score : 0);

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('twinbee_highscore', this.highScore.toString());
    }

    if (x !== undefined && y !== undefined && amount > 200) {
      this.floatingTexts.push({
        id: `txt-${Math.random()}`,
        text: `+${amount}`,
        x,
        y,
        color: '#FEF08A',
        fontSize: 10,
        life: 0.8,
        maxLife: 0.8,
      });
    }

    if (this.onStateUpdate) this.onStateUpdate();
  }

  // RENDER PIPELINE
  private render() {
    const ctx = this.ctx;
    const time = this.totalTime;

    // Clear Canvas
    ctx.clearRect(0, 0, 480, 640);

    // 1. Draw Scrolling Pastel Background Landscape (Ocean & Green Islands)
    this.renderBackgroundLandscape(ctx, time);

    // 2. Draw Ground Targets (Windmills, Turrets)
    for (const gt of this.groundTargets) {
      renderEnemy(ctx, {
        type: gt.type === 'turret' ? 'ground_turret' : 'ground_windmill',
        x: gt.x,
        y: gt.y,
        isGround: true,
        patternTime: time,
        hp: gt.hp,
        maxHp: gt.maxHp,
      }, time);
    }

    // 3. Draw Player Ground Bomb Crosshair Reticles
    if (this.p1.active && this.p1.lives > 0) {
      const canBomb = this.p1.leftArm || this.p1.rightArm;
      renderBombCrosshair(ctx, this.p1.x, this.p1.y - 70, canBomb, 'blue', time);
    }
    if (this.p2.active && this.p2.lives > 0) {
      const canBomb = this.p2.leftArm || this.p2.rightArm;
      renderBombCrosshair(ctx, this.p2.x, this.p2.y - 70, canBomb, 'pink', time);
    }

    // 4. Draw Falling Bombs
    for (const bomb of this.bombs) {
      renderBomb(ctx, bomb.currentX, bomb.currentY, bomb.altitude, bomb.targetX, bomb.targetY);
    }

    // 5. Draw Co-Op Joint Attack Beams (if linked)
    if (this.coOpLink.isLinked && this.coOpLink.orientation) {
      renderCoOpBeam(ctx, this.p1, this.p2, this.coOpLink.orientation, time);
    }

    // 6. Draw Shadow Clones (Green Bell Options)
    const drawPlayerShadows = (player: PlayerState) => {
      if (player.active && player.shadowCount > 0 && player.lives > 0) {
        const offsets = [10, 20];
        for (let s = 0; s < Math.min(player.shadowCount, 2); s++) {
          const hist = player.positionHistory[offsets[s]];
          if (hist) {
            renderShadowClone(ctx, hist.x, hist.y, player.colorTheme, time);
          }
        }
      }
    };
    drawPlayerShadows(this.p1);
    if (this.p2.active) drawPlayerShadows(this.p2);

    // 7. Draw Player Ships (TwinBee & WinBee)
    if (this.p1.active && this.p1.lives > 0) {
      renderPlayerShip(ctx, this.p1, time);
    }
    if (this.p2.active && this.p2.lives > 0) {
      renderPlayerShip(ctx, this.p2, time);
    }

    // 8. Draw Flying Ambulance
    if (this.ambulance && this.ambulance.active) {
      renderAmbulance(ctx, this.ambulance.x, this.ambulance.y, time);
    }

    // 9. Draw Boss (if present)
    if (this.boss && this.boss.active) {
      renderBoss(ctx, this.boss, time);
    }

    // 10. Draw Flying Enemies
    for (const enemy of this.enemies) {
      if (!enemy.isGround) {
        renderEnemy(ctx, enemy, time);
      }
    }

    // 11. Draw Floating Clouds
    for (const cloud of this.clouds) {
      renderCloud(ctx, cloud.x, cloud.y, cloud.hp, cloud.maxHp, time);
    }

    // 12. Draw Floating Bells
    for (const bell of this.bells) {
      renderBell(ctx, bell.x, bell.y, bell.color, bell.rotation, bell.scale, time);
    }

    // 13. Draw Bullets
    for (const b of this.bullets) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      // Bullet glow
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 14. Draw Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);

      if (p.shape === 'arm') {
        // Detached flying boxing glove!
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || 0);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 15. Draw Floating Texts
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `bold ${ft.fontSize}px 'Press Start 2P', monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F172A';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 16. Screen Wipe Star Flash Effect
    if (this.screenFlashTimer > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, this.screenFlashTimer * 2.5)})`;
      ctx.fillRect(0, 0, 480, 640);
    }
  }

  // Draw Scrolling Background (Ocean & Pastel Green Islands with Tulips)
  private renderBackgroundLandscape(ctx: CanvasRenderingContext2D, time: number) {
    // Pastel Ocean base
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(0, 0, 480, 640);

    // Ocean ripples
    ctx.fillStyle = '#0EA5E9';
    for (let r = 0; r < 12; r++) {
      const ry = ((r * 60 + this.backgroundScrollY * 0.8) % 660) - 20;
      const rx = (r * 73 + Math.sin(time + r) * 20) % 440;
      ctx.fillRect(rx, ry, 28, 3);
    }

    // Pastel Green Islands scrolling
    for (let i = 0; i < 4; i++) {
      const iy = ((i * 220 + this.backgroundScrollY) % 880) - 150;
      const ix = 80 + (i % 2 === 0 ? 40 : 220);

      // Beach sand shore
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(ix, iy, 75, 55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lush grassy island
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(ix, iy, 65, 45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Island tulip flowers
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(ix - 20, iy - 10, 3, 0, Math.PI * 2);
      ctx.arc(ix + 15, iy + 8, 3, 0, Math.PI * 2);
      ctx.arc(ix + 2, iy - 18, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

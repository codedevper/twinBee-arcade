/**
 * TwinBee Canvas Sprite Renderer
 * High-definition procedural arcade cute 'em up rendering
 */

import { BellColor, PlayerState } from '../types/game';

// Draw Player Ship (TwinBee / WinBee)
export function renderPlayerShip(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  time: number
) {
  const { x, y, colorTheme, leftArm, rightArm, barrierHp, invulnerableTimer, vx } = player;

  // Invulnerability flicker
  if (invulnerableTimer > 0 && Math.floor(time * 30) % 2 === 0) {
    return;
  }

  ctx.save();
  ctx.translate(x, y);

  // Slight banking tilt based on horizontal velocity
  const tilt = Math.max(-0.25, Math.min(0.25, vx * 0.05));
  ctx.rotate(tilt);

  const mainColor = colorTheme === 'blue' ? '#2563EB' : '#EC4899';
  const lightColor = colorTheme === 'blue' ? '#60A5FA' : '#F472B6';
  const darkColor = colorTheme === 'blue' ? '#1D4ED8' : '#DB2777';
  const trimColor = colorTheme === 'blue' ? '#FBBF24' : '#FDE047'; // Yellow accents

  // Thruster flame at the back
  const flameHeight = 10 + Math.sin(time * 25) * 4;
  const flameGrad = ctx.createLinearGradient(0, 16, 0, 16 + flameHeight);
  flameGrad.addColorStop(0, '#FEF08A');
  flameGrad.addColorStop(0.5, '#F97316');
  flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');

  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(0, 16 + flameHeight);
  ctx.lineTo(6, 16);
  ctx.closePath();
  ctx.fill();

  // Ship Wings
  ctx.fillStyle = darkColor;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(-8, -4);
  ctx.lineTo(-8, 14);
  ctx.lineTo(-20, 14);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.lineTo(8, -4);
  ctx.lineTo(8, 14);
  ctx.lineTo(20, 14);
  ctx.closePath();
  ctx.fill();

  // Wing yellow tip accents
  ctx.fillStyle = trimColor;
  ctx.fillRect(-22, 6, 4, 8);
  ctx.fillRect(18, 6, 4, 8);

  // Main Anthropomorphic Egg/Canopy Body
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body shine/highlight
  ctx.fillStyle = lightColor;
  ctx.beginPath();
  ctx.ellipse(-4, -4, 8, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Cockpit Glass / Pilot Face Dome
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, -3, 10, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner cockpit visor / big cartoon eyes
  ctx.fillStyle = '#0F172A';
  // Left eye
  ctx.beginPath();
  ctx.ellipse(-4, -3, 2.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Right eye
  ctx.beginPath();
  ctx.ellipse(4, -3, 2.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye highlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-5, -4.5, 1, 0, Math.PI * 2);
  ctx.arc(3, -4.5, 1, 0, Math.PI * 2);
  ctx.fill();

  // Cute blushing cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.4)';
  ctx.beginPath();
  ctx.arc(-7, 2, 2.5, 0, Math.PI * 2);
  ctx.arc(7, 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // LEFT ARM (Boxing Glove)
  if (leftArm) {
    ctx.save();
    const armBob = Math.sin(time * 10) * 2;
    ctx.translate(-16, -2 + armBob);

    // Arm joint/sleeve
    ctx.fillStyle = trimColor;
    ctx.fillRect(-2, 2, 4, 6);

    // Boxing Glove
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-3, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Thumb
    ctx.beginPath();
    ctx.arc(1, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Missing left arm socket with sizzle spark
    ctx.fillStyle = '#475569';
    ctx.fillRect(-15, 2, 4, 4);
    if (Math.random() < 0.3) {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(-16, 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // RIGHT ARM (Boxing Glove)
  if (rightArm) {
    ctx.save();
    const armBob = Math.cos(time * 10) * 2;
    ctx.translate(16, -2 + armBob);

    // Arm joint/sleeve
    ctx.fillStyle = trimColor;
    ctx.fillRect(-2, 2, 4, 6);

    // Boxing Glove
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(3, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Thumb
    ctx.beginPath();
    ctx.arc(-1, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    // Missing right arm socket with sizzle spark
    ctx.fillStyle = '#475569';
    ctx.fillRect(11, 2, 4, 4);
    if (Math.random() < 0.3) {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(16, 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Nose tip
  ctx.fillStyle = trimColor;
  ctx.beginPath();
  ctx.arc(0, 10, 3, 0, Math.PI * 2);
  ctx.fill();

  // BARRIER SHIELD (Red Bell Powerup)
  if (barrierHp > 0) {
    ctx.save();
    const barrierPulse = 1 + Math.sin(time * 12) * 0.08;
    ctx.scale(barrierPulse, barrierPulse);

    const shieldGrad = ctx.createRadialGradient(0, 0, 15, 0, 0, 28);
    shieldGrad.addColorStop(0, 'rgba(239, 68, 68, 0.1)');
    shieldGrad.addColorStop(0.7, 'rgba(248, 113, 113, 0.35)');
    shieldGrad.addColorStop(1, 'rgba(239, 68, 68, 0.85)');

    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating barrier sparkles
    for (let i = 0; i < 4; i++) {
      const angle = time * 3 + (i * Math.PI) / 2;
      const sx = Math.cos(angle) * 26;
      const sy = Math.sin(angle) * 26;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

// Draw Shadow Clones (Green Bell Powerup)
export function renderShadowClone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  colorTheme: 'blue' | 'pink',
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.55 + Math.sin(time * 8) * 0.15;

  const auraColor = colorTheme === 'blue' ? '#38BDF8' : '#F472B6';
  ctx.fillStyle = auraColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, -2, 8, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Ground Bomb Target Crosshair (Xevious / TwinBee style ground sight)
export function renderBombCrosshair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  canBomb: boolean,
  colorTheme: 'blue' | 'pink',
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  const col = canBomb
    ? (colorTheme === 'blue' ? '#38BDF8' : '#F472B6')
    : '#94A3B8';

  const rot = time * 2;
  ctx.rotate(rot);

  ctx.strokeStyle = col;
  ctx.lineWidth = 1.5;

  // Diamond reticle
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 9);
  ctx.lineTo(-9, 0);
  ctx.closePath();
  ctx.stroke();

  // Center point
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(0, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Falling Ground Bomb
export function renderBomb(
  ctx: CanvasRenderingContext2D,
  currentX: number,
  currentY: number,
  altitude: number,
  targetX: number,
  targetY: number
) {
  // Bomb shadow on ground
  ctx.save();
  const shadowSize = 3 + (1 - altitude) * 5;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(targetX, targetY, shadowSize * 1.4, shadowSize, 0, 0, Math.PI * 2);
  ctx.fill();

  // Falling missile/bomb sprite
  ctx.translate(currentX, currentY - altitude * 30);
  const scale = 0.7 + (1 - altitude) * 0.4;
  ctx.scale(scale, scale);

  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Yellow fin
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-2, 3, 4, 3);

  ctx.restore();
}

// Draw Floating Bells
export function renderBell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: BellColor,
  rotation: number,
  scale: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Palette based on bell powerup
  let fillMain = '#EAB308'; // Yellow (points)
  let fillHighlight = '#FEF08A';
  let strokeCol = '#CA8A04';

  if (color === 'white') {
    fillMain = '#F8FAFC';
    fillHighlight = '#FFFFFF';
    strokeCol = '#94A3B8';
  } else if (color === 'blue') {
    fillMain = '#3B82F6';
    fillHighlight = '#93C5FD';
    strokeCol = '#1D4ED8';
  } else if (color === 'green') {
    fillMain = '#22C55E';
    fillHighlight = '#86EFAC';
    strokeCol = '#15803D';
  } else if (color === 'red') {
    fillMain = '#EF4444';
    fillHighlight = '#FCA5A5';
    strokeCol = '#B91C1C';
  } else if (color === 'flashing') {
    // Flash rainbow cycle
    const colors = ['#EAB308', '#3B82F6', '#22C55E', '#EF4444', '#EC4899'];
    const idx = Math.floor(time * 12) % colors.length;
    fillMain = colors[idx];
    fillHighlight = '#FFFFFF';
    strokeCol = '#0F172A';
  }

  // Bell Top Ring
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = fillHighlight;
  ctx.beginPath();
  ctx.arc(0, -11, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bell Body Shape
  ctx.fillStyle = fillMain;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.bezierCurveTo(7, -8, 12, 1, 14, 8);
  ctx.lineTo(-14, 8);
  ctx.bezierCurveTo(-12, 1, -7, -8, 0, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bell Rim Lip
  ctx.fillStyle = fillHighlight;
  ctx.beginPath();
  ctx.ellipse(0, 8, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clapper ball hanging underneath
  ctx.fillStyle = strokeCol;
  ctx.beginPath();
  ctx.arc(0, 10, 3, 0, Math.PI * 2);
  ctx.fill();

  // Shine sparkle on bell
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 2, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Floating Clouds (with cute smiling face)
export function renderCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hp: number,
  maxHp: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Wobble/puff when damaged
  const wobble = hp < maxHp ? Math.sin(time * 30) * 2 : 0;
  ctx.translate(wobble, 0);

  // Cloud puffs
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(-16, 4, 13, 0, Math.PI * 2);
  ctx.arc(16, 4, 13, 0, Math.PI * 2);
  ctx.arc(-26, 8, 9, 0, Math.PI * 2);
  ctx.arc(26, 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute face on cloud
  ctx.fillStyle = '#64748B';
  // Eyes
  ctx.beginPath();
  ctx.arc(-7, 2, 2, 0, Math.PI * 2);
  ctx.arc(7, 2, 2, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 4, 4, 0.1, Math.PI - 0.1);
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(251, 113, 133, 0.4)';
  ctx.beginPath();
  ctx.arc(-11, 4, 2.5, 0, Math.PI * 2);
  ctx.arc(11, 4, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Draw Flying Ambulance (repairs arms!)
export function renderAmbulance(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Gentle hover bob
  const bob = Math.sin(time * 8) * 3;
  ctx.translate(0, bob);

  // Ambulance Body
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -12, 36, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.roundRect(-14, 2, 28, 7, 2);
  ctx.fill();

  // Red Cross in the center
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-3, -9, 6, 8);
  ctx.fillRect(-6, -6, 12, 2.5);

  // Red Siren on roof (spinning light)
  const sirenLight = Math.floor(time * 12) % 2 === 0;
  ctx.fillStyle = sirenLight ? '#EF4444' : '#F87171';
  ctx.beginPath();
  ctx.arc(0, -14, 4, 0, Math.PI * 2);
  ctx.fill();

  // Siren halo
  if (sirenLight) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.beginPath();
    ctx.arc(0, -14, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Little wings on sides
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.lineTo(-26, 4);
  ctx.lineTo(-18, 8);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(18, -2);
  ctx.lineTo(26, 4);
  ctx.lineTo(18, 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Draw Enemies (Radish, Teapot, Onion Bird, Ground Turrets, Windmills)
export function renderEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: {
    type: string;
    x: number;
    y: number;
    isGround: boolean;
    patternTime: number;
    hp: number;
    maxHp: number;
  },
  time: number
) {
  const { type, x, y, isGround } = enemy;
  ctx.save();
  ctx.translate(x, y);

  if (type === 'radish') {
    // Flying Radish enemy with spinning leaves
    const leafRot = time * 12;

    // Body (white/pink radish root)
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 6, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-3, 2, 1.5, 0, Math.PI * 2);
    ctx.arc(3, 2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Spinning foliage on top
    ctx.save();
    ctx.translate(0, -11);
    ctx.rotate(leafRot);
    ctx.fillStyle = '#22C55E';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 5, 2.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (type === 'teapot') {
    // Flying Teapot enemy spewing bubbles
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    // Spout
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(18, -8);
    ctx.lineTo(16, -2);
    ctx.closePath();
    ctx.fill();

    // Handle
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-11, 0, 5, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-1, -1, 1.5, 0, Math.PI * 2);
    ctx.arc(5, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'onion_bird') {
    // Onion Bird with flapping wings
    const flap = Math.sin(time * 20) * 6;

    // Body (purple onion)
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.lineTo(0, 7);
    ctx.lineTo(3, 2);
    ctx.closePath();
    ctx.fill();

    // Wings
    ctx.fillStyle = '#C084FC';
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-18, -4 + flap);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(18, -4 + flap);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-3, -2, 2.5, 0, Math.PI * 2);
    ctx.arc(3, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-3, -2, 1.2, 0, Math.PI * 2);
    ctx.arc(3, -2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'ground_turret' || isGround) {
    // Xevious/TwinBee style Ground Cannon Emplacement
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner turret rotating ring
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cannon barrel pointing down-center
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-2, 0, 4, 9);
  } else if (type === 'ground_windmill') {
    // Cute Island Windmill
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(8, 12);
    ctx.lineTo(5, -6);
    ctx.lineTo(-5, -6);
    ctx.closePath();
    ctx.fill();

    // Red conical roof
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(7, -6);
    ctx.lineTo(0, -14);
    ctx.closePath();
    ctx.fill();

    // Spinning Blades
    ctx.save();
    ctx.translate(0, -6);
    ctx.rotate(time * 3);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// Draw Boss Sprite (Baron Onion / King Teapot)
export function renderBoss(
  ctx: CanvasRenderingContext2D,
  boss: {
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    hp: number;
    maxHp: number;
    orbitAngle: number;
  },
  time: number
) {
  const { type, x, y, hp, maxHp, orbitAngle } = boss;
  ctx.save();
  ctx.translate(x, y);

  if (type === 'baron_onion') {
    // Baron Onion Giant Boss
    ctx.fillStyle = '#9333EA';
    ctx.strokeStyle = '#6B21A8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Onion top sprout
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.moveTo(-10, -40);
    ctx.lineTo(0, -60);
    ctx.lineTo(10, -40);
    ctx.closePath();
    ctx.fill();

    // Boss Monocle & Mustache
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(10, -8, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1E1B4B';
    // Mustache
    ctx.beginPath();
    ctx.ellipse(-10, 14, 8, 3, -0.2, 0, Math.PI * 2);
    ctx.ellipse(10, 14, 8, 3, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting mini-garlic satellites
    for (let i = 0; i < 4; i++) {
      const angle = orbitAngle + (i * Math.PI) / 2;
      const ox = Math.cos(angle) * 54;
      const oy = Math.sin(angle) * 44;

      ctx.fillStyle = '#F3E8FF';
      ctx.beginPath();
      ctx.arc(ox, oy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Boss Health Bar
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(-35, -52, 70, 7);
  const hpRatio = Math.max(0, hp / maxHp);
  ctx.fillStyle = hpRatio > 0.4 ? '#22C55E' : '#EF4444';
  ctx.fillRect(-34, -51, 68 * hpRatio, 5);

  ctx.restore();
}

// Draw Co-Op Energy Link Beam between Player 1 & Player 2
export function renderCoOpBeam(
  ctx: CanvasRenderingContext2D,
  p1: PlayerState,
  p2: PlayerState,
  orientation: 'horizontal' | 'vertical',
  time: number
) {
  ctx.save();

  if (orientation === 'horizontal') {
    // Wide horizontal plasma tether between ships + massive forward beam!
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;

    // Glowing connection tether
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4 + Math.sin(time * 30) * 2;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Massive Twin Fire Wave shooting upward
    const beamGrad = ctx.createLinearGradient(0, midY, 0, 0);
    beamGrad.addColorStop(0, '#60A5FA');
    beamGrad.addColorStop(0.5, '#F472B6');
    beamGrad.addColorStop(1, '#FEF08A');

    ctx.fillStyle = beamGrad;
    ctx.fillRect(Math.min(p1.x, p2.x) - 10, 0, Math.abs(p1.x - p2.x) + 20, midY);

    // Core laser lines
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(midX, 0);
    ctx.stroke();
  } else {
    // Vertical tandem beam (spread cone)
    const frontPlayer = p1.y < p2.y ? p1 : p2;
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Forward tandem blast
    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.beginPath();
    ctx.moveTo(frontPlayer.x, frontPlayer.y);
    ctx.lineTo(frontPlayer.x - 45, 0);
    ctx.lineTo(frontPlayer.x + 45, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

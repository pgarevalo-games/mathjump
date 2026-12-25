(function (root) {
  'use strict';

  const CHARACTERS = {
    blaze: {
      id: 'blaze',
      name: 'Blaze',
      emoji: '⚡',
      hat: '#e52521',
      shirt: '#e52521',
      pants: '#1958d1',
      skin: '#ffcc99',
      shoes: '#3b2412',
      badge: 'B',
      accent: '#ffd700',
      archetype: 'runner'
    },
    sprout: {
      id: 'sprout',
      name: 'Sprout',
      emoji: '🌿',
      hat: '#2eb82e',
      shirt: '#22c55e',
      pants: '#14532d',
      skin: '#ffe0bd',
      shoes: '#6b3710',
      badge: 'S',
      accent: '#a7f3d0',
      archetype: 'explorer'
    },
    rex: {
      id: 'rex',
      name: 'Rex',
      emoji: '🦖',
      hat: '#4ade80',
      shirt: '#fef08a',
      pants: '#22c55e',
      skin: '#22c55e',
      shoes: '#ea580c',
      badge: 'R',
      accent: '#f97316',
      archetype: 'dragon'
    },
    nova: {
      id: 'nova',
      name: 'Nova',
      emoji: '⭐',
      hat: '#7c3aed',
      shirt: '#ec4899',
      pants: '#be185d',
      skin: '#ffe4c4',
      shoes: '#9d174d',
      badge: 'N',
      accent: '#ffd700',
      archetype: 'mage'
    },
    bit: {
      id: 'bit',
      name: 'Bit',
      emoji: '🤖',
      hat: '#2563eb',
      shirt: '#e2e8f0',
      pants: '#1d4ed8',
      skin: '#cbd5e1',
      shoes: '#0f172a',
      badge: 'I',
      accent: '#38bdf8',
      archetype: 'robot'
    },
    finn: {
      id: 'finn',
      name: 'Finn',
      emoji: '🦊',
      hat: '#f59e0b',
      shirt: '#7c3aed',
      pants: '#f59e0b',
      skin: '#fb923c',
      shoes: '#4c1d95',
      badge: 'F',
      accent: '#fef3c7',
      archetype: 'fox'
    }
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, outerR, innerR, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI * i) / points - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawCharacter(ctx, charId, x, y, w, h, opts = {}) {
    const ch = CHARACTERS[charId] || CHARACTERS.blaze;
    const facing = opts.facing || 1;
    const walkPhase = opts.walkPhase || 0;
    const jumping = !!opts.jumping;
    const powered = !!opts.powered;
    const alpha = typeof opts.alpha === 'number' ? opts.alpha : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x + w / 2, y + h / 2);
    if (facing < 0) ctx.scale(-1, 1);

    // Golden aura when math super power is active
    if (powered) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 224, 51, 0.36)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(w, h) * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const legSwing = jumping ? 5 : Math.sin(walkPhase * 0.35) * 4;

    if (ch.archetype === 'dragon') {
      // Friendly pixel dragon with tiny sky wings
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, h * 0.14);
      ctx.lineTo(-w * 0.52, h * 0.04);
      ctx.lineTo(-w * 0.28, h * 0.28);
      ctx.closePath();
      ctx.fill();

      // Tiny sky-blue wing
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-w * 0.16, -h * 0.04);
      ctx.lineTo(-w * 0.44, -h * 0.20);
      ctx.lineTo(-w * 0.22, h * 0.10);
      ctx.closePath();
      ctx.fill();

      // Body & cream belly
      ctx.fillStyle = ch.skin;
      roundRect(ctx, -w * 0.26, -h * 0.08, w * 0.48, h * 0.42, 8);
      ctx.fill();
      ctx.fillStyle = ch.shirt;
      roundRect(ctx, -w * 0.04, -h * 0.02, w * 0.24, h * 0.30, 6);
      ctx.fill();

      // Head & friendly snout
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.arc(-w * 0.02, -h * 0.22, w * 0.24, 0, Math.PI * 2);
      ctx.arc(w * 0.22, -h * 0.18, w * 0.20, 0, Math.PI * 2);
      ctx.fill();

      // Spiky golden horns
      ctx.fillStyle = ch.accent;
      ctx.beginPath();
      ctx.moveTo(-w * 0.18, -h * 0.36);
      ctx.lineTo(-w * 0.26, -h * 0.50);
      ctx.lineTo(-w * 0.06, -h * 0.40);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.05, -h * 0.28, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(w * 0.07, -h * 0.28, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Boots
      ctx.fillStyle = ch.shoes;
      roundRect(ctx, -w * 0.22 - legSwing * 0.5, h * 0.30, 12, 9, 4);
      ctx.fill();
      roundRect(ctx, w * 0.04 + legSwing * 0.5, h * 0.30, 12, 9, 4);
      ctx.fill();
    } else if (ch.archetype === 'robot') {
      // Adorable retro arcade robot
      ctx.fillStyle = ch.shoes;
      roundRect(ctx, -w * 0.28 - legSwing * 0.5, h * 0.30, 11, 9, 3);
      ctx.fill();
      roundRect(ctx, w * 0.05 + legSwing * 0.5, h * 0.30, 11, 9, 3);
      ctx.fill();

      // Chassis
      ctx.fillStyle = ch.pants;
      roundRect(ctx, -w * 0.28, -h * 0.04, w * 0.56, h * 0.36, 6);
      ctx.fill();
      ctx.fillStyle = ch.shirt;
      roundRect(ctx, -w * 0.18, h * 0.04, w * 0.36, h * 0.20, 4);
      ctx.fill();
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, h * 0.14, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Head box & antenna
      ctx.fillStyle = ch.shirt;
      roundRect(ctx, -w * 0.30, -h * 0.40, w * 0.60, h * 0.34, 7);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Glowing visor screen
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, -w * 0.18, -h * 0.33, w * 0.42, h * 0.18, 4);
      ctx.fill();
      ctx.fillStyle = ch.accent;
      ctx.beginPath();
      ctx.arc(-w * 0.03, -h * 0.24, 3, 0, Math.PI * 2);
      ctx.arc(w * 0.13, -h * 0.24, 3, 0, Math.PI * 2);
      ctx.fill();

      // Antenna
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.40);
      ctx.lineTo(0, -h * 0.50);
      ctx.stroke();
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, -h * 0.51, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (ch.archetype === 'fox') {
      // Playful arcade fox with bushy tail & scarf
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.ellipse(-w * 0.34, h * 0.14, 9, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-w * 0.44, h * 0.10, 4, 0, Math.PI * 2);
      ctx.fill();

      // Boots
      ctx.fillStyle = ch.shoes;
      roundRect(ctx, -w * 0.28 - legSwing * 0.5, h * 0.30, 11, 9, 4);
      ctx.fill();
      roundRect(ctx, w * 0.04 + legSwing * 0.5, h * 0.30, 11, 9, 4);
      ctx.fill();

      // Tunic & scarf
      ctx.fillStyle = ch.shirt;
      roundRect(ctx, -w * 0.26, -h * 0.04, w * 0.52, h * 0.36, 7);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      roundRect(ctx, -w * 0.22, -h * 0.06, w * 0.44, 6, 3);
      ctx.fill();

      // Fox head
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.arc(0, -h * 0.22, w * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Pointed ears
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, -h * 0.32);
      ctx.lineTo(-w * 0.18, -h * 0.52);
      ctx.lineTo(-w * 0.04, -h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.04, -h * 0.38);
      ctx.lineTo(w * 0.18, -h * 0.52);
      ctx.lineTo(w * 0.24, -h * 0.32);
      ctx.closePath();
      ctx.fill();

      // Cream muzzle & nose
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.ellipse(w * 0.14, -h * 0.16, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.24, -h * 0.18, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.08, -h * 0.26, 2.2, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Humanoid arcade heroes: Blaze (runner), Sprout (explorer), Nova (star-mage)
      ctx.fillStyle = ch.shoes;
      roundRect(ctx, -w * 0.30 - legSwing * 0.5, h * 0.30, 12, 9, 4);
      ctx.fill();
      roundRect(ctx, w * 0.04 + legSwing * 0.5, h * 0.30, 12, 9, 4);
      ctx.fill();

      if (ch.archetype === 'mage') {
        // Star-mage robe
        ctx.fillStyle = ch.pants;
        ctx.beginPath();
        ctx.moveTo(-w * 0.24, -h * 0.04);
        ctx.lineTo(w * 0.24, -h * 0.04);
        ctx.lineTo(w * 0.36, h * 0.34);
        ctx.lineTo(-w * 0.36, h * 0.34);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = ch.shirt;
        roundRect(ctx, -w * 0.22, -h * 0.08, w * 0.44, h * 0.22, 6);
        ctx.fill();
      } else {
        // Cape tail for Blaze
        if (ch.archetype === 'runner') {
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.moveTo(-w * 0.20, -h * 0.04);
          ctx.lineTo(-w * 0.46, h * 0.16);
          ctx.lineTo(-w * 0.18, h * 0.22);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = ch.shirt;
        roundRect(ctx, -w * 0.28, -h * 0.06, w * 0.56, h * 0.24, 6);
        ctx.fill();

        ctx.fillStyle = ch.pants;
        roundRect(ctx, -w * 0.24, h * 0.10, w * 0.48, h * 0.22, 5);
        ctx.fill();

        // Belt & star buckle
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-w * 0.25, h * 0.09, w * 0.50, 4);
        ctx.fillStyle = ch.accent;
        ctx.fillRect(-3, h * 0.08, 6, 6);
      }

      // Head
      ctx.fillStyle = ch.skin;
      ctx.beginPath();
      ctx.arc(0, -h * 0.20, w * 0.26, 0, Math.PI * 2);
      ctx.fill();

      // Expressive eyes & smile
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.ellipse(w * 0.10, -h * 0.23, 2.3, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(w * 0.08, -h * 0.15, 4, 0.2, Math.PI * 0.85);
      ctx.stroke();

      if (ch.archetype === 'mage') {
        // Pointed star-mage hat
        ctx.fillStyle = ch.hat;
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.34, w * 0.40, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-w * 0.26, -h * 0.34);
        ctx.lineTo(-w * 0.04, -h * 0.56);
        ctx.lineTo(w * 0.24, -h * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd700';
        drawStar(ctx, 2, -h * 0.41, 4.5, 2, 5);
        ctx.fill();
      } else if (ch.archetype === 'explorer') {
        // Explorer hood with cute leaf sprout on top
        ctx.fillStyle = ch.hat;
        ctx.beginPath();
        ctx.arc(0, -h * 0.26, w * 0.28, Math.PI * 0.9, Math.PI * 2.1);
        ctx.fill();
        // Sprout leaf
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.40);
        ctx.lineTo(0, -h * 0.50);
        ctx.stroke();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(5, -h * 0.50, 6, 3.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Blaze spiky hair & crimson headband
        ctx.fillStyle = '#3b2412';
        ctx.beginPath();
        ctx.moveTo(-w * 0.26, -h * 0.28);
        ctx.lineTo(-w * 0.18, -h * 0.46);
        ctx.lineTo(-w * 0.04, -h * 0.36);
        ctx.lineTo(w * 0.08, -h * 0.48);
        ctx.lineTo(w * 0.24, -h * 0.30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = ch.hat;
        roundRect(ctx, -w * 0.27, -h * 0.33, w * 0.54, 6, 3);
        ctx.fill();
        // Headband lightning emblem
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(w * 0.08, -h * 0.30, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawEnemy(ctx, enemy, time) {
    const { x, y, w, h, type, vx } = enemy;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    const step = Math.sin(time * 0.012) * 3;

    if (type === 'beetle') {
      // Armored teal-and-gold arcade beetle
      if (vx > 0) ctx.scale(-1, 1);
      // Shell
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.ellipse(2, 2, w * 0.40, h * 0.32, 0, Math.PI, 0);
      ctx.lineTo(w * 0.42, h * 0.22);
      ctx.lineTo(-w * 0.38, h * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#134e4a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Golden armor stripe & dorsal spike
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-4, -h * 0.26);
      ctx.lineTo(2, -h * 0.44);
      ctx.lineTo(8, -h * 0.26);
      ctx.closePath();
      ctx.fill();

      // Glowing visor eye
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, -w * 0.34, -4, 12, 8, 3);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(-w * 0.22, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Scuttling feet
      ctx.fillStyle = '#fbbf24';
      roundRect(ctx, -11 + step, h * 0.24, 9, 6, 3);
      ctx.fill();
      roundRect(ctx, 2 - step, h * 0.24, 9, 6, 3);
      ctx.fill();
    } else {
      // Bouncy purple arcade slime
      const squish = Math.sin(time * 0.012) * 2;
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(-w * 0.46 - squish * 0.5, h * 0.38);
      ctx.quadraticCurveTo(-w * 0.44, -h * 0.46 + squish, 0, -h * 0.46 + squish);
      ctx.quadraticCurveTo(w * 0.44, -h * 0.46 + squish, w * 0.46 + squish * 0.5, h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glossy highlight
      ctx.fillStyle = 'rgba(233, 213, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-6, -h * 0.22 + squish, 5, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();

      // Feisty eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-5, 0, 3.4, 4.6, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 0, 3.4, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-4.5, 0.5, 1.8, 0, Math.PI * 2);
      ctx.arc(4.5, 0.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawQuestionBlock(ctx, x, y, size, used, time) {
    ctx.save();
    if (used) {
      ctx.fillStyle = '#8d6e63';
      roundRect(ctx, x, y, size, size, 5);
      ctx.fill();
      ctx.strokeStyle = '#4e342e';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      const pulse = Math.sin(time * 0.008) * 1.5;
      ctx.fillStyle = '#ffb300';
      roundRect(ctx, x, y - pulse, size, size, 5);
      ctx.fill();
      ctx.strokeStyle = '#b26a00';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#ffe082';
      roundRect(ctx, x + 3, y + 3 - pulse, size - 6, 6, 2);
      ctx.fill();

      ctx.fillStyle = '#795548';
      const r = 2;
      ctx.fillRect(x + 4, y + 4 - pulse, r, r);
      ctx.fillRect(x + size - 6, y + 4 - pulse, r, r);
      ctx.fillRect(x + 4, y + size - 6 - pulse, r, r);
      ctx.fillRect(x + size - 6, y + size - 6 - pulse, r, r);

      ctx.fillStyle = '#5d2906';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', x + size / 2 + 1, y + size / 2 + 2 - pulse);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('?', x + size / 2, y + size / 2 + 1 - pulse);
    }
    ctx.restore();
  }

  function drawBrick(ctx, x, y, size) {
    ctx.save();
    ctx.fillStyle = '#c84c0c';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#5c1f02';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    ctx.beginPath();
    ctx.moveTo(x, y + size / 2);
    ctx.lineTo(x + size, y + size / 2);
    ctx.moveTo(x + size / 2, y);
    ctx.lineTo(x + size / 2, y + size / 2);
    ctx.moveTo(x + size / 4, y + size / 2);
    ctx.lineTo(x + size / 4, y + size);
    ctx.moveTo(x + (size * 3) / 4, y + size / 2);
    ctx.lineTo(x + (size * 3) / 4, y + size);
    ctx.stroke();
    ctx.restore();
  }

  function drawGroundTile(ctx, x, y, size, theme) {
    ctx.save();
    if (theme === 'underground') {
      ctx.fillStyle = '#1d4f91';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#4f86d6';
      ctx.fillRect(x + 2, y + 2, size - 4, 8);
      ctx.strokeStyle = '#0d254c';
    } else if (theme === 'desert') {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x, y, size, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 2, y + 2, size - 4, 4);
      ctx.strokeStyle = '#92400e';
    } else if (theme === 'forest') {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, y, size, 11);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x + 2, y + 2, size - 4, 4);
      ctx.strokeStyle = '#3b2412';
    } else if (theme === 'snow') {
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, size, 11);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x + 2, y + 5, size - 4, 5);
      ctx.strokeStyle = '#1d4ed8';
    } else if (theme === 'night') {
      ctx.fillStyle = '#312e81';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(x, y, size, 10);
      ctx.fillStyle = '#a5b4fc';
      ctx.fillRect(x + 2, y + 2, size - 4, 4);
      ctx.strokeStyle = '#1e1b4b';
    } else if (theme === 'volcano') {
      ctx.fillStyle = '#292524';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y, size, 9);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(x + 2, y + 2, size - 4, 4);
      ctx.strokeStyle = '#0c0a09';
    } else if (theme === 'sky') {
      ctx.fillStyle = '#f3e5f5';
      roundRect(ctx, x, y, size, size, 6);
      ctx.fill();
      ctx.fillStyle = '#ffb74d';
      ctx.fillRect(x + 2, y + 2, size - 4, 8);
      ctx.strokeStyle = '#9c27b0';
    } else {
      ctx.fillStyle = '#b85418';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = '#38b000';
      ctx.fillRect(x, y, size, 10);
      ctx.fillStyle = '#70e000';
      ctx.fillRect(x + 2, y + 2, size - 4, 4);
      ctx.strokeStyle = '#6b2c06';
    }
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    ctx.restore();
  }

  function drawPillar(ctx, x, y, w, h) {
    ctx.save();
    // Carved stone arcade pillar with golden top cap
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#475569');
    grad.addColorStop(0.32, '#cbd5e1');
    grad.addColorStop(0.72, '#64748b');
    grad.addColorStop(1, '#334155');

    ctx.fillStyle = grad;
    ctx.fillRect(x + 5, y + 18, w - 10, h - 18);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 5, y + 18, w - 10, h - 18);

    // Subtle carved vertical flutes
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.36, y + 22);
    ctx.lineTo(x + w * 0.36, y + h - 4);
    ctx.moveTo(x + w * 0.64, y + 22);
    ctx.lineTo(x + w * 0.64, y + h - 4);
    ctx.stroke();

    // Golden-trimmed top cap
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, x, y, w, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 4, y + 3, w - 8, 4);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x, y, w, 18, 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawCastleAndFlag(ctx, goalX, groundY, flagUnlocked) {
    ctx.save();
    const poleX = goalX;
    const poleTopY = groundY - 220;
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(poleX - 3, poleTopY, 6, 220);

    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(poleX, poleTopY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9e7b00';
    ctx.lineWidth = 2;
    ctx.stroke();

    const flagY = flagUnlocked ? groundY - 52 : poleTopY + 14;
    ctx.fillStyle = flagUnlocked ? '#ffd700' : '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(poleX - 3, flagY);
    ctx.lineTo(poleX - 54, flagY + 18);
    ctx.lineTo(poleX - 3, flagY + 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('★', poleX - 34, flagY + 23);

    ctx.fillStyle = '#64748b';
    ctx.fillRect(poleX - 16, groundY - 24, 32, 24);

    // Fortress on the right
    const cx = goalX + 95;
    const cw = 136;
    const ch = 128;
    const cy = groundY - ch;

    ctx.fillStyle = '#c45119';
    ctx.fillRect(cx, cy + 36, cw, ch - 36);
    ctx.strokeStyle = '#6d2606';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy + 36, cw, ch - 36);

    ctx.fillStyle = '#b34410';
    ctx.fillRect(cx + 24, cy, cw - 48, 40);
    ctx.strokeRect(cx + 24, cy, cw - 48, 40);

    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#c45119';
      ctx.fillRect(cx + i * 28, cy + 24, 20, 14);
    }
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#c45119';
      ctx.fillRect(cx + 24 + i * 32, cy - 12, 20, 14);
    }

    ctx.fillStyle = '#1b110c';
    ctx.beginPath();
    ctx.arc(cx + cw / 2, groundY - 34, 22, Math.PI, 0);
    ctx.lineTo(cx + cw / 2 + 22, groundY);
    ctx.lineTo(cx + cw / 2 - 22, groundY);
    ctx.closePath();
    ctx.fill();

    if (!flagUnlocked) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', cx + cw / 2, groundY - 16);
    }
    ctx.restore();
  }

  function drawCheckpointFlag(ctx, x, groundY, unlocked) {
    ctx.save();
    const poleH = 86;
    const topY = groundY - poleH;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x - 2, topY, 4, poleH);

    ctx.fillStyle = unlocked ? '#22c55e' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x + 2, topY + 6);
    ctx.lineTo(x + 34, topY + 17);
    ctx.lineTo(x + 2, topY + 28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(x, topY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderAvatarBadge(canvas, charId) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCharacter(ctx, charId, 8, 6, canvas.width - 16, canvas.height - 10, {
      facing: 1,
      walkPhase: 0
    });
  }

  root.MathJumpSprites = {
    CHARACTERS,
    drawCharacter,
    drawEnemy,
    drawQuestionBlock,
    drawBrick,
    drawGroundTile,
    drawPillar,
    drawCastleAndFlag,
    drawCheckpointFlag,
    renderAvatarBadge
  };
})(typeof self !== 'undefined' ? self : this);

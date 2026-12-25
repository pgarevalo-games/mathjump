(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./i18n.js'));
  } else {
    root.MathJumpLevels = factory(root.MathJumpI18n);
  }
})(typeof self !== 'undefined' ? self : this, function (I18n) {
  'use strict';

  const TILE = 40;
  const GROUND_Y = 440; // Canvas de 960 x 520
  const MAX_WORLDS = 50;

  const THEMES = [
    { id: 'overworld', label: 'Pradera Esmeralda', labelEn: 'Emerald Meadow', skyTop: '#5c94fc', skyBottom: '#9ec5ff' },
    { id: 'underground', label: 'Cueva de Cristal', labelEn: 'Crystal Cave', skyTop: '#0d1b3e', skyBottom: '#1c356b' },
    { id: 'desert', label: 'Desierto Dorado', labelEn: 'Golden Desert', skyTop: '#f59e0b', skyBottom: '#fef08a' },
    { id: 'forest', label: 'Bosque Encantado', labelEn: 'Enchanted Forest', skyTop: '#166534', skyBottom: '#86efac' },
    { id: 'snow', label: 'Cumbres Heladas', labelEn: 'Frozen Peaks', skyTop: '#0284c7', skyBottom: '#e0f2fe' },
    { id: 'sky', label: 'Reino de las Nubes', labelEn: 'Cloud Kingdom', skyTop: '#ff7e5f', skyBottom: '#feb47b' },
    { id: 'night', label: 'Valle Estrellado', labelEn: 'Starlit Valley', skyTop: '#1e1b4b', skyBottom: '#4338ca' },
    { id: 'volcano', label: 'Fortaleza Volcánica', labelEn: 'Volcanic Fortress', skyTop: '#450a0a', skyBottom: '#dc2626' }
  ];

  function isEnglish() {
    return I18n && typeof I18n.isEn === 'function' ? I18n.isEn() : false;
  }

  function formatLevelName(levelOrId, themeId) {
    const worldNum = typeof levelOrId === 'object' && levelOrId ? levelOrId.id : Number(levelOrId) || 1;
    const theme = typeof levelOrId === 'object' && levelOrId ? levelOrId.theme : themeId;
    const en = isEnglish();
    const prefix = en ? `World ${worldNum}` : `Mundo ${worldNum}`;

    if (worldNum === 1) return `${prefix} · ${en ? 'Emerald Meadow' : 'Pradera Esmeralda'}`;
    if (worldNum === 2) return `${prefix} · ${en ? 'Underground Cave' : 'Cueva Subterránea'}`;
    if (worldNum === 3) return `${prefix} · ${en ? 'Starlit Summit' : 'Cumbre Estelar'}`;
    if (worldNum === MAX_WORLDS) return `${prefix} · ${en ? 'Grand Final Fortress' : 'Gran Fortaleza Final'}`;
    if (worldNum % 5 === 0) return `${prefix} · ${en ? 'Boss Fortress' : 'Fortaleza Jefe'}`;

    const themeObj = THEMES.find(t => t.id === theme) || THEMES[0];
    return `${prefix} · ${en ? themeObj.labelEn : themeObj.label}`;
  }

  // PRNG determinista (Mulberry32) para que el Mundo N sea idéntico para todos los jugadores
  function createRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rngInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function buildLevel1() {
    const lengthTiles = 72;
    const pits = [[22, 23], [46, 47]];
    const isPit = t => pits.some(([a, b]) => t >= a && t <= b);

    const ground = [];
    for (let t = 0; t < lengthTiles; t++) {
      if (!isPit(t)) ground.push({ x: t * TILE, y: GROUND_Y, w: TILE, h: 80 });
    }

    const blocks = [
      { x: 7 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 10 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 11 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 12 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 13 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },

      { x: 21 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 24 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },

      { x: 28 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 33 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 34 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 35 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 35 * TILE, y: GROUND_Y - 6 * TILE, type: 'question' },

      { x: 42 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 51 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 52 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 53 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 54 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },

      { x: 59 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 60 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 60 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 61 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 61 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 61 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' }
    ];

    const pillars = [
      { x: 16 * TILE, y: GROUND_Y - 68, w: 64, h: 68 },
      { x: 38 * TILE, y: GROUND_Y - 84, w: 64, h: 84 },
      { x: 49 * TILE, y: GROUND_Y - 64, w: 64, h: 64 }
    ];

    const coins = [];
    const addCoinArc = (startTile, count, heightTiles) => {
      for (let i = 0; i < count; i++) {
        coins.push({
          x: (startTile + i) * TILE + 12,
          y: GROUND_Y - heightTiles * TILE - (i === Math.floor(count / 2) ? 18 : 0),
          collected: false
        });
      }
    };
    addCoinArc(5, 3, 1.5);
    addCoinArc(18, 3, 2.5);
    addCoinArc(22, 2, 3.2);
    addCoinArc(30, 3, 1.5);
    addCoinArc(45, 3, 3.2);
    addCoinArc(55, 3, 1.5);

    const enemies = [
      { x: 14 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.1, minX: 8 * TILE, maxX: 15.5 * TILE, type: 'slime', alive: true },
      { x: 29 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: 1.2, minX: 25 * TILE, maxX: 35.5 * TILE, type: 'slime', alive: true },
      { x: 43 * TILE, y: GROUND_Y - 38, w: 34, h: 38, vx: -1.3, minX: 41 * TILE, maxX: 45 * TILE, type: 'beetle', alive: true },
      { x: 56 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.2, minX: 51 * TILE, maxX: 58 * TILE, type: 'slime', alive: true }
    ];

    return {
      id: 1,
      name: 'Mundo 1 · Pradera Esmeralda',
      theme: 'overworld',
      skyTop: '#5c94fc',
      skyBottom: '#9ec5ff',
      groundY: GROUND_Y,
      checkpointX: 36.2 * TILE,
      checkpointReached: false,
      goalX: 65 * TILE,
      width: lengthTiles * TILE,
      ground,
      blocks,
      pillars,
      coins,
      enemies
    };
  }

  function buildLevel2() {
    const lengthTiles = 74;
    const pits = [[19, 20], [39, 40], [54, 55]];
    const isPit = t => pits.some(([a, b]) => t >= a && t <= b);

    const ground = [];
    for (let t = 0; t < lengthTiles; t++) {
      if (!isPit(t)) ground.push({ x: t * TILE, y: GROUND_Y, w: TILE, h: 80 });
    }

    const blocks = [
      { x: 6 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 7 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 8 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 14 * TILE, y: GROUND_Y - 2.5 * TILE, type: 'brick' },
      { x: 15 * TILE, y: GROUND_Y - 2.5 * TILE, type: 'question' },
      { x: 16 * TILE, y: GROUND_Y - 2.5 * TILE, type: 'brick' },
      { x: 24 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 25 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 31 * TILE, y: GROUND_Y - 2.5 * TILE, type: 'brick' },
      { x: 32 * TILE, y: GROUND_Y - 2.5 * TILE, type: 'brick' },
      { x: 33 * TILE, y: GROUND_Y - 5.2 * TILE, type: 'question' },
      { x: 43 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 44 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 45 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 50 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 58 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 61 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 62 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 62 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 63 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 63 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 63 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' }
    ];

    const pillars = [
      { x: 11 * TILE, y: GROUND_Y - 64, w: 64, h: 64 },
      { x: 28 * TILE, y: GROUND_Y - 80, w: 64, h: 80 },
      { x: 47 * TILE, y: GROUND_Y - 68, w: 64, h: 68 }
    ];

    const coins = [];
    [9, 10, 19, 20, 31, 32, 39, 40, 52, 53, 59, 60].forEach((t, idx) => {
      coins.push({
        x: t * TILE + 12,
        y: GROUND_Y - (idx % 2 === 0 ? 3.5 : 2.2) * TILE,
        collected: false
      });
    });

    const enemies = [
      { x: 16 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.2, minX: 13 * TILE, maxX: 18 * TILE, type: 'slime', alive: true },
      { x: 26 * TILE, y: GROUND_Y - 38, w: 34, h: 38, vx: 1.35, minX: 21.5 * TILE, maxX: 27.2 * TILE, type: 'beetle', alive: true },
      { x: 36 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.3, minX: 30 * TILE, maxX: 38 * TILE, type: 'slime', alive: true },
      { x: 45 * TILE, y: GROUND_Y - 38, w: 34, h: 38, vx: 1.35, minX: 42.5 * TILE, maxX: 46.2 * TILE, type: 'beetle', alive: true },
      { x: 58 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.25, minX: 56 * TILE, maxX: 60.2 * TILE, type: 'slime', alive: true }
    ];

    return {
      id: 2,
      name: 'Mundo 2 · Cueva Subterránea',
      theme: 'underground',
      skyTop: '#0d1b3e',
      skyBottom: '#1c356b',
      groundY: GROUND_Y,
      checkpointX: 41.2 * TILE,
      checkpointReached: false,
      goalX: 67 * TILE,
      width: lengthTiles * TILE,
      ground,
      blocks,
      pillars,
      coins,
      enemies
    };
  }

  function buildLevel3() {
    const lengthTiles = 76;
    const pits = [[17, 18], [34, 35], [51, 52]];
    const isPit = t => pits.some(([a, b]) => t >= a && t <= b);

    const ground = [];
    for (let t = 0; t < lengthTiles; t++) {
      if (!isPit(t)) ground.push({ x: t * TILE, y: GROUND_Y, w: TILE, h: 80 });
    }

    const blocks = [
      { x: 6 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 10 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 11 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 12 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 13 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 17 * TILE, y: GROUND_Y - 2.2 * TILE, type: 'brick' },
      { x: 18 * TILE, y: GROUND_Y - 2.2 * TILE, type: 'brick' },
      { x: 23 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 28 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 29 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 30 * TILE, y: GROUND_Y - 5.5 * TILE, type: 'question' },
      { x: 34 * TILE, y: GROUND_Y - 2.2 * TILE, type: 'brick' },
      { x: 40 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 41 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 47 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 48 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 56 * TILE, y: GROUND_Y - 3 * TILE, type: 'question' },
      { x: 62 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 63 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 63 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 64 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 64 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 64 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 65 * TILE, y: GROUND_Y - 1 * TILE, type: 'brick' },
      { x: 65 * TILE, y: GROUND_Y - 2 * TILE, type: 'brick' },
      { x: 65 * TILE, y: GROUND_Y - 3 * TILE, type: 'brick' },
      { x: 65 * TILE, y: GROUND_Y - 4 * TILE, type: 'brick' }
    ];

    const pillars = [
      { x: 20 * TILE, y: GROUND_Y - 68, w: 64, h: 68 },
      { x: 37 * TILE, y: GROUND_Y - 76, w: 64, h: 76 },
      { x: 54 * TILE, y: GROUND_Y - 68, w: 64, h: 68 }
    ];

    const coins = [];
    for (let i = 0; i < 16; i++) {
      const t = 7 + i * 3.5;
      coins.push({
        x: Math.floor(t) * TILE + 12,
        y: GROUND_Y - (i % 3 === 0 ? 4.2 : 1.8) * TILE,
        collected: false
      });
    }

    const enemies = [
      { x: 14 * TILE, y: GROUND_Y - 38, w: 34, h: 38, vx: -1.35, minX: 8 * TILE, maxX: 16 * TILE, type: 'beetle', alive: true },
      { x: 26 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: 1.35, minX: 22 * TILE, maxX: 32.5 * TILE, type: 'slime', alive: true },
      { x: 43 * TILE, y: GROUND_Y - 38, w: 34, h: 38, vx: -1.45, minX: 41 * TILE, maxX: 49.5 * TILE, type: 'beetle', alive: true },
      { x: 59 * TILE, y: GROUND_Y - 34, w: 34, h: 34, vx: -1.35, minX: 56 * TILE, maxX: 61 * TILE, type: 'slime', alive: true }
    ];

    return {
      id: 3,
      name: 'Mundo 3 · Cumbre Estelar',
      theme: 'sky',
      skyTop: '#ff7e5f',
      skyBottom: '#feb47b',
      groundY: GROUND_Y,
      checkpointX: 39 * TILE,
      checkpointReached: false,
      goalX: 69 * TILE,
      width: lengthTiles * TILE,
      ground,
      blocks,
      pillars,
      coins,
      enemies
    };
  }

  function buildProceduralLevel(worldNum) {
    const rng = createRng(worldNum * 7919 + 1337);
    const isBossWorld = worldNum % 5 === 0;
    const regularThemes = THEMES.filter(t => t.id !== 'volcano');
    const themeObj = isBossWorld
      ? THEMES.find(t => t.id === 'volcano')
      : regularThemes[(worldNum - 1) % regularThemes.length];

    const lengthTiles = Math.min(96, 72 + Math.floor(worldNum * 0.48));
    const goalTile = lengthTiles - 7;
    const stairStart = goalTile - 6;
    const cpTile = Math.floor(lengthTiles * 0.5);

    // 1. Fosos (siempre saltables: ancho 2 tiles, o 3 tiles a partir del mundo 18)
    const pitCount = Math.min(5, 2 + Math.floor(worldNum / 10));
    const pits = [];
    const usableStart = 12;
    const usableEnd = stairStart - 5;
    const bandWidth = Math.floor((usableEnd - usableStart) / pitCount);

    for (let i = 0; i < pitCount; i++) {
      const bMin = usableStart + i * bandWidth + 1;
      const bMax = Math.min(usableEnd - 3, usableStart + (i + 1) * bandWidth - 4);
      if (bMax <= bMin) continue;
      let start = rngInt(rng, bMin, bMax);
      const width = (worldNum >= 18 && rng() < 0.45) ? 3 : 2;

      // Evitar zona de checkpoint
      if (start + width >= cpTile - 2 && start <= cpTile + 3) {
        if (cpTile + 4 + width < usableEnd) {
          start = cpTile + 4;
        } else {
          continue;
        }
      }
      // Separación mínima respecto al foso anterior
      if (pits.length > 0 && start - pits[pits.length - 1][1] < 7) {
        continue;
      }
      pits.push([start, start + width - 1]);
    }

    const isPit = t => pits.some(([a, b]) => t >= a && t <= b);
    const ground = [];
    for (let t = 0; t < lengthTiles; t++) {
      if (!isPit(t)) ground.push({ x: t * TILE, y: GROUND_Y, w: TILE, h: 80 });
    }

    // 2. Pilares sobre terreno sólido con margen seguro de fosos y checkpoint
    const pillars = [];
    const pillarTileOccupied = new Set();
    const pillarCount = Math.min(5, 3 + Math.floor(worldNum / 16));
    const pillarZoneStep = Math.floor((stairStart - 16) / pillarCount);

    for (let i = 0; i < pillarCount; i++) {
      const pMin = 10 + i * pillarZoneStep;
      const pMax = Math.min(stairStart - 5, pMin + pillarZoneStep - 3);
      for (let attempt = 0; attempt < 10; attempt++) {
        const pt = rngInt(rng, pMin, Math.max(pMin, pMax));
        const nearCp = pt >= cpTile - 3 && pt <= cpTile + 3;
        const solidCheck = !isPit(pt - 1) && !isPit(pt) && !isPit(pt + 1) && !isPit(pt + 2);
        const free = !pillarTileOccupied.has(pt) && !pillarTileOccupied.has(pt + 1) && !pillarTileOccupied.has(pt - 1);
        if (!nearCp && solidCheck && free) {
          const h = rngInt(rng, 58, Math.min(88, 66 + Math.floor(worldNum * 0.5)));
          pillars.push({ x: pt * TILE, y: GROUND_Y - h, w: 64, h });
          pillarTileOccupied.add(pt - 1);
          pillarTileOccupied.add(pt);
          pillarTileOccupied.add(pt + 1);
          pillarTileOccupied.add(pt + 2);
          break;
        }
      }
    }

    // 3. Bloques ? matemáticos y ladrillos
    const blocks = [];
    const blockOccupied = new Set();
    const addBlock = (tileX, heightTiles, type) => {
      const key = `${tileX}_${heightTiles}`;
      if (blockOccupied.has(key)) return;
      if (heightTiles <= 3 && pillarTileOccupied.has(tileX)) return;
      blockOccupied.add(key);
      blocks.push({ x: tileX * TILE, y: GROUND_Y - heightTiles * TILE, type });
    };

    const qCount = Math.min(9, 6 + Math.floor(worldNum / 15));
    const qStep = Math.floor((stairStart - 10) / qCount);
    for (let i = 0; i < qCount; i++) {
      const baseT = Math.min(stairStart - 3, 6 + i * qStep + rngInt(rng, 0, Math.max(1, qStep - 4)));
      if (pillarTileOccupied.has(baseT)) continue;
      if (i % 2 === 0) {
        addBlock(baseT - 1, 3, 'brick');
        addBlock(baseT, 3, 'question');
        addBlock(baseT + 1, 3, 'brick');
        if (rng() < 0.45 && baseT + 1 < stairStart - 3) {
          addBlock(baseT, 5.6, 'question');
        }
      } else {
        addBlock(baseT, 3, 'question');
        if (rng() < 0.5 && !pillarTileOccupied.has(baseT + 1)) {
          addBlock(baseT + 1, 3, 'question');
        }
      }
    }

    // Escalera final hacia la bandera
    const stairHeight = Math.min(4, 3 + (worldNum >= 10 ? 1 : 0));
    for (let col = 0; col < stairHeight; col++) {
      for (let row = 1; row <= col + 1; row++) {
        blocks.push({
          x: (stairStart + col) * TILE,
          y: GROUND_Y - row * TILE,
          type: 'brick'
        });
      }
    }

    // 4. Monedas guiando saltos
    const coins = [];
    for (const [pa, pb] of pits) {
      for (let t = pa; t <= pb; t++) {
        coins.push({ x: t * TILE + 18, y: GROUND_Y - 3.3 * TILE, collected: false });
      }
    }
    const coinClusters = 4 + Math.floor(worldNum / 15);
    for (let i = 0; i < coinClusters; i++) {
      const ct = rngInt(rng, 6, stairStart - 6);
      if (isPit(ct)) continue;
      for (let k = 0; k < 3; k++) {
        coins.push({
          x: (ct + k) * TILE + 12,
          y: GROUND_Y - (k === 1 ? 2.2 : 1.6) * TILE,
          collected: false
        });
      }
    }

    // 5. Enemigos sobre segmentos sólidos continuos (nunca caen en fosos ni chocan con pilares)
    const solidSegments = [];
    let segStart = null;
    const isBlockedGround = t => isPit(t) || pillarTileOccupied.has(t);
    for (let t = 9; t < stairStart - 1; t++) {
      if (!isBlockedGround(t)) {
        if (segStart === null) segStart = t;
      } else if (segStart !== null) {
        if (t - segStart >= 4) solidSegments.push([segStart, t - 1]);
        segStart = null;
      }
    }
    if (segStart !== null && stairStart - 1 - segStart >= 4) {
      solidSegments.push([segStart, stairStart - 2]);
    }

    const enemies = [];
    const maxEnemies = Math.min(8, 4 + Math.floor(worldNum / 10));
    const baseSpeed = Math.min(2.1, 1.15 + worldNum * 0.02);
    const beetleChance = Math.min(0.7, 0.3 + worldNum * 0.01);

    for (let idx = 0; idx < solidSegments.length && enemies.length < maxEnemies; idx++) {
      const [sA, sB] = solidSegments[idx];
      // Evitar poner un enemigo justo encima del checkpoint
      if (cpTile >= sA && cpTile <= sB && sB - sA < 7) continue;

      let leftT = sA;
      let rightT = sB;
      if (cpTile >= sA && cpTile <= sB) {
        if (sB - (cpTile + 2) >= 3) leftT = cpTile + 2;
        else if (cpTile - 2 - sA >= 3) rightT = cpTile - 2;
        else continue;
      }

      const isBeetle = rng() < beetleChance;
      const h = isBeetle ? 38 : 34;
      const spd = Number((baseSpeed + rng() * 0.25).toFixed(2));
      const spawnTile = Math.floor((leftT + rightT) / 2);
      enemies.push({
        x: spawnTile * TILE,
        y: GROUND_Y - h,
        w: 34,
        h,
        vx: rng() < 0.5 ? -spd : spd,
        minX: leftT * TILE + 4,
        maxX: (rightT + 1) * TILE - 4,
        type: isBeetle ? 'beetle' : 'slime',
        alive: true
      });
    }

    const titleSuffix = worldNum === MAX_WORLDS
      ? 'Gran Fortaleza Final'
      : isBossWorld
        ? `Fortaleza Jefe`
        : themeObj.label;

    return {
      id: worldNum,
      name: `Mundo ${worldNum} · ${titleSuffix}`,
      theme: themeObj.id,
      skyTop: themeObj.skyTop,
      skyBottom: themeObj.skyBottom,
      groundY: GROUND_Y,
      checkpointX: cpTile * TILE,
      checkpointReached: false,
      goalX: goalTile * TILE,
      width: lengthTiles * TILE,
      ground,
      blocks,
      pillars,
      coins,
      enemies
    };
  }

  function cloneLevel(worldIndex) {
    const idx = Math.max(1, Math.min(MAX_WORLDS, Math.round(Number(worldIndex) || 1)));
    let raw;
    if (idx === 1) raw = buildLevel1();
    else if (idx === 2) raw = buildLevel2();
    else if (idx === 3) raw = buildLevel3();
    else raw = buildProceduralLevel(idx);
    return JSON.parse(JSON.stringify(raw));
  }

  return {
    TILE,
    GROUND_Y,
    MAX_WORLDS,
    THEMES,
    formatLevelName,
    cloneLevel
  };
});

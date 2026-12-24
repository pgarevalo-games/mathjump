(function () {
  'use strict';

  const CANVAS_W = 960;
  const CANVAS_H = 520;
  const PLAYER_W = 34;
  const PLAYER_H = 44;
  const DEFAULT_MATH_TIME_LIMIT = 30;
  const FIXED_STEP_MS = 1000 / 60;
  const STORAGE_KEY = 'super_mario_mates_prefs_v2';

  const state = {
    phase: 'setup', // 'setup' | 'turnReady' | 'playing' | 'dying' | 'math' | 'victory'
    numPlayers: 2,
    totalWorlds: 2,
    timeLimitMode: 'auto', // 'auto' | '30' | '45' | '60' | '0'
    activeIdx: 0,
    lastChanceMode: false,
    players: [],
    keys: { left: false, right: false, jump: false },
    jumpBuffer: 0,
    currentChallenge: null,
    mathTimerInterval: null,
    deathTimer: 0,
    deathNote: '',
    floatingTexts: [],
    particles: [],
    clouds: [
      { x: 90, y: 72, s: 1.0 },
      { x: 360, y: 54, s: 0.8 },
      { x: 650, y: 88, s: 1.15 },
      { x: 980, y: 64, s: 0.9 },
      { x: 1320, y: 80, s: 1.05 },
      { x: 1720, y: 58, s: 0.85 },
      { x: 2150, y: 75, s: 1.1 },
      { x: 2520, y: 62, s: 0.95 }
    ],
    hills: [
      { x: 40, w: 190, h: 95 },
      { x: 520, w: 150, h: 72 },
      { x: 1080, w: 210, h: 105 },
      { x: 1640, w: 160, h: 80 },
      { x: 2220, w: 195, h: 98 }
    ]
  };

  const els = {};

  function cacheElements() {
    const ids = [
      'setup-screen', 'game-screen', 'victory-screen',
      'btn-mode-1p', 'btn-mode-2p', 'players-grid', 'p1-setup-box', 'setup-hero-sub',
      'p0-name', 'p1-name', 'p0-chars', 'p1-chars',
      'p0-course', 'p1-course',
      'p0-topics', 'p1-topics',
      'p0-topics-count', 'p1-topics-count',
      'p0-topics-all', 'p1-topics-all',
      'p0-topics-none', 'p1-topics-none',
      'p0-topics-error', 'p1-topics-error',
      'total-worlds', 'time-limit-mode', 'btn-start-game',
      'hud-p0', 'hud-p1',
      'hud-avatar-0', 'hud-avatar-1',
      'hud-name-0', 'hud-name-1',
      'hud-score-0', 'hud-score-1',
      'hud-coins-0', 'hud-coins-1',
      'hud-streak-0', 'hud-streak-1',
      'hud-world-0', 'hud-world-1',
      'hud-status-0', 'hud-status-1',
      'hud-stage-title',
      'race-pin-0', 'race-pin-1',
      'btn-mute', 'btn-restart',
      'game-canvas',
      'turn-overlay', 'turn-avatar', 'turn-title', 'turn-subtitle', 'btn-begin-turn',
      'math-modal', 'math-event-banner', 'math-player-pill', 'math-timer-pill', 'math-timer-fill', 'math-topic-badge',
      'math-question-title', 'math-prompt', 'math-options',
      'math-feedback', 'math-result-title', 'math-explanation', 'btn-next-turn',
      'victory-headline', 'victory-sub', 'victory-cards',
      'btn-play-again', 'btn-back-setup',
      'btn-left', 'btn-right', 'btn-jump'
    ];
    ids.forEach(id => {
      els[id] = document.getElementById(id);
    });
  }

  // =========================================================================
  // CONFIGURACIÓN INICIAL, CURSOS Y SELECCIÓN DE PERSONAJES
  // =========================================================================
  const setupSelection = [
    { charId: 'mario', courseId: '6p' },
    { charId: 'yoshi', courseId: '1p' }
  ];

  function saveSetupPreferences() {
    try {
      if (typeof localStorage === 'undefined') return;
      const data = {
        numPlayers: selectedPlayerCount,
        totalWorlds: els['total-worlds'] ? els['total-worlds'].value : '2',
        timeLimitMode: els['time-limit-mode'] ? els['time-limit-mode'].value : 'auto',
        players: [0, 1].map(pIdx => {
          const container = els[`p${pIdx}-topics`];
          const checked = container
            ? Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
            : [];
          return {
            name: els[`p${pIdx}-name`] ? els[`p${pIdx}-name`].value : `Jugador ${pIdx + 1}`,
            charId: setupSelection[pIdx].charId,
            courseId: setupSelection[pIdx].courseId,
            topics: checked
          };
        })
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignorar si el navegador bloquea almacenamiento local
    }
  }

  function loadSetupPreferences() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  const WORLD_PRESETS = [
    { count: 1, label: '1 Mundo · Carrera Rápida' },
    { count: 2, label: '2 Mundos · Copa Champiñón' },
    { count: 3, label: '3 Mundos · Torneo Estelar' },
    { count: 5, label: '5 Mundos · Aventura' },
    { count: 10, label: '10 Mundos · Gran Copa' },
    { count: 15, label: '15 Mundos · Desafío' },
    { count: 25, label: '25 Mundos · Super Campaña' },
    { count: 50, label: '50 Mundos · Leyenda Suprema 👑' }
  ];

  function populateWorldsSelector() {
    const sel = els['total-worlds'];
    if (!sel) return;
    sel.innerHTML = '';
    WORLD_PRESETS.forEach(preset => {
      const opt = document.createElement('option');
      opt.value = String(preset.count);
      opt.textContent = preset.label;
      if (preset.count === 2) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.value = '2';
    sel.addEventListener('change', saveSetupPreferences);
  }

  function renderCharacterPickers() {
    const charList = Object.values(MarioSprites.CHARACTERS);
    [0, 1].forEach(pIdx => {
      const container = els[`p${pIdx}-chars`];
      container.innerHTML = '';
      charList.forEach(ch => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'char-card' + (setupSelection[pIdx].charId === ch.id ? ' selected' : '');
        btn.dataset.char = ch.id;

        const c = document.createElement('canvas');
        c.width = 56;
        c.height = 56;
        MarioSprites.renderAvatarBadge(c, ch.id);

        const lbl = document.createElement('span');
        lbl.className = 'char-name';
        lbl.textContent = ch.name;

        btn.appendChild(c);
        btn.appendChild(lbl);
        btn.addEventListener('click', () => {
          setupSelection[pIdx].charId = ch.id;
          container.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
          btn.classList.add('selected');
          MarioAudio.coin();
          saveSetupPreferences();
        });
        container.appendChild(btn);
      });
    });
  }

  function updateTopicsCountUI(pIdx) {
    const container = els[`p${pIdx}-topics`];
    const allCbs = container.querySelectorAll('input[type="checkbox"]');
    const checkedCount = container.querySelectorAll('input[type="checkbox"]:checked').length;
    els[`p${pIdx}-topics-count`].textContent = `Temario (${checkedCount}/${allCbs.length} marcados):`;

    if (checkedCount > 0) {
      els[`p${pIdx}-topics-error`].classList.add('hidden');
      container.classList.remove('has-error');
    }
  }

  function renderTopicsForPlayer(pIdx, courseId, savedTopicIds = null) {
    const course = MarioMath.getCourse(courseId);
    const container = els[`p${pIdx}-topics`];
    container.innerHTML = '';
    const useSaved = Array.isArray(savedTopicIds) && savedTopicIds.length > 0;

    course.topics.forEach(topic => {
      const lbl = document.createElement('label');
      lbl.className = 'topic-chip';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = topic.id;
      cb.checked = useSaved ? savedTopicIds.includes(topic.id) : true; // Todos marcados por defecto
      cb.addEventListener('change', () => {
        updateTopicsCountUI(pIdx);
        saveSetupPreferences();
      });

      lbl.appendChild(cb);
      lbl.appendChild(document.createTextNode(' ' + topic.label));
      container.appendChild(lbl);
    });

    updateTopicsCountUI(pIdx);
  }

  function initCourseSelectors(savedPrefs) {
    const stages = [
      { key: 'primaria', label: '🏫 Educación Primaria (1º – 6º)' },
      { key: 'eso', label: '🎓 Educación Secundaria Obligatoria (1º – 4º ESO)' }
    ];

    [0, 1].forEach(pIdx => {
      const sel = els[`p${pIdx}-course`];
      sel.innerHTML = '';

      stages.forEach(stage => {
        const group = document.createElement('optgroup');
        group.label = stage.label;
        MarioMath.COURSES
          .filter(c => c.stage === stage.key)
          .forEach(course => {
            const opt = document.createElement('option');
            opt.value = course.id;
            opt.textContent = `${course.label} (${course.ageHint})`;
            group.appendChild(opt);
          });
        sel.appendChild(group);
      });

      const savedPlayer = savedPrefs && savedPrefs.players && savedPrefs.players[pIdx];
      if (savedPlayer && MarioMath.COURSES_BY_ID[savedPlayer.courseId]) {
        setupSelection[pIdx].courseId = savedPlayer.courseId;
      }

      sel.value = setupSelection[pIdx].courseId;
      const savedTopics = (savedPlayer && savedPlayer.courseId === setupSelection[pIdx].courseId)
        ? savedPlayer.topics
        : null;
      renderTopicsForPlayer(pIdx, setupSelection[pIdx].courseId, savedTopics);

      sel.addEventListener('change', () => {
        setupSelection[pIdx].courseId = sel.value;
        renderTopicsForPlayer(pIdx, sel.value, null);
        MarioAudio.coin();
        saveSetupPreferences();
      });

      if (els[`p${pIdx}-name`]) {
        if (savedPlayer && typeof savedPlayer.name === 'string') {
          els[`p${pIdx}-name`].value = savedPlayer.name;
        }
        els[`p${pIdx}-name`].addEventListener('input', saveSetupPreferences);
      }

      els[`p${pIdx}-topics-all`].addEventListener('click', () => {
        els[`p${pIdx}-topics`].querySelectorAll('input[type="checkbox"]').forEach(cb => {
          cb.checked = true;
        });
        updateTopicsCountUI(pIdx);
        saveSetupPreferences();
      });

      els[`p${pIdx}-topics-none`].addEventListener('click', () => {
        els[`p${pIdx}-topics`].querySelectorAll('input[type="checkbox"]').forEach(cb => {
          cb.checked = false;
        });
        updateTopicsCountUI(pIdx);
        saveSetupPreferences();
      });
    });

    if (els['time-limit-mode']) {
      if (savedPrefs && savedPrefs.timeLimitMode != null) {
        els['time-limit-mode'].value = savedPrefs.timeLimitMode;
      }
      els['time-limit-mode'].addEventListener('change', saveSetupPreferences);
    }

    if (savedPrefs && savedPrefs.totalWorlds && els['total-worlds']) {
      const savedVal = parseInt(savedPrefs.totalWorlds, 10);
      const valid = WORLD_PRESETS.some(p => p.count === savedVal);
      els['total-worlds'].value = String(valid ? savedVal : 2);
    }
  }

  let selectedPlayerCount = 2;

  function setPlayerCountMode(count) {
    selectedPlayerCount = count === 1 ? 1 : 2;
    els['btn-mode-1p'].classList.toggle('active', selectedPlayerCount === 1);
    els['btn-mode-2p'].classList.toggle('active', selectedPlayerCount === 2);
    els['p1-setup-box'].classList.toggle('hidden', selectedPlayerCount === 1);
    els['players-grid'].classList.toggle('single-player-grid', selectedPlayerCount === 1);

    if (selectedPlayerCount === 1) {
      els['setup-hero-sub'].textContent =
        '¡Modo 1 Jugador (3 vidas ❤️)! Elige tu curso (1º Primaria a 4º ESO) y tus temas; acierta a tiempo para seguir adelante.';
    } else {
      els['setup-hero-sub'].textContent =
        '¡Elige el curso de cada jugador (1º Primaria a 4º ESO) y sus temas! Si aciertas a tiempo sigues jugando; si fallas, pierdes el turno.';
    }
  }

  function createFreshPlayerState(baseInfo, pIdx) {
    const level = MarioLevels.cloneLevel(1);
    const startY = level.groundY - PLAYER_H;
    return {
      index: pIdx,
      name: baseInfo.name,
      charId: baseInfo.charId,
      courseId: baseInfo.courseId,
      topics: baseInfo.topics,
      score: 0,
      coins: 0,
      streak: 0,
      bestStreak: 0,
      mathCorrect: 0,
      mathTotal: 0,
      deaths: 0,
      lives: 3,
      turnsPlayed: 0,
      worldIndex: 1,
      finishedAll: false,
      recentPrompts: [],
      level,
      x: 80,
      y: startY,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      onGround: true,
      coyoteTimer: 0,
      poweredTimer: 0,
      invulnTimer: 90,
      checkpointX: 80,
      cameraX: 0
    };
  }

  function readPlayerSetup(pIdx) {
    const rawName = (els[`p${pIdx}-name`].value || '').trim();
    const charId = setupSelection[pIdx].charId;
    const charName = MarioSprites.CHARACTERS[charId].name;
    const courseId = setupSelection[pIdx].courseId;
    const topicContainer = els[`p${pIdx}-topics`];
    const checked = Array.from(topicContainer.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);

    return createFreshPlayerState({
      name: rawName || `${charName} J${pIdx + 1}`,
      charId,
      courseId,
      topics: checked
    }, pIdx);
  }

  function validateSelectedTopics(playerCount) {
    let ok = true;
    for (let i = 0; i < playerCount; i++) {
      const container = els[`p${i}-topics`];
      const count = container.querySelectorAll('input[type="checkbox"]:checked').length;
      if (count === 0) {
        els[`p${i}-topics-error`].classList.remove('hidden');
        container.classList.add('has-error');
        ok = false;
      }
    }
    return ok;
  }

  function getPlayerTimeLimit(player) {
    if (state.timeLimitMode === 'auto') {
      return MarioMath.getCourse(player.courseId).timeLimit || DEFAULT_MATH_TIME_LIMIT;
    }
    const parsed = parseInt(state.timeLimitMode, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_MATH_TIME_LIMIT;
  }

  function formatPlayerTopicsSummary(player) {
    const course = MarioMath.getCourse(player.courseId);
    const allTopics = course.topics;
    if (!player.topics || player.topics.length === 0 || player.topics.length >= allTopics.length) {
      return `${course.label} · Todos los temas`;
    }
    const labels = allTopics
      .filter(t => player.topics.includes(t.id))
      .map(t => t.label);
    if (labels.length <= 2) {
      return `${course.label} · ${labels.join(', ')}`;
    }
    return `${course.label} · ${labels.slice(0, 2).join(', ')} (+${labels.length - 2})`;
  }

  function startMatch(reusePlayers = false) {
    stopMathTimer();
    const targetPlayers = reusePlayers ? state.numPlayers : selectedPlayerCount;
    if (!reusePlayers && !validateSelectedTopics(targetPlayers)) {
      MarioAudio.tick(true);
      return;
    }

    state.numPlayers = targetPlayers;
    const maxW = (typeof MarioLevels !== 'undefined' && MarioLevels.MAX_WORLDS) ? MarioLevels.MAX_WORLDS : 50;
    state.totalWorlds = Math.max(1, Math.min(maxW, parseInt(els['total-worlds'].value, 10) || 2));
    state.timeLimitMode = els['time-limit-mode'] ? els['time-limit-mode'].value : 'auto';
    saveSetupPreferences();
    state.lastChanceMode = false;
    state.activeIdx = 0;
    state.currentChallenge = null;
    state.floatingTexts = [];
    state.particles = [];

    if (reusePlayers && state.players.length === state.numPlayers) {
      state.players = state.players.map((oldP, idx) => createFreshPlayerState(oldP, idx));
    } else if (state.numPlayers === 1) {
      state.players = [readPlayerSetup(0)];
    } else {
      state.players = [readPlayerSetup(0), readPlayerSetup(1)];
    }

    els['setup-screen'].classList.add('hidden');
    els['victory-screen'].classList.add('hidden');
    els['game-screen'].classList.remove('hidden');

    const topHud = els['hud-p0'].parentElement;
    topHud.classList.toggle('single-hud', state.numPlayers === 1);
    els['hud-p1'].classList.toggle('hidden', state.numPlayers === 1);
    els['race-pin-1'].classList.toggle('hidden', state.numPlayers === 1);

    MarioSprites.renderAvatarBadge(els['hud-avatar-0'], state.players[0].charId);
    const pinChar0 = MarioSprites.CHARACTERS[state.players[0].charId];
    els['race-pin-0'].textContent = pinChar0.badge;
    els['race-pin-0'].style.backgroundColor = pinChar0.hat === '#ffffff' ? '#2055d8' : pinChar0.hat;

    if (state.numPlayers === 2) {
      MarioSprites.renderAvatarBadge(els['hud-avatar-1'], state.players[1].charId);
      const pinChar1 = MarioSprites.CHARACTERS[state.players[1].charId];
      els['race-pin-1'].textContent = pinChar1.badge;
      els['race-pin-1'].style.backgroundColor = pinChar1.hat === '#ffffff' ? '#2055d8' : pinChar1.hat;
    }

    MarioAudio.ensureContext();
    MarioAudio.startMusic();
    updateHUD();
    prepareTurnOverlay();
  }

  // =========================================================================
  // GESTIÓN DE TURNOS, DIFICULTAD PROGRESIVA Y HUD
  // =========================================================================
  function getPlayerProgressRatio(p) {
    if (p.finishedAll) return 1;
    const stageRatio = Math.min(1, Math.max(0, p.x / p.level.goalX));
    return ((p.worldIndex - 1) + stageRatio) / state.totalWorlds;
  }

  function computeDifficultyTier(p, reason) {
    const stageRatio = Math.min(1, Math.max(0, p.x / p.level.goalX));
    return MarioMath.computeTierForWorld(
      p.worldIndex,
      state.totalWorlds,
      stageRatio,
      p.mathCorrect,
      reason === 'castle'
    );
  }

  function updateHUD() {
    if (state.players.length === 0) return;
    state.players.forEach((p, i) => {
      const isActive = i === state.activeIdx;
      els[`hud-p${i}`].classList.toggle('active-player', isActive);
      els[`hud-name-${i}`].textContent = p.name;
      els[`hud-score-${i}`].textContent = `${p.score} pts`;
      els[`hud-coins-${i}`].textContent = `🪙 ${p.coins}`;
      els[`hud-streak-${i}`].textContent = `🔥 ${p.streak}`;
      els[`hud-world-${i}`].textContent = p.finishedAll
        ? '🏆 Meta'
        : `M ${p.worldIndex}/${state.totalWorlds}`;
      if (state.numPlayers === 1) {
        els[`hud-status-${i}`].textContent = '❤️'.repeat(Math.max(0, p.lives)) || '💔 0';
      } else {
        els[`hud-status-${i}`].textContent = isActive ? '▶ TURNO' : 'ESPERA';
      }

      const pct = Math.round(getPlayerProgressRatio(p) * 92);
      els[`race-pin-${i}`].style.left = `${pct}%`;
    });

    const activeP = state.players[state.activeIdx];
    els['hud-stage-title'].textContent = `${activeP.level.name} (${activeP.worldIndex}/${state.totalWorlds})`;
  }

  function prepareTurnOverlay(extraNote) {
    state.phase = 'turnReady';
    resetMovementKeys();
    const p = state.players[state.activeIdx];
    p.vx = 0;
    p.vy = 0;
    p.invulnTimer = Math.max(p.invulnTimer, 120);

    MarioSprites.renderAvatarBadge(els['turn-avatar'], p.charId);
    els['turn-title'].textContent = state.numPlayers === 1
      ? `¡Preparado, ${p.name}!`
      : `¡Turno de ${p.name}!`;
    const courseDesc = formatPlayerTopicsSummary(p);
    const timeLimit = getPlayerTimeLimit(p);
    const timeTag = timeLimit > 0 ? `⏱️ ${timeLimit} s` : '⏱️ Sin límite';
    const defaultSub = state.numPlayers === 1
      ? `${'❤️'.repeat(Math.max(1, p.lives))} · ${courseDesc} · ${timeTag}`
      : `${p.level.name} · ${courseDesc} · ${timeTag}`;
    els['turn-subtitle'].textContent = extraNote || defaultSub;

    els['math-modal'].classList.add('hidden');
    els['turn-overlay'].classList.remove('hidden');
    MarioAudio.turnSwitch();
    updateHUD();
  }

  function beginActiveTurn() {
    if (state.phase !== 'turnReady') return;
    els['turn-overlay'].classList.add('hidden');
    state.phase = 'playing';
    MarioAudio.jump();
  }

  // =========================================================================
  // MUERTE DEL PERSONAJE (EN JUEGO NORMAL O AL FALLAR PREGUNTA)
  // =========================================================================
  function triggerPlatformDeath(reasonMessage) {
    if (state.phase !== 'playing') return;
    const p = state.players[state.activeIdx];
    state.phase = 'dying';
    resetMovementKeys();

    MarioAudio.playerDie();
    p.vx = 0;
    p.vy = -10.2; // Salto clásico de muerte estilo Super Mario Bros
    state.deathTimer = 68;
    state.deathNote = reasonMessage;

    spawnSparkles(p.x + PLAYER_W / 2, Math.min(p.y, p.level.groundY - 20), '#ef4444', 18);
    spawnFloatingText(p.x + PLAYER_W / 2, Math.min(p.y - 10, p.level.groundY - 30), '💀 ¡HAS MUERTO!', '#ff4d4f');
  }

  function respawnDeadPlayer(p) {
    p.deaths++;
    if (state.numPlayers === 1) {
      p.lives = Math.max(0, p.lives - 1);
    }
    p.streak = 0;
    p.poweredTimer = 0;
    const lostCoins = Math.min(3, p.coins);
    p.coins -= lostCoins;

    p.x = p.checkpointX;
    p.y = p.level.groundY - PLAYER_H;
    p.vx = 0;
    p.vy = 0;
    p.onGround = true;
    p.invulnTimer = 140;
    p.cameraX = Math.max(0, Math.min(p.level.width - CANVAS_W, p.x - CANVAS_W * 0.35));
    return lostCoins;
  }

  function endTurnAndSwitchOrFinish(customNote) {
    const p = state.players[state.activeIdx];
    p.turnsPlayed++;
    updateHUD();

    if (state.numPlayers === 1) {
      if (p.finishedAll || p.lives <= 0) {
        showVictoryScreen();
      } else {
        prepareTurnOverlay(customNote || `Te ${p.lives === 1 ? 'queda 1 vida ❤️' : `quedan ${p.lives} vidas ❤️`}`);
      }
      return;
    }

    const otherIdx = 1 - state.activeIdx;
    const otherP = state.players[otherIdx];

    let matchEndsNow = false;
    let overlayNote = customNote || '';

    if (p.finishedAll || otherP.finishedAll || state.lastChanceMode) {
      if (p.finishedAll && !otherP.finishedAll && otherP.turnsPlayed < p.turnsPlayed) {
        state.lastChanceMode = true;
        overlayNote = `⚡ ¡Último turno de réplica para ${otherP.name} para igualar turnos!`;
      } else if (
        state.lastChanceMode ||
        (p.finishedAll && otherP.turnsPlayed >= p.turnsPlayed) ||
        (otherP.finishedAll && p.turnsPlayed >= otherP.turnsPlayed)
      ) {
        matchEndsNow = true;
      }
    }

    if (matchEndsNow) {
      showVictoryScreen();
      return;
    }

    if (!otherP.finishedAll) {
      state.activeIdx = otherIdx;
    }
    prepareTurnOverlay(overlayNote);
  }

  function updateDyingAnimation() {
    const p = state.players[state.activeIdx];
    p.y += p.vy;
    p.vy += 0.48;
    state.deathTimer--;

    if (state.deathTimer <= 0) {
      respawnDeadPlayer(p);
      if (state.numPlayers === 1) {
        const livesMsg = p.lives > 0
          ? `${state.deathNote} · Te ${p.lives === 1 ? 'queda 1 vida ❤️' : `quedan ${p.lives} vidas ❤️`}`
          : `${state.deathNote} · ¡Sin vidas!`;
        endTurnAndSwitchOrFinish(livesMsg);
      } else {
        const otherP = state.players[1 - state.activeIdx];
        endTurnAndSwitchOrFinish(`${state.deathNote} · ¡Ahora juega ${otherP.name}!`);
      }
    }
  }

  // =========================================================================
  // FÍSICAS Y BUCLE DE JUEGO PLATAFORMERO
  // =========================================================================
  function resetMovementKeys() {
    state.keys.left = false;
    state.keys.right = false;
    state.keys.jump = false;
    state.jumpBuffer = 0;
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function getSolidObstacles(level) {
    const solids = [];
    for (const g of level.ground) {
      solids.push({ x: g.x, y: g.y, w: g.w, h: g.h, kind: 'ground' });
    }
    for (const b of level.blocks) {
      solids.push({ x: b.x, y: b.y, w: MarioLevels.TILE, h: MarioLevels.TILE, kind: 'block', ref: b });
    }
    for (const pipe of level.pipes) {
      solids.push({ x: pipe.x, y: pipe.y, w: pipe.w, h: pipe.h, kind: 'pipe' });
    }
    return solids;
  }

  function spawnFloatingText(x, y, text, color = '#ffd700') {
    state.floatingTexts.push({ x, y, text, color, life: 55 });
  }

  function spawnSparkles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 1.8 + Math.random() * 3.2;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        life: 32 + Math.floor(Math.random() * 18)
      });
    }
  }

  function updatePhysics() {
    const p = state.players[state.activeIdx];
    const lvl = p.level;
    const solids = getSolidObstacles(lvl);

    if (p.invulnTimer > 0) p.invulnTimer--;
    if (p.poweredTimer > 0) p.poweredTimer--;

    const maxSpeed = p.poweredTimer > 0 ? 5.1 : 4.3;
    const accel = p.onGround ? 0.55 : 0.36;

    if (state.keys.left) {
      p.vx = Math.max(-maxSpeed, p.vx - accel);
      p.facing = -1;
    } else if (state.keys.right) {
      p.vx = Math.min(maxSpeed, p.vx + accel);
      p.facing = 1;
    } else {
      p.vx *= p.onGround ? 0.78 : 0.91;
      if (Math.abs(p.vx) < 0.08) p.vx = 0;
    }

    if (Math.abs(p.vx) > 0.3 && p.onGround) {
      p.walkPhase += Math.abs(p.vx) * 0.25;
    }

    if (p.onGround) {
      p.coyoteTimer = 8;
    } else if (p.coyoteTimer > 0) {
      p.coyoteTimer--;
    }

    if (state.jumpBuffer > 0) state.jumpBuffer--;

    if (state.jumpBuffer > 0 && p.coyoteTimer > 0) {
      p.vy = p.poweredTimer > 0 ? -12.3 : -11.6;
      p.onGround = false;
      p.coyoteTimer = 0;
      state.jumpBuffer = 0;
      MarioAudio.jump();
    }

    if (!state.keys.jump && p.vy < -4.5) {
      p.vy *= 0.86;
    }

    p.vy = Math.min(12.5, p.vy + 0.52);

    // Movimiento horizontal
    p.x += p.vx;
    if (p.x < 16) {
      p.x = 16;
      p.vx = 0;
    } else if (p.x > lvl.width - PLAYER_W) {
      p.x = lvl.width - PLAYER_W;
      p.vx = 0;
    }

    for (const s of solids) {
      if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, s.x, s.y, s.w, s.h)) {
        if (p.vx > 0) {
          p.x = s.x - PLAYER_W;
        } else if (p.vx < 0) {
          p.x = s.x + s.w;
        }
        p.vx = 0;
      }
    }

    // Movimiento vertical
    p.y += p.vy;
    p.onGround = false;
    let hitQuestionBlock = null;

    for (const s of solids) {
      if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, s.x, s.y, s.w, s.h)) {
        if (p.vy >= 0) {
          p.y = s.y - PLAYER_H;
          p.vy = 0;
          p.onGround = true;
        } else {
          p.y = s.y + s.h;
          p.vy = 1.4;
          if (s.kind === 'block' && s.ref.type === 'question' && !s.ref.used) {
            hitQuestionBlock = s.ref;
          } else if (s.kind === 'block' && s.ref.type === 'brick') {
            spawnSparkles(s.x + 20, s.y + 20, '#d86020', 6);
            MarioAudio.stomp();
          }
        }
      }
    }

    // Cámara suave
    const targetCam = Math.max(0, Math.min(lvl.width - CANVAS_W, p.x - CANVAS_W * 0.35));
    p.cameraX += (targetCam - p.cameraX) * 0.14;

    // Bandera de punto de control intermedio
    if (lvl.checkpointX && !lvl.checkpointReached && p.x + PLAYER_W >= lvl.checkpointX) {
      lvl.checkpointReached = true;
      p.checkpointX = lvl.checkpointX;
      p.score += 50;
      MarioAudio.checkpoint();
      spawnSparkles(lvl.checkpointX, lvl.groundY - 60, '#22c55e', 16);
      spawnFloatingText(lvl.checkpointX, lvl.groundY - 92, '🚩 ¡CONTROL! +50', '#4ade80');
    }

    // Monedas
    for (const coin of lvl.coins) {
      if (coin.collected) continue;
      if (p.poweredTimer > 0) {
        const dx = (p.x + PLAYER_W / 2) - coin.x;
        const dy = (p.y + PLAYER_H / 2) - coin.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          coin.x += (dx / dist) * 3.8;
          coin.y += (dy / dist) * 3.8;
        }
      }
      if (rectsOverlap(p.x, p.y, PLAYER_W, PLAYER_H, coin.x - 10, coin.y - 10, 22, 22)) {
        coin.collected = true;
        p.coins += 1;
        p.score += 20;
        MarioAudio.coin();
        spawnFloatingText(coin.x, coin.y - 10, '+20', '#ffe066');
        updateHUD();
      }
    }

    // Golpear un bloque ? -> ¡Dispara reto matemático!
    if (hitQuestionBlock) {
      hitQuestionBlock.used = true;
      MarioAudio.blockHit();
      spawnSparkles(hitQuestionBlock.x + 20, hitQuestionBlock.y, '#ffd700', 14);
      triggerMathChallenge('block', { block: hitQuestionBlock });
      return;
    }

    // Enemigos: pisarlos los derrota; chocar con ellos MATA directamente sin pregunta
    for (const enemy of lvl.enemies) {
      if (!enemy.alive) continue;
      enemy.x += enemy.vx;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.vx);
      } else if (enemy.x + enemy.w >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.w;
        enemy.vx = -Math.abs(enemy.vx);
      }

      if (rectsOverlap(p.x + 3, p.y + 2, PLAYER_W - 6, PLAYER_H - 2, enemy.x + 2, enemy.y + 4, enemy.w - 4, enemy.h - 4)) {
        const prevBottom = p.y + PLAYER_H - p.vy;
        if (p.vy > 0 && prevBottom <= enemy.y + 15) {
          enemy.alive = false;
          p.vy = -8.6;
          p.score += 100;
          MarioAudio.stomp();
          spawnSparkles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#ffb703', 12);
          spawnFloatingText(enemy.x, enemy.y - 8, '+100 ¡PLAF!', '#ffffff');
          updateHUD();
        } else if (p.invulnTimer <= 0) {
          triggerPlatformDeath(`💀 ¡Un enemigo ha derrotado a ${p.name}!`);
          return;
        }
      }
    }

    // Caer por un agujero -> MATA directamente sin pregunta
    if (p.y > lvl.groundY + 68) {
      triggerPlatformDeath(`💀 ¡${p.name} ha caído por un agujero!`);
      return;
    }

    // Llegar al castillo final -> Reto matemático de la bandera
    if (p.x + PLAYER_W >= lvl.goalX - 6) {
      MarioAudio.blockHit();
      triggerMathChallenge('castle', {});
      return;
    }

    updateHUD();
  }

  function updateEffects() {
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 0.9;
      ft.life--;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.18;
      pt.life--;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  // =========================================================================
  // RETOS MATEMÁTICOS CON CUENTA ATRÁS DE 30s Y MUERTE AL FALLAR
  // =========================================================================
  function stopMathTimer() {
    if (state.mathTimerInterval) {
      clearInterval(state.mathTimerInterval);
      state.mathTimerInterval = null;
    }
  }

  function updateMathTimerUI(secondsLeft, totalLimit) {
    const pill = els['math-timer-pill'];
    const fill = els['math-timer-fill'];

    pill.classList.remove('timer-warn', 'timer-danger');
    fill.classList.remove('timer-warn', 'timer-danger');

    if (!totalLimit || totalLimit <= 0) {
      pill.textContent = '⏱️ ∞';
      fill.style.width = '100%';
      return;
    }

    const ceilSec = Math.max(0, Math.ceil(secondsLeft));
    const pct = Math.max(0, Math.min(100, (secondsLeft / totalLimit) * 100));

    pill.textContent = `⏱️ ${ceilSec} s`;
    fill.style.width = `${pct}%`;

    const warnAt = Math.min(15, totalLimit * 0.5);
    const dangerAt = Math.min(7, totalLimit * 0.25);

    if (secondsLeft <= dangerAt) {
      pill.classList.add('timer-danger');
      fill.classList.add('timer-danger');
    } else if (secondsLeft <= warnAt) {
      pill.classList.add('timer-warn');
      fill.classList.add('timer-warn');
    }
  }

  function startMathTimer(timeLimit) {
    stopMathTimer();
    if (!timeLimit || timeLimit <= 0) {
      updateMathTimerUI(0, 0);
      return;
    }

    const deadline = performance.now() + timeLimit * 1000;
    let lastBeepSecond = 6;
    updateMathTimerUI(timeLimit, timeLimit);

    state.mathTimerInterval = setInterval(() => {
      if (!state.currentChallenge || state.currentChallenge.answered || state.phase !== 'math') {
        stopMathTimer();
        return;
      }

      const remaining = (deadline - performance.now()) / 1000;
      if (remaining <= 0) {
        updateMathTimerUI(0, timeLimit);
        stopMathTimer();
        handleMathAnswer(-1, true);
        return;
      }

      updateMathTimerUI(remaining, timeLimit);
      const secInt = Math.ceil(remaining);
      if (secInt <= 5 && secInt < lastBeepSecond) {
        lastBeepSecond = secInt;
        MarioAudio.tick(secInt <= 3);
      }
    }, 80);
  }

  function triggerMathChallenge(reason, contextData) {
    state.phase = 'math';
    resetMovementKeys();

    const p = state.players[state.activeIdx];
    const tier = computeDifficultyTier(p, reason);
    const question = MarioMath.generateQuestionForPlayer(p, tier, {
      recentPrompts: p.recentPrompts,
      worldIndex: p.worldIndex
    });
    if (question && question.promptText) {
      p.recentPrompts.push(question.promptText);
      if (p.recentPrompts.length > 6) p.recentPrompts.shift();
    }
    const timeLimit = getPlayerTimeLimit(p);
    const course = MarioMath.getCourse(p.courseId);

    state.currentChallenge = {
      reason,
      contextData,
      question,
      timeLimit,
      answered: false
    };

    const banner = els['math-event-banner'];
    banner.className = 'math-event-banner';
    const timePhrase = timeLimit > 0 ? ` en ≤${timeLimit} s` : '';
    const castlePoints = 500 + (p.worldIndex - 1) * 25;
    if (reason === 'block') {
      banner.classList.add('banner-block');
      banner.textContent = `🟨 ¡BLOQUE ? · MUNDO ${p.worldIndex}! Acierta${timePhrase} para seguir`;
    } else {
      banner.classList.add('banner-castle');
      banner.textContent = `🏰 ¡CASTILLO MUNDO ${p.worldIndex}! Acierta${timePhrase} (+${castlePoints} pts)`;
    }

    const ch = MarioSprites.CHARACTERS[p.charId];
    els['math-player-pill'].textContent = `${ch.emoji} ${p.name} · ${course.shortLabel}`;
    els['math-topic-badge'].textContent = question.badge;
    els['math-question-title'].textContent = question.title;
    els['math-prompt'].innerHTML = question.promptHTML;

    const letters = ['A', 'B', 'C', 'D'];
    const maxOptLen = Math.max(...question.options.map(o => String(o.text || '').length));
    els['math-options'].classList.toggle('opts-stack-mobile', maxOptLen >= 13);
    els['math-options'].innerHTML = '';
    question.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'math-opt-btn' + (maxOptLen >= 12 ? ' opt-compact' : '');
      btn.innerHTML = `<span class="opt-key">${letters[idx]}</span><span class="opt-val">${opt.html}</span>`;
      btn.addEventListener('click', () => handleMathAnswer(idx, false));
      els['math-options'].appendChild(btn);
    });

    els['math-feedback'].classList.add('hidden');
    els['math-modal'].classList.remove('hidden');
    startMathTimer(timeLimit);
  }

  function handleMathAnswer(chosenIdx, isTimeout = false) {
    const challenge = state.currentChallenge;
    if (!challenge || challenge.answered) return;
    challenge.answered = true;
    stopMathTimer();

    const isSolo = state.numPlayers === 1;
    const p = state.players[state.activeIdx];
    const otherP = isSolo ? null : state.players[1 - state.activeIdx];
    const { question, reason, contextData } = challenge;
    const isCorrect = !isTimeout && chosenIdx === question.correctIndex;

    p.mathTotal++;

    const optionButtons = els['math-options'].querySelectorAll('.math-opt-btn');
    optionButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === question.correctIndex) {
        btn.classList.add('opt-correct');
      } else if (!isTimeout && idx === chosenIdx && !isCorrect) {
        btn.classList.add('opt-wrong');
      }
    });

    let outcomeSummary = '';

    if (isCorrect) {
      MarioAudio.correct();
      p.mathCorrect++;
      p.streak++;
      if (p.streak > p.bestStreak) p.bestStreak = p.streak;
      const streakBonus = p.streak >= 2 ? (p.streak - 1) * 30 : 0;

      if (reason === 'block') {
        const gain = 250 + (p.worldIndex - 1) * 10 + streakBonus;
        p.score += gain;
        p.coins += 5;
        p.poweredTimer = 540;
        spawnSparkles(p.x + PLAYER_W / 2, p.y, '#ffd700', 22);
        outcomeSummary = `🌟 ¡CORRECTO! +${gain} pts, +5 🪙 y Super Poder. ¡Sigues jugando!`;
      } else if (reason === 'castle') {
        MarioAudio.castleWin();
        const gain = 500 + (p.worldIndex - 1) * 25 + streakBonus;
        p.score += gain;
        p.coins += 5;
        p.level.flagUnlocked = true;
        spawnSparkles(p.level.goalX, p.level.groundY - 140, '#ffd700', 32);

        if (p.worldIndex < state.totalWorlds) {
          p.worldIndex++;
          if (isSolo && p.lives < 5) p.lives++;
          p.level = MarioLevels.cloneLevel(p.worldIndex);
          p.x = 80;
          p.y = p.level.groundY - PLAYER_H;
          p.checkpointX = 80;
          p.cameraX = 0;
          outcomeSummary = `🏰 ¡CASTILLO CONQUISTADO! +${gain} pts${isSolo ? ' y +1 ❤️' : ''} · ¡Avanzas al Mundo ${p.worldIndex}/${state.totalWorlds}!`;
        } else {
          p.finishedAll = true;
          outcomeSummary = `🏆 ¡META FINAL CONQUISTADA! +${gain} pts.`;
        }
      }
    } else {
      if (isTimeout) {
        MarioAudio.timeout();
      } else {
        MarioAudio.playerDie();
      }

      if (reason === 'block' && contextData && contextData.block) {
        contextData.block.used = false;
      }

      const lostCoins = respawnDeadPlayer(p);
      const causeText = isTimeout
        ? `⏰ ¡TIEMPO AGOTADO (${challenge.timeLimit} s)!`
        : `💀 ¡FALLASTE LA OPERACIÓN!`;

      if (isSolo) {
        const lifeTail = p.lives > 0
          ? `Pierdes 1 vida (te ${p.lives === 1 ? 'queda 1 ❤️' : `quedan ${p.lives} ❤️`}).`
          : '¡Te has quedado sin vidas 💔!';
        outcomeSummary = `${causeText} Era ${question.correctText}. Has muerto${lostCoins > 0 ? ` (-${lostCoins} 🪙)` : ''}. ${lifeTail}`;
      } else {
        outcomeSummary = `${causeText} Era ${question.correctText}. Has muerto${lostCoins > 0 ? ` (-${lostCoins} 🪙)` : ''} y pierdes el turno.`;
      }
    }

    const keepPlaying = isCorrect && !p.finishedAll;
    challenge.keepPlaying = keepPlaying;
    challenge.isCorrect = isCorrect;

    updateHUD();

    const fb = els['math-feedback'];
    fb.className = 'math-feedback ' + (isCorrect ? 'fb-correct' : 'fb-wrong');
    els['math-result-title'].textContent = outcomeSummary;
    els['math-explanation'].textContent = `📘 Explicación: ${question.explanation}`;

    if (keepPlaying) {
      els['btn-next-turn'].textContent = '▶ ¡Seguir jugando! (Espacio / Enter)';
    } else if (isSolo) {
      if (p.finishedAll) {
        els['btn-next-turn'].textContent = '🏆 ¡Ver Victoria Final! (Espacio / Enter)';
      } else if (p.lives <= 0) {
        els['btn-next-turn'].textContent = '🏁 Ver Resumen Final (Espacio / Enter)';
      } else {
        els['btn-next-turn'].textContent = '🔄 Reaparecer en control ▶ (Espacio / Enter)';
      }
    } else if (p.finishedAll && (otherP.finishedAll || state.lastChanceMode || otherP.turnsPlayed >= p.turnsPlayed + 1)) {
      els['btn-next-turn'].textContent = '🏆 ¡Ver Podio y Campeón! (Espacio / Enter)';
    } else {
      els['btn-next-turn'].textContent = `💀 Pasar el turno a ${otherP.name} ▶ (Espacio / Enter)`;
    }
    fb.classList.remove('hidden');
  }

  function advanceAfterMathModal() {
    const challenge = state.currentChallenge;
    if (!challenge || !challenge.answered) return;

    stopMathTimer();
    els['math-modal'].classList.add('hidden');

    const { keepPlaying, isCorrect } = challenge;
    state.currentChallenge = null;

    if (keepPlaying) {
      const p = state.players[state.activeIdx];
      p.invulnTimer = Math.max(p.invulnTimer, 95);
      resetMovementKeys();
      state.phase = 'playing';
      return;
    }

    const p = state.players[state.activeIdx];
    if (state.numPlayers === 1) {
      const soloNote = p.lives > 0
        ? `💀 Moriste en el reto · Te ${p.lives === 1 ? 'queda 1 vida ❤️' : `quedan ${p.lives} vidas ❤️`}`
        : '💔 ¡Sin vidas!';
      endTurnAndSwitchOrFinish(soloNote);
      return;
    }

    const otherP = state.players[1 - state.activeIdx];
    const note = isCorrect
      ? `🏆 ¡${p.name} ha llegado a la meta! Turno de ${otherP.name}.`
      : `💀 ${p.name} murió en el reto matemático · ¡Turno de ${otherP.name}!`;
    endTurnAndSwitchOrFinish(note);
  }

  // =========================================================================
  // PANTALLA DE PODIO Y ESTADÍSTICAS (1 O 2 JUGADORES)
  // =========================================================================
  function showVictoryScreen() {
    stopMathTimer();
    state.phase = 'victory';
    MarioAudio.stopMusic();

    els['game-screen'].classList.add('hidden');
    els['victory-screen'].classList.remove('hidden');

    if (state.numPlayers === 1) {
      const p0 = state.players[0];
      if (p0.finishedAll) {
        MarioAudio.castleWin();
        els['victory-headline'].textContent = `🏆 ¡VICTORIA TOTAL, ${p0.name.toUpperCase()}!`;
        els['victory-sub'].textContent = `¡Has conquistado todos los mundos con ${p0.score} puntos!`;
      } else {
        MarioAudio.playerDie();
        els['victory-headline'].textContent = `💀 ¡FIN DE LA PARTIDA, ${p0.name.toUpperCase()}!`;
        els['victory-sub'].textContent = `Llegaste hasta ${p0.level.name} sumando ${p0.score} puntos. ¡Vuelve a intentarlo!`;
      }
    } else {
      MarioAudio.castleWin();
      const [p0, p1] = state.players;
      let winner = null;
      if (p0.score > p1.score) winner = p0;
      else if (p1.score > p0.score) winner = p1;

      if (winner) {
        els['victory-headline'].textContent = `🏆 ¡${winner.name} gana la Copa Mario Mates!`;
        els['victory-sub'].textContent = `¡Partidazo increíble entre ${p0.name} y ${p1.name}!`;
      } else {
        els['victory-headline'].textContent = '🏆 ¡EMPATE ÉPICO EN EL REINO CHAMPIÑÓN!';
        els['victory-sub'].textContent = `¡${p0.name} y ${p1.name} han conseguido exactamente la misma puntuación!`;
      }
    }

    els['victory-cards'].innerHTML = '';
    const maxScore = Math.max(...state.players.map(pl => pl.score));
    state.players.forEach(p => {
      const acc = p.mathTotal > 0 ? Math.round((p.mathCorrect / p.mathTotal) * 100) : 100;
      const isTopScore = state.numPlayers === 1 ? p.finishedAll : p.score >= maxScore;
      const card = document.createElement('div');
      card.className = 'victory-card' + (isTopScore ? ' winner-glow' : '');

      const badgeCanvas = document.createElement('canvas');
      badgeCanvas.width = 72;
      badgeCanvas.height = 72;
      MarioSprites.renderAvatarBadge(badgeCanvas, p.charId);

      const medal = p.finishedAll
        ? '🏰 Conquistador del Castillo'
        : acc >= 80
          ? '🧠 Súper Mente Matemática'
          : '⭐ Héroe Champiñón';

      const info = document.createElement('div');
      info.className = 'victory-info';
      info.innerHTML = `
        <h3>${p.name}</h3>
        <div class="v-medal">${medal}</div>
        <ul class="v-stats">
          <li><strong>Puntuación total:</strong> <span>${p.score} pts</span></li>
          <li><strong>Aciertos de mates:</strong> <span>${p.mathCorrect} de ${p.mathTotal} (${acc}%)</span></li>
          <li><strong>Mejor racha seguida:</strong> <span>🔥 ${p.bestStreak}</span></li>
          <li><strong>Monedas finales:</strong> <span>🪙 ${p.coins}</span></li>
        </ul>
      `;

      card.appendChild(badgeCanvas);
      card.appendChild(info);
      els['victory-cards'].appendChild(card);
    });
  }

  // =========================================================================
  // RENDERIZADO DEL MUNDO MARIO EN CANVAS
  // =========================================================================
  function drawBackground(ctx, lvl, camX, timestamp) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, lvl.skyTop);
    grad.addColorStop(1, lvl.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Decoración de cielo según bioma (parallax infinito para niveles de hasta 50 mundos)
    if (lvl.theme === 'underground' || lvl.theme === 'volcano') {
      ctx.fillStyle = lvl.theme === 'volcano' ? 'rgba(255, 120, 40, 0.22)' : 'rgba(110, 185, 255, 0.16)';
      const span = CANVAS_W + 240;
      for (let i = 0; i < 12; i++) {
        let cx = ((i * 190 - camX * 0.4) % span + span) % span - 100;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx + 26, 68);
        ctx.lineTo(cx + 52, 0);
        ctx.closePath();
        ctx.fill();
      }
    } else if (lvl.theme === 'night') {
      // Estrellas centelleantes y luna
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(CANVAS_W - 110, 74, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lvl.skyTop;
      ctx.beginPath();
      ctx.arc(CANVAS_W - 96, 66, 24, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 28; i++) {
        const sx = ((i * 137 - camX * 0.15) % CANVAS_W + CANVAS_W) % CANVAS_W;
        const sy = 24 + ((i * 53) % 190);
        const alpha = 0.45 + 0.5 * Math.abs(Math.sin((timestamp || 0) * 0.002 + i));
        ctx.fillStyle = `rgba(255, 255, 230, ${alpha.toFixed(2)})`;
        ctx.fillRect(sx, sy, 3, 3);
      }
    } else {
      ctx.fillStyle = lvl.theme === 'snow' ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.86)';
      const cloudSpan = CANVAS_W + 320;
      for (const cl of state.clouds) {
        const sx = ((cl.x - camX * 0.35) % cloudSpan + cloudSpan) % cloudSpan - 140;
        ctx.beginPath();
        ctx.arc(sx, cl.y, 20 * cl.s, 0, Math.PI * 2);
        ctx.arc(sx + 22 * cl.s, cl.y - 8 * cl.s, 25 * cl.s, 0, Math.PI * 2);
        ctx.arc(sx + 46 * cl.s, cl.y, 19 * cl.s, 0, Math.PI * 2);
        ctx.fill();
      }
      if (lvl.theme === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 97 + (timestamp || 0) * 0.02 - camX * 0.25) % CANVAS_W + CANVAS_W) % CANVAS_W;
          const sy = ((i * 47 + (timestamp || 0) * 0.05) % lvl.groundY);
          ctx.beginPath();
          ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const hillColors = {
      underground: '#162f59',
      sky: '#ff9a76',
      desert: '#eab308',
      forest: '#14532d',
      snow: '#93c5fd',
      night: '#312e81',
      volcano: '#7f1d1d',
      overworld: '#2d9c3c'
    };
    const hillSpan = CANVAS_W + 420;
    ctx.fillStyle = hillColors[lvl.theme] || '#2d9c3c';
    for (const h of state.hills) {
      const hx = ((h.x - camX * 0.55) % hillSpan + hillSpan) % hillSpan - 220;
      ctx.beginPath();
      ctx.moveTo(hx, lvl.groundY);
      ctx.quadraticCurveTo(hx + h.w / 2, lvl.groundY - h.h * 1.6, hx + h.w, lvl.groundY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function renderGame(timestamp) {
    const canvas = els['game-canvas'];
    if (!canvas || state.players.length === 0) return;
    const ctx = canvas.getContext('2d');

    const p = state.players[state.activeIdx];
    const rival = state.numPlayers === 2 ? state.players[1 - state.activeIdx] : null;
    const lvl = p.level;
    const camX = p.cameraX;

    drawBackground(ctx, lvl, camX, timestamp);

    ctx.save();
    ctx.translate(-camX, 0);

    const subGroundColors = {
      underground: '#0d254c',
      sky: '#ce93d8',
      desert: '#b45309',
      forest: '#3b2412',
      snow: '#2563eb',
      night: '#1e1b4b',
      volcano: '#1c1917',
      overworld: '#8a3c0e'
    };
    const subGroundFill = subGroundColors[lvl.theme] || '#8a3c0e';

    // Suelo
    for (const g of lvl.ground) {
      if (g.x + g.w < camX - 40 || g.x > camX + CANVAS_W + 40) continue;
      MarioSprites.drawGroundTile(ctx, g.x, g.y, g.w, lvl.theme);
      ctx.fillStyle = subGroundFill;
      ctx.fillRect(g.x, g.y + g.w, g.w, 40);
    }

    // Tuberías
    for (const pipe of lvl.pipes) {
      if (pipe.x + pipe.w < camX - 50 || pipe.x > camX + CANVAS_W + 50) continue;
      MarioSprites.drawPipe(ctx, pipe.x, pipe.y, pipe.w, pipe.h);
    }

    // Bandera de punto de control intermedio
    if (lvl.checkpointX) {
      MarioSprites.drawCheckpointFlag(ctx, lvl.checkpointX, lvl.groundY, !!lvl.checkpointReached);
    }

    // Bloques
    for (const b of lvl.blocks) {
      if (b.x + 40 < camX - 40 || b.x > camX + CANVAS_W + 40) continue;
      if (b.type === 'question') {
        MarioSprites.drawQuestionBlock(ctx, b.x, b.y, MarioLevels.TILE, !!b.used, timestamp);
      } else {
        MarioSprites.drawBrick(ctx, b.x, b.y, MarioLevels.TILE);
      }
    }

    // Monedas
    for (const coin of lvl.coins) {
      if (coin.collected) continue;
      if (coin.x < camX - 30 || coin.x > camX + CANVAS_W + 30) continue;
      const scaleX = 0.45 + Math.abs(Math.sin(timestamp * 0.006)) * 0.55;
      ctx.save();
      ctx.translate(coin.x, coin.y);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c79100';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Castillo y bandera final
    MarioSprites.drawCastleAndFlag(ctx, lvl.goalX, lvl.groundY, !!lvl.flagUnlocked);

    // Fantasma de referencia del hermano (solo en modo 2 jugadores)
    if (rival && rival.worldIndex === p.worldIndex && !rival.finishedAll) {
      MarioSprites.drawCharacter(ctx, rival.charId, rival.x, rival.y, PLAYER_W, PLAYER_H, {
        facing: rival.facing,
        alpha: 0.38
      });
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`👻 ${rival.name}`, rival.x + PLAYER_W / 2, rival.y - 8);
    }

    // Enemigos
    for (const enemy of lvl.enemies) {
      if (!enemy.alive) continue;
      if (enemy.x + enemy.w < camX - 40 || enemy.x > camX + CANVAS_W + 40) continue;
      MarioSprites.drawEnemy(ctx, enemy, timestamp);
    }

    // Jugador activo
    const blinkHide = state.phase !== 'dying' && p.invulnTimer > 0 && Math.floor(p.invulnTimer / 5) % 2 === 1;
    MarioSprites.drawCharacter(ctx, p.charId, p.x, p.y, PLAYER_W, PLAYER_H, {
      facing: p.facing,
      walkPhase: p.walkPhase,
      jumping: !p.onGround || state.phase === 'dying',
      powered: p.poweredTimer > 0,
      alpha: blinkHide ? 0.48 : 1
    });

    // Partículas y textos flotantes
    for (const pt of state.particles) {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const ft of state.floatingTexts) {
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();
  }

  // Bucle con paso fijo de 60 Hz para físicas idénticas en pantallas de 60/90/120/144 Hz
  let lastFrameTime = 0;
  let stepAccumulator = 0;

  function stepSimulation() {
    if (state.phase === 'playing') {
      updatePhysics();
      updateEffects();
    } else if (state.phase === 'dying') {
      updateDyingAnimation();
      updateEffects();
    } else if (state.phase === 'turnReady' || state.phase === 'math') {
      updateEffects();
    }
  }

  function gameLoop(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = Math.min(50, Math.max(0, timestamp - lastFrameTime));
    lastFrameTime = timestamp;
    stepAccumulator += dt;

    let substeps = 0;
    while (stepAccumulator >= FIXED_STEP_MS && substeps < 4) {
      stepSimulation();
      stepAccumulator -= FIXED_STEP_MS;
      substeps++;
    }

    if (
      state.phase === 'playing' ||
      state.phase === 'dying' ||
      state.phase === 'turnReady' ||
      state.phase === 'math'
    ) {
      renderGame(timestamp);
    }

    requestAnimationFrame(gameLoop);
  }

  // =========================================================================
  // CONTROLES DE TECLADO Y PANTALLA TÁCTIL
  // =========================================================================
  function bindInputs() {
    window.addEventListener('keydown', e => {
      if (state.phase === 'turnReady') {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight' || e.code === 'ArrowUp') {
          e.preventDefault();
          beginActiveTurn();
        }
        return;
      }

      if (state.phase === 'math' && state.currentChallenge) {
        if (!state.currentChallenge.answered) {
          const map = {
            Digit1: 0, Numpad1: 0, KeyA: 0,
            Digit2: 1, Numpad2: 1, KeyB: 1,
            Digit3: 2, Numpad3: 2, KeyC: 2,
            Digit4: 3, Numpad4: 3, KeyD: 3
          };
          if (Object.prototype.hasOwnProperty.call(map, e.code)) {
            e.preventDefault();
            handleMathAnswer(map[e.code], false);
          }
        } else if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          advanceAfterMathModal();
        }
        return;
      }

      if (state.phase !== 'playing') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.keys.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.keys.right = true;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!state.keys.jump) {
          state.jumpBuffer = 8;
        }
        state.keys.jump = true;
      }
    });

    window.addEventListener('keyup', e => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.keys.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.keys.right = false;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        state.keys.jump = false;
      }
    });

    // Liberar teclas al perder el foco y pausar música en segundo plano
    window.addEventListener('blur', resetMovementKeys);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resetMovementKeys();
        MarioAudio.stopMusic();
      } else if (state.phase === 'playing' || state.phase === 'turnReady' || state.phase === 'math') {
        MarioAudio.startMusic();
      }
    });

    const bindHoldButton = (btn, keyName, isJump) => {
      if (!btn) return;
      const heldPointers = new Set();
      const press = ev => {
        ev.preventDefault();
        if (state.phase === 'turnReady') {
          beginActiveTurn();
          return;
        }
        if (state.phase !== 'playing') return;
        if (ev.pointerId != null && btn.setPointerCapture) {
          try { btn.setPointerCapture(ev.pointerId); } catch (_) {}
          heldPointers.add(ev.pointerId);
        }
        if (isJump && !state.keys.jump) state.jumpBuffer = 8;
        state.keys[keyName] = true;
        btn.classList.add('pressed');
      };
      const release = ev => {
        if (ev) ev.preventDefault();
        if (ev && ev.pointerId != null) {
          heldPointers.delete(ev.pointerId);
        } else {
          heldPointers.clear();
        }
        if (heldPointers.size === 0) {
          state.keys[keyName] = false;
          btn.classList.remove('pressed');
        }
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', ev => ev.preventDefault());
    };

    bindHoldButton(els['btn-left'], 'left', false);
    bindHoldButton(els['btn-right'], 'right', false);
    bindHoldButton(els['btn-jump'], 'jump', true);

    els['btn-mode-1p'].addEventListener('click', () => {
      setPlayerCountMode(1);
      MarioAudio.coin();
      saveSetupPreferences();
    });
    els['btn-mode-2p'].addEventListener('click', () => {
      setPlayerCountMode(2);
      MarioAudio.coin();
      saveSetupPreferences();
    });

    els['btn-start-game'].addEventListener('click', () => startMatch(false));
    els['btn-begin-turn'].addEventListener('click', beginActiveTurn);
    els['btn-next-turn'].addEventListener('click', advanceAfterMathModal);

    els['btn-play-again'].addEventListener('click', () => startMatch(true));
    els['btn-back-setup'].addEventListener('click', () => {
      stopMathTimer();
      MarioAudio.stopMusic();
      state.phase = 'setup';
      els['victory-screen'].classList.add('hidden');
      els['game-screen'].classList.add('hidden');
      els['setup-screen'].classList.remove('hidden');
    });

    els['btn-restart'].addEventListener('click', () => {
      stopMathTimer();
      MarioAudio.stopMusic();
      state.phase = 'setup';
      els['math-modal'].classList.add('hidden');
      els['game-screen'].classList.add('hidden');
      els['setup-screen'].classList.remove('hidden');
    });

    els['btn-mute'].addEventListener('click', () => {
      const muted = MarioAudio.toggleMute();
      els['btn-mute'].textContent = muted ? '🔇 Silencio' : '🔊 Sonido';
      if (!muted && (state.phase === 'playing' || state.phase === 'turnReady' || state.phase === 'math')) {
        MarioAudio.startMusic();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    const savedPrefs = loadSetupPreferences();
    if (savedPrefs && savedPrefs.players) {
      [0, 1].forEach(i => {
        const sp = savedPrefs.players[i];
        if (sp && MarioSprites.CHARACTERS[sp.charId]) {
          setupSelection[i].charId = sp.charId;
        }
      });
    }
    populateWorldsSelector();
    renderCharacterPickers();
    initCourseSelectors(savedPrefs);
    if (savedPrefs && (savedPrefs.numPlayers === 1 || savedPrefs.numPlayers === 2)) {
      setPlayerCountMode(savedPrefs.numPlayers);
    }
    bindInputs();
    requestAnimationFrame(gameLoop);
  });
})();

(function () {
  'use strict';

  const CANVAS_W = 960;
  const CANVAS_H = 520;
  const PLAYER_W = 34;
  const PLAYER_H = 44;
  const DEFAULT_MATH_TIME_LIMIT = 30;
  const FIXED_STEP_MS = 1000 / 60;
  const STORAGE_KEY = 'math_jump_prefs_v1';

  function tr(es, en) {
    return typeof MathJumpI18n !== 'undefined' ? MathJumpI18n.tr(es, en) : es;
  }

  function isEn() {
    return typeof MathJumpI18n !== 'undefined' && MathJumpI18n.isEn();
  }

  function formatLivesLeft(lives) {
    return isEn()
      ? (lives === 1 ? '1 life left ❤️' : `${lives} lives left ❤️`)
      : `Te ${lives === 1 ? 'queda 1 vida ❤️' : `quedan ${lives} vidas ❤️`}`;
  }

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
      'btn-back-hub', 'btn-lang-es', 'btn-lang-en',
      'install-app-wrap', 'btn-install-app',
      'install-ios-modal', 'install-ios-banner', 'install-ios-title', 'install-ios-sub',
      'install-ios-step1', 'install-ios-step2', 'btn-install-ios-close',
      'setup-screen', 'game-screen', 'victory-screen',
      'mode-selector', 'btn-mode-1p', 'btn-mode-2p', 'players-grid', 'p1-setup-box', 'setup-hero-sub',
      'p0-heading', 'p1-heading',
      'p0-char-label', 'p1-char-label',
      'p0-course-label', 'p1-course-label',
      'p0-name', 'p1-name', 'p0-chars', 'p1-chars',
      'p0-course', 'p1-course',
      'p0-topics', 'p1-topics',
      'p0-topics-count', 'p1-topics-count',
      'p0-topics-all', 'p1-topics-all',
      'p0-topics-none', 'p1-topics-none',
      'p0-topics-error', 'p1-topics-error',
      'lbl-total-worlds', 'total-worlds', 'lbl-time-limit', 'time-limit-mode',
      'controls-hint', 'btn-start-game',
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
      'math-modal', 'math-event-banner', 'math-player-pill', 'math-timer-pill', 'math-timer-track', 'math-timer-fill', 'math-topic-badge',
      'math-question-title', 'math-prompt', 'math-options',
      'math-feedback', 'math-result-title', 'math-explanation', 'btn-next-turn',
      'victory-pill', 'victory-headline', 'victory-sub', 'victory-cards',
      'btn-play-again', 'btn-back-setup',
      'touch-controls', 'touch-lbl-left', 'touch-lbl-right',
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
    { charId: 'blaze', courseId: '6p' },
    { charId: 'rex', courseId: '1p' }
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
    { count: 1, labelEs: '1 Mundo · Carrera Rápida', labelEn: '1 World · Quick Race' },
    { count: 2, labelEs: '2 Mundos · Copa Estelar', labelEn: '2 Worlds · Star Cup' },
    { count: 3, labelEs: '3 Mundos · Torneo Turbo', labelEn: '3 Worlds · Turbo Tournament' },
    { count: 5, labelEs: '5 Mundos · Aventura', labelEn: '5 Worlds · Adventure' },
    { count: 10, labelEs: '10 Mundos · Gran Copa', labelEn: '10 Worlds · Grand Cup' },
    { count: 15, labelEs: '15 Mundos · Desafío', labelEn: '15 Worlds · Challenge' },
    { count: 25, labelEs: '25 Mundos · Super Campaña', labelEn: '25 Worlds · Super Campaign' },
    { count: 50, labelEs: '50 Mundos · Leyenda Suprema 👑', labelEn: '50 Worlds · Supreme Legend 👑' }
  ];

  let worldsListenerBound = false;

  function populateWorldsSelector(preserveCurrent = false) {
    const sel = els['total-worlds'];
    if (!sel) return;
    const prevVal = preserveCurrent && sel.value ? sel.value : '2';
    sel.innerHTML = '';
    WORLD_PRESETS.forEach(preset => {
      const opt = document.createElement('option');
      opt.value = String(preset.count);
      opt.textContent = tr(preset.labelEs, preset.labelEn);
      if (String(preset.count) === prevVal) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.value = prevVal;
    if (!worldsListenerBound) {
      sel.addEventListener('change', saveSetupPreferences);
      worldsListenerBound = true;
    }
  }

  function populateTimeLimitOptions() {
    const sel = els['time-limit-mode'];
    if (!sel) return;
    const prevVal = sel.value || 'auto';
    const items = [
      { value: 'auto', text: tr('Automático (30–60 s)', 'Auto (30–60 s)') },
      { value: '30', text: tr('30 s (Clásico)', '30 s (Classic)') },
      { value: '45', text: '45 s' },
      { value: '60', text: '60 s' },
      { value: '0', text: tr('Sin límite', 'No limit') }
    ];
    sel.innerHTML = '';
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.value;
      opt.textContent = item.text;
      if (item.value === prevVal) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.value = prevVal;
  }

  function renderCharacterPickers() {
    const charList = Object.values(MathJumpSprites.CHARACTERS);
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
        MathJumpSprites.renderAvatarBadge(c, ch.id);

        const lbl = document.createElement('span');
        lbl.className = 'char-name';
        lbl.textContent = ch.name;

        btn.appendChild(c);
        btn.appendChild(lbl);
        btn.addEventListener('click', () => {
          setupSelection[pIdx].charId = ch.id;
          container.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
          btn.classList.add('selected');
          MathJumpAudio.coin();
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
    els[`p${pIdx}-topics-count`].textContent = tr(
      `Temario (${checkedCount}/${allCbs.length} marcados):`,
      `Topics (${checkedCount}/${allCbs.length} selected):`
    );

    if (checkedCount > 0) {
      els[`p${pIdx}-topics-error`].classList.add('hidden');
      container.classList.remove('has-error');
    }
  }

  function renderTopicsForPlayer(pIdx, courseId, savedTopicIds = null) {
    const course = MathJumpMath.getCourse(courseId);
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
      lbl.appendChild(document.createTextNode(' ' + MathJumpMath.getTopicLabel(topic)));
      container.appendChild(lbl);
    });

    updateTopicsCountUI(pIdx);
  }

  function populateCourseSelectOptions(pIdx) {
    const stages = [
      { key: 'primaria', label: tr('🏫 Educación Primaria (1º – 6º)', '🏫 Primary School (Grades 1–6)') },
      { key: 'eso', label: tr('🎓 Educación Secundaria Obligatoria (1º – 4º ESO)', '🎓 Secondary School — ESO (Grades 7–10)') }
    ];
    const sel = els[`p${pIdx}-course`];
    if (!sel) return;
    sel.innerHTML = '';

    stages.forEach(stage => {
      const group = document.createElement('optgroup');
      group.label = stage.label;
      MathJumpMath.COURSES
        .filter(c => c.stage === stage.key)
        .forEach(course => {
          const opt = document.createElement('option');
          opt.value = course.id;
          opt.textContent = `${MathJumpMath.getCourseLabel(course)} (${MathJumpMath.getCourseAgeHint(course)})`;
          group.appendChild(opt);
        });
      sel.appendChild(group);
    });

    sel.value = setupSelection[pIdx].courseId;
  }

  function initCourseSelectors(savedPrefs) {
    [0, 1].forEach(pIdx => {
      const sel = els[`p${pIdx}-course`];
      const savedPlayer = savedPrefs && savedPrefs.players && savedPrefs.players[pIdx];
      if (savedPlayer && MathJumpMath.COURSES_BY_ID[savedPlayer.courseId]) {
        setupSelection[pIdx].courseId = savedPlayer.courseId;
      }

      populateCourseSelectOptions(pIdx);
      const savedTopics = (savedPlayer && savedPlayer.courseId === setupSelection[pIdx].courseId)
        ? savedPlayer.topics
        : null;
      renderTopicsForPlayer(pIdx, setupSelection[pIdx].courseId, savedTopics);

      sel.addEventListener('change', () => {
        setupSelection[pIdx].courseId = sel.value;
        renderTopicsForPlayer(pIdx, sel.value, null);
        MathJumpAudio.coin();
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
      els['setup-hero-sub'].textContent = tr(
        '¡Modo 1 Jugador (3 vidas ❤️)! Elige tu curso (1º Primaria a 4º ESO) y tus temas; acierta a tiempo para seguir adelante.',
        '1 Player Mode (3 lives ❤️)! Choose your grade (Grades 1–10) and topics; answer in time to keep going.'
      );
    } else {
      els['setup-hero-sub'].textContent = tr(
        '¡Elige el curso de cada jugador (1º Primaria a 4º ESO) y sus temas! Si aciertas a tiempo sigues jugando; si fallas, pierdes el turno.',
        'Choose each player\'s grade (Grades 1–10) and topics! Answer in time to keep playing; miss and you lose your turn.'
      );
    }
  }

  function createFreshPlayerState(baseInfo, pIdx) {
    const level = MathJumpLevels.cloneLevel(1);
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
    const charName = MathJumpSprites.CHARACTERS[charId].name;
    const courseId = setupSelection[pIdx].courseId;
    const topicContainer = els[`p${pIdx}-topics`];
    const checked = Array.from(topicContainer.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);

    return createFreshPlayerState({
      name: rawName || tr(`${charName} J${pIdx + 1}`, `${charName} P${pIdx + 1}`),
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
      return MathJumpMath.getCourse(player.courseId).timeLimit || DEFAULT_MATH_TIME_LIMIT;
    }
    const parsed = parseInt(state.timeLimitMode, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_MATH_TIME_LIMIT;
  }

  function formatPlayerTopicsSummary(player) {
    const course = MathJumpMath.getCourse(player.courseId);
    const courseLabel = MathJumpMath.getCourseLabel(course);
    const allTopics = course.topics;
    if (!player.topics || player.topics.length === 0 || player.topics.length >= allTopics.length) {
      return `${courseLabel} · ${tr('Todos los temas', 'All topics')}`;
    }
    const labels = allTopics
      .filter(t => player.topics.includes(t.id))
      .map(t => MathJumpMath.getTopicLabel(t));
    if (labels.length <= 2) {
      return `${courseLabel} · ${labels.join(', ')}`;
    }
    return `${courseLabel} · ${labels.slice(0, 2).join(', ')} (+${labels.length - 2})`;
  }

  function trackEvent(name, params) {
    if (typeof window.pgTrack === 'function') {
      window.pgTrack(name, Object.assign({ game: 'mathjump', lang: isEn() ? 'en' : 'es' }, params));
    }
  }

  function startMatch(reusePlayers = false) {
    stopMathTimer();
    const targetPlayers = reusePlayers ? state.numPlayers : selectedPlayerCount;
    if (!reusePlayers && !validateSelectedTopics(targetPlayers)) {
      MathJumpAudio.tick(true);
      return;
    }

    state.numPlayers = targetPlayers;
    const maxW = (typeof MathJumpLevels !== 'undefined' && MathJumpLevels.MAX_WORLDS) ? MathJumpLevels.MAX_WORLDS : 50;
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

    MathJumpSprites.renderAvatarBadge(els['hud-avatar-0'], state.players[0].charId);
    const pinChar0 = MathJumpSprites.CHARACTERS[state.players[0].charId];
    els['race-pin-0'].textContent = pinChar0.badge;
    els['race-pin-0'].style.backgroundColor = pinChar0.hat === '#ffffff' ? '#2055d8' : pinChar0.hat;

    if (state.numPlayers === 2) {
      MathJumpSprites.renderAvatarBadge(els['hud-avatar-1'], state.players[1].charId);
      const pinChar1 = MathJumpSprites.CHARACTERS[state.players[1].charId];
      els['race-pin-1'].textContent = pinChar1.badge;
      els['race-pin-1'].style.backgroundColor = pinChar1.hat === '#ffffff' ? '#2055d8' : pinChar1.hat;
    }

    MathJumpAudio.ensureContext();
    MathJumpAudio.startMusic();
    updateHUD();
    prepareTurnOverlay();

    trackEvent('game_start', {
      players: state.numPlayers,
      worlds: state.totalWorlds,
      time_limit_mode: state.timeLimitMode,
      course_p1: state.players[0] ? state.players[0].courseId : undefined,
      course_p2: state.numPlayers === 2 && state.players[1] ? state.players[1].courseId : undefined,
      topics_count_p1: state.players[0] ? state.players[0].topics.length : 0,
      rematch: Boolean(reusePlayers)
    });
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
    return MathJumpMath.computeTierForWorld(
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
        ? tr('🏆 Meta', '🏆 Goal')
        : tr(`M ${p.worldIndex}/${state.totalWorlds}`, `W ${p.worldIndex}/${state.totalWorlds}`);
      if (state.numPlayers === 1) {
        els[`hud-status-${i}`].textContent = '❤️'.repeat(Math.max(0, p.lives)) || '💔 0';
      } else {
        els[`hud-status-${i}`].textContent = isActive ? tr('▶ TURNO', '▶ TURN') : tr('ESPERA', 'WAIT');
      }

      const pct = Math.round(getPlayerProgressRatio(p) * 92);
      els[`race-pin-${i}`].style.left = `${pct}%`;
    });

    const activeP = state.players[state.activeIdx];
    const levelLabel = MathJumpLevels.formatLevelName(activeP.level);
    els['hud-stage-title'].textContent = `${levelLabel} (${activeP.worldIndex}/${state.totalWorlds})`;
  }

  function renderTurnOverlayText(extraNote) {
    if (state.players.length === 0) return;
    const p = state.players[state.activeIdx];
    els['turn-title'].textContent = state.numPlayers === 1
      ? tr(`¡Preparado, ${p.name}!`, `Get ready, ${p.name}!`)
      : tr(`¡Turno de ${p.name}!`, `${p.name}'s Turn!`);
    const courseDesc = formatPlayerTopicsSummary(p);
    const timeLimit = getPlayerTimeLimit(p);
    const timeTag = timeLimit > 0 ? `⏱️ ${timeLimit} s` : tr('⏱️ Sin límite', '⏱️ No limit');
    const levelLabel = MathJumpLevels.formatLevelName(p.level);
    const defaultSub = state.numPlayers === 1
      ? `${'❤️'.repeat(Math.max(1, p.lives))} · ${courseDesc} · ${timeTag}`
      : `${levelLabel} · ${courseDesc} · ${timeTag}`;
    els['turn-subtitle'].textContent = extraNote || defaultSub;
    els['btn-begin-turn'].textContent = tr('¡Adelante! (Espacio / Enter)', 'Let\'s Go! (Space / Enter)');
  }

  function prepareTurnOverlay(extraNote) {
    state.phase = 'turnReady';
    state.turnOverlayNote = extraNote || '';
    resetMovementKeys();
    const p = state.players[state.activeIdx];
    p.vx = 0;
    p.vy = 0;
    p.invulnTimer = Math.max(p.invulnTimer, 120);

    MathJumpSprites.renderAvatarBadge(els['turn-avatar'], p.charId);
    renderTurnOverlayText(extraNote);

    els['math-modal'].classList.add('hidden');
    els['turn-overlay'].classList.remove('hidden');
    MathJumpAudio.turnSwitch();
    updateHUD();
  }

  function beginActiveTurn() {
    if (state.phase !== 'turnReady') return;
    els['turn-overlay'].classList.add('hidden');
    state.phase = 'playing';
    MathJumpAudio.jump();
  }

  // =========================================================================
  // MUERTE DEL PERSONAJE (EN JUEGO NORMAL O AL FALLAR PREGUNTA)
  // =========================================================================
  function triggerPlatformDeath(reasonMessage, deathCause = 'other') {
    if (state.phase !== 'playing') return;
    const p = state.players[state.activeIdx];
    state.phase = 'dying';
    resetMovementKeys();

    trackEvent('platform_death', {
      cause: deathCause,
      world: p.worldIndex,
      course: p.courseId,
      players: state.numPlayers
    });

    MathJumpAudio.playerDie();
    p.vx = 0;
    p.vy = -10.2; // Salto clásico de derrota
    state.deathTimer = 68;
    state.deathNote = reasonMessage;

    spawnSparkles(p.x + PLAYER_W / 2, Math.min(p.y, p.level.groundY - 20), '#ef4444', 18);
    spawnFloatingText(p.x + PLAYER_W / 2, Math.min(p.y - 10, p.level.groundY - 30), tr('💀 ¡HAS MUERTO!', '💀 YOU DIED!'), '#ff4d4f');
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
        prepareTurnOverlay(customNote || formatLivesLeft(p.lives));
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
        overlayNote = tr(
          `⚡ ¡Último turno de réplica para ${otherP.name} para igualar turnos!`,
          `⚡ Final reply turn for ${otherP.name} to match turns!`
        );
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
          ? `${state.deathNote} · ${formatLivesLeft(p.lives)}`
          : `${state.deathNote} · ${tr('¡Sin vidas!', 'Out of lives!')}`;
        endTurnAndSwitchOrFinish(livesMsg);
      } else {
        const otherP = state.players[1 - state.activeIdx];
        endTurnAndSwitchOrFinish(`${state.deathNote} · ${tr(`¡Ahora juega ${otherP.name}!`, `Now ${otherP.name} plays!`)}`);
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
      solids.push({ x: b.x, y: b.y, w: MathJumpLevels.TILE, h: MathJumpLevels.TILE, kind: 'block', ref: b });
    }
    for (const pillar of level.pillars) {
      solids.push({ x: pillar.x, y: pillar.y, w: pillar.w, h: pillar.h, kind: 'pillar' });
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
      MathJumpAudio.jump();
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
            MathJumpAudio.stomp();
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
      MathJumpAudio.checkpoint();
      spawnSparkles(lvl.checkpointX, lvl.groundY - 60, '#22c55e', 16);
      spawnFloatingText(lvl.checkpointX, lvl.groundY - 92, tr('🚩 ¡CONTROL! +50', '🚩 CHECKPOINT! +50'), '#4ade80');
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
        MathJumpAudio.coin();
        spawnFloatingText(coin.x, coin.y - 10, '+20', '#ffe066');
        updateHUD();
      }
    }

    // Golpear un bloque ? -> ¡Dispara reto matemático!
    if (hitQuestionBlock) {
      hitQuestionBlock.used = true;
      MathJumpAudio.blockHit();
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
          MathJumpAudio.stomp();
          spawnSparkles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#ffb703', 12);
          spawnFloatingText(enemy.x, enemy.y - 8, tr('+100 ¡PLAF!', '+100 STOMP!'), '#ffffff');
          updateHUD();
        } else if (p.invulnTimer <= 0) {
          triggerPlatformDeath(tr(`💀 ¡Un enemigo ha derrotado a ${p.name}!`, `💀 An enemy defeated ${p.name}!`), 'enemy');
          return;
        }
      }
    }

    // Caer por un agujero -> MATA directamente sin pregunta
    if (p.y > lvl.groundY + 68) {
      triggerPlatformDeath(tr(`💀 ¡${p.name} ha caído por un agujero!`, `💀 ${p.name} fell into a pit!`), 'pit');
      return;
    }

    // Llegar al castillo final -> Reto matemático de la bandera
    if (p.x + PLAYER_W >= lvl.goalX - 6) {
      MathJumpAudio.blockHit();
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
        MathJumpAudio.tick(secInt <= 3);
      }
    }, 80);
  }

  function getActiveChallengeQuestion(challenge) {
    if (!challenge || !challenge.question) return null;
    const lang = isEn() ? 'en' : 'es';
    if (challenge.question.variants && challenge.question.variants[lang]) {
      return challenge.question.variants[lang];
    }
    return challenge.question;
  }

  function renderMathModalChrome() {
    const challenge = state.currentChallenge;
    if (!challenge || state.players.length === 0) return;
    const p = state.players[state.activeIdx];
    const course = MathJumpMath.getCourse(p.courseId);
    const { reason, timeLimit } = challenge;
    const question = getActiveChallengeQuestion(challenge);
    const banner = els['math-event-banner'];
    banner.className = 'math-event-banner';
    const timePhrase = timeLimit > 0 ? tr(` en ≤${timeLimit} s`, ` within ${timeLimit} s`) : '';
    const castlePoints = 500 + (p.worldIndex - 1) * 25;
    if (reason === 'block') {
      banner.classList.add('banner-block');
      banner.textContent = tr(
        `🟨 ¡BLOQUE ? · MUNDO ${p.worldIndex}! Acierta${timePhrase} para seguir`,
        `🟨 ? BLOCK · WORLD ${p.worldIndex}! Answer${timePhrase} to continue`
      );
    } else {
      banner.classList.add('banner-castle');
      banner.textContent = tr(
        `🏰 ¡CASTILLO MUNDO ${p.worldIndex}! Acierta${timePhrase} (+${castlePoints} pts)`,
        `🏰 WORLD ${p.worldIndex} CASTLE! Answer${timePhrase} (+${castlePoints} pts)`
      );
    }

    const ch = MathJumpSprites.CHARACTERS[p.charId];
    els['math-player-pill'].textContent = `${ch.emoji} ${p.name} · ${MathJumpMath.getCourseShortLabel(course)}`;
    if (question && question.category && typeof MathJumpMathCore !== 'undefined') {
      els['math-topic-badge'].textContent = `${MathJumpMath.getTopicLabel(question.category)} · ${MathJumpMathCore.tierLabel(question.tier)}`;
    } else if (question) {
      els['math-topic-badge'].textContent = question.badge;
    }
  }

  function renderMathQuestionContent() {
    const challenge = state.currentChallenge;
    if (!challenge) return;
    const question = getActiveChallengeQuestion(challenge);
    if (!question) return;

    els['math-question-title'].textContent = question.title;
    els['math-prompt'].innerHTML = question.promptHTML;

    const maxOptLen = Math.max(...question.options.map(o => String(o.text || '').length));
    els['math-options'].classList.toggle('opts-stack-mobile', maxOptLen >= 13);

    const existingBtns = els['math-options'].querySelectorAll('.math-opt-btn');
    if (existingBtns.length === question.options.length) {
      question.options.forEach((opt, idx) => {
        const btn = existingBtns[idx];
        btn.classList.toggle('opt-compact', maxOptLen >= 12);
        const valEl = btn.querySelector('.opt-val');
        if (valEl) valEl.innerHTML = opt.html;
      });
    } else {
      const letters = ['A', 'B', 'C', 'D'];
      els['math-options'].innerHTML = '';
      question.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'math-opt-btn' + (maxOptLen >= 12 ? ' opt-compact' : '');
        btn.innerHTML = `<span class="opt-key">${letters[idx]}</span><span class="opt-val">${opt.html}</span>`;
        btn.addEventListener('click', () => handleMathAnswer(idx, false));
        els['math-options'].appendChild(btn);
      });
    }
  }

  function renderMathFeedbackContent() {
    const challenge = state.currentChallenge;
    if (!challenge || !challenge.answered || !challenge.outcome) return;
    const question = getActiveChallengeQuestion(challenge);
    const o = challenge.outcome;
    let outcomeSummary = '';

    if (o.isCorrect) {
      if (o.reason === 'block') {
        outcomeSummary = tr(
          `🌟 ¡CORRECTO! +${o.gain} pts, +5 🪙 y Super Poder. ¡Sigues jugando!`,
          `🌟 CORRECT! +${o.gain} pts, +5 🪙 & Super Power. Keep playing!`
        );
      } else if (o.reason === 'castle') {
        if (!o.finishedAll) {
          outcomeSummary = tr(
            `🏰 ¡CASTILLO CONQUISTADO! +${o.gain} pts${o.isSolo ? ' y +1 ❤️' : ''} · ¡Avanzas al Mundo ${o.nextWorld}/${o.totalWorlds}!`,
            `🏰 CASTLE CONQUERED! +${o.gain} pts${o.isSolo ? ' & +1 ❤️' : ''} · Advancing to World ${o.nextWorld}/${o.totalWorlds}!`
          );
        } else {
          outcomeSummary = tr(
            `🏆 ¡META FINAL CONQUISTADA! +${o.gain} pts.`,
            `🏆 FINAL GOAL CONQUERED! +${o.gain} pts.`
          );
        }
      }
    } else {
      const causeText = o.isTimeout
        ? tr(`⏰ ¡TIEMPO AGOTADO (${challenge.timeLimit} s)!`, `⏰ TIME'S UP (${challenge.timeLimit} s)!`)
        : tr('💀 ¡FALLASTE LA OPERACIÓN!', '💀 WRONG ANSWER!');
      if (o.isSolo) {
        const lifeTail = o.livesAfter > 0
          ? tr(
              `Pierdes 1 vida (te ${o.livesAfter === 1 ? 'queda 1 ❤️' : `quedan ${o.livesAfter} ❤️`}).`,
              `You lose 1 life (${o.livesAfter === 1 ? '1 ❤️ left' : `${o.livesAfter} ❤️ left`}).`
            )
          : tr('¡Te has quedado sin vidas 💔!', 'Out of lives 💔!');
        outcomeSummary = tr(
          `${causeText} Era ${question.correctText}. Has muerto${o.lostCoins > 0 ? ` (-${o.lostCoins} 🪙)` : ''}. ${lifeTail}`,
          `${causeText} Answer was ${question.correctText}. You died${o.lostCoins > 0 ? ` (-${o.lostCoins} 🪙)` : ''}. ${lifeTail}`
        );
      } else {
        outcomeSummary = tr(
          `${causeText} Era ${question.correctText}. Has muerto${o.lostCoins > 0 ? ` (-${o.lostCoins} 🪙)` : ''} y pierdes el turno.`,
          `${causeText} Answer was ${question.correctText}. You died${o.lostCoins > 0 ? ` (-${o.lostCoins} 🪙)` : ''} and lose your turn.`
        );
      }
    }

    const fb = els['math-feedback'];
    fb.className = 'math-feedback ' + (o.isCorrect ? 'fb-correct' : 'fb-wrong');
    els['math-result-title'].textContent = outcomeSummary;
    els['math-explanation'].textContent = tr(`📘 Explicación: ${question.explanation}`, `📘 Explanation: ${question.explanation}`);
  }

  function renderMathNextButton() {
    const challenge = state.currentChallenge;
    if (!challenge || !challenge.answered) return;
    const isSolo = state.numPlayers === 1;
    const p = state.players[state.activeIdx];
    const otherP = isSolo ? null : state.players[1 - state.activeIdx];

    if (challenge.keepPlaying) {
      els['btn-next-turn'].textContent = tr('▶ ¡Seguir jugando! (Espacio / Enter)', '▶ Keep playing! (Space / Enter)');
    } else if (isSolo) {
      if (p.finishedAll) {
        els['btn-next-turn'].textContent = tr('🏆 ¡Ver Victoria Final! (Espacio / Enter)', '🏆 View Final Victory! (Space / Enter)');
      } else if (p.lives <= 0) {
        els['btn-next-turn'].textContent = tr('🏁 Ver Resumen Final (Espacio / Enter)', '🏁 View Final Summary (Space / Enter)');
      } else {
        els['btn-next-turn'].textContent = tr('🔄 Reaparecer en control ▶ (Espacio / Enter)', '🔄 Respawn at checkpoint ▶ (Space / Enter)');
      }
    } else if (p.finishedAll && (otherP.finishedAll || state.lastChanceMode || otherP.turnsPlayed >= p.turnsPlayed + 1)) {
      els['btn-next-turn'].textContent = tr('🏆 ¡Ver Podio y Campeón! (Espacio / Enter)', '🏆 View Podium & Champion! (Space / Enter)');
    } else {
      els['btn-next-turn'].textContent = tr(
        `💀 Pasar el turno a ${otherP.name} ▶ (Espacio / Enter)`,
        `💀 Pass turn to ${otherP.name} ▶ (Space / Enter)`
      );
    }
  }

  function triggerMathChallenge(reason, contextData) {
    state.phase = 'math';
    resetMovementKeys();

    const p = state.players[state.activeIdx];
    const tier = computeDifficultyTier(p, reason);
    const question = MathJumpMath.generateQuestionForPlayer(p, tier, {
      recentPrompts: p.recentPrompts,
      worldIndex: p.worldIndex
    });
    if (question && question.promptText) {
      p.recentPrompts.push(question.promptText);
      if (p.recentPrompts.length > 6) p.recentPrompts.shift();
    }
    const timeLimit = getPlayerTimeLimit(p);

    state.currentChallenge = {
      reason,
      contextData,
      question,
      timeLimit,
      answered: false
    };

    els['math-options'].innerHTML = '';
    renderMathModalChrome();
    renderMathQuestionContent();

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
    const { reason, contextData } = challenge;
    const question = getActiveChallengeQuestion(challenge);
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

    const outcome = {
      isCorrect,
      isTimeout,
      reason,
      isSolo,
      gain: 0,
      lostCoins: 0,
      livesAfter: p.lives,
      nextWorld: p.worldIndex,
      totalWorlds: state.totalWorlds,
      finishedAll: false
    };

    if (isCorrect) {
      MathJumpAudio.correct();
      p.mathCorrect++;
      p.streak++;
      if (p.streak > p.bestStreak) p.bestStreak = p.streak;
      const streakBonus = p.streak >= 2 ? (p.streak - 1) * 30 : 0;

      if (reason === 'block') {
        const gain = 250 + (p.worldIndex - 1) * 10 + streakBonus;
        p.score += gain;
        p.coins += 5;
        p.poweredTimer = 540;
        outcome.gain = gain;
        spawnSparkles(p.x + PLAYER_W / 2, p.y, '#ffd700', 22);
      } else if (reason === 'castle') {
        MathJumpAudio.castleWin();
        const gain = 500 + (p.worldIndex - 1) * 25 + streakBonus;
        p.score += gain;
        p.coins += 5;
        p.level.flagUnlocked = true;
        outcome.gain = gain;
        spawnSparkles(p.level.goalX, p.level.groundY - 140, '#ffd700', 32);

        if (p.worldIndex < state.totalWorlds) {
          p.worldIndex++;
          if (isSolo && p.lives < 5) p.lives++;
          p.level = MathJumpLevels.cloneLevel(p.worldIndex);
          p.x = 80;
          p.y = p.level.groundY - PLAYER_H;
          p.checkpointX = 80;
          p.cameraX = 0;
          outcome.nextWorld = p.worldIndex;
          outcome.livesAfter = p.lives;
        } else {
          p.finishedAll = true;
          outcome.finishedAll = true;
        }
      }
    } else {
      if (isTimeout) {
        MathJumpAudio.timeout();
      } else {
        MathJumpAudio.playerDie();
      }

      if (reason === 'block' && contextData && contextData.block) {
        contextData.block.used = false;
      }

      outcome.lostCoins = respawnDeadPlayer(p);
      outcome.livesAfter = p.lives;
    }

    const keepPlaying = isCorrect && !p.finishedAll;
    challenge.keepPlaying = keepPlaying;
    challenge.isCorrect = isCorrect;
    challenge.outcome = outcome;

    updateHUD();
    renderMathFeedbackContent();
    renderMathNextButton();
    els['math-feedback'].classList.remove('hidden');

    trackEvent('math_answer', {
      result: isCorrect ? 'correct' : (isTimeout ? 'timeout' : 'wrong'),
      reason,
      course: p.courseId,
      topic: (question && question.category) || 'unknown',
      tier: (question && question.tier) || 1,
      world: p.worldIndex
    });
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
        ? `${tr('💀 Moriste en el reto', '💀 You died on the challenge')} · ${formatLivesLeft(p.lives)}`
        : tr('💔 ¡Sin vidas!', '💔 Out of lives!');
      endTurnAndSwitchOrFinish(soloNote);
      return;
    }

    const otherP = state.players[1 - state.activeIdx];
    const note = isCorrect
      ? tr(`🏆 ¡${p.name} ha llegado a la meta! Turno de ${otherP.name}.`, `🏆 ${p.name} reached the finish! ${otherP.name}'s turn.`)
      : tr(`💀 ${p.name} murió en el reto matemático · ¡Turno de ${otherP.name}!`, `💀 ${p.name} died on the math challenge · ${otherP.name}'s turn!`);
    endTurnAndSwitchOrFinish(note);
  }

  // =========================================================================
  // PANTALLA DE PODIO Y ESTADÍSTICAS (1 O 2 JUGADORES)
  // =========================================================================
  function showVictoryScreen(playSound = true) {
    stopMathTimer();
    state.phase = 'victory';
    MathJumpAudio.stopMusic();

    if (playSound && state.players.length > 0) {
      const p0 = state.players[0];
      const totalAnswered = state.players.reduce((sum, pl) => sum + pl.mathTotal, 0);
      const totalCorrect = state.players.reduce((sum, pl) => sum + pl.mathCorrect, 0);
      const totalDeaths = state.players.reduce((sum, pl) => sum + pl.deaths, 0);
      trackEvent('game_complete', {
        players: state.numPlayers,
        worlds: state.totalWorlds,
        course_p1: p0.courseId,
        victory: state.numPlayers === 1 ? Boolean(p0.finishedAll) : true,
        math_total: totalAnswered,
        math_accuracy_pct: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 100,
        deaths: totalDeaths
      });
    }

    els['game-screen'].classList.add('hidden');
    els['victory-screen'].classList.remove('hidden');

    if (state.numPlayers === 1) {
      const p0 = state.players[0];
      if (p0.finishedAll) {
        if (playSound) MathJumpAudio.castleWin();
        els['victory-headline'].textContent = tr(
          `🏆 ¡VICTORIA TOTAL, ${p0.name.toUpperCase()}!`,
          `🏆 TOTAL VICTORY, ${p0.name.toUpperCase()}!`
        );
        els['victory-sub'].textContent = tr(
          `¡Has conquistado todos los mundos con ${p0.score} puntos!`,
          `You conquered every world with ${p0.score} points!`
        );
      } else {
        if (playSound) MathJumpAudio.playerDie();
        els['victory-headline'].textContent = tr(
          `💀 ¡FIN DE LA PARTIDA, ${p0.name.toUpperCase()}!`,
          `💀 GAME OVER, ${p0.name.toUpperCase()}!`
        );
        const levelLabel = MathJumpLevels.formatLevelName(p0.level);
        els['victory-sub'].textContent = tr(
          `Llegaste hasta ${levelLabel} sumando ${p0.score} puntos. ¡Vuelve a intentarlo!`,
          `You reached ${levelLabel} with ${p0.score} points. Try again!`
        );
      }
    } else {
      if (playSound) MathJumpAudio.castleWin();
      const [p0, p1] = state.players;
      let winner = null;
      if (p0.score > p1.score) winner = p0;
      else if (p1.score > p0.score) winner = p1;

      if (winner) {
        els['victory-headline'].textContent = tr(
          `🏆 ¡${winner.name} gana la Copa Math Jump!`,
          `🏆 ${winner.name} wins the Math Jump Cup!`
        );
        els['victory-sub'].textContent = tr(
          `¡Partidazo increíble entre ${p0.name} y ${p1.name}!`,
          `Amazing match between ${p0.name} and ${p1.name}!`
        );
      } else {
        els['victory-headline'].textContent = tr(
          '🏆 ¡EMPATE ÉPICO EN MATH JUMP!',
          '🏆 EPIC TIE IN MATH JUMP!'
        );
        els['victory-sub'].textContent = tr(
          `¡${p0.name} y ${p1.name} han conseguido exactamente la misma puntuación!`,
          `${p0.name} and ${p1.name} achieved the exact same score!`
        );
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
      MathJumpSprites.renderAvatarBadge(badgeCanvas, p.charId);

      const medal = p.finishedAll
        ? tr('🏰 Conquistador del Castillo', '🏰 Castle Conqueror')
        : acc >= 80
          ? tr('🧠 Súper Mente Matemática', '🧠 Super Math Mind')
          : tr('⭐ Héroe de Math Jump', '⭐ Math Jump Hero');

      const info = document.createElement('div');
      info.className = 'victory-info';
      info.innerHTML = `
        <h3>${p.name}</h3>
        <div class="v-medal">${medal}</div>
        <ul class="v-stats">
          <li><strong>${tr('Puntuación total:', 'Total score:')}</strong> <span>${p.score} pts</span></li>
          <li><strong>${tr('Aciertos de mates:', 'Math accuracy:')}</strong> <span>${p.mathCorrect} ${tr('de', 'of')} ${p.mathTotal} (${acc}%)</span></li>
          <li><strong>${tr('Mejor racha seguida:', 'Best streak:')}</strong> <span>🔥 ${p.bestStreak}</span></li>
          <li><strong>${tr('Monedas finales:', 'Final coins:')}</strong> <span>🪙 ${p.coins}</span></li>
        </ul>
      `;

      card.appendChild(badgeCanvas);
      card.appendChild(info);
      els['victory-cards'].appendChild(card);
    });
  }

  // =========================================================================
  // RENDERIZADO DEL MUNDO EN CANVAS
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
      MathJumpSprites.drawGroundTile(ctx, g.x, g.y, g.w, lvl.theme);
      ctx.fillStyle = subGroundFill;
      ctx.fillRect(g.x, g.y + g.w, g.w, 40);
    }

    // Pilares de salto
    for (const pillar of lvl.pillars) {
      if (pillar.x + pillar.w < camX - 50 || pillar.x > camX + CANVAS_W + 50) continue;
      MathJumpSprites.drawPillar(ctx, pillar.x, pillar.y, pillar.w, pillar.h);
    }

    // Bandera de punto de control intermedio
    if (lvl.checkpointX) {
      MathJumpSprites.drawCheckpointFlag(ctx, lvl.checkpointX, lvl.groundY, !!lvl.checkpointReached);
    }

    // Bloques
    for (const b of lvl.blocks) {
      if (b.x + 40 < camX - 40 || b.x > camX + CANVAS_W + 40) continue;
      if (b.type === 'question') {
        MathJumpSprites.drawQuestionBlock(ctx, b.x, b.y, MathJumpLevels.TILE, !!b.used, timestamp);
      } else {
        MathJumpSprites.drawBrick(ctx, b.x, b.y, MathJumpLevels.TILE);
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
    MathJumpSprites.drawCastleAndFlag(ctx, lvl.goalX, lvl.groundY, !!lvl.flagUnlocked);

    // Fantasma de referencia del hermano (solo en modo 2 jugadores)
    if (rival && rival.worldIndex === p.worldIndex && !rival.finishedAll) {
      MathJumpSprites.drawCharacter(ctx, rival.charId, rival.x, rival.y, PLAYER_W, PLAYER_H, {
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
      MathJumpSprites.drawEnemy(ctx, enemy, timestamp);
    }

    // Jugador activo
    const blinkHide = state.phase !== 'dying' && p.invulnTimer > 0 && Math.floor(p.invulnTimer / 5) % 2 === 1;
    MathJumpSprites.drawCharacter(ctx, p.charId, p.x, p.y, PLAYER_W, PLAYER_H, {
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
      if (e.key === 'Escape' && els['install-ios-modal'] && !els['install-ios-modal'].classList.contains('hidden')) {
        e.preventDefault();
        closeInstallIosModal();
        return;
      }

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
        MathJumpAudio.stopMusic();
      } else if (state.phase === 'playing' || state.phase === 'turnReady' || state.phase === 'math') {
        MathJumpAudio.startMusic();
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
      MathJumpAudio.coin();
      saveSetupPreferences();
    });
    els['btn-mode-2p'].addEventListener('click', () => {
      setPlayerCountMode(2);
      MathJumpAudio.coin();
      saveSetupPreferences();
    });

    els['btn-start-game'].addEventListener('click', () => startMatch(false));
    els['btn-begin-turn'].addEventListener('click', beginActiveTurn);
    els['btn-next-turn'].addEventListener('click', advanceAfterMathModal);

    els['btn-play-again'].addEventListener('click', () => startMatch(true));
    els['btn-back-setup'].addEventListener('click', () => {
      stopMathTimer();
      MathJumpAudio.stopMusic();
      state.phase = 'setup';
      els['victory-screen'].classList.add('hidden');
      els['game-screen'].classList.add('hidden');
      els['setup-screen'].classList.remove('hidden');
    });

    els['btn-restart'].addEventListener('click', () => {
      stopMathTimer();
      MathJumpAudio.stopMusic();
      state.phase = 'setup';
      els['math-modal'].classList.add('hidden');
      els['game-screen'].classList.add('hidden');
      els['setup-screen'].classList.remove('hidden');
    });

    els['btn-mute'].addEventListener('click', () => {
      const muted = MathJumpAudio.toggleMute();
      els['btn-mute'].textContent = muted ? tr('🔇 Silencio', '🔇 Muted') : tr('🔊 Sonido', '🔊 Sound');
      if (!muted && (state.phase === 'playing' || state.phase === 'turnReady' || state.phase === 'math')) {
        MathJumpAudio.startMusic();
      }
    });

    if (els['btn-back-hub']) {
      els['btn-back-hub'].textContent = tr('← Todos los juegos', '← All Games');
      els['btn-back-hub'].setAttribute('aria-label', tr('Volver al catálogo de pgarevalo-games', 'Back to pgarevalo-games hub'));
    }

    if (els['btn-lang-es'] && els['btn-lang-en']) {
      els['btn-lang-es'].addEventListener('click', () => {
        if (typeof MathJumpI18n !== 'undefined') MathJumpI18n.setLang('es');
        applyLanguage(true);
      });
      els['btn-lang-en'].addEventListener('click', () => {
        if (typeof MathJumpI18n !== 'undefined') MathJumpI18n.setLang('en');
        applyLanguage(true);
      });
    }

    if (els['btn-install-app']) {
      els['btn-install-app'].addEventListener('click', () => {
        handleInstallAppClick();
      });
    }

    if (els['btn-install-ios-close']) {
      els['btn-install-ios-close'].addEventListener('click', () => {
        closeInstallIosModal();
      });
    }

    if (els['install-ios-modal']) {
      els['install-ios-modal'].addEventListener('click', e => {
        if (e.target === els['install-ios-modal']) {
          closeInstallIosModal();
        }
      });
    }
  }

  // =========================================================================
  // INSTALACIÓN MÓVIL / PWA (ACCESO DIRECTO COMO APP)
  // =========================================================================
  let deferredInstallPrompt = null;

  function isStandaloneMode() {
    const mqStandalone =
      typeof window.matchMedia === 'function' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches);
    const iosStandalone = typeof window.navigator !== 'undefined' && window.navigator.standalone === true;
    return Boolean(mqStandalone || iosStandalone);
  }

  function isIosMobileBrowser() {
    if (typeof window.navigator === 'undefined') return false;
    const ua = String(window.navigator.userAgent || '');
    const isIosUa = /iphone|ipad|ipod/i.test(ua);
    const isIpadOs = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
    return isIosUa || isIpadOs;
  }

  function updateHubBackLinkVisibility() {
    if (!els['btn-back-hub']) return;
    els['btn-back-hub'].classList.toggle('hidden', isStandaloneMode());
  }

  function updateInstallButtonVisibility() {
    if (!els['install-app-wrap']) return;
    if (isStandaloneMode()) {
      els['install-app-wrap'].classList.add('hidden');
      return;
    }
    const canInstall = Boolean(deferredInstallPrompt) || isIosMobileBrowser();
    els['install-app-wrap'].classList.toggle('hidden', !canInstall);
  }

  function updateStandaloneUI() {
    updateHubBackLinkVisibility();
    updateInstallButtonVisibility();
  }

  function openInstallIosModal() {
    if (!els['install-ios-modal']) return;
    els['install-ios-modal'].classList.remove('hidden');
  }

  function closeInstallIosModal() {
    if (!els['install-ios-modal']) return;
    els['install-ios-modal'].classList.add('hidden');
  }

  async function handleInstallAppClick() {
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        trackEvent('pwa_install', {
          platform: 'native_prompt',
          outcome: choice && choice.outcome ? choice.outcome : 'unknown'
        });
      } catch (_) {
        // Ignorar si el usuario cancela o el prompt ya no está disponible
      }
      updateInstallButtonVisibility();
      return;
    }

    if (isIosMobileBrowser()) {
      trackEvent('pwa_install', {
        platform: 'ios_guide',
        outcome: 'guide_opened'
      });
      openInstallIosModal();
    }
  }

  function initPwaSupport() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      closeInstallIosModal();
      updateStandaloneUI();
      trackEvent('pwa_install', {
        platform: 'native_prompt',
        outcome: 'installed'
      });
    });

    if (typeof window.matchMedia === 'function') {
      ['(display-mode: standalone)', '(display-mode: fullscreen)', '(display-mode: minimal-ui)'].forEach(query => {
        const mq = window.matchMedia(query);
        if (mq && typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', updateStandaloneUI);
        }
      });
    }

    updateStandaloneUI();

    const isSecureHost =
      window.location &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');
    if (isSecureHost && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const registerSw = () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      };
      if (document.readyState === 'complete') {
        registerSw();
      } else {
        window.addEventListener('load', registerSw, { once: true });
      }
    }
  }

  function applyLanguage(fromUserToggle = false) {
    const lang = isEn() ? 'en' : 'es';
    if (fromUserToggle) {
      trackEvent('language_change', { lang });
    }
    document.documentElement.lang = lang;
    document.title = tr('Math Jump · 1º Primaria a 4º ESO', 'Math Jump · Grades 1 to 10');

    if (els['btn-back-hub']) {
      els['btn-back-hub'].textContent = tr('← Todos los juegos', '← All Games');
      els['btn-back-hub'].setAttribute('aria-label', tr('Volver al catálogo de pgarevalo-games', 'Back to pgarevalo-games hub'));
    }

    if (els['btn-install-app']) {
      els['btn-install-app'].textContent = tr('📲 Instalar como app', '📲 Install as App');
      els['btn-install-app'].setAttribute('aria-label', tr('Crear acceso directo en la pantalla de inicio', 'Add shortcut to home screen'));
    }
    if (els['install-ios-banner']) {
      els['install-ios-banner'].textContent = tr('📲 INSTALAR MATH JUMP', '📲 INSTALL MATH JUMP');
    }
    if (els['install-ios-title']) {
      els['install-ios-title'].textContent = tr('Añade Math Jump a tu pantalla de inicio', 'Add Math Jump to your home screen');
    }
    if (els['install-ios-sub']) {
      els['install-ios-sub'].textContent = tr(
        'Crea un acceso directo para abrir el juego a pantalla completa como una app:',
        'Create a shortcut to open the game full-screen like an app:'
      );
    }
    if (els['install-ios-step1']) {
      els['install-ios-step1'].textContent = tr(
        'Pulsa el botón Compartir (⬆) en la barra del navegador.',
        'Tap the Share button (⬆) in your browser toolbar.'
      );
    }
    if (els['install-ios-step2']) {
      els['install-ios-step2'].textContent = tr(
        'Elige «Añadir a pantalla de inicio» y pulsa «Añadir».',
        'Choose "Add to Home Screen" and tap "Add".'
      );
    }
    if (els['btn-install-ios-close']) {
      els['btn-install-ios-close'].textContent = tr('Entendido', 'Got it');
    }

    if (els['btn-lang-es'] && els['btn-lang-en']) {
      els['btn-lang-es'].classList.toggle('active', lang === 'es');
      els['btn-lang-en'].classList.toggle('active', lang === 'en');
      els['btn-lang-es'].setAttribute('aria-pressed', String(lang === 'es'));
      els['btn-lang-en'].setAttribute('aria-pressed', String(lang === 'en'));
    }

    if (els['mode-selector']) {
      els['mode-selector'].setAttribute('aria-label', tr('Número de jugadores', 'Number of players'));
    }
    els['btn-mode-1p'].textContent = tr('👤 1 Jugador', '👤 1 Player');
    els['btn-mode-2p'].textContent = tr('👥 2 Jugadores (Por turnos)', '👥 2 Players (Turn-based)');

    [0, 1].forEach(pIdx => {
      const n = pIdx + 1;
      if (els[`p${pIdx}-heading`]) els[`p${pIdx}-heading`].textContent = tr(`🎮 Jugador ${n}`, `🎮 Player ${n}`);
      if (els[`p${pIdx}-name`]) {
        const input = els[`p${pIdx}-name`];
        input.placeholder = tr('Nombre...', 'Name...');
        const curVal = input.value.trim();
        if (lang === 'en' && curVal === `Jugador ${n}`) {
          input.value = `Player ${n}`;
        } else if (lang === 'es' && curVal === `Player ${n}`) {
          input.value = `Jugador ${n}`;
        }
      }
      if (els[`p${pIdx}-char-label`]) els[`p${pIdx}-char-label`].textContent = tr('Elige tu personaje:', 'Choose your character:');
      if (els[`p${pIdx}-course-label`]) els[`p${pIdx}-course-label`].textContent = tr('Curso escolar (España):', 'School grade (Spain):');
      if (els[`p${pIdx}-course`]) {
        els[`p${pIdx}-course`].setAttribute('aria-label', tr(`Curso escolar Jugador ${n}`, `School grade Player ${n}`));
      }
      if (els[`p${pIdx}-topics-all`]) els[`p${pIdx}-topics-all`].textContent = tr('Todos', 'All');
      if (els[`p${pIdx}-topics-none`]) els[`p${pIdx}-topics-none`].textContent = tr('Ninguno', 'None');
      if (els[`p${pIdx}-topics-error`]) {
        els[`p${pIdx}-topics-error`].textContent = tr(
          '⚠️ Selecciona al menos un tema para empezar.',
          '⚠️ Select at least one topic to start.'
        );
      }

      if (fromUserToggle) {
        const container = els[`p${pIdx}-topics`];
        const checkedIds = container
          ? Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
          : [];
        const allCount = container ? container.querySelectorAll('input[type="checkbox"]').length : 0;
        populateCourseSelectOptions(pIdx);
        renderTopicsForPlayer(pIdx, setupSelection[pIdx].courseId, checkedIds.length > 0 ? checkedIds : null);
        if (allCount > 0 && checkedIds.length === 0) {
          container.querySelectorAll('input[type="checkbox"]').forEach(cb => { cb.checked = false; });
          updateTopicsCountUI(pIdx);
        }
      }
    });

    if (els['lbl-total-worlds']) els['lbl-total-worlds'].textContent = tr('🏁 Mundos:', '🏁 Worlds:');
    if (els['total-worlds']) {
      els['total-worlds'].setAttribute('aria-label', tr('Número total de mundos (1 a 50)', 'Total number of worlds (1 to 50)'));
      populateWorldsSelector(true);
    }
    if (els['lbl-time-limit']) els['lbl-time-limit'].textContent = tr('⏱️ Tiempo:', '⏱️ Time:');
    populateTimeLimitOptions();

    if (els['controls-hint']) {
      els['controls-hint'].innerHTML = tr(
        '⌨️ Moverse: <strong>Flechas</strong> o <strong>A / D</strong> · Saltar: <strong>Espacio</strong> o <strong>↑</strong> · Test: <strong>Clic</strong> o teclas <strong>A, B, C, D / 1-4</strong>',
        '⌨️ Move: <strong>Arrows</strong> or <strong>A / D</strong> · Jump: <strong>Space</strong> or <strong>↑</strong> · Quiz: <strong>Click</strong> or keys <strong>A, B, C, D / 1-4</strong>'
      );
    }
    els['btn-start-game'].textContent = tr('🚀 ¡EMPEZAR PARTIDA!', '🚀 START GAME!');

    setPlayerCountMode(selectedPlayerCount);

    // HUD y controles en pantalla
    els['btn-mute'].textContent = MathJumpAudio.muted ? tr('🔇 Silencio', '🔇 Muted') : tr('🔊 Sonido', '🔊 Sound');
    els['btn-restart'].textContent = tr('🏠 Menú', '🏠 Menu');
    if (els['touch-controls']) els['touch-controls'].setAttribute('aria-label', tr('Controles en pantalla', 'On-screen controls'));
    if (els['btn-left']) els['btn-left'].setAttribute('aria-label', tr('Izquierda', 'Left'));
    if (els['btn-right']) els['btn-right'].setAttribute('aria-label', tr('Derecha', 'Right'));
    if (els['btn-jump']) {
      els['btn-jump'].setAttribute('aria-label', tr('Saltar', 'Jump'));
      els['btn-jump'].textContent = tr('⬆ SALTAR', '⬆ JUMP');
    }
    if (els['touch-lbl-left']) els['touch-lbl-left'].textContent = tr('Izq', 'Left');
    if (els['touch-lbl-right']) els['touch-lbl-right'].textContent = tr('Der', 'Right');
    if (els['math-timer-track']) els['math-timer-track'].setAttribute('aria-label', tr('Tiempo restante', 'Time remaining'));

    // Pantalla de victoria
    if (els['victory-pill']) els['victory-pill'].textContent = tr('🏆 FIN DEL TORNEO 🏆', '🏆 END OF TOURNAMENT 🏆');
    els['btn-play-again'].textContent = tr('🔄 ¡Jugar Revancha!', '🔄 Play Rematch!');
    els['btn-back-setup'].textContent = tr('⚙️ Cambiar Personajes o Nivel', '⚙️ Change Characters or Level');

    // Actualizar pantallas activas si hay una partida en curso
    if (state.players.length > 0) {
      updateHUD();
      if (state.phase === 'turnReady') {
        renderTurnOverlayText('');
      } else if (state.phase === 'math' && state.currentChallenge) {
        renderMathModalChrome();
        renderMathQuestionContent();
        if (state.currentChallenge.answered) {
          renderMathFeedbackContent();
          renderMathNextButton();
        }
      } else if (state.phase === 'victory') {
        showVictoryScreen(false);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    const savedPrefs = loadSetupPreferences();
    if (savedPrefs && savedPrefs.players) {
      [0, 1].forEach(i => {
        const sp = savedPrefs.players[i];
        if (sp && MathJumpSprites.CHARACTERS[sp.charId]) {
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
    applyLanguage(false);
    bindInputs();
    initPwaSupport();
    requestAnimationFrame(gameLoop);
  });
})();

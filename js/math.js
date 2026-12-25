(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./i18n.js'),
      require('./math-core.js'),
      require('./math-primaria.js'),
      require('./math-eso.js')
    );
  } else {
    root.MathJumpMath = factory(
      root.MathJumpI18n,
      root.MathJumpMathCore,
      root.MathJumpMathPrimaria,
      root.MathJumpMathESO
    );
  }
})(typeof self !== 'undefined' ? self : this, function (I18n, C, Primaria, ESO) {
  'use strict';

  // Catálogo oficial de cursos españoles: 1º Primaria -> 4º ESO
  const COURSES = [
    {
      id: '1p',
      label: '1º Primaria',
      shortLabel: '1º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '6–7 años',
      timeLimit: 30,
      topics: [
        { id: 'p1_sumaSinLlevadas', label: 'Sumas sin llevadas' },
        { id: 'sumaLlevadas', label: 'Sumas con llevadas' },
        { id: 'restaSinLlevadas', label: 'Restas sin llevadas' },
        { id: 'p1_numeracion', label: 'Decenas, unidades y series' },
        { id: 'p1_dobles', label: 'Dobles y cálculo mental' }
      ]
    },
    {
      id: '2p',
      label: '2º Primaria',
      shortLabel: '2º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '7–8 años',
      timeLimit: 30,
      topics: [
        { id: 'p2_suma3cifras', label: 'Sumas con llevadas (3 cifras)' },
        { id: 'p2_restaLlevadas', label: 'Restas con llevadas' },
        { id: 'p2_tablasBasicas', label: 'Tablas (2, 3, 4, 5 y 10)' },
        { id: 'p2_centenas', label: 'Centenas, decenas y unidades' },
        { id: 'p2_dobleMitad', label: 'Doble y mitad' }
      ]
    },
    {
      id: '3p',
      label: '3º Primaria',
      shortLabel: '3º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '8–9 años',
      timeLimit: 30,
      topics: [
        { id: 'p3_sumasRestas', label: 'Sumas y restas (3–4 cifras)' },
        { id: 'p3_tablas', label: 'Tablas (1–10) y × 1 cifra' },
        { id: 'p3_divisionExacta', label: 'Divisiones exactas' },
        { id: 'p3_dobleTriple', label: 'Doble, triple y mitad' },
        { id: 'p3_medidas', label: 'Medidas y tiempo' }
      ]
    },
    {
      id: '4p',
      label: '4º Primaria',
      shortLabel: '4º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '9–10 años',
      timeLimit: 30,
      topics: [
        { id: 'p4_multiplicacion', label: 'Multiplicación (1–2 cifras)' },
        { id: 'p4_division', label: 'División (cociente y resto)' },
        { id: 'p4_fraccionesBasicas', label: 'Fracciones básicas' },
        { id: 'p4_decimalesBasicos', label: 'Decimales (+ y −)' },
        { id: 'p4_geometria', label: 'Perímetros, polígonos y ángulos' }
      ]
    },
    {
      id: '5p',
      label: '5º Primaria',
      shortLabel: '5º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '10–11 años',
      timeLimit: 30,
      topics: [
        { id: 'p5_combinadas', label: 'Operaciones combinadas' },
        { id: 'p5_fracciones', label: 'Fracciones (equivalentes y cantidad)' },
        { id: 'p5_decimales', label: 'Decimales (×, : 10/100/1000)' },
        { id: 'p5_porcentajes', label: 'Porcentajes sencillos' },
        { id: 'p5_areas', label: 'Áreas de figuras planas' }
      ]
    },
    {
      id: '6p',
      label: '6º Primaria',
      shortLabel: '6º Prim.',
      stage: 'primaria',
      stageLabel: 'Educación Primaria',
      ageHint: '11–12 años',
      timeLimit: 30,
      topics: [
        { id: 'mcd', label: 'M.C.D.' },
        { id: 'mcm', label: 'm.c.m.' },
        { id: 'fracciones', label: 'Fracciones (+, −, ×, :)' },
        { id: 'p6_divisibilidad', label: 'Divisibilidad y primos' },
        { id: 'p6_potenciasRaices', label: 'Potencias y raíz cuadrada' },
        { id: 'p6_enteros', label: 'Números enteros básicos' },
        { id: 'p6_proporcionalidad', label: 'Regla de tres y descuentos' }
      ]
    },
    {
      id: '1eso',
      label: '1º ESO',
      shortLabel: '1º ESO',
      stage: 'eso',
      stageLabel: 'Educación Secundaria (ESO)',
      ageHint: '12–13 años',
      timeLimit: 45,
      topics: [
        { id: 'e1_enteros', label: 'Enteros (combinadas)' },
        { id: 'mcd', label: 'M.C.D.' },
        { id: 'mcm', label: 'm.c.m.' },
        { id: 'fracciones', label: 'Fracciones (+, −, ×, :)' },
        { id: 'e1_potenciasRaices', label: 'Potencias y raíces' },
        { id: 'e1_ecuaciones1', label: 'Ecuaciones de 1er grado' },
        { id: 'e1_proporcionalidad', label: 'Porcentajes y proporcionalidad' },
        { id: 'e1_geometria', label: 'Áreas, círculo y Pitágoras' }
      ]
    },
    {
      id: '2eso',
      label: '2º ESO',
      shortLabel: '2º ESO',
      stage: 'eso',
      stageLabel: 'Educación Secundaria (ESO)',
      ageHint: '13–14 años',
      timeLimit: 45,
      topics: [
        { id: 'e2_potenciasNotacion', label: 'Potencias enteras y not. científica' },
        { id: 'e2_polinomios', label: 'Polinomios e identidades notables' },
        { id: 'e2_ecuaciones', label: 'Ecuaciones de 1º y 2º grado' },
        { id: 'e2_sistemas', label: 'Sistemas lineales (2×2)' },
        { id: 'e2_proporcionalidad', label: 'Proporcionalidad inversa' },
        { id: 'e2_pitagorasTales', label: 'Pitágoras, Tales y semejanza' },
        { id: 'e2_funcionesLineales', label: 'Funciones lineales y pendientes' }
      ]
    },
    {
      id: '3eso',
      label: '3º ESO',
      shortLabel: '3º ESO',
      stage: 'eso',
      stageLabel: 'Educación Secundaria (ESO)',
      ageHint: '14–15 años',
      timeLimit: 50,
      topics: [
        { id: 'e3_radicales', label: 'Radicales y exp. fraccionario' },
        { id: 'e3_polinomiosRuffini', label: 'Polinomios, resto y factorización' },
        { id: 'e3_ecuaciones2', label: 'Ecuaciones 2º grado y bicuadradas' },
        { id: 'e3_sistemas', label: 'Sistemas de ecuaciones (2×2)' },
        { id: 'e3_progresiones', label: 'Progresiones aritm. y geom.' },
        { id: 'e3_funciones', label: 'Parábolas y rectas' },
        { id: 'e3_estadisticaProb', label: 'Estadística y probabilidad' }
      ]
    },
    {
      id: '4eso',
      label: '4º ESO',
      shortLabel: '4º ESO',
      stage: 'eso',
      stageLabel: 'Educación Secundaria (ESO)',
      ageHint: '15–16 años',
      timeLimit: 60,
      topics: [
        { id: 'e4_logaritmosRadicales', label: 'Logaritmos, intervalos y racional.' },
        { id: 'e4_polinomiosFracc', label: 'Fracciones algebraicas' },
        { id: 'e4_ecuacionesInecuaciones', label: 'Inecuaciones, exp., log. y radicales' },
        { id: 'e4_trigonometria', label: 'Trigonometría y radianes' },
        { id: 'e4_geometriaAnalitica', label: 'Vectores y geometría analítica' },
        { id: 'e4_funciones', label: 'Dominios y asíntotas' },
        { id: 'e4_combinatoriaProb', label: 'Combinatoria y probabilidad' }
      ]
    }
  ];

  const COURSES_BY_ID = {};
  COURSES.forEach(course => {
    COURSES_BY_ID[course.id] = course;
  });

  const GENERATORS = Object.assign({}, Primaria, ESO);

  function isEnglish() {
    return I18n && typeof I18n.isEn === 'function' ? I18n.isEn() : false;
  }

  function getCourseLabel(courseOrId) {
    const course = typeof courseOrId === 'string' ? getCourse(courseOrId) : courseOrId;
    if (!course) return '';
    if (isEnglish() && I18n && I18n.COURSE_LABELS_EN && I18n.COURSE_LABELS_EN[course.id]) {
      return I18n.COURSE_LABELS_EN[course.id].label;
    }
    return course.label;
  }

  function getCourseShortLabel(courseOrId) {
    const course = typeof courseOrId === 'string' ? getCourse(courseOrId) : courseOrId;
    if (!course) return '';
    if (isEnglish() && I18n && I18n.COURSE_LABELS_EN && I18n.COURSE_LABELS_EN[course.id]) {
      return I18n.COURSE_LABELS_EN[course.id].shortLabel;
    }
    return course.shortLabel;
  }

  function getCourseAgeHint(courseOrId) {
    const course = typeof courseOrId === 'string' ? getCourse(courseOrId) : courseOrId;
    if (!course) return '';
    if (isEnglish() && I18n && I18n.COURSE_LABELS_EN && I18n.COURSE_LABELS_EN[course.id]) {
      return I18n.COURSE_LABELS_EN[course.id].ageHint;
    }
    return course.ageHint;
  }

  function getTopicLabel(topicOrId) {
    const id = typeof topicOrId === 'string' ? topicOrId : (topicOrId && topicOrId.id);
    const fallback = typeof topicOrId === 'object' && topicOrId ? topicOrId.label : id;
    if (isEnglish() && I18n && I18n.TOPIC_LABELS_EN && I18n.TOPIC_LABELS_EN[id]) {
      return I18n.TOPIC_LABELS_EN[id];
    }
    return fallback;
  }

  function getCourse(courseId) {
    return COURSES_BY_ID[courseId] || COURSES_BY_ID['6p'];
  }

  function getCourseTopics(courseId) {
    return getCourse(courseId).topics.slice();
  }

  function resolveCourseId(playerConfig) {
    if (playerConfig && playerConfig.courseId && COURSES_BY_ID[playerConfig.courseId]) {
      return playerConfig.courseId;
    }
    if (playerConfig && playerConfig.ageGroup === '6') {
      return '1p';
    }
    return '6p';
  }

  function computeTierForWorld(worldIndex = 1, totalWorlds = 2, stageRatio = 0, mathCorrect = 0, isCastle = false) {
    const w = Math.max(1, Math.min(50, Number(worldIndex) || 1));
    const total = Math.max(1, Math.min(50, Number(totalWorlds) || 1));
    const clampedRatio = Math.min(1, Math.max(0, Number(stageRatio) || 0));
    const progress = Math.min(1, Math.max(0, ((w - 1) + clampedRatio) / total));

    // En torneos cortos (1-3 mundos) escala de 1 a 4; en 4-10 mundos llega a 5 (Maestro); en 11-50 llega a 6 (Leyenda)
    const maxTier = total <= 3 ? 4 : total <= 10 ? 5 : 6;
    const worldFloor = w >= 35 ? 5 : w >= 20 ? 4 : w >= 10 ? 3 : w >= 4 ? 2 : 1;
    const solvedBoost = Math.min(0.45, (Number(mathCorrect) || 0) * 0.035);
    const castleBoost = isCastle ? 0.45 : 0;

    const rawScore = 1 + progress * (maxTier - 1) + solvedBoost + castleBoost;
    const computed = Math.max(worldFloor, Math.min(maxTier, Math.floor(rawScore + 0.15)));
    return C.clampTier(computed);
  }

  function generateQuestionForPlayer(playerConfig, tier = 1, opts = {}) {
    let topics = (playerConfig && Array.isArray(playerConfig.topics) && playerConfig.topics.length > 0)
      ? playerConfig.topics.filter(t => typeof GENERATORS[t] === 'function')
      : [];

    if (topics.length === 0) {
      const course = getCourse(resolveCourseId(playerConfig));
      topics = course.topics.map(t => t.id).filter(t => typeof GENERATORS[t] === 'function');
    }

    const recent = Array.isArray(opts.recentPrompts) ? opts.recentPrompts : [];
    const safeTier = C.clampTier(tier);
    let question = null;
    let chosenTopic = null;
    let recordedRolls = null;

    const origRandom = Math.random;

    // Reintentar hasta 6 veces para evitar preguntas repetidas consecutivas
    for (let attempt = 0; attempt < 6; attempt++) {
      const topicId = C.pick(topics);
      const rolls = [];
      Math.random = function () {
        const v = origRandom();
        rolls.push(v);
        return v;
      };
      let cand;
      try {
        cand = GENERATORS[topicId](safeTier);
      } finally {
        Math.random = origRandom;
      }
      question = cand;
      chosenTopic = topicId;
      recordedRolls = rolls;
      if (!recent.includes(cand.promptText)) {
        break;
      }
    }

    // Generar la variante espejo en el otro idioma con exactamente los mismos números aleatorios
    if (
      question &&
      chosenTopic &&
      recordedRolls &&
      I18n &&
      typeof I18n.getLang === 'function' &&
      typeof I18n.setLangSilent === 'function'
    ) {
      const curLang = I18n.getLang();
      const otherLang = curLang === 'en' ? 'es' : 'en';
      let rollIdx = 0;
      let altQuestion = null;
      Math.random = function () {
        return rollIdx < recordedRolls.length ? recordedRolls[rollIdx++] : origRandom();
      };
      try {
        I18n.setLangSilent(otherLang);
        altQuestion = GENERATORS[chosenTopic](safeTier);
      } catch (_) {
        altQuestion = null;
      } finally {
        I18n.setLangSilent(curLang);
        Math.random = origRandom;
      }

      if (
        altQuestion &&
        altQuestion.correctIndex === question.correctIndex &&
        Array.isArray(altQuestion.options) &&
        altQuestion.options.length === question.options.length
      ) {
        question.variants = {
          [curLang]: question,
          [otherLang]: altQuestion
        };
      }
    }

    return question;
  }

  return {
    COURSES,
    COURSES_BY_ID,
    GENERATORS,
    getCourse,
    getCourseLabel,
    getCourseShortLabel,
    getCourseAgeHint,
    getTopicLabel,
    getCourseTopics,
    computeTierForWorld,
    gcd: C.gcd,
    lcm: C.lcm,
    simplifyFrac: C.simplifyFrac,
    primeFactorsString: C.primeFactorsString,
    generateSumaLlevadas: Primaria.sumaLlevadas,
    generateRestaSinLlevadas: Primaria.restaSinLlevadas,
    generateMCD: Primaria.mcd,
    generateMCM: Primaria.mcm,
    generateFracciones: Primaria.fracciones,
    generateQuestionForPlayer
  };
});

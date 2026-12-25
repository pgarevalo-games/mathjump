(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MathJumpI18n = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LANG_STORAGE_KEY = 'pgarevalo_games_lang';
  const listeners = new Set();

  function normalizeLang(raw) {
    return String(raw || '').toLowerCase().startsWith('en') ? 'en' : 'es';
  }

  function detectInitialLang() {
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const paramLang = params.get('lang');
        if (paramLang === 'es' || paramLang === 'en') {
          try {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(LANG_STORAGE_KEY, paramLang);
            }
          } catch (_) {}
          return paramLang;
        }
      }
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === 'es' || saved === 'en') return saved;
      }
      if (typeof navigator !== 'undefined') {
        const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
          ? navigator.languages
          : (navigator.language ? [navigator.language] : []);
        for (const l of langs) {
          const low = String(l || '').toLowerCase();
          if (low.startsWith('es')) return 'es';
          if (low.startsWith('en')) return 'en';
        }
        if (langs.length > 0) return 'en';
      }
    } catch (_) {}
    return 'es';
  }

  let currentLang = detectInitialLang();

  function getLang() {
    return currentLang;
  }

  function isEn() {
    return currentLang === 'en';
  }

  function tr(es, en) {
    return currentLang === 'en' ? en : es;
  }

  function setLangSilent(lang) {
    currentLang = normalizeLang(lang);
    return currentLang;
  }

  function setLang(lang) {
    const next = normalizeLang(lang);
    const changed = next !== currentLang;
    currentLang = next;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      }
    } catch (_) {}
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = next;
      }
    } catch (_) {}
    if (changed) {
      listeners.forEach(fn => {
        try { fn(next); } catch (_) {}
      });
    }
    return next;
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // Sincronizar <html lang> al cargar
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = currentLang;
    }
  } catch (_) {}

  const COURSE_LABELS_EN = {
    '1p': { label: 'Grade 1 (1º Primaria)', shortLabel: 'Grade 1', stageLabel: 'Primary School', ageHint: 'ages 6–7' },
    '2p': { label: 'Grade 2 (2º Primaria)', shortLabel: 'Grade 2', stageLabel: 'Primary School', ageHint: 'ages 7–8' },
    '3p': { label: 'Grade 3 (3º Primaria)', shortLabel: 'Grade 3', stageLabel: 'Primary School', ageHint: 'ages 8–9' },
    '4p': { label: 'Grade 4 (4º Primaria)', shortLabel: 'Grade 4', stageLabel: 'Primary School', ageHint: 'ages 9–10' },
    '5p': { label: 'Grade 5 (5º Primaria)', shortLabel: 'Grade 5', stageLabel: 'Primary School', ageHint: 'ages 10–11' },
    '6p': { label: 'Grade 6 (6º Primaria)', shortLabel: 'Grade 6', stageLabel: 'Primary School', ageHint: 'ages 11–12' },
    '1eso': { label: 'Grade 7 (1º ESO)', shortLabel: 'Grade 7', stageLabel: 'Secondary School (ESO)', ageHint: 'ages 12–13' },
    '2eso': { label: 'Grade 8 (2º ESO)', shortLabel: 'Grade 8', stageLabel: 'Secondary School (ESO)', ageHint: 'ages 13–14' },
    '3eso': { label: 'Grade 9 (3º ESO)', shortLabel: 'Grade 9', stageLabel: 'Secondary School (ESO)', ageHint: 'ages 14–15' },
    '4eso': { label: 'Grade 10 (4º ESO)', shortLabel: 'Grade 10', stageLabel: 'Secondary School (ESO)', ageHint: 'ages 15–16' }
  };

  const TOPIC_LABELS_EN = {
    p1_sumaSinLlevadas: 'Addition without carrying',
    sumaLlevadas: 'Addition with carrying',
    restaSinLlevadas: 'Subtraction without borrowing',
    p1_numeracion: 'Tens, ones & number sequences',
    p1_dobles: 'Doubles & mental math',

    p2_suma3cifras: '3-digit addition with carrying',
    p2_restaLlevadas: 'Subtraction with borrowing',
    p2_tablasBasicas: 'Times tables (2, 3, 4, 5 & 10)',
    p2_centenas: 'Hundreds, tens & ones',
    p2_dobleMitad: 'Double & half',

    p3_sumasRestas: 'Addition & subtraction (3–4 digits)',
    p3_tablas: 'Times tables (1–10) & × 1 digit',
    p3_divisionExacta: 'Exact division',
    p3_dobleTriple: 'Double, triple & half',
    p3_medidas: 'Units & time',

    p4_multiplicacion: 'Multiplication (1–2 digits)',
    p4_division: 'Division (quotient & remainder)',
    p4_fraccionesBasicas: 'Basic fractions',
    p4_decimalesBasicos: 'Decimals (+ & −)',
    p4_geometria: 'Perimeters, polygons & angles',

    p5_combinadas: 'Order of operations',
    p5_fracciones: 'Fractions (equivalents & quantities)',
    p5_decimales: 'Decimals (×, ÷ 10/100/1000)',
    p5_porcentajes: 'Simple percentages',
    p5_areas: 'Areas of 2D shapes',

    mcd: 'G.C.D.',
    mcm: 'L.C.M.',
    fracciones: 'Fractions (+, −, ×, ÷)',
    p6_divisibilidad: 'Divisibility & prime numbers',
    p6_potenciasRaices: 'Powers & square roots',
    p6_enteros: 'Basic integers',
    p6_proporcionalidad: 'Rule of three & discounts',

    e1_enteros: 'Integers (combined ops)',
    e1_potenciasRaices: 'Powers & roots',
    e1_ecuaciones1: 'Linear equations',
    e1_proporcionalidad: 'Percentages & proportionality',
    e1_geometria: 'Areas, circles & Pythagoras',

    e2_potenciasNotacion: 'Integer powers & scientific notation',
    e2_polinomios: 'Polynomials & algebraic identities',
    e2_ecuaciones: 'Linear & quadratic equations',
    e2_sistemas: 'Linear systems (2×2)',
    e2_proporcionalidad: 'Inverse proportionality',
    e2_pitagorasTales: 'Pythagoras, Thales & similarity',
    e2_funcionesLineales: 'Linear functions & slopes',

    e3_radicales: 'Radicals & fractional exponents',
    e3_polinomiosRuffini: 'Polynomials, remainder & factoring',
    e3_ecuaciones2: 'Quadratic & biquadratic equations',
    e3_sistemas: 'Systems of equations (2×2)',
    e3_progresiones: 'Arithmetic & geometric sequences',
    e3_funciones: 'Parabolas & lines',
    e3_estadisticaProb: 'Statistics & probability',

    e4_logaritmosRadicales: 'Logarithms, intervals & rationalizing',
    e4_polinomiosFracc: 'Algebraic fractions',
    e4_ecuacionesInecuaciones: 'Inequalities, exp., log. & radical eq.',
    e4_trigonometria: 'Trigonometry & radians',
    e4_geometriaAnalitica: 'Vectors & analytic geometry',
    e4_funciones: 'Domains & asymptotes',
    e4_combinatoriaProb: 'Combinatorics & probability'
  };

  return {
    LANG_STORAGE_KEY,
    getLang,
    setLang,
    setLangSilent,
    isEn,
    tr,
    onChange,
    COURSE_LABELS_EN,
    TOPIC_LABELS_EN
  };
});

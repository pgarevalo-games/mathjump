(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./math-core.js'));
  } else {
    root.MarioMathPrimaria = factory(root.MarioMathCore);
  }
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  const {
    randInt, pick, clampTier, tierLabel, shuffle,
    gcd, lcm, simplifyFrac, fracToText, toSuperscript, primeFactorsString, isPrime,
    fmtNum, fracHTML, rawFracHTML, sqrtHTML, verticalCalcHTML,
    buildNumericOptions, buildDecimalOptions, buildFractionOptions, buildChoiceOptions
  } = C;

  // =========================================================================
  // 1º PRIMARIA
  // =========================================================================

  function generateP1SumaSinLlevadas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b;
    if (tier === 1) {
      a = randInt(2, 7);
      b = randInt(1, 9 - a);
    } else if (tier === 2) {
      const u1 = randInt(1, 7);
      const u2 = randInt(1, 9 - u1);
      a = 10 + u1;
      b = u2;
    } else if (tier === 3) {
      const d1 = randInt(2, 5);
      const u1 = randInt(1, 7);
      const u2 = randInt(1, 9 - u1);
      a = d1 * 10 + u1;
      b = u2;
    } else {
      const d1 = randInt(1, 5);
      const d2 = randInt(1, 9 - d1);
      const u1 = randInt(1, 7);
      const u2 = randInt(1, 9 - u1);
      a = d1 * 10 + u1;
      b = d2 * 10 + u2;
    }
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, shuffle([
      ans + 1, ans - 1, ans + 2, ans + 10, Math.max(1, ans - 10)
    ]), 1);

    return {
      category: 'p1_sumaSinLlevadas',
      tier,
      badge: `Sumas sin llevadas · ${tierLabel(tier)}`,
      title: '¡Resuelve esta suma!',
      promptHTML: tier === 1
        ? `<div class="expr-box">${a} <span class="op-sym">+</span> ${b} = ?</div>`
        : verticalCalcHTML(a, b, '+'),
      promptText: `${a} + ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${a} + ${b} = ${ans} (sumamos unidades con unidades y decenas con decenas, sin llevar ninguna).`
    };
  }

  // Sumas con llevadas (2 cifras, original 6 años)
  function generateSumaLlevadas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let d1, d2, u1, u2;

    if (tier === 1) {
      d1 = 1;
      d2 = 0;
      u1 = randInt(4, 9);
      u2 = randInt(Math.max(2, 10 - u1), 7);
    } else if (tier === 2) {
      d1 = randInt(2, 5);
      d2 = 0;
      u1 = randInt(3, 9);
      u2 = randInt(Math.max(2, 10 - u1), 9);
    } else if (tier === 3) {
      d1 = randInt(1, 3);
      d2 = randInt(1, 3);
      u1 = randInt(3, 9);
      u2 = randInt(Math.max(2, 10 - u1), 9);
    } else if (tier === 4) {
      d1 = randInt(3, 5);
      d2 = randInt(2, 8 - d1);
      u1 = randInt(4, 9);
      u2 = randInt(Math.max(3, 10 - u1), 9);
    } else if (tier === 5) {
      d1 = randInt(4, 6);
      d2 = randInt(2, 8 - d1);
      u1 = randInt(5, 9);
      u2 = randInt(Math.max(4, 10 - u1), 9);
    } else {
      // Tier 6 Leyenda: llevada que alcanza o supera las 9 decenas
      d1 = randInt(5, 8);
      d2 = randInt(3, 6);
      u1 = randInt(5, 9);
      u2 = randInt(Math.max(4, 10 - u1), 9);
    }

    const a = d1 * 10 + u1;
    const b = d2 * 10 + u2;
    const ans = a + b;
    const unitSum = u1 + u2;
    const unitDigit = unitSum % 10;
    const decSum = d1 + d2 + 1;

    const candidates = shuffle([
      ans + 1,
      ans - 1,
      ans + 10,
      decSum * 10 + ((unitDigit + 2) % 10),
      Math.max(10, a + u2 - 10)
    ]);
    candidates.unshift(ans - 10);

    const { options, correctIndex } = buildNumericOptions(ans, candidates, 10);

    return {
      category: 'sumaLlevadas',
      tier,
      badge: `Sumas con llevadas · ${tierLabel(tier)}`,
      title: '¡Resuelve esta suma con llevada!',
      promptHTML: verticalCalcHTML(a, b, '+'),
      promptText: `${a} + ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `Unidades: ${u1} + ${u2} = ${unitSum} (ponemos ${unitDigit} y nos llevamos 1). Decenas: ${d1}${d2 > 0 ? ' + ' + d2 : ''} + 1 = ${decSum} → ${ans}.`
    };
  }

  // Restas sin llevadas (original 6 años)
  function generateRestaSinLlevadas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let d1, u1, d2, u2, a, b;

    do {
      if (tier === 1) {
        d1 = 1;
        d2 = 0;
        u1 = randInt(3, 9);
        u2 = randInt(1, u1 - 1);
      } else if (tier === 2) {
        d1 = randInt(2, 4);
        d2 = Math.random() < 0.35 ? 0 : randInt(1, d1 - 1);
        u1 = randInt(2, 9);
        u2 = randInt(1, u1);
      } else if (tier === 3) {
        d1 = randInt(5, 7);
        d2 = randInt(2, d1 - 1);
        u1 = randInt(2, 9);
        u2 = randInt(0, u1);
      } else {
        d1 = randInt(7, 9);
        d2 = randInt(3, d1 - 1);
        u1 = randInt(3, 9);
        u2 = randInt(1, u1 - 1);
      }
      a = d1 * 10 + u1;
      b = d2 * 10 + u2;
    } while (b <= 0 || a <= b);

    const ans = a - b;
    const candidates = shuffle([
      ans + 1,
      ans - 1,
      ans + 10,
      ans - 10,
      (d1 - d2) * 10 + Math.min(9, u1 + u2),
      Math.min(99, a + b)
    ]);

    const { options, correctIndex } = buildNumericOptions(ans, candidates, 0);

    return {
      category: 'restaSinLlevadas',
      tier,
      badge: `Restas sin llevadas · ${tierLabel(tier)}`,
      title: '¡Resuelve esta resta!',
      promptHTML: verticalCalcHTML(a, b, '−'),
      promptText: `${a} - ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `Unidades: ${u1} − ${u2} = ${u1 - u2}. Decenas: ${d1}${d2 > 0 ? ' − ' + d2 : ''} = ${d1 - d2} → ${ans}.`
    };
  }

  function generateP1Numeracion(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = tier === 1 ? pick(['du', 'neighbor']) : pick(['du', 'series', 'neighbor']);

    if (mode === 'du') {
      const maxD = tier === 1 ? 3 : tier === 2 ? 6 : 9;
      const d = randInt(1, maxD);
      const u = randInt(0, 9);
      const ans = d * 10 + u;
      const swapped = u * 10 + d;
      const { options, correctIndex } = buildNumericOptions(ans, [
        swapped, ans + 10, ans - 10, d + u, ans + 1
      ], 1);
      return {
        category: 'p1_numeracion',
        tier,
        badge: `Numeración (0–99) · ${tierLabel(tier)}`,
        title: '¿Qué número se forma?',
        promptHTML: `<div class="expr-box"><span class="dec-val">${d} D</span> y <span class="uni-val">${u} U</span></div>`,
        promptText: `${d} D y ${u} U`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `${d} decenas son ${d * 10} y ${u} unidades son ${u}: ${d * 10} + ${u} = ${ans}.`
      };
    }

    if (mode === 'neighbor') {
      const maxN = tier === 1 ? 25 : tier === 2 ? 55 : 95;
      const n = randInt(10, maxN);
      const askAfter = Math.random() < 0.5;
      const ans = askAfter ? n + 1 : n - 1;
      const { options, correctIndex } = buildNumericOptions(ans, [
        askAfter ? n - 1 : n + 1, n + 10, n - 10, ans + 2
      ], 0);
      return {
        category: 'p1_numeracion',
        tier,
        badge: `Numeración (0–99) · ${tierLabel(tier)}`,
        title: askAfter ? '¿Qué número va DESPUÉS?' : '¿Qué número va ANTES?',
        promptHTML: `<div class="expr-box">${askAfter ? `${n} → <span class="op-sym">?</span>` : `<span class="op-sym">?</span> → ${n}`}</div>`,
        promptText: askAfter ? `Posterior a ${n}` : `Anterior a ${n}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: askAfter ? `El número posterior a ${n} es ${n} + 1 = ${ans}.` : `El número anterior a ${n} es ${n} − 1 = ${ans}.`
      };
    }

    // Series numéricas
    const step = tier <= 2 ? pick([2, 5, 10]) : pick([2, 3, 4, 5, 10]);
    const start = randInt(2, Math.max(4, 60 - step * 4));
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + step, ans - 1, ans + 1, seq[3] + 1, ans + 2
    ], 1);
    return {
      category: 'p1_numeracion',
      tier,
      badge: `Series numéricas · ${tierLabel(tier)}`,
      title: '¿Qué número sigue en la serie?',
      promptHTML: `<div class="expr-box expr-sm">${seq.join(', ')}, <span class="op-sym">?</span></div>`,
      promptText: `${seq.join(', ')}, ?`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `La serie suma +${step} cada vez: ${seq[3]} + ${step} = ${ans}.`
    };
  }

  function generateP1Dobles(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (tier >= 2 && Math.random() < 0.45) {
      // Complemento a 10 o sumar/restar 10
      if (tier === 2) {
        const a = randInt(1, 9);
        const ans = 10 - a;
        const { options, correctIndex } = buildNumericOptions(ans, [ans + 1, ans - 1, ans + 2, 10 + a], 0);
        return {
          category: 'p1_dobles',
          tier,
          badge: `Cálculo mental · ${tierLabel(tier)}`,
          title: '¿Cuánto falta para llegar a 10?',
          promptHTML: `<div class="expr-box">${a} <span class="op-sym">+</span> ? = 10</div>`,
          promptText: `${a} + ? = 10`,
          options,
          correctIndex,
          correctText: String(ans),
          explanation: `10 − ${a} = ${ans}, porque ${a} + ${ans} = 10.`
        };
      } else {
        const a = randInt(15, 79);
        const add = Math.random() < 0.5;
        const ans = add ? a + 10 : a - 10;
        const { options, correctIndex } = buildNumericOptions(ans, [
          add ? a - 10 : a + 10, a + 1, a - 1, ans + 10
        ], 1);
        return {
          category: 'p1_dobles',
          tier,
          badge: `Cálculo mental · ${tierLabel(tier)}`,
          title: 'Calcula mentalmente:',
          promptHTML: `<div class="expr-box">${a} <span class="op-sym">${add ? '+' : '−'}</span> 10 = ?</div>`,
          promptText: `${a} ${add ? '+' : '-'} 10`,
          options,
          correctIndex,
          correctText: String(ans),
          explanation: `${add ? 'Sumar' : 'Restar'} 10 solo cambia la decena en 1: ${a} ${add ? '+' : '−'} 10 = ${ans}.`
        };
      }
    }

    const ranges = { 1: [2, 5], 2: [6, 10], 3: [11, 16], 4: [17, 25], 5: [26, 38], 6: [39, 49] };
    const [mn, mx] = ranges[tier];
    const n = randInt(mn, mx);
    const ans = n * 2;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + 2, ans - 2, n + 2, ans + 1, ans - 1
    ], 2);

    return {
      category: 'p1_dobles',
      tier,
      badge: `Dobles · ${tierLabel(tier)}`,
      title: '¿Cuál es el DOBLE de este número?',
      promptHTML: `<div class="expr-box">Doble de ${n}</div>`,
      promptText: `Doble de ${n}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `El doble de ${n} es ${n} + ${n} = ${ans}.`
    };
  }

  // =========================================================================
  // 2º PRIMARIA
  // =========================================================================

  function generateP2Suma3Cifras(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b;
    if (tier === 1) {
      a = randInt(55, 89);
      b = randInt(25, 68);
    } else if (tier === 2) {
      a = randInt(124, 389);
      b = randInt(27, 89);
    } else if (tier === 3) {
      a = randInt(145, 486);
      b = randInt(125, 395);
    } else {
      const u1 = randInt(5, 9), u2 = randInt(10 - u1, 9);
      const d1 = randInt(5, 9), d2 = randInt(10 - d1, 9);
      const c1 = randInt(2, 5), c2 = randInt(1, 8 - c1);
      a = c1 * 100 + d1 * 10 + u1;
      b = c2 * 100 + d2 * 10 + u2;
    }
    const ans = a + b;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans - 10, ans - 100, ans + 10, ans + 1, ans - 1
    ], 10);

    return {
      category: 'p2_suma3cifras',
      tier,
      badge: `Sumas hasta 3 cifras · ${tierLabel(tier)}`,
      title: '¡Resuelve esta suma!',
      promptHTML: verticalCalcHTML(a, b, '+', tier === 1 ? 2 : 3),
      promptText: `${a} + ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `Sumando unidades, decenas y centenas con sus llevadas: ${a} + ${b} = ${ans}.`
    };
  }

  function generateP2RestaLlevadas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b;
    if (tier === 1) {
      const d1 = randInt(2, 5);
      const u1 = randInt(0, 6);
      const u2 = randInt(u1 + 1, 9);
      a = d1 * 10 + u1;
      b = u2;
    } else if (tier === 2) {
      const d1 = randInt(4, 8);
      const d2 = randInt(1, d1 - 1);
      const u1 = randInt(0, 6);
      const u2 = randInt(u1 + 1, 9);
      a = d1 * 10 + u1;
      b = d2 * 10 + u2;
    } else if (tier === 3) {
      const c1 = randInt(2, 5);
      const d1 = randInt(1, 6);
      const u1 = randInt(0, 5);
      const u2 = randInt(u1 + 1, 9);
      a = c1 * 100 + d1 * 10 + u1;
      b = randInt(1, 5) * 10 + u2;
    } else {
      const c1 = randInt(4, 8);
      const c2 = randInt(1, c1 - 2);
      const d1 = randInt(1, 5);
      const d2 = randInt(d1 + 1, 8);
      const u1 = randInt(0, 5);
      const u2 = randInt(u1 + 1, 9);
      a = c1 * 100 + d1 * 10 + u1;
      b = c2 * 100 + d2 * 10 + u2;
    }
    const ans = a - b;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + 10, ans - 10, ans + 100, ans + 2, ans - 2
    ], 1);

    return {
      category: 'p2_restaLlevadas',
      tier,
      badge: `Restas con llevadas · ${tierLabel(tier)}`,
      title: '¡Resuelve esta resta con llevada!',
      promptHTML: verticalCalcHTML(a, b, '−', tier >= 3 ? 3 : 2),
      promptText: `${a} - ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `Al llevar 1 decena a las unidades (y centenas si hace falta): ${a} − ${b} = ${ans}.`
    };
  }

  function generateP2TablasBasicas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const tablesByTier = {
      1: [2, 10],
      2: [2, 5, 10],
      3: [3, 4, 5],
      4: [2, 3, 4, 5, 10],
      5: [3, 4, 5, 6],
      6: [3, 4, 5, 6, 7]
    };
    const t = pick(tablesByTier[tier]);
    const k = randInt(tier === 1 ? 2 : 3, tier <= 2 ? 8 : 10);
    const ans = t * k;
    const { options, correctIndex } = buildNumericOptions(ans, [
      t * (k + 1), t * Math.max(1, k - 1), (t + 1) * k, t + k, ans + 2
    ], 2);

    return {
      category: 'p2_tablasBasicas',
      tier,
      badge: `Tablas (2,3,4,5,10) · ${tierLabel(tier)}`,
      title: '¡Calcula esta multiplicación!',
      promptHTML: `<div class="expr-box">${t} <span class="op-sym">×</span> ${k} = ?</div>`,
      promptText: `${t} × ${k}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `En la tabla del ${t}: ${t} × ${k} = ${ans}.`
    };
  }

  function generateP2Centenas(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (tier >= 3 && Math.random() < 0.45) {
      // Valor de una cifra en un número de 3 cifras
      const c = randInt(1, 9);
      let d = randInt(1, 9);
      let u = randInt(1, 9);
      while (d === c) d = (d % 9) + 1;
      while (u === c || u === d) u = (u % 9) + 1;
      const n = c * 100 + d * 10 + u;
      const askPos = pick(['c', 'd']);
      const digit = askPos === 'c' ? c : d;
      const ans = askPos === 'c' ? c * 100 : d * 10;
      const { options, correctIndex } = buildNumericOptions(ans, [
        digit, digit * 10, digit * 100, askPos === 'c' ? d * 100 : c * 10
      ], 1);
      return {
        category: 'p2_centenas',
        tier,
        badge: `Centenas y valor · ${tierLabel(tier)}`,
        title: `¿Cuántas unidades vale la cifra ${digit} en ${n}?`,
        promptHTML: `<div class="expr-box">Número <span class="op-sym">${n}</span> → cifra ${digit}</div>`,
        promptText: `Valor del ${digit} en ${n}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `En ${n}, el ${digit} está en las ${askPos === 'c' ? 'centenas' : 'decenas'}, así que vale ${ans} unidades.`
      };
    }

    const c = randInt(1, tier === 1 ? 4 : 9);
    const d = randInt(0, 9);
    const u = randInt(0, 9);
    const ans = c * 100 + d * 10 + u;
    const { options, correctIndex } = buildNumericOptions(ans, [
      c * 100 + u * 10 + d,
      d * 100 + c * 10 + u,
      ans + 10,
      ans + 100,
      c + d + u
    ], 10);
    return {
      category: 'p2_centenas',
      tier,
      badge: `Centenas (0–999) · ${tierLabel(tier)}`,
      title: '¿Qué número se forma?',
      promptHTML: `<div class="expr-box expr-sm"><span class="cen-val">${c} C</span> + <span class="dec-val">${d} D</span> + <span class="uni-val">${u} U</span></div>`,
      promptText: `${c} C + ${d} D + ${u} U`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${c} × 100 + ${d} × 10 + ${u} = ${c * 100} + ${d * 10} + ${u} = ${ans}.`
    };
  }

  function generateP2DobleMitad(rawTier = 1) {
    const tier = clampTier(rawTier);
    const askHalf = Math.random() < 0.5;
    if (askHalf) {
      const halfRanges = { 1: [3, 10], 2: [11, 22], 3: [23, 45], 4: [46, 95], 5: [96, 180], 6: [185, 340] };
      const [mn, mx] = halfRanges[tier];
      const ans = randInt(mn, mx);
      const n = ans * 2;
      const { options, correctIndex } = buildNumericOptions(ans, [
        ans + 2, ans - 2, ans + 1, ans - 1, n + 2
      ], 1);
      return {
        category: 'p2_dobleMitad',
        tier,
        badge: `Doble y mitad · ${tierLabel(tier)}`,
        title: 'Calcula la MITAD:',
        promptHTML: `<div class="expr-box">Mitad de ${n}</div>`,
        promptText: `Mitad de ${n}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `La mitad de ${n} es ${n} : 2 = ${ans} (porque ${ans} + ${ans} = ${n}).`
      };
    }

    const dblRanges = { 1: [4, 12], 2: [13, 25], 3: [26, 50], 4: [51, 120], 5: [125, 240], 6: [245, 450] };
    const [mn, mx] = dblRanges[tier];
    const n = randInt(mn, mx);
    const ans = n * 2;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + 2, ans - 2, ans + 10, ans - 10, n + 2
    ], 2);
    return {
      category: 'p2_dobleMitad',
      tier,
      badge: `Doble y mitad · ${tierLabel(tier)}`,
      title: 'Calcula el DOBLE:',
      promptHTML: `<div class="expr-box">Doble de ${n}</div>`,
      promptText: `Doble de ${n}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `El doble de ${n} es ${n} × 2 = ${ans}.`
    };
  }

  // =========================================================================
  // 3º PRIMARIA
  // =========================================================================

  function generateP3SumasRestas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const isAdd = tier === 1 || tier === 3 || (tier === 4 && Math.random() < 0.4);
    let a, b;
    if (tier <= 2) {
      a = randInt(320, 895);
      b = isAdd ? randInt(145, 585) : randInt(128, a - 45);
    } else {
      a = randInt(1250, 5890);
      b = isAdd ? randInt(1140, 3950) : randInt(480, a - 250);
    }
    const ans = isAdd ? a + b : a - b;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + 10, ans - 10, ans + 100, ans - 100, ans + 2
    ], 1);

    return {
      category: 'p3_sumasRestas',
      tier,
      badge: `Sumas y restas · ${tierLabel(tier)}`,
      title: isAdd ? '¡Resuelve esta suma!' : '¡Resuelve esta resta!',
      promptHTML: verticalCalcHTML(a, b, isAdd ? '+' : '−', tier >= 3 ? 4 : 3),
      promptText: `${a} ${isAdd ? '+' : '-'} ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${a} ${isAdd ? '+' : '−'} ${b} = ${ans}.`
    };
  }

  function generateP3Tablas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b;
    if (tier === 1) {
      a = randInt(2, 6);
      b = randInt(3, 9);
    } else if (tier === 2) {
      a = randInt(6, 9);
      b = randInt(4, 9);
    } else if (tier === 3) {
      a = randInt(12, 39);
      b = randInt(2, 5);
    } else if (tier === 4) {
      a = randInt(24, 145);
      b = randInt(3, 8);
    } else if (tier === 5) {
      a = randInt(125, 345);
      b = randInt(4, 8);
    } else {
      a = randInt(235, 685);
      b = randInt(6, 9);
    }
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + a, ans - a, ans + b, ans + 10, ans - 10
    ], 2);

    return {
      category: 'p3_tablas',
      tier,
      badge: `Multiplicación · ${tierLabel(tier)}`,
      title: 'Calcula el producto:',
      promptHTML: `<div class="expr-box">${a} <span class="op-sym">×</span> ${b} = ?</div>`,
      promptText: `${a} × ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${a} × ${b} = ${ans}.`
    };
  }

  function generateP3DivisionExacta(rawTier = 1) {
    const tier = clampTier(rawTier);
    let d, q;
    if (tier === 1) {
      d = randInt(2, 5);
      q = randInt(2, 7);
    } else if (tier === 2) {
      d = randInt(3, 8);
      q = randInt(4, 9);
    } else if (tier === 3) {
      d = randInt(4, 9);
      q = randInt(6, 12);
    } else {
      d = randInt(3, 9);
      q = randInt(12, 25);
    }
    const dividend = d * q;
    const { options, correctIndex } = buildNumericOptions(q, [
      q + 1, q - 1, q + 2, q - 2, d
    ], 1);

    return {
      category: 'p3_divisionExacta',
      tier,
      badge: `Divisiones exactas · ${tierLabel(tier)}`,
      title: 'Calcula el cociente exacto:',
      promptHTML: `<div class="expr-box">${dividend} <span class="op-sym">:</span> ${d} = ?</div>`,
      promptText: `${dividend} : ${d}`,
      options,
      correctIndex,
      correctText: String(q),
      explanation: `${dividend} : ${d} = ${q}, porque ${d} × ${q} = ${dividend}.`
    };
  }

  function generateP3DobleTriple(rawTier = 1) {
    const tier = clampTier(rawTier);
    const kind = pick(['doble', 'triple', 'mitad']);
    let n, ans, label, expl;

    if (kind === 'triple') {
      const ranges = { 1: [3, 10], 2: [11, 22], 3: [23, 45], 4: [46, 95], 5: [96, 180], 6: [185, 320] };
      n = randInt(...ranges[tier]);
      ans = n * 3;
      label = `Triple de ${n}`;
      expl = `El triple de ${n} es ${n} × 3 = ${ans}.`;
    } else if (kind === 'doble') {
      const ranges = { 1: [12, 25], 2: [26, 55], 3: [56, 110], 4: [115, 240], 5: [245, 420], 6: [425, 850] };
      n = randInt(...ranges[tier]);
      ans = n * 2;
      label = `Doble de ${n}`;
      expl = `El doble de ${n} es ${n} × 2 = ${ans}.`;
    } else {
      const ranges = { 1: [10, 24], 2: [25, 55], 3: [56, 110], 4: [115, 220], 5: [225, 420], 6: [425, 840] };
      ans = randInt(...ranges[tier]);
      n = ans * 2;
      label = `Mitad de ${n}`;
      expl = `La mitad de ${n} es ${n} : 2 = ${ans}.`;
    }

    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + n, Math.max(1, ans - n), ans + 2, ans - 2, ans + 10
    ], 1);

    return {
      category: 'p3_dobleTriple',
      tier,
      badge: `Doble, triple y mitad · ${tierLabel(tier)}`,
      title: 'Calcula:',
      promptHTML: `<div class="expr-box">${label}</div>`,
      promptText: label,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: expl
    };
  }

  function generateP3Medidas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const kind = pick(['len', 'mass', 'time', 'cap']);
    let prompt, ans, unit, expl, cands;

    if (kind === 'len') {
      if (tier <= 2) {
        const m = randInt(2, 9);
        const cm = tier === 1 ? 0 : randInt(1, 9) * 5;
        ans = m * 100 + cm;
        unit = 'cm';
        prompt = cm === 0 ? `${m} m = ? cm` : `${m} m y ${cm} cm = ? cm`;
        expl = `1 m = 100 cm → ${m} × 100${cm ? ` + ${cm}` : ''} = ${ans} cm.`;
        cands = [m * 10 + cm, m * 1000 + cm, ans + 10, ans + 100];
      } else {
        const km = randInt(1, 6);
        const extra = tier === 3 ? 0 : pick([250, 500, 750]);
        ans = km * 1000 + extra;
        unit = 'm';
        prompt = extra === 0 ? `${km} km = ? m` : `${km} km y ${extra} m = ? m`;
        expl = `1 km = 1000 m → ${km} × 1000${extra ? ` + ${extra}` : ''} = ${ans} m.`;
        cands = [km * 100 + extra, ans + 100, ans + 500, ans - 100];
      }
    } else if (kind === 'mass') {
      const kg = randInt(1, tier <= 2 ? 5 : 8);
      const g = tier <= 2 ? 0 : pick([250, 500, 750]);
      ans = kg * 1000 + g;
      unit = 'g';
      prompt = g === 0 ? `${kg} kg = ? g` : `${kg} kg y ${g} g = ? g`;
      expl = `1 kg = 1000 g → ${kg} × 1000${g ? ` + ${g}` : ''} = ${ans} g.`;
      cands = [kg * 100 + g, ans + 500, ans + 100, Math.max(100, ans - 500)];
    } else if (kind === 'cap') {
      const l = randInt(1, tier <= 2 ? 6 : 9);
      const extra = tier <= 2 ? 0 : pick([250, 500]);
      ans = l * 1000 + extra;
      unit = 'mL';
      prompt = extra === 0 ? `${l} L = ? mL` : `${l} L y ${extra} mL = ? mL`;
      expl = `1 L = 1000 mL → ${l} × 1000${extra ? ` + ${extra}` : ''} = ${ans} mL.`;
      cands = [l * 100 + extra, ans + 500, ans + 100, Math.max(100, ans - 250)];
    } else {
      const h = randInt(1, tier <= 2 ? 3 : 5);
      const mins = tier === 1 ? 0 : pick([15, 20, 30, 45]);
      ans = h * 60 + mins;
      unit = 'min';
      prompt = mins === 0 ? `${h} horas = ? min` : `${h} h y ${mins} min = ? min`;
      expl = `1 hora = 60 min → ${h} × 60${mins ? ` + ${mins}` : ''} = ${ans} min.`;
      cands = [h * 100 + mins, ans + 15, ans + 30, ans - 10];
    }

    const numRes = buildNumericOptions(ans, cands, 1);
    const options = numRes.options.map(o => ({
      ...o,
      html: `${o.text} ${unit}`,
      text: `${o.text} ${unit}`
    }));

    return {
      category: 'p3_medidas',
      tier,
      badge: `Medidas y tiempo · ${tierLabel(tier)}`,
      title: 'Convierte la unidad de medida:',
      promptHTML: `<div class="expr-box expr-sm">${prompt}</div>`,
      promptText: prompt,
      options,
      correctIndex: numRes.correctIndex,
      correctText: `${ans} ${unit}`,
      explanation: expl
    };
  }

  // =========================================================================
  // 4º PRIMARIA
  // =========================================================================

  function generateP4Multiplicacion(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b;
    if (tier === 1) {
      a = randInt(23, 89);
      b = randInt(3, 8);
    } else if (tier === 2) {
      a = randInt(112, 425);
      b = randInt(3, 7);
    } else if (tier === 3) {
      a = randInt(18, 48);
      b = pick([10, 11, 12, 15, 20, 30]);
    } else if (tier === 4) {
      a = randInt(16, 45);
      b = randInt(12, 28);
    } else if (tier === 5) {
      a = randInt(28, 68);
      b = randInt(18, 36);
    } else {
      a = randInt(42, 89);
      b = randInt(24, 54);
    }
    const ans = a * b;
    const { options, correctIndex } = buildNumericOptions(ans, [
      ans + a, ans - a, ans + b, ans + 10, ans + 100
    ], 10);

    return {
      category: 'p4_multiplicacion',
      tier,
      badge: `Multiplicación · ${tierLabel(tier)}`,
      title: 'Resuelve la multiplicación:',
      promptHTML: `<div class="expr-box">${a} <span class="op-sym">×</span> ${b} = ?</div>`,
      promptText: `${a} × ${b}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${a} × ${b} = ${ans}.`
    };
  }

  function generateP4Division(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (tier === 1) {
      const d = randInt(3, 9);
      const q = randInt(8, 19);
      const D = d * q;
      const { options, correctIndex } = buildNumericOptions(q, [q + 1, q - 1, q + 2, q + 3], 1);
      return {
        category: 'p4_division',
        tier,
        badge: `División · ${tierLabel(tier)}`,
        title: 'Calcula el cociente:',
        promptHTML: `<div class="expr-box">${D} <span class="op-sym">:</span> ${d} = ?</div>`,
        promptText: `${D} : ${d}`,
        options,
        correctIndex,
        correctText: String(q),
        explanation: `${D} : ${d} = ${q} (división exacta, resto 0).`
      };
    }

    if (tier === 2) {
      const d = randInt(3, 8);
      const q = randInt(4, 12);
      const r = randInt(1, d - 1);
      const D = d * q + r;
      const { options, correctIndex } = buildNumericOptions(r, [0, r + 1, Math.max(0, r - 1), d - r, d], 0);
      return {
        category: 'p4_division',
        tier,
        badge: `Resto de división · ${tierLabel(tier)}`,
        title: '¿Cuál es el RESTO de esta división?',
        promptHTML: `<div class="expr-box">${D} <span class="op-sym">:</span> ${d}</div>`,
        promptText: `Resto de ${D} : ${d}`,
        options,
        correctIndex,
        correctText: String(r),
        explanation: `${d} × ${q} = ${d * q}; faltan ${D} − ${d * q} = ${r} → cociente ${q}, resto ${r}.`
      };
    }

    if (tier === 4 && Math.random() < 0.5) {
      // Prueba de la división: hallar el dividendo
      const d = randInt(4, 9);
      const q = randInt(7, 18);
      const r = randInt(1, d - 1);
      const D = d * q + r;
      const { options, correctIndex } = buildNumericOptions(D, [
        d * q, d * q - r, d * (q + 1) + r, d * q + d
      ], 1);
      return {
        category: 'p4_division',
        tier,
        badge: `Prueba de la división · ${tierLabel(tier)}`,
        title: 'Halla el DIVIDENDO (D = d × c + r):',
        promptHTML: `<div class="expr-box expr-sm">d = ${d}, c = ${q}, r = ${r}</div>`,
        promptText: `Dividendo con d=${d}, c=${q}, r=${r}`,
        options,
        correctIndex,
        correctText: String(D),
        explanation: `D = ${d} × ${q} + ${r} = ${d * q} + ${r} = ${D}.`
      };
    }

    const d = randInt(4, 9);
    const q = randInt(tier === 3 ? 6 : 12, tier === 3 ? 14 : 24);
    const r = randInt(1, d - 1);
    const D = d * q + r;
    const correct = `c = ${q}, r = ${r}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `c = ${q + 1}, r = ${r}`,
      `c = ${q}, r = ${(r % (d - 1)) + 1 === r ? 0 : (r % (d - 1)) + 1}`,
      `c = ${Math.max(1, q - 1)}, r = ${r + 1}`,
      `c = ${q}, r = ${r + 2}`
    ]);

    return {
      category: 'p4_division',
      tier,
      badge: `Cociente y resto · ${tierLabel(tier)}`,
      title: 'Halla el cociente (c) y el resto (r):',
      promptHTML: `<div class="expr-box">${D} <span class="op-sym">:</span> ${d}</div>`,
      promptText: `${D} : ${d}`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `${d} × ${q} = ${d * q} y sobran ${D} − ${d * q} = ${r} → ${correct}.`
    };
  }

  function generateP4FraccionesBasicas(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (tier <= 2 && Math.random() < 0.45) {
      // ¿Cuál fracción es MAYOR?
      const sameDen = Math.random() < 0.5;
      let fracs;
      if (sameDen) {
        const den = pick([5, 6, 7, 8, 9, 10]);
        const nums = shuffle(Array.from({ length: den - 1 }, (_, i) => i + 1)).slice(0, 4);
        fracs = nums.map(n => ({ n, d: den }));
      } else {
        const num = pick([1, 2, 3]);
        const dens = shuffle([2, 3, 4, 5, 6, 8, 10].filter(d => d > num)).slice(0, 4);
        fracs = dens.map(d => ({ n: num, d }));
      }
      fracs.sort((x, y) => (y.n / y.d) - (x.n / x.d));
      const best = fracs[0];
      const { options, correctIndex } = buildChoiceOptions(
        { key: `${best.n}/${best.d}`, html: rawFracHTML(best.n, best.d), text: `${best.n}/${best.d}` },
        fracs.slice(1).map(f => ({ key: `${f.n}/${f.d}`, html: rawFracHTML(f.n, f.d), text: `${f.n}/${f.d}` }))
      );
      return {
        category: 'p4_fraccionesBasicas',
        tier,
        badge: `Comparar fracciones · ${tierLabel(tier)}`,
        title: '¿Cuál de estas fracciones es la MAYOR?',
        promptHTML: `<div class="expr-box expr-sm">Elige la fracción más grande</div>`,
        promptText: 'Mayor fracción',
        options,
        correctIndex,
        correctText: `${best.n}/${best.d}`,
        explanation: sameDen
          ? `Con igual denominador (${best.d}), es mayor la de mayor numerador: ${best.n}/${best.d}.`
          : `Con igual numerador (${best.n}), es mayor la de menor denominador: ${best.n}/${best.d}.`
      };
    }

    // Suma o resta con igual denominador (sin obligar a simplificar de más: usamos fracción irreducible o directa)
    const den = pick(tier <= 2 ? [4, 5, 6, 7, 8] : [6, 8, 9, 10, 12]);
    const isAdd = Math.random() < 0.55;
    let a, b;
    if (isAdd) {
      a = randInt(1, den - 2);
      b = randInt(1, den - a);
    } else {
      a = randInt(2, den - 1);
      b = randInt(1, a - 1);
    }
    const resN = isAdd ? a + b : a - b;
    const correct = { key: `${resN}/${den}`, html: rawFracHTML(resN, den), text: `${resN}/${den}` };
    const { options, correctIndex } = buildChoiceOptions(correct, [
      { key: `${resN}/${den * 2}`, html: rawFracHTML(resN, den * 2), text: `${resN}/${den * 2}` },
      { key: `${resN + 1}/${den}`, html: rawFracHTML(resN + 1, den), text: `${resN + 1}/${den}` },
      { key: `${Math.max(1, resN - 1)}/${den}`, html: rawFracHTML(Math.max(1, resN - 1), den), text: `${Math.max(1, resN - 1)}/${den}` },
      { key: `${isAdd ? Math.abs(a - b) || 1 : a + b}/${den}`, html: rawFracHTML(isAdd ? Math.abs(a - b) || 1 : a + b, den), text: `${isAdd ? Math.abs(a - b) || 1 : a + b}/${den}` }
    ]);

    return {
      category: 'p4_fraccionesBasicas',
      tier,
      badge: `Fracciones básicas · ${tierLabel(tier)}`,
      title: 'Calcula con el mismo denominador:',
      promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, den)} <span class="op-sym">${isAdd ? '+' : '−'}</span> ${rawFracHTML(b, den)}</div>`,
      promptText: `${a}/${den} ${isAdd ? '+' : '-'} ${b}/${den}`,
      options,
      correctIndex,
      correctText: `${resN}/${den}`,
      explanation: `Dejamos el mismo denominador (${den}) y ${isAdd ? 'sumamos' : 'restamos'} numeradores: (${a} ${isAdd ? '+' : '−'} ${b})/${den} = ${resN}/${den}.`
    };
  }

  function generateP4DecimalesBasicos(rawTier = 1) {
    const tier = clampTier(rawTier);
    const isAdd = Math.random() < 0.55;
    const decimals = tier <= 2 ? 1 : 2;
    const scale = decimals === 1 ? 10 : 100;
    let aInt, bInt;
    if (isAdd) {
      aInt = randInt(12, tier <= 2 ? 85 : 650);
      bInt = randInt(5, tier <= 2 ? 65 : 340);
    } else {
      aInt = randInt(tier <= 2 ? 35 : 220, tier <= 2 ? 98 : 890);
      bInt = randInt(11, aInt - 5);
    }
    const a = aInt / scale;
    const b = bInt / scale;
    const ans = (isAdd ? aInt + bInt : aInt - bInt) / scale;
    const { options, correctIndex, correctText } = buildDecimalOptions(ans, [
      ans + (decimals === 1 ? 1 : 0.1),
      Math.max(0.1, ans - (decimals === 1 ? 1 : 0.1)),
      ans + (decimals === 1 ? 0.2 : 0.02),
      Math.max(0.1, ans - (decimals === 1 ? 0.2 : 0.02)),
      (isAdd ? Math.abs(aInt - bInt) : aInt + bInt) / scale
    ], decimals, 0);

    return {
      category: 'p4_decimalesBasicos',
      tier,
      badge: `Decimales · ${tierLabel(tier)}`,
      title: 'Calcula con números decimales:',
      promptHTML: `<div class="expr-box">${fmtNum(a, decimals)} <span class="op-sym">${isAdd ? '+' : '−'}</span> ${fmtNum(b, decimals)}</div>`,
      promptText: `${fmtNum(a, decimals)} ${isAdd ? '+' : '-'} ${fmtNum(b, decimals)}`,
      options,
      correctIndex,
      correctText,
      explanation: `Alineando las comas decimales: ${fmtNum(a, decimals)} ${isAdd ? '+' : '−'} ${fmtNum(b, decimals)} = ${correctText}.`
    };
  }

  function generateP4Geometria(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['perimSquare', 'perimRect', 'angle', 'polygon']);

    if (mode === 'perimSquare') {
      const side = randInt(tier === 1 ? 3 : 6, tier <= 2 ? 12 : 25);
      const ans = side * 4;
      const { options, correctIndex } = buildNumericOptions(ans, [
        side * side, side * 2, side * 3, ans + 4
      ], 4);
      const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
      return {
        category: 'p4_geometria',
        tier,
        badge: `Geometría · ${tierLabel(tier)}`,
        title: 'Calcula el perímetro del cuadrado:',
        promptHTML: `<div class="expr-box expr-sm">Cuadrado de lado ${side} cm</div>`,
        promptText: `Perímetro cuadrado lado ${side} cm`,
        options: opts,
        correctIndex,
        correctText: `${ans} cm`,
        explanation: `Un cuadrado tiene 4 lados iguales: P = 4 × ${side} = ${ans} cm.`
      };
    }

    if (mode === 'perimRect') {
      const b = randInt(4, tier <= 2 ? 12 : 22);
      const h = randInt(2, Math.max(3, b - 1));
      const ans = 2 * (b + h);
      const { options, correctIndex } = buildNumericOptions(ans, [
        b + h, b * h, 2 * b + h, b + 2 * h
      ], 4);
      const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
      return {
        category: 'p4_geometria',
        tier,
        badge: `Geometría · ${tierLabel(tier)}`,
        title: 'Calcula el perímetro del rectángulo:',
        promptHTML: `<div class="expr-box expr-sm">Base ${b} cm · Altura ${h} cm</div>`,
        promptText: `Perímetro rectángulo ${b}×${h} cm`,
        options: opts,
        correctIndex,
        correctText: `${ans} cm`,
        explanation: `El perímetro suma los 4 lados: P = 2 × (${b} + ${h}) = ${ans} cm.`
      };
    }

    if (mode === 'angle') {
      const pool = [
        { deg: randInt(20, 80), type: 'Agudo', desc: 'mide menos de 90°' },
        { deg: 90, type: 'Recto', desc: 'mide exactamente 90°' },
        { deg: randInt(100, 165), type: 'Obtuso', desc: 'mide entre 90° y 180°' },
        { deg: 180, type: 'Llano', desc: 'mide exactamente 180°' }
      ];
      const item = pick(pool);
      const allTypes = ['Agudo', 'Recto', 'Obtuso', 'Llano'];
      const { options, correctIndex } = buildChoiceOptions(
        item.type,
        allTypes.filter(t => t !== item.type)
      );
      return {
        category: 'p4_geometria',
        tier,
        badge: `Ángulos · ${tierLabel(tier)}`,
        title: '¿Qué tipo de ángulo es?',
        promptHTML: `<div class="expr-box">Ángulo de ${item.deg}°</div>`,
        promptText: `Ángulo de ${item.deg}°`,
        options,
        correctIndex,
        correctText: item.type,
        explanation: `Un ángulo de ${item.deg}° es ${item.type.toLowerCase()} porque ${item.desc}.`
      };
    }

    const polys = [
      { name: 'Triángulo', sides: 3 },
      { name: 'Cuadrilátero', sides: 4 },
      { name: 'Pentágono', sides: 5 },
      { name: 'Hexágono', sides: 6 },
      { name: 'Heptágono', sides: 7 },
      { name: 'Octógono', sides: 8 }
    ];
    const p = pick(polys);
    const side = randInt(3, tier <= 2 ? 8 : 14);
    const ans = p.sides * side;
    const { options, correctIndex } = buildNumericOptions(ans, [
      (p.sides + 1) * side, Math.max(3, (p.sides - 1) * side), ans + side, p.sides + side
    ], 3);
    const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
    return {
      category: 'p4_geometria',
      tier,
      badge: `Polígonos · ${tierLabel(tier)}`,
      title: `Perímetro de un ${p.name.toLowerCase()} regular:`,
      promptHTML: `<div class="expr-box expr-sm">${p.name} regular · lado ${side} cm</div>`,
      promptText: `Perímetro ${p.name} lado ${side} cm`,
      options: opts,
      correctIndex,
      correctText: `${ans} cm`,
      explanation: `Un ${p.name.toLowerCase()} tiene ${p.sides} lados iguales: ${p.sides} × ${side} = ${ans} cm.`
    };
  }

  // =========================================================================
  // 5º PRIMARIA
  // =========================================================================

  function generateP5Combinadas(rawTier = 1) {
    const tier = clampTier(rawTier);
    let expr, ans, wrongOrder, expl;

    if (tier === 1) {
      const a = randInt(3, 12);
      const b = randInt(2, 7);
      const c = randInt(2, 6);
      expr = `${a} + ${b} × ${c}`;
      ans = a + b * c;
      wrongOrder = (a + b) * c;
      expl = `Primero la multiplicación: ${b} × ${c} = ${b * c}. Luego ${a} + ${b * c} = ${ans}.`;
    } else if (tier === 2) {
      const a = randInt(3, 10);
      const b = randInt(2, 8);
      const c = randInt(2, 6);
      expr = `(${a} + ${b}) × ${c}`;
      ans = (a + b) * c;
      wrongOrder = a + b * c;
      expl = `Primero el paréntesis: ${a} + ${b} = ${a + b}. Luego ${a + b} × ${c} = ${ans}.`;
    } else if (tier === 3) {
      const a = randInt(4, 9);
      const b = randInt(3, 7);
      const d = randInt(2, 6);
      const q = randInt(2, Math.min(8, a * b - 2));
      const c = d * q;
      expr = `${a} × ${b} − ${c} : ${d}`;
      ans = a * b - q;
      wrongOrder = Math.max(1, Math.round((a * b - c) / d));
      expl = `Primero × y :: ${a}×${b} = ${a * b} y ${c}:${d} = ${q}. Después ${a * b} − ${q} = ${ans}.`;
    } else {
      const a = randInt(4, 10);
      const b = randInt(2, 7);
      const c = randInt(2, 5);
      const d = randInt(2, 5);
      const q = randInt(2, 6);
      const e = d * q;
      expr = `(${a} + ${b}) × ${c} − ${e} : ${d}`;
      ans = (a + b) * c - q;
      wrongOrder = a + b * c - q;
      expl = `Paréntesis (${a}+${b}=${a + b}), luego ${a + b}×${c}=${(a + b) * c} y ${e}:${d}=${q} → ${(a + b) * c} − ${q} = ${ans}.`;
    }

    const { options, correctIndex } = buildNumericOptions(ans, [
      wrongOrder, ans + 2, ans - 2, ans + 5, Math.max(0, ans - 5)
    ], 0);

    return {
      category: 'p5_combinadas',
      tier,
      badge: `Jerarquía operaciones · ${tierLabel(tier)}`,
      title: 'Resuelve respetando la jerarquía:',
      promptHTML: `<div class="expr-box expr-sm">${expr}</div>`,
      promptText: expr,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: expl
    };
  }

  function generateP5Fracciones(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['ofNumber', 'equiv', 'addSub']);

    if (mode === 'ofNumber') {
      const d = pick(tier <= 2 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8]);
      const n = randInt(1, d - 1);
      const k = randInt(tier <= 2 ? 3 : 5, tier <= 2 ? 10 : 18);
      const total = d * k;
      const ans = n * k;
      const { options, correctIndex } = buildNumericOptions(ans, [
        k, Math.round(total / n), ans + k, Math.max(1, ans - k), total - ans
      ], 1);
      return {
        category: 'p5_fracciones',
        tier,
        badge: `Fracción de una cantidad · ${tierLabel(tier)}`,
        title: 'Calcula la fracción de este número:',
        promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(n, d)} <span class="op-sym">de</span> ${total}</div>`,
        promptText: `${n}/${d} de ${total}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `Dividimos ${total} : ${d} = ${k} y multiplicamos por ${n}: ${k} × ${n} = ${ans}.`
      };
    }

    if (mode === 'equiv') {
      const basePool = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8]];
      const [a, b] = pick(basePool);
      const mult = randInt(2, tier <= 2 ? 4 : 7);
      const ans = a * mult;
      const targetDen = b * mult;
      const { options, correctIndex } = buildNumericOptions(ans, [
        a + (targetDen - b), ans + 1, Math.max(1, ans - 1), a + mult, ans + a
      ], 1);
      return {
        category: 'p5_fracciones',
        tier,
        badge: `Fracciones equivalentes · ${tierLabel(tier)}`,
        title: 'Encuentra el número que falta:',
        promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, b)} <span class="op-sym">=</span> <span class="frac"><span class="num">?</span><span class="den">${targetDen}</span></span></div>`,
        promptText: `${a}/${b} = ?/${targetDen}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `Multiplicamos el denominador por ${mult} (${b}×${mult}=${targetDen}), así que el numerador es ${a}×${mult} = ${ans}.`
      };
    }

    // Suma/resta sencilla (tier 1-2 igual den, tier 3-4 uno múltiplo del otro)
    let b, d;
    if (tier <= 2) {
      b = pick([4, 6, 8, 9, 10]);
      d = b;
    } else {
      const pair = pick([[2, 4], [3, 6], [2, 6], [4, 8], [5, 10], [3, 9]]);
      b = pair[0];
      d = pair[1];
    }
    const isAdd = Math.random() < 0.6;
    let a = randInt(1, b - 1);
    let c = randInt(1, d - 1);
    const cd = lcm(b, d);
    let sa = a * (cd / b), sc = c * (cd / d);
    if (!isAdd && sa <= sc) {
      a = b - 1;
      c = 1;
      sa = a * (cd / b);
      sc = c * (cd / d);
    }
    const rn = isAdd ? sa + sc : sa - sc;
    const { options, correctIndex, simplified } = buildFractionOptions({ n: rn, d: cd }, [
      { n: isAdd ? a + c : Math.max(1, Math.abs(a - c)), d: b + d },
      { n: rn + 1, d: cd },
      { n: Math.max(1, rn - 1), d: cd }
    ]);
    return {
      category: 'p5_fracciones',
      tier,
      badge: `Fracciones · ${tierLabel(tier)}`,
      title: 'Calcula y simplifica:',
      promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, b)} <span class="op-sym">${isAdd ? '+' : '−'}</span> ${rawFracHTML(c, d)}</div>`,
      promptText: `${a}/${b} ${isAdd ? '+' : '-'} ${c}/${d}`,
      options,
      correctIndex,
      correctText: fracToText(simplified),
      explanation: `Común denominador ${cd}: (${sa} ${isAdd ? '+' : '−'} ${sc})/${cd} = ${rn}/${cd}${rn !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`
    };
  }

  function generateP5Decimales(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = tier <= 2 ? pick(['pow10', 'mulInt']) : pick(['pow10', 'mulInt', 'divPow10']);

    if (mode === 'pow10' || mode === 'divPow10') {
      const factor = pick(tier === 1 ? [10, 100] : [10, 100, 1000]);
      const baseInt = randInt(12, 954);
      const base = baseInt / 100;
      const isMul = mode === 'pow10';
      const ans = isMul ? base * factor : (baseInt * (factor === 1000 ? 10 : 1)) / factor;
      const promptNum = isMul ? base : (baseInt * (factor === 1000 ? 10 : 1));
      const { options, correctIndex, correctText } = buildDecimalOptions(ans, [
        ans * 10, ans / 10, ans * 100, ans / 100
      ], 3, 0);
      return {
        category: 'p5_decimales',
        tier,
        badge: `Decimales (× / : 10,100…) · ${tierLabel(tier)}`,
        title: 'Mueve la coma decimal:',
        promptHTML: `<div class="expr-box">${fmtNum(promptNum, 3)} <span class="op-sym">${isMul ? '×' : ':'}</span> ${factor}</div>`,
        promptText: `${fmtNum(promptNum, 3)} ${isMul ? '×' : ':'} ${factor}`,
        options,
        correctIndex,
        correctText,
        explanation: `${isMul ? 'Al multiplicar' : 'Al dividir'} por ${factor} movemos la coma ${String(factor).length - 1} lugares a la ${isMul ? 'derecha' : 'izquierda'} → ${correctText}.`
      };
    }

    const dInt = randInt(11, tier <= 2 ? 49 : 89);
    const k = randInt(2, tier <= 2 ? 5 : 9);
    const decVal = dInt / 10;
    const ans = (dInt * k) / 10;
    const { options, correctIndex, correctText } = buildDecimalOptions(ans, [
      ans * 10, ans / 10, ans + 1, Math.max(0.1, ans - 1), ans + 0.5
    ], 1, 0);
    return {
      category: 'p5_decimales',
      tier,
      badge: `Decimales × entero · ${tierLabel(tier)}`,
      title: 'Multiplica el decimal:',
      promptHTML: `<div class="expr-box">${fmtNum(decVal, 1)} <span class="op-sym">×</span> ${k}</div>`,
      promptText: `${fmtNum(decVal, 1)} × ${k}`,
      options,
      correctIndex,
      correctText,
      explanation: `${dInt} × ${k} = ${dInt * k}; con 1 cifra decimal queda ${correctText}.`
    };
  }

  function generateP5Porcentajes(rawTier = 1) {
    const tier = clampTier(rawTier);
    const pctPools = {
      1: [10, 50],
      2: [10, 25, 50],
      3: [10, 20, 25, 50, 75],
      4: [5, 10, 15, 20, 25, 30, 40, 75],
      5: [15, 25, 35, 40, 60, 75, 80],
      6: [15, 35, 45, 65, 75, 85, 90]
    };
    const pct = pick(pctPools[tier]);
    const baseStep = (pct % 25 === 0) ? 20 : (pct % 5 === 0 && pct % 10 !== 0) ? 20 : 10;
    const total = randInt(tier >= 5 ? 6 : 2, tier <= 2 ? 10 : tier <= 4 ? 20 : 30) * baseStep;
    const ans = (pct * total) / 100;

    const { options, correctIndex } = buildNumericOptions(ans, [
      total - ans, ans * 2, Math.max(1, Math.round(ans / 2)), ans + 5, Math.max(1, ans - 5), pct
    ], 1);

    return {
      category: 'p5_porcentajes',
      tier,
      badge: `Porcentajes · ${tierLabel(tier)}`,
      title: 'Calcula el porcentaje:',
      promptHTML: `<div class="expr-box">${pct}% <span class="op-sym">de</span> ${total}</div>`,
      promptText: `${pct}% de ${total}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `(${pct} × ${total}) : 100 = ${pct * total} : 100 = ${ans}.`
    };
  }

  function generateP5Areas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const shapes = tier === 1 ? ['square', 'rect'] : tier === 2 ? ['square', 'rect', 'triangle'] : ['rect', 'triangle', 'rhombus'];
    const shape = pick(shapes);
    let prompt, ans, expl, cands;

    if (shape === 'square') {
      const l = randInt(3, tier <= 2 ? 10 : 15);
      ans = l * l;
      prompt = `Cuadrado de lado ${l} cm`;
      expl = `Área del cuadrado = lado × lado = ${l} × ${l} = ${ans} cm².`;
      cands = [l * 4, l * 2, ans + l, Math.max(1, ans - l)];
    } else if (shape === 'rect') {
      const b = randInt(4, tier <= 2 ? 11 : 16);
      const h = randInt(3, tier <= 2 ? 9 : 12);
      ans = b * h;
      prompt = `Rectángulo: base ${b} cm, altura ${h} cm`;
      expl = `Área del rectángulo = base × altura = ${b} × ${h} = ${ans} cm².`;
      cands = [2 * (b + h), Math.round((b * h) / 2), ans + b, ans - h];
    } else if (shape === 'triangle') {
      const b = randInt(2, tier <= 2 ? 6 : 10) * 2;
      const h = randInt(3, tier <= 2 ? 9 : 13);
      ans = (b * h) / 2;
      prompt = `Triángulo: base ${b} cm, altura ${h} cm`;
      expl = `Área del triángulo = (base × altura) / 2 = (${b} × ${h}) / 2 = ${ans} cm².`;
      cands = [b * h, b + h, ans + b, Math.max(1, ans - h)];
    } else {
      const D = randInt(4, 9) * 2;
      const d = randInt(2, Math.max(3, D / 2 - 1)) * 2;
      ans = (D * d) / 2;
      prompt = `Rombo: diagonales ${D} cm y ${d} cm`;
      expl = `Área del rombo = (D × d) / 2 = (${D} × ${d}) / 2 = ${ans} cm².`;
      cands = [D * d, D + d, ans + d, Math.max(2, ans - D)];
    }

    const numRes = buildNumericOptions(ans, cands, 1);
    const options = numRes.options.map(o => ({ ...o, html: `${o.text} cm²`, text: `${o.text} cm²` }));

    return {
      category: 'p5_areas',
      tier,
      badge: `Áreas planas · ${tierLabel(tier)}`,
      title: 'Calcula el ÁREA de la figura:',
      promptHTML: `<div class="expr-box expr-sm">${prompt}</div>`,
      promptText: `Área ${prompt}`,
      options,
      correctIndex: numRes.correctIndex,
      correctText: `${ans} cm²`,
      explanation: expl
    };
  }

  // =========================================================================
  // 6º PRIMARIA (incluye M.C.D., m.c.m. y Fracciones originales)
  // =========================================================================

  function generateMCD(rawTier = 1) {
    const tier = clampTier(rawTier);
    let nums;

    if (tier === 1) {
      const easyPairs = [
        [4, 6], [6, 8], [6, 9], [8, 12], [10, 15],
        [12, 16], [12, 18], [14, 21], [10, 20], [9, 12]
      ];
      nums = shuffle(pick(easyPairs));
    } else if (tier === 2) {
      const g = pick([3, 4, 5, 6, 8, 9, 10, 12]);
      const pair = pick([[2, 3], [2, 5], [3, 4], [3, 5]]);
      nums = shuffle([g * pair[0], g * pair[1]]);
    } else if (tier === 3) {
      const g = pick([6, 7, 8, 9, 12, 14, 15, 16, 18]);
      let pair = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [3, 7]]);
      while (g * pair[1] > 98) pair = [2, 3];
      nums = shuffle([g * pair[0], g * pair[1]]);
    } else if (tier === 4) {
      if (Math.random() < 0.65) {
        const g = pick([3, 4, 5, 6, 8, 9, 10, 12]);
        const triple = pick([[2, 3, 5], [2, 3, 4], [2, 4, 5], [3, 4, 6], [2, 3, 7]]);
        nums = shuffle(triple.map(m => g * m));
      } else {
        const hardPairs = [
          [36, 60], [48, 72], [45, 75], [56, 84],
          [54, 90], [64, 96], [42, 70], [48, 80]
        ];
        nums = shuffle(pick(hardPairs));
      }
    } else if (tier === 5) {
      const masterPool = [
        [24, 36, 60], [30, 45, 75], [28, 42, 70], [32, 48, 80],
        [36, 54, 90], [72, 108], [84, 126], [90, 135]
      ];
      nums = shuffle(pick(masterPool));
    } else {
      const legendPool = [
        [36, 60, 84], [48, 72, 120], [54, 90, 126], [45, 75, 105],
        [60, 84, 108], [96, 144], [108, 162], [120, 180]
      ];
      nums = shuffle(pick(legendPool));
    }

    const ans = nums.reduce((acc, v) => gcd(acc, v));
    const minNum = Math.min(...nums);
    const lcmVal = nums.reduce((acc, v) => lcm(acc, v), 1);

    const divCandidates = [];
    for (let d = 1; d < ans; d++) {
      if (ans % d === 0) divCandidates.push(d);
    }

    const candidates = [
      ...shuffle(divCandidates),
      ans * 2,
      minNum,
      lcmVal <= 240 ? lcmVal : ans * 3,
      ans + 2,
      Math.max(1, ans - 2)
    ];

    const { options, correctIndex } = buildNumericOptions(ans, candidates, 1);
    const labelNums = nums.join(', ');
    const factorDesc = nums.map(n => `${n} = ${primeFactorsString(n)}`).join(' · ');

    return {
      category: 'mcd',
      tier,
      badge: `M.C.D. · ${tierLabel(tier)}`,
      title: 'Calcula el Máximo Común Divisor:',
      promptHTML: `<div class="expr-box">M.C.D.(${labelNums})</div>`,
      promptText: `M.C.D.(${labelNums})`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${factorDesc} → Factores comunes al menor exponente: M.C.D. = ${ans}.`
    };
  }

  function generateMCM(rawTier = 1) {
    const tier = clampTier(rawTier);
    let pool;

    if (tier === 1) {
      pool = [
        [2, 3], [2, 4], [3, 4], [2, 5], [3, 6],
        [4, 6], [5, 10], [4, 8], [3, 5], [6, 8]
      ];
    } else if (tier === 2) {
      pool = [
        [6, 9], [8, 10], [8, 12], [9, 12], [6, 10],
        [10, 15], [9, 15], [12, 16], [4, 10]
      ];
    } else if (tier === 3) {
      pool = [
        [12, 15], [12, 18], [14, 21], [15, 20],
        [16, 24], [18, 24], [10, 12], [20, 30]
      ];
    } else if (tier === 4) {
      pool = [
        [4, 6, 8], [3, 4, 6], [4, 6, 10], [6, 8, 12],
        [5, 10, 15], [6, 9, 18], [15, 25], [18, 30], [24, 36]
      ];
    } else if (tier === 5) {
      pool = [
        [6, 8, 10], [8, 12, 16], [9, 12, 18], [10, 15, 20],
        [12, 16, 24], [18, 24, 36], [21, 28], [24, 40]
      ];
    } else {
      pool = [
        [12, 18, 30], [15, 20, 30], [8, 12, 18], [9, 15, 25],
        [14, 21, 28], [16, 24, 32], [24, 36, 48], [28, 42]
      ];
    }

    const chosen = shuffle(pick(pool));
    const ans = chosen.reduce((acc, v) => lcm(acc, v), 1);
    const g = chosen.reduce((acc, v) => gcd(acc, v));
    const prod = chosen.reduce((acc, v) => acc * v, 1);

    const candidates = [
      prod !== ans && prod <= 600 ? prod : ans * 2,
      ans * 2,
      ans % 2 === 0 ? ans / 2 : ans + chosen[0],
      g,
      ans + chosen[0],
      chosen.reduce((acc, v) => acc + v, 0)
    ];

    const { options, correctIndex } = buildNumericOptions(ans, candidates, 2);
    const labelNums = chosen.join(', ');
    const factorDesc = chosen.map(n => `${n} = ${primeFactorsString(n)}`).join(' · ');

    return {
      category: 'mcm',
      tier,
      badge: `m.c.m. · ${tierLabel(tier)}`,
      title: 'Calcula el mínimo común múltiplo:',
      promptHTML: `<div class="expr-box">m.c.m.(${labelNums})</div>`,
      promptText: `m.c.m.(${labelNums})`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${factorDesc} → Comunes y no comunes al mayor exponente: m.c.m. = ${ans}.`
    };
  }

  function generateFracciones(rawTier = 1) {
    const tier = clampTier(rawTier);
    const opType = tier === 1 ? pick(['+', '−', '×']) : pick(['+', '−', '×', ':']);
    let a, b, c, d, rawN, rawD, explanation;

    if (opType === '+' || opType === '−') {
      if (tier === 1) {
        b = pick([3, 4, 5, 6, 7, 8, 9]);
        d = b;
        a = randInt(1, b - 1);
        c = randInt(1, b - 1);
      } else {
        const denPools = {
          2: [[2, 4], [3, 6], [2, 6], [4, 8], [5, 10], [2, 3]],
          3: [[3, 4], [2, 5], [4, 6], [3, 5], [6, 9], [4, 10]],
          4: [[6, 8], [8, 12], [6, 9], [9, 12], [4, 12], [6, 10], [8, 10]],
          5: [[8, 12], [9, 15], [10, 15], [6, 14], [12, 16], [8, 14]],
          6: [[12, 18], [10, 14], [9, 12], [12, 15], [8, 18], [14, 21]]
        };
        const pair = shuffle(pick(denPools[tier]));
        b = pair[0];
        d = pair[1];
        const maxNum1 = tier >= 4 ? b + 3 : b - 1;
        const maxNum2 = tier >= 4 ? d + 2 : d - 1;
        a = randInt(1, Math.max(1, maxNum1));
        c = randInt(1, Math.max(1, maxNum2));
      }

      if (opType === '−') {
        if (a * d < c * b) {
          const tmpN = a, tmpD = b;
          a = c; b = d;
          c = tmpN; d = tmpD;
        } else if (a * d === c * b) {
          a += 1;
        }
      }

      const commonDen = lcm(b, d);
      const scaledA = a * (commonDen / b);
      const scaledC = c * (commonDen / d);
      rawN = opType === '+' ? scaledA + scaledC : scaledA - scaledC;
      rawD = commonDen;

      const corr = simplifyFrac(rawN, rawD);
      const candidates = [
        { n: opType === '+' ? a + c : Math.max(1, Math.abs(a - c)), d: b + d },
        { n: opType === '+' ? a + c : Math.max(1, Math.abs(a - c)), d: commonDen },
        { n: corr.n + 1, d: corr.d },
        { n: Math.max(1, corr.n - 1), d: corr.d },
        { n: corr.d, d: corr.n }
      ];

      const { options, correctIndex, simplified } = buildFractionOptions(corr, candidates);
      explanation = b === d
        ? `Mismo denominador (${b}): (${a} ${opType} ${c})/${b} = ${rawN}/${b}${rawN !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`
        : `m.c.m.(${b}, ${d}) = ${commonDen} → ${scaledA}/${commonDen} ${opType} ${scaledC}/${commonDen} = ${rawN}/${commonDen}${rawN !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`;

      return {
        category: 'fracciones',
        tier,
        badge: `Fracciones · ${tierLabel(tier)}`,
        title: 'Calcula y simplifica (fracción irreducible):',
        promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, b)} <span class="op-sym">${opType}</span> ${rawFracHTML(c, d)}</div>`,
        promptText: `${a}/${b} ${opType} ${c}/${d}`,
        options,
        correctIndex,
        correctText: fracToText(simplified),
        explanation
      };
    }

    const maxDen = tier === 1 ? 5 : tier === 2 ? 6 : tier === 3 ? 8 : tier === 4 ? 10 : 14;
    const maxNum = tier === 1 ? 3 : tier === 2 ? 5 : tier === 3 ? 7 : tier === 4 ? 9 : 13;
    b = randInt(2, maxDen);
    d = randInt(2, maxDen);
    a = randInt(1, maxNum);
    c = randInt(1, maxNum);
    if (a === b) a = Math.max(1, a - 1);
    if (c === d) c = Math.max(1, c - 1);

    if (opType === '×') {
      rawN = a * c;
      rawD = b * d;
      const corr = simplifyFrac(rawN, rawD);
      const candidates = [
        { n: a * d, d: b * c },
        { n: a + c, d: b + d },
        { n: corr.n + 1, d: corr.d },
        { n: corr.d, d: corr.n }
      ];
      const { options, correctIndex, simplified } = buildFractionOptions(corr, candidates);
      explanation = `Numeradores: ${a} × ${c} = ${rawN}. Denominadores: ${b} × ${d} = ${rawD} → ${rawN}/${rawD}${rawN !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`;

      return {
        category: 'fracciones',
        tier,
        badge: `Fracciones · ${tierLabel(tier)}`,
        title: 'Multiplica y simplifica (fracción irreducible):',
        promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, b)} <span class="op-sym">×</span> ${rawFracHTML(c, d)}</div>`,
        promptText: `${a}/${b} × ${c}/${d}`,
        options,
        correctIndex,
        correctText: fracToText(simplified),
        explanation
      };
    }

    rawN = a * d;
    rawD = b * c;
    const corr = simplifyFrac(rawN, rawD);
    const candidates = [
      { n: a * c, d: b * d },
      { n: b * c, d: a * d },
      { n: corr.n + 1, d: corr.d },
      { n: Math.max(1, corr.n - 1), d: corr.d }
    ];
    const { options, correctIndex, simplified } = buildFractionOptions(corr, candidates);
    explanation = `En cruz: (${a} × ${d}) / (${b} × ${c}) = ${rawN}/${rawD}${rawN !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`;

    return {
      category: 'fracciones',
      tier,
      badge: `Fracciones · ${tierLabel(tier)}`,
      title: 'Divide y simplifica (fracción irreducible):',
      promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(a, b)} <span class="op-sym">:</span> ${rawFracHTML(c, d)}</div>`,
      promptText: `${a}/${b} : ${c}/${d}`,
      options,
      correctIndex,
      correctText: fracToText(simplified),
      explanation
    };
  }

  function generateP6Divisibilidad(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['prime', 'divRule', 'factor']);

    if (mode === 'prime') {
      const primes = tier <= 2
        ? [11, 13, 17, 19, 23, 29]
        : [31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
      const comps = tier <= 2
        ? [9, 15, 21, 25, 27, 33, 35, 39]
        : [49, 51, 57, 63, 65, 69, 77, 81, 87, 91];
      const ans = pick(primes);
      const wrong = shuffle(comps).slice(0, 3);
      const { options, correctIndex } = buildNumericOptions(ans, wrong, 2);
      return {
        category: 'p6_divisibilidad',
        tier,
        badge: `Números primos · ${tierLabel(tier)}`,
        title: '¿Cuál de estos números es PRIMO?',
        promptHTML: `<div class="expr-box expr-sm">Solo divisible por 1 y por sí mismo</div>`,
        promptText: 'Identifica el número primo',
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `${ans} es primo (solo tiene divisores 1 y ${ans}); los demás son compuestos.`
      };
    }

    if (mode === 'divRule') {
      const rule = pick(tier <= 2 ? [3, 5] : [3, 9, 6]);
      const baseMult = randInt(12, 65);
      const ans = baseMult * rule;
      const nonMults = [];
      let cand = ans + 1;
      while (nonMults.length < 3) {
        if (cand % rule !== 0) nonMults.push(cand);
        cand += randInt(1, 3);
      }
      const { options, correctIndex } = buildNumericOptions(ans, nonMults, 2);
      const ruleHint = rule === 3
        ? 'la suma de sus cifras es múltiplo de 3'
        : rule === 9
          ? 'la suma de sus cifras es múltiplo de 9'
          : rule === 5
            ? 'termina en 0 o en 5'
            : 'es par y la suma de sus cifras es múltiplo de 3';
      return {
        category: 'p6_divisibilidad',
        tier,
        badge: `Divisibilidad · ${tierLabel(tier)}`,
        title: `¿Cuál de estos números es divisible por ${rule}?`,
        promptHTML: `<div class="expr-box expr-sm">Criterio de divisibilidad del ${rule}</div>`,
        promptText: `Divisible por ${rule}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `${ans} es divisible por ${rule} porque ${ruleHint}.`
      };
    }

    // Factorización prima
    const pool = tier <= 2 ? [12, 18, 20, 24, 28, 30, 36] : [40, 45, 48, 54, 60, 72, 75, 84, 90];
    const n = pick(pool);
    const ans = primeFactorsString(n);
    const distractors = [
      primeFactorsString(n * 2),
      primeFactorsString(n * 3),
      n % 2 === 0 ? primeFactorsString(n / 2) : primeFactorsString(n * 5),
      n % 3 === 0 ? primeFactorsString(n / 3) : primeFactorsString(n + 6),
      primeFactorsString(n + 12)
    ].filter(s => s !== ans && s.includes('×'));
    const { options, correctIndex } = buildChoiceOptions(ans, [
      ...distractors,
      `2² × 3 × 5`,
      `2 × 3² × 7`,
      `2³ × 5`
    ]);
    return {
      category: 'p6_divisibilidad',
      tier,
      badge: `Factorización prima · ${tierLabel(tier)}`,
      title: 'Elige la descomposición en factores primos:',
      promptHTML: `<div class="expr-box">${n}</div>`,
      promptText: `Factores primos de ${n}`,
      options,
      correctIndex,
      correctText: ans,
      explanation: `Descomponiendo ${n} entre sus divisores primos obtenemos ${n} = ${ans}.`
    };
  }

  function generateP6PotenciasRaices(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['pow', 'sqrt', 'combo']);

    if (mode === 'sqrt' || (mode === 'combo' && tier === 1)) {
      const rMin = tier === 1 ? 3 : tier === 2 ? 6 : tier <= 4 ? 9 : 13;
      const rMax = tier === 1 ? 9 : tier === 2 ? 12 : tier <= 4 ? 16 : 20;
      const r = randInt(rMin, rMax);
      const n = r * r;
      const { options, correctIndex } = buildNumericOptions(r, [
        r + 1, r - 1, r + 2, Math.round(n / 2)
      ], 2);
      return {
        category: 'p6_potenciasRaices',
        tier,
        badge: `Raíz cuadrada · ${tierLabel(tier)}`,
        title: 'Calcula la raíz cuadrada exacta:',
        promptHTML: `<div class="expr-box">${sqrtHTML(n)}</div>`,
        promptText: `√${n}`,
        options,
        correctIndex,
        correctText: String(r),
        explanation: `${sqrtHTML(n).replace(/<[^>]+>/g, '')} = ${r}, porque ${r}² = ${r} × ${r} = ${n}.`
      };
    }

    if (mode === 'pow') {
      const pool = tier === 1
        ? [[2, 3], [3, 2], [4, 2], [5, 2], [6, 2], [10, 2]]
        : tier === 2
          ? [[2, 4], [3, 3], [4, 3], [7, 2], [8, 2], [10, 3]]
          : [[2, 5], [3, 4], [5, 3], [6, 3], [9, 2], [10, 4], [11, 2], [12, 2]];
      const [base, exp] = pick(pool);
      const ans = Math.pow(base, exp);
      const { options, correctIndex } = buildNumericOptions(ans, [
        base * exp, Math.pow(base, Math.max(1, exp - 1)), ans + base, ans * 2
      ], 2);
      return {
        category: 'p6_potenciasRaices',
        tier,
        badge: `Potencias · ${tierLabel(tier)}`,
        title: 'Calcula el valor de la potencia:',
        promptHTML: `<div class="expr-box">${base}${toSuperscript(exp)}</div>`,
        promptText: `${base}^${exp}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `${base}${toSuperscript(exp)} = ${Array(exp).fill(base).join(' × ')} = ${ans}.`
      };
    }

    // Combinado: a² + √b
    const a = randInt(2, tier <= 2 ? 5 : 8);
    const r = randInt(2, tier <= 2 ? 7 : 11);
    const ans = a * a + r;
    const { options, correctIndex } = buildNumericOptions(ans, [
      a * 2 + r, a * a + r * r, ans + 2, ans - 2
    ], 2);
    return {
      category: 'p6_potenciasRaices',
      tier,
      badge: `Potencias y raíces · ${tierLabel(tier)}`,
      title: 'Calcula:',
      promptHTML: `<div class="expr-box">${a}² <span class="op-sym">+</span> ${sqrtHTML(r * r)}</div>`,
      promptText: `${a}² + √${r * r}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `${a}² = ${a * a} y √${r * r} = ${r} → ${a * a} + ${r} = ${ans}.`
    };
  }

  function generateP6Enteros(rawTier = 1) {
    const tier = clampTier(rawTier);
    let a, b, isAdd;
    if (tier === 1) {
      a = randInt(-8, 6);
      b = randInt(-6, 8);
      if (a >= 0 && b >= 0) a = -randInt(2, 7);
      isAdd = true;
    } else if (tier === 2) {
      a = randInt(-12, 10);
      b = randInt(-10, 12);
      if (a >= 0 && b >= 0) b = -randInt(3, 10);
      isAdd = Math.random() < 0.6;
    } else {
      a = randInt(-20, 15);
      b = randInt(-18, 18);
      if (a >= 0 && b >= 0) a = -randInt(5, 18);
      isAdd = Math.random() < 0.5;
    }
    const ans = isAdd ? a + b : a - b;
    const fmtP = n => (n < 0 ? `(−${Math.abs(n)})` : `(+${n})`);
    const expr = `${fmtP(a)} ${isAdd ? '+' : '−'} ${fmtP(b)}`;
    const { options, correctIndex } = buildNumericOptions(ans, [
      -ans, isAdd ? a - b : a + b, ans + 2, ans - 2, Math.abs(a) + Math.abs(b)
    ]);

    return {
      category: 'p6_enteros',
      tier,
      badge: `Números enteros · ${tierLabel(tier)}`,
      title: 'Calcula con números enteros:',
      promptHTML: `<div class="expr-box">${expr}</div>`,
      promptText: expr,
      options,
      correctIndex,
      correctText: ans < 0 ? `−${Math.abs(ans)}` : String(ans),
      explanation: `${expr} = ${a} ${isAdd ? (b >= 0 ? '+ ' + b : '− ' + Math.abs(b)) : (b >= 0 ? '− ' + b : '+ ' + Math.abs(b))} = ${ans < 0 ? '−' + Math.abs(ans) : ans}.`
    };
  }

  function generateP6Proporcionalidad(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (Math.random() < 0.5) {
      // Regla de tres directa sencilla
      const unitPrice = randInt(2, tier <= 2 ? 6 : 12);
      const q1 = randInt(2, 5);
      let q2 = randInt(3, tier <= 2 ? 8 : 12);
      while (q2 === q1) q2++;
      const total1 = q1 * unitPrice;
      const ans = q2 * unitPrice;
      const items = pick(['cuadernos', 'entradas', 'kilos de manzanas', 'cromos', 'botellas']);
      const { options, correctIndex } = buildNumericOptions(ans, [
        ans + unitPrice, Math.max(1, ans - unitPrice), total1 + q2, Math.round((total1 * q1) / q2)
      ], 1);
      const opts = options.map(o => ({ ...o, html: `${o.text} €`, text: `${o.text} €` }));
      return {
        category: 'p6_proporcionalidad',
        tier,
        badge: `Regla de tres · ${tierLabel(tier)}`,
        title: 'Proporcionalidad directa:',
        promptHTML: `<div class="prompt-text-box">Si <strong>${q1} ${items}</strong> cuestan <strong>${total1} €</strong>, ¿cuánto cuestan <strong>${q2} ${items}</strong>?</div>`,
        promptText: `${q1} cuestan ${total1}€, ¿${q2}?`,
        options: opts,
        correctIndex,
        correctText: `${ans} €`,
        explanation: `Cada unidad cuesta ${total1} : ${q1} = ${unitPrice} €. Por tanto, ${q2} × ${unitPrice} = ${ans} €.`
      };
    }

    // Porcentaje con descuento o aumento sencillo
    const pct = pick(tier <= 2 ? [10, 20, 25, 50] : [10, 15, 20, 25, 30]);
    const price = randInt(2, 10) * 20;
    const disc = (price * pct) / 100;
    const ans = price - disc;
    const { options, correctIndex } = buildNumericOptions(ans, [
      disc, price + disc, price - pct, ans + 5
    ], 1);
    const opts = options.map(o => ({ ...o, html: `${o.text} €`, text: `${o.text} €` }));
    return {
      category: 'p6_proporcionalidad',
      tier,
      badge: `Descuentos (%) · ${tierLabel(tier)}`,
      title: 'Calcula el precio final rebajado:',
      promptHTML: `<div class="prompt-text-box">Un juego cuesta <strong>${price} €</strong> y tiene un <strong>${pct}% de descuento</strong>. ¿Cuánto pagas?</div>`,
      promptText: `${price}€ con ${pct}% descuento`,
      options: opts,
      correctIndex,
      correctText: `${ans} €`,
      explanation: `El ${pct}% de ${price} € es ${disc} €. Precio final: ${price} − ${disc} = ${ans} €.`
    };
  }

  return {
    // 1º Primaria
    p1_sumaSinLlevadas: generateP1SumaSinLlevadas,
    sumaLlevadas: generateSumaLlevadas,
    restaSinLlevadas: generateRestaSinLlevadas,
    p1_numeracion: generateP1Numeracion,
    p1_dobles: generateP1Dobles,
    // 2º Primaria
    p2_suma3cifras: generateP2Suma3Cifras,
    p2_restaLlevadas: generateP2RestaLlevadas,
    p2_tablasBasicas: generateP2TablasBasicas,
    p2_centenas: generateP2Centenas,
    p2_dobleMitad: generateP2DobleMitad,
    // 3º Primaria
    p3_sumasRestas: generateP3SumasRestas,
    p3_tablas: generateP3Tablas,
    p3_divisionExacta: generateP3DivisionExacta,
    p3_dobleTriple: generateP3DobleTriple,
    p3_medidas: generateP3Medidas,
    // 4º Primaria
    p4_multiplicacion: generateP4Multiplicacion,
    p4_division: generateP4Division,
    p4_fraccionesBasicas: generateP4FraccionesBasicas,
    p4_decimalesBasicos: generateP4DecimalesBasicos,
    p4_geometria: generateP4Geometria,
    // 5º Primaria
    p5_combinadas: generateP5Combinadas,
    p5_fracciones: generateP5Fracciones,
    p5_decimales: generateP5Decimales,
    p5_porcentajes: generateP5Porcentajes,
    p5_areas: generateP5Areas,
    // 6º Primaria
    mcd: generateMCD,
    mcm: generateMCM,
    fracciones: generateFracciones,
    p6_divisibilidad: generateP6Divisibilidad,
    p6_potenciasRaices: generateP6PotenciasRaices,
    p6_enteros: generateP6Enteros,
    p6_proporcionalidad: generateP6Proporcionalidad
  };
});

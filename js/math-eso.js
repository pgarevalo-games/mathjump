(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./math-core.js'));
  } else {
    root.MarioMathESO = factory(root.MarioMathCore);
  }
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  const {
    randInt, pick, clampTier, tierLabel, shuffle,
    gcd, simplifyFrac, fracToText, toSuperscript,
    fmtSignedInt, formatPoly, fracHTML, rawFracHTML, sqrtHTML, systemHTML,
    buildNumericOptions, buildFractionOptions, buildChoiceOptions
  } = C;

  function fmtParen(n) {
    return n < 0 ? `(−${Math.abs(n)})` : String(n);
  }

  function fmtFactor(r) {
    if (r === 0) return 'x';
    return r > 0 ? `(x − ${r})` : `(x + ${Math.abs(r)})`;
  }

  function fmtLinExpr(a, b, v = 'x') {
    let s = '';
    if (a === 1) s = v;
    else if (a === -1) s = `−${v}`;
    else if (a < 0) s = `−${Math.abs(a)}${v}`;
    else s = `${a}${v}`;
    if (b > 0) s += ` + ${b}`;
    else if (b < 0) s += ` − ${Math.abs(b)}`;
    return s;
  }

  function fmtRadTerm(coef, k) {
    if (coef === 0) return { key: '0', html: '0', text: '0' };
    if (coef === 1) return { key: `√${k}`, html: sqrtHTML(k), text: `√${k}` };
    if (coef === -1) return { key: `−√${k}`, html: `<span class="term-group">−${sqrtHTML(k)}</span>`, text: `−√${k}` };
    const cStr = fmtSignedInt(coef);
    return { key: `${cStr}√${k}`, html: `<span class="term-group">${cStr}${sqrtHTML(k)}</span>`, text: `${cStr}√${k}` };
  }

  function fmt2VarEq(a, b, c) {
    let s = '';
    if (a === 1) s = 'x';
    else if (a === -1) s = '−x';
    else if (a < 0) s = `−${Math.abs(a)}x`;
    else s = `${a}x`;

    if (b === 1) s += ' + y';
    else if (b === -1) s += ' − y';
    else if (b > 0) s += ` + ${b}y`;
    else s += ` − ${Math.abs(b)}y`;

    return `${s} = ${fmtSignedInt(c)}`;
  }

  // =========================================================================
  // 1º ESO
  // =========================================================================

  function generateE1Enteros(rawTier = 1) {
    const tier = clampTier(rawTier);
    let expr, ans, expl, cands;

    if (tier === 1) {
      const a = randInt(-9, -2);
      const b = pick([randInt(-8, -2), randInt(2, 8)]);
      ans = a * b;
      expr = `${fmtParen(a)} × ${fmtParen(b)}`;
      expl = `Regla de signos: ${a < 0 && b < 0 ? '(−)·(−) = +' : '(−)·(+) = −'} → ${fmtSignedInt(ans)}.`;
      cands = [-ans, a + b, ans + 2, ans - 2];
    } else if (tier === 2) {
      const a = randInt(-8, 10);
      const b = randInt(2, 6);
      const c = randInt(-6, -2);
      ans = a + b * c;
      expr = `${fmtSignedInt(a)} + ${b} × ${fmtParen(c)}`;
      expl = `Primero el producto: ${b} × (${c}) = ${b * c}. Luego ${a} + (${b * c}) = ${fmtSignedInt(ans)}.`;
      cands = [(a + b) * c, a - b * c, -ans, ans + 2];
    } else if (tier === 3) {
      const a = randInt(2, 9);
      const b = randInt(a + 2, a + 8);
      const c = randInt(-5, -2);
      const d = randInt(-10, 10);
      ans = (a - b) * c + d;
      expr = `(${a} − ${b}) × ${fmtParen(c)} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
      expl = `Paréntesis: ${a} − ${b} = ${a - b}. Producto: (${a - b})×(${c}) = ${(a - b) * c}. Final: ${(a - b) * c} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} = ${fmtSignedInt(ans)}.`;
      cands = [(b - a) * c + d, (a - b) * (-c) + d, -ans, ans + 3];
    } else {
      const d = pick([-4, -3, -2, 2, 3, 4]);
      const q = randInt(-6, 6) || 3;
      const num = d * q;
      const a = randInt(-7, 7) || -3;
      const b = randInt(-5, -2);
      const c = randInt(2, 6);
      ans = a - (b * c + q);
      expr = `${fmtSignedInt(a)} − [${fmtParen(b)} × ${c} + ${fmtParen(num)} : ${fmtParen(d)}]`;
      expl = `Corchete: ${b * c} + (${q}) = ${b * c + q}. Luego ${a} − (${b * c + q}) = ${fmtSignedInt(ans)}.`;
      cands = [a + (b * c + q), -ans, a - (b * c - q), ans + 4];
    }

    const { options, correctIndex } = buildNumericOptions(ans, cands);
    return {
      category: 'e1_enteros',
      tier,
      badge: `Enteros · ${tierLabel(tier)}`,
      title: 'Calcula la operación con enteros:',
      promptHTML: `<div class="expr-box expr-sm">${expr}</div>`,
      promptText: expr,
      options,
      correctIndex,
      correctText: fmtSignedInt(ans),
      explanation: expl
    };
  }

  function generateE1PotenciasRaices(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['law', 'negBase', 'sqrt']);

    if (mode === 'law') {
      const base = pick([2, 3, 5, 7, 10]);
      let expr, ansExp, expl;
      if (tier <= 2) {
        const isMul = Math.random() < 0.55;
        const m = randInt(3, 7);
        const n = isMul ? randInt(2, 6) : randInt(1, m - 1);
        ansExp = isMul ? m + n : m - n;
        expr = `${base}${toSuperscript(m)} ${isMul ? '·' : ':'} ${base}${toSuperscript(n)}`;
        expl = `Misma base: ${isMul ? 'sumamos' : 'restamos'} exponentes (${m} ${isMul ? '+' : '−'} ${n} = ${ansExp}) → ${base}${toSuperscript(ansExp)}.`;
      } else {
        const m = randInt(2, 5);
        const n = randInt(2, 4);
        const k = randInt(1, m * n - 1);
        ansExp = m * n - k;
        expr = `(${base}${toSuperscript(m)})${toSuperscript(n)} : ${base}${toSuperscript(k)}`;
        expl = `Potencia de potencia (${m}×${n}=${m * n}) menos ${k} → ${base}${toSuperscript(ansExp)}.`;
      }
      const correct = `${base}${toSuperscript(ansExp)}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `${base}${toSuperscript(ansExp + 1)}`,
        `${base}${toSuperscript(Math.max(1, ansExp - 1))}`,
        `${base}${toSuperscript(ansExp + 2)}`,
        `${base * 2}${toSuperscript(ansExp)}`
      ]);
      return {
        category: 'e1_potenciasRaices',
        tier,
        badge: `Potencias · ${tierLabel(tier)}`,
        title: 'Expresa como una sola potencia:',
        promptHTML: `<div class="expr-box">${expr}</div>`,
        promptText: expr,
        options,
        correctIndex,
        correctText: correct,
        explanation: expl
      };
    }

    if (mode === 'negBase') {
      const base = pick([-2, -3, -4, -5]);
      const exp = base === -2 ? pick([2, 3, 4, 5]) : pick([2, 3]);
      const ans = Math.pow(base, exp);
      const { options, correctIndex } = buildNumericOptions(ans, [
        -ans, base * exp, -base * exp, ans + Math.abs(base)
      ]);
      return {
        category: 'e1_potenciasRaices',
        tier,
        badge: `Potencias base negativa · ${tierLabel(tier)}`,
        title: 'Calcula el valor exacto:',
        promptHTML: `<div class="expr-box">(−${Math.abs(base)})${toSuperscript(exp)}</div>`,
        promptText: `(${base})^${exp}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(ans),
        explanation: `Base negativa con exponente ${exp % 2 === 0 ? 'par → resultado positivo' : 'impar → resultado negativo'}: ${fmtSignedInt(ans)}.`
      };
    }

    const r1 = randInt(3, tier <= 2 ? 9 : 14);
    const r2 = randInt(2, tier <= 2 ? 7 : 12);
    const isSub = tier >= 3 && r1 > r2;
    const ans = isSub ? r1 - r2 : r1 + r2;
    const exprHTML = `${sqrtHTML(r1 * r1)} <span class="op-sym">${isSub ? '−' : '+'}</span> ${sqrtHTML(r2 * r2)}`;
    const { options, correctIndex } = buildNumericOptions(ans, [
      Math.round(Math.sqrt(r1 * r1 + r2 * r2)), isSub ? r1 + r2 : Math.abs(r1 - r2), ans + 2, ans - 1
    ], 0);
    return {
      category: 'e1_potenciasRaices',
      tier,
      badge: `Raíces cuadradas · ${tierLabel(tier)}`,
      title: 'Calcula:',
      promptHTML: `<div class="expr-box">${exprHTML}</div>`,
      promptText: `√${r1 * r1} ${isSub ? '-' : '+'} √${r2 * r2}`,
      options,
      correctIndex,
      correctText: String(ans),
      explanation: `√${r1 * r1} = ${r1} y √${r2 * r2} = ${r2} → ${r1} ${isSub ? '−' : '+'} ${r2} = ${ans}.`
    };
  }

  function generateE1Ecuaciones1(rawTier = 1) {
    const tier = clampTier(rawTier);
    let x, eq, expl;

    if (tier === 1) {
      x = randInt(2, 12);
      const a = randInt(2, 9);
      const b = randInt(1, 10);
      if (Math.random() < 0.5) {
        const rhs = x + b;
        eq = `x + ${b} = ${rhs}`;
        expl = `Restamos ${b}: x = ${rhs} − ${b} = ${x}.`;
      } else {
        const rhs = a * x;
        eq = `${a}x = ${rhs}`;
        expl = `Dividimos entre ${a}: x = ${rhs} : ${a} = ${x}.`;
      }
    } else if (tier === 2) {
      x = randInt(-6, 9) || 4;
      const a = randInt(2, 6);
      const b = randInt(-10, 10) || 3;
      const rhs = a * x + b;
      eq = `${fmtLinExpr(a, b)} = ${fmtSignedInt(rhs)}`;
      expl = `${a}x = ${rhs} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)} = ${a * x} → x = ${fmtSignedInt(x)}.`;
    } else if (tier === 3) {
      x = randInt(-6, 8) || 3;
      const c = randInt(1, 5);
      const a = c + randInt(1, 5);
      const b = randInt(-9, 9) || 4;
      const d = (a - c) * x + b;
      eq = `${fmtLinExpr(a, b)} = ${fmtLinExpr(c, d)}`;
      expl = `Agrupamos: (${a} − ${c})x = ${d} − (${b}) → ${a - c}x = ${d - b} → x = ${fmtSignedInt(x)}.`;
    } else if (tier === 4) {
      x = randInt(-5, 7) || 2;
      const a = randInt(2, 5);
      const b = randInt(-5, 5) || 2;
      const c = randInt(1, a - 1);
      const rhsConst = a * (x + b) - c * x;
      eq = `${a}(x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) = ${fmtLinExpr(c, rhsConst)}`;
      expl = `Desarrollamos: ${a}x ${a * b >= 0 ? '+ ' + a * b : '− ' + Math.abs(a * b)} = ${fmtLinExpr(c, rhsConst)} → ${a - c}x = ${(a - c) * x} → x = ${fmtSignedInt(x)}.`;
    } else {
      // Tier 5-6: paréntesis en ambos lados a(x + b) = c(x + d) + e
      x = randInt(-6, 8) || -3;
      const a = randInt(3, 6);
      const c = randInt(2, a - 1);
      const b = randInt(-5, 5) || 3;
      const d = randInt(-4, 4) || -2;
      const e = a * (x + b) - c * (x + d);
      eq = `${a}(x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) = ${c}(x ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)})${e !== 0 ? (e > 0 ? ' + ' + e : ' − ' + Math.abs(e)) : ''}`;
      expl = `Desarrollamos ambos lados y agrupamos: (${a} − ${c})x = ${(a - c) * x} → x = ${fmtSignedInt(x)}.`;
    }

    const { options, correctIndex } = buildNumericOptions(x, [-x, x + 1, x - 1, x + 2, x - 2]);
    return {
      category: 'e1_ecuaciones1',
      tier,
      badge: `Ecuaciones 1er grado · ${tierLabel(tier)}`,
      title: 'Resuelve la ecuación (halla x):',
      promptHTML: `<div class="expr-box expr-sm">${eq}</div>`,
      promptText: eq,
      options,
      correctIndex,
      correctText: fmtSignedInt(x),
      explanation: expl
    };
  }

  function generateE1Proporcionalidad(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['increase', 'decrease', 'findPct']);

    if (mode === 'findPct') {
      const pct = pick([10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
      const total = pick([20, 40, 50, 80, 100, 200]);
      const part = (pct * total) / 100;
      const { options, correctIndex } = buildNumericOptions(pct, [
        100 - pct, pct + 10, Math.max(5, pct - 10), Math.round(part), pct + 5
      ], 1);
      const opts = options.map(o => ({ ...o, html: `${o.text}%`, text: `${o.text}%` }));
      return {
        category: 'e1_proporcionalidad',
        tier,
        badge: `Porcentajes · ${tierLabel(tier)}`,
        title: '¿Qué porcentaje representa?',
        promptHTML: `<div class="prompt-text-box">De <strong>${total}</strong> alumnos, <strong>${part}</strong> hacen deporte. ¿Qué porcentaje es?</div>`,
        promptText: `${part} de ${total} en %`,
        options: opts,
        correctIndex,
        correctText: `${pct}%`,
        explanation: `(${part} / ${total}) × 100 = ${pct}%.`
      };
    }

    const isInc = mode === 'increase';
    const pct = pick(tier <= 2 ? [10, 20, 25] : [10, 15, 20, 21, 25, 30]);
    const base = pct === 21 ? pick([100, 200, 300]) : randInt(2, 10) * 20;
    const delta = (base * pct) / 100;
    const ans = isInc ? base + delta : base - delta;
    const { options, correctIndex } = buildNumericOptions(ans, [
      isInc ? base - delta : base + delta, delta, base + pct, base - pct
    ], 1);
    const opts = options.map(o => ({ ...o, html: `${o.text} €`, text: `${o.text} €` }));

    return {
      category: 'e1_proporcionalidad',
      tier,
      badge: `Aumentos y descuentos · ${tierLabel(tier)}`,
      title: isInc ? 'Calcula el precio tras el aumento:' : 'Calcula el precio tras la rebaja:',
      promptHTML: `<div class="prompt-text-box">Un artículo vale <strong>${base} €</strong> y ${isInc ? `sube un <strong>${pct}%</strong>` : `baja un <strong>${pct}%</strong>`}. ¿Precio final?</div>`,
      promptText: `${base}€ ${isInc ? '+' : '-'}${pct}%`,
      options: opts,
      correctIndex,
      correctText: `${ans} €`,
      explanation: `${pct}% de ${base} = ${delta} €. Precio final: ${base} ${isInc ? '+' : '−'} ${delta} = ${ans} €.`
    };
  }

  function generateE1Geometria(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['circle', 'pythagoras', 'trapezoid']);

    if (mode === 'circle') {
      const r = randInt(2, tier <= 2 ? 7 : 12);
      const askArea = Math.random() < 0.55;
      const ans = askArea ? r * r : 2 * r;
      const unit = askArea ? 'cm²' : 'cm';
      const correct = `${ans}π ${unit}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `${askArea ? 2 * r : r * r}π ${unit}`,
        `${ans + r}π ${unit}`,
        `${Math.max(2, ans - r)}π ${unit}`,
        `${r * 4}π ${unit}`,
        `${ans + 2 * r}π ${unit}`,
        `${ans + 2}π ${unit}`
      ]);
      return {
        category: 'e1_geometria',
        tier,
        badge: `Circunferencia y círculo · ${tierLabel(tier)}`,
        title: askArea ? 'Calcula el ÁREA del círculo (en función de π):' : 'Calcula la LONGITUD de la circunferencia:',
        promptHTML: `<div class="expr-box expr-sm">Radio r = ${r} cm</div>`,
        promptText: `${askArea ? 'Área círculo' : 'Longitud circunferencia'} r=${r}`,
        options,
        correctIndex,
        correctText: correct,
        explanation: askArea
          ? `A = π · r² = π · ${r}² = ${ans}π cm².`
          : `L = 2 · π · r = 2 · π · ${r} = ${ans}π cm.`
      };
    }

    if (mode === 'pythagoras') {
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
      const [a, b, c] = pick(tier <= 2 ? triples.slice(0, 3) : triples);
      const { options, correctIndex } = buildNumericOptions(c, [a + b, c + 1, c - 1, c + 2], 2);
      const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
      return {
        category: 'e1_geometria',
        tier,
        badge: `Pitágoras básico · ${tierLabel(tier)}`,
        title: 'Halla la hipotenusa del triángulo rectángulo:',
        promptHTML: `<div class="expr-box expr-sm">Catetos: ${a} cm y ${b} cm</div>`,
        promptText: `Hipotenusa con catetos ${a} y ${b}`,
        options: opts,
        correctIndex,
        correctText: `${c} cm`,
        explanation: `h = √(${a}² + ${b}²) = √(${a * a} + ${b * b}) = √${c * c} = ${c} cm.`
      };
    }

    const B = randInt(6, 14);
    const b = randInt(2, B - 2);
    const h = (B + b) % 2 === 0 ? randInt(3, 9) : randInt(2, 5) * 2;
    const ans = ((B + b) * h) / 2;
    const { options, correctIndex } = buildNumericOptions(ans, [
      (B + b) * h, B * h, ans + h, Math.max(2, ans - b)
    ], 1);
    const opts = options.map(o => ({ ...o, html: `${o.text} cm²`, text: `${o.text} cm²` }));
    return {
      category: 'e1_geometria',
      tier,
      badge: `Áreas (Trapecio) · ${tierLabel(tier)}`,
      title: 'Calcula el área del trapecio:',
      promptHTML: `<div class="expr-box expr-sm">Bases ${B} cm y ${b} cm · Altura ${h} cm</div>`,
      promptText: `Trapecio B=${B}, b=${b}, h=${h}`,
      options: opts,
      correctIndex,
      correctText: `${ans} cm²`,
      explanation: `A = ((B + b) · h) / 2 = ((${B} + ${b}) · ${h}) / 2 = ${ans} cm².`
    };
  }

  // =========================================================================
  // 2º ESO
  // =========================================================================

  function generateE2PotenciasNotacion(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['negExp', 'sciNot', 'lawNeg']);

    if (mode === 'negExp') {
      const base = pick([2, 3, 4, 5, 10]);
      const exp = base <= 3 ? pick([1, 2, 3]) : pick([1, 2]);
      const den = Math.pow(base, exp);
      const { options, correctIndex } = buildFractionOptions({ n: 1, d: den }, [
        { n: -den, d: 1 }, { n: 1, d: base * exp }, { n: den, d: 1 }, { n: -1, d: den }
      ], true);
      return {
        category: 'e2_potenciasNotacion',
        tier,
        badge: `Exponentes negativos · ${tierLabel(tier)}`,
        title: 'Calcula el valor de la potencia:',
        promptHTML: `<div class="expr-box">${base}${toSuperscript('-' + exp)}</div>`,
        promptText: `${base}^(-${exp})`,
        options,
        correctIndex,
        correctText: `1/${den}`,
        explanation: `a⁻ⁿ = 1 / aⁿ → ${base}⁻${toSuperscript(exp)} = 1 / ${base}${toSuperscript(exp)} = 1/${den}.`
      };
    }

    if (mode === 'sciNot') {
      const digit1 = randInt(1, 9);
      const digit2 = randInt(1, 9);
      if (tier <= 2) {
        const exp = randInt(3, 6);
        const val = (digit1 * 10 + digit2) * Math.pow(10, exp - 1);
        const correct = `${digit1},${digit2} × 10${toSuperscript(exp)}`;
        const { options, correctIndex } = buildChoiceOptions(correct, [
          `${digit1},${digit2} × 10${toSuperscript(exp - 1)}`,
          `${digit1},${digit2} × 10${toSuperscript(exp + 1)}`,
          `${digit1}${digit2} × 10${toSuperscript(exp)}`,
          `${digit1},${digit2} × 10${toSuperscript('-' + exp)}`
        ]);
        return {
          category: 'e2_potenciasNotacion',
          tier,
          badge: `Notación científica · ${tierLabel(tier)}`,
          title: 'Expresa en notación científica:',
          promptHTML: `<div class="expr-box">${val.toLocaleString('es-ES')}</div>`,
          promptText: `Notación científica de ${val}`,
          options,
          correctIndex,
          correctText: correct,
          explanation: `Dejamos una cifra entera (${digit1},${digit2}) y contamos ${exp} lugares hacia la izquierda → ${correct}.`
        };
      }
      const exp = randInt(2, 4);
      const decStr = '0,' + '0'.repeat(exp - 1) + `${digit1}${digit2}`;
      const correct = `${digit1},${digit2} × 10${toSuperscript('-' + exp)}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `${digit1},${digit2} × 10${toSuperscript('-' + (exp + 1))}`,
        `${digit1},${digit2} × 10${toSuperscript('-' + Math.max(1, exp - 1))}`,
        `${digit1},${digit2} × 10${toSuperscript(exp)}`,
        `${digit1}${digit2} × 10${toSuperscript('-' + exp)}`
      ]);
      return {
        category: 'e2_potenciasNotacion',
        tier,
        badge: `Notación científica · ${tierLabel(tier)}`,
        title: 'Expresa en notación científica:',
        promptHTML: `<div class="expr-box">${decStr}</div>`,
        promptText: `Notación científica de ${decStr}`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `Movemos la coma ${exp} puestos a la derecha → exponente negativo: ${correct}.`
      };
    }

    const base = pick([2, 3, 5, 7]);
    const m = randInt(-4, 6);
    const n = randInt(-5, -1);
    const isMul = Math.random() < 0.5;
    const ansExp = isMul ? m + n : m - n;
    const correct = ansExp === 0 ? '1' : `${base}${toSuperscript(ansExp)}`;
    const expr = `${base}${toSuperscript(m)} ${isMul ? '·' : ':'} ${base}${toSuperscript(n)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `${base}${toSuperscript(isMul ? m - n : m + n)}`,
      `${base}${toSuperscript(ansExp + 1)}`,
      `${base}${toSuperscript(ansExp - 1)}`,
      `${base}${toSuperscript(-ansExp)}`
    ]);
    return {
      category: 'e2_potenciasNotacion',
      tier,
      badge: `Potencias enteras · ${tierLabel(tier)}`,
      title: 'Simplifica como una sola potencia:',
      promptHTML: `<div class="expr-box">${expr}</div>`,
      promptText: expr,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Exponente: ${m} ${isMul ? '+' : '−'} (${n}) = ${ansExp} → ${correct}.`
    };
  }

  function generateE2Polinomios(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier === 1) {
      // Valor numérico P(a)
      const c2 = randInt(1, 3);
      const c1 = randInt(-5, 5) || 2;
      const c0 = randInt(-6, 6);
      const val = randInt(-3, 4) || 2;
      const ans = c2 * val * val + c1 * val + c0;
      const poly = formatPoly([c2, c1, c0]);
      const { options, correctIndex } = buildNumericOptions(ans, [
        -ans, c2 * val + c1 * val + c0, ans + 2, ans - 2, ans + c1
      ]);
      return {
        category: 'e2_polinomios',
        tier,
        badge: `Valor numérico · ${tierLabel(tier)}`,
        title: `Calcula P(${fmtSignedInt(val)}):`,
        promptHTML: `<div class="expr-box expr-sm">P(x) = ${poly}</div>`,
        promptText: `P(${val}) para P(x) = ${poly}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(ans),
        explanation: `Sustituimos x = ${fmtSignedInt(val)}: ${c2}·(${val})² ${c1 >= 0 ? '+' : '−'} ${Math.abs(c1)}·(${val}) ${c0 >= 0 ? '+' : '−'} ${Math.abs(c0)} = ${fmtSignedInt(ans)}.`
      };
    }

    if (tier === 2) {
      // Suma o resta de polinomios de grado 2
      const a2 = randInt(1, 5), a1 = randInt(-5, 5) || 2, a0 = randInt(-5, 5);
      const b2 = randInt(1, 4), b1 = randInt(-5, 5) || -3, b0 = randInt(-5, 5);
      const isAdd = Math.random() < 0.5;
      const r2 = isAdd ? a2 + b2 : a2 - b2;
      const r1 = isAdd ? a1 + b1 : a1 - b1;
      const r0 = isAdd ? a0 + b0 : a0 - b0;
      const ans = formatPoly([r2, r1, r0]);
      const { options, correctIndex } = buildChoiceOptions(ans, [
        formatPoly([r2, isAdd ? a1 - b1 : a1 + b1, r0]),
        formatPoly([r2, r1, isAdd ? a0 - b0 : a0 + b0]),
        formatPoly([a2 + b2, a1 + b1, a0 + b0]),
        formatPoly([r2 + 1, r1, r0]),
        formatPoly([r2, r1 + 1, r0]),
        formatPoly([r2, r1, r0 + 2]),
        formatPoly([r2 + 2, r1 - 1, r0])
      ]);
      const pA = formatPoly([a2, a1, a0]);
      const pB = formatPoly([b2, b1, b0]);
      return {
        category: 'e2_polinomios',
        tier,
        badge: `Operar polinomios · ${tierLabel(tier)}`,
        title: 'Opera y reduce términos semejantes:',
        promptHTML: `<div class="expr-box expr-xs">(${pA}) ${isAdd ? '+' : '−'} (${pB})</div>`,
        promptText: `(${pA}) ${isAdd ? '+' : '-'} (${pB})`,
        options,
        correctIndex,
        correctText: ans,
        explanation: `Agrupando coeficientes de x², x e independiente obtenemos ${ans}.`
      };
    }

    // Identidades notables (tier 3 -> 6)
    const a = tier === 3 ? 1 : tier === 4 ? randInt(2, 3) : randInt(3, 5);
    const b = randInt(2, tier <= 3 ? 7 : tier === 4 ? 5 : 7);
    const kind = pick(['sumSq', 'diffSq', 'sumDiff']);
    const axStr = a === 1 ? 'x' : `${a}x`;

    if (kind === 'sumDiff') {
      const ans = formatPoly([a * a, 0, -b * b]);
      const { options, correctIndex } = buildChoiceOptions(ans, [
        formatPoly([a * a, 0, b * b]),
        formatPoly([a * a, -2 * a * b, b * b]),
        formatPoly([a, 0, -b * b]),
        formatPoly([a * a, 2 * a * b, -b * b])
      ]);
      return {
        category: 'e2_polinomios',
        tier,
        badge: `Identidades notables · ${tierLabel(tier)}`,
        title: 'Desarrolla la identidad notable:',
        promptHTML: `<div class="expr-box expr-sm">(${axStr} + ${b})(${axStr} − ${b})</div>`,
        promptText: `(${axStr} + ${b})(${axStr} - ${b})`,
        options,
        correctIndex,
        correctText: ans,
        explanation: `(A + B)(A − B) = A² − B² = ${ans}.`
      };
    }

    const isSum = kind === 'sumSq';
    const mid = isSum ? 2 * a * b : -2 * a * b;
    const ans = formatPoly([a * a, mid, b * b]);
    const { options, correctIndex } = buildChoiceOptions(ans, [
      formatPoly([a * a, 0, isSum ? b * b : -b * b]),
      formatPoly([a * a, -mid, b * b]),
      formatPoly([a * a, isSum ? a * b : -a * b, b * b]),
      formatPoly([a * a, mid, -b * b])
    ]);
    return {
      category: 'e2_polinomios',
      tier,
      badge: `Identidades notables · ${tierLabel(tier)}`,
      title: 'Desarrolla el cuadrado:',
      promptHTML: `<div class="expr-box">(${axStr} ${isSum ? '+' : '−'} ${b})²</div>`,
      promptText: `(${axStr} ${isSum ? '+' : '-'} ${b})²`,
      options,
      correctIndex,
      correctText: ans,
      explanation: `(A ${isSum ? '+' : '−'} B)² = A² ${isSum ? '+' : '−'} 2AB + B² = ${ans}.`
    };
  }

  function generateE2Ecuaciones(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier === 1) {
      // Ecuación de 2º grado incompleta: x² - k² = 0
      const r = randInt(2, 10);
      const correct = `x = ${r} y x = −${r}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `Solo x = ${r}`,
        `x = ${r * r} y x = −${r * r}`,
        `x = ${r + 1} y x = −${r + 1}`,
        `Sin solución real`
      ]);
      return {
        category: 'e2_ecuaciones',
        tier,
        badge: `Ecuación 2º grado · ${tierLabel(tier)}`,
        title: 'Resuelve la ecuación:',
        promptHTML: `<div class="expr-box">x² − ${r * r} = 0</div>`,
        promptText: `x² - ${r * r} = 0`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `x² = ${r * r} → x = ±√${r * r} → ${correct}.`
      };
    }

    if (tier === 2) {
      // Incompleta: ax² + bx = 0
      const a = randInt(1, 3);
      const r = randInt(-7, 7) || 4;
      const b = -a * r;
      const poly = formatPoly([a, b, 0]);
      const correct = `x = 0 y x = ${fmtSignedInt(r)}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `x = 0 y x = ${fmtSignedInt(-r)}`,
        `Solo x = ${fmtSignedInt(r)}`,
        `x = ${fmtSignedInt(r)} y x = ${fmtSignedInt(-r)}`,
        `x = 0 y x = ${fmtSignedInt(b)}`
      ]);
      return {
        category: 'e2_ecuaciones',
        tier,
        badge: `Ecuación 2º grado · ${tierLabel(tier)}`,
        title: 'Resuelve sacando factor común:',
        promptHTML: `<div class="expr-box">${poly} = 0</div>`,
        promptText: `${poly} = 0`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `Factor común x(${fmtLinExpr(a, b)}) = 0 → ${correct}.`
      };
    }

    // Completa con raíces enteras r1, r2
    let r1 = randInt(-5, 6);
    let r2 = randInt(-5, 6);
    while (r1 === r2 || (r1 === 0 && r2 === 0)) r2 = randInt(-6, 6);
    if (r1 > r2) { const tmp = r1; r1 = r2; r2 = tmp; }
    const b = -(r1 + r2);
    const c = r1 * r2;
    const poly = formatPoly([1, b, c]);
    const correct = `x = ${fmtSignedInt(r1)} y x = ${fmtSignedInt(r2)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `x = ${fmtSignedInt(-r2)} y x = ${fmtSignedInt(-r1)}`,
      `x = ${fmtSignedInt(r1)} y x = ${fmtSignedInt(-r2)}`,
      `x = ${fmtSignedInt(-r1)} y x = ${fmtSignedInt(r2)}`,
      `x = ${fmtSignedInt(r1 + 1)} y x = ${fmtSignedInt(r2 + 1)}`,
      `x = ${fmtSignedInt(r1 - 1)} y x = ${fmtSignedInt(r2 + 1)}`,
      `x = ${fmtSignedInt(r1 + 2)} y x = ${fmtSignedInt(r2)}`
    ]);
    return {
      category: 'e2_ecuaciones',
      tier,
      badge: `Ecuación 2º grado · ${tierLabel(tier)}`,
      title: 'Resuelve la ecuación de 2º grado:',
      promptHTML: `<div class="expr-box expr-sm">${poly} = 0</div>`,
      promptText: `${poly} = 0`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Aplicando la fórmula cuadrática (o factorizando ${fmtFactor(r1)}${fmtFactor(r2)} = 0): ${correct}.`
    };
  }

  function generateE2Sistemas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const x = randInt(tier === 1 ? 1 : -4, tier === 1 ? 7 : 6) || 2;
    const y = randInt(tier === 1 ? 1 : -4, tier === 1 ? 7 : 6) || 3;
    let a1, b1, a2, b2;

    if (tier === 1) {
      a1 = 1; b1 = 1; a2 = 1; b2 = -1;
    } else if (tier === 2) {
      a1 = 1; b1 = 1; a2 = randInt(2, 3); b2 = -1;
    } else {
      do {
        a1 = randInt(1, 3);
        b1 = pick([-2, -1, 1, 2]);
        a2 = randInt(1, 3);
        b2 = pick([-3, -1, 1, 3]);
      } while (a1 * b2 - a2 * b1 === 0);
    }

    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const eq1 = fmt2VarEq(a1, b1, c1);
    const eq2 = fmt2VarEq(a2, b2, c2);
    const correct = `x = ${fmtSignedInt(x)}, y = ${fmtSignedInt(y)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `x = ${fmtSignedInt(y)}, y = ${fmtSignedInt(x)}`,
      `x = ${fmtSignedInt(-x)}, y = ${fmtSignedInt(y)}`,
      `x = ${fmtSignedInt(x)}, y = ${fmtSignedInt(-y)}`,
      `x = ${fmtSignedInt(x + 1)}, y = ${fmtSignedInt(y - 1)}`,
      `x = ${fmtSignedInt(x - 1)}, y = ${fmtSignedInt(y + 1)}`
    ]);

    return {
      category: 'e2_sistemas',
      tier,
      badge: `Sistemas 2×2 · ${tierLabel(tier)}`,
      title: 'Resuelve el sistema de ecuaciones:',
      promptHTML: systemHTML(eq1, eq2),
      promptText: `{ ${eq1} ; ${eq2} }`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Comprobamos: ${a1}·(${x}) + (${b1})·(${y}) = ${c1} y ${a2}·(${x}) + (${b2})·(${y}) = ${c2} → ${correct}.`
    };
  }

  function generateE2Proporcionalidad(rawTier = 1) {
    const tier = clampTier(rawTier);
    // Proporcionalidad inversa (clásica de 2º ESO)
    const pairs = tier <= 2
      ? [[2, 6, 3, 4], [3, 8, 4, 6], [4, 6, 3, 8], [2, 10, 5, 4], [3, 10, 6, 5]]
      : [[4, 9, 6, 6], [6, 8, 4, 12], [5, 12, 6, 10], [8, 9, 6, 12], [4, 15, 10, 6]];
    const [w1, t1, w2, ans] = pick(pairs);
    const scenario = pick([
      { subj: 'obreros', verb: 'tardan', unit: 'días' },
      { subj: 'grifos iguales', verb: 'llenan un depósito en', unit: 'horas' },
      { subj: 'máquinas', verb: 'hacen un pedido en', unit: 'horas' }
    ]);
    const directWrong = Math.round((t1 * w2) / w1);
    const { options, correctIndex } = buildNumericOptions(ans, [
      directWrong, ans + 2, Math.max(1, ans - 2), t1 + (w1 - w2), ans * 2
    ], 1);
    const opts = options.map(o => ({ ...o, html: `${o.text} ${scenario.unit}`, text: `${o.text} ${scenario.unit}` }));

    return {
      category: 'e2_proporcionalidad',
      tier,
      badge: `Proporcionalidad inversa · ${tierLabel(tier)}`,
      title: 'Resuelve (proporcionalidad inversa):',
      promptHTML: `<div class="prompt-text-box">Si <strong>${w1} ${scenario.subj}</strong> ${scenario.verb} <strong>${t1} ${scenario.unit}</strong>, ¿cuánto tardarán <strong>${w2} ${scenario.subj}</strong>?</div>`,
      promptText: `${w1} tardan ${t1}, ¿${w2}?`,
      options: opts,
      correctIndex,
      correctText: `${ans} ${scenario.unit}`,
      explanation: `Es inversa (a más ${scenario.subj}, menos tiempo): ${w1} × ${t1} = ${w2} × x → x = ${w1 * t1} : ${w2} = ${ans} ${scenario.unit}.`
    };
  }

  function generateE2PitagorasTales(rawTier = 1) {
    const tier = clampTier(rawTier);
    if (Math.random() < 0.55) {
      // Pitágoras (hallar un cateto para subir el nivel respecto a 1º ESO)
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25]];
      const [a, b, c] = pick(tier <= 2 ? triples.slice(0, 4) : triples);
      const { options, correctIndex } = buildNumericOptions(b, [
        c - a, c + a, b + 2, Math.max(1, b - 2)
      ], 1);
      const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
      return {
        category: 'e2_pitagorasTales',
        tier,
        badge: `Teorema de Pitágoras · ${tierLabel(tier)}`,
        title: 'Halla el cateto desconocido:',
        promptHTML: `<div class="expr-box expr-sm">Hipotenusa = ${c} cm · Un cateto = ${a} cm</div>`,
        promptText: `Cateto con h=${c} y a=${a}`,
        options: opts,
        correctIndex,
        correctText: `${b} cm`,
        explanation: `b = √(${c}² − ${a}²) = √(${c * c} − ${a * a}) = √${b * b} = ${b} cm.`
      };
    }

    // Semejanza / Teorema de Tales
    const k = pick([2, 3, 4]);
    if (tier >= 3 && Math.random() < 0.5) {
      // Relación de áreas con razón de semejanza k
      const area1 = randInt(4, 15);
      const ans = area1 * k * k;
      const { options, correctIndex } = buildNumericOptions(ans, [
        area1 * k, area1 + k * k, area1 * k * 2, ans + area1
      ], 1);
      const opts = options.map(o => ({ ...o, html: `${o.text} cm²`, text: `${o.text} cm²` }));
      return {
        category: 'e2_pitagorasTales',
        tier,
        badge: `Semejanza (áreas) · ${tierLabel(tier)}`,
        title: 'Figuras semejantes:',
        promptHTML: `<div class="prompt-text-box">Dos figuras son semejantes con razón <strong>k = ${k}</strong>. Si la pequeña tiene área <strong>${area1} cm²</strong>, ¿área de la grande?</div>`,
        promptText: `Área semejante k=${k}, A1=${area1}`,
        options: opts,
        correctIndex,
        correctText: `${ans} cm²`,
        explanation: `Las áreas se multiplican por k² = ${k}² = ${k * k}: ${area1} × ${k * k} = ${ans} cm².`
      };
    }

    const s1 = randInt(2, 6);
    let s2 = randInt(3, 8);
    while (s2 === s1) s2 = randInt(3, 9);
    const big1 = s1 * k;
    const ans = s2 * k;
    const { options, correctIndex } = buildNumericOptions(ans, [
      s2 + (big1 - s1), ans + k, Math.max(1, ans - k), s1 * s2
    ], 1);
    const opts = options.map(o => ({ ...o, html: `${o.text} cm`, text: `${o.text} cm` }));
    return {
      category: 'e2_pitagorasTales',
      tier,
      badge: `Teorema de Tales · ${tierLabel(tier)}`,
      title: 'Halla el segmento proporcional (Tales):',
      promptHTML: `<div class="expr-box frac-expr">${rawFracHTML(s1, s2)} <span class="op-sym">=</span> <span class="frac"><span class="num">${big1}</span><span class="den">x</span></span></div>`,
      promptText: `${s1}/${s2} = ${big1}/x`,
      options: opts,
      correctIndex,
      correctText: `${ans} cm`,
      explanation: `Razón k = ${big1}/${s1} = ${k} → x = ${s2} × ${k} = ${ans} cm.`
    };
  }

  function generateE2FuncionesLineales(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier <= 2) {
      const m = pick([-4, -3, -2, 2, 3, 4, 5]);
      const n = randInt(-7, 7) || 3;
      const askSlope = Math.random() < 0.5;
      const expr = `f(x) = ${fmtLinExpr(m, n)}`;
      if (askSlope) {
        const { options, correctIndex } = buildNumericOptions(m, [n, -m, m + 1, -n]);
        return {
          category: 'e2_funcionesLineales',
          tier,
          badge: `Función lineal · ${tierLabel(tier)}`,
          title: '¿Cuál es la PENDIENTE (m) de la recta?',
          promptHTML: `<div class="expr-box">${expr}</div>`,
          promptText: `Pendiente de ${expr}`,
          options,
          correctIndex,
          correctText: fmtSignedInt(m),
          explanation: `En y = mx + n, la pendiente es el coeficiente de x: m = ${fmtSignedInt(m)}.`
        };
      }
      const xVal = randInt(-3, 4) || 2;
      const ans = m * xVal + n;
      const { options, correctIndex } = buildNumericOptions(ans, [
        -ans, m * xVal - n, m + xVal + n, ans + 2
      ]);
      return {
        category: 'e2_funcionesLineales',
        tier,
        badge: `Función lineal · ${tierLabel(tier)}`,
        title: `Calcula f(${fmtSignedInt(xVal)}):`,
        promptHTML: `<div class="expr-box">${expr}</div>`,
        promptText: `f(${xVal}) para ${expr}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(ans),
        explanation: `f(${xVal}) = ${m}·(${xVal}) ${n >= 0 ? '+ ' + n : '− ' + Math.abs(n)} = ${fmtSignedInt(ans)}.`
      };
    }

    // Pendiente entre dos puntos A(x1, y1) y B(x2, y2)
    const m = pick([-3, -2, -1, 1, 2, 3, 4]);
    const x1 = randInt(-3, 3);
    const dx = randInt(2, 4);
    const x2 = x1 + dx;
    const y1 = randInt(-4, 5);
    const y2 = y1 + m * dx;
    const { options, correctIndex } = buildNumericOptions(m, [-m, m + 1, m - 1, y2 - y1]);
    return {
      category: 'e2_funcionesLineales',
      tier,
      badge: `Pendiente entre puntos · ${tierLabel(tier)}`,
      title: 'Halla la pendiente de la recta que pasa por A y B:',
      promptHTML: `<div class="expr-box expr-sm">A(${fmtSignedInt(x1)}, ${fmtSignedInt(y1)}) y B(${fmtSignedInt(x2)}, ${fmtSignedInt(y2)})</div>`,
      promptText: `Pendiente entre (${x1},${y1}) y (${x2},${y2})`,
      options,
      correctIndex,
      correctText: fmtSignedInt(m),
      explanation: `m = (y₂ − y₁) / (x₂ − x₁) = (${y2} − (${y1})) / (${x2} − (${x1})) = ${y2 - y1} / ${dx} = ${fmtSignedInt(m)}.`
    };
  }

  // =========================================================================
  // 3º ESO
  // =========================================================================

  function generateE3Radicales(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['extract', 'sumLike', 'fracExp']);

    if (mode === 'extract') {
      const base = pick([2, 3, 5, 7]);
      const out = randInt(2, tier <= 2 ? 4 : 6);
      const rad = out * out * base;
      const correct = fmtRadTerm(out, base);
      const { options, correctIndex } = buildChoiceOptions(correct, [
        fmtRadTerm(base, out),
        fmtRadTerm(out * out, base),
        fmtRadTerm(out + 1, base),
        fmtRadTerm(out, base * 2)
      ]);
      return {
        category: 'e3_radicales',
        tier,
        badge: `Extraer factores · ${tierLabel(tier)}`,
        title: 'Simplifica el radical extrayendo factores:',
        promptHTML: `<div class="expr-box">${sqrtHTML(rad)}</div>`,
        promptText: `√${rad}`,
        options,
        correctIndex,
        correctText: correct.text,
        explanation: `√${rad} = √(${out}² · ${base}) = ${correct.text}.`
      };
    }

    if (mode === 'sumLike') {
      const k = pick([2, 3, 5]);
      const a = randInt(2, 6);
      const b = randInt(1, 5);
      const isAdd = Math.random() < 0.6;
      const coef = isAdd ? a + b : a - b;
      if (coef === 0) return generateE3Radicales(tier);
      const ansObj = fmtRadTerm(coef, k);
      const { options, correctIndex } = buildChoiceOptions(
        ansObj,
        [
          fmtRadTerm(a + b, 2 * k),
          fmtRadTerm(coef + 1, k),
          fmtRadTerm(coef - 1, k),
          fmtRadTerm(a * b, k),
          fmtRadTerm(-coef, k)
        ]
      );
      return {
        category: 'e3_radicales',
        tier,
        badge: `Operar radicales · ${tierLabel(tier)}`,
        title: 'Opera los radicales semejantes:',
        promptHTML: `<div class="expr-box">${fmtRadTerm(a, k).html} <span class="op-sym">${isAdd ? '+' : '−'}</span> ${fmtRadTerm(b, k).html}</div>`,
        promptText: `${a}√${k} ${isAdd ? '+' : '-'} ${b}√${k}`,
        options,
        correctIndex,
        correctText: ansObj.text,
        explanation: `Son radicales semejantes: (${a} ${isAdd ? '+' : '−'} ${b})√${k} = ${ansObj.text}.`
      };
    }

    // Potencia de exponente fraccionario
    const cases = [
      { base: 4, num: 1, den: 2, ans: 2 },
      { base: 9, num: 1, den: 2, ans: 3 },
      { base: 16, num: 1, den: 2, ans: 4 },
      { base: 8, num: 1, den: 3, ans: 2 },
      { base: 27, num: 1, den: 3, ans: 3 },
      { base: 8, num: 2, den: 3, ans: 4 },
      { base: 16, num: 3, den: 4, ans: 8 },
      { base: 27, num: 2, den: 3, ans: 9 }
    ];
    const item = pick(tier <= 2 ? cases.slice(0, 5) : cases.slice(3));
    const { options, correctIndex } = buildNumericOptions(item.ans, [
      Math.round((item.base * item.num) / item.den), item.ans * 2, item.ans + 1, Math.max(1, item.ans - 1)
    ], 1);
    return {
      category: 'e3_radicales',
      tier,
      badge: `Exponente fraccionario · ${tierLabel(tier)}`,
      title: 'Calcula el valor exacto:',
      promptHTML: `<div class="expr-box"><span class="inline-expr">${item.base}<sup class="sup-frac">${item.num}/${item.den}</sup></span></div>`,
      promptText: `${item.base}^(${item.num}/${item.den})`,
      options,
      correctIndex,
      correctText: String(item.ans),
      explanation: `${item.base}^(${item.num}/${item.den}) = (${item.den}√${item.base})^${item.num} = ${item.ans}.`
    };
  }

  function generateE3PolinomiosRuffini(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier <= 2) {
      // Teorema del resto: resto de dividir P(x) entre (x - a) es P(a)
      const a = pick([-2, -1, 1, 2, 3]);
      const c2 = randInt(1, 3);
      const c1 = randInt(-4, 4) || 2;
      const c0 = randInt(-5, 5);
      const rem = c2 * a * a + c1 * a + c0;
      const poly = formatPoly([c2, c1, c0]);
      const divStr = a > 0 ? `(x − ${a})` : `(x + ${Math.abs(a)})`;
      const { options, correctIndex } = buildNumericOptions(rem, [
        c2 * (-a) * (-a) + c1 * (-a) + c0, -rem, rem + 2, rem - 2, c0
      ]);
      return {
        category: 'e3_polinomiosRuffini',
        tier,
        badge: `Teorema del resto · ${tierLabel(tier)}`,
        title: `Halla el RESTO al dividir P(x) entre ${divStr}:`,
        promptHTML: `<div class="expr-box expr-sm">P(x) = ${poly}</div>`,
        promptText: `Resto de (${poly}) : ${divStr}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(rem),
        explanation: `Por el teorema del resto, R = P(${fmtSignedInt(a)}) = ${c2}·(${a})² ${c1 >= 0 ? '+' : '−'} ${Math.abs(c1)}·(${a}) ${c0 >= 0 ? '+' : '−'} ${Math.abs(c0)} = ${fmtSignedInt(rem)}.`
      };
    }

    // Factorización de x² + bx + c
    let r1 = randInt(-6, 6);
    let r2 = randInt(-6, 6);
    while (r1 === 0 || r2 === 0 || r1 === r2) {
      r1 = randInt(-6, 6) || 2;
      r2 = randInt(-6, 6) || -3;
    }
    if (r1 > r2) { const tmp = r1; r1 = r2; r2 = tmp; }
    const b = -(r1 + r2);
    const c = r1 * r2;
    const poly = formatPoly([1, b, c]);
    const correct = `${fmtFactor(r1)}${fmtFactor(r2)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `${fmtFactor(-r1)}${fmtFactor(-r2)}`,
      `${fmtFactor(r1)}${fmtFactor(-r2)}`,
      `${fmtFactor(-r1)}${fmtFactor(r2)}`,
      `${fmtFactor(r1 + 1)}${fmtFactor(r2 - 1)}`,
      `${fmtFactor(r1 - 1)}${fmtFactor(r2 + 1)}`,
      `${fmtFactor(r1 + 2)}${fmtFactor(r2)}`
    ]);
    return {
      category: 'e3_polinomiosRuffini',
      tier,
      badge: `Factorización · ${tierLabel(tier)}`,
      title: 'Factoriza el polinomio:',
      promptHTML: `<div class="expr-box expr-sm">${poly}</div>`,
      promptText: `Factoriza ${poly}`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Las raíces son ${fmtSignedInt(r1)} y ${fmtSignedInt(r2)} (suman ${fmtSignedInt(-b)} y multiplican ${fmtSignedInt(c)}) → ${correct}.`
    };
  }

  function generateE3Ecuaciones2(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier === 2 && Math.random() < 0.5) {
      // Número de soluciones reales mediante el discriminante Δ = b² - 4ac
      const type = pick(['two', 'one', 'none']);
      let a = 1, b, c, ansText, expl;
      if (type === 'two') {
        b = randInt(4, 7);
        c = randInt(1, 3);
        ansText = '2 soluciones reales';
        expl = `Δ = ${b}² − 4·1·${c} = ${b * b - 4 * c} > 0 → 2 soluciones reales distintas.`;
      } else if (type === 'one') {
        const k = randInt(2, 6);
        b = 2 * k;
        c = k * k;
        ansText = '1 solución doble';
        expl = `Δ = ${b}² − 4·1·${c} = 0 → 1 solución real doble.`;
      } else {
        b = randInt(1, 3);
        c = randInt(4, 9);
        ansText = 'Ninguna solución real';
        expl = `Δ = ${b}² − 4·1·${c} = ${b * b - 4 * c} < 0 → ninguna solución real.`;
      }
      const poly = formatPoly([a, b, c]);
      const all = ['2 soluciones reales', '1 solución doble', 'Ninguna solución real', 'Infinitas soluciones'];
      const { options, correctIndex } = buildChoiceOptions(ansText, all.filter(x => x !== ansText));
      return {
        category: 'e3_ecuaciones2',
        tier,
        badge: `Discriminante (Δ) · ${tierLabel(tier)}`,
        title: '¿Cuántas soluciones reales tiene?',
        promptHTML: `<div class="expr-box expr-sm">${poly} = 0</div>`,
        promptText: `Nº soluciones de ${poly} = 0`,
        options,
        correctIndex,
        correctText: ansText,
        explanation: expl
      };
    }

    if (tier === 4 && Math.random() < 0.5) {
      // Ecuación bicuadrada sencilla: x⁴ - (p²+q²)x² + p²q² = 0
      const p = pick([1, 2]);
      const q = pick([3, 4]);
      const b = -(p * p + q * q);
      const c = p * p * q * q;
      const poly = `x⁴ − ${Math.abs(b)}x² + ${c}`;
      const correct = `±${p} y ±${q}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `±${p * p} y ±${q * q}`,
        `Solo ${p} y ${q}`,
        `±${p} y ±${q + 1}`,
        `±${p + 1} y ±${q}`
      ]);
      return {
        category: 'e3_ecuaciones2',
        tier,
        badge: `Ecuación bicuadrada · ${tierLabel(tier)}`,
        title: 'Resuelve la ecuación bicuadrada (z = x²):',
        promptHTML: `<div class="expr-box expr-sm">${poly} = 0</div>`,
        promptText: `${poly} = 0`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `Con z = x²: z² − ${Math.abs(b)}z + ${c} = 0 → z = ${p * p}, ${q * q} → x = ${correct}.`
      };
    }

    // Completa (a = 2 en tier 3-4, a = 2..3 en tier 5-6)
    const a = tier >= 5 ? pick([2, 3]) : tier >= 3 ? pick([1, 2]) : 1;
    const rBound = tier >= 5 ? 6 : 4;
    let r1 = randInt(-rBound, rBound + 1) || 2;
    let r2 = randInt(-rBound, rBound + 1) || -3;
    while (r1 === r2) r2++;
    if (r1 > r2) { const t = r1; r1 = r2; r2 = t; }
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const poly = formatPoly([a, b, c]);
    const correct = `x = ${fmtSignedInt(r1)} y x = ${fmtSignedInt(r2)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `x = ${fmtSignedInt(-r2)} y x = ${fmtSignedInt(-r1)}`,
      `x = ${fmtSignedInt(r1)} y x = ${fmtSignedInt(-r2)}`,
      `x = ${fmtSignedInt(-r1)} y x = ${fmtSignedInt(r2)}`,
      `x = ${fmtSignedInt(r1 + 1)} y x = ${fmtSignedInt(r2 - 1)}`,
      `x = ${fmtSignedInt(r1 - 1)} y x = ${fmtSignedInt(r2 + 1)}`,
      `x = ${fmtSignedInt(r1 + 2)} y x = ${fmtSignedInt(r2)}`
    ]);
    return {
      category: 'e3_ecuaciones2',
      tier,
      badge: `Ecuaciones 2º grado · ${tierLabel(tier)}`,
      title: 'Resuelve la ecuación:',
      promptHTML: `<div class="expr-box expr-sm">${poly} = 0</div>`,
      promptText: `${poly} = 0`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Resolviendo ${poly} = 0 obtenemos ${correct}.`
    };
  }

  function generateE3Sistemas(rawTier = 1) {
    const tier = clampTier(rawTier);
    const x = randInt(-5, 6) || 3;
    const y = randInt(-5, 6) || -2;
    let a1, b1, a2, b2;
    do {
      a1 = randInt(1, tier <= 2 ? 3 : 4);
      b1 = pick([-3, -2, -1, 1, 2, 3]);
      a2 = randInt(1, tier <= 2 ? 3 : 4);
      b2 = pick([-3, -2, -1, 1, 2, 3]);
    } while (a1 * b2 - a2 * b1 === 0 || (a1 === a2 && b1 === b2));

    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const eq1 = fmt2VarEq(a1, b1, c1);
    const eq2 = fmt2VarEq(a2, b2, c2);
    const correct = `(${fmtSignedInt(x)}, ${fmtSignedInt(y)})`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `(${fmtSignedInt(y)}, ${fmtSignedInt(x)})`,
      `(${fmtSignedInt(-x)}, ${fmtSignedInt(y)})`,
      `(${fmtSignedInt(x)}, ${fmtSignedInt(-y)})`,
      `(${fmtSignedInt(x + 1)}, ${fmtSignedInt(y)})`,
      `(${fmtSignedInt(x)}, ${fmtSignedInt(y + 1)})`
    ]);

    return {
      category: 'e3_sistemas',
      tier,
      badge: `Sistemas lineales · ${tierLabel(tier)}`,
      title: 'Halla la solución (x, y) del sistema:',
      promptHTML: systemHTML(eq1, eq2),
      promptText: `{ ${eq1} ; ${eq2} }`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Al sustituir x = ${fmtSignedInt(x)}, y = ${fmtSignedInt(y)} se cumplen ambas ecuaciones.`
    };
  }

  function generateE3Progresiones(rawTier = 1) {
    const tier = clampTier(rawTier);
    const isGeom = tier >= 2 && Math.random() < 0.45;

    if (!isGeom) {
      const a1 = randInt(2, 10);
      const d = pick(tier <= 2 ? [2, 3, 4, 5] : [-4, -3, 3, 4, 6, 7]);
      const n = randInt(tier <= 2 ? 5 : 7, tier <= 2 ? 8 : 12);
      const askSum = tier >= 3 && Math.random() < 0.4;
      if (askSum) {
        const nSmall = randInt(5, 8);
        const an = a1 + (nSmall - 1) * d;
        const ans = ((a1 + an) * nSmall) / 2;
        const { options, correctIndex } = buildNumericOptions(ans, [
          an, ans + d, ans - d, a1 * nSmall + d * nSmall
        ]);
        return {
          category: 'e3_progresiones',
          tier,
          badge: `Progresión aritmética · ${tierLabel(tier)}`,
          title: `Calcula la suma de los ${nSmall} primeros términos (S${nSmall}):`,
          promptHTML: `<div class="expr-box expr-sm">a₁ = ${a1}, d = ${fmtSignedInt(d)}</div>`,
          promptText: `Suma S_${nSmall} con a1=${a1}, d=${d}`,
          options,
          correctIndex,
          correctText: fmtSignedInt(ans),
          explanation: `a${nSmall} = ${a1} + ${nSmall - 1}·(${d}) = ${an}. S${nSmall} = (${a1} + ${an})·${nSmall}/2 = ${fmtSignedInt(ans)}.`
        };
      }
      const ans = a1 + (n - 1) * d;
      const { options, correctIndex } = buildNumericOptions(ans, [
        a1 + n * d, ans + d, ans - d, a1 + (n - 2) * d
      ]);
      return {
        category: 'e3_progresiones',
        tier,
        badge: `Progresión aritmética · ${tierLabel(tier)}`,
        title: `Calcula el término a${n}:`,
        promptHTML: `<div class="expr-box expr-sm">a₁ = ${a1}, diferencia d = ${fmtSignedInt(d)}</div>`,
        promptText: `a_${n} con a1=${a1}, d=${d}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(ans),
        explanation: `aₙ = a₁ + (n − 1)·d → a${n} = ${a1} + ${n - 1}·(${d}) = ${fmtSignedInt(ans)}.`
      };
    }

    // Geométrica (en tier 5-6 incluye razones negativas como r = -2)
    const a1 = randInt(1, tier >= 5 ? 5 : 4);
    const r = tier >= 5 ? pick([-2, 2, 3]) : pick([2, 3]);
    const n = Math.abs(r) === 2 ? randInt(4, tier >= 5 ? 7 : 6) : randInt(3, 5);
    const ans = a1 * Math.pow(r, n - 1);
    const { options, correctIndex } = buildNumericOptions(ans, [
      -ans, a1 * Math.pow(r, n), Math.round(ans / r), a1 + (n - 1) * r, ans + r
    ]);
    return {
      category: 'e3_progresiones',
      tier,
      badge: `Progresión geométrica · ${tierLabel(tier)}`,
      title: `Halla el término a${n} de la progresión geométrica:`,
      promptHTML: `<div class="expr-box expr-sm">a₁ = ${a1}, razón r = ${fmtSignedInt(r)}</div>`,
      promptText: `PG a_${n} con a1=${a1}, r=${r}`,
      options,
      correctIndex,
      correctText: fmtSignedInt(ans),
      explanation: `aₙ = a₁ · rⁿ⁻¹ → a${n} = ${a1} · (${r})${toSuperscript(n - 1)} = ${fmtSignedInt(ans)}.`
    };
  }

  function generateE3Funciones(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier <= 2) {
      // Vértice de parábola f(x) = a(x - h)² + k = ax² + bx + c
      const a = pick([1, -1, 2]);
      const h = randInt(-4, 4) || 2;
      const k = randInt(-5, 5);
      const b = -2 * a * h;
      const c = a * h * h + k;
      const poly = formatPoly([a, b, c]);
      const correct = `(${fmtSignedInt(h)}, ${fmtSignedInt(k)})`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `(${fmtSignedInt(-h)}, ${fmtSignedInt(k)})`,
        `(${fmtSignedInt(h)}, ${fmtSignedInt(-k)})`,
        `(${fmtSignedInt(k)}, ${fmtSignedInt(h)})`,
        `(${fmtSignedInt(b)}, ${fmtSignedInt(c)})`
      ]);
      return {
        category: 'e3_funciones',
        tier,
        badge: `Parábolas (vértice) · ${tierLabel(tier)}`,
        title: 'Halla el VÉRTICE de la parábola:',
        promptHTML: `<div class="expr-box expr-sm">f(x) = ${poly}</div>`,
        promptText: `Vértice de f(x) = ${poly}`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `xᵥ = −b/(2a) = ${fmtSignedInt(-b)}/${2 * a} = ${fmtSignedInt(h)}; yᵥ = f(${fmtSignedInt(h)}) = ${fmtSignedInt(k)} → ${correct}.`
      };
    }

    // Ecuación de la recta que pasa por dos puntos
    const m = pick([-3, -2, -1, 1, 2, 3]);
    const n = randInt(-5, 5) || 2;
    const x1 = randInt(-2, 2);
    const x2 = x1 + randInt(1, 3);
    const y1 = m * x1 + n;
    const y2 = m * x2 + n;
    const correct = `y = ${fmtLinExpr(m, n)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `y = ${fmtLinExpr(-m, n)}`,
      `y = ${fmtLinExpr(m, -n)}`,
      `y = ${fmtLinExpr(m, n + 2)}`,
      `y = ${fmtLinExpr(m, n - 2)}`,
      `y = ${fmtLinExpr(-m, -n)}`,
      `y = ${fmtLinExpr(m + 2 || 1, n)}`
    ]);
    return {
      category: 'e3_funciones',
      tier,
      badge: `Ecuación de la recta · ${tierLabel(tier)}`,
      title: 'Halla la ecuación de la recta que pasa por:',
      promptHTML: `<div class="expr-box expr-sm">A(${fmtSignedInt(x1)}, ${fmtSignedInt(y1)}) y B(${fmtSignedInt(x2)}, ${fmtSignedInt(y2)})</div>`,
      promptText: `Recta por (${x1},${y1}) y (${x2},${y2})`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Pendiente m = (${y2} − (${y1})) / (${x2} − (${x1})) = ${fmtSignedInt(m)}. Con A: ${y1} = ${m}·(${x1}) + n → n = ${fmtSignedInt(n)} → ${correct}.`
    };
  }

  function generateE3EstadisticaProb(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['mean', 'median', 'laplace']);

    if (mode === 'mean') {
      const count = tier <= 2 ? 4 : 5;
      const mean = randInt(5, 14);
      const deltas = count === 4 ? [-3, -1, 1, 3] : [-4, -2, 0, 2, 4];
      const shift = randInt(-1, 1);
      const data = shuffle(deltas.map((d, i) => mean + d + (i === 0 ? shift : i === deltas.length - 1 ? -shift : 0)));
      const { options, correctIndex } = buildNumericOptions(mean, [
        mean + 1, mean - 1, mean + 2, Math.max(...data) - Math.min(...data)
      ], 1);
      return {
        category: 'e3_estadisticaProb',
        tier,
        badge: `Estadística (media) · ${tierLabel(tier)}`,
        title: 'Calcula la MEDIA aritmética:',
        promptHTML: `<div class="expr-box expr-sm">{ ${data.join(', ')} }</div>`,
        promptText: `Media de ${data.join(', ')}`,
        options,
        correctIndex,
        correctText: String(mean),
        explanation: `Suma = ${data.reduce((a, b) => a + b, 0)}; dividimos entre ${count} datos → media = ${mean}.`
      };
    }

    if (mode === 'median') {
      const sorted = [randInt(2, 5)];
      for (let i = 1; i < 5; i++) sorted.push(sorted[i - 1] + randInt(1, 4));
      const med = sorted[2];
      const shown = shuffle(sorted);
      const { options, correctIndex } = buildNumericOptions(med, [
        shown[2] !== med ? shown[2] : sorted[1], sorted[3], sorted[1], Math.round(sorted.reduce((a, b) => a + b, 0) / 5)
      ], 1);
      return {
        category: 'e3_estadisticaProb',
        tier,
        badge: `Estadística (mediana) · ${tierLabel(tier)}`,
        title: 'Halla la MEDIANA del conjunto:',
        promptHTML: `<div class="expr-box expr-sm">{ ${shown.join(', ')} }</div>`,
        promptText: `Mediana de ${shown.join(', ')}`,
        options,
        correctIndex,
        correctText: String(med),
        explanation: `Ordenamos de menor a mayor: ${sorted.join(', ')}. El valor central es ${med}.`
      };
    }

    // Regla de Laplace (bolas en urna o dado)
    const red = randInt(2, 6);
    const blue = randInt(2, 6);
    const green = tier >= 3 ? randInt(2, 5) : 0;
    const total = red + blue + green;
    const fav = red;
    const { options, correctIndex, simplified } = buildFractionOptions({ n: fav, d: total }, [
      { n: fav, d: total - fav },
      { n: total - fav, d: total },
      { n: fav + 1, d: total },
      { n: 1, d: total }
    ]);
    return {
      category: 'e3_estadisticaProb',
      tier,
      badge: `Probabilidad (Laplace) · ${tierLabel(tier)}`,
      title: 'Calcula la probabilidad (simplificada):',
      promptHTML: `<div class="prompt-text-box">Urna con <strong>${red} bolas rojas</strong>, <strong>${blue} azules</strong>${green ? ` y <strong>${green} verdes</strong>` : ''}. ¿P(sacar roja)?</div>`,
      promptText: `P(roja) con ${red}R, ${blue}A${green ? `, ${green}V` : ''}`,
      options,
      correctIndex,
      correctText: fracToText(simplified),
      explanation: `Regla de Laplace: favorables / posibles = ${fav}/${total}${fav !== simplified.n ? ' = ' + fracToText(simplified) : ''}.`
    };
  }

  // =========================================================================
  // 4º ESO
  // =========================================================================

  function generateE4LogaritmosRadicales(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['log', 'interval', 'rationalize']);

    if (mode === 'log') {
      const pool = tier <= 2
        ? [
          { b: 2, e: 3 }, { b: 2, e: 4 }, { b: 2, e: 5 },
          { b: 3, e: 2 }, { b: 3, e: 3 }, { b: 5, e: 2 },
          { b: 10, e: 3 }, { b: 10, e: 4 }
        ]
        : tier <= 4
          ? [
            { b: 2, e: -2 }, { b: 2, e: -3 }, { b: 3, e: -2 },
            { b: 5, e: 3 }, { b: 4, e: 3 }, { b: 10, e: -2 }, { b: 7, e: 0 }
          ]
          : [
            { b: 2, e: -4 }, { b: 2, e: 6 }, { b: 3, e: -3 }, { b: 3, e: 4 },
            { b: 5, e: -2 }, { b: 10, e: -3 }, { b: 4, e: -2 }, { b: 6, e: 3 }
          ];
      const item = pick(pool);
      const argHTML = item.e < 0
        ? rawFracHTML(1, Math.pow(item.b, -item.e))
        : String(Math.pow(item.b, item.e));
      const argText = item.e < 0 ? `1/${Math.pow(item.b, -item.e)}` : String(Math.pow(item.b, item.e));
      const { options, correctIndex } = buildNumericOptions(item.e, [
        -item.e, item.e + 1, item.e - 1, item.b, item.e + 2
      ]);
      return {
        category: 'e4_logaritmosRadicales',
        tier,
        badge: `Logaritmos · ${tierLabel(tier)}`,
        title: 'Calcula el logaritmo:',
        promptHTML: `<div class="expr-box frac-expr"><span class="inline-expr">log<sub>${item.b}</sub></span>(${argHTML})</div>`,
        promptText: `log_${item.b}(${argText})`,
        options,
        correctIndex,
        correctText: fmtSignedInt(item.e),
        explanation: `Buscamos el exponente al que elevar ${item.b} para obtener ${argText}: ${item.b}${toSuperscript(item.e)} = ${argText} → ${fmtSignedInt(item.e)}.`
      };
    }

    if (mode === 'interval') {
      const a = randInt(-4, 2);
      const b = a + randInt(3, 6);
      const leftClosed = Math.random() < 0.5;
      const rightClosed = Math.random() < 0.5;
      const symL = leftClosed ? '≤' : '<';
      const symR = rightClosed ? '≤' : '<';
      const brL = leftClosed ? '[' : '(';
      const brR = rightClosed ? ']' : ')';
      const correct = `${brL}${fmtSignedInt(a)}, ${fmtSignedInt(b)}${brR}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `${leftClosed ? '(' : '['}${fmtSignedInt(a)}, ${fmtSignedInt(b)}${brR}`,
        `${brL}${fmtSignedInt(a)}, ${fmtSignedInt(b)}${rightClosed ? ')' : ']'}`,
        `${leftClosed ? '(' : '['}${fmtSignedInt(a)}, ${fmtSignedInt(b)}${rightClosed ? ')' : ']'}`,
        `(${fmtSignedInt(a)}, +∞)`
      ]);
      return {
        category: 'e4_logaritmosRadicales',
        tier,
        badge: `Intervalos · ${tierLabel(tier)}`,
        title: 'Expresa en forma de intervalo:',
        promptHTML: `<div class="expr-box expr-sm">{ x ∈ ℝ : ${fmtSignedInt(a)} ${symL} x ${symR} ${fmtSignedInt(b)} }</div>`,
        promptText: `${a} ${symL} x ${symR} ${b}`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `≤ / ≥ corresponden a corchete [ ] (incluido) y < / > a paréntesis ( ) (no incluido) → ${correct}.`
      };
    }

    // Racionalización k / √a donde a divide a k
    const a = pick([2, 3, 5, 7]);
    const mult = randInt(1, 4);
    const k = a * mult;
    const ansObj = fmtRadTerm(mult, a);
    const altRad = mult === 1 ? 2 : mult;
    const { options, correctIndex } = buildChoiceOptions(
      ansObj,
      [
        fmtRadTerm(k, a),
        fmtRadTerm(a, altRad),
        fmtRadTerm(mult + 1, a),
        fmtRadTerm(mult + 2, a),
        { key: String(mult), html: String(mult), text: String(mult) },
        { key: String(a), html: String(a), text: String(a) }
      ]
    );
    return {
      category: 'e4_logaritmosRadicales',
      tier,
      badge: `Racionalización · ${tierLabel(tier)}`,
      title: 'Racionaliza y simplifica:',
      promptHTML: `<div class="expr-box frac-expr"><span class="frac"><span class="num">${k}</span><span class="den">${sqrtHTML(a)}</span></span></div>`,
      promptText: `${k} / √${a}`,
      options,
      correctIndex,
      correctText: ansObj.text,
      explanation: `Multiplicamos numerador y denominador por √${a}: (${k}√${a}) / ${a} = ${ansObj.text}.`
    };
  }

  function generateE4PolinomiosFracc(rawTier = 1) {
    const tier = clampTier(rawTier);

    if (tier <= 2) {
      // Simplificar (x² - a²) / (x ± a)
      const a = randInt(2, 7);
      const plusInDen = Math.random() < 0.5;
      const denStr = plusInDen ? `x + ${a}` : `x − ${a}`;
      const ans = plusInDen ? `x − ${a}` : `x + ${a}`;
      const { options, correctIndex } = buildChoiceOptions(ans, [
        denStr, `x − ${a * a}`, `x + ${a * a}`, `2x`
      ]);
      return {
        category: 'e4_polinomiosFracc',
        tier,
        badge: `Fracciones algebraicas · ${tierLabel(tier)}`,
        title: 'Simplifica la fracción algebraica:',
        promptHTML: `<div class="expr-box frac-expr"><span class="frac"><span class="num">x² − ${a * a}</span><span class="den">${denStr}</span></span></div>`,
        promptText: `(x² - ${a * a}) / (${denStr})`,
        options,
        correctIndex,
        correctText: ans,
        explanation: `x² − ${a * a} = (x + ${a})(x − ${a}). Al simplificar (${denStr}) queda ${ans}.`
      };
    }

    // Simplificar (x² + bx + c) / (x - r1) = x - r2
    const r1 = randInt(-5, 5) || 2;
    let r2 = randInt(-5, 5) || -3;
    while (r2 === r1 || r2 === 0) r2 = randInt(-5, 5) || 4;
    const b = -(r1 + r2);
    const c = r1 * r2;
    const numPoly = formatPoly([1, b, c]);
    const denStr = r1 > 0 ? `x − ${r1}` : `x + ${Math.abs(r1)}`;
    const ans = r2 > 0 ? `x − ${r2}` : `x + ${Math.abs(r2)}`;
    const { options, correctIndex } = buildChoiceOptions(ans, [
      r2 > 0 ? `x + ${r2}` : `x − ${Math.abs(r2)}`,
      denStr,
      fmtLinExpr(1, b),
      fmtLinExpr(1, -(r1 + r2) || 1),
      fmtLinExpr(1, r2 + 1 || 2),
      fmtLinExpr(1, r2 - 1 || -2),
      fmtLinExpr(1, r2 + 2)
    ]);
    return {
      category: 'e4_polinomiosFracc',
      tier,
      badge: `Fracciones algebraicas · ${tierLabel(tier)}`,
      title: 'Factoriza el numerador y simplifica:',
      promptHTML: `<div class="expr-box frac-expr"><span class="frac"><span class="num">${numPoly}</span><span class="den">${denStr}</span></span></div>`,
      promptText: `(${numPoly}) / (${denStr})`,
      options,
      correctIndex,
      correctText: ans,
      explanation: `${numPoly} = ${fmtFactor(r1)}${fmtFactor(r2)}. Cancelamos (${denStr}) y queda ${ans}.`
    };
  }

  function generateE4EcuacionesInecuaciones(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['ineq', 'exp', 'rad', 'logEq']);

    if (mode === 'ineq') {
      const a = tier >= 3 ? pick([-4, -3, -2]) : pick([2, 3, 4]);
      const sol = randInt(-3, 5);
      const b = randInt(-6, 6);
      const rhs = a * sol + b;
      const isGreater = Math.random() < 0.5;
      const sym = isGreater ? '>' : '≤';
      // Si a < 0 se invierte el sentido
      const flipped = a < 0;
      const finalGreater = flipped ? !isGreater : isGreater;
      const closed = !isGreater;
      const correct = finalGreater
        ? `${closed ? '[' : '('}${fmtSignedInt(sol)}, +∞)`
        : `(−∞, ${fmtSignedInt(sol)}${closed ? ']' : ')'}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        finalGreater
          ? `(−∞, ${fmtSignedInt(sol)}${closed ? ']' : ')'}`
          : `${closed ? '[' : '('}${fmtSignedInt(sol)}, +∞)`,
        finalGreater
          ? `${closed ? '(' : '['}${fmtSignedInt(sol)}, +∞)`
          : `(−∞, ${fmtSignedInt(sol)}${closed ? ')' : ']'})`,
        `(${fmtSignedInt(-sol)}, +∞)`,
        `(−∞, ${fmtSignedInt(-sol)}]`,
        `(${fmtSignedInt(sol + 1)}, +∞)`,
        `(−∞, ${fmtSignedInt(sol - 1)}]`
      ]);
      const eq = `${fmtLinExpr(a, b)} ${sym} ${fmtSignedInt(rhs)}`;
      return {
        category: 'e4_ecuacionesInecuaciones',
        tier,
        badge: `Inecuaciones · ${tierLabel(tier)}`,
        title: 'Resuelve la inecuación:',
        promptHTML: `<div class="expr-box expr-sm">${eq}</div>`,
        promptText: eq,
        options,
        correctIndex,
        correctText: correct,
        explanation: `${a}x ${sym} ${rhs - b}${flipped ? ' (al dividir entre un negativo se invierte la desigualdad)' : ''} → solución: ${correct}.`
      };
    }

    if (mode === 'exp') {
      const base = pick([2, 3, 5]);
      const k = base === 2 ? randInt(3, 6) : randInt(2, 4);
      const shift = randInt(-3, 3) || 1;
      const x = k - shift;
      const rhs = Math.pow(base, k);
      const expStr = shift > 0 ? `x + ${shift}` : `x − ${Math.abs(shift)}`;
      const { options, correctIndex } = buildNumericOptions(x, [
        k + shift, k, -x, x + 1, x - 1
      ]);
      return {
        category: 'e4_ecuacionesInecuaciones',
        tier,
        badge: `Ecuación exponencial · ${tierLabel(tier)}`,
        title: 'Resuelve la ecuación exponencial:',
        promptHTML: `<div class="expr-box"><span class="inline-expr">${base}<sup>${expStr}</sup> = ${rhs}</span></div>`,
        promptText: `${base}^(${expStr}) = ${rhs}`,
        options,
        correctIndex,
        correctText: fmtSignedInt(x),
        explanation: `Como ${rhs} = ${base}${toSuperscript(k)}, igualamos exponentes: ${expStr} = ${k} → x = ${fmtSignedInt(x)}.`
      };
    }

    if (mode === 'rad') {
      const c = randInt(2, 6);
      const a = pick([1, 2]);
      const x = randInt(1, 9);
      const b = c * c - a * x;
      const inside = fmtLinExpr(a, b);
      const { options, correctIndex } = buildNumericOptions(x, [
        Math.round((c - b) / a), x + 1, x - 1, c * c, -x
      ]);
      return {
        category: 'e4_ecuacionesInecuaciones',
        tier,
        badge: `Ecuación con radicales · ${tierLabel(tier)}`,
        title: 'Resuelve la ecuación radical:',
        promptHTML: `<div class="expr-box">${sqrtHTML(inside)} = ${c}</div>`,
        promptText: `√(${inside}) = ${c}`,
        options,
        correctIndex,
        correctText: String(x),
        explanation: `Elevamos al cuadrado: ${inside} = ${c}² = ${c * c} → x = ${x} (comprobada).`
      };
    }

    // Ecuación logarítmica: log_b(x + a) = k
    const base = pick([2, 3, 10]);
    const k = base === 10 ? randInt(1, 2) : randInt(2, 3);
    const powVal = Math.pow(base, k);
    const shift = randInt(-4, 5) || 2;
    const x = powVal - shift;
    const inside = shift > 0 ? `x + ${shift}` : `x − ${Math.abs(shift)}`;
    const { options, correctIndex } = buildNumericOptions(x, [
      powVal + shift, base * k - shift, x + 2, x - 2
    ]);
    return {
      category: 'e4_ecuacionesInecuaciones',
      tier,
      badge: `Ecuación logarítmica · ${tierLabel(tier)}`,
      title: 'Resuelve la ecuación logarítmica:',
      promptHTML: `<div class="expr-box"><span class="inline-expr">log<sub>${base}</sub>(${inside}) = ${k}</span></div>`,
      promptText: `log_${base}(${inside}) = ${k}`,
      options,
      correctIndex,
      correctText: fmtSignedInt(x),
      explanation: `Por definición de logaritmo: ${inside} = ${base}${toSuperscript(k)} = ${powVal} → x = ${fmtSignedInt(x)}.`
    };
  }

  function generateE4Trigonometria(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['notable', 'radDeg', 'identity']);

    if (mode === 'notable') {
      const table = [
        { q: 'sen 30°', ans: { key: '1/2', html: rawFracHTML(1, 2), text: '1/2' }, exp: 'sen 30° = 1/2.' },
        { q: 'cos 60°', ans: { key: '1/2', html: rawFracHTML(1, 2), text: '1/2' }, exp: 'cos 60° = 1/2.' },
        { q: 'sen 45°', ans: { key: '√2/2', html: `<span class="frac"><span class="num">${sqrtHTML(2)}</span><span class="den">2</span></span>`, text: '√2/2' }, exp: 'sen 45° = √2/2.' },
        { q: 'cos 30°', ans: { key: '√3/2', html: `<span class="frac"><span class="num">${sqrtHTML(3)}</span><span class="den">2</span></span>`, text: '√3/2' }, exp: 'cos 30° = √3/2.' },
        { q: 'sen 60°', ans: { key: '√3/2', html: `<span class="frac"><span class="num">${sqrtHTML(3)}</span><span class="den">2</span></span>`, text: '√3/2' }, exp: 'sen 60° = √3/2.' },
        { q: 'tg 45°', ans: { key: '1', html: '1', text: '1' }, exp: 'tg 45° = sen 45° / cos 45° = 1.' },
        { q: 'tg 60°', ans: { key: '√3', html: sqrtHTML(3), text: '√3' }, exp: 'tg 60° = (√3/2) / (1/2) = √3.' },
        { q: 'sen 90°', ans: { key: '1', html: '1', text: '1' }, exp: 'sen 90° = 1.' },
        { q: 'cos 90°', ans: { key: '0', html: '0', text: '0' }, exp: 'cos 90° = 0.' }
      ];
      const poolOpts = [
        { key: '0', html: '0', text: '0' },
        { key: '1', html: '1', text: '1' },
        { key: '1/2', html: rawFracHTML(1, 2), text: '1/2' },
        { key: '√2/2', html: `<span class="frac"><span class="num">${sqrtHTML(2)}</span><span class="den">2</span></span>`, text: '√2/2' },
        { key: '√3/2', html: `<span class="frac"><span class="num">${sqrtHTML(3)}</span><span class="den">2</span></span>`, text: '√3/2' },
        { key: '√3', html: sqrtHTML(3), text: '√3' }
      ];
      const item = pick(table);
      const { options, correctIndex } = buildChoiceOptions(item.ans, shuffle(poolOpts));
      return {
        category: 'e4_trigonometria',
        tier,
        badge: `Trigonometría · ${tierLabel(tier)}`,
        title: '¿Cuál es el valor exacto?',
        promptHTML: `<div class="expr-box">${item.q}</div>`,
        promptText: item.q,
        options,
        correctIndex,
        correctText: item.ans.text,
        explanation: `Ángulos notables: ${item.exp}`
      };
    }

    if (mode === 'radDeg') {
      const pairs = [
        { deg: '30°', rad: 'π/6', radHTML: '<span class="frac"><span class="num">π</span><span class="den">6</span></span>' },
        { deg: '45°', rad: 'π/4', radHTML: '<span class="frac"><span class="num">π</span><span class="den">4</span></span>' },
        { deg: '60°', rad: 'π/3', radHTML: '<span class="frac"><span class="num">π</span><span class="den">3</span></span>' },
        { deg: '90°', rad: 'π/2', radHTML: '<span class="frac"><span class="num">π</span><span class="den">2</span></span>' },
        { deg: '120°', rad: '2π/3', radHTML: '<span class="frac"><span class="num">2π</span><span class="den">3</span></span>' },
        { deg: '180°', rad: 'π', radHTML: 'π' },
        { deg: '270°', rad: '3π/2', radHTML: '<span class="frac"><span class="num">3π</span><span class="den">2</span></span>' },
        { deg: '135°', rad: '3π/4', radHTML: '<span class="frac"><span class="num">3π</span><span class="den">4</span></span>' },
        { deg: '150°', rad: '5π/6', radHTML: '<span class="frac"><span class="num">5π</span><span class="den">6</span></span>' },
        { deg: '210°', rad: '7π/6', radHTML: '<span class="frac"><span class="num">7π</span><span class="den">6</span></span>' },
        { deg: '300°', rad: '5π/3', radHTML: '<span class="frac"><span class="num">5π</span><span class="den">3</span></span>' },
        { deg: '315°', rad: '7π/4', radHTML: '<span class="frac"><span class="num">7π</span><span class="den">4</span></span>' }
      ];
      const item = pick(tier <= 2 ? pairs.slice(0, 6) : tier <= 4 ? pairs.slice(0, 8) : pairs.slice(4));
      const { options, correctIndex } = buildChoiceOptions(
        { key: item.rad, html: item.radHTML, text: item.rad },
        shuffle(pairs).map(p => ({ key: p.rad, html: p.radHTML, text: p.rad }))
      );
      return {
        category: 'e4_trigonometria',
        tier,
        badge: `Radianes · ${tierLabel(tier)}`,
        title: 'Convierte a radianes:',
        promptHTML: `<div class="expr-box">${item.deg}</div>`,
        promptText: `${item.deg} en radianes`,
        options,
        correctIndex,
        correctText: item.rad,
        explanation: `Multiplicamos por π/180°: ${item.deg} = ${item.rad} rad.`
      };
    }

    // Relación fundamental: sen²α + cos²α = 1 (ángulo agudo)
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
    const [a, b, c] = pick(tier <= 2 ? triples.slice(0, 2) : triples);
    const { options, correctIndex } = buildFractionOptions({ n: b, d: c }, [
      { n: c - a, d: c }, { n: a, d: b }, { n: b, d: a }, { n: c, d: b }
    ]);
    return {
      category: 'e4_trigonometria',
      tier,
      badge: `Identidad fundamental · ${tierLabel(tier)}`,
      title: 'Si α es agudo, calcula cos α:',
      promptHTML: `<div class="expr-box frac-expr">sen α = ${rawFracHTML(a, c)}</div>`,
      promptText: `cos α si sen α = ${a}/${c}`,
      options,
      correctIndex,
      correctText: `${b}/${c}`,
      explanation: `cos α = √(1 − (${a}/${c})²) = √(${c * c - a * a}/${c * c}) = ${b}/${c}.`
    };
  }

  function generateE4GeometriaAnalitica(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['vector', 'modulus', 'midpoint', 'dot']);

    if (mode === 'vector') {
      const ax = randInt(-4, 5), ay = randInt(-4, 5);
      const bx = randInt(-4, 6), by = randInt(-4, 6);
      const vx = bx - ax, vy = by - ay;
      const correct = `(${fmtSignedInt(vx)}, ${fmtSignedInt(vy)})`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `(${fmtSignedInt(-vx)}, ${fmtSignedInt(-vy)})`,
        `(${fmtSignedInt(ax + bx)}, ${fmtSignedInt(ay + by)})`,
        `(${fmtSignedInt(vy)}, ${fmtSignedInt(vx)})`,
        `(${fmtSignedInt(vx + 1)}, ${fmtSignedInt(vy - 1)})`,
        `(${fmtSignedInt(vx - 1)}, ${fmtSignedInt(vy + 1)})`,
        `(${fmtSignedInt(vx + 2)}, ${fmtSignedInt(vy)})`
      ]);
      return {
        category: 'e4_geometriaAnalitica',
        tier,
        badge: `Vectores · ${tierLabel(tier)}`,
        title: 'Calcula el vector AB:',
        promptHTML: `<div class="expr-box expr-sm">A(${fmtSignedInt(ax)}, ${fmtSignedInt(ay)}) · B(${fmtSignedInt(bx)}, ${fmtSignedInt(by)})</div>`,
        promptText: `Vector AB de (${ax},${ay}) a (${bx},${by})`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `AB = B − A = (${bx} − (${ax}), ${by} − (${ay})) = ${correct}.`
      };
    }

    if (mode === 'modulus') {
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]];
      const [a, b, c] = pick(triples);
      const vx = pick([-a, a]);
      const vy = pick([-b, b]);
      const { options, correctIndex } = buildNumericOptions(c, [
        a + b, Math.abs(a - b), c + 1, c * c
      ], 1);
      return {
        category: 'e4_geometriaAnalitica',
        tier,
        badge: `Módulo de un vector · ${tierLabel(tier)}`,
        title: 'Calcula el módulo |v|:',
        promptHTML: `<div class="expr-box">v = (${fmtSignedInt(vx)}, ${fmtSignedInt(vy)})</div>`,
        promptText: `|(${vx}, ${vy})|`,
        options,
        correctIndex,
        correctText: String(c),
        explanation: `|v| = √((${vx})² + (${vy})²) = √(${a * a} + ${b * b}) = √${c * c} = ${c}.`
      };
    }

    if (mode === 'midpoint') {
      const mx = randInt(-3, 5), my = randInt(-3, 5);
      const dx = randInt(1, 4), dy = randInt(1, 4);
      const ax = mx - dx, ay = my - dy;
      const bx = mx + dx, by = my + dy;
      const correct = `(${fmtSignedInt(mx)}, ${fmtSignedInt(my)})`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `(${fmtSignedInt(ax + bx)}, ${fmtSignedInt(ay + by)})`,
        `(${fmtSignedInt(my)}, ${fmtSignedInt(mx)})`,
        `(${fmtSignedInt(mx + 1)}, ${fmtSignedInt(my)})`,
        `(${fmtSignedInt(mx)}, ${fmtSignedInt(my + 1)})`,
        `(${fmtSignedInt(mx - 1)}, ${fmtSignedInt(my - 1)})`,
        `(${fmtSignedInt(dx)}, ${fmtSignedInt(dy)})`
      ]);
      return {
        category: 'e4_geometriaAnalitica',
        tier,
        badge: `Punto medio · ${tierLabel(tier)}`,
        title: 'Halla el punto medio del segmento AB:',
        promptHTML: `<div class="expr-box expr-sm">A(${fmtSignedInt(ax)}, ${fmtSignedInt(ay)}) · B(${fmtSignedInt(bx)}, ${fmtSignedInt(by)})</div>`,
        promptText: `Punto medio de (${ax},${ay}) y (${bx},${by})`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `M = ((${ax}+${bx})/2, (${ay}+${by})/2) = ${correct}.`
      };
    }

    const u1 = randInt(-4, 5), u2 = randInt(-4, 5);
    const v1 = randInt(-4, 5), v2 = randInt(-4, 5);
    const ans = u1 * v1 + u2 * v2;
    const { options, correctIndex } = buildNumericOptions(ans, [
      u1 * v2 + u2 * v1, u1 * v1 - u2 * v2, -ans, ans + 2
    ]);
    return {
      category: 'e4_geometriaAnalitica',
      tier,
      badge: `Producto escalar · ${tierLabel(tier)}`,
      title: 'Calcula el producto escalar u · v:',
      promptHTML: `<div class="expr-box expr-sm">u = (${fmtSignedInt(u1)}, ${fmtSignedInt(u2)}) · v = (${fmtSignedInt(v1)}, ${fmtSignedInt(v2)})</div>`,
      promptText: `(${u1},${u2}) · (${v1},${v2})`,
      options,
      correctIndex,
      correctText: fmtSignedInt(ans),
      explanation: `u · v = (${u1})·(${v1}) + (${u2})·(${v2}) = ${u1 * v1} + (${u2 * v2}) = ${fmtSignedInt(ans)}.`
    };
  }

  function generateE4Funciones(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['domRat', 'domSqrt', 'asymp']);

    if (mode === 'domRat') {
      const a = randInt(-6, 6) || 3;
      const den = a > 0 ? `x − ${a}` : `x + ${Math.abs(a)}`;
      const correct = `ℝ − {${fmtSignedInt(a)}}`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `ℝ − {${fmtSignedInt(-a)}}`,
        `(${fmtSignedInt(a)}, +∞)`,
        `[${fmtSignedInt(a)}, +∞)`,
        `ℝ`
      ]);
      return {
        category: 'e4_funciones',
        tier,
        badge: `Dominio (racional) · ${tierLabel(tier)}`,
        title: '¿Cuál es el dominio de f(x)?',
        promptHTML: `<div class="expr-box frac-expr">f(x) = <span class="frac"><span class="num">2x + 1</span><span class="den">${den}</span></span></div>`,
        promptText: `Dominio de (2x+1)/(${den})`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `El denominador no puede anularse: ${den} ≠ 0 → x ≠ ${fmtSignedInt(a)} → Dom = ${correct}.`
      };
    }

    if (mode === 'domSqrt') {
      const a = randInt(-5, 6) || 2;
      const inside = a > 0 ? `x − ${a}` : `x + ${Math.abs(a)}`;
      const correct = `[${fmtSignedInt(a)}, +∞)`;
      const { options, correctIndex } = buildChoiceOptions(correct, [
        `(${fmtSignedInt(a)}, +∞)`,
        `(−∞, ${fmtSignedInt(a)}]`,
        `[${fmtSignedInt(-a)}, +∞)`,
        `ℝ − {${fmtSignedInt(a)}}`
      ]);
      return {
        category: 'e4_funciones',
        tier,
        badge: `Dominio (radical) · ${tierLabel(tier)}`,
        title: '¿Cuál es el dominio de f(x)?',
        promptHTML: `<div class="expr-box">f(x) = ${sqrtHTML(inside)}</div>`,
        promptText: `Dominio de √(${inside})`,
        options,
        correctIndex,
        correctText: correct,
        explanation: `El radicando debe ser ≥ 0: ${inside} ≥ 0 → x ≥ ${fmtSignedInt(a)} → Dom = ${correct}.`
      };
    }

    // Asíntota horizontal de (ax + b) / (cx + d)
    const c = pick([1, 2]);
    const ratio = pick([-3, -2, 2, 3, 4]);
    const a = c * ratio;
    const b = randInt(1, 5);
    const d = randInt(1, 5);
    const correct = `y = ${fmtSignedInt(ratio)}`;
    const { options, correctIndex } = buildChoiceOptions(correct, [
      `x = ${fmtSignedInt(ratio)}`,
      `y = 0`,
      `y = ${fmtSignedInt(-ratio)}`,
      `y = ${fmtSignedInt(b)}`
    ]);
    return {
      category: 'e4_funciones',
      tier,
      badge: `Asíntotas · ${tierLabel(tier)}`,
      title: '¿Cuál es la asíntota HORIZONTAL de f(x)?',
      promptHTML: `<div class="expr-box frac-expr">f(x) = <span class="frac"><span class="num">${fmtLinExpr(a, b)}</span><span class="den">${fmtLinExpr(c, d)}</span></span></div>`,
      promptText: `Asíntota horizontal de (${fmtLinExpr(a, b)})/(${fmtLinExpr(c, d)})`,
      options,
      correctIndex,
      correctText: correct,
      explanation: `Mismo grado en numerador y denominador: cociente de coeficientes líderes ${a}/${c} = ${fmtSignedInt(ratio)} → ${correct}.`
    };
  }

  function generateE4CombinatoriaProb(rawTier = 1) {
    const tier = clampTier(rawTier);
    const mode = pick(['perm', 'comb', 'probIndep']);

    function fact(n) {
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    }

    if (mode === 'perm') {
      const n = pick(tier <= 2 ? [3, 4, 5] : [4, 5, 6]);
      const ans = fact(n);
      const { options, correctIndex } = buildNumericOptions(ans, [
        n * n, fact(n - 1), ans / 2, n * (n - 1)
      ], 1);
      return {
        category: 'e4_combinatoriaProb',
        tier,
        badge: `Permutaciones · ${tierLabel(tier)}`,
        title: 'Combinatoria:',
        promptHTML: `<div class="prompt-text-box">¿De cuántas formas distintas se pueden ordenar <strong>${n} libros</strong> en una estantería?</div>`,
        promptText: `Permutaciones de ${n}`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `Permutaciones sin repetición: P${n} = ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join('×')} = ${ans}.`
      };
    }

    if (mode === 'comb') {
      const n = randInt(tier <= 2 ? 4 : 5, tier <= 2 ? 6 : 8);
      const k = pick([2, 3]);
      const ans = fact(n) / (fact(k) * fact(n - k));
      const varWrong = fact(n) / fact(n - k);
      const { options, correctIndex } = buildNumericOptions(ans, [
        varWrong, n * k, ans + k, Math.max(1, ans - k)
      ], 1);
      return {
        category: 'e4_combinatoriaProb',
        tier,
        badge: `Combinaciones · ${tierLabel(tier)}`,
        title: 'Combinatoria (sin importar el orden):',
        promptHTML: `<div class="prompt-text-box">De un grupo de <strong>${n} alumnos</strong>, ¿cuántos equipos distintos de <strong>${k}</strong> personas se pueden formar?</div>`,
        promptText: `Combinaciones C(${n},${k})`,
        options,
        correctIndex,
        correctText: String(ans),
        explanation: `No importa el orden → C(${n},${k}) = ${n}! / (${k}!·${n - k}!) = ${ans}.`
      };
    }

    // Probabilidad compuesta independiente
    const cases = [
      { prompt: 'Lanzas <strong>2 monedas</strong> equilibradas. ¿Probabilidad de sacar <strong>2 caras</strong>?', n: 1, d: 4, exp: '(1/2) × (1/2) = 1/4.' },
      { prompt: 'Lanzas <strong>3 monedas</strong> equilibradas. ¿Probabilidad de sacar <strong>3 caras</strong>?', n: 1, d: 8, exp: '(1/2)³ = 1/8.' },
      { prompt: 'Lanzas <strong>2 dados</strong> de 6 caras. ¿Probabilidad de sacar <strong>doble 6</strong>?', n: 1, d: 36, exp: '(1/6) × (1/6) = 1/36.' },
      { prompt: 'Lanzas <strong>1 moneda y 1 dado</strong>. ¿Probabilidad de <strong>cara y número par</strong>?', n: 1, d: 4, exp: 'P(cara) × P(par) = (1/2) × (3/6) = 1/4.' },
      { prompt: 'Si <strong>P(A) = 1/3</strong> y <strong>P(B) = 1/2</strong> son independientes, ¿cuánto vale <strong>P(A ∩ B)</strong>?', n: 1, d: 6, exp: 'P(A ∩ B) = (1/3) × (1/2) = 1/6.' }
    ];
    const item = pick(cases);
    const { options, correctIndex, simplified } = buildFractionOptions({ n: item.n, d: item.d }, [
      { n: item.n, d: Math.max(2, item.d / 2) },
      { n: item.n + 1, d: item.d },
      { n: 1, d: item.d + 2 },
      { n: item.d - item.n, d: item.d }
    ]);
    return {
      category: 'e4_combinatoriaProb',
      tier,
      badge: `Probabilidad compuesta · ${tierLabel(tier)}`,
      title: 'Calcula la probabilidad:',
      promptHTML: `<div class="prompt-text-box">${item.prompt}</div>`,
      promptText: item.prompt.replace(/<[^>]+>/g, ''),
      options,
      correctIndex,
      correctText: fracToText(simplified),
      explanation: `Sucesos independientes: ${item.exp}`
    };
  }

  return {
    // 1º ESO
    e1_enteros: generateE1Enteros,
    e1_potenciasRaices: generateE1PotenciasRaices,
    e1_ecuaciones1: generateE1Ecuaciones1,
    e1_proporcionalidad: generateE1Proporcionalidad,
    e1_geometria: generateE1Geometria,
    // 2º ESO
    e2_potenciasNotacion: generateE2PotenciasNotacion,
    e2_polinomios: generateE2Polinomios,
    e2_ecuaciones: generateE2Ecuaciones,
    e2_sistemas: generateE2Sistemas,
    e2_proporcionalidad: generateE2Proporcionalidad,
    e2_pitagorasTales: generateE2PitagorasTales,
    e2_funcionesLineales: generateE2FuncionesLineales,
    // 3º ESO
    e3_radicales: generateE3Radicales,
    e3_polinomiosRuffini: generateE3PolinomiosRuffini,
    e3_ecuaciones2: generateE3Ecuaciones2,
    e3_sistemas: generateE3Sistemas,
    e3_progresiones: generateE3Progresiones,
    e3_funciones: generateE3Funciones,
    e3_estadisticaProb: generateE3EstadisticaProb,
    // 4º ESO
    e4_logaritmosRadicales: generateE4LogaritmosRadicales,
    e4_polinomiosFracc: generateE4PolinomiosFracc,
    e4_ecuacionesInecuaciones: generateE4EcuacionesInecuaciones,
    e4_trigonometria: generateE4Trigonometria,
    e4_geometriaAnalitica: generateE4GeometriaAnalitica,
    e4_funciones: generateE4Funciones,
    e4_combinatoriaProb: generateE4CombinatoriaProb
  };
});

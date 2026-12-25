(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./i18n.js'));
  } else {
    root.MathJumpMathCore = factory(root.MathJumpI18n);
  }
})(typeof self !== 'undefined' ? self : this, function (I18n) {
  'use strict';

  function getLang() {
    return I18n && typeof I18n.getLang === 'function' ? I18n.getLang() : 'es';
  }

  function isEn() {
    return getLang() === 'en';
  }

  function tr(es, en) {
    return isEn() ? en : es;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clampTier(tier) {
    const n = Number(tier) || 1;
    return Math.max(1, Math.min(6, Math.round(n)));
  }

  function tierLabel(tier) {
    const labels = isEn()
      ? {
          1: '⭐ Easy',
          2: '⭐⭐ Medium',
          3: '⭐⭐⭐ Advanced',
          4: '⭐⭐⭐⭐ Expert',
          5: '🔥 Master',
          6: '👑 Legend'
        }
      : {
          1: '⭐ Fácil',
          2: '⭐⭐ Media',
          3: '⭐⭐⭐ Avanzada',
          4: '⭐⭐⭐⭐ Experto',
          5: '🔥 Maestro',
          6: '👑 Leyenda'
        };
    return labels[clampTier(tier)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs((a / gcd(a, b)) * b);
  }

  function simplifyFrac(num, den) {
    if (den < 0) {
      num = -num;
      den = -den;
    }
    if (num === 0) return { n: 0, d: 1 };
    const g = gcd(num, den);
    return { n: num / g, d: den / g };
  }

  function sameFracValue(f1, f2) {
    return f1.n * f2.d === f2.n * f1.d;
  }

  function fracToText(f) {
    return f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`;
  }

  const SUPERSCRIPTS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '-': '⁻', '+': '⁺', 'n': 'ⁿ', 'x': 'ˣ'
  };

  function toSuperscript(str) {
    return String(str).split('').map(ch => SUPERSCRIPTS[ch] || ch).join('');
  }

  function primeFactorsString(n) {
    if (n <= 1) return String(n);
    let temp = n;
    const parts = [];
    for (let p = 2; p * p <= temp; p++) {
      if (temp % p === 0) {
        let exp = 0;
        while (temp % p === 0) {
          exp++;
          temp = Math.floor(temp / p);
        }
        parts.push(exp > 1 ? `${p}${toSuperscript(exp)}` : `${p}`);
      }
    }
    if (temp > 1) {
      parts.push(`${temp}`);
    }
    return parts.join(' × ');
  }

  function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) {
      if (n % i === 0) return false;
    }
    return true;
  }

  // Formato numérico según idioma (coma decimal en ES, punto decimal en EN)
  function fmtNum(val, maxDec = 3) {
    const rounded = Number(Number(val).toFixed(maxDec));
    const clean = Object.is(rounded, -0) ? 0 : rounded;
    return isEn() ? String(clean) : String(clean).replace('.', ',');
  }

  function fmtSignedInt(val) {
    return val < 0 ? `−${Math.abs(val)}` : String(val);
  }

  // Formatea polinomio a partir de coeficientes [c0, c1, c2, ...] o { deg -> coef }
  // coeffsDesc: [a_n, a_{n-1}, ..., a_0]
  function formatPoly(coeffsDesc, variable = 'x') {
    const deg = coeffsDesc.length - 1;
    const parts = [];
    for (let i = 0; i < coeffsDesc.length; i++) {
      const c = coeffsDesc[i];
      const p = deg - i;
      if (c === 0) continue;
      const absC = Math.abs(c);
      let term = '';
      if (p === 0) {
        term = String(absC);
      } else {
        const coefStr = absC === 1 ? '' : String(absC);
        const varStr = p === 1 ? variable : `${variable}${toSuperscript(p)}`;
        term = coefStr + varStr;
      }
      if (parts.length === 0) {
        parts.push(c < 0 ? `−${term}` : term);
      } else {
        parts.push(c < 0 ? ` − ${term}` : ` + ${term}`);
      }
    }
    return parts.length === 0 ? '0' : parts.join('');
  }

  function fracHTML(n, d) {
    const s = simplifyFrac(n, d);
    if (s.d === 1) {
      return `<span class="whole-num">${s.n < 0 ? '−' + Math.abs(s.n) : s.n}</span>`;
    }
    const sign = s.n < 0 ? '<span class="frac-neg">−</span>' : '';
    return `<span class="frac-wrap">${sign}<span class="frac"><span class="num">${Math.abs(s.n)}</span><span class="den">${s.d}</span></span></span>`;
  }

  function rawFracHTML(n, d) {
    if (d === 1) {
      return `<span class="whole-num">${n < 0 ? '−' + Math.abs(n) : n}</span>`;
    }
    const sign = n < 0 ? '<span class="frac-neg">−</span>' : '';
    return `<span class="frac-wrap">${sign}<span class="frac"><span class="num">${Math.abs(n)}</span><span class="den">${d}</span></span></span>`;
  }

  function sqrtHTML(inner) {
    return `<span class="sqrt-wrap"><span class="sqrt-sym">√</span><span class="sqrt-rad">${inner}</span></span>`;
  }

  function systemHTML(eq1, eq2) {
    return `
      <div class="sys-box">
        <span class="sys-brace">{</span>
        <div class="sys-eqs">
          <div>${eq1}</div>
          <div>${eq2}</div>
        </div>
      </div>
    `;
  }

  // Operación vertical adaptable a 2, 3 o 4 cifras (UM/C/D/U en ES · Th/H/T/O en EN)
  function verticalCalcHTML(a, b, opSymbol, minCols = 2) {
    const maxVal = Math.max(a, b);
    const needed = Math.max(minCols, String(maxVal).length);
    const cols = Math.min(4, Math.max(2, needed));
    const colMeta = (isEn()
      ? [
          { label: 'Th', cls: 'um' },
          { label: 'H', cls: 'cen' },
          { label: 'T', cls: 'dec' },
          { label: 'O', cls: 'uni' }
        ]
      : [
          { label: 'UM', cls: 'um' },
          { label: 'C', cls: 'cen' },
          { label: 'D', cls: 'dec' },
          { label: 'U', cls: 'uni' }
        ]).slice(4 - cols);

    const digitsOf = num => {
      const s = String(num).padStart(cols, ' ');
      return s.split('');
    };
    const da = digitsOf(a);
    const db = digitsOf(b);

    const headerCells = colMeta
      .map(m => `<span class="v-col ${m.cls}-label">${m.label}</span>`)
      .join('');
    const rowACells = colMeta
      .map((m, i) => `<span class="v-col ${m.cls}-val">${da[i] === ' ' ? '' : da[i]}</span>`)
      .join('');
    const rowBCells = colMeta
      .map((m, i) => `<span class="v-col ${m.cls}-val">${db[i] === ' ' ? '' : db[i]}</span>`)
      .join('');
    const qCells = colMeta.map(() => '<span class="v-col">?</span>').join('');

    return `
      <div class="vertical-op ${cols >= 3 ? 'vertical-op-wide' : ''}" aria-label="${a} ${opSymbol} ${b}">
        <div class="v-header">
          <span class="v-sign"></span>
          ${headerCells}
        </div>
        <div class="v-row">
          <span class="v-sign"></span>
          ${rowACells}
        </div>
        <div class="v-row v-bottom">
          <span class="v-sign">${opSymbol}</span>
          ${rowBCells}
        </div>
        <div class="v-line"></div>
        <div class="v-row v-qmark">
          <span class="v-sign"></span>
          ${qCells}
        </div>
      </div>
    `;
  }

  function buildNumericOptions(correct, candidates, minVal) {
    const hasMin = typeof minVal === 'number';
    const set = new Set([correct]);
    const distractorList = [];

    for (const c of candidates) {
      const val = Math.round(c);
      if (Number.isFinite(val) && (!hasMin || val >= minVal) && !set.has(val)) {
        set.add(val);
        distractorList.push(val);
      }
      if (distractorList.length >= 3) break;
    }

    let delta = 1;
    while (distractorList.length < 3) {
      const plus = correct + delta;
      if ((!hasMin || plus >= minVal) && !set.has(plus)) {
        set.add(plus);
        distractorList.push(plus);
      }
      if (distractorList.length >= 3) break;
      const minus = correct - delta;
      if ((!hasMin || minus >= minVal) && !set.has(minus)) {
        set.add(minus);
        distractorList.push(minus);
      }
      delta++;
    }

    const fmt = v => (v < 0 ? `−${Math.abs(v)}` : String(v));
    const raw = [{ value: correct, html: fmt(correct), text: fmt(correct), isCorrect: true }];
    for (let i = 0; i < 3; i++) {
      const v = distractorList[i];
      raw.push({ value: v, html: fmt(v), text: fmt(v), isCorrect: false });
    }
    const mixed = shuffle(raw);
    const correctIndex = mixed.findIndex(o => o.isCorrect);
    return { options: mixed, correctIndex };
  }

  function buildDecimalOptions(correct, candidates, decimals = 2, minVal = null) {
    const norm = v => Number(Number(v).toFixed(decimals));
    const corrVal = norm(correct);
    const set = new Set([corrVal]);
    const list = [];

    for (const c of candidates) {
      const v = norm(c);
      if (Number.isFinite(v) && (minVal === null || v >= minVal) && !set.has(v)) {
        set.add(v);
        list.push(v);
      }
      if (list.length >= 3) break;
    }

    const stepBase = decimals === 0 ? 1 : decimals === 1 ? 0.1 : 0.01;
    let step = 1;
    while (list.length < 3) {
      const plus = norm(corrVal + step * stepBase);
      if ((minVal === null || plus >= minVal) && !set.has(plus)) {
        set.add(plus);
        list.push(plus);
      }
      if (list.length >= 3) break;
      const minus = norm(corrVal - step * stepBase);
      if ((minVal === null || minus >= minVal) && !set.has(minus)) {
        set.add(minus);
        list.push(minus);
      }
      step++;
    }

    const fmt = v => {
      const s = fmtNum(v, decimals);
      return v < 0 ? `−${s.slice(1)}` : s;
    };
    const raw = [{ value: corrVal, html: fmt(corrVal), text: fmt(corrVal), isCorrect: true }];
    for (let i = 0; i < 3; i++) {
      raw.push({ value: list[i], html: fmt(list[i]), text: fmt(list[i]), isCorrect: false });
    }
    const mixed = shuffle(raw);
    const correctIndex = mixed.findIndex(o => o.isCorrect);
    return { options: mixed, correctIndex, correctText: fmt(corrVal) };
  }

  function buildFractionOptions(correctFrac, rawCandidates, allowNegative = false) {
    const corr = simplifyFrac(correctFrac.n, correctFrac.d);
    const list = [corr];

    for (const cand of rawCandidates) {
      if (!cand || !Number.isFinite(cand.n) || !Number.isFinite(cand.d) || cand.d === 0) {
        continue;
      }
      const s = simplifyFrac(cand.n, cand.d);
      if (!allowNegative && s.n <= 0) continue;
      if (s.d <= 0) continue;
      if (!list.some(existing => sameFracValue(existing, s))) {
        list.push(s);
      }
      if (list.length >= 4) break;
    }

    let step = 1;
    while (list.length < 4) {
      const fallbacks = [
        { n: corr.n + step, d: corr.d },
        { n: allowNegative ? corr.n - step : Math.max(1, corr.n - step), d: corr.d },
        { n: corr.n === 0 ? step : corr.n, d: corr.d + step },
        { n: allowNegative ? -corr.n : corr.d, d: Math.max(1, Math.abs(corr.n) || 1) }
      ];
      for (const fb of fallbacks) {
        if (fb.d === 0) continue;
        const s = simplifyFrac(fb.n, fb.d);
        if (!allowNegative && s.n <= 0) continue;
        if (s.d > 0 && !list.some(existing => sameFracValue(existing, s))) {
          list.push(s);
          if (list.length >= 4) break;
        }
      }
      step++;
    }

    const raw = list.slice(0, 4).map((f, idx) => ({
      value: fracToText(f),
      html: fracHTML(f.n, f.d),
      text: fracToText(f),
      isCorrect: idx === 0
    }));

    const mixed = shuffle(raw);
    const correctIndex = mixed.findIndex(o => o.isCorrect);
    return { options: mixed, correctIndex, simplified: corr };
  }

  // Constructor genérico para opciones de texto/HTML (polinomios, raíces, pares, intervalos, etc.)
  function buildChoiceOptions(correctItem, distractorItems) {
    const normalize = item => {
      if (typeof item === 'string') {
        return { key: item.trim(), html: item, text: item };
      }
      const text = item.text != null ? String(item.text) : String(item.html);
      const key = item.key != null ? String(item.key) : text.replace(/\s+/g, ' ').trim();
      return { key, html: item.html != null ? String(item.html) : text, text };
    };

    const corr = normalize(correctItem);
    const seen = new Set([corr.key]);
    const list = [{ value: corr.text, html: corr.html, text: corr.text, isCorrect: true }];

    for (const d of distractorItems) {
      if (d == null) continue;
      const norm = normalize(d);
      if (!seen.has(norm.key)) {
        seen.add(norm.key);
        list.push({ value: norm.text, html: norm.html, text: norm.text, isCorrect: false });
      }
      if (list.length >= 4) break;
    }

    let extra = 1;
    while (list.length < 4) {
      const fbText = `${corr.text} (${extra})`;
      if (!seen.has(fbText)) {
        seen.add(fbText);
        list.push({ value: fbText, html: fbText, text: fbText, isCorrect: false });
      }
      extra++;
    }

    const mixed = shuffle(list);
    const correctIndex = mixed.findIndex(o => o.isCorrect);
    return { options: mixed, correctIndex, correctText: corr.text };
  }

  return {
    getLang,
    isEn,
    tr,
    randInt,
    pick,
    clampTier,
    tierLabel,
    shuffle,
    gcd,
    lcm,
    simplifyFrac,
    sameFracValue,
    fracToText,
    toSuperscript,
    primeFactorsString,
    isPrime,
    fmtNum,
    fmtSignedInt,
    formatPoly,
    fracHTML,
    rawFracHTML,
    sqrtHTML,
    systemHTML,
    verticalCalcHTML,
    buildNumericOptions,
    buildDecimalOptions,
    buildFractionOptions,
    buildChoiceOptions
  };
});

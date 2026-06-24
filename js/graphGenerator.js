/**
 * Математические функции и генерация графиков.
 * Тригонометрический полином: f(x) = Σ[A_k·sin(ω_k·x + φ_k)] + B·x + C
 *
 * Генератор с гарантированной наглядностью: выраженный размах,
 * разделённые экстремумы, достаточная крутизна монотонных участков.
 */

/** Высота оси Y в единицах (для canvas ~320 px) */
const CANVAS_Y_HEIGHT = 7.5;
const MIN_RANGE_RATIO = 0.3;
const MIN_EXTREMUM_DIST_F = 0.6;
const MIN_EXTREMUM_DIST_FPRIME = 0.5;
const MIN_SLOPE = 0.35;
const MAX_GEN_ATTEMPTS = 20;

/** Случайное число в [min, max] */
function rand(min, max) {
  return min + Math.random() * (max - min);
}

/** Случайное целое в [min, max] включительно */
function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

/** Случайный элемент массива */
function randChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Тригонометрический полином f(x) и его производная f'(x)
 */
class TrigPoly {
  /**
   * @param {Array<{A: number, omega: number, phi: number}>} terms
   * @param {number} B — коэффициент при x
   * @param {number} C — свободный член
   */
  constructor(terms, B = 0, C = 0) {
    this.terms = terms;
    this.B = B;
    this.C = C;
  }

  /** Значение f(x) */
  eval(x) {
    let sum = this.B * x + this.C;
    for (const t of this.terms) {
      sum += t.A * Math.sin(t.omega * x + t.phi);
    }
    return sum;
  }

  /** Значение f'(x) */
  deriv(x) {
    let sum = this.B;
    for (const t of this.terms) {
      sum += t.A * t.omega * Math.cos(t.omega * x + t.phi);
    }
    return sum;
  }
}

/**
 * Произвольная функция, заданная замыканием (для f' с известными корнями)
 */
class CustomFunc {
  constructor(evalFn, derivFn) {
    this._eval = evalFn;
    this._deriv = derivFn;
  }

  eval(x) {
    return this._eval(x);
  }

  deriv(x) {
    return this._deriv(x);
  }
}

/** Проверка кратности частот (допуск ±0.03) */
function areFrequenciesMultiple(w1, w2, tol = 0.03) {
  for (let m = 1; m <= 4; m++) {
    for (let n = 1; n <= 4; n++) {
      if (Math.abs(m * w1 - n * w2) < tol) return true;
    }
  }
  return false;
}

/**
 * Генерация гармоник с ограничениями на амплитуды и частоты
 * @returns {Array<{A: number, omega: number, phi: number}>}
 */
function generateHarmonicTerms() {
  const N = randInt(3, 5);
  const terms = [];
  const omegas = [];
  let sameSignRun = 0;
  let lastSign = 0;

  for (let i = 0; i < N; i++) {
    let sign = randChoice([-1, 1]);
    if (sign === lastSign) {
      sameSignRun++;
      if (sameSignRun >= 2) {
        sign = -lastSign;
        sameSignRun = 1;
      }
    } else {
      sameSignRun = 1;
    }
    lastSign = sign;

    // Разброс амплитуд: от умеренных до выраженных
    const ampBand = randChoice([1, 1, 2]);
    const A = sign * (ampBand === 1 ? rand(1.8, 3.2) : rand(2.8, 4.5));

    let omega;
    let tries = 0;
    do {
      // Чередуем «широкие» и «узкие» волны
      omega = randChoice([0, 1, 2]) === 0
        ? rand(0.45, 0.85)
        : rand(0.75, 1.6);
      tries++;
    } while (omegas.some(w => areFrequenciesMultiple(w, omega)) && tries < 60);
    omegas.push(omega);

    terms.push({ A, omega, phi: rand(0, 2 * Math.PI) });
  }
  return terms;
}

/** Значение тригонометрической части без C */
function evalTrigCore(terms, B, x) {
  let sum = B * x;
  for (const t of terms) {
    sum += t.A * Math.sin(t.omega * x + t.phi);
  }
  return sum;
}

/** C для центровки графика по вертикали */
function computeCenteringC(terms, B, xMin, xMax) {
  let yMin = Infinity;
  let yMax = -Infinity;
  const steps = 500;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = evalTrigCore(terms, B, x);
    yMin = Math.min(yMin, y);
    yMax = Math.max(yMax, y);
  }
  return -(yMin + yMax) / 2;
}

/** min/max функции на интервале */
function getRangeOnInterval(fn, xMin, xMax, steps = 500) {
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = fn(x);
    yMin = Math.min(yMin, y);
    yMax = Math.max(yMax, y);
  }
  return { yMin, yMax, range: yMax - yMin };
}

/** Поиск корней произвольной функции g(x)=0 */
function findRoots(g, xMin, xMax, steps = 3000, tol = 1e-4) {
  const dx = (xMax - xMin) / steps;
  const roots = [];
  let prevX = xMin;
  let prevY = g(prevX);

  for (let i = 1; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = g(x);
    if (prevY * y < 0) {
      const root = bisectRoot(g, prevX, x, tol);
      if (root !== null && !roots.some(r => Math.abs(r - root) < tol * 10)) {
        roots.push(root);
      }
    }
    prevX = x;
    prevY = y;
  }
  return roots.sort((a, b) => a - b);
}

function bisectRoot(g, a, b, tol) {
  let fa = g(a);
  let fb = g(b);
  if (fa * fb > 0) return null;
  for (let i = 0; i < 55; i++) {
    const mid = (a + b) / 2;
    const fm = g(mid);
    if (Math.abs(fm) < tol || (b - a) / 2 < tol) return mid;
    if (fa * fm <= 0) {
      b = mid;
      fb = fm;
    } else {
      a = mid;
      fa = fm;
    }
  }
  return (a + b) / 2;
}

/** Минимальное расстояние между соседними корнями */
function minRootSpacing(roots) {
  if (roots.length < 2) return Infinity;
  let minD = Infinity;
  for (let i = 1; i < roots.length; i++) {
    minD = Math.min(minD, roots[i] - roots[i - 1]);
  }
  return minD;
}

/** Проверка смены знака в корнях f' (исключает касания) */
function allRootsHaveSignChange(g, roots, eps = 0.06) {
  for (const r of roots) {
    const left = g(r - eps);
    const right = g(r + eps);
    if (left * right >= 0) return false;
  }
  return roots.length === 0 || true;
}

/**
 * Проверка 1: вертикальный размах R >= 0.3·H
 */
function checkVerticalRange(fn, xMin, xMax) {
  const { range } = getRangeOnInterval(fn, xMin, xMax);
  return range >= MIN_RANGE_RATIO * CANVAS_Y_HEIGHT;
}

/**
 * Проверка 2: расстояние между корнями f' >= minDist
 */
function checkExtremumSpacing(func, xMin, xMax, minDist) {
  const roots = findDerivRoots(func, xMin, xMax);
  return minRootSpacing(roots) >= minDist;
}

/**
 * Проверка 3: |f'(x_mid)| >= MIN_SLOPE на монотонных участках
 */
function checkSlopeSteepness(func, xMin, xMax) {
  const roots = findDerivRoots(func, xMin, xMax);
  const intervals = [];

  if (roots.length === 0) {
    intervals.push([xMin, xMax]);
  } else {
    intervals.push([xMin, roots[0]]);
    for (let i = 0; i < roots.length - 1; i++) {
      intervals.push([roots[i], roots[i + 1]]);
    }
    intervals.push([roots[roots.length - 1], xMax]);
  }

  for (const [a, b] of intervals) {
    if (b - a < 0.15) continue;
    const mid = (a + b) / 2;
    if (Math.abs(func.deriv(mid)) < MIN_SLOPE) return false;
  }
  return true;
}

/** Проверки для графика f'(x): нули со сменой знака, расстояние >= 0.5 */
function checkFPrimeGraphQuality(g, xMin, xMax) {
  const roots = findRoots(g, xMin, xMax);
  if (!allRootsHaveSignChange(g, roots)) return false;
  if (roots.length >= 2 && minRootSpacing(roots) < MIN_EXTREMUM_DIST_FPRIME) return false;
  return checkVerticalRange(g, xMin, xMax);
}

/** Применить масштабирование амплитуд к TrigPoly */
function scaleTrigPoly(poly, k) {
  for (const t of poly.terms) t.A *= k;
  poly.B *= k;
  poly.C = computeCenteringC(poly.terms, poly.B, poly._xMin ?? -5, poly._xMax ?? 5);
  return poly;
}

/**
 * Полный цикл валидации f(x) на интервале
 */
function validateVisibleF(func, xMin, xMax) {
  if (!checkVerticalRange(x => func.eval(x), xMin, xMax)) return false;
  if (!checkExtremumSpacing(func, xMin, xMax, MIN_EXTREMUM_DIST_F)) return false;
  if (!checkSlopeSteepness(func, xMin, xMax)) return false;
  return true;
}

/**
 * Генерация f(x) с гарантированной наглядностью
 * @param {number} xMin
 * @param {number} xMax
 * @param {{ BRange?: [number, number] }} options
 */
function generateVisibleF(xMin, xMax, options = {}) {
  const BRange = options.BRange ?? [-0.25, 0.25];
  let best = null;

  for (let attempt = 0; attempt < MAX_GEN_ATTEMPTS; attempt++) {
    const terms = generateHarmonicTerms();
    let B = rand(BRange[0], BRange[1]);
    let C = computeCenteringC(terms, B, xMin, xMax);
    const func = new TrigPoly(terms.map(t => ({ ...t })), B, C);
    func._xMin = xMin;
    func._xMax = xMax;

    if (validateVisibleF(func, xMin, xMax)) {
      // Лёгкий разброс амплитуд — графики f(x) не выглядят одинаково
      scaleTrigPoly(func, rand(0.78, 1.28));
      return func;
    }

    // Коррекция: уменьшить частоты на 15%
    if (attempt > 0 && attempt % 3 === 0) {
      for (const t of terms) t.omega *= 0.85;
      C = computeCenteringC(terms, B, xMin, xMax);
    }

    // Коррекция: увеличить амплитуды на 30%
    if (attempt > 0 && attempt % 2 === 0) {
      for (const t of terms) t.A *= 1.3;
    }

    best = func;
  }

  // Принудительное масштабирование после 20 попыток
  if (best) {
    const { range } = getRangeOnInterval(x => best.eval(x), xMin, xMax);
    const target = 1.1 * MIN_RANGE_RATIO * CANVAS_Y_HEIGHT;
    if (range > 0 && range < target) {
      scaleTrigPoly(best, target / range);
    }
    const { range: range2 } = getRangeOnInterval(x => best.eval(x), xMin, xMax);
    if (range2 < MIN_RANGE_RATIO * CANVAS_Y_HEIGHT * 0.9) {
      scaleTrigPoly(best, 1.4);
    }
    best.C = computeCenteringC(best.terms, best.B, xMin, xMax);
    return best;
  }

  // Запасной вариант: усиленная функция
  const terms = generateHarmonicTerms();
  const B = 0;
  const fallback = new TrigPoly(terms, B, 0);
  fallback._xMin = xMin;
  fallback._xMax = xMax;
  scaleTrigPoly(fallback, 2.2);
  fallback.C = computeCenteringC(fallback.terms, fallback.B, xMin, xMax);
  return fallback;
}

/**
 * Нормализация f'(x): масштаб по ключевому интервалу в читаемый диапазон.
 * Нули и смены знака сохраняются (умножение на положительную константу).
 * @param {number} targetMaxAbs — целевой max|f'| на интервале нормализации (~5–6)
 */
function normalizeDerivFn(derivFn, normMin, normMax, targetMaxAbs = 5.5) {
  const { yMin, yMax } = getRangeOnInterval(derivFn, normMin, normMax);
  const maxAbs = Math.max(Math.abs(yMin), Math.abs(yMax));
  if (maxAbs < 1e-12) return derivFn;

  let k = targetMaxAbs / maxAbs;
  // Если после нормализации размах слишком мал — увеличить
  const minRange = MIN_RANGE_RATIO * CANVAS_Y_HEIGHT;
  if (maxAbs * k < minRange * 0.5) {
    k = (1.1 * minRange) / maxAbs;
  }

  const scaled = (x) => derivFn(x) * k;
  scaled._scale = k;
  return scaled;
}

/** @deprecated Используйте normalizeDerivFn */
function scaleDerivFn(derivFn, xMin, xMax) {
  return normalizeDerivFn(derivFn, xMin, xMax);
}

/** Сборка CustomFunc из f'(x) с нормализацией и центровкой f */
function finalizeCustomFromDeriv(derivFn, xMin, xMax, normMin, normMax, targetMaxAbs, fEvalScale = 1) {
  const nMin = normMin ?? xMin;
  const nMax = normMax ?? xMax;
  const target = targetMaxAbs ?? rand(3.8, 6.8);
  const scaled = normalizeDerivFn(derivFn, nMin, nMax, target);
  const integrated = integrateDeriv(scaled, xMin, xMax, 2500, 0);
  const { yMin, yMax } = getRangeOnInterval((x) => integrated.eval(x), nMin, nMax);
  const offset = -(yMin + yMax) / 2;
  const k = fEvalScale;
  const evalFn = (x) => k * (integrated.eval(x) + offset);
  return {
    func: new CustomFunc(evalFn, scaled),
    samples: {
      xs: integrated.xs,
      ys: integrated.xs.map((x) => evalFn(x)),
    },
  };
}

/**
 * Генерация f'(x) как производной наглядной f(x)
 * (для прототипа 2 — график f' с обоими знаками)
 */
function generateVisibleDerivFromF(xMin, xMax) {
  for (let attempt = 0; attempt < MAX_GEN_ATTEMPTS; attempt++) {
    const func = generateVisibleF(xMin, xMax, { BRange: [-0.15, 0.15] });
    if (hasBothSigns(func, xMin, xMax) && checkFPrimeGraphQuality(x => func.deriv(x), xMin, xMax)) {
      return func;
    }
  }
  const func = generateVisibleF(xMin, xMax, { BRange: [-0.15, 0.15] });
  return func;
}

/**
 * Генерация случайного тригонометрического полинома (обёртка)
 */
function generateTrigPoly(termCount = null) {
  void termCount;
  return generateVisibleF(-4, 5);
}

/**
 * Генерация f'(x) через наглядную f (обёртка)
 */
function generateDerivPoly(xMin = -5, xMax = 5) {
  return generateVisibleDerivFromF(xMin, xMax);
}

/**
 * Выборка значений функции на сетке
 * @returns {{ xs: number[], ys: number[] }}
 */
function sampleFunction(func, xMin, xMax, steps = 500) {
  const xs = [];
  const ys = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    xs.push(x);
    ys.push(func.eval(x));
  }
  return { xs, ys };
}

/**
 * Численное интегрирование f' → f методом трапеций
 * @param {Function} derivFn — f'(x)
 * @param {number} xMin
 * @param {number} xMax
 * @param {number} steps
 * @param {number} f0 — начальное значение f(xMin)
 */
function integrateDeriv(derivFn, xMin, xMax, steps = 2000, f0 = 0) {
  const dx = (xMax - xMin) / steps;
  const xs = [];
  const ys = [];
  let f = f0;
  xs.push(xMin);
  ys.push(f);
  for (let i = 1; i <= steps; i++) {
    const xPrev = xMin + (i - 1) * dx;
    const x = xMin + i * dx;
    const dPrev = derivFn(xPrev);
    const dCurr = derivFn(x);
    f += (dPrev + dCurr) * dx / 2;
    xs.push(x);
    ys.push(f);
  }
  return { xs, ys, eval: (x) => interpolate(xs, ys, x) };
}

/** Линейная интерполяция по таблице */
function interpolate(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  let lo = 0;
  let hi = xs.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid;
    else hi = mid;
  }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo]);
  return ys[lo] + t * (ys[hi] - ys[lo]);
}

/**
 * Поиск корней f'(x) = 0 на интервале методом сканирования + бисекции
 * @returns {number[]} — отсортированные корни
 */
function findDerivRoots(func, xMin, xMax, steps = 3000, tol = 1e-4) {
  const dx = (xMax - xMin) / steps;
  const roots = [];
  let prevX = xMin;
  let prevY = func.deriv(prevX);

  for (let i = 1; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = func.deriv(x);
    if (prevY * y < 0) {
      const root = bisectDeriv(func, prevX, x, tol);
      if (root !== null && !roots.some(r => Math.abs(r - root) < 0.05)) {
        roots.push(root);
      }
    } else if (Math.abs(y) < tol && Math.abs(prevY) >= tol) {
      if (!roots.some(r => Math.abs(r - x) < 0.05)) {
        roots.push(x);
      }
    }
    prevX = x;
    prevY = y;
  }
  return roots.sort((a, b) => a - b);
}

/** Бисекция для поиска корня производной */
function bisectDeriv(func, a, b, tol) {
  let fa = func.deriv(a);
  let fb = func.deriv(b);
  if (fa * fb > 0) return null;
  for (let i = 0; i < 50; i++) {
    const mid = (a + b) / 2;
    const fm = func.deriv(mid);
    if (Math.abs(fm) < tol || (b - a) / 2 < tol) return mid;
    if (fa * fm <= 0) {
      b = mid;
      fb = fm;
    } else {
      a = mid;
      fa = fm;
    }
  }
  return (a + b) / 2;
}

/**
 * Анализ экстремумов: корни f'=0 со сменой знака
 * @param {'max'|'min'|'both'} type
 * @returns {Array<{x: number, type: 'max'|'min'}>}
 */
function findExtrema(func, xMin, xMax, type = 'both') {
  const roots = findDerivRoots(func, xMin, xMax);
  const result = [];
  const eps = 0.08;

  for (const r of roots) {
    const left = func.deriv(r - eps);
    const right = func.deriv(r + eps);
    if (left * right >= 0) continue; // касание, не экстремум

    const extType = left > 0 && right < 0 ? 'max' : left < 0 && right > 0 ? 'min' : null;
    if (!extType) continue;
    if (type === 'both' || type === extType) {
      result.push({ x: r, type: extType });
    }
  }
  return result;
}

/**
 * Генерация точек на оси X с минимальным расстоянием
 */
function generatePoints(count, xMin, xMax, minDist = 0.4) {
  const points = [];
  let attempts = 0;
  while (points.length < count && attempts < 5000) {
    attempts++;
    const x = rand(xMin + 0.3, xMax - 0.3);
    if (points.every(p => Math.abs(p - x) >= minDist)) {
      points.push(x);
    }
  }
  points.sort((a, b) => a - b);
  return points;
}

/**
 * Сдвинуть точку, если f'(x) совпадает с другими
 */
function ensureDistinctDeriv(func, x, others, xMin, xMax) {
  let val = func.deriv(x);
  let px = x;
  for (let attempt = 0; attempt < 50; attempt++) {
    const conflict = others.some(o => Math.abs(func.deriv(o) - val) < 0.01);
    if (!conflict) return px;
    px = rand(xMin + 0.3, xMax - 0.3);
    val = func.deriv(px);
  }
  return px;
}

/**
 * Случайные корни на отрезке (не равномерная сетка)
 */
function generateRandomRoots(count, xMin, xMax, minDist = 1.0) {
  const roots = [];
  let attempts = 0;
  while (roots.length < count && attempts < 4000) {
    attempts++;
    const r = rand(xMin + 0.45, xMax - 0.45);
    if (roots.every(existing => Math.abs(existing - r) >= minDist)) {
      roots.push(r);
    }
  }
  if (roots.length < count) {
    const step = (xMax - xMin) / (count + 1);
    for (let i = 0; i < count; i++) {
      roots.push(xMin + step * (i + 1) + rand(-step * 0.35, step * 0.35));
    }
  }
  roots.sort((a, b) => a - b);
  return roots;
}

/**
 * Корни, сгруппированные в случайной части отрезка (асимметричный график)
 */
function generateAsymmetricRoots(count, segMin, segMax) {
  const clusterCenter = rand(segMin + 1.5, segMax - 1.5);
  const spread = rand(1.2, 3.5);
  const roots = [];
  let attempts = 0;
  while (roots.length < count && attempts < 3000) {
    attempts++;
    const r = clusterCenter + rand(-spread, spread);
    const clamped = Math.max(segMin + 0.35, Math.min(segMax - 0.35, r));
    if (roots.every(existing => Math.abs(existing - clamped) >= 0.7)) {
      roots.push(clamped);
    }
  }
  if (roots.length < 2) {
    return generateRandomRoots(count, segMin, segMax, 0.85);
  }
  roots.sort((a, b) => a - b);
  return roots;
}

/** Модулятор формы для f'(x) — разные «рисунки» колебаний */
function buildModulator(style) {
  const eps = style.modEps ?? rand(0.03, 0.15);
  const w = style.modFreq ?? rand(0.8, 3.4);
  const ph = style.modPhase ?? rand(0, 2 * Math.PI);
  const type = style.modType ?? randChoice(['sin', 'cos', 'sin2', 'cos2']);

  switch (type) {
    case 'cos':
      return (x) => 1 + eps * Math.cos(w * x + ph);
    case 'sin2':
      return (x) => 1 + eps * Math.sin(w * x + ph) * Math.cos(w * 0.65 * x + ph * 0.5);
    case 'cos2':
      return (x) => 1 + eps * Math.cos(w * x) * Math.sin(w * 0.55 * x + ph);
    default:
      return (x) => 1 + eps * Math.sin(w * x + ph);
  }
}

/**
 * Построение f'(x) с корнями: sign·Π(x-r_i)·modulator(x)
 */
function buildDerivWithRoots(roots, xMin, xMax, focusMin, focusMax, style = {}) {
  const fMin = focusMin ?? xMin;
  const fMax = focusMax ?? xMax;
  const leading = style.leadingSign ?? randChoice([-1, 1]);
  const mod = buildModulator(style);

  const derivFn = (x) => {
    let prod = leading;
    for (const r of roots) {
      prod *= (x - r);
    }
    return prod * mod(x);
  };

  const result = finalizeCustomFromDeriv(
    derivFn, xMin, xMax, fMin, fMax, style.targetMaxAbs
  );
  return { ...result, roots };
}

/**
 * f'(x) с корнями на отрезке — для прототипа 5
 */
function buildVisibleFPrimeForExtrema(roots, viewMin, viewMax, segMin, segMax, style) {
  return buildDerivWithRoots(roots, viewMin, viewMax, segMin, segMax, style);
}

/**
 * Разнообразная генерация f'(x) для прототипа 5
 * @returns {{ func, answer: number }}
 */
function generatePrototype5Graph(viewMin, viewMax, segMin, segMax, askMax) {
  const extType = askMax ? 'max' : 'min';

  for (let attempt = 0; attempt < 90; attempt++) {
    const strategy = randChoice([
      'polyRandom', 'polyRandom', 'polySparse', 'polyAsymmetric',
      'polyModulated', 'trig', 'trig',
    ]);

    let func;
    let answer;

    if (strategy === 'trig') {
      const f = generateVisibleF(viewMin, viewMax, { BRange: [-0.22, 0.22] });
      func = f;
      answer = findExtrema(f, segMin, segMax, extType).length;
      if (answer >= 1 && answer <= 4 && checkFPrimeSegmentShape(f, segMin, segMax)) {
        return { func, answer };
      }
      continue;
    }

    const rootCount = randInt(2, 5);
    let roots;
    let style = {
      modFreq: rand(0.7, 3.6),
      modEps: rand(0.02, 0.16),
      modPhase: rand(0, 2 * Math.PI),
      modType: randChoice(['sin', 'cos', 'sin2', 'cos2']),
      targetMaxAbs: rand(3.2, 7.2),
      leadingSign: randChoice([-1, 1]),
    };

    if (strategy === 'polyAsymmetric') {
      roots = generateAsymmetricRoots(rootCount, segMin, segMax);
      style.modEps = rand(0.04, 0.12);
    } else if (strategy === 'polySparse') {
      roots = generateRandomRoots(rootCount, segMin, segMax, rand(1.2, 2.1));
      style.modType = 'sin';
    } else if (strategy === 'polyModulated') {
      roots = generateRandomRoots(rootCount, segMin, segMax, rand(0.8, 1.4));
      style.modType = randChoice(['sin2', 'cos2']);
      style.modEps = rand(0.08, 0.18);
    } else {
      roots = generateRandomRoots(rootCount, segMin, segMax, rand(0.75, 1.3));
    }

    if (roots.length < 2) continue;

    func = buildVisibleFPrimeForExtrema(roots, viewMin, viewMax, segMin, segMax, style).func;
    answer = findExtrema(func, segMin, segMax, extType).length;

    if (
      answer >= 1 &&
      answer <= 4 &&
      checkFPrimeSegmentShape(func, segMin, segMax)
    ) {
      return { func, answer };
    }
  }

  const roots = generateRandomRoots(3, segMin, segMax, 1);
  const func = buildVisibleFPrimeForExtrema(roots, viewMin, viewMax, segMin, segMax, {
    targetMaxAbs: rand(4, 6),
    modType: randChoice(['sin', 'cos']),
  }).func;
  const answer = findExtrema(func, segMin, segMax, extType).length;
  return { func, answer: Math.max(1, answer) };
}

/** Видимость f' на отрезке: пики между корнями + размах */
function checkFPrimeSegmentShape(func, segMin, segMax) {
  if (!checkVisiblePeaksBetweenRoots(func, segMin, segMax, 0.45)) return false;
  const { range } = getRangeOnInterval((x) => func.deriv(x), segMin, segMax);
  return range >= MIN_RANGE_RATIO * CANVAS_Y_HEIGHT * 0.85;
}

/** Минимальная «высота» f' между соседними корнями на отрезке (после нормализации) */
function checkVisiblePeaksBetweenRoots(func, segMin, segMax, minPeak = 0.9) {
  const roots = findRoots((x) => func.deriv(x), segMin, segMax);
  if (roots.length < 2) return true;

  for (let i = 0; i < roots.length - 1; i++) {
    const mid = (roots[i] + roots[i + 1]) / 2;
    if (Math.abs(func.deriv(mid)) < minPeak) return false;
  }
  return true;
}

/**
 * Генерация f'(x) с заданным числом экстремумов на отрезке
 * @param {number} count — желаемое число экстремумов (смен знака)
 * @param {number} segMin — левый конец отрезка
 * @param {number} segMax — правый конец
 * @param {number} viewMin — интервал отображения
 * @param {number} viewMax
 * @param {'max'|'min'} preferType — для чередования знаков
 */
function buildDerivWithExtrema(count, segMin, segMax, viewMin, viewMax, preferType = 'max') {
  const segLen = segMax - segMin;
  const positions = [];
  const margin = segLen / (count + 1);

  for (let i = 0; i < count; i++) {
    positions.push(segMin + margin * (i + 1) + rand(-margin * 0.2, margin * 0.2));
  }
  positions.sort((a, b) => a - b);

  // Чередование: max = +→−, min = −→+
  const signs = [];
  let curSign = preferType === 'max' ? 1 : -1;
  for (let i = 0; i < count; i++) {
    signs.push(curSign);
    curSign *= -1;
  }

  const derivFn = (x) => {
    let val = rand(0.4, 0.8) * (preferType === 'max' ? 1 : -1);
    for (let i = 0; i < positions.length; i++) {
      val *= (x - positions[i]);
    }
    // Модулирующий множитель для гладкости и корней вне отрезка
    val *= (1 + 0.15 * Math.sin(1.3 * x));
    return val;
  };

  // Пересобираем с фиксированным масштабом
  const scale = rand(0.5, 1.2);
  const finalDeriv = (x) => {
    let val = scale;
    for (let i = 0; i < positions.length; i++) {
      val *= (x - positions[i]);
    }
    val *= (1 + 0.15 * Math.sin(1.3 * x));
    // Корректировка знака слева от первого корня
    const testLeft = positions[0] - 0.5;
    const rawLeft = positions.reduce((p, r) => p * (testLeft - r), scale);
    if (rawLeft * (preferType === 'max' ? 1 : -1) < 0) {
      return -val;
    }
    return val;
  };

  const integrated = integrateDeriv(finalDeriv, viewMin, viewMax, 2500, 0);

  return {
    func: new CustomFunc((x) => integrated.eval(x), finalDeriv),
    targetRoots: positions,
    samples: { xs: integrated.xs, ys: integrated.ys },
  };
}

/** Усилить «горки» f(x) для наглядности (не меняет положение экстремумов) */
function boostFVisualRange(func, samples, xMin, xMax, minRange = 22) {
  const { range } = getRangeOnInterval((x) => func.eval(x), xMin, xMax);
  if (range >= minRange) return { func, samples };

  const k = (minRange / range) * 1.12;
  const origEval = func._eval.bind(func);
  func._eval = (x) => k * origEval(x);
  const ys = samples.xs.map((x) => func.eval(x));
  return { func, samples: { xs: samples.xs, ys } };
}

/** Равномерно расположенные корни f′ — каждый перегиб на одном «холме» */
function buildEvenlySpacedRoots(K, xMin, xMax) {
  const margin = 0.9;
  const lo = xMin + margin;
  const hi = xMax - margin;
  const roots = [];
  for (let i = 0; i < K; i++) {
    roots.push(lo + ((hi - lo) * (i + 1)) / (K + 1));
  }
  return roots;
}

/** Абсциссы K экстремумов с гарантированным зазором между «горками» */
function buildProto4Positions(K, xMin, xMax) {
  const margin = 1.0;
  let lo = xMin + margin;
  let hi = xMax - margin;
  const minDist = K >= 7 ? 1.5 : K >= 5 ? 1.45 : 1.35;
  const need = (K - 1) * minDist;

  if (hi - lo < need) {
    lo = xMin + 0.55;
    hi = xMax - 0.55;
  }
  if (hi - lo < need) {
    const mid = (xMin + xMax) / 2;
    lo = mid - need / 2;
    hi = mid + need / 2;
  }

  const positions = [];
  for (let i = 0; i < K; i++) {
    const p = lo + (i / (K - 1)) * (hi - lo);
    positions.push(Math.max(xMin + 0.2, Math.min(xMax - 0.2, p)));
  }
  return positions;
}

/** Минимальный «провал» между соседними экстремумами f */
function getMinExtremaSwing(func, xMin, xMax) {
  const extrema = findExtrema(func, xMin, xMax, 'both');
  if (extrema.length < 2) return 0;

  const xs = extrema.map((e) => e.x).sort((a, b) => a - b);
  let minSwing = Infinity;

  for (let i = 0; i < xs.length - 1; i++) {
    const mid = (xs[i] + xs[i + 1]) / 2;
    const fMid = func.eval(mid);
    const swing = Math.max(
      Math.abs(func.eval(xs[i]) - fMid),
      Math.abs(func.eval(xs[i + 1]) - fMid)
    );
    minSwing = Math.min(minSwing, swing);
  }
  return minSwing === Infinity ? 0 : minSwing;
}

/**
 * Контраст соседних экстремумов f: достаточный «провал» между «горками»
 * @param {number} minSwing — мин. разница f(экстремум) и f(между ними)
 */
function checkExtremaProminenceF(func, xMin, xMax, minSwing = 8) {
  const extrema = findExtrema(func, xMin, xMax, 'both');
  if (extrema.length < 3) return false;
  return getMinExtremaSwing(func, xMin, xMax) >= minSwing;
}

/** Визуальный контраст: «горки» заметны на графике (не только по абсолютной высоте) */
function checkExtremaVisualContrast(func, xMin, xMax, minRatio = 0.13, minAbs = 8) {
  const minSwing = getMinExtremaSwing(func, xMin, xMax);
  if (minSwing < minAbs) return false;
  const { range } = getRangeOnInterval((x) => func.eval(x), xMin, xMax);
  if (range < 1e-6) return false;
  return minSwing / range >= minRatio;
}

/** Усилить TrigPoly до читаемых перегибов */
function amplifyTrigForProto4(func, xMin, xMax, minSwing = 7) {
  scaleTrigPoly(func, rand(2.8, 4.2));
  for (let i = 0; i < 6; i++) {
    if (checkExtremaProminenceF(func, xMin, xMax, minSwing)) break;
    scaleTrigPoly(func, 1.4);
  }
}

function resampleFunc(func, xMin, xMax, steps = 800) {
  return sampleFunction(func, xMin, xMax, steps);
}

/**
 * f как сумма K чётких «горок» — каждая с одним экстремумом, хорошо различимы глазом
 * @param {number} [ampBase] — амплитуда
 * @param {number} [wFactor] — ширина горки относительно расстояния между экстремумами
 */
function buildProto4FromBumps(K, xMin, xMax, ampBase = null, wFactor = null) {
  const positions = buildProto4Positions(K, xMin, xMax);
  const minDist = positions.length > 1 ? positions[1] - positions[0] : 2;
  const w = Math.min(minDist * (wFactor ?? rand(0.28, 0.34)), 0.52);
  const amp = ampBase ?? rand(24, 32);

  const evalFn = (x) => {
    let s = 0;
    for (let i = 0; i < K; i++) {
      const t = (x - positions[i]) / w;
      const sign = i % 2 === 0 ? 1 : -1;
      s += sign * amp * Math.exp(-t * t);
    }
    return s;
  };

  const derivFn = (x) => {
    let s = 0;
    for (let i = 0; i < K; i++) {
      const t = (x - positions[i]) / w;
      const sign = i % 2 === 0 ? 1 : -1;
      s += sign * amp * Math.exp(-t * t) * (-2 * t / w);
    }
    return s;
  };

  const func = new CustomFunc(evalFn, derivFn);
  const actual = findExtrema(func, xMin, xMax, 'both').length;
  if (actual !== K || !checkExtremaVisualContrast(func, xMin, xMax, 0.16, 10)) return null;

  return {
    func,
    samples: resampleFunc(func, xMin, xMax),
    answer: K,
  };
}

/** Гарантированная генерация «горок» с перебором параметров */
function buildProto4FromBumpsGuaranteed(K, xMin, xMax) {
  for (let attempt = 0; attempt < 35; attempt++) {
    const built = buildProto4FromBumps(K, xMin, xMax);
    if (built) return built;
  }

  for (const amp of [28, 30, 32]) {
    for (const wf of [0.28, 0.3, 0.32]) {
      const built = buildProto4FromBumps(K, xMin, xMax, amp, wf);
      if (built) return built;
    }
  }

  return null;
}

/** f′ = крутой полином с K равномерными корнями → ровные явные перегибы */
function buildProto4SteepPoly(K, xMin, xMax) {
  const roots = buildEvenlySpacedRoots(K, xMin, xMax);
  const span = xMax - xMin;
  const steep = Math.pow(K + 2, 1.55) / span;

  const derivFn = (x) => {
    let v = steep;
    for (const r of roots) v *= (x - r);
    return v;
  };

  const result = finalizeCustomFromDeriv(
    derivFn,
    xMin - 0.5,
    xMax + 0.5,
    xMin,
    xMax,
    rand(14, 20),
    rand(3.5, 5.5)
  );

  let boosted = boostFVisualRange(result.func, result.samples, xMin, xMax, 28 + K * 2.5);
  for (let i = 0; i < 4 && !checkExtremaVisualContrast(boosted.func, xMin, xMax, 0.12, 8); i++) {
    boosted = boostFVisualRange(boosted.func, boosted.samples, xMin, xMax, 32 + K * 3);
  }

  const actual = findExtrema(boosted.func, xMin, xMax, 'both').length;
  if (actual !== K || !checkExtremaVisualContrast(boosted.func, xMin, xMax, 0.12, 8)) return null;

  return {
    func: boosted.func,
    samples: resampleFunc(boosted.func, xMin, xMax),
    answer: K,
  };
}

/** Тригонометрическая f с ровно K экстремумами */
function tryTrigProto4(K, xMin, xMax) {
  for (let attempt = 0; attempt < 45; attempt++) {
    const f = generateVisibleF(xMin, xMax, { BRange: [-0.12, 0.12] });
    if (findExtrema(f, xMin, xMax, 'both').length !== K) continue;

    amplifyTrigForProto4(f, xMin, xMax, 8);
    if (!checkExtremaVisualContrast(f, xMin, xMax, 0.12, 8)) continue;

    return { func: f, samples: resampleFunc(f, xMin, xMax), answer: K };
  }
  return null;
}

/**
 * Прототип 4: f(x) с K явными экстремумами (3…8)
 */
function generateProto4Graph(K, xMin, xMax) {
  const span = xMax - xMin;
  const minSpan = (K - 1) * 1.35 + 2.4;
  if (span < minSpan) return null;

  return buildProto4FromBumpsGuaranteed(K, xMin, xMax);
}

/** @deprecated */
function buildProto4Graph(roots, xMin, xMax) {
  return generateProto4Graph(roots.length, xMin, xMax);
}

/**
 * Прототип 6: f'(x) с ровно одним экстремумом f на отрезке — разные формы графика
 */
function buildProto6LinearDeriv(x0, isMax, segMin, segMax, viewMin, viewMax) {
  const sign = isMax ? -1 : 1;
  const targetSeg = rand(5.0, 6.0);
  const distNear = Math.min(x0 - segMin, segMax - x0);
  const distFar = Math.max(x0 - segMin, segMax - x0);
  const distView = Math.max(Math.abs(viewMin - x0), Math.abs(viewMax - x0));
  const steep = Math.min(
    targetSeg / Math.max(distNear, 0.85),
    10.5 / Math.max(distFar, 0.85),
    10 / Math.max(distView, 1)
  );
  return (x) => sign * steep * (x - x0);
}

/** Лёгкая кривизна f′ без взрыва на краях окна */
function buildProto6SoftCubicDeriv(x0, isMax, segMin, segMax, viewMin, viewMax) {
  const linear = buildProto6LinearDeriv(x0, isMax, segMin, segMax, viewMin, viewMax);
  const mid = (segMin + segMax) / 2;
  return (x) => {
    const bump = Math.min(1.28, 1 + 0.035 * (x - mid) ** 2);
    return linear(x) * bump;
  };
}

/** Целая абсцисса экстремума внутри отрезка (не в «мёртвом» центре — для наглядного нуля f′) */
function pickIntegerExtremumX(segMin, segMax) {
  const candidates = [];
  for (let x = segMin + 1; x <= segMax - 1; x++) {
    const distNear = Math.min(x - segMin, segMax - x);
    if (distNear === 1) candidates.push(x);
  }
  if (candidates.length) return randChoice(candidates);

  const lo = segMin + 1;
  const hi = segMax - 1;
  if (lo > hi) return Math.round((segMin + segMax) / 2);
  return randInt(lo, hi);
}

/** Пересечение f′ с Ox заметно глазу: смена знака и достаточный наклон на отрезке */
function checkClearDerivZeroCrossing(func, x0, segMin, segMax, viewMin, viewMax) {
  const d = (x) => func.deriv(x);
  if (Math.abs(d(x0)) > 0.03) return false;

  const h = 0.5;
  const left = d(x0 - h);
  const right = d(x0 + h);
  if (left * right >= 0) return false;

  const minSide = Math.min(Math.abs(left), Math.abs(right));
  if (minSide < 1.2) return false;

  const segEndAbs = Math.max(Math.abs(d(segMin)), Math.abs(d(segMax)));
  if (segEndAbs > 10.5) return false;

  const viewMaxAbs = Math.max(Math.abs(d(viewMin)), Math.abs(d(viewMax)));
  if (viewMaxAbs > 12) return false;

  return true;
}

/** @deprecated — старые стратегии давали плоское касание Ox */
function buildProto6DerivCore(x0, isMax, segMin, segMax, viewMin, viewMax, strategy) {
  if (strategy === 'linear') return buildProto6LinearDeriv(x0, isMax, segMin, segMax, viewMin, viewMax);
  return buildProto6SoftCubicDeriv(x0, isMax, segMin, segMax, viewMin, viewMax);
}

/** Сборка f и f′ для прототипа 6 без повторного масштабирования f′ */
function finalizeProto6FromDeriv(derivFn, viewMin, viewMax) {
  const integrated = integrateDeriv(derivFn, viewMin, viewMax, 2500, 0);
  const { yMin, yMax } = getRangeOnInterval((x) => integrated.eval(x), viewMin, viewMax);
  const offset = -(yMin + yMax) / 2;
  const evalFn = (x) => integrated.eval(x) + offset;
  return {
    func: new CustomFunc(evalFn, derivFn),
    samples: sampleFunction({ eval: evalFn }, viewMin, viewMax, 600),
  };
}

/** Ровно один экстремум f на всём видимом интервале и он лежит на отрезке */
function isSingleExtremumOnSegment(func, viewMin, viewMax, segMin, segMax) {
  const onView = findExtrema(func, viewMin, viewMax, 'both');
  if (onView.length !== 1) return false;
  const x = onView[0].x;
  return x >= segMin && x <= segMax;
}

/** f′ не выходит за разумные пределы на всём интервале отображения */
function isDerivBoundedOnView(func, viewMin, viewMax, maxAbs = 7) {
  const { yMin, yMax } = getRangeOnInterval((x) => func.deriv(x), viewMin, viewMax);
  return Math.abs(yMin) <= maxAbs * 1.05 && Math.abs(yMax) <= maxAbs * 1.05;
}

/**
 * Генерация задачи прототипа 6
 * @returns {{ func, answer: number, extremumX: number }}
 */
function generatePrototype6Graph(segMin, segMax, viewMin, viewMax) {
  const strategies = ['linear', 'linear', 'linear', 'linear', 'softCubic'];

  for (let attempt = 0; attempt < 40; attempt++) {
    const isMax = Math.random() < 0.5;
    const x0 = pickIntegerExtremumX(segMin, segMax);
    if (x0 <= segMin || x0 >= segMax) continue;

    const strategy = randChoice(strategies);
    const derivCore =
      strategy === 'softCubic'
        ? buildProto6SoftCubicDeriv(x0, isMax, segMin, segMax, viewMin, viewMax)
        : buildProto6LinearDeriv(x0, isMax, segMin, segMax, viewMin, viewMax);

    const result = finalizeProto6FromDeriv(derivCore, viewMin, viewMax);

    if (!isSingleExtremumOnSegment(result.func, viewMin, viewMax, segMin, segMax)) continue;
    if (!isDerivBoundedOnView(result.func, viewMin, viewMax, 11.5)) continue;
    if (!checkClearDerivZeroCrossing(result.func, x0, segMin, segMax, viewMin, viewMax)) continue;

    const ext = findExtrema(result.func, segMin, segMax, 'both');
    if (!ext.length || Math.abs(ext[0].x - x0) > 0.15) continue;

    return { func: result.func, answer: x0, extremumX: x0, samples: result.samples };
  }

  return null;
}

/**
 * f'(x) с ровно одним экстремумом (сменой знака) на [segMin, segMax]
 * @deprecated Используйте generatePrototype6Graph
 */
function buildDerivSingleExtremum(segMin, segMax, viewMin, viewMax) {
  return generatePrototype6Graph(segMin, segMax, viewMin, viewMax);
}

/**
 * f'(x) знакопостоянная на [segMin, segMax]
 * @returns {{ func, sign: 1|-1 }}
 */
function buildMonotoneDeriv(segMin, segMax, viewMin, viewMax) {
  const positive = Math.random() < 0.5;
  const amp = rand(1.0, 2.4);
  const freq1 = rand(0.6, 1.4);
  const freq2 = rand(0.5, 1.1);

  const derivFn = positive
    ? (x) => amp * (1 + 0.35 * Math.sin(freq1 * x) + 0.22 * Math.cos(freq2 * x))
    : (x) => -amp * (1 + 0.35 * Math.cos(freq1 * x) + 0.22 * Math.sin(freq2 * x));

  const result = finalizeCustomFromDeriv(
    derivFn, viewMin, viewMax, segMin, segMax, rand(3.2, 5.8)
  );

  // Проверка знакопостоянности на целевом отрезке
  const steps = 80;
  const dx = (segMax - segMin) / steps;
  for (let i = 0; i <= steps; i++) {
    const v = result.func.deriv(segMin + i * dx);
    if (positive && v <= 0) return buildMonotoneDeriv(segMin, segMax, viewMin, viewMax);
    if (!positive && v >= 0) return buildMonotoneDeriv(segMin, segMax, viewMin, viewMax);
  }

  return {
    ...result,
    sign: positive ? 1 : -1,
  };
}

/** Округление до одного знака */
function round1(x) {
  return Math.round(x * 10) / 10;
}

/** Форматирование числа для отображения */
function fmtNum(x) {
  if (Number.isInteger(x)) return String(x);
  return round1(x).toFixed(1);
}

/** Число с типографским минусом (для текстов задач) */
function fmtNumTy(x) {
  return fmtNum(x).replace('-', '−');
}

/** Открытый интервал (a; b) */
function fmtIntervalOpen(a, b) {
  return `(${fmtNumTy(a)}; ${fmtNumTy(b)})`;
}

/** Закрытый отрезок [a; b] */
function fmtIntervalClosed(a, b) {
  return `[${fmtNumTy(a)}; ${fmtNumTy(b)}]`;
}

/**
 * Случайный интервал [xMin, xMax] целой длины
 * @param {number} lenMin — мин. длина
 * @param {number} lenMax — макс. длина
 * @param {number} startMin — мин. левая граница
 * @param {number} startMax — макс. левая граница
 */
function randomViewInterval(lenMin, lenMax, startMin, startMax) {
  const len = randInt(lenMin, lenMax);
  const start = randInt(startMin, startMax);
  return { xMin: start, xMax: start + len };
}

/** Расширить отрезок до интервала отображения с полями по краям */
function expandSegmentToView(segMin, segMax, padMin, padMax) {
  return {
    viewMin: Math.floor(segMin - randInt(padMin, padMax)),
    viewMax: Math.ceil(segMax + randInt(padMin, padMax)),
  };
}

/**
 * Случайный отрезок и более широкий интервал отображения вокруг него
 */
function randomSegmentWithView(segLenMin, segLenMax, padMin, padMax, integerEnds = false) {
  const segLen = integerEnds ? randInt(segLenMin, segLenMax) : randInt(segLenMin, segLenMax);
  const segStartMin = randInt(-9, 3);
  const segMin = integerEnds ? segStartMin : round1(segStartMin + rand(-0.5, 0.5));
  const segMax = integerEnds ? segMin + segLen : round1(segMin + segLen);
  const view = expandSegmentToView(segMin, segMax, padMin, padMax);
  return { ...view, segMin, segMax };
}

/** Индекс субскрипта Unicode */
function subscript(n) {
  const subs = '₀₁₂₃₄₅₆₇₈₉';
  return String(n)
    .split('')
    .map(d => (d >= '0' && d <= '9' ? subs[+d] : d))
    .join('');
}

/** Подсчёт точек, где f'(x) < 0 или > 0 */
function countPointsByDerivSign(func, points, sign) {
  return points.filter(x => {
    const d = func.deriv(x);
    return sign === 'negative' ? d < 0 : d > 0;
  }).length;
}

/** Убедиться, что f'(x) ≠ 0 во всех точках */
function ensureNonZeroDeriv(func, points, xMin, xMax) {
  return points.map(x => {
    let px = x;
    for (let i = 0; i < 30; i++) {
      if (Math.abs(func.deriv(px)) > 0.05) return px;
      px = rand(xMin + 0.2, xMax - 0.2);
    }
    return px;
  });
}

/** Проверка, что f' принимает оба знака на интервале */
function hasBothSigns(func, xMin, xMax) {
  let hasPos = false;
  let hasNeg = false;
  const steps = 200;
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i++) {
    const v = func.deriv(xMin + i * dx);
    if (v > 0.05) hasPos = true;
    if (v < -0.05) hasNeg = true;
  }
  return hasPos && hasNeg;
}

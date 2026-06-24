/**
 * Логика генерации задач для каждого прототипа
 */

/**
 * Прототип 1: наименьшая/наибольшая производная в отмеченных точках
 */
function generatePrototype1() {
  const { xMin, xMax } = randomViewInterval(8, 11, -6, -1);
  const askMin = Math.random() < 0.5;
  const pointCount = randInt(5, 8);

  let func = generateVisibleF(xMin, xMax);
  let points = generatePoints(pointCount, xMin, xMax, 0.4);

  const adjusted = [];
  for (let i = 0; i < points.length; i++) {
    adjusted.push(ensureDistinctDeriv(func, points[i], adjusted, xMin, xMax));
  }
  points = adjusted.sort((a, b) => a - b);

  const derivValues = points.map(x => func.deriv(x));
  let answerIndex = 0;
  let bestVal = derivValues[0];
  for (let i = 1; i < derivValues.length; i++) {
    if (askMin ? derivValues[i] < bestVal : derivValues[i] > bestVal) {
      bestVal = derivValues[i];
      answerIndex = i;
    }
  }

  const question = askMin
    ? `На рисунке изображён график функции y = f(x). На оси абсцисс отмечены точки (x₁…x${subscript(pointCount)}). В какой из этих точек значение производной наименьшее?`
    : `На рисунке изображён график функции y = f(x). На оси абсцисс отмечены точки (x₁…x${subscript(pointCount)}). В какой из этих точек значение производной наибольшее?`;

  return {
    prototype: 1,
    graphType: 'f',
    func,
    xMin,
    xMax,
    points,
    question,
    answerType: 'click',
    answer: answerIndex,
    answerDisplay: `x${subscript(answerIndex + 1)}`,
    explanation: askMin
      ? 'Нужно найти точку, где производная (наклон касательной) минимальна — график f(x) там наиболее «круто» убывает.'
      : 'Нужно найти точку с максимальной производной — там касательная имеет наибольший положительный наклон.',
    showDerivToggle: true,
    hintOnHover: true,
  };
}

/**
 * Прототип 2: график f'(x), точки на промежутках убывания/возрастания
 */
function generatePrototype2() {
  const { xMin, xMax } = randomViewInterval(9, 13, -8, -3);
  const askDecrease = Math.random() < 0.5;

  const func = generateVisibleDerivFromF(xMin, xMax);

  const pointCount = randInt(8, 12);
  let points = generatePoints(pointCount, xMin, xMax, 0.35);
  points = ensureNonZeroDeriv(func, points, xMin, xMax).sort((a, b) => a - b);

  const answer = countPointsByDerivSign(func, points, askDecrease ? 'negative' : 'positive');

  const question = askDecrease
    ? `На рисунке изображён график производной y = f′(x). На оси абсцисс отмечено ${pointCount} точек: x₁…x${subscript(pointCount)}. Сколько из них принадлежит промежуткам убывания функции f(x)?`
    : `На рисунке изображён график производной y = f′(x). На оси абсцисс отмечено ${pointCount} точек: x₁…x${subscript(pointCount)}. Сколько из них принадлежит промежуткам возрастания функции f(x)?`;

  return {
    prototype: 2,
    graphType: 'fprime',
    func,
    xMin,
    xMax,
    points,
    question,
    answerType: 'number',
    answer,
    answerDisplay: String(answer),
    explanation: askDecrease
      ? 'Функция f убывает там, где f′(x) < 0. Подсчитайте отмеченные точки ниже оси Ox.'
      : 'Функция f возрастает там, где f′(x) > 0. Подсчитайте отмеченные точки выше оси Ox.',
  };
}

/**
 * Прототип 3: количество точек с положительной/отрицательной производной
 */
function generatePrototype3() {
  const { xMin, xMax } = randomViewInterval(9, 12, -5, 0);
  const askPositive = Math.random() < 0.5;
  const pointCount = 8;

  const func = generateVisibleF(xMin, xMax);
  let points = generatePoints(pointCount, xMin, xMax, 0.4);
  points = ensureNonZeroDeriv(func, points, xMin, xMax).sort((a, b) => a - b);

  const answer = countPointsByDerivSign(func, points, askPositive ? 'positive' : 'negative');

  const question = askPositive
    ? `На рисунке изображён график функции y = f(x). На оси абсцисс отмечено восемь точек. Найдите количество отмеченных точек, в которых производная функции f(x) положительна.`
    : `На рисунке изображён график функции y = f(x). На оси абсцисс отмечено восемь точек. Найдите количество отмеченных точек, в которых производная функции f(x) отрицательна.`;

  return {
    prototype: 3,
    graphType: 'f',
    func,
    xMin,
    xMax,
    points,
    question,
    answerType: 'number',
    answer,
    answerDisplay: String(answer),
    explanation: askPositive
      ? 'Производная положительна, где график f(x) возрастает (касательная направлена вверх).'
      : 'Производная отрицательна, где график f(x) убывает (касательная направлена вниз).',
    showDerivToggle: true,
    hintOnHover: true,
  };
}

/**
 * Прототип 4: количество решений f'(x)=0 на открытом интервале
 */
function generatePrototype4() {
  let func;
  let xMin;
  let xMax;
  let answer = 3;

  for (let attempt = 0; attempt < 80; attempt++) {
    const wide = attempt > 40;
    ({ xMin, xMax } = wide
      ? randomViewInterval(10, 14, -8, -2)
      : randomViewInterval(8, 11, -6, -1));

    func = generateVisibleF(xMin, xMax);
    answer = findExtrema(func, xMin, xMax, 'both').length;

    if (answer >= 3 && answer <= 8) break;
  }

  const intervalStr = fmtIntervalOpen(xMin, xMax);
  const question = `На рисунке изображён график функции y = f(x), определённой на интервале ${intervalStr}. Найдите количество решений уравнения f′(x) = 0 на этом интервале.`;

  return {
    prototype: 4,
    graphType: 'f',
    func,
    xMin,
    xMax,
    points: [],
    question,
    answerType: 'number',
    answer,
    answerDisplay: String(answer),
    explanation: 'Решения f′(x) = 0 — это абсциссы точек экстремума функции f(x) (вершины «горок» и «впадин»).',
    showDerivToggle: true,
    hintOnHover: true,
    domainInterval: [xMin, xMax],
  };
}

/**
 * Прототип 5: количество точек максимума/минимума на отрезке
 */
function generatePrototype5() {
  const { viewMin, viewMax, segMin, segMax } = randomSegmentWithView(9, 13, 2, 5);
  const askMax = Math.random() < 0.5;

  const { func, answer } = generatePrototype5Graph(viewMin, viewMax, segMin, segMax, askMax);

  const domainStr = fmtIntervalOpen(viewMin, viewMax);
  const segmentStr = fmtIntervalClosed(segMin, segMax);

  const question = askMax
    ? `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. Найдите количество точек максимума функции f(x), принадлежащих отрезку ${segmentStr}.`
    : `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. Найдите количество точек минимума функции f(x), принадлежащих отрезку ${segmentStr}.`;

  return {
    prototype: 5,
    graphType: 'fprime',
    func,
    xMin: viewMin,
    xMax: viewMax,
    points: [],
    question,
    answerType: 'number',
    answer,
    answerDisplay: String(answer),
    explanation: askMax
      ? 'Максимум f — там, где f′ меняет знак с «+» на «−» (пересекает Ox сверху вниз).'
      : 'Минимум f — там, где f′ меняет знак с «−» на «+» (пересекает Ox снизу вверх).',
    segmentHighlight: [segMin, segMax],
    domainInterval: [viewMin, viewMax],
    workSegment: [segMin, segMax],
  };
}

/**
 * Прототип 6: точка экстремума на отрезке
 */
function generatePrototype6() {
  for (let attempt = 0; attempt < 15; attempt++) {
    const { viewMin, viewMax, segMin, segMax } = randomSegmentWithView(2, 4, 1, 2, true);
    const built = generatePrototype6Graph(segMin, segMax, viewMin, viewMax);
    if (!built) continue;

    const domainStr = fmtIntervalOpen(viewMin, viewMax);
    const segmentStr = fmtIntervalClosed(segMin, segMax);
    const question = `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. Найдите точку экстремума функции f(x), принадлежащую отрезку ${segmentStr}.`;

    return {
      prototype: 6,
      graphType: 'fprime',
      func: built.func,
      xMin: viewMin,
      xMax: viewMax,
      points: [],
      question,
      answerType: 'number',
      answer: built.answer,
      answerDisplay: String(built.answer),
      explanation: 'Экстремум f — в точке, где f′(x) = 0 и производная меняет знак (не просто касается оси).',
      precomputedSamples: built.samples,
      segmentHighlight: [segMin, segMax],
      domainInterval: [viewMin, viewMax],
      workSegment: [segMin, segMax],
      yScaleFullView: false,
    };
  }

  const viewMin = -3;
  const viewMax = 0;
  const segMin = -3;
  const segMax = -1;
  let built = generatePrototype6Graph(segMin, segMax, viewMin, viewMax);
  if (!built) {
    const derivCore = buildProto6LinearDeriv(-2, true, segMin, segMax, viewMin, viewMax);
    const result = finalizeProto6FromDeriv(derivCore, viewMin, viewMax);
    built = { func: result.func, answer: -2, extremumX: -2, samples: result.samples };
  }
  const domainStr = fmtIntervalOpen(viewMin, viewMax);
  const segmentStr = fmtIntervalClosed(segMin, segMax);
  const question = `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. Найдите точку экстремума функции f(x), принадлежащую отрезку ${segmentStr}.`;

  return {
    prototype: 6,
    graphType: 'fprime',
    func: built.func,
    xMin: viewMin,
    xMax: viewMax,
    points: [],
    question,
    answerType: 'number',
    answer: built.answer,
    answerDisplay: String(built.answer),
    explanation: 'Экстремум f — в точке, где f′(x) = 0 и производная меняет знак (не просто касается оси).',
    precomputedSamples: built.samples,
    segmentHighlight: [segMin, segMax],
    domainInterval: [viewMin, viewMax],
    workSegment: [segMin, segMax],
    yScaleFullView: false,
  };
}

/**
 * Прототип 7: наименьшее/наибольшее значение f на отрезке
 */
function generatePrototype7() {
  const { viewMin, viewMax, segMin, segMax } = randomSegmentWithView(4, 6, 2, 4, true);
  const askMin = Math.random() < 0.5;
  const domainStr = fmtIntervalOpen(viewMin, viewMax);
  const segmentStr = fmtIntervalClosed(segMin, segMax);

  const { func, sign, samples } = buildMonotoneDeriv(segMin, segMax, viewMin, viewMax);

  let answer;
  if (sign > 0) {
    answer = askMin ? segMin : segMax;
  } else {
    answer = askMin ? segMax : segMin;
  }

  const question = askMin
    ? `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. В какой точке отрезка ${segmentStr} функция f(x) принимает наименьшее значение?`
    : `На рисунке изображён график y = f′(x) — производной функции f(x), определённой на интервале ${domainStr}. В какой точке отрезка ${segmentStr} функция f(x) принимает наибольшее значение?`;

  return {
    prototype: 7,
    graphType: 'fprime',
    func,
    xMin: viewMin,
    xMax: viewMax,
    points: [],
    question,
    answerType: 'number',
    answer,
    answerDisplay: String(answer),
    explanation: sign > 0
      ? (askMin
        ? `На отрезке f возрастает (f′ > 0), поэтому наименьшее значение — в левом конце, x = ${fmtNumTy(segMin)}.`
        : `На отрезке f возрастает (f′ > 0), поэтому наибольшее значение — в правом конце, x = ${fmtNumTy(segMax)}.`)
      : (askMin
        ? `На отрезке f убывает (f′ < 0), поэтому наименьшее значение — в правом конце, x = ${fmtNumTy(segMax)}.`
        : `На отрезке f убывает (f′ < 0), поэтому наибольшее значение — в левом конце, x = ${fmtNumTy(segMin)}.`),
    precomputedSamples: samples,
    segmentHighlight: [segMin, segMax],
    domainInterval: [viewMin, viewMax],
    workSegment: [segMin, segMax],
  };
}

/** Генератор по номеру прототипа */
function generateTask(prototypeNum) {
  const generators = {
    1: generatePrototype1,
    2: generatePrototype2,
    3: generatePrototype3,
    4: generatePrototype4,
    5: generatePrototype5,
    6: generatePrototype6,
    7: generatePrototype7,
  };
  return generators[prototypeNum]();
}

/** Проверка ответа */
function checkAnswer(task, userAnswer) {
  if (task.answerType === 'click') {
    return userAnswer === task.answer;
  }
  const num = parseFloat(String(userAnswer).replace(',', '.'));
  if (Number.isNaN(num)) return false;
  if (task.answerTolerance != null) {
    return Math.abs(num - task.answer) <= task.answerTolerance;
  }
  return Math.round(num) === task.answer;
}

/** Форматирование правильного ответа для обратной связи */
function formatCorrectAnswer(task) {
  return task.answerDisplay ?? String(task.answer);
}

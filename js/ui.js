/**
 * Отрисовка графиков и управление интерфейсом прототипов
 */

const CANVAS_WIDTH = 700;
const CANVAS_HEIGHT = 320;
const PADDING = { top: 28, right: 28, bottom: 48, left: 58 };

/** Цвета графиков */
const COLORS = {
  f: '#2563eb',
  fprime: '#ea580c',
  grid: 'rgba(148, 163, 184, 0.22)',
  gridMajor: 'rgba(148, 163, 184, 0.38)',
  axis: '#475569',
  plotBg: '#fafbfc',
  projection: 'rgba(100, 116, 139, 0.5)',
  pointDefault: '#2563eb',
  pointSelected: '#3b82f6',
  pointHover: '#60a5fa',
  pointWrong: '#dc2626',
  pointBorder: '#ffffff',
  segmentHighlight: 'rgba(59, 130, 246, 0.08)',
};

/** Состояние активного прототипа */
const state = {};

/**
 * Создание HTML-разметки секции прототипа
 */
function buildPrototypeSection(sectionEl, prototypeNum) {
  sectionEl.innerHTML = `
    <div class="prototype-header">
      <h2>Прототип ${prototypeNum}</h2>
      <span class="prototype-badge">Задание №8</span>
    </div>
    <div class="graphs-stack" id="graphs-stack-${prototypeNum}">
      <div class="graph-panel" id="graph-panel-main-${prototypeNum}">
        <div class="graph-panel-label label-f" id="label-main-${prototypeNum}">y = f(x)</div>
        <div class="graph-container" id="graph-wrap-${prototypeNum}">
          <canvas id="canvas-${prototypeNum}" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}"></canvas>
          <div class="tooltip" id="tooltip-${prototypeNum}"></div>
        </div>
      </div>
      <div class="graph-panel deriv-panel" id="graph-panel-deriv-${prototypeNum}" style="display:none">
        <div class="graph-panel-label label-fprime">y = f′(x)</div>
        <div class="graph-container">
          <canvas id="canvas-deriv-${prototypeNum}" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}"></canvas>
        </div>
      </div>
    </div>
    <div class="toggle-row" id="toggle-row-${prototypeNum}" style="display:none">
      <label class="toggle-label">
        <input type="checkbox" id="show-deriv-${prototypeNum}">
        Показать график производной f′(x) под графиком функции
      </label>
    </div>
    <p class="question-text" id="question-${prototypeNum}"></p>
    <div class="answer-area" id="answer-area-${prototypeNum}"></div>
    <div class="actions">
      <button class="btn btn-primary" id="check-${prototypeNum}" disabled>
        <span class="btn-icon" aria-hidden="true">✓</span> Проверить
      </button>
      <button class="btn btn-outline" id="new-${prototypeNum}">
        <span class="btn-icon" aria-hidden="true">↻</span> Новый вариант
      </button>
      <button class="btn btn-text" id="back-${prototypeNum}">
        <span class="btn-icon" aria-hidden="true">←</span> Назад к списку
      </button>
    </div>
    <div class="feedback" id="feedback-${prototypeNum}"></div>
  `;
}

/**
 * Инициализация прототипа
 */
function initPrototype(prototypeNum, task, callbacks) {
  const canvas = document.getElementById(`canvas-${prototypeNum}`);
  const derivCanvas = document.getElementById(`canvas-deriv-${prototypeNum}`);
  const wrap = document.getElementById(`graph-wrap-${prototypeNum}`);
  const tooltip = document.getElementById(`tooltip-${prototypeNum}`);
  const questionEl = document.getElementById(`question-${prototypeNum}`);
  const answerArea = document.getElementById(`answer-area-${prototypeNum}`);
  const checkBtn = document.getElementById(`check-${prototypeNum}`);
  const newBtn = document.getElementById(`new-${prototypeNum}`);
  const backBtn = document.getElementById(`back-${prototypeNum}`);
  const feedbackEl = document.getElementById(`feedback-${prototypeNum}`);
  const toggleRow = document.getElementById(`toggle-row-${prototypeNum}`);
  const showDerivCb = document.getElementById(`show-deriv-${prototypeNum}`);
  const derivPanel = document.getElementById(`graph-panel-deriv-${prototypeNum}`);
  const labelMain = document.getElementById(`label-main-${prototypeNum}`);

  state[prototypeNum] = {
    task,
    canvas,
    ctx: canvas.getContext('2d'),
    derivCanvas,
    derivCtx: derivCanvas.getContext('2d'),
    selectedIndex: null,
    checked: false,
    showDeriv: false,
    hoverIndex: null,
  };

  questionEl.textContent = task.question;

  // Подпись и режим основного графика
  if (task.graphType === 'fprime') {
    labelMain.textContent = 'y = f′(x)';
    labelMain.className = 'graph-panel-label label-fprime';
  } else {
    labelMain.textContent = 'y = f(x)';
    labelMain.className = 'graph-panel-label label-f';
  }

  // Переключатель второго графика
  if (task.showDerivToggle) {
    toggleRow.style.display = 'block';
    showDerivCb.checked = false;
    derivPanel.style.display = 'none';
    showDerivCb.onchange = () => {
      const s = state[prototypeNum];
      s.showDeriv = showDerivCb.checked;
      derivPanel.style.display = showDerivCb.checked ? 'block' : 'none';
      if (showDerivCb.checked) redrawDeriv(prototypeNum);
    };
  } else {
    toggleRow.style.display = 'none';
    derivPanel.style.display = 'none';
  }

  // Область ответа
  if (task.answerType === 'click') {
    wrap.classList.add('clickable');
    answerArea.innerHTML = '<p class="click-hint">Выберите точку на графике, кликнув по отметке на кривой.</p>';
  } else {
    wrap.classList.remove('clickable');
    answerArea.innerHTML = `
      <label for="input-${prototypeNum}">Введите ответ:</label>
      <input type="text" class="answer-input" id="input-${prototypeNum}" inputmode="decimal" autocomplete="off">
    `;
    const input = document.getElementById(`input-${prototypeNum}`);
    input.value = '';
    input.classList.remove('correct', 'incorrect');
    input.disabled = false;
    input.oninput = () => updateCheckButton(prototypeNum);
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !checkBtn.disabled) checkBtn.click();
    };
  }

  feedbackEl.className = 'feedback';
  feedbackEl.textContent = '';
  checkBtn.disabled = true;
  state[prototypeNum].selectedIndex = null;
  state[prototypeNum].checked = false;

  canvas.onmousemove = (e) => onCanvasMove(prototypeNum, e);
  canvas.onmouseleave = () => {
    state[prototypeNum].hoverIndex = null;
    tooltip.style.display = 'none';
    redraw(prototypeNum);
  };
  canvas.onclick = (e) => onCanvasClick(prototypeNum, e);

  checkBtn.onclick = () => onCheck(prototypeNum, callbacks);
  newBtn.onclick = () => callbacks.onNew(prototypeNum);
  backBtn.onclick = () => callbacks.onBack();

  triggerGraphFadeIn(prototypeNum);
  redraw(prototypeNum);
}

/** Плавное появление графика при новом варианте */
function triggerGraphFadeIn(prototypeNum) {
  const panel = document.getElementById(`graph-panel-main-${prototypeNum}`);
  if (!panel) return;
  panel.classList.remove('graph-fade-in');
  void panel.offsetWidth;
  panel.classList.add('graph-fade-in');
}

/** Всплывающее уведомление */
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? '✅' : '❌';
  toast.innerHTML = `<span class="toast-icon" aria-hidden="true">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function updateCheckButton(prototypeNum) {
  const s = state[prototypeNum];
  const checkBtn = document.getElementById(`check-${prototypeNum}`);
  if (s.task.answerType === 'click') {
    checkBtn.disabled = s.selectedIndex === null || s.checked;
  } else {
    const input = document.getElementById(`input-${prototypeNum}`);
    checkBtn.disabled = !input.value.trim() || s.checked;
  }
}

function getPlotArea() {
  return {
    left: PADDING.left,
    top: PADDING.top,
    width: CANVAS_WIDTH - PADDING.left - PADDING.right,
    height: CANVAS_HEIGHT - PADDING.top - PADDING.bottom,
  };
}

function mapX(task, x) {
  const plot = getPlotArea();
  return plot.left + ((x - task.xMin) / (task.xMax - task.xMin)) * plot.width;
}

function mapY(y, yMin, yMax) {
  const plot = getPlotArea();
  return plot.top + plot.height - ((y - yMin) / (yMax - yMin)) * plot.height;
}

function getGraphCoords(prototypeNum, e) {
  const s = state[prototypeNum];
  const rect = s.canvas.getBoundingClientRect();
  const scaleX = s.canvas.width / rect.width;
  const scaleY = s.canvas.height / rect.height;
  const px = (e.clientX - rect.left) * scaleX;
  const py = (e.clientY - rect.top) * scaleY;
  const plot = getPlotArea();
  const graphX = s.task.xMin + ((px - plot.left) / plot.width) * (s.task.xMax - s.task.xMin);
  return { px, py, graphX };
}

/** Значение функции на графике заданного типа */
function evalOnGraph(task, x, graphKind) {
  return graphKind === 'fprime' ? task.func.deriv(x) : task.func.eval(x);
}

/** Сэмплы для графика */
function getGraphSamples(task, graphKind) {
  if (graphKind === 'fprime') {
    return sampleFunction(
      { eval: (x) => task.func.deriv(x) },
      task.xMin,
      task.xMax,
      600
    );
  }
  if (task.precomputedSamples && task.graphType === 'f') {
    return task.precomputedSamples;
  }
  return sampleFunction(task.func, task.xMin, task.xMax, 600);
}

/** Диапазон Y для графика (при segmentHighlight — по рабочему отрезку) */
function getYRange(task, graphKind) {
  const samples = getGraphSamples(task, graphKind);
  let ys = samples.ys;
  const xs = samples.xs;

  // Масштаб Y по выделенному отрезку (кроме прототипа 6 — там весь график)
  if (task.segmentHighlight && !task.yScaleFullView && xs.length > 0) {
    const [a, b] = task.segmentHighlight;
    const margin = (b - a) * 0.05;
    const lo = a - margin;
    const hi = b + margin;
    const focused = [];
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] >= lo && xs[i] <= hi) focused.push(ys[i]);
    }
    if (focused.length > 0) ys = focused;
  }

  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  const padRatio = task.tightYScale ? 0.08 : 0.16;
  const pad = Math.max((yMax - yMin) * padRatio, task.tightYScale ? 0.45 : 0.6);
  yMin -= pad;
  yMax += pad;

  // Ox всегда видна, если проходит через область
  if (yMin <= 0 && yMax >= 0) {
    // ok
  } else if (yMin > 0) {
    yMin = Math.min(yMin, 0);
  } else {
    yMax = Math.max(yMax, 0);
  }

  return { yMin, yMax, samples };
}

function niceStep(range, targetLines) {
  const rough = range / targetLines;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / pow;
  let nice;
  if (norm <= 1.5) nice = 1;
  else if (norm <= 3) nice = 2;
  else if (norm <= 7) nice = 5;
  else nice = 10;
  return nice * pow;
}

/** Фон области построения */
function drawPlotBackground(ctx) {
  const plot = getPlotArea();
  ctx.fillStyle = COLORS.plotBg;
  ctx.fillRect(plot.left, plot.top, plot.width, plot.height);
}

/** Сетка с основными и второстепенными линиями */
function drawGrid(ctx, task, yMin, yMax) {
  const plot = getPlotArea();
  const xStep = niceStep(task.xMax - task.xMin, 10);
  const yStep = niceStep(yMax - yMin, 8);

  // Второстепенная сетка по X
  const xSub = xStep / 2;
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 0.5;
  for (let x = Math.ceil(task.xMin / xSub) * xSub; x <= task.xMax; x += xSub) {
    if (Math.abs(x % xStep) < 0.001) continue;
    const px = mapX(task, x);
    ctx.beginPath();
    ctx.moveTo(px, plot.top);
    ctx.lineTo(px, plot.top + plot.height);
    ctx.stroke();
  }

  // Основная сетка по X
  ctx.strokeStyle = COLORS.gridMajor;
  ctx.lineWidth = 0.75;
  for (let x = Math.ceil(task.xMin / xStep) * xStep; x <= task.xMax; x += xStep) {
    const px = mapX(task, x);
    ctx.beginPath();
    ctx.moveTo(px, plot.top);
    ctx.lineTo(px, plot.top + plot.height);
    ctx.stroke();
  }

  // Сетка по Y
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 0.5;
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
    const py = mapY(y, yMin, yMax);
    ctx.beginPath();
    ctx.moveTo(plot.left, py);
    ctx.lineTo(plot.left + plot.width, py);
    ctx.stroke();
  }
}

/** Оси с засечками и стрелками */
function drawAxes(ctx, task, yMin, yMax) {
  const plot = getPlotArea();
  const oxY = mapY(0, yMin, yMax);
  const oyX = mapX(task, 0);
  const xOnScreen = oxY >= plot.top && oxY <= plot.top + plot.height;
  const yOnScreen = oyX >= plot.left && oyX <= plot.left + plot.width;

  ctx.strokeStyle = COLORS.axis;
  ctx.fillStyle = COLORS.axis;
  ctx.lineWidth = 1.8;

  // Ox
  if (xOnScreen) {
    ctx.beginPath();
    ctx.moveTo(plot.left, oxY);
    ctx.lineTo(plot.left + plot.width, oxY);
    ctx.stroke();
    drawArrowHead(ctx, plot.left + plot.width, oxY, 0);
  }

  // Oy
  if (yOnScreen) {
    ctx.beginPath();
    ctx.moveTo(oyX, plot.top + plot.height);
    ctx.lineTo(oyX, plot.top);
    ctx.stroke();
    drawArrowHead(ctx, oyX, plot.top, -Math.PI / 2);
  }

  // Засечки и подписи Ox
  ctx.font = '500 12px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  const xStep = niceStep(task.xMax - task.xMin, 10);
  for (let x = Math.ceil(task.xMin / xStep) * xStep; x <= task.xMax; x += xStep) {
    const px = mapX(task, x);
    if (xOnScreen) {
      ctx.beginPath();
      ctx.moveTo(px, oxY - 4);
      ctx.lineTo(px, oxY + 4);
      ctx.strokeStyle = COLORS.axis;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (Math.abs(x) >= 0.01) {
      const labelY = xOnScreen ? oxY + 18 : plot.top + plot.height + 18;
      ctx.fillText(fmtNum(x), px, labelY);
    }
  }

  // Засечки Oy
  ctx.textAlign = 'right';
  const yStep = niceStep(yMax - yMin, 8);
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
    const py = mapY(y, yMin, yMax);
    if (yOnScreen) {
      ctx.beginPath();
      ctx.moveTo(oyX - 4, py);
      ctx.lineTo(oyX + 4, py);
      ctx.strokeStyle = COLORS.axis;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (Math.abs(y) >= 0.01) {
      ctx.fillText(fmtNum(y), plot.left - 8, py + 4);
    }
  }

  // Подписи осей
  ctx.font = 'italic 600 14px Inter, Segoe UI, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'left';
  const xLabelY = xOnScreen ? oxY - 10 : plot.top + plot.height + 14;
  ctx.fillText('x', plot.left + plot.width - 6, xLabelY);
  ctx.textAlign = 'right';
  ctx.fillText('y', plot.left - 10, plot.top + 14);

  // Ноль
  if (xOnScreen && yOnScreen) {
    ctx.font = '500 10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('0', oyX - 6, oxY + 14);
  }
}

/** Стрелка на конце оси */
function drawArrowHead(ctx, x, y, angle) {
  const size = 7;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, -size / 2.2);
  ctx.lineTo(-size, size / 2.2);
  ctx.closePath();
  ctx.fillStyle = COLORS.axis;
  ctx.fill();
  ctx.restore();
}

/** Кривая функции */
function drawCurve(ctx, task, samples, yMin, yMax, graphKind) {
  const color = graphKind === 'fprime' ? COLORS.fprime : COLORS.f;

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  for (let i = 0; i < samples.xs.length; i++) {
    const px = mapX(task, samples.xs[i]);
    const py = mapY(samples.ys[i], yMin, yMax);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/** Подсветка отрезка */
function drawSegmentHighlight(ctx, task, yMin, yMax, segment) {
  if (!segment) return;
  const plot = getPlotArea();
  const [a, b] = segment;
  ctx.fillStyle = COLORS.segmentHighlight;
  ctx.fillRect(mapX(task, a), plot.top, mapX(task, b) - mapX(task, a), plot.height);
}

/** Точка: заливка + тонкая обводка + пунктирная проекция на Ox */
function drawPointOnCurve(ctx, task, x, yMin, yMax, graphKind, color, enlarged, label) {
  const yVal = evalOnGraph(task, x, graphKind);
  const px = mapX(task, x);
  const py = mapY(yVal, yMin, yMax);
  const oxY = mapY(0, yMin, yMax);
  const plot = getPlotArea();

  // Пунктирная проекция на ось абсцисс
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = COLORS.projection;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, xOnAxis(oxY, plot) ? oxY : plot.top + plot.height);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Маркер на оси X
  const axisY = xOnAxis(oxY, plot) ? oxY : plot.top + plot.height;
  ctx.beginPath();
  ctx.strokeStyle = COLORS.projection;
  ctx.lineWidth = 1.5;
  ctx.moveTo(px - 4, axisY);
  ctx.lineTo(px + 4, axisY);
  ctx.stroke();

  // Точка на кривой — заливка и белая обводка
  const r = enlarged ? 7.5 : 5.5;
  ctx.beginPath();
  ctx.arc(px, py, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = COLORS.pointBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Подпись xᵢ у оси
  if (label) {
    ctx.font = '600 11px Inter, Segoe UI, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(label, px, axisY + (xOnAxis(oxY, plot) ? 20 : -8));
  }

  return { px, py };
}

function xOnAxis(oxY, plot) {
  return oxY >= plot.top && oxY <= plot.top + plot.height;
}

/** Отрисовка одного графика */
function drawGraph(ctx, prototypeNum, graphKind, options) {
  const s = state[prototypeNum];
  const { task } = s;
  const { yMin, yMax, samples } = getYRange(task, graphKind);
  const { interactive, showPoints } = options;

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawPlotBackground(ctx);
  drawGrid(ctx, task, yMin, yMax);
  drawSegmentHighlight(ctx, task, yMin, yMax, task.segmentHighlight);
  drawAxes(ctx, task, yMin, yMax);
  drawCurve(ctx, task, samples, yMin, yMax, graphKind);

  // Отмеченные точки
  if (showPoints && task.points.length > 0) {
    for (let i = 0; i < task.points.length; i++) {
      const isSelected = interactive && s.selectedIndex === i;
      const isHover = interactive && s.hoverIndex === i;
      const isWrong = interactive && s.checked && s.selectedIndex === i && !s.lastCorrect;

      let color = COLORS.pointDefault;
      if (isWrong) color = COLORS.pointWrong;
      else if (isSelected) color = COLORS.pointSelected;
      else if (isHover) color = COLORS.pointHover;

      drawPointOnCurve(
        ctx, task, task.points[i], yMin, yMax, graphKind,
        color, isSelected || isHover, `x${subscript(i + 1)}`
      );
    }
  }

  return { yMin, yMax };
}

function redraw(prototypeNum) {
  const s = state[prototypeNum];
  const graphKind = s.task.graphType === 'fprime' ? 'fprime' : 'f';
  const interactive = s.task.answerType === 'click';
  const showPoints = s.task.points.length > 0;

  drawGraph(s.ctx, prototypeNum, graphKind, { interactive, showPoints });
}

function redrawDeriv(prototypeNum) {
  const s = state[prototypeNum];
  drawGraph(s.derivCtx, prototypeNum, 'fprime', { interactive: false, showPoints: false });
}

/** Координаты точки на кривой для hit-test */
function getPointScreenCoords(prototypeNum, index, graphKind) {
  const s = state[prototypeNum];
  const { task } = s;
  const { yMin, yMax } = getYRange(task, graphKind);
  const x = task.points[index];
  const yVal = evalOnGraph(task, x, graphKind);
  return {
    px: mapX(task, x),
    py: mapY(yVal, yMin, yMax),
  };
}

function onCanvasMove(prototypeNum, e) {
  const s = state[prototypeNum];
  const { px, py, graphX } = getGraphCoords(prototypeNum, e);
  const tooltip = document.getElementById(`tooltip-${prototypeNum}`);
  const wrap = document.getElementById(`graph-wrap-${prototypeNum}`);

  const graphKind = s.task.graphType === 'fprime' ? 'fprime' : 'f';
  let nearIndex = null;

  if (s.task.points.length > 0 && s.task.answerType === 'click') {
    let minDist = 22;
    for (let i = 0; i < s.task.points.length; i++) {
      const { px: tpx, py: tpy } = getPointScreenCoords(prototypeNum, i, graphKind);
      const dist = Math.hypot(px - tpx, py - tpy);
      if (dist < minDist) {
        minDist = dist;
        nearIndex = i;
      }
    }
  }

  s.hoverIndex = nearIndex;
  redraw(prototypeNum);

  if (s.task.hintOnHover && s.task.graphType === 'f') {
    const plot = getPlotArea();
    if (px >= plot.left && px <= plot.left + plot.width) {
      const d = s.task.func.deriv(graphX);
      tooltip.textContent = `f′(${fmtNum(graphX)}) ≈ ${fmtNum(d)}`;
      tooltip.style.display = 'block';
      const wrapRect = wrap.getBoundingClientRect();
      tooltip.style.left = `${e.clientX - wrapRect.left}px`;
      tooltip.style.top = `${e.clientY - wrapRect.top}px`;
    } else {
      tooltip.style.display = 'none';
    }
  }
}

function onCanvasClick(prototypeNum, e) {
  const s = state[prototypeNum];
  if (s.task.answerType !== 'click' || s.checked) return;

  const { px, py } = getGraphCoords(prototypeNum, e);
  const graphKind = s.task.graphType === 'fprime' ? 'fprime' : 'f';

  let nearIndex = null;
  let minDist = 22;
  for (let i = 0; i < s.task.points.length; i++) {
    const { px: tpx, py: tpy } = getPointScreenCoords(prototypeNum, i, graphKind);
    const dist = Math.hypot(px - tpx, py - tpy);
    if (dist < minDist) {
      minDist = dist;
      nearIndex = i;
    }
  }

  if (nearIndex !== null) {
    s.selectedIndex = s.selectedIndex === nearIndex ? null : nearIndex;
    redraw(prototypeNum);
    updateCheckButton(prototypeNum);
  }
}

function onCheck(prototypeNum, callbacks) {
  const s = state[prototypeNum];
  let userAnswer;

  if (s.task.answerType === 'click') {
    userAnswer = s.selectedIndex;
  } else {
    userAnswer = document.getElementById(`input-${prototypeNum}`).value.trim();
  }

  const correct = checkAnswer(s.task, userAnswer);
  s.checked = true;
  s.lastCorrect = correct;

  const feedbackEl = document.getElementById(`feedback-${prototypeNum}`);
  const checkBtn = document.getElementById(`check-${prototypeNum}`);

  if (correct) {
    feedbackEl.className = 'feedback show correct';
    feedbackEl.innerHTML =
      '<span class="feedback-icon" aria-hidden="true">✅</span>' +
      '<span class="feedback-body">Правильно! Отличная работа.</span>';
    showToast('Правильно!', 'success');
  } else {
    feedbackEl.className = 'feedback show incorrect';
    feedbackEl.innerHTML =
      '<span class="feedback-icon" aria-hidden="true">❌</span>' +
      '<span class="feedback-body">' +
      `Неверно. Правильный ответ: <strong>${formatCorrectAnswer(s.task)}</strong>` +
      (s.task.explanation ? `<div class="explanation">${s.task.explanation}</div>` : '') +
      '</span>';
    showToast('Неверный ответ', 'error');
  }

  if (s.task.answerType === 'number') {
    const input = document.getElementById(`input-${prototypeNum}`);
    input.classList.add(correct ? 'correct' : 'incorrect');
    input.disabled = true;
  }

  checkBtn.disabled = true;
  redraw(prototypeNum);
  callbacks.onResult(prototypeNum, correct);
}

function updateTask(prototypeNum, task, callbacks) {
  initPrototype(prototypeNum, task, callbacks);
}

function renderStats(stats) {
  const panel = document.getElementById('stats-panel');
  if (!stats || Object.keys(stats).length === 0) {
    panel.innerHTML =
      '<h3><span aria-hidden="true">📊</span> Статистика</h3><p>Решите первое задание — здесь появится статистика.</p>';
    updateHeaderStats(stats);
    return;
  }

  let html = '<h3><span aria-hidden="true">📊</span> Статистика по прототипам</h3><div class="stats-grid">';
  for (let i = 1; i <= 7; i++) {
    const st = stats[i] || { total: 0, correct: 0 };
    const pct = st.total ? Math.round((st.correct / st.total) * 100) : 0;
    html += `<div class="stat-item">Прототип ${i}: ${st.correct}/${st.total} (${pct}%)</div>`;
  }
  html += '</div>';
  panel.innerHTML = html;
  updateHeaderStats(stats);
}

/** Счётчик в шапке */
function updateHeaderStats(stats) {
  const el = document.getElementById('header-stats-text');
  if (!el) return;

  let total = 0;
  let correct = 0;
  if (stats) {
    for (let i = 1; i <= 7; i++) {
      const st = stats[i];
      if (st) {
        total += st.total;
        correct += st.correct;
      }
    }
  }

  if (total === 0) {
    el.textContent = '0 решено';
  } else {
    el.textContent = `${correct} из ${total} верно`;
  }
}

function setActivePrototype(num) {
  document.querySelectorAll('.menu-card').forEach((card) => {
    const isTheory = card.dataset.nav === 'theory';
    const isProto =
      num != null && card.dataset.prototype != null && parseInt(card.dataset.prototype, 10) === num;
    card.classList.toggle('menu-card-active', isTheory ? num === 'theory' : isProto);
  });
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  if (screenId === 'home') {
    setActivePrototype(null);
  } else if (screenId === 'theory') {
    setActivePrototype('theory');
  } else {
    const match = screenId.match(/^prototype-(\d)$/);
    setActivePrototype(match ? parseInt(match[1], 10) : null);
  }
}

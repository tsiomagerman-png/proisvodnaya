/**
 * Раздел 8: теория и разбор прототипов
 */

function buildTheorySection(sectionEl) {
  sectionEl.innerHTML = `
    <div class="theory-header">
      <div>
        <h2 class="theory-title">📚 Теория и разбор заданий</h2>
        <p class="theory-lead">Краткий справочник по производной и пошаговые подсказки для всех прототипов задания №8 ЕГЭ.</p>
      </div>
      <button type="button" class="btn btn-text" id="theory-back">
        <span class="btn-icon" aria-hidden="true">←</span> Назад к списку
      </button>
    </div>

    <nav class="theory-toc" aria-label="Содержание">
      <a href="#theory-basics">Основы</a>
      <a href="#theory-graphs">Два графика</a>
      <a href="#theory-proto1">Прототип 1</a>
      <a href="#theory-proto2">Прототип 2</a>
      <a href="#theory-proto3">Прототип 3</a>
      <a href="#theory-proto4">Прототип 4</a>
      <a href="#theory-proto5">Прототип 5</a>
      <a href="#theory-proto6">Прототип 6</a>
      <a href="#theory-proto7">Прототип 7</a>
      <a href="#theory-tips">Советы</a>
    </nav>

    <article class="theory-content">
      <section class="theory-block" id="theory-basics">
        <h3>Что такое производная</h3>
        <p>Производная функции <strong>f(x)</strong> в точке <strong>x₀</strong> — это мгновенная скорость изменения функции. Геометрически это <strong>угловой коэффициент касательной</strong> к графику <em>y = f(x)</em> в этой точке.</p>
        <div class="theory-note">
          <strong>Главная идея:</strong> чем круче график <em>f</em> поднимается, тем больше производная; чем круче опускается — тем меньше (более отрицательная) производная.
        </div>
        <ul class="theory-list">
          <li><strong>f′(x) &gt; 0</strong> — функция <em>возрастает</em> (график идёт вверх).</li>
          <li><strong>f′(x) &lt; 0</strong> — функция <em>убывает</em> (график идёт вниз).</li>
          <li><strong>f′(x) = 0</strong> — касательная горизонтальна; часто это <em>экстремум</em> (максимум или минимум).</li>
        </ul>
      </section>

      <section class="theory-block" id="theory-graphs">
        <h3>График функции и график производной</h3>
        <p>В задании №8 встречаются оба графика:</p>
        <div class="theory-cards-row">
          <div class="theory-mini-card theory-mini-card-f">
            <span class="theory-mini-label">y = f(x)</span>
            <p>«Холмы и впадины» — сама функция. По форме графика видно, где рост, спад и вершины.</p>
          </div>
          <div class="theory-mini-card theory-mini-card-fprime">
            <span class="theory-mini-label">y = f′(x)</span>
            <p>«Наклоны» — производная. Выше оси <em>Ox</em> — <em>f</em> растёт, ниже — <em>f</em> падает. Пересечения с <em>Ox</em> — экстремумы <em>f</em>.</p>
          </div>
        </div>
        <table class="theory-table">
          <thead>
            <tr><th>На графике f′</th><th>Что происходит с f</th></tr>
          </thead>
          <tbody>
            <tr><td>f′(x) &gt; 0 (выше Ox)</td><td>f возрастает</td></tr>
            <tr><td>f′(x) &lt; 0 (ниже Ox)</td><td>f убывает</td></tr>
            <tr><td>f′ меняет «+» на «−»</td><td>максимум f</td></tr>
            <tr><td>f′ меняет «−» на «+»</td><td>минимум f</td></tr>
          </tbody>
        </table>
      </section>

      <section class="theory-block theory-proto" id="theory-proto1">
        <div class="theory-proto-head"><span class="theory-proto-num">1</span><h3>Наименьшая / наибольшая производная</h3></div>
        <p><strong>Дано:</strong> график <em>y = f(x)</em>, на оси отмечены точки x₁, x₂, …</p>
        <p><strong>Найти:</strong> в какой точке значение f′ наименьшее или наибольшее.</p>
        <ol class="theory-steps">
          <li>Посмотрите на график <em>f</em> в каждой отмеченной точке.</li>
          <li>Оцените «крутизну»: самый большой подъём → наибольшая f′; самый крутой спуск → наименьшая f′.</li>
          <li>Можно включить график f′ в тренажёре — сравните высоту точек на нём.</li>
        </ol>
        <div class="theory-tip">💡 Это не поиск экстремума f, а сравнение <em>наклонов</em> в конкретных точках.</div>
      </section>

      <section class="theory-block theory-proto" id="theory-proto2">
        <div class="theory-proto-head"><span class="theory-proto-num">2</span><h3>Точки на промежутках убывания / возрастания</h3></div>
        <p><strong>Дано:</strong> график <em>y = f′(x)</em>, отмечены точки на оси.</p>
        <p><strong>Найти:</strong> сколько точек лежат на промежутках возрастания или убывания <em>f</em>.</p>
        <ol class="theory-steps">
          <li>Если спрашивают про <strong>возрастание f</strong> — считайте точки, где f′ &gt; 0 (график f′ <em>выше</em> Ox).</li>
          <li>Если про <strong>убывание f</strong> — точки, где f′ &lt; 0 (график f′ <em>ниже</em> Ox).</li>
          <li>Точка на самой оси Ox (f′ = 0) обычно не относится ни к росту, ни к спаду.</li>
        </ol>
      </section>

      <section class="theory-block theory-proto" id="theory-proto3">
        <div class="theory-proto-head"><span class="theory-proto-num">3</span><h3>Количество точек с положительной / отрицательной производной</h3></div>
        <p><strong>Дано:</strong> график <em>y = f(x)</em>, отмечено несколько точек.</p>
        <p><strong>Найти:</strong> в скольких точках f′ &gt; 0 или f′ &lt; 0.</p>
        <ol class="theory-steps">
          <li>В каждой отмеченной точке посмотрите, идёт график <em>f</em> вверх или вниз.</li>
          <li>Вверх → f′ положительна; вниз → f′ отрицательна.</li>
          <li>Подсчитайте нужные точки.</li>
        </ol>
        <div class="theory-tip">💡 Прототип 3 похож на 2-й, но здесь дан график <em>f</em>, а не f′.</div>
      </section>

      <section class="theory-block theory-proto" id="theory-proto4">
        <div class="theory-proto-head"><span class="theory-proto-num">4</span><h3>Количество решений f′(x) = 0</h3></div>
        <p><strong>Дано:</strong> график <em>y = f(x)</em> на интервале (a; b).</p>
        <p><strong>Найти:</strong> сколько решений у уравнения f′(x) = 0 на этом интервале.</p>
        <ol class="theory-steps">
          <li>Найдите на графике <em>f</em> все «вершины» — локальные максимумы и минимумы (вершины горок и дна впадин).</li>
          <li>Каждый такой экстремум даёт одно решение f′(x) = 0.</li>
          <li>Пересчитайте только те, что <em>строго внутри</em> интервала (концы открытого интервала не включают).</li>
        </ol>
        <div class="theory-tip">💡 Можно включить график f′ — число пересечений с Ox (со сменой знака) совпадает с ответом.</div>
      </section>

      <section class="theory-block theory-proto" id="theory-proto5">
        <div class="theory-proto-head"><span class="theory-proto-num">5</span><h3>Количество точек максимума / минимума на отрезке</h3></div>
        <p><strong>Дано:</strong> график <em>y = f′(x)</em>, выделен отрезок [a; b].</p>
        <p><strong>Найти:</strong> сколько точек максимума или минимума у <em>f</em> лежит на этом отрезке.</p>
        <ol class="theory-steps">
          <li><strong>Максимум f:</strong> f′ пересекает Ox сверху вниз («+» → «−»).</li>
          <li><strong>Минимум f:</strong> f′ пересекает Ox снизу вверх («−» → «+»).</li>
          <li>Считайте только пересечения внутри выделенного отрезка, где знак действительно меняется.</li>
        </ol>
        <div class="theory-warn">⚠️ Простое касание Ox без смены знака — не экстремум.</div>
      </section>

      <section class="theory-block theory-proto" id="theory-proto6">
        <div class="theory-proto-head"><span class="theory-proto-num">6</span><h3>Точка экстремума на отрезке</h3></div>
        <p><strong>Дано:</strong> график <em>y = f′(x)</em>, отрезок [a; b].</p>
        <p><strong>Найти:</strong> абсциссу x точки экстремума <em>f</em>, принадлежащей отрезку.</p>
        <ol class="theory-steps">
          <li>На графике f′ найдите точки пересечения с осью Ox <em>на отрезке</em>.</li>
          <li>Убедитесь, что в точке есть смена знака f′ (экстремум, а не касание).</li>
          <li>Запишите x — обычно целое число по рисунку.</li>
        </ol>
      </section>

      <section class="theory-block theory-proto" id="theory-proto7">
        <div class="theory-proto-head"><span class="theory-proto-num">7</span><h3>Наименьшее / наибольшее значение f на отрезке</h3></div>
        <p><strong>Дано:</strong> график <em>y = f′(x)</em>, отрезок [a; b].</p>
        <p><strong>Найти:</strong> в какой точке отрезка f принимает наименьшее или наибольшее значение.</p>
        <ol class="theory-steps">
          <li>Определите знак f′ на всём отрезке: везде «+» — f растёт; везде «−» — f убывает.</li>
          <li>Если f <strong>возрастает</strong> на [a; b]: наименьшее — в левом конце <em>a</em>, наибольшее — в правом <em>b</em>.</li>
          <li>Если f <strong>убывает</strong>: наименьшее — в <em>b</em>, наибольшее — в <em>a</em>.</li>
        </ol>
        <div class="theory-tip">💡 Экстремумов внутри отрезка нет — f монотонна, ответ всегда один из концов.</div>
      </section>

      <section class="theory-block" id="theory-tips">
        <h3>Полезно запомнить к экзамену</h3>
        <ul class="theory-list theory-checklist">
          <li>Сначала определите, какой график дан: <em>f</em> или <em>f′</em>.</li>
          <li>Открытый интервал (a; b) — концы <em>не включаются</em>; отрезок [a; b] — включает оба конца.</li>
          <li>f′ = 0 не всегда экстремум — нужна <strong>смена знака</strong> производной.</li>
          <li>На графике f′ выше Ox ↔ f растёт; ниже Ox ↔ f падает.</li>
          <li>В тренажёре можно включить второй график и навести курсор — это помогает при тренировке.</li>
          <li>Ответ в ЕГЭ — целое число или конкретная точка; проверяйте, что она попадает в нужный интервал/отрезок.</li>
        </ul>
      </section>
    </article>
  `;

  document.getElementById('theory-back').onclick = () => {
    if (typeof goHome === 'function') goHome();
  };
}

function openTheory() {
  showScreen('theory');
}

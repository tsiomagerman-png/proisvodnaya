/**
 * Точка входа: навигация, статистика, инициализация прототипов
 */

const STATS_KEY = 'derivative-trainer-stats';

/** Загрузка статистики из localStorage */
function loadStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Сохранение статистики */
function saveStats(stats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

/** Обновление статистики после проверки */
function recordResult(prototypeNum, correct) {
  const stats = loadStats();
  if (!stats[prototypeNum]) {
    stats[prototypeNum] = { total: 0, correct: 0 };
  }
  stats[prototypeNum].total++;
  if (correct) stats[prototypeNum].correct++;
  saveStats(stats);
  renderStats(stats);
}

/** Переход на главную */
function goHome() {
  showScreen('home');
  renderStats(loadStats());
}

/** Колбэки для прототипов */
const callbacks = {
  onBack() {
    goHome();
  },
  onNew(prototypeNum) {
    const task = generateTask(prototypeNum);
    updateTask(prototypeNum, task, callbacks);
  },
  onResult(prototypeNum, correct) {
    recordResult(prototypeNum, correct);
  },
};

/** Открытие прототипа */
function openPrototype(num) {
  const task = generateTask(num);
  initPrototype(num, task, callbacks);
  showScreen(`prototype-${num}`);
}

/** Инициализация приложения */
function init() {
  for (let i = 1; i <= 7; i++) {
    const section = document.getElementById(`prototype-${i}`);
    buildPrototypeSection(section, i);
  }

  buildTheorySection(document.getElementById('theory'));

  document.querySelectorAll('.menu-card[data-prototype]').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = parseInt(btn.dataset.prototype, 10);
      openPrototype(num);
    });
  });

  const theoryCard = document.querySelector('.menu-card[data-nav="theory"]');
  if (theoryCard) {
    theoryCard.addEventListener('click', openTheory);
  }

  const homeLink = document.getElementById('header-home-link');
  if (homeLink) {
    homeLink.addEventListener('click', goHome);
  }

  renderStats(loadStats());
}

document.addEventListener('DOMContentLoaded', init);

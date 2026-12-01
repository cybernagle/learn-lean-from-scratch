let LESSONS = [];
const LESSON_CACHE = {};
let currentIdx = 0;
let currentStepIdx = 0;

const STORAGE_KEY = 'LEAN4_DISCRETE_MATH_STATE_V1';
let userState = {
  completed: {},
  notes: {},
  customCode: {},
  theme: 'dark',
  lang: 'en'
};

function stripEmoji(text) {
  if (!text) return '';
  return String(text)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      userState = Object.assign(userState, parsed);
    }
  } catch (e) {
    console.error('Failed to load local state', e);
  }
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang');
  if (qLang === 'zh' || qLang === 'en') {
    userState.lang = qLang;
  } else if (userState.lang !== 'zh' && userState.lang !== 'en') {
    userState.lang = 'en';
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
  } catch (e) {
    console.error('Failed to save state', e);
  }
  updateStats();
}

function parseTimestampToSeconds(ts) {
  if (typeof ts === 'number') return ts;
  if (!ts) return 0;
  const parts = String(ts).trim().split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function clearElement(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

function updateStats() {
  const total = LESSONS.length;
  const count = Object.keys(userState.completed).filter(k => userState.completed[k]).length;
  document.getElementById('stat-completed').textContent = count;
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-percent').textContent = total ? Math.round((count / total) * 100) + '%' : '0%';
  renderCatalog();
}

function renderCatalog() {
  const container = document.getElementById('catalog-list');
  clearElement(container);

  let currentModule = '';
  let groupDiv = null;

  LESSONS.forEach((l, idx) => {
    if (l.module !== currentModule) {
      currentModule = l.module;
      groupDiv = document.createElement('div');
      groupDiv.className = 'module-group';
      const title = document.createElement('h3');
      title.className = 'module-title';
      title.textContent = currentModule;
      groupDiv.appendChild(title);
      container.appendChild(groupDiv);
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lesson-item' + (idx === currentIdx ? ' active' : '');
    const isDone = !!userState.completed[l.id];
    const hasVideo = typeof getLessonVideo === 'function' ? !!getLessonVideo(l) : !!(l.video && (l.video.youtubeId || l.video.youtubeUrl));

    const dot = document.createElement('span');
    dot.className = 'lesson-status-dot' + (isDone ? ' completed' : '');

    const badge = document.createElement('span');
    badge.className = 'lesson-badge';
    badge.textContent = l.id;

    const label = document.createElement('span');
    label.style.overflow = 'hidden';
    label.style.textOverflow = 'ellipsis';
    label.style.whiteSpace = 'nowrap';
    label.textContent = l.title;

    btn.appendChild(dot);
    btn.appendChild(badge);
    btn.appendChild(label);

    const wipTag = document.createElement('span');
    wipTag.className = 'lesson-wip-tag';
    wipTag.textContent = t('catalogWip');
    btn.appendChild(wipTag);

    if (hasVideo) {
      const vDot = document.createElement('span');
      vDot.className = 'lesson-video-dot';
      vDot.title = t('videoTooltip');
      vDot.textContent = '▶';
      btn.appendChild(vDot);
    }

    btn.onclick = () => selectLesson(idx, true);
    groupDiv.appendChild(btn);
  });
}

function renderInfoviewStep() {
  const l = LESSONS[currentIdx];
  const step = l.infoviewSteps[currentStepIdx];

  document.getElementById('step-action-desc').textContent = t('stepActionPrefix') + stripEmoji(step.action);
  document.getElementById('infoview-ctx').textContent = stripEmoji(step.context) || t('noHypotheses');
  document.getElementById('infoview-goal').textContent = stripEmoji(step.goal);
  document.getElementById('step-explanation').textContent = stripEmoji(step.explanation);
  document.getElementById('step-counter').textContent = t('stepCounter')(currentStepIdx + 1, l.infoviewSteps.length);

  document.getElementById('prev-step-btn').disabled = currentStepIdx === 0;
  document.getElementById('next-step-btn').disabled = currentStepIdx === l.infoviewSteps.length - 1;
}

function selectLessonByHash() {
  const hashId = window.location.hash.replace(/^#/, '').trim();
  if (!hashId) return false;
  const idx = LESSONS.findIndex(l => l.id.toLowerCase() === hashId.toLowerCase());
  if (idx >= 0) {
    selectLesson(idx, false);
    return true;
  }
  return false;
}

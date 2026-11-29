function selectLesson(idx, updateHash = false) {
  if (idx < 0 || idx >= LESSONS.length) return;
  currentIdx = idx;
  currentStepIdx = 0;
  const l = LESSONS[currentIdx];

  if (updateHash && window.location.hash !== '#' + l.id) {
    history.replaceState(null, '', window.location.pathname + window.location.search + '#' + l.id);
  }

  document.getElementById('lesson-module').textContent = l.module.split(':')[0];
  document.getElementById('lesson-index-str').textContent = l.id + ' / ' + LESSONS.length;
  document.getElementById('lesson-title').textContent = l.title;
  document.getElementById('lesson-english').textContent = l.subtitle || l.english || '';
  document.getElementById('lesson-summary').textContent = l.summary;
  document.getElementById('theorem-name').textContent = l.theoremName;
  document.getElementById('goal-desc').textContent = t('goalPrefix') + l.goalDescription;

  if (typeof renderVideoPanel === 'function') {
    renderVideoPanel(l);
  }

  const tc = l.thoughtChain || {
    existing: t('defaultExisting'),
    dilemma: t('defaultDilemma'),
    invention: l.intuition || t('defaultInvention'),
    bridge: t('defaultBridge')
  };
  document.getElementById('chain-existing').textContent = tc.existing;
  document.getElementById('chain-dilemma').textContent = tc.dilemma;
  document.getElementById('chain-invention').textContent = tc.invention;
  document.getElementById('chain-bridge').textContent = tc.bridge;

  const kPanel = document.getElementById('kernel-source-panel');
  const fileLink = document.getElementById('kernel-file-link');
  if (l.kernelSnippet) {
    kPanel.style.display = 'block';
    fileLink.textContent = l.kernelSnippet.file + ' (' + (l.kernelSnippet.line || 'Lean 4') + ')';
    if (l.kernelSnippet.url) {
      fileLink.href = l.kernelSnippet.url;
      fileLink.textContent += ' ↗';
    } else {
      fileLink.removeAttribute('href');
    }
    document.getElementById('kernel-title').textContent = l.kernelSnippet.title || t('kernelTitleFallback');
    document.getElementById('kernel-code-content').textContent = l.kernelSnippet.code;
    document.getElementById('kernel-note-content').textContent = t('kernelNotePrefix') + l.kernelSnippet.note;
  } else {
    kPanel.style.display = 'none';
  }

  const hwPanel = document.getElementById('hardware-panel');
  if (l.hardwareView) {
    hwPanel.style.display = 'block';
    document.getElementById('hardware-title').textContent = l.hardwareView.title || t('hardwareTitleFallback');
    document.getElementById('hardware-code-content').textContent = l.hardwareView.diagram;
    document.getElementById('hardware-note-content').textContent = t('hardwareNotePrefix') + l.hardwareView.explanation;
  } else {
    hwPanel.style.display = 'none';
  }

  const codeArea = document.getElementById('proof-code');
  codeArea.value = userState.customCode[l.id] || l.codeTemplate;
  document.getElementById('solution-code').textContent = l.solution;
  document.getElementById('solution-box').style.display = 'none';
  document.getElementById('check-proof-btn').textContent = t('showSolution');

  const tList = document.getElementById('tactics-list');
  clearElement(tList);
  l.keyTactics.forEach(item => {
    const li = document.createElement('li');
    li.className = 'tactics-item';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'tactics-name';
    nameSpan.textContent = item.tactic;
    const descSpan = document.createElement('span');
    descSpan.textContent = item.desc;
    li.appendChild(nameSpan);
    li.appendChild(descSpan);
    tList.appendChild(li);
  });

  const notesArea = document.getElementById('lesson-notes');
  notesArea.value = userState.notes[l.id] || '';

  const isDone = !!userState.completed[l.id];
  document.getElementById('mark-done-btn').textContent = isDone ? t('markedDone') : t('markDone');
  document.getElementById('mark-done-btn').className = isDone ? 'btn primary' : 'btn';

  renderInfoviewStep();
  renderCatalog();
  window.scrollTo({top: 0, behavior: 'smooth'});
}

async function loadLessonsForLang(lang) {
  if (LESSON_CACHE[lang]) {
    LESSONS = LESSON_CACHE[lang];
    return;
  }
  const file = lang === 'zh' ? './data/lessons.json' : './data/lessons.en.json';
  const res = await fetch(file);
  if (!res.ok) throw new Error('HTTP ' + res.status + ' (' + file + ')');
  const data = await res.json();
  LESSON_CACHE[lang] = data;
  LESSONS = data;
}

async function switchLanguage(nextLang) {
  const prevLessonId = LESSONS[currentIdx] ? LESSONS[currentIdx].id : null;
  userState.lang = nextLang;
  saveState();
  applyStaticTranslations();

  try {
    await loadLessonsForLang(nextLang);
    updateStats();
    const targetIdx = prevLessonId
      ? LESSONS.findIndex(l => l.id === prevLessonId)
      : currentIdx;
    selectLesson(targetIdx >= 0 ? targetIdx : 0, false);
  } catch (err) {
    document.getElementById('lesson-title').textContent = t('loadErrorTitle');
    document.getElementById('lesson-summary').textContent = t('loadErrorBody') + err.message;
  }
}

function bindEvents() {
  document.getElementById('prev-step-btn').onclick = () => {
    if (currentStepIdx > 0) { currentStepIdx--; renderInfoviewStep(); }
  };
  document.getElementById('next-step-btn').onclick = () => {
    const l = LESSONS[currentIdx];
    if (currentStepIdx < l.infoviewSteps.length - 1) { currentStepIdx++; renderInfoviewStep(); }
  };

  document.getElementById('prev-lesson-btn').onclick = () => selectLesson(currentIdx - 1, true);
  document.getElementById('next-lesson-btn').onclick = () => selectLesson(currentIdx + 1, true);

  document.getElementById('proof-code').oninput = (e) => {
    const l = LESSONS[currentIdx];
    userState.customCode[l.id] = e.target.value;
    saveState();
  };

  document.getElementById('lesson-notes').oninput = (e) => {
    const l = LESSONS[currentIdx];
    userState.notes[l.id] = e.target.value;
    saveState();
  };

  document.getElementById('reset-code-btn').onclick = () => {
    const l = LESSONS[currentIdx];
    if (confirm(t('resetConfirm'))) {
      delete userState.customCode[l.id];
      document.getElementById('proof-code').value = l.codeTemplate;
      saveState();
    }
  };

  document.getElementById('check-proof-btn').onclick = () => {
    const box = document.getElementById('solution-box');
    if (box.style.display === 'none') {
      box.style.display = 'block';
      document.getElementById('check-proof-btn').textContent = t('hideSolution');
    } else {
      box.style.display = 'none';
      document.getElementById('check-proof-btn').textContent = t('showSolution');
    }
  };

  document.getElementById('mark-done-btn').onclick = () => {
    const l = LESSONS[currentIdx];
    userState.completed[l.id] = !userState.completed[l.id];
    saveState();
    const isDone = !!userState.completed[l.id];
    document.getElementById('mark-done-btn').textContent = isDone ? t('markedDone') : t('markDone');
    document.getElementById('mark-done-btn').className = isDone ? 'btn primary' : 'btn';
  };

  document.getElementById('copy-link-btn').onclick = () => {
    const l = LESSONS[currentIdx];
    history.replaceState(null, '', window.location.pathname + window.location.search + '#' + l.id);
    const btn = document.getElementById('copy-link-btn');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        btn.textContent = t('copiedPrefix') + l.id;
        setTimeout(() => { btn.textContent = t('copyLink'); }, 1600);
      }).catch(() => {
        btn.textContent = t('locatedPrefix') + l.id;
        setTimeout(() => { btn.textContent = t('copyLink'); }, 1600);
      });
    } else {
      btn.textContent = t('locatedPrefix') + l.id;
      setTimeout(() => { btn.textContent = t('copyLink'); }, 1600);
    }
  };

  document.getElementById('lang-toggle').onclick = () => {
    const next = getLang() === 'en' ? 'zh' : 'en';
    switchLanguage(next);
  };

  document.getElementById('theme-toggle').onclick = () => {
    const curr = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    userState.theme = next;
    saveState();
  };

  document.getElementById('export-btn').onclick = () => {
    const data = JSON.stringify(userState, null, 2);
    const blob = new Blob([data], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'learn-lean-notes-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  document.getElementById('import-btn').onclick = () => {
    document.getElementById('import-file').click();
  };

  document.getElementById('import-file').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        userState = Object.assign(userState, parsed);
        saveState();
        applyStaticTranslations();
        selectLesson(currentIdx, false);
        alert(t('importSuccess'));
      } catch (err) {
        alert(t('importError') + err.message);
      }
    };
    reader.readAsText(file);
  };

  window.addEventListener('hashchange', () => {
    selectLessonByHash();
  });
}

async function boot() {
  loadState();
  if (userState.theme) {
    document.documentElement.setAttribute('data-theme', userState.theme);
  }
  applyStaticTranslations();
  bindEvents();

  try {
    await loadLessonsForLang(getLang());
    updateStats();
    if (!selectLessonByHash()) {
      selectLesson(0, false);
    }
  } catch (err) {
    document.getElementById('lesson-title').textContent = t('loadErrorTitle');
    document.getElementById('lesson-summary').textContent = t('loadErrorBody') + err.message;
  }
}

boot();

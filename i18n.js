const I18N = {
  en: {
    pageTitle: 'Code as Proof: Learn Lean 4 from Scratch',
    brandSubtitle: 'CODE AS PROOF · WORKBOOK',
    statMastered: 'Mastered:',
    themeToggle: 'Theme',
    langToggle: '中文',
    exportBtn: 'Export',
    importBtn: 'Import',
    copyLink: 'Copy Link',
    copyLinkTitle: 'Copy direct link to this lesson',
    copiedPrefix: 'Copied #',
    locatedPrefix: 'Linked #',
    loadingTitle: 'Loading lessons...',
    videoHeader: 'Companion Video',
    watchOnYoutube: 'YouTube ↗',
    watchOnBilibili: 'Bilibili ↗',
    watchFromPrefix: 'YouTube @ ',
    watchFromSuffix: ' ↗',
    watchFromBilibiliPrefix: 'Bilibili @ ',
    watchFromBilibiliSuffix: ' ↗',
    platformYoutube: 'YouTube',
    platformBilibili: 'Bilibili',
    videoTooltip: 'Companion video available',
    devBannerTag: 'UNDER DEVELOPMENT',
    devBannerText: 'This interactive workbook is actively under development. Chapters, proof walkthroughs, and companion videos are being rolled out progressively.',
    statusInProgress: 'IN PROGRESS',
    catalogWip: 'WIP',
    videoPlaceholderBadge: 'IN PRODUCTION',
    videoPlaceholderEyebrow: 'VIDEO WALKTHROUGH · COMING SOON',
    videoPlaceholderNote: 'The companion video for this lesson is currently in production. Explore the thought chain and playground below in the meantime.',
    thoughtChainTitle: 'First-Principles Thought Chain',
    stepExisting: '1. Existing [A]',
    stepDilemma: '2. Dilemma [B]',
    stepInvention: '3. Invention [C]',
    stepBridge: '4. Bridge',
    defaultExisting: 'Building on the previous concepts.',
    defaultDilemma: 'We hit a reasoning barrier and need a new formal mechanism.',
    defaultInvention: 'Formalize the definition explicitly.',
    defaultBridge: 'Ready for the next theorem.',
    kernelHeader: 'Lean 4 Kernel Source (C++)',
    kernelTitleFallback: 'C++ Source Reference',
    kernelNotePrefix: 'Kernel Note: ',
    hardwareHeader: 'CPU Instructions & Heap Memory Layout',
    hardwareTitleFallback: 'Machine-Level View',
    hardwareNotePrefix: 'Hardware Insight: ',
    editorHeader: 'Lean 4 / Kernel Playground',
    goalPrefix: 'Goal: ',
    showSolution: 'Show Reference Solution',
    hideSolution: 'Hide Reference Solution',
    resetCode: 'Reset Template',
    resetConfirm: 'Reset the editor to the starter template for this lesson?',
    markDone: 'Mark as Mastered',
    markedDone: 'Mastered',
    solutionLabel: 'Reference Implementation / Proof:',
    infoviewHeader: 'VS Code Infoview / State Machine',
    stepActionPrefix: 'State: ',
    noHypotheses: '-- No local hypotheses',
    prevStep: 'Prev Step',
    nextStep: 'Next Step',
    stepCounter: (cur, total) => `Step ${cur} / ${total}`,
    tacticsHeader: 'Key Primitives & Tactics',
    notesHeader: 'Personal Formalization Notes',
    notesHint: 'Capture insights where intuition meets strict type checking. Saved locally in your browser.',
    notesPlaceholder: 'Write down questions, breakthroughs, or proof sketches...',
    prevLesson: '← Previous Lesson',
    nextLesson: 'Next Lesson →',
    footerHint: 'Follow along with the YouTube videos and practice locally in VS Code or Python.',
    importSuccess: 'Notes and progress imported successfully.',
    importError: 'Invalid backup file: ',
    loadErrorTitle: 'Unable to load lesson data',
    loadErrorBody: 'Please open this page via a local HTTP server (e.g. python3 -m http.server 8000) or GitHub Pages. Error: '
  },
  zh: {
    pageTitle: '代码即证明：从零学习 Lean 4 (Learn Lean from Scratch)',
    brandSubtitle: 'CODE AS PROOF · 交互练习册',
    statMastered: '已内化定理:',
    themeToggle: '明/暗',
    langToggle: 'EN',
    exportBtn: '导出笔记',
    importBtn: '导入',
    copyLink: '复制本关链接',
    copyLinkTitle: '复制本关直达链接（可放在视频简介/置顶评论）',
    copiedPrefix: '已复制 #',
    locatedPrefix: '已定位 #',
    loadingTitle: '加载课程中...',
    videoHeader: '配套精讲视频',
    watchOnYoutube: 'YouTube ↗',
    watchOnBilibili: 'Bilibili ↗',
    watchFromPrefix: 'YouTube @ ',
    watchFromSuffix: ' ↗',
    watchFromBilibiliPrefix: 'Bilibili @ ',
    watchFromBilibiliSuffix: ' ↗',
    platformYoutube: 'YouTube',
    platformBilibili: 'Bilibili',
    videoTooltip: '含配套精讲视频',
    devBannerTag: '持续建设中',
    devBannerText: '本交互式学习站点正在持续开发中，各章节内容、证明推演与配套精讲视频正在陆续上线。',
    statusInProgress: '编写中',
    catalogWip: '进行中',
    videoPlaceholderBadge: '视频制作中',
    videoPlaceholderEyebrow: '配套精讲视频 · 即将上线',
    videoPlaceholderNote: '本关配套精讲视频正在制作中。你可以先阅读下方认知推导链条，并在演练区动手练习。',
    thoughtChainTitle: '认知推导链条（从 0 发明本关概念）',
    stepExisting: '1. 已有概念 [A]',
    stepDilemma: '2. 遭遇困境 [B]',
    stepInvention: '3. 被迫发明 [C]',
    stepBridge: '4. 承上启下 [Bridge]',
    defaultExisting: '无特殊前提背景',
    defaultDilemma: '推导卡住，需要建立新的逻辑映射。',
    defaultInvention: '展开形式化定义',
    defaultBridge: '进入下一个推理闭环',
    kernelHeader: '官方 Lean 4 Kernel 源码原貌',
    kernelTitleFallback: 'C++ 源码对照',
    kernelNotePrefix: '源码解析：',
    hardwareHeader: 'CPU 指令与物理内存布局透视',
    hardwareTitleFallback: '底层机器码视角',
    hardwareNotePrefix: '机器码洞察：',
    editorHeader: 'Lean 4 / 内核演练区',
    goalPrefix: '任务目标：',
    showSolution: '展开参考实现 / 证明',
    hideSolution: '收起参考实现',
    resetCode: '重置初始代码',
    resetConfirm: '确定要恢复该关卡的起始代码模板吗？',
    markDone: '标记为已掌握',
    markedDone: '已掌握',
    solutionLabel: '参考实现脚本 (Reference Code / Tactic):',
    infoviewHeader: 'VS Code Infoview / 状态机演示',
    stepActionPrefix: '交互状态：',
    noHypotheses: '-- 无特殊前提假设 (No local hypotheses)',
    prevStep: '上一步',
    nextStep: '下一步',
    stepCounter: (cur, total) => `步骤 ${cur} / ${total}`,
    tacticsHeader: '核心概念与战术构件 (Key Primitives & Tactics)',
    notesHeader: '个人形式化思考笔记',
    notesHint: '记录你在纸面直觉、代码实现与严格类型安检碰撞时的反思。笔记保存在当前浏览器本地。',
    notesPlaceholder: '写下你的疑问、顿悟或关键推导步骤...',
    prevLesson: '← 上一个定理',
    nextLesson: '下一个定理 →',
    footerHint: '配合配套视频精讲，在本地 VS Code 或 Python 环境中动手复现。',
    importSuccess: '学习笔记与进度导入成功。',
    importError: '导入文件格式有误：',
    loadErrorTitle: '无法加载课程数据',
    loadErrorBody: '请通过本地静态服务器（例如 python3 -m http.server 8000）或 GitHub Pages 访问本页面。错误：'
  }
};

function getLang() {
  return (userState && userState.lang === 'zh') ? 'zh' : 'en';
}

function t(key) {
  const lang = getLang();
  const dict = I18N[lang] || I18N.en;
  return dict[key] !== undefined ? dict[key] : I18N.en[key];
}

function applyStaticTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('pageTitle');

  const setText = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  };

  setText('brand-subtitle', 'brandSubtitle');
  setText('stat-mastered-label', 'statMastered');
  setText('dev-banner-tag', 'devBannerTag');
  setText('dev-banner-text', 'devBannerText');
  setText('lesson-status-badge', 'statusInProgress');
  setText('theme-toggle', 'themeToggle');
  setText('lang-toggle', 'langToggle');
  setText('export-btn', 'exportBtn');
  setText('import-btn', 'importBtn');
  setText('copy-link-btn', 'copyLink');
  const copyBtn = document.getElementById('copy-link-btn');
  if (copyBtn) copyBtn.title = t('copyLinkTitle');

  setText('video-header-label', 'videoHeader');
  setText('thought-chain-title', 'thoughtChainTitle');
  setText('chain-label-existing', 'stepExisting');
  setText('chain-label-dilemma', 'stepDilemma');
  setText('chain-label-invention', 'stepInvention');
  setText('chain-label-bridge', 'stepBridge');
  setText('kernel-header-label', 'kernelHeader');
  setText('hardware-header-label', 'hardwareHeader');
  setText('editor-header-label', 'editorHeader');
  setText('reset-code-btn', 'resetCode');
  setText('solution-label', 'solutionLabel');
  setText('infoview-header-label', 'infoviewHeader');
  setText('prev-step-btn', 'prevStep');
  setText('next-step-btn', 'nextStep');
  setText('tactics-header-label', 'tacticsHeader');
  setText('notes-header-label', 'notesHeader');
  setText('notes-hint-label', 'notesHint');
  const notesArea = document.getElementById('lesson-notes');
  if (notesArea) notesArea.placeholder = t('notesPlaceholder');
  setText('prev-lesson-btn', 'prevLesson');
  setText('next-lesson-btn', 'nextLesson');
  setText('footer-hint-label', 'footerHint');
}

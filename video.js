const DEFAULT_ZH_VIDEOS = {
  'L00-1': {
    episode: 'EP01 · 00:00–00:49',
    title: 'Lean4: 如何从零实现一个形式化推理系统?',
    duration: '02:05',
    youtubeId: 'gRLkm83DJ3Q',
    bvid: 'BV1aeyjzFEtu',
    startTime: '00:00',
    note: '对应本关：白纸上的 Const、Lambda 与 App',
    chapters: [
      { time: '00:00', label: '节01 内存与常量' },
      { time: '00:10', label: '节02 执行的小空间（Lambda）' },
      { time: '00:24', label: '节03 第一台机器与 App' }
    ]
  },
  'L00-2': {
    episode: 'EP01 · 00:49–01:19',
    title: 'Lean4: 如何从零实现一个形式化推理系统?',
    duration: '02:05',
    youtubeId: 'gRLkm83DJ3Q',
    bvid: 'BV1aeyjzFEtu',
    startTime: '00:49',
    note: '对应本关：机器安全与 check_type 静态验证模块',
    chapters: [
      { time: '00:49', label: '节04 希望机器安全' },
      { time: '00:58', label: '节05 check_type 验证模块' },
      { time: '01:06', label: '节06 完整代码·最小推理机' }
    ]
  },
  'L00-3': {
    episode: 'EP01 · 01:19–02:05',
    title: 'Lean4: 如何从零实现一个形式化推理系统?',
    duration: '02:05',
    youtubeId: 'gRLkm83DJ3Q',
    bvid: 'BV1aeyjzFEtu',
    startTime: '01:19',
    note: '对应本关：Curry–Howard 同构与交出证明项',
    chapters: [
      { time: '01:19', label: '节07 质疑' },
      { time: '01:26', label: '节08 Curry–Howard 同构（上）' },
      { time: '01:36', label: '节08 Curry–Howard 同构（下）' },
      { time: '01:44', label: '节09 类型表达命题' },
      { time: '01:53', label: '节10 交出证明项 = 证明' }
    ]
  }
};

const VIDEO_PLATFORM_KEY = 'lean4_video_platform';

function getLessonVideo(lesson) {
  if (lesson && lesson.video) return lesson.video;
  if (lesson && getLang() === 'zh' && DEFAULT_ZH_VIDEOS[lesson.id]) {
    return DEFAULT_ZH_VIDEOS[lesson.id];
  }
  return null;
}

function getPreferredPlatform(v) {
  const hasYoutube = !!(v && (v.youtubeId || v.youtubeUrl));
  const hasBilibili = !!(v && (v.bvid || v.bilibiliUrl));
  if (!hasYoutube && !hasBilibili) return null;
  if (hasYoutube && !hasBilibili) return 'youtube';
  if (!hasYoutube && hasBilibili) return 'bilibili';
  try {
    const saved = localStorage.getItem(VIDEO_PLATFORM_KEY);
    if (saved === 'youtube' || saved === 'bilibili') return saved;
  } catch (e) {}
  return getLang() === 'zh' ? 'bilibili' : 'youtube';
}

function setPreferredPlatform(platform) {
  try {
    localStorage.setItem(VIDEO_PLATFORM_KEY, platform);
  } catch (e) {}
}

function buildExternalVideoUrl(baseUrl, sec, platform) {
  if (!baseUrl) return '';
  if (sec <= 0) return baseUrl;
  const sep = baseUrl.includes('?') ? '&' : '?';
  return platform === 'bilibili'
    ? baseUrl + sep + 't=' + sec
    : baseUrl + sep + 't=' + sec + 's';
}

function renderVideoPanel(lesson) {
  const panel = document.getElementById('video-panel');
  const v = getLessonVideo(lesson);
  const hasYoutube = !!(v && (v.youtubeId || v.youtubeUrl));
  const hasBilibili = !!(v && (v.bvid || v.bilibiliUrl));
  panel.style.display = 'block';

  const linksEl = document.getElementById('video-links');
  const embedWrap = document.getElementById('video-embed-wrap');
  const metaEl = document.getElementById('video-meta');
  clearElement(linksEl);
  clearElement(embedWrap);
  clearElement(metaEl);

  if (!v || (!hasYoutube && !hasBilibili)) {
    document.getElementById('video-episode-badge').textContent = t('videoPlaceholderBadge');
    embedWrap.style.display = 'none';
    const ph = document.createElement('div');
    ph.className = 'video-placeholder';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'video-placeholder-eyebrow';
    eyebrow.textContent = t('videoPlaceholderEyebrow');
    const title = document.createElement('div');
    title.className = 'video-placeholder-title';
    title.textContent = lesson.id + ' · ' + lesson.title;
    const note = document.createElement('div');
    note.className = 'video-placeholder-note';
    note.textContent = t('videoPlaceholderNote');
    ph.appendChild(eyebrow);
    ph.appendChild(title);
    ph.appendChild(note);
    metaEl.appendChild(ph);
    return;
  }

  document.getElementById('video-episode-badge').textContent = v.episode || lesson.id;

  const platform = getPreferredPlatform(v);
  const startSec = v.startTime ? parseTimestampToSeconds(v.startTime) : 0;

  const baseYtUrl = v.youtubeUrl || (v.youtubeId ? 'https://www.youtube.com/watch?v=' + v.youtubeId : '');
  const baseBiliUrl = v.bilibiliUrl || (v.bvid ? 'https://www.bilibili.com/video/' + encodeURIComponent(v.bvid) : '');
  const activeBaseUrl = platform === 'bilibili' ? baseBiliUrl : baseYtUrl;
  const watchUrl = buildExternalVideoUrl(activeBaseUrl, startSec, platform);

  if (hasYoutube && hasBilibili) {
    const tabs = document.createElement('div');
    tabs.className = 'video-platform-tabs';

    const ytTab = document.createElement('button');
    ytTab.type = 'button';
    ytTab.className = 'video-tab' + (platform === 'youtube' ? ' active' : '');
    ytTab.textContent = t('platformYoutube');
    ytTab.onclick = () => {
      setPreferredPlatform('youtube');
      renderVideoPanel(lesson);
    };

    const biliTab = document.createElement('button');
    biliTab.type = 'button';
    biliTab.className = 'video-tab' + (platform === 'bilibili' ? ' active' : '');
    biliTab.textContent = t('platformBilibili');
    biliTab.onclick = () => {
      setPreferredPlatform('bilibili');
      renderVideoPanel(lesson);
    };

    tabs.appendChild(ytTab);
    tabs.appendChild(biliTab);
    linksEl.appendChild(tabs);
  }

  if (watchUrl) {
    const watchLink = document.createElement('a');
    watchLink.href = watchUrl;
    watchLink.target = '_blank';
    watchLink.rel = 'noopener noreferrer';
    if (platform === 'bilibili') {
      watchLink.textContent = startSec > 0
        ? (t('watchFromBilibiliPrefix') + v.startTime + t('watchFromBilibiliSuffix'))
        : t('watchOnBilibili');
    } else {
      watchLink.textContent = startSec > 0
        ? (t('watchFromPrefix') + v.startTime + t('watchFromSuffix'))
        : t('watchOnYoutube');
    }
    linksEl.appendChild(watchLink);
  }

  let iframe = null;
  if (platform === 'bilibili' && v.bvid) {
    embedWrap.style.display = 'block';
    iframe = document.createElement('iframe');
    iframe.src = 'https://player.bilibili.com/player.html?bvid=' + encodeURIComponent(v.bvid) + '&page=1&high_quality=1&danmaku=0&t=' + startSec;
    iframe.title = v.title || lesson.title;
    iframe.allowFullscreen = true;
    embedWrap.appendChild(iframe);
  } else if (platform === 'youtube' && v.youtubeId) {
    embedWrap.style.display = 'block';
    iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + v.youtubeId + (startSec > 0 ? ('?start=' + startSec) : '');
    iframe.title = v.title || lesson.title;
    iframe.allowFullscreen = true;
    embedWrap.appendChild(iframe);
  } else {
    embedWrap.style.display = 'none';
  }
  if (v.title || v.note) {
    const p = document.createElement('div');
    p.textContent = [v.title, v.duration ? '(' + v.duration + ')' : '', v.note].filter(Boolean).join(' · ');
    metaEl.appendChild(p);
  }
  if (Array.isArray(v.chapters) && v.chapters.length > 0) {
    const chips = document.createElement('div');
    chips.className = 'video-chapters';
    v.chapters.forEach(ch => {
      const sec = parseTimestampToSeconds(ch.time);
      if (iframe && ((platform === 'bilibili' && v.bvid) || (platform === 'youtube' && v.youtubeId))) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-chip';
        btn.textContent = '▶ ' + ch.time + ' ' + ch.label;
        btn.onclick = () => {
          if (platform === 'bilibili' && v.bvid) {
            iframe.src = 'https://player.bilibili.com/player.html?bvid=' + encodeURIComponent(v.bvid) + '&page=1&high_quality=1&danmaku=0&t=' + sec;
          } else if (v.youtubeId) {
            iframe.src = 'https://www.youtube-nocookie.com/embed/' + v.youtubeId + '?start=' + sec + '&autoplay=1';
          }
        };
        chips.appendChild(btn);
      } else {
        const a = document.createElement('a');
        a.className = 'chapter-chip';
        a.href = buildExternalVideoUrl(activeBaseUrl, sec, platform);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = '▶ ' + ch.time + ' ' + ch.label;
        chips.appendChild(a);
      }
    });
    metaEl.appendChild(chips);
  }
}

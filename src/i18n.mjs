export const UI_STRINGS = {
  en: {
    brandTitle: "Learn Lean 4",
    brandSub: "3D KERNEL FACTORY · HOME",
    navAll: "Overview",
    navL3: "L3 Surface",
    navL2: "L2 Elaborator",
    navL1: "L1 Kernel (TCB)",
    navCpu: "CPU Wing",
    btnShell: "X-Ray Shell",
    btnQualityFast: "1x Fast",
    btnQualityStudio: "2x HD",
    btnLang: "中文",
    panelSpecimens: "Specimens · Feed Into Factory",
    btnPlay: "Run",
    btnPause: "Pause",
    btnReset: "Reset",
    btnFollow: "Follow Cam",
    btnFree: "Free Orbit",
    homeTitle: "Lean 4 Kernel Factory",
    homeSub: "Click any 3D component to zoom in, or jump by floor.",
    labelMachines: "Factory Components",
    labelPhysical: "Physical Mechanism",
    labelKernel: "Lean 4 Internals",
    labelSource: "Source Code",
    labelCode: "Inline Source Excerpt",
    btnExpandCode: "Expand Code",
    btnCopyCode: "Copy",
    btnCopied: "Copied",
    btnOpenGithub: "Open on GitHub ↗",
    labelVideos: "Series Videos",
    labelTrustUntrusted: "UNTRUSTED",
    labelTrustTcb: "TRUSTED KERNEL (TCB)",
    labelTrustRuntime: "RUNTIME CONTRAST",
    btnFocus: "Zoom In",
    btnBackHome: "Overview",
    hintControls: "Click Component to Zoom · Left-drag Orbit · Right-drag Pan · Scroll Zoom",
    videoSoon: "In Production",
    videoUpcoming: "Upcoming",
  },
  zh: {
    brandTitle: "Learn Lean 4",
    brandSub: "3D 内核工厂 · 点击回全景",
    navAll: "全景主页",
    navL3: "L3 表层语法",
    navL2: "L2 详化车间",
    navL1: "L1 内核金库 (TCB)",
    navCpu: "CPU 对照翼",
    btnShell: "外壳透视",
    btnQualityFast: "1x 流畅",
    btnQualityStudio: "2x 超清",
    btnLang: "EN",
    panelSpecimens: "投料试件 · 驱动工厂运转",
    btnPlay: "运行",
    btnPause: "暂停",
    btnReset: "重置",
    btnFollow: "镜头跟拍",
    btnFree: "自由环绕",
    homeTitle: "Lean 4 多层内核工厂",
    homeSub: "点击 3D 场景中任意组件即可拉近聚焦，点击左上角返回全景。",
    labelMachines: "工厂组件直达",
    labelPhysical: "机械动作",
    labelKernel: "Lean 4 内核真相",
    labelSource: "源码直读与路径",
    labelCode: "内核源码节选",
    btnExpandCode: "放大看源码",
    btnCopyCode: "复制",
    btnCopied: "已复制",
    btnOpenGithub: "去 GitHub 看全文 ↗",
    labelVideos: "系列视频",
    labelTrustUntrusted: "非受信任区 (UNTRUSTED)",
    labelTrustTcb: "受信任内核 (TCB)",
    labelTrustRuntime: "硬件运行时对照",
    btnFocus: "拉近聚焦",
    btnBackHome: "回到全景",
    hintControls: "点击组件拉近镜头 · 左键旋转 · 右键平移 · 滚轮缩放",
    videoSoon: "制作中",
    videoUpcoming: "下集预告",
  },
};

export function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("lang");
  if (q === "zh" || q === "en") return q;
  try {
    const saved = localStorage.getItem("lean4_factory_lang");
    if (saved === "zh" || saved === "en") return saved;
  } catch (_) {}
  return "en";
}

export function setStoredLang(lang) {
  try {
    localStorage.setItem("lean4_factory_lang", lang);
  } catch (_) {}
}

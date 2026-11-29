# Learn Lean from Scratch

**代码即证明：从零学习 Lean 4 与离散数学** — 交互式学习网页 + 配套 YouTube 视频系列。

## 项目结构

```text
learn-lean-from-scratch/
├── index.html          # 前端交互主页面（含状态机、YouTube 联动与 #L00-1 直达锚点）
├── styles.css          # 独立样式表（支持亮/暗主题与配套 YouTube 视频卡片）
├── data/
│   └── lessons.json    # 全部 23 关课程数据（思维链、内核源码、汇编视角、Infoview、YouTube 绑定）
└── videos/
    └── README.md       # YouTube 视频与关卡的双向联动规范
```

## 本地预览

由于页面通过 `fetch('./data/lessons.json')` 加载课程数据，本地预览请启动任意静态服务：

```bash
python3 -m http.server 8000
```

浏览器打开 `http://localhost:8000`（可直接用 `#L00-1`、`#L05` 等锚点直达指定关卡）。

## YouTube 视频与网页双向联动

1. **视频指向网页**：每关右上角有「复制本关链接」按钮，可直接把 `https://<your-username>.github.io/learn-lean-from-scratch/#L00-1` 放到 YouTube 简介或置顶评论里。
2. **网页嵌入视频**：在 `data/lessons.json` 对应关卡对象中添加 `video` 字段（详见 `videos/README.md`），页面会自动渲染 YouTube 播放器与可点击跳转的章节时间戳。

## 发布到 GitHub Pages

1. 在 GitHub 上创建仓库 `learn-lean-from-scratch` 并推送本地 `main` 分支。
2. 打开仓库 **Settings → Pages → Build and deployment**，**Source** 选 **Deploy from a branch**，分支选 `main` / `/ (root)`，保存即可自动发布。

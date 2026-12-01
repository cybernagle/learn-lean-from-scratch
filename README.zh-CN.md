# Learn Lean from Scratch

[English](README.md) | 简体中文

**代码即证明：从零学习 Lean 4 与离散数学** — 交互式双语学习网页 + 配套 YouTube / Bilibili 视频系列。

## 核心特性

- **23 关交互式课程**：
  - **模块 0（`L00-1`–`L00-4`）**：从零手搓 Lean 4 内核（AST 四构件、`check_type`、Curry–Howard 同构、定义相等与 `rfl`），附带 C++ 内核源码对照与底层内存/汇编视角。
  - **模块 1–6（`L01`–`L19`）**：命题逻辑、一阶量词、集合与函数、Peano 算术与数学归纳法、组合计数与图论基础。
- **中英双语支持（i18n）**：默认英文（`?lang=en`），支持通过 `?lang=zh` 或侧边栏按钮一键切换为简体中文。
- **双平台视频联动**：支持 YouTube 与 Bilibili 嵌入式播放器切换，以及可点击跳转的章节时间戳。
- **状态机演示与本地笔记**：内置 VS Code Infoview 分步状态机、参考证明、明/暗主题切换，以及个人笔记与进度的 JSON 导出/导入。

## 项目结构

```text
learn-lean-from-scratch/
├── index.html             # 前端交互主页面（支持 #L00-1..#L19 直达锚点）
├── styles.css             # 独立样式表（支持亮/暗主题与双平台视频卡片）
├── i18n.js                # 界面多语言词典与语言切换逻辑（en / zh）
├── app.js                 # 状态管理、主题/语言持久化与通用工具函数
├── main.js                # 关卡渲染、Infoview 状态机与笔记导出/导入
├── video.js               # YouTube / Bilibili 播放器嵌入与章节时间戳跳转
├── data/
│   ├── lessons.en.json    # 全部 23 关英文课程数据
│   └── lessons.json       # 全部 23 关简体中文课程数据
└── videos/
    ├── README.md          # 视频与关卡联动规范（英文）
    └── README.zh-CN.md    # 视频与关卡联动规范（简体中文）
```

## 本地预览

由于页面通过 `fetch('./data/lessons.en.json')`（或 `lessons.json`）加载课程数据，本地预览请启动任意静态服务：

```bash
python3 -m http.server 8000
```

浏览器打开 `http://localhost:8000`（可使用 `#L00-1`、`?lang=zh#L05` 等链接直达指定关卡与语言）。

## 视频与网页双向联动

1. **视频指向网页**：每关右上角有「复制本关链接」按钮，可直接把 `https://<your-username>.github.io/learn-lean-from-scratch/#L00-1` 放到视频简介或置顶评论里。
2. **网页嵌入视频**：在 `data/lessons.en.json` 或 `data/lessons.json` 对应关卡对象中添加 `video` 字段（详见 [videos/README.zh-CN.md](videos/README.zh-CN.md)），页面会自动渲染播放器与可点击跳转的章节时间戳。

## 发布到 GitHub Pages

1. 将本地 `main` 分支推送到 GitHub 仓库 `learn-lean-from-scratch`。
2. 打开仓库 **Settings → Pages → Build and deployment**，**Source** 选 **Deploy from a branch**，分支选 `main` / `/ (root)`，保存即可自动发布。

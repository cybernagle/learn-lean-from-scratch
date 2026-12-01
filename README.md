# Learn Lean from Scratch

English | [简体中文](README.zh-CN.md)

**Code as Proof: Learn Lean 4 & Discrete Mathematics from Scratch** — an interactive bilingual learning workbook paired with YouTube & Bilibili video walkthroughs.

## Features

- **23 Interactive Lessons**:
  - **Module 0 (`L00-1`–`L00-4`)**: Rebuilding the Lean 4 kernel from scratch (AST primitives, `check_type`, Curry–Howard isomorphism, Definitional Equality & `rfl`), with C++ kernel source and CPU/memory views.
  - **Modules 1–6 (`L01`–`L19`)**: Propositional logic, first-order quantifiers, sets & functions, Peano arithmetic & induction, combinatorics, and graph theory.
- **Bilingual i18n**: Defaults to English (`?lang=en`) with instant Chinese switching (`?lang=zh` or the sidebar toggle).
- **Dual-Platform Video Sync**: Embedded YouTube and Bilibili player with a platform switcher and clickable chapter timestamps.
- **Interactive State Machine & Local Notes**: Step-by-step VS Code Infoview simulation, reference solutions, light/dark themes, and JSON export/import for personal notes and progress.

## Project Structure

```text
learn-lean-from-scratch/
├── index.html             # Main interactive workbook page (with #L00-1..#L19 direct anchors)
├── styles.css             # Stylesheet (Warm Paper White & Matte Hardware Dark themes)
├── i18n.js                # UI localization dictionary & language switcher (en / zh)
├── app.js                 # Core state, theme/language persistence, and DOM helpers
├── main.js                # Lesson rendering, Infoview state machine, and notes export/import
├── video.js               # YouTube & Bilibili embed player and chapter timestamp handler
├── data/
│   ├── lessons.en.json    # All 23 lessons in English
│   └── lessons.json       # All 23 lessons in Simplified Chinese
└── videos/
    ├── README.md          # Video ↔ workbook sync specification (English)
    └── README.zh-CN.md    # Video ↔ workbook sync specification (Simplified Chinese)
```

## Local Preview

Because the page loads lesson data via `fetch('./data/lessons.en.json')` (or `lessons.json`), start any static HTTP server locally:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser (you can jump directly to any lesson using anchors like `#L00-1` or `?lang=zh#L05`).

## Bidirectional Video & Workbook Sync

1. **Video → Workbook**: Click **Copy Link** at the top-right of any lesson to copy a direct anchor URL such as `https://<your-username>.github.io/learn-lean-from-scratch/#L00-1` for video descriptions or pinned comments.
2. **Workbook → Video**: Add a `video` object to any lesson in `data/lessons.en.json` or `data/lessons.json` (see [videos/README.md](videos/README.md)) to render the embedded player and clickable chapter timestamps.

## Deploying to GitHub Pages

1. Push the `main` branch to your `learn-lean-from-scratch` GitHub repository.
2. Go to **Settings → Pages → Build and deployment**, set **Source** to **Deploy from a branch**, select `main` / `/ (root)`, and save.

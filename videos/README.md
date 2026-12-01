# Video & Interactive Lesson Sync Specification

English | [简体中文](README.zh-CN.md)

Each video episode maps to one or more lesson IDs in `data/lessons.en.json` and `data/lessons.json`, creating a closed loop: **watch the video for intuition → open the lesson link in the description to practice → click chapter timestamps on the page to jump back to key moments**.

## Binding Videos in `data/lessons.en.json` / `data/lessons.json`

Add an optional `video` object to any lesson to render the **Companion Video** panel and display a `▶` indicator in the sidebar:

```json
"video": {
  "episode": "EP01 · 00:00–00:49",
  "title": "Lean4: How to Build a Formal Reasoning System from Scratch",
  "duration": "02:05",
  "youtubeId": "gRLkm83DJ3Q",
  "bvid": "BV1aeyjzFEtu",
  "startTime": "00:00",
  "note": "Covers this lesson: Const in memory, Lambda execution space, and App.",
  "chapters": [
    { "time": "00:00", "label": "01 Memory & Constants" },
    { "time": "00:10", "label": "02 Execution Space (Lambda)" },
    { "time": "00:24", "label": "03 First Machine & App" }
  ]
}
```

- **`youtubeId` / `bvid`**: Providing both enables the **YouTube | Bilibili** switcher in the player header (persisted in `localStorage`; defaults to YouTube in English and Bilibili in Chinese).
- **`startTime`**: Optional `MM:SS` offset used when opening the lesson so playback starts at the relevant segment.
- **`chapters`**: Clicking any chapter chip seeks the embedded player directly to that timestamp.
- **`youtubeUrl` / `bilibiliUrl`**: If you only want external links without an embedded player, provide URLs instead of IDs.

## Direct Lesson Anchors for Video Descriptions

- Module 0 (Kernel from Scratch): `#L00-1`, `#L00-2`, `#L00-3`, `#L00-4`
- Module 1 (Propositional Logic): `#L01` – `#L05`
- Module 2 (Predicates & Quantifiers): `#L06` – `#L08`
- Module 3 (Sets, Functions & Relations): `#L09` – `#L12`
- Module 4 (Natural Numbers & Induction): `#L13` – `#L15`
- Module 5 (Combinatorics & Counting): `#L16` – `#L17`
- Module 6 (Graph Theory Foundations): `#L18` – `#L19`

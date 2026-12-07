/* =====================================================================
   Single Source of Truth: RFL in Machine — Bilingual Dual-Form Data Model
   支持完整中/英双语 (zh / en) + 统一 3D 全景坐标布局 (Station Anchors)
   ===================================================================== */

export const UI_STRINGS = {
  zh: {
    docTitle: "Learn Lean 4 · RFL 精密概念观察仪",
    brandTitle: "LEARN LEAN 4 · RFL",
    brandTooltip: "点击返回全景总览",
    viewLabel: "视角",
    views: {
      overview: "全景",
      story: "3D 叙事",
      ortho: "正交蓝图",
      code: "代码变换",
    },
    themeDark: "暗色",
    themeLight: "浅色",
    langToggle: "EN",
    codeSection: "KERNEL EXPRESSION / LEAN 4",
    hoverHint: "悬停 / 点击联动 3D",
    pinnedHint: "已锁定联动 · 再点取消",
    entitySection: "DUAL-FORM ENTITIES",
    entityHint: "点击锁定 3D ⇄ CODE",
    sourceSection: "LEAN 4 KERNEL SOURCE",
    links: {
      bilibili: "B站视频",
      youtube: "YouTube",
      repo: "本站源码",
      ep01: "EP01 推理机",
      ep02: "EP02 by rfl",
      watchSection: "配套视频与源码",
    },
    prev: "← 上一步",
    next: "下一步 →",
    play: "播放",
    pause: "暂停",
    replay: "重播",
    hints: {
      overview: "PANORAMIC CAMPUS · 点击任意工位标签或底部步骤进入焦点",
      story: "LOCKED FOCUS · ±7° 微视差 · ← / → 切步 · 0 全景",
      ortho: "ORTHOGRAPHIC BLUEPRINT · 锁定焦点",
      code: "GEOMETRY → CODE TRANSFORM · 悬停代码块联动预览",
    },
    overviewBanner: {
      eyebrow: "3-TIER ARCHITECTURE · ENTRY → APP → KERNEL",
      title: "Lean 4 三层内核全景：入口层 · 应用层 · 内核底层",
      body: [
        "整座机器严格按 Lean 4 的三层架构竖向分层：顶层（+11）为表面语法入口（S1），经竖直漏斗落入中层（0）的压模机与柯里化 Application 构建层（S2–S3）；再沿升降竖井下潜至底层（-11）的内核金库 Eq.refl 与 whnf 规约引擎（S4–S6）。",
        "右侧边界翼并排对比了硬件 CPU 比特通道（S7，中层）与内核级 Nat.add 按右参分拣道岔及数学归纳法起点（S8–S9，底层）。点击任意工位或底部刻度即可平滑飞入锁定焦点。",
      ],
    },
  },
  en: {
    docTitle: "Learn Lean 4 · RFL Precision Concept Instrument",
    brandTitle: "LEARN LEAN 4 · RFL",
    brandTooltip: "Return to Campus Overview",
    viewLabel: "VIEW",
    views: {
      overview: "Overview",
      story: "3D Focus",
      ortho: "Blueprint",
      code: "Code",
    },
    themeDark: "Dark",
    themeLight: "Light",
    langToggle: "中文",
    codeSection: "KERNEL EXPRESSION / LEAN 4",
    hoverHint: "HOVER / CLICK TO LINK 3D",
    pinnedHint: "LINKED · CLICK TO UNPIN",
    entitySection: "DUAL-FORM ENTITIES",
    entityHint: "CLICK TO LOCK 3D ⇄ CODE",
    sourceSection: "LEAN 4 KERNEL SOURCE",
    links: {
      bilibili: "Bilibili",
      youtube: "YouTube",
      repo: "Site Source",
      ep01: "EP01 Kernel",
      ep02: "EP02 by rfl",
      watchSection: "VIDEO & SOURCE",
    },
    prev: "← Prev",
    next: "Next →",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    hints: {
      overview: "PANORAMIC CAMPUS · CLICK ANY STATION PIN OR STEP BELOW TO FOCUS",
      story: "LOCKED FOCUS · ±7° MICRO-TILT · ← / → STEP · 0 OVERVIEW",
      ortho: "ORTHOGRAPHIC BLUEPRINT · LOCKED FOCUS",
      code: "GEOMETRY → CODE TRANSFORM · HOVER TOKEN TO INSPECT",
    },
    overviewBanner: {
      eyebrow: "3-TIER ARCHITECTURE · ENTRY → APP → KERNEL",
      title: "Lean 4 3-Tier Panorama: Surface · Application · Kernel",
      body: [
        "The machine is stacked vertically into three architectural tiers mirroring Lean 4 itself: Surface Syntax Intake on the Top Floor (+11, S1) drops through the vertical chute into the Middle Floor (0) Press & Curried Application deck (S2–S3), then descends the elevator shaft to the Bottom Floor (-11) Kernel Core with Eq.refl & whnf (S4–S6).",
        "On the adjacent right wing, the middle level contrasts the 8-bit CPU ALU (S7) while the kernel level reveals Nat.add's right-argument sorter and the birth of Mathematical Induction (S8–S9). Click any station pin or step tick to fly into focus.",
      ],
    },
  },
};

export const SITE_LINKS = {
  repoUrl: "https://github.com/cybernagle/learn-lean-from-scratch",
  lean4KernelUrl: "https://github.com/leanprover/lean4/tree/master/src/kernel",
  videos: {
    ep02: {
      code: "EP02",
      bilibiliUrl: "https://www.bilibili.com/video/BV1rFCwzAEg4",
      youtubeUrl: {
        zh: "https://www.youtube.com/watch?v=B6g2MTN0nIk",
        en: "https://youtu.be/lw4SQWVSkk4",
      },
      title: {
        zh: "走进 by rfl：Lean 4 内核如何证明 1 + 1 = 2",
        en: "Inside by rfl: How the Kernel Proves 1 + 1 = 2",
      },
    },
    ep01: {
      code: "EP01",
      bilibiliUrl: "https://www.bilibili.com/video/BV1aeyjzFEtu",
      youtubeUrl: "https://www.youtube.com/watch?v=gRLkm83DJ3Q",
      title: {
        zh: "Lean 4: 如何从零实现一个形式化推理系统?",
        en: "How to Build a Formal Reasoning Machine from Scratch",
      },
    },
  },
  overviewSources: [
    { label: "leanprover/lean4 · src/kernel/", url: "https://github.com/leanprover/lean4/tree/master/src/kernel" },
    { label: "src/kernel/expr.h", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr.h" },
    { label: "src/kernel/type_checker.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
    { label: "src/Lean/Elab/", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Elab" },
  ],
};

/* 统一三层竖向架构坐标：
   - 顶层 Surface / Entry (y = +11): S1 符号入口台
   - 中层 Elaboration / Application (y = 0): S2 压模机, S3 柯里化应用树 | 右翼 S7 CPU ALU
   - 底层 Kernel Core (y = -11): S5 whnf 压折机, S4/S6 Eq.refl 金库锁 | 右翼 S8/S9 Nat.add 分拣道岔 */
export const STATION_OFFSETS = {
  S1: [-12, 11, 0],
  S2: [-12, 0, 0],
  S3: [2, 0, 0],
  S4: [2, -11, 0],
  S5: [-12, -11, 0],
  S6: [2, -11, 0],
  S7: [25, 0, 0],
  S8: [25, -11, 0],
  S9: [25, -11, 0],
};

/* 全景模式下的 7 个分层工位大头针（点击直飞对应章节） */
export const OVERVIEW_PINS = [
  { chapterIdx: 0, pos: [-12, 15.2, -1.6], semantic: "const", zh: "L3 · 01 符号入口台", en: "L3 · 01 Syntax Intake" },
  { chapterIdx: 1, pos: [-12, 6.4, 0.4], semantic: "const", zh: "L2 · 02 字面量压模机", en: "L2 · 02 Lit Press" },
  { chapterIdx: 2, pos: [2, 6.2, 0.0], semantic: "app", zh: "L2 · 03 柯里化 Application", en: "L2 · 03 Curried App" },
  { chapterIdx: 4, pos: [-12, -4.8, 0.0], semantic: "lambda", zh: "L1 · 05 whnf 规约龙门", en: "L1 · 05 whnf Press" },
  { chapterIdx: 5, pos: [2, -4.8, 0.0], semantic: "proof", zh: "L1 · 04·06 Eq.refl 金库锁", en: "L1 · 04·06 Eq.refl Vault" },
  { chapterIdx: 6, pos: [25, 3.6, 0.0], semantic: "error", zh: "L2 · 07 CPU 8-BIT ALU", en: "L2 · 07 CPU ALU" },
  { chapterIdx: 7, pos: [25, -5.0, 0.0], semantic: "lambda", zh: "L1 · 08·09 Nat.add 分拣道岔", en: "L1 · 08·09 Nat.add Sorter" },
];

export const OVERVIEW_CAMERA = {
  pos: [13.5, 13.0, 73.0],
  look: [10.8, 0.5, 0.0],
  fov: 38,
};

export const CHAPTERS = [
  {
    id: "S1",
    index: "01",
    station: "S1",
    duration: 7.0,
    status: "const",
    statusLabel: { zh: "INTAKE · 语法入核", en: "INTAKE · PARSE" },
    shortTitle: { zh: "符号入口", en: "Syntax Intake" },
    title: {
      zh: "日常数学符号不会直接送进内核",
      en: "Everyday Math Symbols Never Enter the Kernel Directly",
    },
    subtitle: { zh: "Surface Syntax → Elaborator Intake", en: "Surface Syntax → Elaborator Intake" },
    narrative: {
      zh: [
        "在 Lean 4 里写下 1 + 1 = 2 := by rfl 时，内核其实完全不认识加号、数字或等号这些日常写法。",
        "表面语法必须先穿过前端编译漏斗，逐个拆解并压制成内核唯一理解的内部数据结构：Expr。",
      ],
      en: [
        "When you write 1 + 1 = 2 := by rfl in Lean 4, the kernel has no built-in notion of +, numerals, or infix =.",
        "Every surface token must first drop through the elaborator funnel and be compiled into the kernel's sole internal data structure: Expr.",
      ],
    },
    code: [
      {
        ln: "01",
        text: { zh: "theorem one_add_one : 1 + 1 = 2 := by", en: "theorem one_add_one : 1 + 1 = 2 := by" },
        tone: "normal",
        segments: [
          { text: "theorem one_add_one : " },
          { text: "1", entityId: "s1_t1", semantic: "const" },
          { text: " " },
          { text: "+", entityId: "s1_tp", semantic: "app" },
          { text: " " },
          { text: "1", entityId: "s1_t2", semantic: "const" },
          { text: " " },
          { text: "=", entityId: "s1_teq", semantic: "proof" },
          { text: " " },
          { text: "2", entityId: "s1_tR", semantic: "const" },
          { text: " := by" },
        ],
      },
      { ln: "02", text: { zh: "  rfl  -- 先经前端转译为内核 Expr", en: "  rfl  -- elaborated into kernel Expr first" }, tone: "const", active: true, entityId: "s1_funnel" },
    ],
    sources: [
      { label: "src/Lean/Parser/", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Parser" },
      { label: "src/Lean/Elab/Tactic/Basic.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Lean/Elab/Tactic/Basic.lean" },
    ],
    entities: [
      { id: "s1_t1", semantic: "const", focusU: 0.02, codeText: "1", exprText: "Token.num 1", label: { zh: "数字键块 1", en: "Token 1" }, note: { zh: "表面数字字面量，等待压制为 Expr.lit", en: "Surface numeral awaiting Expr.lit encoding" } },
      { id: "s1_tp", semantic: "app", focusU: 0.02, codeText: "+", exprText: "HAdd.hAdd", label: { zh: "中缀加号 +", en: "Operator +" }, note: { zh: "表面加号，将展开为柯里化函数应用", en: "Infix operator expanded into curried Expr.app" } },
      { id: "s1_t2", semantic: "const", focusU: 0.02, codeText: "1", exprText: "Token.num 1", label: { zh: "右侧数字 1", en: "Right Token 1" }, note: { zh: "右侧加数，依次坠入入口漏斗", en: "Right-hand operand dropping through intake" } },
      { id: "s1_teq", semantic: "proof", focusU: 0.02, codeText: "=", exprText: "Eq (1 + 1) 2", label: { zh: "等号符号 =", en: "Equality =" }, note: { zh: "中缀等号，转译为内核命题类型 Eq", en: "Infix equality elaborated into kernel Eq type" } },
      { id: "s1_tR", semantic: "const", focusU: 0.02, codeText: "2", exprText: "Token.num 2", label: { zh: "目标数字 2", en: "Target Token 2" }, note: { zh: "等式右端字面量，随后落入压模管道", en: "RHS numeral descending into the press chute" } },
      { id: "s1_funnel", semantic: "const", codeText: "elab", exprText: "Elaborator → Expr", label: { zh: "编译入口漏斗", en: "Elaborator Funnel" }, note: { zh: "将表面符号转化为严格类型化内核表达式", en: "Translates surface syntax into typed kernel Expr" } },
    ],
    codeTransform: {
      caption: { zh: "表面语法经入口漏斗映射为内核表达式流", en: "Surface tokens pass through the intake funnel into kernel Expr" },
      tokens: [
        { entityId: "s1_t1", text: "1", semantic: "const" },
        { entityId: "s1_tp", text: "+", semantic: "app" },
        { entityId: "s1_t2", text: "1", semantic: "const" },
        { entityId: "s1_funnel", text: "⇒ Expr", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s1_funnel", semantic: "const", side: "right", dy: -16, text: { zh: "Elaborator Intake · 语法入核通道", en: "Elaborator Intake · Into Kernel" } },
    ],
    camStory: { pos: [0.0, 5.2, 12.2], look: [0.0, 1.8, -0.6], fov: 36 },
    camOrtho: { pos: [7.8, 7.6, 10.6], look: [0.0, 1.6, -0.6], zoom: 0.96 },
  },

  {
    id: "S2",
    index: "02",
    station: "S2",
    duration: 9.0,
    status: "error",
    statusLabel: { zh: "ANTI-PATTERN · 字面量压缩", en: "ANTI-PATTERN · COMPACT LIT" },
    shortTitle: { zh: "字面量压缩", en: "Literal Node" },
    title: {
      zh: "百万不是百万层后继，而是单个字面量节点",
      en: "A Million Isn't a Million Nested Successors — It's One Literal",
    },
    subtitle: { zh: "Unary Peano Chain vs. Expr.lit", en: "Unary Peano Chain vs. Expr.lit" },
    narrative: {
      zh: [
        "数学定义里自然数由 0 和后继 succ 递归构成。如果内核真按一元编码展开 1000000，内存里会拖出伸向远方的百万层套娃链条。",
        "因此 Lean 4 在内核特设了紧凑的字面量节点 Expr.lit：再大的具体数字，经过压模机都直接压实为单个 O(1) 实体块。",
      ],
      en: [
        "Mathematically, natural numbers are built from 0 and succ. Expanding 1,000,000 in unary Peano form would explode into a million nested shells in memory.",
        "Instead, Lean 4 gives the kernel a compact Expr.lit constructor: any concrete numeral is pressed into a single O(1) solid literal node.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "-- 若展开为 Peano 后继链：", en: "-- If expanded as unary Peano shells:" }, tone: "muted" },
      { ln: "02", text: { zh: "succ (succ (succ ... (0)))  -- O(n) 内存爆炸", en: "succ (succ (succ ... (0)))  -- O(n) blowup" }, tone: "error", active: true, entityId: "s2_ghost" },
      { ln: "03", text: { zh: "-- 内核实际表示（经由压模引擎）：", en: "-- Actual kernel form (via lit press):" }, tone: "muted", entityId: "s2_press" },
      { ln: "04", text: { zh: "Expr.lit (Literal.natVal 1000000)  -- 单节点 O(1)", en: "Expr.lit (Literal.natVal 1000000)  -- O(1) node" }, tone: "const", entityId: "s2_lit" },
    ],
    sources: [
      { label: "src/kernel/expr.h (Expr.lit)", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr.h#L82-L96" },
      { label: "src/Lean/Elab/Term.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Lean/Elab/Term.lean" },
    ],
    entities: [
      { id: "s2_press", semantic: "structure", focusU: 0.65, codeText: "mkNatLit", exprText: "Kernel Lit Press", label: { zh: "压模引擎", en: "Press Engine" }, note: { zh: "单步压制表面数字为紧凑字面量", en: "Compiles numerals into compact kernel literals" } },
      { id: "s2_ghost", semantic: "error", focusU: 0.42, codeText: "succ(...0)", exprText: "1,000,000 × succ", label: { zh: "Peano 虚影链", en: "Peano Ghost Chain" }, note: { zh: "反事实假设：一元后继展开导致的线性膨胀", en: "Counterfactual: linear memory blowup under unary encoding" } },
      { id: "s2_lit", semantic: "const", focusU: 0.90, codeText: "Expr.lit 1000000", exprText: "Literal.natVal 1000000", label: { zh: "Expr.lit 1000000", en: "Expr.lit 1000000" }, note: { zh: "内核中实际存放的单个字面量节点", en: "Actual compact O(1) literal stored in the kernel" } },
    ],
    codeTransform: {
      caption: { zh: "百万层后继虚影坍缩为单个紧凑字面量节点", en: "A million unary succ shells collapse into one compact Expr.lit" },
      tokens: [
        { entityId: "s2_ghost", text: "succ^10⁶(0)", semantic: "error", dashed: true },
        { entityId: "s2_press", text: "→", semantic: "structure" },
        { entityId: "s2_lit", text: "Expr.lit 1000000", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s2_ghost", semantic: "error", side: "left", dy: -76, text: { zh: "若展开 · 1,000,000 层 succ 虚影", en: "If expanded · 1,000,000 succ shells" } },
      { entityId: "s2_lit", semantic: "const", side: "right", dy: -56, text: { zh: "实际 · 单个 Expr.lit 1000000", en: "Actual · single Expr.lit 1000000" } },
    ],
    camStory: { pos: [1.8, 4.4, 15.8], look: [1.8, 2.2, -0.4], fov: 36 },
    camOrtho: { pos: [11.0, 9.2, 12.6], look: [1.6, 2.1, -0.3], zoom: 0.86 },
  },

  {
    id: "S3",
    index: "03",
    station: "S3",
    duration: 8.5,
    status: "app",
    statusLabel: { zh: "CURRIED · 应用树", en: "CURRIED · APP TREE" },
    shortTitle: { zh: "柯里化应用树", en: "Curried App" },
    title: {
      zh: "加号被拆成双层嵌套的柯里化支架",
      en: "Addition Is Unpacked Into Nested Curried App Brackets",
    },
    subtitle: { zh: "Curried Expr.app & Recursive Slots", en: "Curried Expr.app & Recursive Slots" },
    narrative: {
      zh: [
        "内核里没有“二元加法”这种特权节点。任何多参数调用都用柯里化（Currying）拆成嵌套的一元应用：先拿 Nat.add 吃掉左槽，再拿结果去吃右槽。",
        "每个空槽都是递归定义的——槽位里面既能塞字面量，也能继续嵌套一整棵任意复杂的 Expr 子树。",
      ],
      en: [
        "The kernel has no special binary-add node. Multi-argument calls are curried into nested unary applications: Nat.add takes the left slot first, then the result takes the right slot.",
        "Because Expr is recursive, every open socket can hold either a simple literal or an entire nested Expr subtree.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "Expr.app", en: "Expr.app" }, tone: "app", active: true, entityId: "s3_outer" },
      {
        ln: "02",
        text: { zh: "  (Expr.app (Expr.const `Nat.add) [L])", en: "  (Expr.app (Expr.const `Nat.add) [L])" },
        tone: "app",
        entityId: "s3_inner",
        segments: [
          { text: "  (" },
          { text: "Expr.app", entityId: "s3_inner", semantic: "app" },
          { text: " (" },
          { text: "Expr.const `Nat.add", entityId: "s3_const", semantic: "const" },
          { text: ") " },
          { text: "[L]", entityId: "s3_slot_l", semantic: "app" },
          { text: ")" },
        ],
      },
      { ln: "03", text: { zh: "  [R]  -- 任意递归 Expr 槽位", en: "  [R]  -- recursive Expr slot" }, tone: "const", entityId: "s3_slot_r" },
    ],
    sources: [
      { label: "src/kernel/expr.h (Expr.app / const)", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr.h#L82-L96" },
      { label: "src/Lean/Elab/Term.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Lean/Elab/Term.lean" },
    ],
    entities: [
      { id: "s3_outer", semantic: "app", focusU: 0.90, codeText: "Expr.app", exprText: "Outer App Node", label: { zh: "外层 app 支架", en: "Outer App Bracket" }, note: { zh: "接收第二个参数 [R]", en: "Applies partial function to right argument [R]" } },
      { id: "s3_inner", semantic: "app", focusU: 0.90, codeText: "Expr.app", exprText: "Inner App Node", label: { zh: "内层 app 支架", en: "Inner App Bracket" }, note: { zh: "将 Nat.add 应用于左参 [L]", en: "Applies Nat.add to left argument [L]" } },
      { id: "s3_const", semantic: "const", focusU: 0.90, codeText: "const Nat.add", exprText: "Expr.const `Nat.add", label: { zh: "const Nat.add", en: "const Nat.add" }, note: { zh: "指向环境中的自然数加法定义", en: "References Nat.add in the kernel environment" } },
      { id: "s3_slot_l", semantic: "app", focusU: 0.90, codeText: "[L : Expr]", exprText: "Left Arg Socket", label: { zh: "[L] 左参空槽", en: "[L] Left Arg Slot" }, note: { zh: "承接加法的第一个自然数参数", en: "Holds the first argument to Nat.add" } },
      { id: "s3_slot_r", semantic: "app", focusU: 0.90, codeText: "[R : Expr]", exprText: "Recursive Slot", label: { zh: "[R] 递归空槽", en: "[R] Recursive Slot" }, note: { zh: "可继续嵌套任意完整 Expr 子树", en: "Accepts any arbitrarily nested Expr tree" } },
    ],
    codeTransform: {
      caption: { zh: "3D 双层机械支架直接投影为柯里化 Expr.app 语法", en: "3D curried mechanical yokes flatten directly into Expr.app syntax" },
      tokens: [
        { entityId: "s3_outer", text: "app (", semantic: "app" },
        { entityId: "s3_inner", text: "app", semantic: "app" },
        { entityId: "s3_const", text: "(const Nat.add)", semantic: "const" },
        { entityId: "s3_slot_r", text: "[L]) [R]", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s3_outer", semantic: "app", side: "right", dy: -24, text: { zh: "app (app (const Nat.add) [L]) [R]", en: "app (app (const Nat.add) [L]) [R]" } },
      { entityId: "s3_slot_r", semantic: "app", side: "right", dy: 14, text: { zh: "[R] 空槽 · 可递归嵌套任意 Expr", en: "[R] slot · recursive Expr" } },
    ],
    camStory: { pos: [0.2, 4.4, 13.8], look: [0.2, 2.8, 0.0], fov: 35 },
    camOrtho: { pos: [8.4, 7.8, 11.4], look: [0.0, 2.7, 0.0], zoom: 0.94 },
  },

  {
    id: "S4",
    index: "04",
    station: "S4",
    duration: 8.5,
    status: "error",
    statusLabel: { zh: "MISMATCH · 锁芯卡死", en: "MISMATCH · LOCK JAMMED" },
    shortTitle: { zh: "外形冲突卡锁", en: "Shape Mismatch" },
    title: {
      zh: "1 + 1 与 2 外形完全不同，Eq.refl 直接卡死",
      en: "1 + 1 and 2 Have Different Shapes — Eq.refl Jams Immediately",
    },
    subtitle: { zh: "Structural Mismatch at Eq.refl Vault", en: "Structural Mismatch at Eq.refl Vault" },
    narrative: {
      zh: [
        "把两块 lit 1 扣进空槽后，左边 1 + 1 是一棵五节点应用树，而右边 2 只是一块孤立的 Expr.lit 2。",
        "内核唯一的相等公理 Eq.refl 只认“两把钥匙长得一模一样”。直接比对表面结构，左树插不进锁孔，锁芯立刻卡死。",
      ],
      en: [
        "Once two lit 1 blocks snap into the sockets, 1 + 1 is a 5-node application tree, whereas 2 is a solitary Expr.lit 2 block.",
        "Eq.refl — the kernel's sole equality axiom — only accepts identical shapes. Comparing them raw jams the left keyhole immediately.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "lhs := app (app (const Nat.add) (lit 1)) (lit 1)", en: "lhs := app (app (const Nat.add) (lit 1)) (lit 1)" }, tone: "app", entityId: "s4_tree" },
      { ln: "02", text: { zh: "rhs := lit 2", en: "rhs := lit 2" }, tone: "const", entityId: "s4_lit2" },
      { ln: "03", text: { zh: "isStructEq lhs rhs == false  -- 外形不匹配", en: "isStructEq lhs rhs == false  -- shape mismatch" }, tone: "error", active: true, entityId: "s4_lock" },
    ],
    sources: [
      { label: "src/kernel/expr_eq_fn.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr_eq_fn.cpp#L54-L90" },
      { label: "src/Init/Prelude.lean (Eq.refl)", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
    ],
    entities: [
      { id: "s4_tree", semantic: "app", codeText: "app (app Nat.add 1) 1", exprText: "5-Node App Tree", label: { zh: "1 + 1 五节点树", en: "1 + 1 App Tree" }, note: { zh: "尚未规约的加法应用树", en: "Unreduced 5-node application tree" } },
      { id: "s4_lit2", semantic: "const", codeText: "Expr.lit 2", exprText: "Single Lit Block", label: { zh: "孤立节点 Expr.lit 2", en: "Single Expr.lit 2" }, note: { zh: "已顺利落位右锁孔", en: "Fits cleanly inside the right keyhole" } },
      { id: "s4_lock", semantic: "error", codeText: "Eq.refl ?a", exprText: "Vault Lock · Jammed", label: { zh: "Eq.refl 双钥匙锁", en: "Eq.refl Vault Lock" }, note: { zh: "结构直接比对失败，必须触发规约", en: "Direct structural check fails; reduction required" } },
    ],
    codeTransform: {
      caption: { zh: "左右两棵表达式外形不一致，直接结构比对被锁体拒绝", en: "LHS tree and RHS literal differ in structure, jamming Eq.refl" },
      tokens: [
        { entityId: "s4_tree", text: "app (app Nat.add 1) 1", semantic: "app" },
        { entityId: "s4_lock", text: "≠", semantic: "error", dashed: true },
        { entityId: "s4_lit2", text: "Expr.lit 2", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s4_tree", semantic: "app", side: "left", dy: -22, text: { zh: "1 + 1 · 五节点应用树", en: "1 + 1 · 5-node app tree" } },
      { entityId: "s4_lock", semantic: "error", side: "right", dy: -16, text: { zh: "≠ 外形不匹配 · 锁芯卡死", en: "≠ Shape mismatch · Lock jammed" } },
    ],
    camStory: { pos: [0.0, 4.4, 15.6], look: [0.0, 2.6, -0.4], fov: 35 },
    camOrtho: { pos: [9.6, 8.6, 13.4], look: [0.0, 2.5, -0.3], zoom: 0.86 },
  },

  {
    id: "S5",
    index: "05",
    station: "S5",
    duration: 9.5,
    status: "lambda",
    statusLabel: { zh: "REDUCING · 内核规约", en: "REDUCING · WHNF" },
    shortTitle: { zh: "whnf 内核规约", en: "whnf Reduce" },
    title: {
      zh: "whnf 沿头部扫描，触发 reduce_nat 折叠熔合",
      en: "whnf Scans the Head and Triggers reduce_nat Folding",
    },
    subtitle: { zh: "Weak Head Normal Form → reduce_nat", en: "Weak Head Normal Form → reduce_nat" },
    narrative: {
      zh: [
        "卡锁后，定义相等检查器启动内置规约引擎 whnf：龙门扫描环沿 app 支架向下定位头部常量 Nat.add，并检查左右参数均为具体字面量 1。",
        "条件满足后，内核打开 reduce_nat 快速通道：支架向心折叠退去，两块 Expr.lit 1 物理熔合成一块 Expr.lit 2。",
      ],
      en: [
        "After the jam, the definitional equality checker invokes whnf: the gantry scanner walks down the app spine, identifies head constant Nat.add, and verifies both arguments are concrete literals.",
        "With both literals confirmed, the kernel opens the reduce_nat fast path — folding the brackets inward and fusing both lit 1 blocks into a single Expr.lit 2.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "whnf (app (app Nat.add (lit 1)) (lit 1))", en: "whnf (app (app Nat.add (lit 1)) (lit 1))" }, tone: "lambda", active: true, entityId: "s5_gantry" },
      { ln: "02", text: { zh: "  |> reduce_nat  -- 头部为 Nat.add 且参数皆为 lit", en: "  |> reduce_nat  -- head Nat.add + literal args" }, tone: "lambda", entityId: "s5_rail" },
      { ln: "03", text: { zh: "  => Expr.lit 2  -- 折叠产出单节点", en: "  => Expr.lit 2  -- folded to single literal" }, tone: "const", entityId: "s5_result" },
    ],
    sources: [
      { label: "src/kernel/type_checker.cpp (whnf / reduce_nat)", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp#L173-L187" },
    ],
    entities: [
      { id: "s5_gantry", semantic: "lambda", focusU: 0.36, codeText: "whnf", exprText: "Head Scanner", label: { zh: "whnf 扫描龙门", en: "whnf Gantry" }, note: { zh: "递归定位应用树头部符号与参数形态", en: "Walks down the app spine to inspect head & args" } },
      { id: "s5_rail", semantic: "lambda", focusU: 0.68, codeText: "reduce_nat", exprText: "Fast Nat Folder", label: { zh: "reduce_nat 通道", en: "reduce_nat Path" }, note: { zh: "内核特化大整数折叠快速通道", en: "Kernel fast-path folder for concrete Nat literals" } },
      { id: "s5_result", semantic: "const", focusU: 0.92, codeText: "Expr.lit 2", exprText: "Reduced Literal", label: { zh: "规约产物 lit 2", en: "Reduced lit 2" }, note: { zh: "1 + 1 规约后的范式结果", en: "Normalized result of reducing 1 + 1" } },
    ],
    codeTransform: {
      caption: { zh: "whnf 扫描定位 Nat.add 并经 reduce_nat 折叠为 Expr.lit 2", en: "whnf locates Nat.add and folds via reduce_nat into Expr.lit 2" },
      tokens: [
        { entityId: "s5_gantry", text: "whnf", semantic: "lambda" },
        { entityId: "s5_rail", text: "─[reduce_nat]→", semantic: "lambda" },
        { entityId: "s5_result", text: "Expr.lit 2", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s5_gantry", semantic: "lambda", side: "left", dy: -26, text: { zh: "whnf · 扫描头部 const Nat.add", en: "whnf · scans head Nat.add" } },
      { entityId: "s5_result", semantic: "const", side: "right", dy: 14, text: { zh: "折叠产物 → Expr.lit 2", en: "Folded → Expr.lit 2" } },
    ],
    camStory: { pos: [0.0, 4.4, 14.2], look: [0.0, 2.7, 0.0], fov: 35 },
    camOrtho: { pos: [9.2, 8.0, 12.0], look: [0.0, 2.6, 0.0], zoom: 0.90 },
  },

  {
    id: "S6",
    index: "06",
    station: "S6",
    duration: 8.0,
    status: "proof",
    statusLabel: { zh: "DEFEQ · BY RFL ✓", en: "DEFEQ · BY RFL ✓" },
    shortTitle: { zh: "Eq.refl 证毕", en: "Eq.refl Q.E.D." },
    title: {
      zh: "双锁销落位、香槟金锁芯旋开：by rfl 通过",
      en: "Both Pins Drop, Champagne Core Turns 90°: by rfl Succeeds",
    },
    subtitle: { zh: "Definitional Equality · Q.E.D.", en: "Definitional Equality · Q.E.D." },
    narrative: {
      zh: [
        "规约后的 Expr.lit 2 送回左锁孔，与右侧 Expr.lit 2 严丝合缝。构造子（lit == lit）与数值（2 == 2）两根香槟金锁销依次落位。",
        "定义相等 DefEq 成立，中央锁芯顺时针旋开 90°——不靠人肉演算，纯靠内核机械规约完成了 1 + 1 = 2 的形式化证明。",
      ],
      en: [
        "Returned to the left keyhole, the reduced Expr.lit 2 now matches the right Expr.lit 2 identically. Both champagne-gold pins drop: constructor lit == lit and value 2 == 2.",
        "Definitional equality holds and the core cylinder rotates 90° — proving 1 + 1 = 2 purely through mechanical kernel reduction.",
      ],
    },
    code: [
      {
        ln: "01",
        text: { zh: "isDefEq (lit 2) (lit 2) = true", en: "isDefEq (lit 2) (lit 2) = true" },
        tone: "lambda",
        entityId: "s6_pins",
        segments: [
          { text: "isDefEq", entityId: "s6_pins", semantic: "lambda" },
          { text: " (" },
          { text: "lit 2", entityId: "s6_left", semantic: "const" },
          { text: ") (" },
          { text: "lit 2", entityId: "s6_right", semantic: "const" },
          { text: ") = true" },
        ],
      },
      { ln: "02", text: { zh: "Eq.refl (Expr.lit 2) : 1 + 1 = 2  ✓", en: "Eq.refl (Expr.lit 2) : 1 + 1 = 2  ✓" }, tone: "proof", active: true, entityId: "s6_core" },
    ],
    sources: [
      { label: "src/kernel/type_checker.cpp (is_def_eq)", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
      { label: "src/Init/Prelude.lean (Eq.refl)", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
    ],
    entities: [
      { id: "s6_left", semantic: "const", codeText: "Expr.lit 2", exprText: "Normalized LHS", label: { zh: "左侧 lit 2", en: "Left lit 2" }, note: { zh: "1 + 1 规约后的左钥匙", en: "Reduced left key from 1 + 1" } },
      { id: "s6_right", semantic: "const", codeText: "Expr.lit 2", exprText: "RHS Key", label: { zh: "右侧 lit 2", en: "Right lit 2" }, note: { zh: "原始右侧 Expr.lit 2", en: "Original right-hand Expr.lit 2" } },
      { id: "s6_pins", semantic: "proof", codeText: "ctor ∧ val", exprText: "Pin 1 & Pin 2 ✓", label: { zh: "双检验锁销", en: "Dual Check Pins" }, note: { zh: "逐项校验构造子与数值完全一致", en: "Verifies identical constructor and numeric payload" } },
      { id: "s6_core", semantic: "proof", codeText: "by rfl ✓", exprText: "Eq.refl Unlocked", label: { zh: "Eq.refl 锁芯", en: "Eq.refl Core" }, note: { zh: "全片唯一香槟金高潮：定义相等证毕", en: "Champagne gold climax: definitional equality proved" } },
    ],
    codeTransform: {
      caption: { zh: "左右完全同构，Eq.refl 公理锁芯旋开证毕", en: "Both sides are definitionally equal — Eq.refl unlocks Q.E.D." },
      tokens: [
        { entityId: "s6_left", text: "lit 2", semantic: "const" },
        { entityId: "s6_core", text: "=", semantic: "proof" },
        { entityId: "s6_right", text: "lit 2", semantic: "const" },
        { entityId: "s6_pins", text: ":= by rfl ✓", semantic: "proof" },
      ],
    },
    leaders: [
      { entityId: "s6_pins", semantic: "lambda", side: "left", dy: -42, text: { zh: "双销 ✓ 构造子与数值一致", en: "Pins ✓ ctor & value identical" } },
      { entityId: "s6_core", semantic: "proof", side: "right", dy: 128, text: { zh: "DefEq 成立 · by rfl ✓", en: "DefEq holds · by rfl ✓" } },
    ],
    camStory: { pos: [0.0, 3.6, 11.4], look: [0.0, 2.6, 0.2], fov: 34 },
    camOrtho: { pos: [6.0, 5.6, 10.8], look: [0.0, 2.6, 0.2], zoom: 1.06 },
  },

  {
    id: "S7",
    index: "07",
    station: "S7",
    duration: 8.5,
    status: "error",
    statusLabel: { zh: "BIT LANE · 符号拒收", en: "BIT LANE · SYMBOL REJECTED" },
    shortTitle: { zh: "为什么不用 CPU", en: "Why Not CPU" },
    title: {
      zh: "比特通道只认 0/1，遇到符号密封盒 x 立刻弹开",
      en: "Hardware Bit Lanes Take Only 0/1 — Symbolic Box x Bounces Off",
    },
    subtitle: { zh: "Hardware ALU vs. Symbolic fvar x", en: "Hardware ALU vs. Symbolic fvar x" },
    narrative: {
      zh: [
        "如果只为了算出 1 + 1 = 2，CPU 的 8 位硬件 ADD 指令一个时钟周期就够了。但硬件总线只能通过具体的 0/1 电平信号。",
        "一旦引入任意未知数 x，比特门禁会立刻把它弹开；只有 Expr 符号引擎能将未知数封装为不透明的自由变量 fvar x 继续逻辑推理。",
      ],
      en: [
        "If computing 2 were the only goal, a single CPU ADD instruction over 8 bit wires would finish in one cycle. But hardware wires only carry concrete 0s and 1s.",
        "Introduce an arbitrary variable x and the bit gate rejects it outright; only the Expr engine can wrap x as an opaque free variable fvar x and reason symbolically.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "ALU: ADD 0001 + 0001 -> 0010  -- 仅限具体比特", en: "ALU: ADD 0001 + 0001 -> 0010  -- concrete bits" }, tone: "lambda", entityId: "s7_alu" },
      { ln: "02", text: { zh: "ALU: ADD (fvar x) 0  -> ✗ REJECTED", en: "ALU: ADD (fvar x) 0  -> ✗ REJECTED" }, tone: "error", active: true, entityId: "s7_gate" },
      { ln: "03", text: { zh: "Expr: app (app Nat.add (fvar x)) (lit 0)  -- 保留符号", en: "Expr: app (app Nat.add (fvar x)) (lit 0)  -- symbolic" }, tone: "const", entityId: "s7_fvar" },
    ],
    sources: [
      { label: "src/Lean/Compiler/IR/", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Compiler/IR" },
      { label: "src/runtime/object.h", url: "https://github.com/leanprover/lean4/blob/master/src/runtime/object.h" },
    ],
    entities: [
      { id: "s7_alu", semantic: "app", focusU: 0.28, codeText: "ADD 0001, 0001", exprText: "Hardware Bit Adder", label: { zh: "8-BIT CPU ALU", en: "8-BIT CPU ALU" }, note: { zh: "仅接受确定二进制位的硬件电路", en: "Silicon adder that operates strictly on raw bits" } },
      { id: "s7_gate", semantic: "error", focusU: 0.72, codeText: "ONLY 0/1", exprText: "Bit-Only Barrier", label: { zh: "比特门禁", en: "Bit Barrier" }, note: { zh: "无法吞吐未求值的抽象符号", en: "Cannot accept unevaluated symbolic variables" } },
      { id: "s7_fvar", semantic: "paper", focusU: 0.72, codeText: "Expr.fvar x", exprText: "Opaque Symbolic Box", label: { zh: "密封盒 fvar x", en: "Sealed fvar x" }, note: { zh: "暖纸白独立符号实体：代表任意自然数 x", en: "Opaque free variable standing for any natural number x" } },
    ],
    codeTransform: {
      caption: { zh: "硬件电路拒绝抽象符号，Expr 用自由变量 fvar x 承载任意性", en: "Silicon rejects abstract symbols; Expr carries arbitrary x as fvar x" },
      tokens: [
        { entityId: "s7_fvar", text: "fvar x", semantic: "paper" },
        { entityId: "s7_gate", text: "✗→", semantic: "error", dashed: true },
        { entityId: "s7_alu", text: "CPU ADD (0/1 only)", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s7_alu", semantic: "lambda", side: "right", dy: -28, text: { zh: "CPU ADD · 0001 + 0001 → 0010", en: "CPU ADD · 0001 + 0001 → 0010" } },
      { entityId: "s7_fvar", semantic: "error", side: "left", dy: -14, text: { zh: "不透明 fvar x · 被比特通道弹开", en: "Opaque fvar x · rejected by bit lane" } },
    ],
    camStory: { pos: [-2.4, 5.2, 13.6], look: [0.0, 1.1, 0.0], fov: 36 },
    camOrtho: { pos: [-8.2, 9.2, 11.8], look: [0.0, 1.1, 0.0], zoom: 0.88 },
  },

  {
    id: "S8",
    index: "08",
    station: "S8",
    duration: 9.5,
    status: "error",
    statusLabel: { zh: "STUCK · 无法分支", en: "STUCK · CANNOT BRANCH" },
    shortTitle: { zh: "规约的边界", en: "Boundary" },
    title: {
      zh: "x + 0 能通过，0 + x 却卡死在分拣道岔",
      en: "x + 0 Reduces Cleanly, Yet 0 + x Stalls at the Sorter Switch",
    },
    subtitle: { zh: "Nat.add Recurses Strictly on Right Arg", en: "Nat.add Recurses Strictly on Right Arg" },
    narrative: {
      zh: [
        "Nat.add 在内核里严格按「右侧参数」递归定义：右参是 0 就走 .zero 分支直接返左参；右参是 b + 1 就走 .succ 分支。",
        "所以 x + 0 右槽是具体 0，读头看清后顺利切入 .zero 化简为 x；但 0 + x 右槽是不透明密封盒 fvar x，读头看不透里面是 0 还是后继，拨叉犹豫卡死，rfl 失败。",
      ],
      en: [
        "Nat.add is defined strictly by recursion on its right argument: 0 takes the .zero branch returning the left arg; b + 1 takes the .succ branch.",
        "So x + 0 exposes concrete 0 on the right and reduces to x. In 0 + x, the right slot holds opaque fvar x — the reader cannot see inside, the switch stalls, and rfl fails.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "Nat.add a 0       = a                 -- .zero ✓", en: "Nat.add a 0       = a                 -- .zero ✓" }, tone: "lambda", entityId: "s8_zero" },
      { ln: "02", text: { zh: "Nat.add a (b + 1) = (Nat.add a b) + 1 -- .succ", en: "Nat.add a (b + 1) = (Nat.add a b) + 1 -- .succ" }, tone: "app", entityId: "s8_succ" },
      {
        ln: "03",
        text: { zh: "0 + x : 右槽是不透明 fvar x  -- ✗ STUCK", en: "0 + x : right arg is opaque fvar x  -- ✗ STUCK" },
        tone: "error",
        active: true,
        entityId: "s8_scanner",
        segments: [
          { text: "0 + x : " },
          { text: "fvar x", entityId: "s8_fvar", semantic: "paper" },
          { text: "  -- " },
          { text: "✗ STUCK", entityId: "s8_scanner", semantic: "error" },
        ],
      },
    ],
    sources: [
      { label: "src/Init/Prelude.lean (Nat.add)", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
      { label: "src/kernel/type_checker.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
    ],
    entities: [
      { id: "s8_scanner", semantic: "error", focusU: 0.62, codeText: "match rhs", exprText: "Right-Arg Scanner", label: { zh: "右槽读头", en: "Right-Arg Reader" }, note: { zh: "只检测右侧参数构造子来决定拨叉方向", en: "Inspects only the right slot constructor to switch rails" } },
      { id: "s8_fvar", semantic: "paper", focusU: 0.62, codeText: "fvar x", exprText: "Opaque Right Arg", label: { zh: "右槽 fvar x", en: "Right Slot fvar x" }, note: { zh: "不透明未知数导致模式匹配卡住", en: "Opaque variable blocks pattern matching" } },
      { id: "s8_zero", semantic: "lambda", focusU: 0.62, codeText: "| 0 => a", exprText: ".zero Branch", label: { zh: ".zero 分支轨", en: ".zero Track" }, note: { zh: "x + 0 命中此轨直接化简为 x", en: "Base-case branch reducing x + 0 directly to x" } },
      { id: "s8_succ", semantic: "app", focusU: 0.62, codeText: "| b+1 => ...", exprText: ".succ Branch", label: { zh: ".succ 分支轨", en: ".succ Track" }, note: { zh: "右参为后继时进入递归分支", en: "Recursive branch triggered on successor values" } },
    ],
    codeTransform: {
      caption: { zh: "右参为不透明 fvar x 时，模式匹配分拣机无法决定分支", en: "With opaque fvar x on the right, pattern matching cannot choose a branch" },
      tokens: [
        { entityId: "s8_scanner", text: "match", semantic: "error", dashed: true },
        { entityId: "s8_fvar", text: "fvar x", semantic: "paper" },
        { entityId: "s8_zero", text: "| 0", semantic: "lambda" },
        { entityId: "s8_succ", text: "| k+1", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s8_fvar", semantic: "error", side: "left", dy: -88, text: { zh: "右槽 = 不透明 fvar x", en: "Right arg = opaque fvar x" } },
      { entityId: "s8_scanner", semantic: "error", side: "right", dy: -16, text: { zh: "无法判定分支 · rfl 卡死 ✗", en: "Cannot branch · rfl STUCK ✗" } },
    ],
    camStory: { pos: [-2.8, 4.2, 11.4], look: [1.0, 1.6, -0.4], fov: 36 },
    camOrtho: { pos: [-6.8, 10.2, 11.4], look: [1.4, 1.2, -0.4], zoom: 0.88 },
  },

  {
    id: "S9",
    index: "09",
    station: "S9",
    duration: 8.0,
    status: "proof",
    statusLabel: { zh: "NEXT · 数学归纳法", en: "NEXT · EP03 INDUCTION" },
    shortTitle: { zh: "归纳法的起点", en: "Induction" },
    title: {
      zh: "机器算不动的地方，正是数学归纳法的起点",
      en: "Where Computation Stalls, Mathematical Induction Begins",
    },
    subtitle: { zh: "Case Split · Next: Mathematical Induction", en: "Case Split · Next: Mathematical Induction" },
    narrative: {
      zh: [
        "rfl 的能力边界就在这里：只要遇到无法自行展开的抽象变量，单靠机械规约就会停摆。",
        "要攻克 0 + x = x，我们必须主动把未知盒 x 拆成两条平行世界——Case 1: x = 0 与 Case 2: x = k + 1——这正是下一集「数学归纳法（induction）」的起点。",
      ],
      en: [
        "This is the exact boundary of rfl: whenever an abstract variable blocks further evaluation, pure computation must halt.",
        "To prove 0 + x = x, we split the sealed box x into two parallel worlds — Case 1: x = 0 and Case 2: x = k + 1 — opening the door to Mathematical Induction.",
      ],
    },
    code: [
      { ln: "01", text: { zh: "theorem zero_add (x : Nat) : 0 + x = x := by", en: "theorem zero_add (x : Nat) : 0 + x = x := by" }, tone: "normal", entityId: "s9_split" },
      { ln: "02", text: { zh: "  induction x with", en: "  induction x with" }, tone: "proof", active: true, entityId: "s9_split" },
      { ln: "03", text: { zh: "  | zero      => rfl  -- Case 1: x = 0", en: "  | zero      => rfl  -- Case 1: x = 0" }, tone: "lambda", entityId: "s9_c0" },
      { ln: "04", text: { zh: "  | succ k ih => ...  -- Case 2: x = k + 1", en: "  | succ k ih => ...  -- Case 2: x = k + 1" }, tone: "app", entityId: "s9_c1" },
    ],
    sources: [
      { label: "src/Init/Prelude.lean (Nat.add)", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
      { label: "src/kernel/inductive.cpp (Nat.rec)", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/inductive.cpp" },
    ],
    entities: [
      { id: "s9_split", semantic: "proof", focusU: 0.72, codeText: "induction x", exprText: "Case Split Hub", label: { zh: "分叉枢纽", en: "Case-Split Hub" }, note: { zh: "人为拆解未知数 x 的两种可能构造", en: "Explicitly splits arbitrary x into its constructors" } },
      { id: "s9_c0", semantic: "lambda", focusU: 0.72, codeText: "| zero => rfl", exprText: "Base Case Branch", label: { zh: "Case 1: x = 0", en: "Case 1: x = 0" }, note: { zh: "落入 .zero 轨道，rfl 直接成立", en: "Enters .zero rail where rfl closes immediately" } },
      { id: "s9_c1", semantic: "app", focusU: 0.72, codeText: "| succ k ih =>", exprText: "Inductive Step", label: { zh: "Case 2: x = k + 1", en: "Case 2: x = k + 1" }, note: { zh: "落入 .succ 轨道，由归纳假设推进", en: "Enters .succ rail powered by induction hypothesis ih" } },
    ],
    codeTransform: {
      caption: { zh: "卡死的分拣道岔直接升维为数学归纳法的双分支证明", en: "The stalled sorter lifts directly into a two-branch induction proof" },
      tokens: [
        { entityId: "s9_split", text: "induction x", semantic: "proof" },
        { entityId: "s9_c0", text: "| zero", semantic: "lambda" },
        { entityId: "s9_c1", text: "| succ k ih", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s9_c0", semantic: "lambda", side: "right", dy: -26, text: { zh: "Case 1 · x = 0 (.zero 轨)", en: "Case 1 · x = 0 (.zero)" } },
      { entityId: "s9_c1", semantic: "app", side: "right", dy: 16, text: { zh: "Case 2 · x = k + 1 (.succ 轨)", en: "Case 2 · x = k + 1 (.succ)" } },
    ],
    camStory: { pos: [-3.4, 8.2, 15.6], look: [2.8, 1.6, -0.4], fov: 37 },
    camOrtho: { pos: [-6.4, 12.6, 12.8], look: [2.8, 1.2, -0.4], zoom: 0.82 },
  },
];

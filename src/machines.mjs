/**
 * Declarative Registry of Floors, Machines, Source Paths, and Series Videos.
 */

export const LEAN4_REPO = "leanprover/lean4";

export const SERIES_VIDEOS = {
  ep01: {
    id: "ep01",
    code: "EP01",
    duration: "02:05",
    status: "live",
    youtubeId: "gRLkm83DJ3Q",
    youtubeUrl: "https://www.youtube.com/watch?v=gRLkm83DJ3Q",
    bvid: "BV1aeyjzFEtu",
    bilibiliUrl: "https://www.bilibili.com/video/BV1aeyjzFEtu",
    en: { title: "How to Build a Formal Reasoning Machine from Scratch" },
    zh: { title: "Lean 4: 如何从零实现一个形式化推理系统?" },
  },
  ep02: {
    id: "ep02",
    code: "EP02",
    duration: "02:18",
    status: "live",
    youtubeId: "B6g2MTN0nIk",
    youtubeUrl: "https://www.youtube.com/watch?v=B6g2MTN0nIk",
    bvid: "BV1rFCwzAEg4",
    bilibiliUrl: "https://www.bilibili.com/video/BV1rFCwzAEg4",
    en: { title: "Inside by rfl: How the Kernel Proves 1 + 1 = 2" },
    zh: { title: "走进 by rfl：Lean 4 内核如何证明 1 + 1 = 2" },
  },
  ep03: {
    id: "ep03",
    code: "EP03",
    duration: null,
    status: "upcoming",
    youtubeId: null,
    bvid: null,
    en: { title: "Mathematical Induction: Where Computation Stalls" },
    zh: { title: "数学归纳法：计算停住的地方" },
  },
};

export const OVERVIEW_INFO = {
  sources: [
    { label: "leanprover/lean4 · src/kernel/", kind: "tree", path: "src/kernel", url: "https://github.com/leanprover/lean4/tree/master/src/kernel" },
    { label: "src/kernel/expr.h", kind: "blob", path: "src/kernel/expr.h", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr.h" },
    { label: "src/kernel/type_checker.cpp", kind: "blob", path: "src/kernel/type_checker.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
    { label: "src/Lean/Elab/", kind: "tree", path: "src/Lean/Elab", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Elab" },
  ],
  videoIds: ["ep01", "ep02", "ep03"],
};

export const FLOORS = [
  {
    id: "overview",
    navKey: "navAll",
    trust: null,
    cam: { pos: [14.0, 6.5, 42.0], look: [4.5, -1.5, 0.0], fov: 38 },
    shadowBox: [[-18, -16, -12], [44, 20, 12]],
  },
  {
    id: "l3_surface",
    navKey: "navL3",
    trust: "untrusted",
    cam: { pos: [0.0, 19.4, 11.8], look: [0.0, 15.8, -1.6], fov: 36 },
    shadowBox: [[-12, 12, -10], [12, 19, 8]],
  },
  {
    id: "l2_elaborator",
    navKey: "navL2",
    trust: "untrusted",
    cam: { pos: [6.8, 5.2, 17.5], look: [5.5, 2.2, 0.0], fov: 36 },
    shadowBox: [[-6, -1, -8], [23, 8, 6]],
  },
  {
    id: "l1_kernel",
    navKey: "navL1",
    trust: "tcb",
    cam: { pos: [5.5, -6.2, 23.0], look: [6.0, -11.8, -1.0], fov: 38 },
    shadowBox: [[-14, -15, -10], [48, -6, 10]],
  },
  {
    id: "wing_cpu",
    navKey: "navCpu",
    trust: "runtime",
    cam: { pos: [81.0, 7.2, 16.5], look: [84.0, 1.2, 0.0], fov: 36 },
    shadowBox: [[68, -1, -9], [98, 7, 9]],
  },
];

export const MACHINES = {
  surface_deck: {
    id: "surface_deck",
    floor: "l3_surface",
    trust: "untrusted",
    episode: "EP02 · rfl",
    cam: { pos: [1.8, 18.2, 9.2], look: [0.0, 15.8, -1.8], fov: 36 },
    shadowBox: [[-11, 12, -9], [11, 19, 7]],
    sources: [
      { label: "src/Lean/Parser/", kind: "tree", path: "src/Lean/Parser", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Parser" },
      { label: "src/Lean/Elab/Tactic/Basic.lean", kind: "blob", path: "src/Lean/Elab/Tactic/Basic.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Lean/Elab/Tactic/Basic.lean" },
    ],
    videoIds: ["ep02", "ep01"],
    en: {
      name: "Surface Symbol Deck",
      subtitle: "Syntax & Tactic Entry",
      physical:
        "Human-readable symbols (1, +, 2) rest on the top glass plate and flip into the circular brass intake funnel, dropping through chrome guide rods to the workshop below.",
      kernel:
        "Lean 4 surface syntax, notations, and tactics live outside the Trusted Computing Base. Everything written here must be elaborated into raw Expr terms before the Kernel accepts it.",
    },
    zh: {
      name: "表层符号台",
      subtitle: "语法糖与 Tactic 入口",
      physical:
        "人类可读的符号键块（1、+、2）悬浮于顶层磨砂代码板前，依次翻转落入圆形黄铜法兰漏斗，沿镀铬导杆直抵中层加工车间。",
      kernel:
        "Lean 4 的表层语法、记号系统与 Tactic 全部位于受信任核（TCB）之外。这里写下的任何代码都必须先经由 Elaborator 压制成标准 Expr 零件。",
    },
  },

  press_engine: {
    id: "press_engine",
    floor: "l2_elaborator",
    trust: "untrusted",
    episode: "EP02 · rfl",
    cam: { pos: [3.4, 3.8, 10.6], look: [0.6, 2.3, 0.0], fov: 36 },
    shadowBox: [[-5, -0.5, -5], [14, 7.5, 5]],
    sources: [
      { label: "src/kernel/expr.h", kind: "blob", path: "src/kernel/expr.h", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/expr.h" },
      { label: "src/Lean/Elab/Term.lean", kind: "blob", path: "src/Lean/Elab/Term.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Lean/Elab/Term.lean" },
    ],
    videoIds: ["ep02", "ep01"],
    en: {
      name: "4-Post Hydraulic Press Engine",
      subtitle: "Syntax -> Expr Elaborator",
      physical:
        "Twin hydraulic cylinders drive a C-shaped ram along 4 chrome guide rods. Symbols enter from the top chute or left trough, get stamped into solid Expr blocks, and exit via a 7-roller bed onto the geared conveyor.",
      kernel:
        "Transforms surface syntax into immutable kernel Expr nodes: compact Nat literals (Expr.lit), constant references (Expr.const), curried function applications (Expr.app), and opaque free variables (Expr.fvar).",
    },
    zh: {
      name: "四柱双缸液压压模引擎",
      subtitle: "语法到 Expr AST 加工机",
      physical:
        "双主液压缸驱动 C 形动压梁沿四根镀铬导杆下压。表层符号经顶部偏置溜槽或左侧导入槽进入模腔，被冲压成标准 Expr 实体零件，再由水平推料缸经 7 辊道送上齿轮传送带。",
      kernel:
        "将松散的表层语法压制成不可变的内核 Expr 数据结构：紧凑自然数字面量（Expr.lit）、常量圆柱（Expr.const）、柯里化应用树（Expr.app）与不透明自由变量盒（Expr.fvar）。",
    },
  },

  elevator_shaft: {
    id: "elevator_shaft",
    floor: "l2_elaborator",
    trust: "tcb",
    episode: "EP02 · rfl",
    cam: { pos: [14.8, -3.2, 16.5], look: [14.3, -5.8, -1.2], fov: 36 },
    shadowBox: [[6, -15, -6], [23, 4, 6]],
    sources: [
      { label: "src/kernel/environment.cpp", kind: "blob", path: "src/kernel/environment.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/environment.cpp" },
      { label: "src/kernel/declaration.h", kind: "blob", path: "src/kernel/declaration.h", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/declaration.h" },
    ],
    videoIds: ["ep01", "ep02"],
    en: {
      name: "Rack-and-Pinion TCB Elevator",
      subtitle: "Untrusted -> Trusted Kernel Boundary",
      physical:
        "A dual-station geared lift deck rides down twin vertical brass toothed racks through an open floor cutout, delivering both sides of an equality across the Trust Boundary into the Kernel Vault.",
      kernel:
        "Enforces the De Bruijn Principle: no matter how complex macros, typeclasses, or tactics are upstairs, only serialized Expr trees cross this boundary into the minimal C++ Kernel.",
    },
    zh: {
      name: "齿条升降井 · TCB 信任边界",
      subtitle: "非受信任车间 -> 受信任内核金库",
      physical:
        "双工位齿轮电梯甲板承托等式左右两侧零件，借由后侧两根竖向黄铜齿条与啮合直齿轮穿过前敞口楼板，垂直降入底层内核金库。",
      kernel:
        "体现 De Bruijn 原则：无论上层宏展开、Typeclass 还是 Tactic 多么复杂，穿过这道信任闸门进入极小 C++ 内核的，永远只有纯粹的 Expr 结构。",
    },
  },

  whnf_press: {
    id: "whnf_press",
    floor: "l1_kernel",
    trust: "tcb",
    episode: "EP02 · rfl",
    cam: { pos: [-7.2, -9.8, 9.6], look: [-7.6, -11.5, -1.6], fov: 36 },
    shadowBox: [[-14, -15, -6], [0, -7, 5]],
    sources: [
      { label: "src/kernel/type_checker.cpp (whnf / reduce_nat)", kind: "blob", path: "src/kernel/type_checker.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
    ],
    videoIds: ["ep02"],
    en: {
      name: "whnf Reduction Gantry",
      subtitle: "Weak Head Normal Form & reduce_nat",
      physical:
        "A geared carrier rolls an Expr.app tree into the bay. The overhead optical ring scans the head constant and arguments; when both are literals, the emerald fast-path rail folds the brackets into a single Expr.lit 2.",
      kernel:
        "whnf reduces an expression just enough to expose its outer head constructor. For Nat arithmetic on literals, Lean's kernel triggers the native reduce_nat shortcut using GMP/bigint instead of unary succ recursion.",
    },
    zh: {
      name: "whnf 归约压折机",
      subtitle: "弱头范式归约与 reduce_nat 快速道",
      physical:
        "齿轮台车将应用树送入工位。龙门光学吊臂依次扫描头部常量与参数；确认双参数均为字面量后，激活祖母绿快速滑道，直接折叠机械臂并熔合出单块 Expr.lit 2。",
      kernel:
        "whnf（弱头范式）按需将表达式归约到最外层构造子暴露。遇到字面量自然数运算时，内核触发原生 reduce_nat 快速路径直接做大整数运算，彻底绕开百万层 Peano 后继展开。",
    },
  },

  eq_refl_lock: {
    id: "eq_refl_lock",
    floor: "l1_kernel",
    trust: "tcb",
    episode: "EP02 · rfl",
    cam: { pos: [2.4, -10.2, 9.6], look: [2.4, -11.4, -1.6], fov: 36 },
    shadowBox: [[-5, -15, -6], [10, -7, 5]],
    sources: [
      { label: "src/kernel/type_checker.cpp (is_def_eq)", kind: "blob", path: "src/kernel/type_checker.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/type_checker.cpp" },
      { label: "src/Init/Prelude.lean (Eq.refl)", kind: "blob", path: "src/Init/Prelude.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
    ],
    videoIds: ["ep02", "ep01"],
    en: {
      name: "Eq.refl Dual-Key Vault Lock",
      subtitle: "Definitional Equality (isDefEq)",
      physical:
        "Two identical keyhole slots accept the left and right Expr keys. If shapes differ, the left slot jams red. When both reduce to identical Expr.lit 2 blocks, two brass pins align on the shear line and the core turns 90 deg.",
      kernel:
        "The Kernel has only one equality axiom: Eq.refl a : a = a. Proving a = b by rfl succeeds if and only if is_def_eq(a, b) confirms their reduced Expr structures are identical.",
    },
    zh: {
      name: "Eq.refl 双钥匙金库锁",
      subtitle: "定义等价检验 (isDefEq)",
      physical:
        "左右双锁孔分别承接等式两端的 Expr 零件。若结构外形不同，左锁孔卡死亮红灯；当两端归约为完全一致的 Expr.lit 2 时，两根黄铜弹子销精准落至剪切线，鎏金锁芯旋转 90° 解锁。",
      kernel:
        "内核中关于等式的公理只有一条：Eq.refl a : a = a。by rfl 能否通过，完全取决于 is_def_eq(a, b) 在归约后能否确认两端具有完全一致的构造子与数值。",
    },
  },

  precision_sorter: {
    id: "precision_sorter",
    floor: "l1_kernel",
    trust: "tcb",
    episode: "EP02 -> EP03 · Induction",
    cam: { pos: [27.5, -9.4, 10.6], look: [31.5, -12.2, -0.4], fov: 36 },
    shadowBox: [[16, -15, -10], [48, -6, 10]],
    sources: [
      { label: "src/Init/Prelude.lean (Nat.add)", kind: "blob", path: "src/Init/Prelude.lean", url: "https://github.com/leanprover/lean4/blob/master/src/Init/Prelude.lean" },
      { label: "src/kernel/inductive.cpp (Nat.rec)", kind: "blob", path: "src/kernel/inductive.cpp", url: "https://github.com/leanprover/lean4/blob/master/src/kernel/inductive.cpp" },
    ],
    videoIds: ["ep02", "ep03"],
    en: {
      name: "Nat.add Structural Switchyard",
      subtitle: "Right-Arg Pattern Matching & rfl Boundary",
      physical:
        "An overhead reader scans only the right cargo slot of each sled. When it sees lit 0 (x + 0), the brass gear swings the bridge to the green .zero branch. When it sees an opaque fvar x box (0 + x), the switch cannot branch and stalls.",
      kernel:
        "Nat.add recurses on its second argument. x + 0 matches the .zero equation directly by computation (rfl), whereas 0 + x is blocked on an abstract variable x — the exact boundary where Mathematical Induction (Nat.rec) must take over.",
    },
    zh: {
      name: "Nat.add 结构分拣道岔",
      subtitle: "右参数模式匹配与 rfl 边界",
      physical:
        "悬臂光学读头只扫描滑台右侧载槽：读到 lit 0（x + 0）时，黄铜齿轮驱动转轨桥对准绿色 .zero 轨道放行；读到不透明密封盒 fvar x（0 + x）时，道岔无法判定分支、晃动卡死亮红灯。",
      kernel:
        "Nat.add 定义在第二个参数上递归。因此 x + 0 可直接命中 .zero 规则用 rfl 算通，而 0 + x 卡在抽象变量 x 上无法展开——计算停住的地方，正是数学归纳法（Nat.rec）登场之处。",
    },
  },

  cpu_alu: {
    id: "cpu_alu",
    floor: "wing_cpu",
    trust: "runtime",
    episode: "EP02 · Hardware Contrast",
    cam: { pos: [79.0, 5.2, 11.4], look: [81.8, 1.1, 0.0], fov: 36 },
    shadowBox: [[68, -1, -9], [98, 7, 9]],
    sources: [
      { label: "src/Lean/Compiler/IR/", kind: "tree", path: "src/Lean/Compiler/IR", url: "https://github.com/leanprover/lean4/tree/master/src/Lean/Compiler/IR" },
      { label: "src/runtime/object.h", kind: "blob", path: "src/runtime/object.h", url: "https://github.com/leanprover/lean4/blob/master/src/runtime/object.h" },
    ],
    videoIds: ["ep02"],
    en: {
      name: "8-Bit CPU ALU Wafer Bay",
      subtitle: "Raw Bits vs Symbolic Expr Engine",
      physical:
        "Eight copper bus lanes stream concrete 0/1 bit sliders smoothly into the finned ALU package (ADD 0001 + 0001 -> 0010), while an opaque fvar x crate bounces off the narrow bit-lane gate. Next door, the Expr gantry holds x + 0 intact.",
      kernel:
        "Explains why a proof kernel cannot simply run hardware CPU instructions: a CPU ALU only operates on concrete bit patterns, whereas formal proofs must manipulate symbolic open terms containing free variables like x.",
    },
    zh: {
      name: "8 位 CPU ALU 晶圆工位",
      subtitle: "物理比特流 vs 符号表达式引擎",
      physical:
        "8 条红铜总线让具体比特滑块畅通无阻地流入带散热鳍片的 ALU（ADD 0001 + 0001 -> 0010），而不透明密封盒 fvar x 在窄缝限位闸门前被弹开；右侧 Expr 龙门架则完整保留符号结构 x + 0。",
      kernel:
        "直观回答“为什么内核不直接调 CPU ADD”：硬件 ALU 只能处理确定的 0/1 位模式，而形式化证明必须能在不知道 x 具体值的前提下，对包含自由变量的符号项进行推理。",
    },
  },
};

export const MACHINE_LIST = Object.values(MACHINES);

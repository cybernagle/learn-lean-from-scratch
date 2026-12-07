/* =====================================================================
   Single Source of Truth: RFL in Machine — Dual-Form Data Model (S1–S9)
   所有叙事长文、Lean 4 代码、双态实体（3D 零件 ⇄ 代码 Token）、固定焦距机位与
   1px 工程引线全部声明于此；不依赖任何后端，静态编译即可上 GitHub Pages。
   ===================================================================== */

export const CHAPTERS = [
  {
    id: "S1",
    index: "01",
    shortTitle: "符号入口",
    title: "日常数学符号不会直接送进内核",
    subtitle: "Surface Syntax → Elaborator Intake",
    duration: 7.0,
    status: "const",
    statusLabel: "INTAKE · PARSE",
    narrative: [
      "在 Lean 4 里写下 1 + 1 = 2 := by rfl 时，内核其实完全不认识加号、数字或等号这些日常写法。",
      "表面语法必须先穿过前端编译漏斗，逐个拆解并压制成内核唯一理解的内部数据结构：Expr。",
    ],
    code: [
      { ln: "01", text: "theorem one_add_one : 1 + 1 = 2 := by", tone: "normal" },
      { ln: "02", text: "  rfl  -- 先经前端转译为内核 Expr", tone: "const", active: true, entityId: "s1_funnel" },
    ],
    entities: [
      { id: "s1_t1", label: "1", semantic: "const", role: "token", codeText: "1", exprText: "Token.num 1", note: "表面数字字面量，等待压制为 Expr.lit" },
      { id: "s1_tp", label: "+", semantic: "app", role: "token", codeText: "+", exprText: "HAdd.hAdd", note: "表面中缀加号，将展开为柯里化函数应用" },
      { id: "s1_t2", label: "1", semantic: "const", role: "token", codeText: "1", exprText: "Token.num 1", note: "右侧加数" },
      { id: "s1_funnel", label: "编译入口漏斗", semantic: "const", role: "machine", codeText: "elab", exprText: "Elaborator → Expr", note: "将表面符号转化为严格类型化内核表达式" },
    ],
    codeTransform: {
      caption: "表面语法经入口漏斗映射为内核表达式流",
      tokens: [
        { entityId: "s1_t1", text: "1", semantic: "const" },
        { entityId: "s1_tp", text: "+", semantic: "app" },
        { entityId: "s1_t2", text: "1", semantic: "const" },
        { entityId: "s1_funnel", text: "⇒ Expr", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s1_funnel", text: "Elaborator Intake · 语法入核通道", semantic: "const", side: "right", dy: -16 },
    ],
    camStory: { pos: [0.0, 5.2, 12.2], look: [0.0, 1.8, -0.6], fov: 36 },
    camOrtho: { pos: [7.8, 7.6, 10.6], look: [0.0, 1.6, -0.6], zoom: 0.96 },
  },

  {
    id: "S2",
    index: "02",
    shortTitle: "字面量压缩",
    title: "百万不是百万层后继，而是单个字面量节点",
    subtitle: "Unary Peano Chain vs. Expr.lit",
    duration: 9.0,
    status: "error",
    statusLabel: "ANTI-PATTERN · COMPACT LIT",
    narrative: [
      "数学定义里自然数由 0 和后继 succ 递归构成。如果内核真按一元编码展开 1000000，内存里会拖出伸向远方的百万层套娃链条。",
      "因此 Lean 4 在内核特设了紧凑的字面量节点 Expr.lit：再大的具体数字，经过压模机都直接压实为单个 O(1) 实体块。",
    ],
    code: [
      { ln: "01", text: "-- 若展开为 Peano 后继链：", tone: "muted" },
      { ln: "02", text: "succ (succ (succ ... (0)))  -- O(n) 内存爆炸", tone: "error", active: true, entityId: "s2_ghost" },
      { ln: "03", text: "-- 内核实际表示：", tone: "muted" },
      { ln: "04", text: "Expr.lit (Literal.natVal 1000000)  -- 单节点 O(1)", tone: "const", entityId: "s2_lit" },
    ],
    entities: [
      { id: "s2_press", label: "压模机", semantic: "structure", role: "machine", codeText: "mkNatLit", exprText: "Kernel Lit Encoder", note: "单步压制表面数字为紧凑字面量" },
      { id: "s2_ghost", label: "Peano 虚影链", semantic: "error", role: "flow", codeText: "succ(...0)", exprText: "1,000,000 × succ", note: "反事实假设：一元后继展开导致的线性膨胀" },
      { id: "s2_lit", label: "Expr.lit 1000000", semantic: "const", role: "core", codeText: "Expr.lit 1000000", exprText: "Literal.natVal 1000000", note: "内核中实际存放的单个字面量节点" },
    ],
    codeTransform: {
      caption: "百万层后继虚影坍缩为单个紧凑字面量节点",
      tokens: [
        { entityId: "s2_ghost", text: "succ^10⁶(0)", semantic: "error", dashed: true },
        { entityId: "s2_press", text: "→", semantic: "structure" },
        { entityId: "s2_lit", text: "Expr.lit 1000000", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s2_ghost", text: "If expanded · 1,000,000 succ shells", semantic: "error", side: "left", dy: -76 },
      { entityId: "s2_lit", text: "Actual · single Expr.lit 1000000", semantic: "const", side: "right", dy: -56 },
    ],
    camStory: { pos: [1.8, 4.4, 15.8], look: [1.8, 2.2, -0.4], fov: 36 },
    camOrtho: { pos: [11.0, 9.2, 12.6], look: [1.6, 2.1, -0.3], zoom: 0.86 },
  },

  {
    id: "S3",
    index: "03",
    shortTitle: "柯里化应用树",
    title: "加号被拆成双层嵌套的柯里化支架",
    subtitle: "Curried Expr.app & Recursive Slots",
    duration: 8.5,
    status: "app",
    statusLabel: "CURRIED · APP TREE",
    narrative: [
      "内核里没有“二元加法”这种特权节点。任何多参数调用都用柯里化（Currying）拆成嵌套的一元应用：先拿 Nat.add 吃掉左槽，再拿结果去吃右槽。",
      "每个空槽都是递归定义的——槽位里面既能塞字面量，也能继续嵌套一整棵任意复杂的 Expr 子树。",
    ],
    code: [
      { ln: "01", text: "Expr.app", tone: "app", active: true, entityId: "s3_outer" },
      { ln: "02", text: "  (Expr.app (Expr.const `Nat.add) [L])", tone: "app", entityId: "s3_inner" },
      { ln: "03", text: "  [R]  -- 任意递归 Expr 槽位", tone: "const", entityId: "s3_slot_r" },
    ],
    entities: [
      { id: "s3_outer", label: "外层 app 支架", semantic: "app", role: "core", codeText: "Expr.app", exprText: "Outer App Node", note: "接收第二个参数 [R]" },
      { id: "s3_inner", label: "内层 app 支架", semantic: "app", role: "core", codeText: "Expr.app", exprText: "Inner App Node", note: "将 Nat.add 应用于左参 [L]" },
      { id: "s3_const", label: "const Nat.add", semantic: "const", role: "core", codeText: "const Nat.add", exprText: "Expr.const `Nat.add", note: "指向环境中的自然数加法定义" },
      { id: "s3_slot_r", label: "[R] 递归空槽", semantic: "app", role: "core", codeText: "[R : Expr]", exprText: "Recursive Slot", note: "可继续嵌套任意完整 Expr 子树" },
    ],
    codeTransform: {
      caption: "3D 双层机械支架直接投影为柯里化 Expr.app 语法",
      tokens: [
        { entityId: "s3_outer", text: "app (", semantic: "app" },
        { entityId: "s3_inner", text: "app", semantic: "app" },
        { entityId: "s3_const", text: "(const Nat.add)", semantic: "const" },
        { entityId: "s3_slot_r", text: "[L]) [R]", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s3_outer", text: "app (app (const Nat.add) [L]) [R]", semantic: "app", side: "right", dy: -24 },
      { entityId: "s3_slot_r", text: "[R] slot · recursive Expr", semantic: "app", side: "right", dy: 14 },
    ],
    camStory: { pos: [0.2, 4.4, 13.8], look: [0.2, 2.8, 0.0], fov: 35 },
    camOrtho: { pos: [8.4, 7.8, 11.4], look: [0.0, 2.7, 0.0], zoom: 0.94 },
  },

  {
    id: "S4",
    index: "04",
    shortTitle: "外形冲突卡锁",
    title: "1 + 1 与 2 外形完全不同，Eq.refl 直接卡死",
    subtitle: "Structural Mismatch at Eq.refl Vault",
    duration: 8.5,
    status: "error",
    statusLabel: "MISMATCH · LOCK JAMMED",
    narrative: [
      "把两块 lit 1 扣进空槽后，左边 1 + 1 是一棵五节点应用树，而右边 2 只是一块孤立的 Expr.lit 2。",
      "内核唯一的相等公理 Eq.refl 只认“两把钥匙长得一模一样”。直接比对表面结构，左树插不进锁孔，锁芯立刻卡死。",
    ],
    code: [
      { ln: "01", text: "lhs := app (app (const Nat.add) (lit 1)) (lit 1)", tone: "app", entityId: "s4_tree" },
      { ln: "02", text: "rhs := lit 2", tone: "const", entityId: "s4_lit2" },
      { ln: "03", text: "isStructEq lhs rhs == false  -- 外形不匹配", tone: "error", active: true, entityId: "s4_lock" },
    ],
    entities: [
      { id: "s4_tree", label: "1 + 1 五节点树", semantic: "app", role: "core", codeText: "app (app Nat.add 1) 1", exprText: "5-Node App Tree", note: "尚未规约的加法应用树" },
      { id: "s4_lit2", label: "孤立节点 Expr.lit 2", semantic: "const", role: "core", codeText: "Expr.lit 2", exprText: "Single Lit Block", note: "已顺利落位右锁孔" },
      { id: "s4_lock", label: "Eq.refl 双钥匙锁", semantic: "error", role: "machine", codeText: "Eq.refl ?a", exprText: "Vault Lock · Jammed", note: "结构直接比对失败，必须触发规约" },
    ],
    codeTransform: {
      caption: "左右两棵表达式外形不一致，直接结构比对被锁体拒绝",
      tokens: [
        { entityId: "s4_tree", text: "app (app Nat.add 1) 1", semantic: "app" },
        { entityId: "s4_lock", text: "≠", semantic: "error", dashed: true },
        { entityId: "s4_lit2", text: "Expr.lit 2", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s4_tree", text: "1 + 1 · 5-node app tree", semantic: "app", side: "left", dy: -22 },
      { entityId: "s4_lock", text: "≠ Shape mismatch · Lock jammed", semantic: "error", side: "right", dy: -16 },
    ],
    camStory: { pos: [0.0, 4.4, 15.6], look: [0.0, 2.6, -0.4], fov: 35 },
    camOrtho: { pos: [9.6, 8.6, 13.4], look: [0.0, 2.5, -0.3], zoom: 0.86 },
  },

  {
    id: "S5",
    index: "05",
    shortTitle: "whnf 内核规约",
    title: "whnf 沿头部扫描，触发 reduce_nat 折叠熔合",
    subtitle: "Weak Head Normal Form → reduce_nat",
    duration: 9.5,
    status: "lambda",
    statusLabel: "REDUCING · WHNF",
    narrative: [
      "卡锁后，定义相等检查器启动内置规约引擎 whnf：龙门扫描环沿 app 支架向下定位头部常量 Nat.add，并检查左右参数均为具体字面量 1。",
      "条件满足后，内核打开 reduce_nat 快速通道：支架向心折叠退去，两块 Expr.lit 1 物理熔合成一块 Expr.lit 2。",
    ],
    code: [
      { ln: "01", text: "whnf (app (app Nat.add (lit 1)) (lit 1))", tone: "lambda", active: true, entityId: "s5_gantry" },
      { ln: "02", text: "  |> reduce_nat  -- 头部为 Nat.add 且参数皆为 lit", tone: "lambda", entityId: "s5_rail" },
      { ln: "03", text: "  => Expr.lit 2  -- 折叠产出单节点", tone: "const", entityId: "s5_result" },
    ],
    entities: [
      { id: "s5_gantry", label: "whnf 扫描龙门", semantic: "lambda", role: "machine", codeText: "whnf", exprText: "Head Scanner", note: "递归定位应用树头部符号与参数形态" },
      { id: "s5_rail", label: "reduce_nat 通道", semantic: "lambda", role: "flow", codeText: "reduce_nat", exprText: "Fast Nat Folder", note: "内核特化大整数折叠快速通道" },
      { id: "s5_result", label: "规约产物 lit 2", semantic: "const", role: "core", codeText: "Expr.lit 2", exprText: "Reduced Literal", note: "1 + 1 规约后的范式结果" },
    ],
    codeTransform: {
      caption: "whnf 扫描定位 Nat.add 并经 reduce_nat 折叠为 Expr.lit 2",
      tokens: [
        { entityId: "s5_gantry", text: "whnf", semantic: "lambda" },
        { entityId: "s5_rail", text: "─[reduce_nat]→", semantic: "lambda" },
        { entityId: "s5_result", text: "Expr.lit 2", semantic: "const" },
      ],
    },
    leaders: [
      { entityId: "s5_gantry", text: "whnf · scans head Nat.add", semantic: "lambda", side: "left", dy: -26 },
      { entityId: "s5_result", text: "Folded → Expr.lit 2", semantic: "const", side: "right", dy: 14 },
    ],
    camStory: { pos: [0.0, 4.4, 14.2], look: [0.0, 2.7, 0.0], fov: 35 },
    camOrtho: { pos: [9.2, 8.0, 12.0], look: [0.0, 2.6, 0.0], zoom: 0.90 },
  },

  {
    id: "S6",
    index: "06",
    shortTitle: "Eq.refl 证毕",
    title: "双锁销落位、香槟金锁芯旋开：by rfl 通过",
    subtitle: "Definitional Equality · Q.E.D.",
    duration: 8.0,
    status: "proof",
    statusLabel: "DEFEQ · BY RFL ✓",
    narrative: [
      "规约后的 Expr.lit 2 送回左锁孔，与右侧 Expr.lit 2 严丝合缝。构造子（lit == lit）与数值（2 == 2）两根香槟金锁销依次落位。",
      "定义相等 DefEq 成立，中央锁芯顺时针旋开 90°——不靠人肉演算，纯靠内核机械规约完成了 1 + 1 = 2 的形式化证明。",
    ],
    code: [
      { ln: "01", text: "isDefEq (lit 2) (lit 2) = true", tone: "lambda", entityId: "s6_pins" },
      { ln: "02", text: "Eq.refl (Expr.lit 2) : 1 + 1 = 2  ✓", tone: "proof", active: true, entityId: "s6_core" },
    ],
    entities: [
      { id: "s6_left", label: "左侧 lit 2", semantic: "const", role: "core", codeText: "Expr.lit 2", exprText: "Normalized LHS", note: "1 + 1 规约后的左钥匙" },
      { id: "s6_right", label: "右侧 lit 2", semantic: "const", role: "core", codeText: "Expr.lit 2", exprText: "RHS Key", note: "原始右侧 Expr.lit 2" },
      { id: "s6_pins", label: "双检验锁销", semantic: "proof", role: "core", codeText: "ctor ∧ val", exprText: "Pin 1 & Pin 2 ✓", note: "逐项校验构造子与数值完全一致" },
      { id: "s6_core", label: "Eq.refl 锁芯", semantic: "proof", role: "core", codeText: "by rfl ✓", exprText: "Eq.refl Unlocked", note: "全片唯一香槟金高潮：定义相等证毕" },
    ],
    codeTransform: {
      caption: "左右完全同构，Eq.refl 公理锁芯旋开证毕",
      tokens: [
        { entityId: "s6_left", text: "lit 2", semantic: "const" },
        { entityId: "s6_core", text: "=", semantic: "proof" },
        { entityId: "s6_right", text: "lit 2", semantic: "const" },
        { entityId: "s6_pins", text: ":= by rfl ✓", semantic: "proof" },
      ],
    },
    leaders: [
      { entityId: "s6_pins", text: "Pins ✓ ctor & value identical", semantic: "lambda", side: "left", dy: -42 },
      { entityId: "s6_core", text: "DefEq holds · by rfl ✓", semantic: "proof", side: "right", dy: 128 },
    ],
    camStory: { pos: [0.0, 3.6, 11.4], look: [0.0, 2.6, 0.2], fov: 34 },
    camOrtho: { pos: [6.0, 5.6, 10.8], look: [0.0, 2.6, 0.2], zoom: 1.06 },
  },

  {
    id: "S7",
    index: "07",
    shortTitle: "为什么不用 CPU",
    title: "比特通道只认 0/1，遇到符号密封盒 x 立刻弹开",
    subtitle: "Hardware ALU vs. Symbolic fvar x",
    duration: 8.5,
    status: "error",
    statusLabel: "BIT LANE · SYMBOL REJECTED",
    narrative: [
      "如果只为了算出 1 + 1 = 2，CPU 的 8 位硬件 ADD 指令一个时钟周期就够了。但硬件总线只能通过具体的 0/1 电平信号。",
      "一旦引入任意未知数 x，比特门禁会立刻把它弹开；只有 Expr 符号引擎能将未知数封装为不透明的自由变量 fvar x 继续逻辑推理。",
    ],
    code: [
      { ln: "01", text: "ALU: ADD 0001 + 0001 -> 0010  -- 仅限具体比特", tone: "lambda", entityId: "s7_alu" },
      { ln: "02", text: "ALU: ADD (fvar x) 0  -> ✗ REJECTED", tone: "error", active: true, entityId: "s7_gate" },
      { ln: "03", text: "Expr: app (app Nat.add (fvar x)) (lit 0)  -- 保留符号", tone: "const", entityId: "s7_fvar" },
    ],
    entities: [
      { id: "s7_alu", label: "8-BIT CPU ALU", semantic: "app", role: "machine", codeText: "ADD 0001, 0001", exprText: "Hardware Bit Adder", note: "仅接受确定二进制位的硬件电路" },
      { id: "s7_gate", label: "比特门禁", semantic: "error", role: "machine", codeText: "ONLY 0/1", exprText: "Bit-Only Barrier", note: "无法吞吐未求值的抽象符号" },
      { id: "s7_fvar", label: "密封盒 fvar x", semantic: "paper", role: "core", codeText: "Expr.fvar x", exprText: "Opaque Symbolic Box", note: "暖纸白独立符号实体：代表任意自然数 x" },
    ],
    codeTransform: {
      caption: "硬件电路拒绝抽象符号，Expr 用自由变量 fvar x 承载任意性",
      tokens: [
        { entityId: "s7_fvar", text: "fvar x", semantic: "paper" },
        { entityId: "s7_gate", text: "✗→", semantic: "error", dashed: true },
        { entityId: "s7_alu", text: "CPU ADD (0/1 only)", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s7_alu", text: "CPU ADD · 0001 + 0001 → 0010", semantic: "lambda", side: "right", dy: -28 },
      { entityId: "s7_fvar", text: "Opaque fvar x · rejected by bit lane", semantic: "error", side: "left", dy: -14 },
    ],
    camStory: { pos: [-2.4, 5.2, 13.6], look: [0.0, 1.1, 0.0], fov: 36 },
    camOrtho: { pos: [-8.2, 9.2, 11.8], look: [0.0, 1.1, 0.0], zoom: 0.88 },
  },

  {
    id: "S8",
    index: "08",
    shortTitle: "规约的边界",
    title: "x + 0 能通过，0 + x 却卡死在分拣道岔",
    subtitle: "Nat.add Recurses Strictly on Right Arg",
    duration: 9.5,
    status: "error",
    statusLabel: "STUCK · CANNOT BRANCH",
    narrative: [
      "Nat.add 在内核里严格按「右侧参数」递归定义：右参是 0 就走 .zero 分支直接返左参；右参是 b + 1 就走 .succ 分支。",
      "所以 x + 0 右槽是具体 0，读头看清后顺利切入 .zero 化简为 x；但 0 + x 右槽是不透明密封盒 fvar x，读头看不透里面是 0 还是后继，拨叉犹豫卡死，rfl 失败。",
    ],
    code: [
      { ln: "01", text: "Nat.add a 0       = a                 -- .zero ✓", tone: "lambda", entityId: "s8_zero" },
      { ln: "02", text: "Nat.add a (b + 1) = (Nat.add a b) + 1 -- .succ", tone: "app", entityId: "s8_succ" },
      { ln: "03", text: "0 + x : right arg is fvar x  -- ✗ STUCK", tone: "error", active: true, entityId: "s8_scanner" },
    ],
    entities: [
      { id: "s8_scanner", label: "右槽读头", semantic: "error", role: "machine", codeText: "match rhs", exprText: "Right-Arg Scanner", note: "只检测右侧参数构造子来决定拨叉方向" },
      { id: "s8_fvar", label: "右槽 fvar x", semantic: "paper", role: "core", codeText: "fvar x", exprText: "Opaque Right Arg", note: "不透明未知数导致模式匹配卡住" },
      { id: "s8_zero", label: ".zero 分支轨", semantic: "lambda", role: "flow", codeText: "| 0 => a", exprText: ".zero Branch", note: "x + 0 命中此轨直接化简为 x" },
      { id: "s8_succ", label: ".succ 分支轨", semantic: "app", role: "flow", codeText: "| b+1 => ...", exprText: ".succ Branch", note: "右参为后继时进入递归分支" },
    ],
    codeTransform: {
      caption: "右参为不透明 fvar x 时，模式匹配分拣机无法决定分支",
      tokens: [
        { entityId: "s8_scanner", text: "match", semantic: "error", dashed: true },
        { entityId: "s8_fvar", text: "fvar x", semantic: "paper" },
        { entityId: "s8_zero", text: "| 0", semantic: "lambda" },
        { entityId: "s8_succ", text: "| k+1", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s8_fvar", text: "Right arg = opaque fvar x", semantic: "error", side: "left", dy: -88 },
      { entityId: "s8_scanner", text: "Cannot branch · rfl STUCK ✗", semantic: "error", side: "right", dy: -16 },
    ],
    camStory: { pos: [-2.8, 4.2, 11.4], look: [1.0, 1.6, -0.4], fov: 36 },
    camOrtho: { pos: [-6.8, 10.2, 11.4], look: [1.4, 1.2, -0.4], zoom: 0.88 },
  },

  {
    id: "S9",
    index: "09",
    shortTitle: "归纳法的起点",
    title: "机器算不动的地方，正是数学归纳法的起点",
    subtitle: "Case Split · Next: Mathematical Induction",
    duration: 8.0,
    status: "proof",
    statusLabel: "NEXT · EP03 INDUCTION",
    narrative: [
      "rfl 的能力边界就在这里：只要遇到无法自行展开的抽象变量，单靠机械规约就会停摆。",
      "要攻克 0 + x = x，我们必须主动把未知盒 x 拆成两条平行世界——Case 1: x = 0 与 Case 2: x = k + 1——这正是下一集「数学归纳法（induction）」的起点。",
    ],
    code: [
      { ln: "01", text: "theorem zero_add (x : Nat) : 0 + x = x := by", tone: "normal" },
      { ln: "02", text: "  induction x with", tone: "proof", active: true, entityId: "s9_split" },
      { ln: "03", text: "  | zero      => rfl  -- Case 1: x = 0", tone: "lambda", entityId: "s9_c0" },
      { ln: "04", text: "  | succ k ih => ...  -- Case 2: x = k + 1", tone: "app", entityId: "s9_c1" },
    ],
    entities: [
      { id: "s9_split", label: "分叉枢纽", semantic: "proof", role: "machine", codeText: "induction x", exprText: "Case Split Hub", note: "人为拆解未知数 x 的两种可能构造" },
      { id: "s9_c0", label: "Case 1: x = 0", semantic: "lambda", role: "flow", codeText: "| zero => rfl", exprText: "Base Case Branch", note: "落入 .zero 轨道，rfl 直接成立" },
      { id: "s9_c1", label: "Case 2: x = k + 1", semantic: "app", role: "flow", codeText: "| succ k ih =>", exprText: "Inductive Step", note: "落入 .succ 轨道，由归纳假设推进" },
    ],
    codeTransform: {
      caption: "卡死的分拣道岔直接升维为数学归纳法的双分支证明",
      tokens: [
        { entityId: "s9_split", text: "induction x", semantic: "proof" },
        { entityId: "s9_c0", text: "| zero", semantic: "lambda" },
        { entityId: "s9_c1", text: "| succ k ih", semantic: "app" },
      ],
    },
    leaders: [
      { entityId: "s9_c0", text: "Case 1 · x = 0 (.zero)", semantic: "lambda", side: "right", dy: -26 },
      { entityId: "s9_c1", text: "Case 2 · x = k + 1 (.succ)", semantic: "app", side: "right", dy: 16 },
    ],
    camStory: { pos: [-3.4, 8.2, 15.6], look: [2.8, 1.6, -0.4], fov: 37 },
    camOrtho: { pos: [-6.4, 12.6, 12.8], look: [2.8, 1.2, -0.4], zoom: 0.82 },
  },
];

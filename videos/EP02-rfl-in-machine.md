# EP02 视频规划与可批注脚本：自反性 `rfl` 在机器里是怎么实现的？

- **对应站点关卡**：`#L00-4`（DefEq & `rfl`）→ 衔接 `#L01`（`rfl` 与 `rw`）
- **承接上集（EP01）**：EP01 已经建好了 4 个 AST 构件（`Const` / `Var` / `Lambda` / `App`）、静态类型安检 `check_type` 与 Curry–Howard 同构。
- **本集核心问题**：为什么 `theorem one_plus_one : 1 + 1 = 2 := by rfl` 不需要写任何证明步骤，机器怎么在物理内存里确认两个长得完全不一样的表达式“相等”？
- **批注与修改方式**：本文件支持直接本地编辑，或在每节下方的 `> [Comment]:` 处直接写批注/改写建议；定稿后可同步进 `video-scaffold` 的 `stages/01-script-review.html` 走分镜与录音流程。

## 节01 · 钩子：长得完全不一样，凭什么一句 `rfl` 就过了？

- **metadata**: `requires: ["Const", "App", "check_type"]` · `introduces: ["rfl"]` · `dims: ["code", "math"]`
- **口播草稿（闭眼听）**：
  上一集我们造了一台只认 4 个积木块和 `check_type` 的机器。现在我们在 Lean 4 里写下 `1 + 1 = 2`，证明只写三个字母：`rfl`。等等——左边是 `1 + 1`，右边是 `2`，字符和语法树长得完全不一样，机器凭什么说它们是同一个东西？
- **画面构想（静音看）**：
  左屏 `App(App(add, 1), 1)` 语法树，右屏单个节点 `2`；中间放上 `=?=`，两棵树结构明显不等，引出悬念。

> [Comment]: 

## 节02 · 先看底层：数字在机器里不是“符号”，而是 Peano 构造链

- **metadata**: `requires: ["Const", "App"]` · `introduces: ["Peano Nat", "succ"]` · `dims: ["structure", "hardware"]`
- **口播草稿（闭眼听）**：
  在数学内核里，`0` 是一个原子常量 `zero`，`1` 是 `succ(zero)`，`2` 是 `succ(succ(zero))`。落到 64 位堆内存里，它们根本不是神秘概念，而是一串带引用计数和 Tag 的结构体指针链。
- **画面构想（静音看）**：
  `0` → `0x1000: Const(zero)`；`1` → `App(succ, 0x1000)`；`2` → `App(succ, App(succ, 0x1000))`，堆内存块用指针箭头串起来。

> [Comment]: 

## 节03 · 什么是 `Eq.refl`：唯一一条关于“相等”的公理

- **metadata**: `requires: ["check_type", "Curry-Howard"]` · `introduces: ["Eq", "Eq.refl"]` · `dims: ["math", "code"]`
- **口播草稿（闭眼听）**：
  Lean 4 内核里关于相等的规则极其克制——只有一条构造子：`Eq.refl a : a = a`。翻译成人话就是：任何东西只等于它自己。也就是说，你想把 `Eq.refl` 塞进 `1 + 1 = 2` 这个类型口里，唯一的前提是类型检查器 `check_type` 必须承认：`1 + 1` 和 `2` 是同一个类型。
- **画面构想（静音看）**：
  `check_type` 安检门亮起：期望类型 `Eq (1 + 1) 2`，递进去的证明项是 `Eq.refl ? : Eq x x`，安检门卡住，触发 `is_def_eq(lhs, rhs)`。

> [Comment]: 

## 节04 · 内核也是计算器：规约（Reduction / WHNF）

- **metadata**: `requires: ["App", "Lambda", "Peano Nat"]` · `introduces: ["Reduction", "DefEq"]` · `dims: ["code", "structure"]`
- **口播草稿（闭眼听）**：
  关键来了：Lean 4 的类型检查器不只是静态比对器，它内部还自带一台求值器。在比较左右两边之前，它会按加法的递归定义把两边往最简形态（Normal Form）算一遍：`add(succ 0, succ 0)` 展开一步变成 `succ(add(succ 0, 0))`，再展开一步变成 `succ(succ 0)`。右边 `2` 展开后也是 `succ(succ 0)`。
- **画面构想（静音看）**：
  左树 `add(succ 0, succ 0)` 逐帧折叠成 `succ(succ 0)`，与右树 `succ(succ 0)` 并排对齐，结构完全重合。

> [Comment]: 

## 节05 · 落到 C++ 与 CPU：`is_def_eq` 与 `expr_eq_fn`

- **metadata**: `requires: ["DefEq"]` · `introduces: ["expr_eq_fn", "structural equality"]` · `dims: ["code", "hardware"]`
- **口播草稿（闭眼听）**：
  打开 Lean 4 真正的 C++ 内核源码 `src/kernel/expr_eq_fn.cpp`：规约之后，机器做的事情朴素得惊人——先比指针地址和哈希（指针相等直接秒过），再按节点 Tag 递归比对两个 AST 节点，落到 CPU 上就是几条 `cmp`、`jne` 和内存比对。只要两棵树逐节点一致，定义相等（DefEq）成立，`rfl` 盖章通过。
- **画面构想（静音看）**：
  左侧高亮 `src/kernel/expr_eq_fn.cpp` 的 `switch (a.kind())`；右侧寄存器对比 `cmp rsi, rdi` / `jne` / 指针折叠，绿灯亮起 `DefEq ✓`。

> [Comment]: 

## 节06 · 边界反例：为什么 `x + 0 = x` 能 `rfl`，而 `0 + x = x` 不行？

- **metadata**: `requires: ["DefEq", "Peano Nat"]` · `introduces: ["Propositional Equality", "induction bridge"]` · `dims: ["math", "code"]`
- **口播草稿（闭眼听）**：
  最能检验你是否真懂机器实现的一道题：同样是加零，为什么 `x + 0 = x` 一句 `rfl` 就能过，而 `0 + x = x` 却直接报错？因为加法是按右边那个参数递归定义的：`a + 0` 直接命中基准分支算出 `a`；但 `0 + x` 右边是个未知变量 `x`，求值器不知道该拆成 `0` 还是 `succ k`，计算卡死在这里。机器算不动的地方，才是人类上场写归纳证明的起点。
- **画面构想（静音看）**：
  上半屏 `x + 0` 命中 `| _, 0 => a` 瞬间坍缩成 `x`（绿灯 `rfl ✓`）；下半屏 `0 + x` 在抽象节点 `x` 处卡住停转（红灯 `type mismatch`），自然引出下一集 `rw` 与归纳法。

> [Comment]: 

## 节07 · 收尾与站点联动

- **metadata**: `requires: ["DefEq", "Propositional Equality"]` · `introduces: ["L00-4", "L01"]` · `dims: ["structure"]`
- **口播草稿（闭眼听）**：
  至此，从白纸上的 `Const/Lambda/App`，到 `check_type`，再到 `rfl` 背后的规约与结构比对，你已经看清了 Lean 4 内核最核心的运转闭环。想亲手试一下 `x + 0` 和 `0 + x` 的区别，可以点简介链接去对应练习关卡 `#L00-4` 动手跑一遍。
- **画面构想（静音看）**：
  展示 `#L00-4` 交互练习页与下一集预告（`rw` 重写与命题逻辑）。

> [Comment]: 

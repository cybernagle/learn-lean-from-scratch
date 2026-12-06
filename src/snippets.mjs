/**
 * Authentic Lean 4 Kernel & Standard Library Source Excerpts
 * Rendered directly inside the 3D Factory Inspector and expandable Code Modal.
 */

export const CODE_SNIPPETS = {
  overview: {
    file: "src/kernel/expr.h & type_checker.cpp",
    lang: "cpp",
    lines: "TCB Architecture",
    code: `// 1. Untrusted Surface & Elaborator produce raw Expr trees:
enum class expr_kind {
    BVar, FVar, MVar, Sort, Const, App,
    Lambda, Pi, Let, Lit, MData, Proj
};

// 2. Trusted Kernel (TCB) verifies & reduces Expr only:
bool type_checker::is_def_eq(expr const & t, expr const & s) {
    return is_def_eq_core(whnf(t), whnf(s));
}`,
  },

  surface_deck: {
    file: "src/Lean/Elab/Tactic/Basic.lean",
    lang: "lean",
    lines: "Tactic -> Expr",
    code: `-- Surface syntax & tactics live OUTSIDE the trusted kernel.
-- Example: theorem one_add_one : 1 + 1 = 2 := by rfl

@[builtin_tactic Lean.Parser.Tactic.rfl]
def evalRfl : Tactic := fun _ => do
  liftMetaFinishingTactic fun mvarId => mvarId.refl

-- \`mvarId.refl\` synthesizes \`Eq.refl lhs\` and asks the
-- Kernel to check \`isDefEq lhs rhs\`.`,
  },

  press_engine: {
    file: "src/kernel/expr.h",
    lang: "cpp",
    lines: "L82-L98",
    code: `// Lean 4's 12 atomic AST node kinds (src/kernel/expr.h)
enum class expr_kind {
    BVar, FVar, MVar, Sort, Const, App,
    Lambda, Pi, Let, Lit, MData, Proj
};

// Core constructors stamped by the Elaborator:
expr mk_lit(literal const & l);           // compact bigint (1000000)
expr mk_const(name const & n, levels ls); // Nat.add
expr mk_app(expr const & f, expr const & a);
expr mk_fvar(name const & n);             // opaque free var x`,
  },

  elevator_shaft: {
    file: "src/kernel/environment.cpp",
    lang: "cpp",
    lines: "TCB Entry Gate",
    code: `// De Bruijn Principle: every theorem must cross this gate
// into the minimal C++ Kernel before entering the Environment.
environment environment::add(declaration const & d, bool check) const {
    if (check) {
        // Re-verify the proof term from scratch inside TCB:
        check_declaration(*this, d);
    }
    return add_constant_info(d);
}`,
  },

  whnf_press: {
    file: "src/kernel/type_checker.cpp",
    lang: "cpp",
    lines: "whnf_core / reduce_nat",
    code: `// Fast-path native Nat arithmetic inside Lean 4's kernel:
optional<expr> type_checker::reduce_nat(expr const & e) {
    // Matches: app (app (const Nat.add) (lit a)) (lit b)
    if (fn == get_nat_add_name()) {
        expr lhs = whnf(app_arg(app_fn(e)));
        expr rhs = whnf(app_arg(e));
        if (is_nat_lit(lhs) && is_nat_lit(rhs)) {
            return mk_lit(literal(lit_value(lhs) + lit_value(rhs)));
        }
    }
    return none_expr();
}`,
  },

  eq_refl_lock: {
    file: "src/Init/Prelude.lean & src/kernel/type_checker.cpp",
    lang: "lean",
    lines: "Eq.refl & isDefEq",
    code: `-- Kernel's sole equality axiom (src/Init/Prelude.lean):
inductive Eq : α → α → Prop where
  | refl (a : α) : Eq a a

-- Kernel structural comparison (src/kernel/type_checker.cpp):
-- is_def_eq(1 + 1, 2)
--   1. whnf(1 + 1)  ==>  Expr.lit 2
--   2. whnf(2)      ==>  Expr.lit 2
--   3. Pin 1: kind == Lit   ✓
--   4. Pin 2: value 2 == 2  ✓  ==> Eq.refl 2 accepted!`,
  },

  precision_sorter: {
    file: "src/Init/Prelude.lean",
    lang: "lean",
    lines: "Nat.add recursion",
    code: `-- Nat.add recurses strictly on its SECOND (right) argument:
def Nat.add : Nat → Nat → Nat
  | a, Nat.zero   => a
  | a, Nat.succ b => Nat.succ (Nat.add a b)

-- Therefore:
--   x + 0  matches  | a, Nat.zero => a   ==> reduces to x (by rfl ✓)
--   0 + x  sees opaque fvar x on right   ==> STUCK! Needs induction.`,
  },

  cpu_alu: {
    file: "src/runtime/object.h & Lean/Compiler/IR",
    lang: "cpp",
    lines: "Runtime vs Kernel",
    code: `// After proof verification, Compiler erases Prop proofs and
// lowers concrete Nat values to tagged machine integers:
static inline lean_obj_res lean_nat_add(b_lean_obj_arg a, b_lean_obj_arg b) {
    if (lean_is_scalar(a) && lean_is_scalar(b)) {
        // Direct CPU ADD on concrete bits (0001 + 0001 -> 0010)
        return lean_usize_to_nat(lean_unbox(a) + lean_unbox(b));
    }
    return lean_nat_big_add(a, b);
}
// A CPU ALU cannot add an abstract symbolic \`fvar x\`.`,
  },
};

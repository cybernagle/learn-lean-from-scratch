import * as THREE from "../vendor/three.module.js";
import { RoundedBoxGeometry } from "../vendor/RoundedBoxGeometry.js";
import { CHAPTERS, STATION_OFFSETS, OVERVIEW_PINS, OVERVIEW_CAMERA } from "../model/rfl-model.mjs";
import {
  UI_TOKENS,
  UI_TOKEN_CSS,
  MultiModeLineRenderer,
  createTokenDeckMaterial,
  TokenOverlayMaterial,
  makeRichTokenMaterials,
  attachTokenEdges,
  convertGroupToToken,
  tokenGlobals,
} from "./token-renderer.mjs";
import {
  createFlange,
  createGearedConveyor,
  createLitBlock,
  createConstCylinder,
  createAppBracket,
  createSocketBay,
  createSymbolTile,
  createPressEngine,
  createEqReflVaultLock,
  createWhnfPress,
  createCpuWafer,
  createPrecisionSorter,
} from "./rich-kit.mjs";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, u) => a + (b - a) * u;
const prog = (t, t0, t1) => (t1 <= t0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / (t1 - t0), 0, 1));
const eo = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -9 * u));
const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
function springOut(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 - Math.exp(-7 * u) * Math.cos(10 * u);
}

/* =====================================================================
   三层竖向架构楼板 + 落料导杆 + 升降竖井 + 空间蓝图连接线
   - L3 Surface / Entry (y = +11)
   - L2 Elaboration / Application (y = 0)  |  右翼 S7 CPU ALU (y = 0)
   - L1 Kernel Core (y = -11)              |  右翼 S8/S9 Nat.add 分拣 (y = -11)
   ===================================================================== */
function makeFlowLine(pts, semantic, opacity = 0.78) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color: UI_TOKENS.borderCrisp, transparent: true, opacity, depthWrite: false });
  const seg = new THREE.LineSegments(geo, mat);
  seg.userData.semantic = semantic;
  seg.layers.set(1);
  return seg;
}

function addDashed(arr, a, b, dash = 0.55, gap = 0.35) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  for (let d = 0; d < len; d += dash + gap) {
    const t0 = d / len;
    const t1 = Math.min(1, (d + dash) / len);
    arr.push(
      a[0] + dx * t0, a[1] + dy * t0, a[2] + dz * t0,
      a[0] + dx * t1, a[1] + dy * t1, a[2] + dz * t1,
    );
  }
}

function buildThreeTierArchitecture(M, deckMat) {
  const arch = new THREE.Group();

  // ----- 1. 主塔四根重型竖向角柱 (x = -19, +10; z = -5.6, +5.6; y = -11.5 .. +14.5) -----
  for (const cx of [-19.2, 10.2]) {
    for (const cz of [-5.8, 5.8]) {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.46, 26.2, 0.46, 2, 0.04), M.castIron);
      col.position.set(cx, 1.5, cz);
      arch.add(col);
    }
  }

  // ----- 2. L3 顶层楼板 (y = +11, 围绕 S1 (-12, +11, 0) 带真实 r=1.75 圆形开孔) -----
  {
    const s = new THREE.Shape();
    s.moveTo(-19.2, -5.8);
    s.lineTo(-4.8, -5.8);
    s.lineTo(-4.8, 4.2);
    s.lineTo(-19.2, 4.2);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(-12, 0, 1.75, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false, curveSegments: 56 });
    geo.rotateX(Math.PI / 2); // 顶面精确位于 y = 0，底面 -0.42
    const topSlab = new THREE.Mesh(geo, deckMat);
    topSlab.position.y = 11.0;
    arch.add(topSlab);

    // 顶层前缘与侧缘细压条
    const rim = new THREE.Mesh(new RoundedBoxGeometry(14.6, 0.14, 0.18, 2, 0.02), M.titanium);
    rim.position.set(-12, 10.95, 4.24);
    arch.add(rim);

    // 4 根竖向镀铬落料导杆 + 2 道导环，严格连通 L3 圆孔 (y=+11) 与 L2 S2 压模机漏斗 (y=+6.24)
    const rodR = 1.82 * Math.SQRT1_2;
    for (const sx of [-rodR, rodR]) {
      for (const sz of [-rodR, rodR]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 5.4, 14), M.chromeRod);
        rod.position.set(-12 + sx, 8.3, sz);
        arch.add(rod);
      }
    }
    [7.4, 9.2].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.05, 10, 42), M.titanium);
      band.rotation.x = Math.PI / 2;
      band.position.set(-12, ry, 0);
      arch.add(band);
    });
  }

  // ----- 3. L2 中层楼板 (y = 0, 承载 S2 压模机 & S3 Application 树，右侧带前敞口竖井护边) -----
  {
    const midSlab = new THREE.Mesh(new THREE.BoxGeometry(29.8, 0.46, 11.8), deckMat);
    midSlab.position.set(-4.5, -0.23, 0);
    arch.add(midSlab);

    const frontEdge = new THREE.Mesh(new RoundedBoxGeometry(29.8, 0.14, 0.18, 2, 0.02), M.titanium);
    frontEdge.position.set(-4.5, -0.02, 5.88);
    arch.add(frontEdge);

    // 中层右侧下降至底层的两根竖向齿条升降导柱 (x = 7.4, 9.6; y = -11 .. 0)
    [7.4, 9.6].forEach((mx) => {
      const mast = new THREE.Mesh(new RoundedBoxGeometry(0.28, 10.9, 0.28, 2, 0.02), M.gunmetal);
      mast.position.set(mx, -5.5, -2.4);
      arch.add(mast);
      for (let i = 0; i < 16; i++) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), M.titanium);
        tooth.position.set(mx, -10.5 + i * 0.65, -2.22);
        arch.add(tooth);
      }
    });
  }

  // ----- 4. L1 底层内核楼板 (y = -11, 承载 S5 whnf 压折机 & S4/S6 Eq.refl 金库锁) -----
  {
    const botSlab = new THREE.Mesh(new THREE.BoxGeometry(29.8, 0.48, 12.2), deckMat);
    botSlab.position.set(-4.5, -11.24, 0);
    arch.add(botSlab);

    const frontEdge = new THREE.Mesh(new RoundedBoxGeometry(29.8, 0.14, 0.18, 2, 0.02), M.titanium);
    frontEdge.position.set(-4.5, -11.02, 6.08);
    arch.add(frontEdge);
  }

  // ----- 5. 右翼对比区双层平台：L2 S7 CPU ALU (x=25, y=0) + L1 S8/S9 分拣道岔 (x=25, y=-11) -----
  {
    const cpuSlab = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.44, 11.4), deckMat);
    cpuSlab.position.set(25.5, -0.22, 0);
    arch.add(cpuSlab);

    const sortSlab = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.48, 15.0), deckMat);
    sortSlab.position.set(28.0, -11.24, 0);
    arch.add(sortSlab);

    // 右翼支撑立柱（连通 L1 与 L2）
    for (const sx of [15.4, 35.6]) {
      for (const sz of [-5.2, 5.2]) {
        const col = new THREE.Mesh(new RoundedBoxGeometry(0.36, 11.0, 0.36, 2, 0.03), M.castIron);
        col.position.set(sx, -5.5, sz);
        arch.add(col);
      }
    }
  }

  // ----- 6. 纯线条建筑标尺与层间流向箭头 -----
  const flowLines = new THREE.Group();
  const constPts = [];
  const appPts = [];
  const lamPts = [];
  const proofPts = [];
  const rulerPts = [];

  // L3 (-12, +11) → L2 (-12, +6.2) 落料中心虚轴
  addDashed(constPts, [-12, 11.2, 0], [-12, 5.4, 0], 0.35, 0.25);
  // L2 S2 → S3 水平蓝图流向线
  constPts.push(-6.5, 0.06, 2.2, -2.5, 0.06, 2.2);
  constPts.push(-3.1, 0.06, 1.85, -2.5, 0.06, 2.2, -3.1, 0.06, 2.55, -2.5, 0.06, 2.2);

  // L2 S3 (x=+8.5, y=0) ↓ 竖向下降流向线至 L1 金库 (y=-11)
  addDashed(appPts, [8.5, -0.2, 2.4], [8.5, -10.8, 2.4], 0.55, 0.35);
  appPts.push(8.15, -10.2, 2.4, 8.5, -10.8, 2.4, 8.85, -10.2, 2.4, 8.5, -10.8, 2.4);

  // L1 金库 (x=+2) ⇄ S5 whnf (x=-12) 底层规约往返线
  addDashed(lamPts, [-3.6, -10.92, 3.2], [-7.2, -10.92, 3.2], 0.45, 0.3);
  lamPts.push(-6.7, -10.92, 2.85, -7.2, -10.92, 3.2, -6.7, -10.92, 3.55, -7.2, -10.92, 3.2);
  addDashed(lamPts, [-7.2, -10.92, 4.2], [-3.6, -10.92, 4.2], 0.45, 0.3);
  lamPts.push(-4.1, -10.92, 3.85, -3.6, -10.92, 4.2, -4.1, -10.92, 4.55, -3.6, -10.92, 4.2);

  // 主塔与右翼对比区之间的垂直虚线边界 (x = +12.8)
  addDashed(proofPts, [12.8, -11.0, 0], [12.8, 12.5, 0], 0.75, 0.5);
  // 右翼 L2 CPU → L1 Sorter 逻辑引导虚线
  addDashed(proofPts, [25.0, -0.4, 3.5], [25.0, -10.8, 3.5], 0.55, 0.38);

  // 左侧三层标高刻度尺 (x = -20.8, y = -11 .. +14)
  rulerPts.push(-20.8, -11.0, 5.8, -20.8, 14.0, 5.8);
  for (let y = -11; y <= 14; y += 1) {
    const isFloor = y === -11 || y === 0 || y === 11;
    const len = isFloor ? 1.1 : 0.35;
    rulerPts.push(-20.8, y, 5.8, -20.8 + len, y, 5.8);
  }

  flowLines.add(
    makeFlowLine(rulerPts, "structure", 0.65),
    makeFlowLine(constPts, "const", 0.88),
    makeFlowLine(appPts, "app", 0.88),
    makeFlowLine(lamPts, "lambda", 0.88),
    makeFlowLine(proofPts, "proof", 0.72),
  );

  return { arch, flowLines };
}

/* =====================================================================
   构建 S1–S9 统一三层架构工位（高精度 v3 模型 + 修复 S1 键块完整落入漏斗）
   ===================================================================== */
function buildStages(M) {
  const stages = {};
  const anchors = {};
  const sharedMats = new Set(Object.values(M));

  function tagEntity(obj, entityId, role = "core", cloneMap = new Map()) {
    obj.userData.entityId = entityId;
    obj.userData.role = role;
    obj.traverse((c) => {
      c.userData.entityId = entityId;
      c.userData.role = role;
      if (c.isMesh && c.material) {
        const cloneIfShared = (mat) => {
          if (!mat?.isTokenSurfaceMaterial && !mat?.isTokenOverlayMaterial) return mat;
          if (!sharedMats.has(mat)) return mat; // 保留各机器自带动态材质引用（lampMat/coreMat/warnMat等）
          if (!cloneMap.has(mat)) cloneMap.set(mat, mat.clone());
          return cloneMap.get(mat);
        };
        c.material = Array.isArray(c.material) ? c.material.map(cloneIfShared) : cloneIfShared(c.material);
      }
    });
    return obj;
  }

  function reg(id, obj, role = "core", cloneMap) {
    tagEntity(obj, id, role, cloneMap);
    anchors[id] = obj;
    return obj;
  }

  // ----- S1 (L3 顶层 y=+11): 符号台 + 12 螺栓圆形法兰入口，键块完整穿过圆孔落入下层压模机！ -----
  let s2PressRef = null;
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S1);

    const funnelGroup = new THREE.Group();
    const collarFlange = createFlange(
      { shape: "round", outerR: 2.18, innerR: 1.74, t: 0.14, boltCount: 12, boltDir: 1, mat: M.titanium, bevel: 0.018 },
      M,
    );
    const holeLiner = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.74, 0.44, 48, 1, true), M.castIron);
    holeLiner.position.y = -0.22;
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.085, 16, 48), M.titanium);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.14;
    funnelGroup.add(collarFlange, holeLiner, rimRing);
    reg("s1_funnel", funnelGroup, "machine");
    g.add(funnelGroup);

    const glassPlate = new THREE.Mesh(
      new RoundedBoxGeometry(9.6, 2.15, 0.14, 3, 0.03),
      new TokenOverlayMaterial({ semantic: "structure", opacity: 0.34, mode: "glass" }),
    );
    glassPlate.position.set(0, 2.5, -2.2);
    attachTokenEdges(glassPlate, UI_TOKENS.accentConst, 0.72, 24);
    const topTrim = new THREE.Mesh(new RoundedBoxGeometry(9.8, 0.10, 0.24, 2, 0.02), M.titanium);
    topTrim.position.set(0, 3.6, -2.2);
    const botTrim = new THREE.Mesh(new RoundedBoxGeometry(9.8, 0.14, 0.30, 3, 0.03), M.anodizedBlue);
    botTrim.position.set(0, 1.4, -2.2);
    [-4.3, 4.3].forEach((gx) => {
      const leg = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.4, 0.24, 2, 0.025), M.gunmetal);
      leg.position.set(gx, 0.7, -2.2);
      const pad = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.10, 0.56, 2, 0.02), M.titanium);
      pad.position.set(gx, 0.05, -2.2);
      g.add(leg, pad);
    });
    g.add(glassPlate, topTrim, botTrim);

    const t1 = reg("s1_t1", createSymbolTile("1", M, UI_TOKEN_CSS.accentConst));
    const tp = reg("s1_tp", createSymbolTile("+", M, UI_TOKEN_CSS.accentApp));
    const t2 = reg("s1_t2", createSymbolTile("1", M, UI_TOKEN_CSS.accentConst));
    const tEq = reg("s1_teq", createSymbolTile("=", M, UI_TOKEN_CSS.accentProof));
    const tR = reg("s1_tR", createSymbolTile("2", M, UI_TOKEN_CSS.accentConst));
    g.add(t1, tp, t2, tEq, tR);

    // 5 枚键块 (1, +, 1, =, 2) 依次弹起 → 对准漏斗中心 (0,0) → 加速垂直坠落穿过圆孔直达下层压模机 (py: +3.05 → -6.2)！
    g.userData.update = (u) => {
      const tiles = [
        { m: t1, x0: -3.0, a: 0.04 },
        { m: tp, x0: -1.5, a: 0.16 },
        { m: t2, x0: 0.0, a: 0.28 },
        { m: tEq, x0: 1.5, a: 0.40 },
        { m: tR, x0: 3.0, a: 0.52 },
      ];
      let anyFallingInChute = false;
      tiles.forEach((it) => {
        const liftU = springOut(prog(u, it.a, it.a + 0.10));
        const aimU = eio(prog(u, it.a + 0.08, it.a + 0.22));
        const plungeU = prog(u, it.a + 0.20, it.a + 0.42);
        const plungeEase = plungeU * plungeU; // 重力加速坠落

        const px = mix(it.x0, 0, aimU);
        const pz = mix(-1.85, 0, aimU);
        const py = mix(2.5, 3.05, liftU) - plungeEase * 9.2; // 一直落到 y = -6.15（穿透圆孔直达下层 S2 压模机喉口）
        it.m.position.set(px, py, pz);
        it.m.rotation.x = aimU * 0.45 + plungeEase * Math.PI * 1.4;
        it.m.rotation.y = liftU * 0.18;
        // 进入下层压模机内部 (local y < -5.3, 即世界 y < +5.7) 后被机舱吞入
        it.m.visible = py > -5.35;
        if (py < 0.0 && py > -5.35) anyFallingInChute = true;
      });

      if (s2PressRef) {
        const sc = prog(u, 0.35, 0.92);
        s2PressRef.userData.scanBar.material.opacity = anyFallingInChute ? 0.72 : Math.sin(sc * Math.PI) * 0.35;
        s2PressRef.userData.scanBar.position.x = mix(-1.4, 1.4, sc);
      }
    };
    stages.S1 = g;
  }

  // ----- S2 (L2 中层 y=0, x=-12): 四柱双缸液压压模机 + 齿轮传送带 + 百万层虚影链 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S2);

    const press = reg("s2_press", createPressEngine(M), "machine");
    press.position.set(0, 0, 0);
    s2PressRef = press;
    g.add(press);

    const belt = createGearedConveyor({ length: 7.4, width: 2.5, gearSpacing: 1.55 }, M);
    belt.position.set(2.35, 0, 0);
    g.add(belt);

    const ghostGroup = reg("s2_ghost", new THREE.Group(), "flow");
    const ghostMat = new TokenOverlayMaterial({ semantic: "error", opacity: 0.78, mode: "dashedError" });
    const ringGeo = new THREE.TorusGeometry(0.58, 0.11, 14, 28);
    const rings = [];
    for (let i = 0; i < 18; i++) {
      const r = new THREE.Mesh(ringGeo, ghostMat);
      r.layers.set(1);
      r.rotation.y = i % 2 === 0 ? 0.15 : Math.PI / 2 + 0.15;
      ghostGroup.add(r);
      rings.push(r);
    }
    g.add(ghostGroup);

    const litMil = reg("s2_lit", createLitBlock("1000000", M, 1.0), "core");
    litMil.position.set(5.4, 0.96, 0);
    g.add(litMil);

    g.userData.update = (u) => {
      const grow = eo(prog(u, 0.04, 0.50));
      const crush = eio(prog(u, 0.58, 0.76));
      const pressPulse = prog(u, 0.56, 0.74);
      press.userData.piston.position.y = 3.45 - Math.sin(pressPulse * Math.PI) * 1.25;
      belt.userData.setOffset(u * 4.5);

      ghostMat.opacity = clamp((1 - crush * 0.92) * 0.80 * prog(u, 0.0, 0.10), 0.16, 0.82);
      rings.forEach((r, i) => {
        const iu = clamp(grow * 1.32 - i * 0.045, 0, 1);
        r.visible = iu > 0.02 && crush < 0.96;
        const spread = iu * (1 - crush);
        r.position.set(mix(5.4, 5.4 + i * 0.52, spread), 1.35 + Math.sin(i * 0.35) * 0.08, mix(0, -i * 0.44, spread));
        r.scale.setScalar(Math.max(0.08, iu * (1 - crush * 0.65)));
      });

      const pop = springOut(prog(u, 0.64, 0.86));
      litMil.visible = u >= 0.62;
      litMil.position.set(5.4, 0.96 + (1 - pop) * 0.95, 0);
      litMil.scale.setScalar(0.82 + 0.18 * pop);
    };
    stages.S2 = g;
  }

  // ----- S3 (L2 中层 y=0, x=+2): 精密柯里化 Application 树 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S3);

    const belt = createGearedConveyor({ length: 11.4, width: 2.5, gearSpacing: 1.55 }, M);
    belt.position.set(-5.7, 0, 0);
    g.add(belt);

    const treeWrap = new THREE.Group();
    treeWrap.position.set(0.3, 0.92, 0);
    const outer = reg("s3_outer", createAppBracket(4.2, 1.55, M, 1.0), "core");
    outer.position.set(0, 3.85, 0);
    const inner = reg("s3_inner", createAppBracket(2.8, 1.35, M, 0.92), "core");
    inner.position.set(-2.1, 2.0, 0);
    const cAdd = reg("s3_const", createConstCylinder("Nat.add", M, 0.92), "core");
    cAdd.position.set(-3.5, 0.25, 0);
    const slotL = reg("s3_slot_l", createSocketBay(1.94, 1.42, 1.32, M), "core");
    slotL.position.set(-0.7, 0.25, 0);
    const slotR = reg("s3_slot_r", createSocketBay(1.98, 1.38, 1.48, M), "core");
    slotR.position.set(2.1, 2.0, 0);

    const mini = new THREE.Group();
    mini.position.set(2.1, 2.0, -0.15);
    mini.scale.setScalar(0.24);
    const mApp = createAppBracket(3.2, 1.55, M, 1.0);
    mApp.position.set(0, 1.25, 0);
    const mCyl = createConstCylinder("Nat.mul", M, 0.88);
    mCyl.position.set(-1.6, -0.55, 0);
    const mLit = createLitBlock("4", M, 0.88);
    mLit.position.set(1.6, -0.55, 0);
    mini.add(mApp, mCyl, mLit);

    treeWrap.add(outer, inner, cAdd, slotL, slotR, mini);
    g.add(treeWrap);

    g.userData.update = (u) => {
      outer.scale.setScalar(Math.max(0.01, springOut(prog(u, 0.0, 0.20))));
      inner.scale.setScalar(Math.max(0.01, springOut(prog(u, 0.16, 0.36))));
      cAdd.scale.setScalar(Math.max(0.01, springOut(prog(u, 0.32, 0.50))));
      const sl = Math.max(0.01, springOut(prog(u, 0.44, 0.64)));
      slotL.scale.setScalar(sl);
      slotR.scale.setScalar(sl);
      const miniU = springOut(prog(u, 0.62, 0.86));
      mini.visible = u > 0.60;
      mini.scale.setScalar(0.24 * Math.max(0.01, miniU));
      mini.rotation.y = (u - 0.62) * 0.45;
    };
    stages.S3 = g;
  }

  // ----- S4 (L1 底层内核 y=-11, x=+2): 外形冲突卡锁 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S4);

    const lock = reg("s4_lock", createEqReflVaultLock(M), "machine");
    lock.position.set(0.6, 0, -1.8);
    g.add(lock);

    const tree = reg("s4_tree", new THREE.Group(), "core");
    const oA = createAppBracket(4.2, 1.55, M, 1.0);
    oA.position.set(0, 3.85, 0);
    const iA = createAppBracket(2.8, 1.35, M, 0.92);
    iA.position.set(-2.1, 2.0, 0);
    const cA = createConstCylinder("Nat.add", M, 0.92);
    cA.position.set(-3.5, 0.25, 0);
    const l1 = createLitBlock("1", M, 0.92);
    l1.position.set(-0.7, 0.25, 0);
    const l2 = createLitBlock("1", M, 0.92);
    l2.position.set(2.1, 2.0, 0);
    tree.add(oA, iA, cA, l1, l2);
    tree.scale.setScalar(0.72);
    g.add(tree);

    const lit2 = reg("s4_lit2", createLitBlock("2", M, 1.0), "core");
    g.add(lit2);

    g.userData.update = (u, skinMode) => {
      const push = eio(prog(u, 0.12, 0.46));
      const bounce = eio(prog(u, 0.48, 0.74));
      tree.position.set(-2.4, 1.15, mix(2.4, 0.75, push) + bounce * 1.25);
      lit2.position.set(3.4, 2.55, mix(2.4, -0.55, push));
      lock.userData.lampMat.setSemantic(u >= 0.46 ? "error" : "structureLight", skinMode);
    };
    stages.S4 = g;
  }

  // ----- S5 (L1 底层内核 y=-11, x=-12): whnf 龙门规约 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S5);

    const whnf = reg("s5_gantry", createWhnfPress(M), "machine");
    g.add(whnf);
    reg("s5_rail", whnf.userData.fastRail, "flow");

    const tree = new THREE.Group();
    const oA = createAppBracket(4.2, 1.55, M, 1.0);
    oA.position.set(0, 3.85, 0);
    const iA = createAppBracket(2.8, 1.35, M, 0.92);
    iA.position.set(-2.1, 2.0, 0);
    const cA = createConstCylinder("Nat.add", M, 0.92);
    cA.position.set(-3.5, 0.25, 0);
    const l1 = createLitBlock("1", M, 0.92);
    l1.position.set(-0.7, 0.25, 0);
    const l2 = createLitBlock("1", M, 0.92);
    l2.position.set(2.1, 2.0, 0);
    tree.add(oA, iA, cA, l1, l2);
    tree.scale.setScalar(0.72);
    tree.position.set(0, 1.24, 0);
    g.add(tree);

    const resLit = reg("s5_result", createLitBlock("2", M, 1.0), "core");
    resLit.position.set(0, 2.45, 0);
    g.add(resLit);

    g.userData.update = (u) => {
      const { gantry, dropMast, scanRing, fastRail, fastRailMat } = whnf.userData;
      let gx = 0;
      let ry = -0.96;
      if (u < 0.16) {
        const k = eio(prog(u, 0.04, 0.16));
        gx = mix(0, -1.51, k);
        ry = mix(-0.96, -2.29, k);
      } else if (u < 0.34) {
        const k = eio(prog(u, 0.18, 0.34));
        gx = mix(-1.51, -2.52, k);
        ry = mix(-2.29, -3.48, k);
      } else {
        const k = eio(prog(u, 0.36, 0.56));
        gx = mix(-2.52, 1.51, k);
        ry = mix(-3.48, -2.29, k);
      }
      gantry.position.x = gx;
      scanRing.position.y = ry;
      const mLen = Math.max(0.25, -(ry + 0.76));
      dropMast.scale.y = mLen;
      dropMast.position.y = -mLen * 0.5;
      scanRing.material.opacity = u < 0.62 ? 0.9 : 0.9 * (1 - prog(u, 0.62, 0.72));

      const railOp = eo(prog(u, 0.52, 0.64)) * (1 - prog(u, 0.86, 0.96));
      fastRail.visible = railOp > 0.02;
      fastRailMat.opacity = railOp * 0.62;

      const fold = eio(prog(u, 0.58, 0.82));
      oA.userData.leftArm.rotation.z = fold * 1.15;
      oA.userData.rightArm.rotation.z = -fold * 1.15;
      iA.userData.leftArm.rotation.z = fold * 1.15;
      iA.userData.rightArm.rotation.z = -fold * 1.15;
      const shrink = Math.max(0.01, 1 - eo(prog(u, 0.62, 0.80)));
      oA.scale.setScalar(shrink);
      iA.scale.setScalar(shrink);
      cA.scale.setScalar(shrink);

      const align = eio(prog(u, 0.60, 0.76));
      const fuse = eio(prog(u, 0.72, 0.84));
      l1.position.set(mix(-0.7, -1.6, align) * (1 - fuse), mix(0.25, 2.0, align), 0);
      l2.position.set(mix(2.1, 1.6, align) * (1 - fuse), 2.0, 0);
      const lf = Math.max(0.01, 1 - prog(u, 0.78, 0.84));
      l1.scale.setScalar(lf);
      l2.scale.setScalar(lf);
      tree.visible = u < 0.85;

      const pop = springOut(prog(u, 0.80, 0.96));
      resLit.visible = u >= 0.78;
      resLit.scale.setScalar(0.76 + 0.24 * pop);
    };
    stages.S5 = g;
  }

  // ----- S6 (L1 底层内核 y=-11, x=+2): Eq.refl 金库证毕 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S6);

    const lock = createEqReflVaultLock(M);
    g.add(lock);
    reg("s6_core", lock.userData.coreDrum, "core");
    const pinsCloneMap = new Map();
    reg("s6_pins", lock.userData.pin1, "core", pinsCloneMap);
    tagEntity(lock.userData.pin2, "s6_pins", "core", pinsCloneMap);

    const lKey = reg("s6_left", createLitBlock("2", M, 1.0), "core");
    const rKey = reg("s6_right", createLitBlock("2", M, 1.0), "core");
    rKey.position.set(2.8, 2.55, 1.25);
    g.add(lKey, rKey);

    g.userData.update = (u, skinMode) => {
      const ins = springOut(prog(u, 0.04, 0.28));
      lKey.position.set(-2.8, 2.55, mix(3.4, 1.25, ins));

      const p1 = springOut(prog(u, 0.30, 0.46));
      const p2 = springOut(prog(u, 0.46, 0.62));
      lock.userData.pin1.position.y = mix(4.12, 3.25, p1);
      lock.userData.pin2.position.y = mix(4.12, 3.25, p2);

      const unlock = springOut(prog(u, 0.64, 0.88));
      lock.userData.coreDrum.rotation.z = unlock * (Math.PI / 2);
      const isProof = unlock > 0.05;
      lock.userData.coreMat.setSemantic(isProof ? "proof" : "structure", skinMode);
      lock.userData.lampMat.setSemantic(isProof ? "proof" : "structureLight", skinMode);
    };
    stages.S6 = g;
  }

  // ----- S7 (L2 右翼 y=0, x=+25): CPU 8-BIT ALU -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S7);

    const cpu = createCpuWafer(M);
    cpu.position.set(-0.6, 0, 0);
    const aluCloneMap = new Map();
    reg("s7_alu", cpu.userData.aluGroup, "machine", aluCloneMap);
    cpu.userData.bits.forEach((b) => tagEntity(b, "s7_alu", "flow", aluCloneMap));
    reg("s7_gate", cpu.userData.gateGroup, "machine");
    const fvarCloneMap = new Map();
    reg("s7_fvar", cpu.userData.blockedCrate, "core", fvarCloneMap);
    tagEntity(cpu.userData.trayCrate, "s7_fvar", "core", fvarCloneMap);
    g.add(cpu);

    g.userData.update = (u, skinMode) => {
      const bitU = prog(u, 0.04, 0.48);
      cpu.userData.bits.forEach((b, i) => {
        b.visible = u < 0.50;
        b.position.x = mix(-7.8, 6.8, clamp(bitU * 1.15 - (i % 4) * 0.05));
      });
      const crate = cpu.userData.blockedCrate;
      crate.visible = u >= 0.42;
      if (u < 0.64) {
        const hit = eio(prog(u, 0.42, 0.64));
        crate.position.set(mix(-8.4, -3.15, hit), 0.78, 0);
        crate.rotation.z = 0;
        cpu.userData.warnMat.setSemantic("structure", skinMode);
      } else {
        const rb = springOut(prog(u, 0.64, 0.84));
        crate.position.set(mix(-3.15, -4.95, rb), 0.78, 0);
        crate.rotation.z = rb * 0.14;
        cpu.userData.warnMat.setSemantic("error", skinMode);
      }
    };
    stages.S7 = g;
  }

  // ----- S8 (L1 右翼 y=-11, x=+25): Nat.add 分拣道岔卡死 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S8);

    const sorter = createPrecisionSorter(M);
    if (sorter.children[0]) sorter.children[0].visible = false;
    sorter.userData.sled1.visible = false;
    sorter.userData.sled2.visible = true;
    sorter.userData.ghost0.visible = false;
    sorter.userData.ghost1.visible = false;
    const scanCloneMap = new Map();
    reg("s8_scanner", sorter.userData.readerGroup, "machine", scanCloneMap);
    tagEntity(sorter.userData.scanCone, "s8_scanner", "flow", scanCloneMap);
    reg("s8_fvar", sorter.userData.sled2.userData.rightCargo, "core");
    reg("s8_zero", sorter.userData.zeroBranch, "flow");
    reg("s8_succ", sorter.userData.succBranch, "flow");
    g.add(sorter);

    g.userData.update = (u, skinMode) => {
      const { blades, switchDriveGear, scanConeMat, sigLampMat, sled2 } = sorter.userData;
      const arr = eio(prog(u, 0.02, 0.34));
      sled2.position.set(mix(-9.6, -2.95, arr), 0, 0);
      scanConeMat.setSemantic("error", skinMode);
      if (u < 0.34) {
        blades.rotation.y = 0;
        scanConeMat.opacity = 0;
        sigLampMat.setSemantic("structureLight", skinMode);
      } else if (u < 0.82) {
        scanConeMat.opacity = 0.42;
        const w = prog(u, 0.36, 0.80);
        blades.rotation.y = Math.sin(w * Math.PI * 5) * 0.28 * (1 - w);
        switchDriveGear.rotation.z = -blades.rotation.y * 2.5;
        sigLampMat.setSemantic("error", skinMode);
      } else {
        blades.rotation.y = 0;
        scanConeMat.opacity = 0.38;
        sigLampMat.setSemantic("error", skinMode);
      }
    };
    stages.S8 = g;
  }

  // ----- S9 (L1 右翼 y=-11, x=+25): 数学归纳法双分支 -----
  {
    const g = new THREE.Group();
    g.position.set(...STATION_OFFSETS.S9);

    const sorter = createPrecisionSorter(M);
    if (sorter.children[0]) sorter.children[0].visible = false;
    sorter.userData.sled1.visible = false;
    sorter.userData.sled2.visible = true;
    sorter.userData.sled2.position.set(-2.95, 0, 0);
    const splitMap = new Map();
    reg("s9_split", sorter.userData.blades, "machine", splitMap);
    tagEntity(sorter.userData.switchDriveGear, "s9_split", "machine", splitMap);
    tagEntity(sorter.userData.sled2.userData.rightCargo, "s9_split", "core", splitMap);
    const c0Map = new Map();
    reg("s9_c0", sorter.userData.ghost0, "core", c0Map);
    tagEntity(sorter.userData.zeroBranch, "s9_c0", "flow", c0Map);
    const c1Map = new Map();
    reg("s9_c1", sorter.userData.ghost1, "core", c1Map);
    tagEntity(sorter.userData.succBranch, "s9_c1", "flow", c1Map);
    g.add(sorter);

    const SWITCH_ANGLE = Math.atan(0.34);
    g.userData.update = (u, skinMode) => {
      const { scanConeMat, sigLampMat, ghost0, ghost1 } = sorter.userData;
      scanConeMat.setSemantic("error", skinMode);
      scanConeMat.opacity = 0.32;
      sigLampMat.setSemantic("error", skinMode);
      const gU = eio(prog(u, 0.08, 0.88));
      const gx = mix(3.2, 11.4, gU);
      ghost0.visible = u >= 0.06;
      ghost1.visible = u >= 0.06;
      ghost0.position.set(gx, 0.95, -gx * 0.34);
      ghost0.rotation.y = SWITCH_ANGLE;
      ghost1.position.set(gx, 0.95, gx * 0.34);
      ghost1.rotation.y = -SWITCH_ANGLE;
    };
    stages.S9 = g;
  }

  // 隔离每个工位里未打 entityId 标签的底板/传送带/辅件材质，彻底杜绝高亮与压暗串色！
  Object.values(stages).forEach((st) => {
    const bgMap = new Map();
    st.traverse((c) => {
      if (!c.isMesh || !c.material || c.userData.entityId) return;
      const isolate = (mat) => {
        if (!mat?.isTokenSurfaceMaterial && !mat?.isTokenOverlayMaterial) return mat;
        if (!sharedMats.has(mat)) return mat;
        if (!bgMap.has(mat)) bgMap.set(mat, mat.clone());
        return bgMap.get(mat);
      };
      c.material = Array.isArray(c.material) ? c.material.map(isolate) : isolate(c.material);
    });
  });

  return { stages, anchors };
}

/* =====================================================================
   核心控制器：三层竖向塔楼全景 + 受控焦点飞行 + 正交蓝图 + 代码变换 + 双语
   ===================================================================== */
export function createInstrumentController({
  canvas,
  viewportEl,
  leaderSvgEl,
  overviewPinsEl,
  morphLayerEl,
  onChapterChange,
  onProgressChange,
  onViewModeChange,
  onEntityFocusChange,
}) {
  const lineRenderer = new MultiModeLineRenderer(canvas);
  const scene = new THREE.Scene();

  const deckMat = createTokenDeckMaterial();
  const M = makeRichTokenMaterials();

  const { arch, flowLines } = buildThreeTierArchitecture(M, deckMat);
  convertGroupToToken(arch);
  {
    const sharedSet = new Set(Object.values(M));
    const archMap = new Map();
    arch.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const iso = (mat) => {
        if (!mat?.isTokenSurfaceMaterial || !sharedSet.has(mat)) return mat;
        if (!archMap.has(mat)) archMap.set(mat, mat.clone());
        return archMap.get(mat);
      };
      c.material = Array.isArray(c.material) ? c.material.map(iso) : iso(c.material);
    });
  }
  scene.add(arch, flowLines);

  const { stages, anchors } = buildStages(M);
  Object.values(stages).forEach((s) => {
    convertGroupToToken(s);
    scene.add(s);
  });

  const perspCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.2, 280);
  const orthoCam = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, -80, 280);

  let chapterIdx = 0;
  let viewMode = "story";
  let themeMode = "dark";
  let lang = "zh";
  let playing = true;
  let localTime = 0;
  let codeMorph = 0;
  let hoveredEntityId = null;
  let pinnedEntityId = null;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let lastViewportCam = perspCam;

  function activeEntityId() {
    return hoveredEntityId || pinnedEntityId;
  }

  const tiltTarget = { x: 0, y: 0 };
  const tiltCurr = { x: 0, y: 0 };

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  let orthoFrustum = 7.4;
  let desiredFrustum = 7.4;

  let morphNodes = [];
  let pinEls = [];
  const tmpV = new THREE.Vector3();
  const occSlots = [
    new THREE.Vector4(-12, 1.4, 0, 2.6),
    new THREE.Vector4(2, 1.4, 0, 2.2),
    new THREE.Vector4(-12, -9.6, 0, 2.6),
    new THREE.Vector4(2, -9.6, 0, 2.8),
    new THREE.Vector4(25, 1.2, 0, 2.6),
    new THREE.Vector4(25, -9.8, 0, 2.2),
  ];

  function activeChapter() {
    return CHAPTERS[chapterIdx];
  }

  function tStr(val) {
    if (val && typeof val === "object") return val[lang] ?? val.zh ?? val.en ?? "";
    return val ?? "";
  }

  function syncStationVisibility() {
    const ch = activeChapter();
    const isCode = viewMode === "code" && codeMorph > 0.55;

    Object.entries(stages).forEach(([id, st]) => {
      if (isCode) {
        st.visible = id === ch.id;
      } else {
        if (id === "S4") st.visible = ch.id === "S4";
        else if (id === "S6") st.visible = ch.id !== "S4";
        else if (id === "S8") st.visible = ch.id === "S8";
        else if (id === "S9") st.visible = ch.id !== "S8";
        else st.visible = true;
      }
      if (id !== ch.id) st.scale.set(1, 1, 1);
    });
  }

  function rebuildOverviewPins() {
    overviewPinsEl.innerHTML = "";
    pinEls = OVERVIEW_PINS.map((pin) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ov-pin sem-${pin.semantic}`;
      btn.innerHTML = `<span class="ov-dot"></span><span class="ov-txt">${pin[lang]}</span>`;
      btn.addEventListener("click", () => {
        setChapter(pin.chapterIdx);
        setViewMode("story");
        onViewModeChange?.("story");
      });
      overviewPinsEl.appendChild(btn);
      return { pin, el: btn };
    });
  }

  function rebuildCodeMorphDOM() {
    const ch = activeChapter();
    morphLayerEl.innerHTML = "";
    morphNodes = [];

    const stageBox = document.createElement("div");
    stageBox.className = "morph-dock";

    const cap = document.createElement("div");
    cap.className = "morph-caption";
    cap.textContent = tStr(ch.codeTransform.caption);
    stageBox.appendChild(cap);

    const row = document.createElement("div");
    row.className = "morph-row";
    stageBox.appendChild(row);
    morphLayerEl.appendChild(stageBox);

    ch.codeTransform.tokens.forEach((tok) => {
      const slot = document.createElement("div");
      slot.className = "morph-slot";
      slot.textContent = tok.text;
      row.appendChild(slot);

      const pill = document.createElement("div");
      pill.className = `morph-pill sem-${tok.semantic}${tok.dashed ? " is-dashed" : ""}`;
      pill.textContent = tok.text;
      pill.dataset.entityId = tok.entityId;
      pill.addEventListener("mouseenter", () => setHoveredEntity(tok.entityId));
      pill.addEventListener("mouseleave", () => setHoveredEntity(null));
      morphLayerEl.appendChild(pill);

      morphNodes.push({ tok, slot, pill });
    });
  }

  function applyEntityHighlights() {
    const ch = activeChapter();
    const focusId = activeEntityId();

    arch.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        if (!m.isTokenSurfaceMaterial) return;
        m.setFocusState(0.0, focusId && viewMode !== "overview" ? 0.58 : 0.0);
      });
    });

    Object.entries(stages).forEach(([id, st]) => {
      const isActiveStation = id === ch.id;
      st.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m.isTokenSurfaceMaterial && !m.isTokenOverlayMaterial) return;
          if (viewMode === "overview") {
            m.setFocusState(isActiveStation ? 0.25 : 0.0, isActiveStation ? 0.0 : 0.14);
          } else if (focusId) {
            const match = isActiveStation && o.userData.entityId === focusId;
            m.setFocusState(match ? 1.0 : 0.0, match ? 0.0 : 0.82);
          } else {
            m.setFocusState(0.0, isActiveStation ? 0.0 : 0.44);
          }
        });
      });
    });
  }

  function projectToViewport(worldPos, cam) {
    const w = viewportEl.clientWidth || 1;
    const h = viewportEl.clientHeight || 1;
    tmpV.copy(worldPos).project(cam);
    return {
      x: (tmpV.x * 0.5 + 0.5) * w,
      y: (-tmpV.y * 0.5 + 0.5) * h,
      inFront: tmpV.z >= -1 && tmpV.z <= 1,
    };
  }

  function getEntityWorldCenter(entityId) {
    const obj = anchors[entityId];
    if (!obj) return new THREE.Vector3(0, 1.5, 0);
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) {
      const v = new THREE.Vector3();
      obj.getWorldPosition(v);
      return v;
    }
    const center = new THREE.Vector3();
    box.getCenter(center);
    return center;
  }

  function isObjectVisible(obj) {
    let p = obj;
    while (p) {
      if (!p.visible) return false;
      p = p.parent;
    }
    return true;
  }

  function updateOverviewPins(cam) {
    const show = viewMode === "overview";
    overviewPinsEl.style.display = show ? "block" : "none";
    overviewPinsEl.style.opacity = show ? "1" : "0";
    overviewPinsEl.style.pointerEvents = show ? "auto" : "none";
    if (!show) return;

    const activeId = activeChapter().id;
    pinEls.forEach(({ pin, el }) => {
      const pt = projectToViewport(new THREE.Vector3(...pin.pos), cam);
      if (!pt.inFront) {
        el.style.display = "none";
        return;
      }
      el.style.display = "inline-flex";
      el.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px) translate(-50%, -100%)`;
      const isCur =
        pin.chapterIdx === chapterIdx ||
        (pin.chapterIdx === 5 && activeId === "S4") ||
        (pin.chapterIdx === 7 && activeId === "S9");
      el.classList.toggle("is-current", isCur);
    });
  }

  function projectEntityScreenBox(entityId, cam, w, h) {
    const obj = anchors[entityId];
    if (!obj || !isObjectVisible(obj)) return null;
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return null;
    const min = box.min;
    const max = box.max;
    const corners = [
      new THREE.Vector3(min.x, min.y, min.z),
      new THREE.Vector3(min.x, min.y, max.z),
      new THREE.Vector3(min.x, max.y, min.z),
      new THREE.Vector3(min.x, max.y, max.z),
      new THREE.Vector3(max.x, min.y, min.z),
      new THREE.Vector3(max.x, min.y, max.z),
      new THREE.Vector3(max.x, max.y, min.z),
      new THREE.Vector3(max.x, max.y, max.z),
    ];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let valid = 0;
    for (const c of corners) {
      const p = projectToViewport(c, cam);
      if (!p.inFront) continue;
      valid++;
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    if (!valid) return null;
    const pad = 10;
    return {
      x1: clamp(minX - pad, 14, w - 14),
      y1: clamp(minY - pad, 14, h - 14),
      x2: clamp(maxX + pad, 14, w - 14),
      y2: clamp(maxY + pad, 14, h - 14),
    };
  }

  function renderLeaders(cam) {
    const ch = activeChapter();
    const w = viewportEl.clientWidth || 1;
    const h = viewportEl.clientHeight || 1;
    leaderSvgEl.setAttribute("viewBox", `0 0 ${w} ${h}`);

    if (viewMode === "overview" || codeMorph > 0.35) {
      leaderSvgEl.innerHTML = "";
      return;
    }

    const focusId = activeEntityId();
    const items = focusId
      ? (() => {
          const ent = ch.entities.find((e) => e.id === focusId);
          return ent ? [{ entityId: ent.id, text: `${tStr(ent.label)} · ${ent.exprText}`, semantic: ent.semantic, side: "right", dy: -28, focused: true }] : ch.leaders;
        })()
      : ch.leaders;

    const fade = 1 - clamp(codeMorph / 0.35, 0, 1);
    const ns = "http://www.w3.org/2000/svg";
    leaderSvgEl.innerHTML = "";

    items.forEach((item) => {
      const obj = anchors[item.entityId];
      if (!obj || !isObjectVisible(obj)) return;
      const wp = getEntityWorldCenter(item.entityId);
      const pt = projectToViewport(wp, cam);
      if (!pt.inFront) return;

      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", `cad-leader sem-${item.semantic}${item.focused ? " is-focused" : ""}`);
      g.setAttribute("opacity", fade.toFixed(2));

      // 焦点联动时在 3D 目标外框绘制 4 角 1.4px CAD 精密对焦括号
      if (item.focused) {
        const sb = projectEntityScreenBox(item.entityId, cam, w, h);
        if (sb && sb.x2 - sb.x1 > 12 && sb.y2 - sb.y1 > 12) {
          const leg = Math.min(16, Math.max(8, Math.min(sb.x2 - sb.x1, sb.y2 - sb.y1) * 0.24));
          const corners = [
            `M${sb.x1.toFixed(1)},${(sb.y1 + leg).toFixed(1)} L${sb.x1.toFixed(1)},${sb.y1.toFixed(1)} L${(sb.x1 + leg).toFixed(1)},${sb.y1.toFixed(1)}`,
            `M${(sb.x2 - leg).toFixed(1)},${sb.y1.toFixed(1)} L${sb.x2.toFixed(1)},${sb.y1.toFixed(1)} L${sb.x2.toFixed(1)},${(sb.y1 + leg).toFixed(1)}`,
            `M${sb.x1.toFixed(1)},${(sb.y2 - leg).toFixed(1)} L${sb.x1.toFixed(1)},${sb.y2.toFixed(1)} L${(sb.x1 + leg).toFixed(1)},${sb.y2.toFixed(1)}`,
            `M${(sb.x2 - leg).toFixed(1)},${sb.y2.toFixed(1)} L${sb.x2.toFixed(1)},${sb.y2.toFixed(1)} L${sb.x2.toFixed(1)},${(sb.y2 - leg).toFixed(1)}`,
          ];
          const bp = document.createElementNS(ns, "path");
          bp.setAttribute("class", "cad-bracket");
          bp.setAttribute("d", corners.join(" "));
          bp.setAttribute("fill", "none");
          bp.setAttribute("stroke-width", "1.6");
          if (item.semantic === "error") bp.setAttribute("stroke-dasharray", "4 2.5");
          g.appendChild(bp);
        }
      }

      const labelText = tStr(item.text);
      const textLen = Math.min(310, Math.max(132, labelText.length * 8.4));
      let dir = item.side === "left" ? -1 : 1;
      if (dir > 0 && pt.x + 42 + textLen > w - 24) dir = -1;
      if (dir < 0 && pt.x - 42 - textLen < 24) dir = 1;

      const ax = clamp(pt.x, 36, w - 36);
      const ay = clamp(pt.y, 36, h - 36);
      const ex = clamp(ax + dir * 42, 48, w - 48);
      const ey = clamp(ay + (item.dy ?? -24), 36, h - 36);
      const tx = clamp(ex + dir * textLen, 20, w - 20);

      const poly = document.createElementNS(ns, "polyline");
      poly.setAttribute("points", `${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${tx.toFixed(1)},${ey.toFixed(1)}`);
      poly.setAttribute("fill", "none");
      poly.setAttribute("stroke-width", item.focused ? "1.6" : "1.2");
      if (item.semantic === "error") poly.setAttribute("stroke-dasharray", "4 3");

      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("cx", ax.toFixed(1));
      dot.setAttribute("cy", ay.toFixed(1));
      dot.setAttribute("r", item.focused ? "4.0" : "3.2");

      const txt = document.createElementNS(ns, "text");
      txt.setAttribute("x", (dir > 0 ? ex + 6 : ex - 6).toFixed(1));
      txt.setAttribute("y", (ey - 7).toFixed(1));
      txt.setAttribute("text-anchor", dir > 0 ? "start" : "end");
      txt.textContent = labelText;

      g.append(poly, dot, txt);
      leaderSvgEl.appendChild(g);
    });
  }

  function updateCodeMorphOverlay(cam) {
    const vpRect = viewportEl.getBoundingClientRect();
    const op = clamp((codeMorph - 0.12) / 0.55, 0, 1);
    morphLayerEl.style.opacity = op.toFixed(3);
    morphLayerEl.style.pointerEvents = codeMorph > 0.65 ? "auto" : "none";
    if (op <= 0.01) return;

    const ease = eio(codeMorph);
    morphNodes.forEach(({ tok, slot, pill }) => {
      const sRect = slot.getBoundingClientRect();
      const targetX = sRect.left - vpRect.left + sRect.width * 0.5;
      const targetY = sRect.top - vpRect.top + sRect.height * 0.5;

      const wp = getEntityWorldCenter(tok.entityId);
      const start = projectToViewport(wp, cam);

      const x = mix(start.x, targetX, ease);
      const y = mix(start.y, targetY, ease);
      const sc = mix(0.76, 1.0, ease);

      pill.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      pill.classList.toggle("is-hot", activeEntityId() === tok.entityId);
    });
  }

  function getStationWorldCam(ch, mode) {
    if (mode === "overview") {
      return { pos: OVERVIEW_CAMERA.pos, look: OVERVIEW_CAMERA.look, fov: OVERVIEW_CAMERA.fov };
    }
    const off = STATION_OFFSETS[ch.id] || [0, 0, 0];
    const base = mode === "ortho" ? ch.camOrtho : ch.camStory;
    if (mode === "code") {
      return {
        pos: [off[0] + ch.camStory.look[0], off[1] + ch.camStory.look[1] + 0.15, off[2] + 14.5],
        look: [off[0] + ch.camStory.look[0], off[1] + ch.camStory.look[1], off[2]],
        fov: ch.camStory.fov || 35,
      };
    }
    return {
      pos: [off[0] + base.pos[0], off[1] + base.pos[1], off[2] + base.pos[2]],
      look: [off[0] + base.look[0], off[1] + base.look[1], off[2] + base.look[2]],
      fov: base.fov || 35,
      zoom: base.zoom || 1,
    };
  }

  function setChapter(idx, { snap = false } = {}) {
    chapterIdx = clamp(Math.round(idx), 0, CHAPTERS.length - 1);
    localTime = 0;
    hoveredEntityId = null;
    pinnedEntityId = null;
    syncStationVisibility();

    if (snap) {
      const c = getStationWorldCam(activeChapter(), viewMode);
      camPos.set(...c.pos);
      camLook.set(...c.look);
    }

    rebuildCodeMorphDOM();
    applyEntityHighlights();
    onEntityFocusChange?.(null, { hoveredId: null, pinnedId: null });
    onChapterChange?.(activeChapter(), chapterIdx);
  }

  function setViewMode(mode, { instant = false } = {}) {
    viewMode = mode;
    if (instant) {
      codeMorph = mode === "code" ? 1 : 0;
      const c = getStationWorldCam(activeChapter(), viewMode);
      camPos.set(...c.pos);
      camLook.set(...c.look);
    }
    syncStationVisibility();
    applyEntityHighlights();
    onViewModeChange?.(mode);
  }

  function setThemeMode(mode) {
    themeMode = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", themeMode === "light" ? "paper" : "dark");
    lineRenderer.setMode(themeMode, scene);
  }

  function setLang(nextLang) {
    lang = nextLang === "en" ? "en" : "zh";
    rebuildOverviewPins();
    rebuildCodeMorphDOM();
  }

  function notifyFocus() {
    applyEntityHighlights();
    onEntityFocusChange?.(activeEntityId(), { hoveredId: hoveredEntityId, pinnedId: pinnedEntityId });
  }

  function ensureEntityVisible(id) {
    const ch = activeChapter();
    const ent = ch.entities.find((e) => e.id === id);
    const obj = anchors[id];
    if (!ent || ent.focusU == null) return;
    if (!obj || !isObjectVisible(obj)) {
      playing = false;
      localTime = clamp(ent.focusU, 0, 1) * ch.duration;
      onProgressChange?.(localTime / ch.duration);
    }
  }

  function setHoveredEntity(id) {
    const next = id || null;
    if (hoveredEntityId === next) return;
    hoveredEntityId = next;
    if (next) ensureEntityVisible(next);
    notifyFocus();
  }

  function setPinnedEntity(id) {
    const next = id || null;
    pinnedEntityId = next;
    if (next) {
      const ch = activeChapter();
      const ent = ch.entities.find((e) => e.id === next);
      if (ent && ent.focusU != null) {
        playing = false;
        localTime = clamp(ent.focusU, 0, 1) * ch.duration;
        onProgressChange?.(localTime / ch.duration);
      }
    }
    notifyFocus();
  }

  function togglePinnedEntity(id) {
    if (!id) {
      setPinnedEntity(null);
      return;
    }
    setPinnedEntity(pinnedEntityId === id ? null : id);
  }

  function pickEntityAtClientPoint(clientX, clientY) {
    if (viewMode === "overview" || viewMode === "code") return null;
    const r = viewportEl.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    pointerNdc.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointerNdc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, lastViewportCam);
    const ch = activeChapter();
    const validIds = new Set(ch.entities.map((e) => e.id));
    const hits = raycaster.intersectObjects(stages[ch.id].children, true);
    for (const h of hits) {
      let cur = h.object;
      while (cur) {
        if (cur.userData?.entityId && validIds.has(cur.userData.entityId)) {
          return cur.userData.entityId;
        }
        cur = cur.parent;
      }
    }
    return null;
  }

  viewportEl.addEventListener("pointermove", (e) => {
    const r = viewportEl.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    const ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    tiltTarget.x = clamp(nx, -1, 1) * 0.12;
    tiltTarget.y = clamp(ny, -1, 1) * 0.08;

    const hitId = pickEntityAtClientPoint(e.clientX, e.clientY);
    viewportEl.style.cursor = hitId ? "pointer" : "";
    if (hitId !== hoveredEntityId) {
      hoveredEntityId = hitId;
      notifyFocus();
    }
  });
  viewportEl.addEventListener("pointerleave", () => {
    tiltTarget.x = 0;
    tiltTarget.y = 0;
    viewportEl.style.cursor = "";
    if (hoveredEntityId) {
      hoveredEntityId = null;
      notifyFocus();
    }
  });
  viewportEl.addEventListener("click", (e) => {
    if (viewMode === "overview" || viewMode === "code") return;
    const hitId = pickEntityAtClientPoint(e.clientX, e.clientY);
    if (hitId) togglePinnedEntity(hitId);
    else if (pinnedEntityId) setPinnedEntity(null);
  });

  function setPlaying(p) {
    playing = !!p;
  }

  function setProgress(u) {
    localTime = clamp(u, 0, 1) * activeChapter().duration;
  }

  const REST_POSE = { S1: 0.02, S2: 0.90, S3: 0.90, S4: 0.65, S5: 0.44, S6: 0.92, S7: 0.72, S8: 0.65, S9: 0.78 };

  function step(dt, instant = false) {
    const ch = activeChapter();
    if (playing && !instant && viewMode !== "overview") {
      localTime += dt;
      if (localTime > ch.duration) localTime = ch.duration;
    }
    const u = clamp(localTime / ch.duration, 0, 1);
    onProgressChange?.(u);

    Object.entries(stages).forEach(([id, st]) => {
      if (!st.visible) return;
      const su = id === ch.id && viewMode !== "overview" ? u : REST_POSE[id] ?? 0.75;
      st.userData.update(su, themeMode);
    });

    const targetMorph = viewMode === "code" ? 1 : 0;
    codeMorph = instant ? targetMorph : mix(codeMorph, targetMorph, Math.min(1, dt * 6.5));
    syncStationVisibility();

    const activeSt = stages[ch.id];
    const zScale = mix(1.0, 0.04, eio(codeMorph));
    activeSt.scale.set(1.0, 1.0, zScale);
    tokenGlobals.uMorphGhost.value = eio(codeMorph);
    arch.visible = codeMorph < 0.55;
    flowLines.visible = codeMorph < 0.45;

    const isOv = viewMode === "overview";
    tokenGlobals.uFogNear.value = isOv ? 75.0 : 28.0;
    tokenGlobals.uFogFar.value = isOv ? 175.0 : 84.0;
    const off = STATION_OFFSETS[ch.id] || [0, 0, 0];
    tokenGlobals.uGridCenter.value.set(isOv ? 6.0 : off[0], isOv ? 0.0 : off[2]);

    const damp = instant ? 1 : Math.min(1, dt * 5.2);
    tiltCurr.x = instant ? 0 : mix(tiltCurr.x, viewMode === "code" ? 0 : tiltTarget.x, Math.min(1, dt * 6));
    tiltCurr.y = instant ? 0 : mix(tiltCurr.y, viewMode === "code" ? 0 : tiltTarget.y, Math.min(1, dt * 6));

    const cfg = getStationWorldCam(ch, viewMode);
    const tiltMul = isOv ? 10.0 : 6.2;
    desiredPos.set(cfg.pos[0] + tiltCurr.x * tiltMul, cfg.pos[1] - tiltCurr.y * (isOv ? 4.5 : 3.2), cfg.pos[2]);
    desiredLook.set(...cfg.look);
    camPos.lerp(desiredPos, damp);
    camLook.lerp(desiredLook, damp);

    const w = viewportEl.clientWidth || 1280;
    const h = viewportEl.clientHeight || 720;
    lineRenderer.resize(w, h);
    const aspect = w / Math.max(1, h);

    const activeCam = viewMode === "ortho" ? orthoCam : perspCam;
    lastViewportCam = activeCam;
    if (viewMode === "ortho") {
      desiredFrustum = 6.6 / (cfg.zoom || 1);
      orthoFrustum = instant ? desiredFrustum : mix(orthoFrustum, desiredFrustum, damp);
      orthoCam.left = -orthoFrustum * aspect;
      orthoCam.right = orthoFrustum * aspect;
      orthoCam.top = orthoFrustum;
      orthoCam.bottom = -orthoFrustum;
      orthoCam.position.copy(camPos);
      orthoCam.lookAt(camLook);
      orthoCam.updateProjectionMatrix();
      orthoCam.updateMatrixWorld();
    } else {
      perspCam.aspect = aspect;
      perspCam.fov = cfg.fov || 36;
      perspCam.position.copy(camPos);
      perspCam.lookAt(camLook);
      perspCam.updateProjectionMatrix();
      perspCam.updateMatrixWorld();
    }

    lineRenderer.setOccluders(occSlots, occSlots.length);
    lineRenderer.render(scene, activeCam);
    renderLeaders(activeCam);
    updateOverviewPins(activeCam);
    updateCodeMorphOverlay(activeCam);
  }

  rebuildOverviewPins();
  setChapter(0, { snap: true });
  setThemeMode("dark");

  let lastTs = performance.now();
  let rafId = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    step(dt, false);
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  return {
    setChapter,
    setViewMode,
    setThemeMode,
    setLang,
    setHoveredEntity,
    setPinnedEntity,
    togglePinnedEntity,
    setPlaying,
    setProgress,
    renderInstant: () => step(0, true),
    getState: () => ({
      chapterIdx,
      viewMode,
      themeMode,
      lang,
      playing,
      progress: localTime / activeChapter().duration,
      hoveredEntityId,
      pinnedEntityId,
      activeEntityId: activeEntityId(),
    }),
    dispose: () => cancelAnimationFrame(rafId),
  };
}

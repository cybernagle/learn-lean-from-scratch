import * as THREE from "../vendor/three.module.js";
import { RoundedBoxGeometry } from "../vendor/RoundedBoxGeometry.js";
const PipelineMaterial = THREE.MeshStandardMaterial;
const makeTexturedPipelineMaterial = (tex) => new THREE.MeshStandardMaterial({ map: tex });
import {
  UI_TOKENS,
  UI_TOKEN_CSS,
  makeTokenDynMat,
  makeTokenSelfLitMat,
  makeTokenPlateMat,
  TokenOverlayMaterial,
  attachTokenEdges,
} from "./token-renderer.mjs";

export const COLORS = {
  bg: UI_TOKENS.bgCanvas,
  graphite: UI_TOKENS.bgDeep,
  castIron: UI_TOKENS.bgDeep,
  gunmetal: UI_TOKENS.bgSurface,
  titanium: UI_TOKENS.bgElevated,
  constBlue: UI_TOKENS.accentConst,
  okGreen: UI_TOKENS.accentLambda,
  appOrange: UI_TOKENS.accentApp,
  errRed: UI_TOKENS.accentError,
  proofGold: UI_TOKENS.accentProof,
  fvarIvory: UI_TOKENS.paperSurface,
};

/** Material helpers that seamlessly emit TokenSurfaceMaterial / PipelineMaterial / MeshStandardMaterial */
function isTokenM(M) {
  return !!(M && M.gunmetal && M.gunmetal.isTokenMaterial);
}

function isPipeM(M) {
  return !!(M && M.gunmetal && M.gunmetal.isPipelineMaterial);
}

export function makeDynMat(M, { color = UI_TOKENS.bgSurface, roughness = 0.38, metalness = 0.2, emissive = 0x000000, emissiveIntensity = 0, transparent = false, opacity = 1, side = THREE.FrontSide, depthWrite = true, mode = "ghostBlock" } = {}) {
  if (isTokenM(M)) {
    return makeTokenDynMat({ color, emissive, emissiveIntensity, transparent, opacity, side, mode });
  }
  if (isPipeM(M)) {
    return new PipelineMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
      transparent,
      opacity,
      side,
      depthWrite,
    });
  }
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity, transparent, opacity, side, depthWrite });
}

export function makeSelfLitMat(M, { color = UI_TOKENS.accentConst, opacity = 0.0, side = THREE.DoubleSide, mode = "scan" } = {}) {
  if (isTokenM(M)) {
    return makeTokenSelfLitMat({ color, opacity, side, mode });
  }
  if (isPipeM(M)) {
    return new PipelineMaterial({
      color,
      roughness: 0.4,
      metalness: 0.0,
      emissive: color,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity,
      side,
      depthWrite: false,
      surface: /* glsl */ `
void surface(inout Surface s) {
  s.emissive = baseColor * 0.95;
  s.albedo = baseColor * 0.35;
  s.specular = 0.0;
}`,
    });
  }
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side, depthWrite: false });
}

export function makePlateMat(M, tex, { roughness = 0.38, metalness = 0.14, clearcoat = 0.25, edgeColor = UI_TOKENS.borderCrisp, edgeWeight = 0.72 } = {}) {
  if (isTokenM(M)) {
    return makeTokenPlateMat(tex, { edgeColor, edgeWeight });
  }
  if (isPipeM(M)) {
    return makeTexturedPipelineMaterial(tex, { roughness, metalness, clearcoat });
  }
  return new THREE.MeshStandardMaterial({ map: tex, roughness, metalness });
}

/* ---------- 确定性伪随机（杜绝 Math.random） ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- 工作室 PMREM 软箱环境（3800K 暖主灯带 + 7500K 冷轮廓灯带，无辉光） ---------- */
export function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x171a21);

  // 左上方暖白长条软箱（扫出所有倒角棱边的暖高光！）
  const warmKey = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff1dc, side: THREE.DoubleSide }),
  );
  warmKey.position.set(-10, 13, 10);
  warmKey.lookAt(0, 0, 0);
  envScene.add(warmKey);

  // 顶部细窄高光带（专门给水平倒角扫出锐利金属亮线）
  const topBlade = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 5),
    new THREE.MeshBasicMaterial({ color: 0xe9eff8, side: THREE.DoubleSide }),
  );
  topBlade.position.set(0, 15, 2);
  topBlade.rotation.x = Math.PI / 2;
  envScene.add(topBlade);

  // 右后方冷钢蓝轮廓软箱
  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 12),
    new THREE.MeshBasicMaterial({ color: 0xa4c8f6, side: THREE.DoubleSide }),
  );
  coolRim.position.set(13, 6, -12);
  coolRim.lookAt(0, 0, 0);
  envScene.add(coolRim);

  // 左侧微弱冷灰反光板（避免金属暗部死黑）
  const sideFill = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 16),
    new THREE.MeshBasicMaterial({ color: 0x5c6679, side: THREE.DoubleSide }),
  );
  sideFill.position.set(-16, 4, -2);
  sideFill.lookAt(0, 0, 0);
  envScene.add(sideFill);

  // 地面反光板（给金属件一个来自下方的暗部底色，避免暗面死黑）
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshBasicMaterial({ color: 0x2a2e38, side: THREE.DoubleSide }),
  );
  floorBounce.position.y = -12;
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

/* ---------- 程序化 PBR 表面微纹理（喷砂颗粒 + 拉丝金属，全确定性） ---------- */
function createCanvasTex(w, h, drawFn, isColor = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

let _grainTex = null;
let _brushedTex = null;

export function getAnodizedGrainTex() {
  if (_grainTex) return _grainTex;
  const rand = mulberry32(4201);
  _grainTex = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.floor(110 + rand() * 54);
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    false,
  );
  _grainTex.wrapS = THREE.RepeatWrapping;
  _grainTex.wrapT = THREE.RepeatWrapping;
  _grainTex.repeat.set(3, 3);
  return _grainTex;
}

export function getBrushedMetalTex() {
  if (_brushedTex) return _brushedTex;
  const rand = mulberry32(9081);
  _brushedTex = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const v = Math.floor(96 + rand() * 68);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, w, 1);
      }
      for (let k = 0; k < 220; k++) {
        const y = Math.floor(rand() * h);
        const x = Math.floor(rand() * w);
        const len = 30 + Math.floor(rand() * 140);
        const v = rand() > 0.5 ? 195 : 65;
        ctx.fillStyle = `rgba(${v},${v},${v},0.32)`;
        ctx.fillRect(x, y, len, 1);
      }
    },
    false,
  );
  _brushedTex.wrapS = THREE.RepeatWrapping;
  _brushedTex.wrapT = THREE.RepeatWrapping;
  _brushedTex.repeat.set(2, 2);
  return _brushedTex;
}

/* ---------- 演进后的 3D 克制 PBR 材质库（85% 中性金属 + 15% 阳极氧化/黄铜功能件） ---------- */
export function makeMaterials() {
  const grain = getAnodizedGrainTex();
  const brushed = getBrushedMetalTex();
  return {
    castIron: new THREE.MeshStandardMaterial({
      color: COLORS.castIron,
      roughness: 0.66,
      metalness: 0.16,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.015,
    }),
    gunmetal: new THREE.MeshStandardMaterial({
      color: COLORS.gunmetal,
      roughness: 0.56,
      metalness: 0.2,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.012,
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: COLORS.titanium,
      roughness: 0.48,
      metalness: 0.32,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.016,
    }),
    chromeRod: new THREE.MeshStandardMaterial({
      color: 0x9aa4b8,
      roughness: 0.34,
      metalness: 0.86,
      bumpMap: brushed,
      bumpScale: 0.008,
    }),
    darkRecess: new THREE.MeshStandardMaterial({
      color: 0x0c0e13,
      roughness: 0.78,
      metalness: 0.2,
    }),
    anodizedBlue: new THREE.MeshStandardMaterial({
      color: COLORS.constBlue,
      roughness: 0.5,
      metalness: 0.22,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.01,
    }),
    anodizedOrange: new THREE.MeshStandardMaterial({
      color: COLORS.appOrange,
      roughness: 0.5,
      metalness: 0.24,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.012,
    }),
    anodizedGreen: new THREE.MeshStandardMaterial({
      color: COLORS.okGreen,
      roughness: 0.5,
      metalness: 0.22,
      roughnessMap: grain,
    }),
    anodizedRed: new THREE.MeshStandardMaterial({
      color: COLORS.errRed,
      roughness: 0.5,
      metalness: 0.22,
      roughnessMap: grain,
    }),
    brushedBrass: new THREE.MeshStandardMaterial({
      color: COLORS.proofGold,
      roughness: 0.36,
      metalness: 0.84,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.018,
    }),
    ceramicIvory: new THREE.MeshStandardMaterial({
      color: COLORS.fvarIvory,
      roughness: 0.58,
      metalness: 0.05,
      roughnessMap: grain,
      bumpMap: grain,
      bumpScale: 0.008,
    }),
  };
}

/* ---------- 微机械细节件：六角沉头螺钉（保留给未改旧件） ---------- */
const _boltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.06, 6);
function addBolt(parent, x, y, z, mat, rotX = Math.PI / 2) {
  const b = new THREE.Mesh(_boltGeo, mat);
  b.position.set(x, y, z);
  b.rotation.x = rotX;
  parent.add(b);
}

/* =====================================================================
   v3 通用工业结构件库（三级尺寸统一：法兰/轴套/角撑/支脚/液压缸/滑道）
   - Tier 3 统一紧固件：六角螺栓头 r=0.055 h=0.055 + 垫片 r=0.075 h=0.018
   - Tier 2 统一连接件：法兰/角撑/支脚厚 0.16，溜槽壁 0.15
   ===================================================================== */
const _hexHeadGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.055, 6);
const _washerGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.018, 16);

/** 统一规格六角螺栓 + 垫片：基面紧贴 (x,y,z)，朝 axis * sign 方向凸出 */
export function addHexBolt(parent, x, y, z, M, axis = "y", sign = 1) {
  const bg = new THREE.Group();
  const washer = new THREE.Mesh(_washerGeo, M.titanium);
  washer.position.y = 0.009;
  const head = new THREE.Mesh(_hexHeadGeo, M.chromeRod);
  head.position.y = 0.018 + 0.0275;
  head.castShadow = true;
  bg.add(washer, head);
  bg.position.set(x, y, z);
  if (axis === "y") {
    if (sign < 0) bg.rotation.x = Math.PI;
  } else if (axis === "z") {
    bg.rotation.x = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
  } else if (axis === "x") {
    bg.rotation.z = sign > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
  parent.add(bg);
  return bg;
}

/** 1. 法兰（支持圆形带通孔 / 矩形带通孔，统一板厚 t=0.16，螺栓真实压在法兰面上） */
export function createFlange(opts, M) {
  const {
    shape = "round",
    outerR = 0.42,
    innerR = 0.14,
    w = 0.84,
    d = 0.84,
    holeW = 0,
    holeD = 0,
    t = 0.16,
    neckR = 0,
    neckH = 0,
    boltCount = 4,
    boltDir = 1,
    mat = M.titanium,
    bevel = 0.02,
  } = opts;

  const g = new THREE.Group();
  const s = new THREE.Shape();

  if (shape === "round") {
    s.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0.01) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      s.holes.push(hole);
    }
  } else {
    const hw = w / 2;
    const hd = d / 2;
    const r = Math.min(0.06, hw * 0.2, hd * 0.2);
    s.moveTo(-hw + r, -hd);
    s.lineTo(hw - r, -hd);
    s.quadraticCurveTo(hw, -hd, hw, -hd + r);
    s.lineTo(hw, hd - r);
    s.quadraticCurveTo(hw, hd, hw - r, hd);
    s.lineTo(-hw + r, hd);
    s.quadraticCurveTo(-hw, hd, -hw, hd - r);
    s.lineTo(-hw, -hd + r);
    s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    if (holeW > 0.02 && holeD > 0.02) {
      const h = new THREE.Path();
      const ihw = holeW / 2;
      const ihd = holeD / 2;
      h.moveTo(-ihw, -ihd);
      h.lineTo(-ihw, ihd);
      h.lineTo(ihw, ihd);
      h.lineTo(ihw, -ihd);
      h.closePath();
      s.holes.push(h);
    } else if (innerR > 0.01) {
      const h = new THREE.Path();
      h.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
  }

  const extrudeDepth = Math.max(0.02, t - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0); // sits cleanly from y=0 to y=t
  const plate = new THREE.Mesh(geo, mat);
  plate.castShadow = true;
  plate.receiveShadow = true;
  g.add(plate);

  // Optional welded neck collar
  if (neckR > innerR + 0.02 && neckH > 0.01) {
    const pts = [
      new THREE.Vector2(Math.max(0.01, innerR), t),
      new THREE.Vector2(neckR, t),
      new THREE.Vector2(neckR, t + neckH - 0.02),
      new THREE.Vector2(neckR - 0.02, t + neckH),
      new THREE.Vector2(Math.max(0.01, innerR), t + neckH),
      new THREE.Vector2(Math.max(0.01, innerR), t),
    ];
    const neckGeo = new THREE.LatheGeometry(pts, 28);
    const neck = new THREE.Mesh(neckGeo, mat);
    neck.castShadow = true;
    g.add(neck);
  }

  // Bolts seated cleanly on the real flange face (y=t for boltDir>0, y=0 for boltDir<0)
  const by = boltDir > 0 ? t : 0;
  if (boltCount > 0) {
    if (shape === "round") {
      const bR = (Math.max(innerR, neckR) + outerR) * 0.5;
      for (let i = 0; i < boltCount; i++) {
        const a = (i / boltCount) * Math.PI * 2 + Math.PI / boltCount;
        addHexBolt(g, Math.cos(a) * bR, by, Math.sin(a) * bR, M, "y", boltDir);
      }
    } else {
      const bx = w / 2 - 0.13;
      const bz = d / 2 - 0.13;
      const corners = [
        [-bx, -bz],
        [bx, -bz],
        [bx, bz],
        [-bx, bz],
      ];
      corners.slice(0, boltCount).forEach(([cx, cz]) => {
        addHexBolt(g, cx, by, cz, M, "y", boltDir);
      });
    }
  }
  return g;
}

/** 2. 精密导套 / 轴套（LatheGeometry 阶梯回转体 + 防尘倒角 + 法兰压紧螺栓） */
export function createBushing(opts, M) {
  const {
    innerR = 0.105,
    outerR = 0.21,
    flangeR = 0.30,
    height = 0.52,
    flangeT = 0.12,
    flangePos = "both", // "top" | "bottom" | "both"
    boltCount = 4,
    mat = M.titanium,
    linerMat = M.gunmetal,
  } = opts;

  const g = new THREE.Group();
  const h2 = height / 2;
  const ch = 0.025;

  // Main stepped bushing barrel (origin at vertical center y=0)
  const pts = [
    new THREE.Vector2(innerR + ch, -h2),
    new THREE.Vector2(outerR - ch, -h2),
    new THREE.Vector2(outerR, -h2 + ch),
    new THREE.Vector2(outerR, -0.05),
    new THREE.Vector2(outerR - 0.025, -0.03),
    new THREE.Vector2(outerR - 0.025, 0.03),
    new THREE.Vector2(outerR, 0.05),
    new THREE.Vector2(outerR, h2 - ch),
    new THREE.Vector2(outerR - ch, h2),
    new THREE.Vector2(innerR + ch, h2),
    new THREE.Vector2(innerR, h2 - ch),
    new THREE.Vector2(innerR, -h2 + ch),
    new THREE.Vector2(innerR + ch, -h2),
  ];
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), linerMat);
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  g.add(barrel);

  // Flanged retaining collars + bolts
  const addCollar = (yBase, dir) => {
    const fl = createFlange(
      {
        shape: "round",
        outerR: flangeR,
        innerR: outerR - 0.01,
        t: flangeT,
        boltCount,
        boltDir: dir,
        mat,
        bevel: 0.015,
      },
      M,
    );
    fl.position.y = yBase;
    g.add(fl);
  };
  if (flangePos === "top" || flangePos === "both") addCollar(h2 - flangeT, 1);
  if (flangePos === "bottom" || flangePos === "both") addCollar(-h2, -1);

  return g;
}

/** 3. 三角角撑 / 加强筋板（ExtrudeGeometry 真实三角轮廓 + 减重圆孔，统一厚 t=0.16） */
export function createGusset(opts, M) {
  const {
    legX = 0.36,
    legY = 0.36,
    t = 0.16,
    cutoutR = 0.06,
    chamfer = 0.05,
    mat = M.gunmetal,
  } = opts;

  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(legX, 0);
  s.lineTo(legX, chamfer);
  s.lineTo(chamfer, legY);
  s.lineTo(0, legY);
  s.closePath();

  if (cutoutR > 0.02 && legX >= 0.34 && legY >= 0.34) {
    const hole = new THREE.Path();
    hole.absarc(legX * 0.3, legY * 0.3, cutoutR, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }

  const bev = 0.015;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.02, t - bev * 2),
    bevelEnabled: true,
    bevelThickness: bev,
    bevelSize: bev,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -(t - bev * 2) / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** 4. 机器落地锚固支脚（y=0 减震垫 + 铸铁锚固底板 + 四角地脚螺栓 + 回转调平支颈） */
export function createMachineFoot(opts, M) {
  const {
    w = 0.86,
    d = 0.80,
    padT = 0.10,
    neckR = 0.24,
    totalH = 0.18,
    mat = M.castIron,
  } = opts;

  const g = new THREE.Group();

  // Floor anti-vibration elastomer pad resting flush on y=0
  const rubber = new THREE.Mesh(
    new RoundedBoxGeometry(w * 0.96, 0.025, d * 0.96, 2, 0.008),
    M.darkRecess,
  );
  rubber.position.y = 0.0125;
  g.add(rubber);

  // Heavy anchor baseplate (y=0.02..0.02+padT) with 4 corner floor anchor bolts
  const basePlate = createFlange(
    {
      shape: "rect",
      w,
      d,
      t: padT,
      boltCount: 4,
      boltDir: 1,
      mat,
      bevel: 0.015,
    },
    M,
  );
  basePlate.position.y = 0.02;
  g.add(basePlate);

  // Turned leveling collar connecting baseplate top to machine bed bottom
  const y0 = 0.02 + padT;
  const y1 = Math.max(y0 + 0.04, totalH);
  const neckPts = [
    new THREE.Vector2(0.01, y0),
    new THREE.Vector2(neckR * 1.15, y0),
    new THREE.Vector2(neckR * 1.15, y0 + (y1 - y0) * 0.38),
    new THREE.Vector2(neckR * 0.92, y0 + (y1 - y0) * 0.55),
    new THREE.Vector2(neckR * 0.92, y1),
    new THREE.Vector2(0.01, y1),
  ];
  const neck = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 24), M.gunmetal);
  neck.castShadow = true;
  neck.receiveShadow = true;
  g.add(neck);

  return g;
}

/** 5. 拉杆式工业液压缸（缸筒 + 上下法兰端盖 + 4 根外部镀铬拉杆 + 防尘密封压盖 + 双进回油口接箍）
 *  局部坐标：y=0 为安装法兰底面（贴合机架顶面）；下伸引导颈+密封套至 y=-pilotH，缸筒向上至 y=barrelH+capT */
export function createHydraulicCylinder(opts, M) {
  const {
    barrelR = 0.32,
    barrelH = 0.62, // exposed barrel above crown flange
    pilotH = 0.92,  // lower barrel/gland extending through & below crown
    capW = 0.78,
    capT = 0.16,
    rodR = 0.14,
    portSide = 1,   // +1 or -1 for oil port orientation along Z or X
    mat = M.castIron,
    capMat = M.titanium,
  } = opts;

  const g = new THREE.Group();

  // Lower mounting flange seated on crown top (y=0..capT)
  const mountFlange = createFlange(
    {
      shape: "rect",
      w: capW,
      d: capW,
      innerR: rodR + 0.04,
      t: capT,
      boltCount: 4,
      boltDir: 1,
      mat: capMat,
      bevel: 0.018,
    },
    M,
  );
  g.add(mountFlange);

  // Upper honed cylinder barrel (y=capT .. capT+barrelH)
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelR, barrelR, barrelH, 32),
    mat,
  );
  barrel.position.y = capT + barrelH / 2;
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  g.add(barrel);

  // Top head cap flange (y=capT+barrelH .. capT+barrelH+capT)
  const topY = capT + barrelH;
  const topCap = createFlange(
    {
      shape: "rect",
      w: capW,
      d: capW,
      t: capT,
      boltCount: 4,
      boltDir: 1,
      mat: capMat,
      bevel: 0.018,
    },
    M,
  );
  topCap.position.y = topY;
  g.add(topCap);

  // Central bleed plug cap on top head
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 6), M.chromeRod);
  plug.position.y = topY + capT + 0.03;
  g.add(plug);

  // 4 External Chrome Tie-Rods clamping top cap to mounting flange
  const trOff = capW / 2 - 0.11;
  const trGeo = new THREE.CylinderGeometry(0.038, 0.038, barrelH + 0.02, 12);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tr = new THREE.Mesh(trGeo, M.chromeRod);
      tr.position.set(sx * trOff, capT + barrelH / 2, sz * trOff);
      tr.castShadow = true;
      g.add(tr);
    }
  }

  // Lower pilot barrel passing through crown & terminating in gland seal bushing
  if (pilotH > 0.05) {
    const pilot = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelR * 0.92, barrelR * 0.92, pilotH - 0.14, 28),
      mat,
    );
    pilot.position.y = -(pilotH - 0.14) / 2;
    pilot.castShadow = true;
    g.add(pilot);

    // Machined rod gland & wiper seal collar at bottom of cylinder
    const glandPts = [
      new THREE.Vector2(rodR + 0.008, -pilotH),
      new THREE.Vector2(rodR + 0.09, -pilotH),
      new THREE.Vector2(rodR + 0.11, -pilotH + 0.04),
      new THREE.Vector2(rodR + 0.11, -pilotH + 0.14),
      new THREE.Vector2(barrelR * 0.92, -pilotH + 0.14),
      new THREE.Vector2(barrelR * 0.92, -pilotH + 0.16),
      new THREE.Vector2(rodR + 0.008, -pilotH + 0.16),
      new THREE.Vector2(rodR + 0.008, -pilotH),
    ];
    const gland = new THREE.Mesh(new THREE.LatheGeometry(glandPts, 28), capMat);
    gland.castShadow = true;
    g.add(gland);

    // Dark elastomer wiper ring right around rod exit
    const wiper = new THREE.Mesh(
      new THREE.TorusGeometry(rodR + 0.015, 0.018, 10, 28),
      M.darkRecess,
    );
    wiper.rotation.x = Math.PI / 2;
    wiper.position.y = -pilotH + 0.008;
    g.add(wiper);
  }

  // Dual Hydraulic Oil Port Couplings (upper & lower ports facing rear -Z)
  const portYs = [topY + capT * 0.5, capT + 0.16];
  portYs.forEach((py) => {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.14, 6), M.chromeRod);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(0, py, portSide * (capW / 2 + 0.05));
    g.add(boss);
  });

  g.userData = {
    glandY: -pilotH,
    topCapY: topY + capT,
    portZ: portSide * (capW / 2 + 0.12),
    upperPortY: portYs[0],
    lowerPortY: portYs[1],
  };
  return g;
}

/** 6. 挤出成型厚壁滑道 / 溜槽（支持 2D 折线+圆弧路径挤出底板 + 两侧挡墙 + 端法兰） */
export function createChute(opts, M) {
  const {
    profilePts, // Array of [x2d, y2d] defining centerline/floor of chute in XY plane
    width = 1.36,
    wallH = 0.42,
    wallT = 0.14,
    closedTopPts = null, // optional upper baffle wall points for enclosed vertical duct
    mat = M.gunmetal,
    trimMat = M.titanium,
  } = opts;

  const g = new THREE.Group();

  function extrudeRibbon(pts, thickness, spanZ, material) {
    // Build offset polygon of constant thickness from polyline pts
    const upper = [];
    const lower = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      upper.push([p[0] + nx * (thickness / 2), p[1] + ny * (thickness / 2)]);
      lower.push([p[0] - nx * (thickness / 2), p[1] - ny * (thickness / 2)]);
    }
    const shape = new THREE.Shape();
    shape.moveTo(upper[0][0], upper[0][1]);
    for (let i = 1; i < upper.length; i++) shape.lineTo(upper[i][0], upper[i][1]);
    for (let i = lower.length - 1; i >= 0; i--) shape.lineTo(lower[i][0], lower[i][1]);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: spanZ,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -spanZ / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Main floor/back plate
  g.add(extrudeRibbon(profilePts, wallT, width, mat));

  // Optional opposing cover baffle (for enclosed duct)
  if (closedTopPts && closedTopPts.length >= 2) {
    g.add(extrudeRibbon(closedTopPts, wallT * 0.85, width, mat));
  }

  // Twin side cheek walls (extruded along same profile, offset to ±width/2)
  const cheekShape = new THREE.Shape();
  const innerLine = [];
  const outerLine = [];
  for (let i = 0; i < profilePts.length; i++) {
    const p = profilePts[i];
    const prev = profilePts[Math.max(0, i - 1)];
    const next = profilePts[Math.min(profilePts.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    outerLine.push([p[0] - nx * (wallT / 2), p[1] - ny * (wallT / 2)]);
    innerLine.push([p[0] + nx * wallH, p[1] + ny * wallH]);
  }
  cheekShape.moveTo(outerLine[0][0], outerLine[0][1]);
  for (let i = 1; i < outerLine.length; i++) cheekShape.lineTo(outerLine[i][0], outerLine[i][1]);
  for (let i = innerLine.length - 1; i >= 0; i--) cheekShape.lineTo(innerLine[i][0], innerLine[i][1]);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
    depth: wallT,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  cheekGeo.translate(0, 0, -wallT / 2);

  [-1, 1].forEach((sz) => {
    const cheek = new THREE.Mesh(cheekGeo, trimMat);
    cheek.position.z = sz * (width / 2 + wallT / 2 - 0.01);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    g.add(cheek);
  });

  return g;
}

/**
 * 精密钟表直齿轮 (Spur Gear) —— 真实渐开线梯形齿廓 + 减重辐孔 + 中心轮毂 + 镀铬轴芯
 * 齿轮位于 XY 平面，沿 Z 轴旋转 (rotation.z)！
 */
export function createSpurGear(opts, M) {
  const {
    teeth = 16,
    pitchR = 0.36,
    thickness = 0.10,
    boreR = 0.08,
    spokes = 5,
    mat = M.titanium,
    hubMat = M.gunmetal,
  } = opts;

  const g = new THREE.Group();
  const addendum = Math.min(pitchR * 0.16, (2 * Math.PI * pitchR) / (teeth * 3.1));
  const dedendum = addendum * 1.15;
  const rOut = pitchR + addendum;
  const rRoot = Math.max(boreR + 0.06, pitchR - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.68;
    if (i === 0) shape.moveTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    else shape.lineTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    shape.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    shape.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    shape.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
    shape.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
  }
  shape.closePath();

  // 中心轴孔
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // 钟表风圆形减重镂空辐孔（仅在足够大时开孔）
  if (spokes > 0 && rRoot > boreR + 0.16) {
    const holeRingR = (rRoot + boreR) * 0.52;
    const holeR = Math.min((rRoot - boreR) * 0.26, (Math.PI * holeRingR) / (spokes * 1.9));
    if (holeR > 0.03) {
      for (let k = 0; k < spokes; k++) {
        const ang = (k / spokes) * Math.PI * 2;
        const hp = new THREE.Path();
        hp.absarc(Math.cos(ang) * holeRingR, Math.sin(ang) * holeRingR, holeR, 0, Math.PI * 2, true);
        shape.holes.push(hp);
      }
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.012, thickness * 0.12),
    bevelSize: Math.min(0.012, addendum * 0.18),
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  const wheel = new THREE.Mesh(geo, mat);
  wheel.castShadow = true;
  wheel.receiveShadow = true;
  g.add(wheel);

  // 中心轮毂凸台 + 镀铬轴端
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(boreR * 1.75, boreR * 1.75, thickness * 1.38, 20),
    hubMat,
  );
  hub.rotation.x = Math.PI / 2;
  hub.castShadow = true;
  g.add(hub);

  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(boreR * 0.85, boreR * 0.85, thickness * 1.72, 16),
    M.chromeRod,
  );
  axle.rotation.x = Math.PI / 2;
  g.add(axle);

  return g;
}

/**
 * 钟表齿轮传动精密输送床（借鉴 GLM 动带思路，升级为真啮合黄铜直齿轮排 + 滚动钢板刮片 + 镀铬滚筒）
 * 原点位于左端地面 (0, 0, 0)，沿 +X 延伸 length，顶面严格位于 y = 0.28！
 */
export function createGearedConveyor(opts, M) {
  const { length = 16.5, width = 2.5, gearSpacing = 1.6 } = opts;
  const g = new THREE.Group();

  // 主铸铁床身 (y: 0.04..0.28) + 底部支脚垫条
  const body = new THREE.Mesh(new RoundedBoxGeometry(length, 0.24, width - 0.14, 3, 0.03), M.castIron);
  body.position.set(length / 2, 0.16, 0);
  body.receiveShadow = true;
  body.castShadow = true;
  g.add(body);

  // 前后缎面古铜护栏条
  [-width / 2 + 0.06, width / 2 - 0.06].forEach((rz) => {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(length, 0.12, 0.11, 2, 0.02), M.titanium);
    rail.position.set(length / 2, 0.30, rz);
    rail.castShadow = true;
    g.add(rail);
  });

  // 顶部滚动钢制输送板条（随 setOffset(off) 沿 +X 确定性循环滚动！）
  const cleats = [];
  const pitch = 0.95;
  const cleatCount = Math.floor(length / pitch);
  const cleatGeo = new RoundedBoxGeometry(0.10, 0.035, width - 0.34, 2, 0.008);
  for (let i = 0; i < cleatCount; i++) {
    const c = new THREE.Mesh(cleatGeo, M.gunmetal);
    c.position.set(i * pitch + 0.35, 0.292, 0);
    c.receiveShadow = true;
    g.add(c);
    cleats.push(c);
  }

  // 前侧外露啮合黄铜直齿轮排（主驱动大轮 r=0.29 与惰轮 r=0.21 精准咬合，随传送带同步反向旋转！）
  const gears = [];
  const frontZ = width / 2 + 0.09;
  const backZ = -(width / 2 + 0.09);
  // 两齿中心距 = rBig + rSmall = 0.29 + 0.21 = 0.50，构成多组紧密啮合齿轮副
  const groupCount = Math.max(2, Math.floor((length - 1.2) / gearSpacing));
  for (let i = 0; i < groupCount; i++) {
    const gx = 0.95 + i * gearSpacing;
    // 主驱动黄铜大齿轮 (teeth=16, pitchR=0.29)
    const bigG = createSpurGear(
      { teeth: 16, pitchR: 0.29, thickness: 0.09, boreR: 0.065, spokes: 5, mat: M.titanium, hubMat: M.gunmetal },
      M,
    );
    bigG.position.set(gx, 0.24, frontZ);
    g.add(bigG);
    gears.push({ mesh: bigG, dir: -1, radius: 0.29, phase: 0 });

    // 紧邻右侧啮合的油黑钢小惰轮 (teeth=12, pitchR=0.21, 中心距 = 0.29 + 0.21 = 0.50!)
    if (gx + 0.50 < length - 0.5) {
      const smG = createSpurGear(
        { teeth: 12, pitchR: 0.21, thickness: 0.08, boreR: 0.055, spokes: 4, mat: M.gunmetal, hubMat: M.titanium },
        M,
      );
      smG.position.set(gx + 0.50, 0.22, frontZ);
      g.add(smG);
      gears.push({ mesh: smG, dir: 1, radius: 0.21, phase: Math.PI / 12 });
    }

    // 齿轮轴承支承托座（真实连在床身侧面）
    const brk = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.16, 0.08, 2, 0.015), M.castIron);
    brk.position.set(gx + 0.24, 0.14, frontZ - 0.07);
    g.add(brk);

    // 背面同步轴端滚轮轴承座
    const backCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), M.titanium);
    backCap.rotation.x = Math.PI / 2;
    backCap.position.set(gx, 0.20, backZ + 0.04);
    g.add(backCap);
  }

  // 两端镀铬张紧滚筒
  [0.14, length - 0.14].forEach((ex) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, width - 0.12, 20), M.chromeRod);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(ex, 0.16, 0);
    g.add(drum);
  });

  const usableLen = cleatCount * pitch;
  g.userData.setOffset = (off) => {
    for (let i = 0; i < cleats.length; i++) {
      const raw = (i * pitch + 0.35 + off) % usableLen;
      cleats[i].position.x = raw < 0 ? raw + usableLen : raw;
    }
    for (const item of gears) {
      item.mesh.rotation.z = item.phase + item.dir * (off / item.radius);
    }
  };
  return g;
}

/**
 * 齿轮驱动应用树转运台车 (Tree Gear Carrier) —— 负责在底层/竖井间平稳运送应用树与规约方块
 * 带 4 枚真外露黄铜传动直齿轮 + 油黑钢托盘 + 定位卡槽，由 setDrive(dist) 驱动齿轮真实转动！
 */
export function createGearedCarrier(M) {
  const g = new THREE.Group();

  // 主承载托盘（低矮稳重，承托应用树或 lit 2）
  const deck = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.22, 1.86, 3, 0.04), M.castIron);
  deck.position.y = 0.36; // y: 0.25..0.47
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // 古铜定位护边
  [-0.86, 0.86].forEach((rz) => {
    const lip = new THREE.Mesh(new RoundedBoxGeometry(4.65, 0.10, 0.10, 2, 0.02), M.titanium);
    lip.position.set(0, 0.50, rz);
    g.add(lip);
  });

  // 左右前后 4 枚外露黄铜驱动齿轮 + 传动轴 + 轴承座
  const wheels = [];
  [-1.75, 1.75].forEach((wx) => {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.28, 16), M.chromeRod);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(wx, 0.26, 0);
    g.add(axle);

    [-1.02, 1.02].forEach((wz) => {
      const gear = createSpurGear(
        { teeth: 14, pitchR: 0.25, thickness: 0.09, boreR: 0.065, spokes: 5, mat: M.titanium, hubMat: M.gunmetal },
        M,
      );
      gear.position.set(wx, 0.26, wz);
      g.add(gear);
      wheels.push(gear);
    });
  });

  // 中央啮合传递小惰轮（让整台车侧面呈现真实的精密三连齿轮组！）
  [-0.90, 0.90].forEach((ix) => {
    const idler = createSpurGear(
      { teeth: 12, pitchR: 0.18, thickness: 0.08, boreR: 0.05, spokes: 4, mat: M.anodizedOrange, hubMat: M.castIron },
      M,
    );
    idler.position.set(ix, 0.34, 1.02);
    g.add(idler);
    wheels.push(idler);
  });

  g.userData.setDrive = (dist) => {
    for (let i = 0; i < wheels.length; i++) {
      const isIdler = i >= 4;
      wheels[i].rotation.z = isIdler ? dist / 0.18 : -dist / 0.25;
    }
  };
  return g;
}

/* ---------- 表面文字刻蚀贴图 ---------- */
export function makeFloorGridTexture() {
  const tex = createCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1d1e23";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2c2d34";
    ctx.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
    ctx.fillStyle = "#3d3e47";
    for (let x = 0; x <= w; x += 128) {
      for (let y = 0; y <= h; y += 128) {
        ctx.fillRect(x - 3, y - 3, 6, 6);
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  return tex;
}

export function makeLitPlateTexture(valStr, accentHex = UI_TOKEN_CSS.accentConst) {
  return createCanvasTex(512, 360, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.bgSurface;
    ctx.fillRect(0, 0, w, h);
    // 15% 执行态顶部微填充条 + 2px 风格精密外框
    ctx.fillStyle = "rgba(91, 130, 166, 0.15)";
    ctx.fillRect(10, 10, w - 20, 114);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = UI_TOKEN_CSS.borderSubtle;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 124);
    ctx.lineTo(w - 12, 124);
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.font = "600 42px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Expr.lit", w / 2, 68);
    ctx.fillStyle = UI_TOKEN_CSS.textPrimary;
    const fs = valStr.length > 4 ? 86 : 162;
    ctx.font = `700 ${fs}px 'JetBrains Mono', monospace`;
    ctx.fillText(valStr, w / 2, 240);
  });
}

export function makeConstCylinderTexture(name = "Nat.add") {
  return createCanvasTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.bgSurface;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = UI_TOKEN_CSS.accentConst;
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
    [w * 0.25, w * 0.75].forEach((cx) => {
      ctx.fillStyle = UI_TOKEN_CSS.bgCanvas;
      ctx.fillRect(cx - 210, 42, 420, 172);
      ctx.fillStyle = "rgba(91, 130, 166, 0.14)";
      ctx.fillRect(cx - 210, 42, 420, 68);
      ctx.strokeStyle = UI_TOKEN_CSS.accentConst;
      ctx.lineWidth = 5;
      ctx.strokeRect(cx - 210, 42, 420, 172);
      ctx.fillStyle = UI_TOKEN_CSS.accentConst;
      ctx.font = "600 34px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("const", cx, 78);
      ctx.fillStyle = UI_TOKEN_CSS.textPrimary;
      ctx.font = "700 62px 'JetBrains Mono', monospace";
      ctx.fillText(name, cx, 158);
    });
  });
}

export function makeCratePlateTexture(sym = "x") {
  return createCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.paperSurface;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = UI_TOKEN_CSS.paperInk;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    // 顶部和底部墨黑封条（暖纸白双世界 Token）
    ctx.fillStyle = UI_TOKEN_CSS.paperInk;
    ctx.fillRect(24, 24, w - 48, 56);
    ctx.fillRect(24, h - 80, w - 48, 56);
    ctx.fillStyle = UI_TOKEN_CSS.paperBg;
    ctx.font = "700 32px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SEALED · fvar", w / 2, 52);
    ctx.fillText("OPAQUE", w / 2, h - 52);
    ctx.fillStyle = UI_TOKEN_CSS.paperInk;
    ctx.font = "700 220px 'JetBrains Mono', monospace";
    ctx.fillText(sym, w / 2, h / 2 + 6);
  });
}

export function makeTokenTexture(sym, accentHex = UI_TOKEN_CSS.accentConst) {
  return createCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.bgSurface;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = UI_TOKEN_CSS.textPrimary;
    ctx.font = "700 144px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sym, w / 2, w / 2 + 6);
  });
}

export function makeSignTexture(title, lines, accentHex = UI_TOKEN_CSS.accentConst) {
  return createCanvasTex(1024, 384, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.bgSurface;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 18, h);
    ctx.strokeStyle = UI_TOKEN_CSS.borderSubtle;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = UI_TOKEN_CSS.textMuted;
    ctx.font = "600 40px Inter, 'PingFang SC', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 54, 78);
    lines.forEach((ln, idx) => {
      ctx.fillStyle = ln.color || UI_TOKEN_CSS.textPrimary;
      const fs = ln.text.length > 26 ? 38 : 48;
      ctx.font = `700 ${fs}px 'JetBrains Mono', monospace`;
      ctx.fillText(ln.text, 54, 178 + idx * 96, w - 96);
    });
  });
}

/* =====================================================================
   倒角工业硬件 Prefabs（全系 RoundedBoxGeometry + 微机械细节）
   ===================================================================== */

/** 精装 lit 方块：深灰硬件主体 + 雾霾蓝端盖 + 导轨筋 + 嵌入式 UI Token 铭牌 */
export function createLitBlock(valStr, M, scale = 1, accentHex = UI_TOKEN_CSS.accentConst) {
  const g = new THREE.Group();
  const w = (valStr.length > 3 ? 2.65 : 1.78) * scale;
  const h = 1.26 * scale;
  const d = 1.16 * scale;

  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.08 * scale), M.gunmetal);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 左侧烤蓝钢端盖（带微倒角，与槽内导轨相配）
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.22 * scale, h * 0.94, d * 0.94, 3, 0.045 * scale), M.anodizedBlue);
  cap.position.x = -w / 2 + 0.06 * scale;
  cap.castShadow = true;
  g.add(cap);

  // 左右两侧插槽配合导向条（与 socketBay 内导槽精准咬合）
  [-1, 1].forEach((sz) => {
    const guide = new THREE.Mesh(new RoundedBoxGeometry(w * 0.72, 0.14 * scale, 0.05 * scale, 2, 0.015 * scale), M.titanium);
    guide.position.set(0.06 * scale, 0, sz * (d / 2 - 0.01 * scale));
    if (sz < 0) g.add(guide);
  });

  // 正面嵌入式珐琅铭牌（外圈细黄铜/钛灰压框）
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(w * 0.80, h * 0.83, 0.04 * scale, 2, 0.012 * scale), M.castIron);
  bezel.position.set(0.08 * scale, 0, d / 2 - 0.005 * scale);
  g.add(bezel);
  const plateTex = makeLitPlateTexture(valStr, accentHex);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.76, h * 0.78), makePlateMat(M, plateTex, { roughness: 0.34, metalness: 0.12 }));
  plate.position.set(0.08 * scale, 0, d / 2 + 0.018 * scale);
  g.add(plate);

  // 顶部定位压条（螺栓真实压在压条板上，不再随意贴在正面外壳！）
  const ridge = new THREE.Mesh(new RoundedBoxGeometry(w * 0.68, 0.10 * scale, d * 0.50, 3, 0.025 * scale), M.titanium);
  ridge.position.y = h / 2 + 0.04 * scale;
  ridge.castShadow = true;
  g.add(ridge);
  [-w * 0.24, w * 0.24].forEach((bx) => {
    const bolt = addHexBolt(g, bx, h / 2 + 0.09 * scale, 0, M, "y", 1);
    bolt.scale.setScalar(scale * 0.85);
  });
  return g;
}

/** 精装 const Nat.add 圆柱：车削阶梯法兰 + 顶部支架对接榫头 + 蚀刻表盘铭牌 */
export function createConstCylinder(name, M, scale = 1) {
  const g = new THREE.Group();
  const r = 0.72 * scale;
  const h = 1.38 * scale;
  const cylTex = makeConstCylinderTexture(name);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, false), [
    makePlateMat(M, cylTex, { roughness: 0.36, metalness: 0.38 }),
    M.titanium,
    M.castIron,
  ]);
  body.rotation.y = -Math.PI / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 上下带螺栓真实车削法兰（createFlange）
  const botFl = createFlange(
    { shape: "round", outerR: r * 1.12, innerR: 0, t: 0.12 * scale, boltCount: 6, boltDir: -1, mat: M.titanium, bevel: 0.014 * scale },
    M,
  );
  botFl.position.y = -h / 2 - 0.10 * scale;
  const topFl = createFlange(
    { shape: "round", outerR: r * 1.12, innerR: 0, t: 0.12 * scale, neckR: 0.26 * scale, neckH: 0.14 * scale, boltCount: 6, boltDir: 1, mat: M.titanium, bevel: 0.014 * scale },
    M,
  );
  topFl.position.y = h / 2 - 0.02 * scale;
  g.add(botFl, topFl);
  return g;
}

/** 大明火象牙白 fvar x 不透明密封盒：倒角陶瓷主体 + 螺栓固定护角 + 顶底封口卡扣 */
export function createFvarCrate(sym, M, scale = 1) {
  const g = new THREE.Group();
  const s = 1.34 * scale;

  const core = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 4, 0.08 * scale), M.ceramicIvory);
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  const plateTex = makeCratePlateTexture(sym);
  const plateMat = makePlateMat(M, plateTex, { roughness: 0.26, metalness: 0.04, clearcoat: 0.45 });
  const pGeo = new THREE.PlaneGeometry(s * 0.84, s * 0.84);
  [
    [0, 0, s / 2 + 0.008, 0],
    [0, 0, -s / 2 - 0.008, Math.PI],
    [s / 2 + 0.008, 0, 0, Math.PI / 2],
    [-s / 2 - 0.008, 0, 0, -Math.PI / 2],
  ].forEach(([px, py, pz, ry]) => {
    const p = new THREE.Mesh(pGeo, plateMat);
    p.position.set(px, py, pz);
    p.rotation.y = ry;
    g.add(p);
  });

  // 八角油黑钢装甲护角 + 顶部机械封条卡扣
  const cGeo = new RoundedBoxGeometry(0.24 * scale, 0.24 * scale, 0.24 * scale, 2, 0.035 * scale);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const c = new THREE.Mesh(cGeo, M.castIron);
        c.position.set(sx * (s / 2 - 0.04 * scale), sy * (s / 2 - 0.04 * scale), sz * (s / 2 - 0.04 * scale));
        c.castShadow = true;
        g.add(c);
      }
    }
  }
  const topLatch = new THREE.Mesh(new RoundedBoxGeometry(0.42 * scale, 0.09 * scale, 0.42 * scale, 2, 0.02 * scale), M.titanium);
  topLatch.position.y = s / 2 + 0.03 * scale;
  g.add(topLatch);
  return g;
}

/** 第二阶段重构：app 机械支架（真铰链耳座+通轴销+卡簧 + L 臂内角三角角撑 + 末端法兰对接接头） */
export function createAppBracket(span, drop, M, scale = 1) {
  const g = new THREE.Group();

  // 中央油黑钢关节座（含顶部对接法兰，承接上层支架落臂）
  const hub = new THREE.Mesh(new RoundedBoxGeometry(1.56 * scale, 0.72 * scale, 0.92 * scale, 4, 0.07 * scale), M.gunmetal);
  hub.castShadow = true;
  hub.receiveShadow = true;
  g.add(hub);

  // 顶部铜色锁紧法兰座 + 4 螺栓 + 精密对接颈柱（无间隙承接上层支架落臂）
  const topDock = createFlange(
    { shape: "rect", w: 0.74 * scale, d: 0.68 * scale, t: 0.14 * scale, boltCount: 4, boltDir: 1, mat: M.anodizedOrange, bevel: 0.015 * scale },
    M,
  );
  topDock.position.y = 0.34 * scale;
  const dockNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.18 * scale, 0.24 * scale, 20), M.titanium);
  dockNeck.position.y = 0.56 * scale;
  dockNeck.castShadow = true;
  g.add(topDock, dockNeck);

  // 两侧真实铰链耳座（双叉耳 + 镀铬通轴销 + 铜制卡簧环，彻底告别“无连接橙圆点”）
  const yokeGeo = new RoundedBoxGeometry(0.32 * scale, 0.34 * scale, 0.12 * scale, 2, 0.02 * scale);
  const pinGeo = new THREE.CylinderGeometry(0.095 * scale, 0.095 * scale, 1.06 * scale, 20);
  const clipGeo = new THREE.TorusGeometry(0.115 * scale, 0.028 * scale, 10, 24);
  [-0.58 * scale, 0.58 * scale].forEach((px) => {
    [-0.36 * scale, 0.36 * scale].forEach((pz) => {
      const ear = new THREE.Mesh(yokeGeo, M.castIron);
      ear.position.set(px, -0.24 * scale, pz);
      ear.castShadow = true;
      g.add(ear);
    });
    const pin = new THREE.Mesh(pinGeo, M.chromeRod);
    pin.position.set(px, -0.24 * scale, 0);
    pin.rotation.x = Math.PI / 2;
    pin.castShadow = true;
    g.add(pin);
    [-0.50 * scale, 0.50 * scale].forEach((cz) => {
      const clip = new THREE.Mesh(clipGeo, M.anodizedOrange);
      clip.position.set(px, -0.24 * scale, cz);
      g.add(clip);
    });
  });

  // 左右折叠机械臂（含真实内角三角角撑 createGusset + 末端法兰对接接头！）
  function buildArm(dir) {
    const arm = new THREE.Group();
    const halfSpan = span / 2;
    const armY = -0.24 * scale;

    // 铰链端耳环（套在关节通轴销上）
    const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.52 * scale, 20), M.titanium);
    knuckle.rotation.x = Math.PI / 2;
    knuckle.position.set(dir * 0.58 * scale, armY, 0);
    knuckle.castShadow = true;
    arm.add(knuckle);

    // 水平主梁（带工字凹槽肋条感）
    const barLen = Math.max(0.4, halfSpan - 0.50 * scale);
    const bar = new THREE.Mesh(new RoundedBoxGeometry(barLen, 0.24 * scale, 0.36 * scale, 3, 0.04 * scale), M.titanium);
    bar.position.set(dir * (0.54 * scale + barLen / 2), armY, 0);
    bar.castShadow = true;
    bar.receiveShadow = true;
    arm.add(bar);

    // 90° 肘部螺栓加强块 + 内角三角角撑（直接修复评审标注 #5！）
    const elbow = new THREE.Mesh(new RoundedBoxGeometry(0.32 * scale, 0.32 * scale, 0.42 * scale, 2, 0.035 * scale), M.gunmetal);
    elbow.position.set(dir * halfSpan, armY, 0);
    elbow.castShadow = true;
    arm.add(elbow);

    const gusset = createGusset({ legX: 0.42 * scale, legY: 0.42 * scale, t: 0.14 * scale, cutoutR: 0.06 * scale, mat: M.anodizedOrange }, M);
    gusset.position.set(dir * (halfSpan - 0.14 * scale), armY - 0.12 * scale, 0);
    gusset.scale.y = -1;
    if (dir > 0) gusset.rotation.y = Math.PI;
    arm.add(gusset);

    // 竖直落臂（长度精准止于子节点顶部对接法兰，绝不向下穿入空槽内腔！）
    const legLen = Math.max(0.35, drop - 0.58 * scale);
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.24 * scale, legLen, 0.36 * scale, 3, 0.04 * scale), M.titanium);
    leg.position.set(dir * halfSpan, armY - legLen / 2, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    arm.add(leg);

    // 末端铜色对接法兰套（严丝合缝卡在插槽/节点顶面）
    const cuff = createFlange(
      { shape: "rect", w: 0.46 * scale, d: 0.48 * scale, t: 0.14 * scale, boltCount: 4, boltDir: 1, mat: M.anodizedOrange, bevel: 0.015 * scale },
      M,
    );
    cuff.position.set(dir * halfSpan, armY - legLen + 0.02 * scale, 0);
    arm.add(cuff);
    return arm;
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  g.add(leftArm, rightArm);
  g.userData = { leftArm, rightArm, hub };
  return g;
}

/** 第二阶段重构：真实五面实体插槽（带壁厚、45° 导入倒角、顶部臂端对接座与内部导轨，修复标注 #7） */
export function createSocketBay(w, h, d, M) {
  const g = new THREE.Group();
  const t = 0.15;
  // 内腔净尺寸至少 w × h × d（容纳 0.92× lit 方块 1.64×1.16×1.07 并留足间隙）
  const outW = w + t * 2;
  const outH = h + t * 2;

  const topWall = new THREE.Mesh(new RoundedBoxGeometry(outW, t, d, 3, 0.025), M.gunmetal);
  topWall.position.y = h / 2 + t / 2;
  const botWall = new THREE.Mesh(new RoundedBoxGeometry(outW, t, d, 3, 0.025), M.gunmetal);
  botWall.position.y = -h / 2 - t / 2;
  const lWall = new THREE.Mesh(new RoundedBoxGeometry(t, outH, d, 3, 0.025), M.gunmetal);
  lWall.position.x = -w / 2 - t / 2;
  const rWall = new THREE.Mesh(new RoundedBoxGeometry(t, outH, d, 3, 0.025), M.gunmetal);
  rWall.position.x = w / 2 + t / 2;
  // 真实实体后背板（非薄纸片）
  const backPlate = new THREE.Mesh(new RoundedBoxGeometry(outW, outH, 0.14, 3, 0.025), M.castIron);
  backPlate.position.z = -d / 2 - 0.02;

  [topWall, botWall, lWall, rWall, backPlate].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 顶部机械对接法兰座（真实承接 app 臂端接头，不再悬在空框顶上）
  const topBoss = createFlange(
    { shape: "rect", w: 0.62, d: 0.62, t: 0.12, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 },
    M,
  );
  topBoss.position.set(0, h / 2 + t - 0.02, 0);
  g.add(topBoss);

  // 槽口四边 45° 导入倒角红铜导向唇边
  const lipD = 0.09;
  const lipT = 0.075;
  const lipTop = new THREE.Mesh(new RoundedBoxGeometry(w + 0.12, lipT, lipD, 2, 0.015), M.anodizedOrange);
  lipTop.position.set(0, h / 2 + 0.03, d / 2 + 0.02);
  lipTop.rotation.x = 0.35;
  const lipBot = new THREE.Mesh(new RoundedBoxGeometry(w + 0.12, lipT, lipD, 2, 0.015), M.anodizedOrange);
  lipBot.position.set(0, -h / 2 - 0.03, d / 2 + 0.02);
  lipBot.rotation.x = -0.35;
  const lipL = new THREE.Mesh(new RoundedBoxGeometry(lipT, h + 0.12, lipD, 2, 0.015), M.anodizedOrange);
  lipL.position.set(-w / 2 - 0.03, 0, d / 2 + 0.02);
  lipL.rotation.y = -0.35;
  const lipR = new THREE.Mesh(new RoundedBoxGeometry(lipT, h + 0.12, lipD, 2, 0.015), M.anodizedOrange);
  lipR.position.set(w / 2 + 0.03, 0, d / 2 + 0.02);
  lipR.rotation.y = 0.35;
  g.add(lipTop, lipBot, lipL, lipR);

  // 内壁深暗内衬 + 底部双滑轨条
  const innerBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.04), M.darkRecess);
  innerBack.position.z = -d / 2 + 0.06;
  g.add(innerBack);
  [-w * 0.34, w * 0.34].forEach((gx) => {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.05, d * 0.85, 2, 0.01), M.titanium);
    rail.position.set(gx, -h / 2 + 0.025, 0);
    g.add(rail);
  });
  return g;
}

/** 倒角立体符号键块 */
export function createSymbolTile(sym, M, accentHex = UI_TOKEN_CSS.accentConst) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.18, 1.18, 0.36, 4, 0.08), M.gunmetal);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const tex = makeTokenTexture(sym, accentHex);
  const faceMat = makePlateMat(M, tex, { roughness: 0.34, metalness: 0.14 });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), faceMat);
  front.position.z = 0.186;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), faceMat);
  back.position.z = -0.186;
  back.rotation.y = Math.PI;
  g.add(front, back);
  return g;
}

/** 中层 Lean 4 四柱双缸液压压模引擎（v3 结构重构：真实四柱承力闭环 + 开孔上横梁 + 双主缸 + 后置偏置溜槽 + 模腔推料辊道） */
export function createPressEngine(M) {
  const g = new THREE.Group();

  // Helper: extruded H-section structural column (non-box profile!)
  function makeHColumn(height, w = 0.56, d = 0.56, flangeT = 0.14, webT = 0.22) {
    const hw = w / 2;
    const hd = d / 2;
    const hweb = webT / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw, -hd);
    s.lineTo(hw, -hd);
    s.lineTo(hw, -hd + flangeT);
    s.lineTo(hweb, -hd + flangeT);
    s.lineTo(hweb, hd - flangeT);
    s.lineTo(hw, hd - flangeT);
    s.lineTo(hw, hd);
    s.lineTo(-hw, hd);
    s.lineTo(-hw, hd - flangeT);
    s.lineTo(-hweb, hd - flangeT);
    s.lineTo(-hweb, -hd + flangeT);
    s.lineTo(-hw, -hd + flangeT);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2); // extrude +Y from 0..height
    const mesh = new THREE.Mesh(geo, M.gunmetal);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Helper: extruded C-channel girder along X (breaks up >2m flat face with true recessed web!)
  function makeCChannelGirder(lenX, h, d, flangeT = 0.13, webRecess = 0.18, mat = M.gunmetal) {
    const hh = h / 2;
    const hd = d / 2;
    const s = new THREE.Shape();
    // Cross section in Z-Y plane (x2d = Z, y2d = Y), recessed on +Z front face
    s.moveTo(-hd, -hh);
    s.lineTo(hd, -hh);
    s.lineTo(hd, -hh + flangeT);
    s.lineTo(hd - webRecess, -hh + flangeT);
    s.lineTo(hd - webRecess, hh - flangeT);
    s.lineTo(hd, hh - flangeT);
    s.lineTo(hd, hh);
    s.lineTo(-hd, hh);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: lenX,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    // Currently extruded along +Z from 0..lenX; rotateY(+PI/2) maps +Z -> +X, +X -> -Z
    // Better: rotateY(-PI/2) maps +Z -> -X, +X -> +Z, then translate +lenX/2 along X
    geo.translate(0, 0, -lenX / 2);
    geo.rotateY(-Math.PI / 2);
    // Now shape x2d (+hd) points to +Z! Verify: (x, y, z) -> rotateY(-PI/2) -> (-z, y, x) => shape +x2d is +Z!
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /* =====================================================================
     STAGE 1: 落地支脚 + 底座工作台框架 + 四根 H 型主立柱 + 后壁构架 + 开孔上横梁
     ===================================================================== */

  // 1.1 Six heavy anchor feet resting cleanly on floor y=0
  const cornerFootCoords = [
    [-2.40, -1.62],
    [-2.40, 1.62],
    [2.40, -1.62],
    [2.40, 1.62],
  ];
  cornerFootCoords.forEach(([fx, fz]) => {
    const foot = createMachineFoot({ w: 0.86, d: 0.80, padT: 0.10, neckR: 0.24, totalH: 0.18 }, M);
    foot.position.set(fx, 0, fz);
    g.add(foot);
  });
  [-1.62, 1.62].forEach((fz) => {
    const midFoot = createMachineFoot({ w: 0.90, d: 0.72, padT: 0.10, neckR: 0.22, totalH: 0.18 }, M);
    midFoot.position.set(0, 0, fz);
    g.add(midFoot);
  });

  // 1.2 Cast-iron longitudinal front & rear base girders (outside exit channel z ∈ [-1.34, +1.34])
  [-1.63, 1.63].forEach((gz) => {
    const girder = new THREE.Mesh(new RoundedBoxGeometry(5.40, 0.26, 0.58, 3, 0.03), M.castIron);
    girder.position.set(0, 0.29, gz); // y: 0.16..0.42
    girder.castShadow = true;
    girder.receiveShadow = true;
    g.add(girder);
  });

  // Left base cross-beam connecting front-left & rear-left girders (x: -2.70..-2.08, y: 0.16..0.42)
  const leftBaseCross = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.26, 2.68, 3, 0.03), M.castIron);
  leftBaseCross.position.set(-2.39, 0.29, 0);
  leftBaseCross.castShadow = true;
  leftBaseCross.receiveShadow = true;
  g.add(leftBaseCross);

  // Central worktable / die bolster plate: x ∈ [-2.08, +2.34], y ∈ [0.14, 0.28]
  // Split around the recessed roller pocket (x ∈ [0.56, 2.34], z ∈ [-0.66, 0.66]) so rollers sit in a real trough!
  const wtLeft = new THREE.Mesh(new RoundedBoxGeometry(2.64, 0.14, 2.68, 3, 0.018), M.gunmetal);
  wtLeft.position.set(-0.76, 0.21, 0); // x: -2.08..+0.56
  const wtFrontStrip = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.14, 0.68, 2, 0.015), M.gunmetal);
  wtFrontStrip.position.set(1.45, 0.21, 1.00); // x: +0.56..+2.34, z: +0.66..+1.34
  const wtRearStrip = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.14, 0.68, 2, 0.015), M.gunmetal);
  wtRearStrip.position.set(1.45, 0.21, -1.00); // x: +0.56..+2.34, z: -1.34..-0.66
  const wtRollerPan = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.05, 1.32, 2, 0.01), M.darkRecess);
  wtRollerPan.position.set(1.45, 0.165, 0); // recessed pan under rollers (y: 0.14..0.19)
  [wtLeft, wtFrontStrip, wtRearStrip, wtRollerPan].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 3 heavy under-bed cast-iron load ribs transmitting press force to base girders & mid feet
  [-1.55, 0.0, 1.55].forEach((rx) => {
    const rib = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.10, 2.74, 2, 0.015), M.castIron);
    rib.position.set(rx, 0.11, 0);
    rib.castShadow = true;
    g.add(rib);
  });

  // 1.3 Four H-section structural main columns (y: 0.42..4.22, H=3.80) + bolted base & crown flanges + gussets
  const colPositions = [
    [-2.38, -1.62, 1, 1],
    [-2.38, 1.62, 1, -1],
    [2.38, -1.62, -1, 1],
    [2.38, 1.62, -1, -1],
  ];
  colPositions.forEach(([cx, cz, inX]) => {
    const col = makeHColumn(3.80, 0.56, 0.56, 0.14, 0.22);
    col.position.set(cx, 0.42, cz);
    g.add(col);

    // Column Base Mounting Flange (y: 0.42..0.58)
    const botFlange = createFlange(
      { shape: "rect", w: 0.78, d: 0.78, t: 0.16, boltCount: 4, boltDir: 1, mat: M.titanium },
      M,
    );
    botFlange.position.set(cx, 0.42, cz);
    g.add(botFlange);

    // Column Crown Mounting Flange (y: 4.06..4.22)
    const topFlange = createFlange(
      { shape: "rect", w: 0.78, d: 0.78, t: 0.16, boltCount: 4, boltDir: -1, mat: M.titanium },
      M,
    );
    topFlange.position.set(cx, 4.06, cz);
    g.add(topFlange);

    // Lower inward gusset seated cleanly ON TOP of base flange (y=0.58, zero bolt overlap!)
    const gBot = createGusset({ legX: 0.36, legY: 0.36, t: 0.16, mat: M.titanium }, M);
    gBot.position.set(cx + inX * 0.28, 0.58, cz);
    if (inX < 0) gBot.rotation.y = Math.PI;
    g.add(gBot);

    // Upper inward gusset seated cleanly UNDER crown flange (y=4.06)
    const gTop = createGusset({ legX: 0.36, legY: 0.36, t: 0.16, mat: M.titanium }, M);
    gTop.position.set(cx + inX * 0.28, 4.06, cz);
    gTop.scale.y = -1;
    if (inX < 0) gTop.rotation.y = Math.PI;
    g.add(gTop);
  });

  // 1.4 Rear braced structural frame (3 horizontal cross-beams + 2 inner vertical stiffener posts, NO flat slab!)
  [0.64, 2.45, 3.98].forEach((by) => {
    const beam = new THREE.Mesh(new RoundedBoxGeometry(4.24, 0.42, 0.42, 3, 0.03), M.castIron);
    beam.position.set(0, by, -1.64);
    beam.castShadow = true;
    beam.receiveShadow = true;
    g.add(beam);
  });
  [-1.04, 1.04].forEach((px) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.24, 3.80, 0.36, 2, 0.025), M.gunmetal);
    post.position.set(px, 2.32, -1.64);
    post.castShadow = true;
    post.receiveShadow = true;
    g.add(post);
  });

  // 1.5 Open-Aperture Upper Crown Assembly (y: 4.22..4.84, H=0.62, REAL central through-aperture x∈[-0.78,0.78], z∈[-1.42,0.78])
  // Front Crown Girder: C-channel profile (breaks up 5.48m flat face!) + 2 vertical web stiffener ribs + bolted end caps
  const crownFront = makeCChannelGirder(5.48, 0.62, 1.14, 0.13, 0.18, M.gunmetal);
  crownFront.position.set(0, 4.53, 1.35); // z: +0.78..+1.92
  g.add(crownFront);
  [-1.12, 1.12].forEach((rx) => {
    const stiff = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.38, 0.18, 2, 0.015), M.titanium);
    stiff.position.set(rx, 4.53, 1.82);
    stiff.castShadow = true;
    g.add(stiff);
  });
  [-2.74, 2.74].forEach((ex) => {
    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.60, 1.12, 2, 0.015), M.titanium);
    cap.position.set(ex, 4.53, 1.35);
    cap.castShadow = true;
    g.add(cap);
    const sx = Math.sign(ex);
    addHexBolt(g, ex + sx * 0.04, 4.71, 1.72, M, "x", sx);
    addHexBolt(g, ex + sx * 0.04, 4.35, 1.72, M, "x", sx);
  });

  const crownRear = new THREE.Mesh(new RoundedBoxGeometry(5.48, 0.62, 0.50, 3, 0.04), M.gunmetal);
  crownRear.position.set(0, 4.53, -1.67); // z: -1.92..-1.42
  const crownBridgeL = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.62, 2.20, 3, 0.04), M.gunmetal);
  crownBridgeL.position.set(-1.76, 4.53, -0.32); // x: -2.74..-0.78
  const crownBridgeR = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.62, 2.20, 3, 0.04), M.gunmetal);
  crownBridgeR.position.set(1.76, 4.53, -0.32); // x: +0.78..+2.74
  [crownRear, crownBridgeL, crownBridgeR].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  /* =====================================================================
     STAGE 2: 模腔砧板 + 右开口下模框 + 水平推料缸 + 7 辊内部传送床 + 左右进出料口
     ===================================================================== */

  // 2.1 Hardened steel forming anvil platen (x: -1.05..+0.55, z: -0.64..+0.64, y: 0.28..0.315)
  const anvil = new THREE.Mesh(new RoundedBoxGeometry(1.60, 0.036, 1.28, 2, 0.008), M.titanium);
  anvil.position.set(-0.25, 0.298, 0);
  anvil.receiveShadow = true;
  g.add(anvil);
  // Clamping bolts on outer anvil tabs (outside workpiece footprint z=±0.58)
  for (const ax of [-0.94, 0.44]) {
    for (const az of [-0.56, 0.56]) {
      const lug = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.06, 0.16, 2, 0.01), M.gunmetal);
      lug.position.set(ax, 0.31, az + Math.sign(az) * 0.12);
      g.add(lug);
      addHexBolt(g, ax, 0.34, az + Math.sign(az) * 0.12, M, "y", 1);
    }
  }

  // 2.2 Open-Right U-Shaped Forming Die Cradle
  // Front low locating rail (low h=0.26 so S2 camera sees directly into die!)
  const frontDieRail = new THREE.Mesh(new RoundedBoxGeometry(1.77, 0.26, 0.22, 3, 0.03), M.gunmetal);
  frontDieRail.position.set(-0.165, 0.41, 0.75); // z: +0.64..+0.86, y: 0.28..0.54
  frontDieRail.castShadow = true;
  frontDieRail.receiveShadow = true;
  g.add(frontDieRail);

  // Rear split die cheeks flanking the rear feed chute window (x ∈ [-0.70, +0.70] open!)
  const rearDieL = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.64, 0.26, 3, 0.03), M.gunmetal);
  rearDieL.position.set(-0.89, 0.60, -0.77); // x: -1.08..-0.70, z: -0.90..-0.64, y: 0.28..0.92
  const rearDieR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.64, 0.26, 3, 0.03), M.gunmetal);
  rearDieR.position.set(0.82, 0.60, -0.77); // x: +0.70..+0.94
  const rearDieSill = new THREE.Mesh(new RoundedBoxGeometry(1.40, 0.10, 0.26, 2, 0.02), M.titanium);
  rearDieSill.position.set(0, 0.33, -0.77); // low feed threshold y: 0.28..0.38
  [rearDieL, rearDieR, rearDieSill].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // Left die backstop wall (x: -1.32..-1.06, y: 0.28..1.18, z: -0.66..+0.66) + 2 rear gussets
  const leftBackstop = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.90, 1.32, 3, 0.03), M.gunmetal);
  leftBackstop.position.set(-1.19, 0.73, 0);
  leftBackstop.castShadow = true;
  leftBackstop.receiveShadow = true;
  g.add(leftBackstop);
  [-0.46, 0.46].forEach((gz) => {
    const gs = createGusset({ legX: 0.34, legY: 0.34, t: 0.16, mat: M.titanium }, M);
    gs.position.set(-1.32, 0.28, gz);
    gs.rotation.y = Math.PI;
    g.add(gs);
  });

  // 2.3 Horizontal Ejector Hydraulic Cylinder + Bushing + Pusher Plate (pushes lit block onto rollers!)
  const ejMount = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.58, 0.64, 2, 0.02), M.castIron);
  ejMount.position.set(-2.14, 0.57, 0);
  ejMount.castShadow = true;
  g.add(ejMount);

  const ejCyl = createHydraulicCylinder(
    { barrelR: 0.16, barrelH: 0.44, pilotH: 0.16, capW: 0.44, capT: 0.12, rodR: 0.075, portSide: -1, mat: M.castIron, capMat: M.titanium },
    M,
  );
  // Orient cylinder horizontally pointing along +X: local +Y -> -X (barrel back toward left), pilot -> +X into backstop
  ejCyl.rotation.z = Math.PI / 2;
  ejCyl.position.set(-1.42, 0.76, 0);
  g.add(ejCyl);

  const ejBush = createBushing(
    { innerR: 0.08, outerR: 0.15, flangeR: 0.22, height: 0.26, flangeT: 0.07, flangePos: "top", boltCount: 4, mat: M.titanium, linerMat: M.gunmetal },
    M,
  );
  ejBush.rotation.z = Math.PI / 2; // local +Y points toward -X, so flange bolts sit cleanly on left face of backstop
  ejBush.position.set(-1.19, 0.76, 0);
  g.add(ejBush);

  // 可动推料组件 (ejector)：动画中沿 +X 推出新压制的 lit 方块再收回！
  const ejector = new THREE.Group();
  const ejRod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.15, 18), M.chromeRod);
  ejRod.rotation.z = Math.PI / 2;
  ejRod.position.set(-1.58, 0.76, 0);
  ejector.add(ejRod);

  const pusherPlate = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.50, 0.70, 2, 0.015), M.titanium);
  pusherPlate.position.set(-1.02, 0.76, 0);
  pusherPlate.castShadow = true;
  ejector.add(pusherPlate);
  // Central wear pad on pusher face
  const pusherPad = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.34, 0.52, 2, 0.008), M.gunmetal);
  pusherPad.position.set(-0.985, 0.76, 0);
  ejector.add(pusherPad);
  g.add(ejector);

  // 2.4 Internal 7-Roller Powered Transfer Bed (x: 0.66..2.16, roller top tangent strictly y=0.28!)
  const rollers = [];
  const rollerGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.28, 20);
  const shaftGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.48, 12);
  for (let i = 0; i < 7; i++) {
    const rx = 0.66 + i * 0.25;
    const roller = new THREE.Mesh(rollerGeo, M.chromeRod);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(rx, 0.20, 0); // top = 0.20 + 0.08 = 0.28!
    roller.castShadow = true;
    roller.receiveShadow = true;
    g.add(roller);
    rollers.push(roller);

    const shaft = new THREE.Mesh(shaftGeo, M.gunmetal);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(rx, 0.20, 0);
    g.add(shaft);
  }
  // Front & rear roller bearing guide curbs (z=±0.74, outside lit1 ±0.58 & litMillion ±0.615!)
  [-0.74, 0.74].forEach((cz) => {
    const curb = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.16, 0.12, 2, 0.02), M.titanium);
    curb.position.set(1.45, 0.36, cz); // y: 0.28..0.44
    curb.castShadow = true;
    curb.receiveShadow = true;
    g.add(curb);
    [0.72, 1.45, 2.18].forEach((bx) => addHexBolt(g, bx, 0.44, cz, M, "y", 1));
  });
  // Chamfered exit bridge lip abutting mainBelt at x=2.34/2.35
  const exitLip = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.06, 1.32, 2, 0.012), M.titanium);
  exitLip.position.set(2.30, 0.25, 0);
  g.add(exitLip);

  // 2.5 Left Side: Lower Hydraulic Valve Cabinet + Left Infeed Portal (y∈[1.36,2.84], z∈[-0.48,+0.48]) + Flared Trough
  const leftCabinet = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.94, 2.68, 3, 0.03), M.castIron);
  leftCabinet.position.set(-2.38, 0.89, 0); // y: 0.42..1.36
  leftCabinet.castShadow = true;
  leftCabinet.receiveShadow = true;
  g.add(leftCabinet);

  // Pressure gauge mounted on left hydraulic valve cabinet (visible on -X / front-left)
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(-2.66, 0.96, 0.72);
  gaugeGroup.rotation.z = Math.PI / 2;
  const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), M.chromeRod);
  gStem.position.y = 0.04;
  const gBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 24), M.titanium);
  gBezel.position.y = 0.12;
  const gFace = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24), M.ceramicIvory);
  gFace.position.y = 0.165;
  const gNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.11), M.anodizedRed);
  gNeedle.position.set(0, 0.178, -0.02);
  gNeedle.rotation.y = 0.55;
  gaugeGroup.add(gStem, gBezel, gFace, gNeedle);
  g.add(gaugeGroup);

  // Left Portal Front & Rear Cheek Walls framing the 1.48 x 0.96 through-opening
  [-0.91, 0.91].forEach((cz) => {
    const cheek = new THREE.Mesh(new RoundedBoxGeometry(0.48, 1.48, 0.86, 3, 0.03), M.gunmetal);
    cheek.position.set(-2.38, 2.10, cz); // z: ±0.48..±1.34, y: 1.36..2.84
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    g.add(cheek);
  });

  // Left Portal Upper Lintel Beam (y: 2.84..4.06, z: -1.34..+1.34)
  const leftLintel = new THREE.Mesh(new RoundedBoxGeometry(0.50, 1.22, 2.68, 3, 0.03), M.gunmetal);
  leftLintel.position.set(-2.38, 3.45, 0);
  leftLintel.castShadow = true;
  leftLintel.receiveShadow = true;
  g.add(leftLintel);

  // Left Infeed Guide Trough (createChute horizontal: x=-2.96..-1.08, floor top y=1.46, wall top y=1.82)
  const leftTrough = createChute(
    {
      profilePts: [
        [-2.96, 1.39],
        [-1.08, 1.39],
      ],
      width: 0.76,
      wallH: 0.43, // 1.39 + 0.43 = 1.82 (< ram crosshead min 1.94!)
      wallT: 0.14, // floor top = 1.39 + 0.07 = 1.46 (< tile bottom 1.51!)
      mat: M.gunmetal,
      trimMat: M.titanium,
    },
    M,
  );
  g.add(leftTrough);

  // Flared lead-in entry wings on outer left mouth (x=-2.96 -> -3.06, widening from z=±0.45 to ±0.58)
  [-1, 1].forEach((sz) => {
    const wing = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.36, 0.09, 2, 0.015), M.titanium);
    wing.position.set(-3.00, 1.64, sz * 0.49);
    wing.rotation.y = sz * 0.48;
    wing.castShadow = true;
    g.add(wing);
  });

  // 4 triangular gusset brackets supporting the left trough on outer & inner faces of left cabinet
  [-0.32, 0.32].forEach((gz) => {
    const gOut = createGusset({ legX: 0.34, legY: 0.34, t: 0.16, mat: M.titanium }, M);
    gOut.position.set(-2.65, 1.34, gz);
    gOut.rotation.y = Math.PI;
    gOut.scale.y = -1;
    g.add(gOut);

    const gIn = createGusset({ legX: 0.38, legY: 0.36, t: 0.16, mat: M.titanium }, M);
    gIn.position.set(-2.11, 1.34, gz);
    gIn.scale.y = -1;
    g.add(gIn);
  });

  // 2.6 Right Discharge Portal: WIDE OPEN (y: 0.28..1.92, z: -1.34..+1.34) + Bolted Upper Lintel Beam
  const rightLintel = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.50, 2.68, 3, 0.03), M.gunmetal);
  rightLintel.position.set(2.38, 2.17, 0); // y: 1.92..2.42
  rightLintel.castShadow = true;
  rightLintel.receiveShadow = true;
  g.add(rightLintel);

  // Gussets bracing right lintel into front-right & rear-right columns
  [-1, 1].forEach((sz) => {
    const gr = createGusset({ legX: 0.34, legY: 0.34, t: 0.16, mat: M.titanium }, M);
    gr.position.set(2.38, 2.42, sz * 1.34);
    gr.rotation.y = sz > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(gr);
  });

  // Right upper structural cross-brace frame (y: 2.42..4.06, open truss visible when shell hidden!)
  const rightUpperBrace = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.26, 2.68, 2, 0.02), M.castIron);
  rightUpperBrace.position.set(2.38, 3.24, 0);
  g.add(rightUpperBrace);
  [-0.65, 0.65].forEach((bz) => {
    const strut = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.64, 0.22, 2, 0.02), M.castIron);
    strut.position.set(2.38, 3.24, bz);
    g.add(strut);
  });

  // Chamfered portal wear-strips on right discharge jambs
  [-1.31, 1.31].forEach((jz) => {
    const strip = new THREE.Mesh(new RoundedBoxGeometry(0.46, 1.50, 0.06, 2, 0.01), M.titanium);
    strip.position.set(2.38, 1.17, jz);
    g.add(strip);
  });

  /* =====================================================================
     STAGE 3: 四镀铬导杆与上下限位套 + 动压梁(piston) + 双主液压缸与平衡油管 + 厚壁直颈漏斗与后置偏置溜槽
     ===================================================================== */

  // 3.1 Four Precision Chrome Guide Rods + Base/Crown Flanges + Lower/Upper Hard-Stop Sleeves & Buffers
  const guideCoords = [
    [-1.86, -1.04],
    [-1.86, 1.04],
    [1.86, -1.04],
    [1.86, 1.04],
  ];
  const guideRodGeo = new THREE.CylinderGeometry(0.10, 0.10, 3.94, 24);
  const lowerStopGeo = new THREE.CylinderGeometry(0.155, 0.165, 1.44, 24);
  const upperStopGeo = new THREE.CylinderGeometry(0.16, 0.155, 0.30, 24);
  const bumperGeo = new THREE.CylinderGeometry(0.172, 0.172, 0.055, 24);

  guideCoords.forEach(([gx, gz]) => {
    // Main precision ground chrome guide rod (y: 0.28..4.22)
    const rod = new THREE.Mesh(guideRodGeo, M.chromeRod);
    rod.position.set(gx, 2.25, gz);
    rod.castShadow = true;
    g.add(rod);

    // Base rod mounting flange seated on worktable (y: 0.28..0.44)
    const baseFl = createFlange(
      { shape: "round", outerR: 0.27, innerR: 0.105, t: 0.16, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 },
      M,
    );
    baseFl.position.set(gx, 0.28, gz);
    g.add(baseFl);

    // Lower mechanical hard-stop sleeve (y: 0.44..1.88) + elastomer bumper (y: 1.88..1.94)
    const lowStop = new THREE.Mesh(lowerStopGeo, M.gunmetal);
    lowStop.position.set(gx, 1.16, gz);
    lowStop.castShadow = true;
    lowStop.receiveShadow = true;
    g.add(lowStop);

    const lowBump = new THREE.Mesh(bumperGeo, M.darkRecess);
    lowBump.position.set(gx, 1.912, gz); // top strictly at 1.94 (ram bushing bottom at max stroke 2.20!)
    g.add(lowBump);

    // Upper elastomer bumper (y: 3.71..3.76) + upper limit collar (y: 3.76..4.06) + crown socket flange (y: 4.06..4.22)
    const hiBump = new THREE.Mesh(bumperGeo, M.darkRecess);
    hiBump.position.set(gx, 3.738, gz); // bottom strictly at 3.71 (ram bushing top at rest 3.45!)
    g.add(hiBump);

    const hiStop = new THREE.Mesh(upperStopGeo, M.gunmetal);
    hiStop.position.set(gx, 3.91, gz);
    hiStop.castShadow = true;
    g.add(hiStop);

    const crownFl = createFlange(
      { shape: "round", outerR: 0.27, innerR: 0.105, t: 0.16, boltCount: 4, boltDir: -1, mat: M.titanium, bevel: 0.015 },
      M,
    );
    crownFl.position.set(gx, 4.06, gz);
    g.add(crownFl);
  });

  // 3.2 Moving Press Ram Assembly (g.userData.piston, rest position=(0, 3.45, 0), stroke down 1.05..1.25)
  const piston = new THREE.Group();
  piston.position.set(0, 3.45, 0);

  // C-Plan structural crosshead beam (ExtrudeGeometry in X-Z, height 0.52: local y ∈ [-0.26, +0.26])
  // Leaves rear central bay x ∈ [-1.58, +1.58], z ∈ [-1.45, -0.58] wide open for rear feed chute!
  {
    const cs = new THREE.Shape();
    // Shape in X-Z plane (x2d = X, y2d = -Z after rotateX(-PI/2) -> wait: rotateX(-PI/2) maps (x, y, z) -> (x, z, -y)!)
    // So y2d = -Z! Let's define coordinates with explicit zToY = (z) => -z so there's zero sign ambiguity!
    const p = (x, z) => [x, -z];
    const pts = [
      p(-2.08, -1.24),
      p(-1.60, -1.24),
      p(-1.60, -0.58),
      p(1.60, -0.58),
      p(1.60, -1.24),
      p(2.08, -1.24),
      p(2.08, 1.24),
      p(1.60, 1.24),
      p(1.60, 0.76),
      p(-1.60, 0.76),
      p(-1.60, 1.24),
      p(-2.08, 1.24),
    ];
    cs.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) cs.lineTo(pts[i][0], pts[i][1]);
    cs.closePath();

    // 4 real circular bores for the 4 guide rods at (±1.86, ±1.04)
    guideCoords.forEach(([gx, gz]) => {
      const bore = new THREE.Path();
      bore.absarc(gx, -gz, 0.14, 0, Math.PI * 2, true);
      cs.holes.push(bore);
    });

    const ramGeo = new THREE.ExtrudeGeometry(cs, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 20,
    });
    ramGeo.rotateX(-Math.PI / 2); // y runs from -0.03 to +0.49; shift -0.23 -> [-0.26, +0.26]!
    ramGeo.translate(0, -0.23, 0);
    const crosshead = new THREE.Mesh(ramGeo, M.titanium);
    crosshead.castShadow = true;
    crosshead.receiveShadow = true;
    piston.add(crosshead);

    // Front structural web recess & vertical stiffening ribs on ram front face (breaks up >2m front span!)
    const ramRecess = new THREE.Mesh(new RoundedBoxGeometry(2.88, 0.24, 0.05, 2, 0.01), M.castIron);
    ramRecess.position.set(0, 0, 0.755);
    piston.add(ramRecess);
    [-0.96, 0.0, 0.96].forEach((rx) => {
      const rib = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.30, 0.09, 2, 0.015), M.gunmetal);
      rib.position.set(rx, 0, 0.77);
      piston.add(rib);
    });
  }

  // 4 Bolted Precision Guide Bushings on ram ears (local y: -0.26..+0.26, coaxial with guide rods!)
  guideCoords.forEach(([gx, gz]) => {
    const bush = createBushing(
      { innerR: 0.104, outerR: 0.20, flangeR: 0.27, height: 0.52, flangeT: 0.10, flangePos: "both", boltCount: 4, mat: M.gunmetal, linerMat: M.titanium },
      M,
    );
    bush.position.set(gx, 0, gz);
    piston.add(bush);
  });

  // 2 Gleaming Chrome Piston Rods + Bolted Coupling Flanges at (x=±1.64, z=+0.16)
  [-1.64, 1.64].forEach((cx) => {
    const rodFl = createFlange(
      { shape: "round", outerR: 0.28, innerR: 0.14, t: 0.14, neckR: 0.19, neckH: 0.08, boltCount: 4, boltDir: 1, mat: M.gunmetal, bevel: 0.015 },
      M,
    );
    rodFl.position.set(cx, 0.26, 0.16);
    piston.add(rodFl);

    // Piston rod spans local y: +0.34..+1.84 (world 3.79..5.29 at rest; 2.54..4.04 at max stroke -> ALWAYS inside cylinder barrel 3.92..5.56!)
    const pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.50, 28), M.chromeRod);
    pRod.position.set(cx, 1.09, 0.16);
    pRod.castShadow = true;
    piston.add(pRod);
  });

  // Upper Die Bolster Plate bolted under crosshead (local y: -0.42..-0.26)
  const upperBolster = new THREE.Mesh(new RoundedBoxGeometry(2.36, 0.16, 1.28, 3, 0.025), M.gunmetal);
  upperBolster.position.set(0, -0.34, 0);
  upperBolster.castShadow = true;
  upperBolster.receiveShadow = true;
  piston.add(upperBolster);
  for (const bx of [-1.04, 1.04]) {
    for (const bz of [-0.50, 0.50]) {
      addHexBolt(piston, bx, -0.42, bz, M, "y", -1);
    }
  }

  // Semantic-Blue Forming Punch (ONLY semantic color on press engine! local y: -0.71..-0.42 -> at press1 y=2.30, bottom=1.59!)
  const punchTop = new THREE.Mesh(new RoundedBoxGeometry(2.04, 0.18, 1.18, 3, 0.03), M.anodizedBlue);
  punchTop.position.set(0, -0.51, 0); // local y: -0.60..-0.42
  punchTop.castShadow = true;
  punchTop.receiveShadow = true;
  piston.add(punchTop);

  // Lower perimeter stamping rim with recessed central relief pocket for lit block's top ridge
  const rimF = new THREE.Mesh(new RoundedBoxGeometry(2.00, 0.11, 0.24, 2, 0.02), M.anodizedBlue);
  rimF.position.set(0, -0.655, 0.46); // bottom = -0.71!
  const rimB = new THREE.Mesh(new RoundedBoxGeometry(2.00, 0.11, 0.24, 2, 0.02), M.anodizedBlue);
  rimB.position.set(0, -0.655, -0.46);
  const rimL = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.11, 0.72, 2, 0.02), M.anodizedBlue);
  rimL.position.set(-0.84, -0.655, 0);
  const rimR = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.11, 0.72, 2, 0.02), M.anodizedBlue);
  rimR.position.set(0.84, -0.655, 0);
  const pocketDark = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.02, 0.68), M.darkRecess);
  pocketDark.position.set(0, -0.605, 0);
  [rimF, rimB, rimL, rimR].forEach((m) => {
    m.castShadow = true;
    piston.add(m);
  });
  piston.add(pocketDark);

  g.add(piston);

  // 3.3 Twin Synchronized Main Hydraulic Cylinders mounted on Left & Right Crown Bridges at (x=±1.64, y=4.84, z=+0.16)
  [-1.64, 1.64].forEach((cx) => {
    const cyl = createHydraulicCylinder(
      {
        barrelR: 0.32,
        barrelH: 0.56, // top cap at 4.84 + 0.16 + 0.56 + 0.16 = 5.72
        pilotH: 0.92,  // lower gland at 4.84 - 0.92 = 3.92
        capW: 0.78,
        capT: 0.16,
        rodR: 0.14,
        portSide: -1,
        mat: M.castIron,
        capMat: M.titanium,
      },
      M,
    );
    cyl.position.set(cx, 4.84, 0.16);
    g.add(cyl);
  });

  // Hydraulic Synchronization Cross-Manifold Pipe (TubeGeometry routing cleanly behind funnel + couplings + supply down-pipe!)
  {
    const syncCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.64, 5.64, -0.34),
      new THREE.Vector3(-1.64, 5.64, -1.26),
      new THREE.Vector3(-1.10, 5.64, -1.42),
      new THREE.Vector3(0.0, 5.64, -1.45),
      new THREE.Vector3(1.10, 5.64, -1.42),
      new THREE.Vector3(1.64, 5.64, -1.26),
      new THREE.Vector3(1.64, 5.64, -0.34),
    ]);
    const syncPipe = new THREE.Mesh(new THREE.TubeGeometry(syncCurve, 44, 0.052, 12, false), M.chromeRod);
    syncPipe.castShadow = true;
    g.add(syncPipe);

    // Lower return balance pipe
    const retCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.64, 5.16, -0.34),
      new THREE.Vector3(-1.64, 5.16, -1.32),
      new THREE.Vector3(0.0, 5.16, -1.48),
      new THREE.Vector3(1.64, 5.16, -1.32),
      new THREE.Vector3(1.64, 5.16, -0.34),
    ]);
    const retPipe = new THREE.Mesh(new THREE.TubeGeometry(retCurve, 40, 0.044, 12, false), M.gunmetal);
    retPipe.castShadow = true;
    g.add(retPipe);

    // Rear T-junction coupling block bolted onto rear crown beam
    const teeBlock = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.68, 0.24, 2, 0.025), M.titanium);
    teeBlock.position.set(0, 5.38, -1.46);
    g.add(teeBlock);
    const teePost = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.42, 0.22, 2, 0.02), M.gunmetal);
    teePost.position.set(0, 4.98, -1.52);
    g.add(teePost);

    // Vertical main supply hydraulic pipe dropping down rear-left to the Left Hydraulic Valve Cabinet!
    const dropCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.64, 5.16, -1.32),
      new THREE.Vector3(-2.12, 4.98, -1.32),
      new THREE.Vector3(-2.22, 4.20, -1.24),
      new THREE.Vector3(-2.22, 1.35, -1.24),
      new THREE.Vector3(-2.28, 1.10, -1.05),
    ]);
    const dropPipe = new THREE.Mesh(new THREE.TubeGeometry(dropCurve, 36, 0.048, 12, false), M.chromeRod);
    dropPipe.castShadow = true;
    g.add(dropPipe);
    // Pipe clamping collars anchoring dropPipe to rear-left column
    [3.50, 2.20].forEach((cy) => {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 14), M.titanium);
      clamp.position.set(-2.22, cy, -1.24);
      g.add(clamp);
    });
  }

  // 3.4 Open Crown Aperture Deck + Thick-Walled Stepped-Neck Top Funnel (LatheGeometry)
  // Rectangular deck plate with real circular Ø1.32 through-hole seated across crown aperture at y=4.68..4.84
  const apertureDeck = createFlange(
    { shape: "rect", w: 1.98, d: 2.02, innerR: 0.66, t: 0.16, boltCount: 4, boltDir: 1, mat: M.gunmetal, bevel: 0.015 },
    M,
  );
  apertureDeck.position.set(0, 4.68, -0.22);
  g.add(apertureDeck);

  // Funnel Base Mounting Flange (8 uniform hex bolts around throat at y=4.84..5.00)
  const funnelFlange = createFlange(
    { shape: "round", outerR: 0.94, innerR: 0.66, t: 0.16, boltCount: 8, boltDir: 1, mat: M.titanium, bevel: 0.018 },
    M,
  );
  funnelFlange.position.set(0, 4.84, 0);
  g.add(funnelFlange);

  // Thick-walled stepped-neck funnel (LatheGeometry, watertight outward normals, y: 4.84..6.24, r_rim=1.44)
  {
    const fPts = [
      new THREE.Vector2(0.66, 4.66), // lower throat liner extending cleanly into crown bore
      new THREE.Vector2(0.74, 4.66),
      new THREE.Vector2(0.74, 5.28), // vertical straight neck (gives 0.18+ clearance to twin cylinders!)
      new THREE.Vector2(1.38, 6.14), // conical outer hopper wall
      new THREE.Vector2(1.44, 6.14), // rolled stiffening top lip
      new THREE.Vector2(1.44, 6.24),
      new THREE.Vector2(1.30, 6.24),
      new THREE.Vector2(1.30, 6.12), // inner conical wall
      new THREE.Vector2(0.66, 5.28), // inner throat wall
      new THREE.Vector2(0.66, 4.66),
    ];
    const funnelGeo = new THREE.LatheGeometry(fPts, 40);
    const funnel = new THREE.Mesh(funnelGeo, M.gunmetal);
    funnel.castShadow = true;
    funnel.receiveShadow = true;
    g.add(funnel);

    // Rolled top lip titanium accent ring (clearly readable in S1 dive & S2!)
    const lipRing = new THREE.Mesh(new THREE.TorusGeometry(1.37, 0.065, 14, 40), M.titanium);
    lipRing.rotation.x = Math.PI / 2;
    lipRing.position.y = 6.20;
    lipRing.castShadow = true;
    g.add(lipRing);
  }

  // 3.5 Rear-Offset Curved Vertical Feed Chute (Solving Conflict 1: flush under apertureDeck y=4.68, clears ram & lit1!)
  // Built cleanly with clamped cheek geometry so top ends flush at y=4.68 and bottom stays strictly z ≤ -0.64!
  {
    const chuteGroup = new THREE.Group();
    // Back spine + lower discharge apron (extruded along X: width 1.24, thickness 0.13)
    const backPts = [
      [-0.66, 4.66],
      [-0.66, 4.50],
      [-1.28, 3.86],
      [-1.28, 1.12],
      [-1.20, 0.78],
      [-1.00, 0.52],
      [-0.72, 0.39],
    ];
    const frontPts = [
      [0.52, 4.66],
      [0.52, 4.54],
      [-0.76, 3.86],
      [-0.76, 1.04],
    ];

    const chuteInner = createChute(
      {
        profilePts: backPts,
        closedTopPts: frontPts,
        width: 1.24,
        wallH: 0.46, // stays strictly behind z=-0.64 at bottom and flush at top!
        wallT: 0.12,
        mat: M.gunmetal,
        trimMat: M.titanium,
      },
      M,
    );
    chuteInner.rotation.y = -Math.PI / 2;
    chuteGroup.add(chuteInner);

    // Recessed inspection slot frame on front vertical baffle (z = -0.70, breaks up flat surface & kills light hotspot!)
    const slotRecess = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.05, 0.04, 2, 0.01), M.darkRecess);
    slotRecess.position.set(0, 2.42, -0.70);
    chuteGroup.add(slotRecess);
    [1.82, 2.42, 3.02].forEach((ry) => {
      const bar = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.07, 0.07, 2, 0.01), M.titanium);
      bar.position.set(0, ry, -0.69);
      chuteGroup.add(bar);
    });

    // Lower curved feed transition tongue flush with rearDieSill (y=0.38, z=-0.66..-0.86)
    const tongue = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.08, 0.24, 2, 0.015), M.titanium);
    tongue.position.set(0, 0.37, -0.76);
    tongue.rotation.x = 0.22;
    chuteGroup.add(tongue);

    g.add(chuteGroup);
  }

  // Two bolted support brackets + gussets anchoring rearChute firmly to Rear Mid Cross-Beam (y=2.45, z=-1.43)
  [-0.56, 0.56].forEach((bx) => {
    const brk = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.34, 0.24, 2, 0.02), M.titanium);
    brk.position.set(bx, 2.45, -1.40);
    g.add(brk);
    const gs = createGusset({ legX: 0.26, legY: 0.32, t: 0.14, cutoutR: 0, mat: M.titanium }, M);
    gs.position.set(bx, 2.28, -1.43);
    gs.rotation.y = -Math.PI / 2;
    gs.scale.y = -1;
    g.add(gs);
  });

  /* =====================================================================
     STAGE 4: 可拆外壳组件（全部标记 isShell: true，预览页可一键隐藏，螺栓真实压于板角）
     ===================================================================== */
  const shellGroup = new THREE.Group();
  shellGroup.userData.isShell = true;

  // Helper: bolted light-grey titanium shell panel with machined cooling louvers
  function addBoltedPanel(w, h, t, cx, cy, cz, axis = "x", sign = 1, louvers = 3) {
    const pg = new THREE.Group();
    const plate = new THREE.Mesh(new RoundedBoxGeometry(w, h, t, 2, 0.018), M.titanium);
    plate.castShadow = true;
    plate.receiveShadow = true;
    pg.add(plate);

    // Recessed cooling louver slots (prevents blank flat slabs!)
    if (louvers > 0) {
      const lw = w * 0.62;
      const step = (h * 0.56) / Math.max(1, louvers);
      for (let i = 0; i < louvers; i++) {
        const ly = -h * 0.28 + (i + 0.5) * step;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.045, t + 0.015), M.darkRecess);
        slot.position.set(0, ly, 0);
        const slat = new THREE.Mesh(new RoundedBoxGeometry(lw, 0.04, 0.05, 1, 0.008), M.gunmetal);
        slat.position.set(0, ly + 0.02, t * 0.45);
        slat.rotation.x = 0.42;
        pg.add(slot, slat);
      }
    }

    // 4 real corner bolts seated flush on panel front face (+Z local)
    const bx = w / 2 - 0.12;
    const by = h / 2 - 0.12;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        addHexBolt(pg, sx * bx, sy * by, t / 2, M, "z", 1);
      }
    }

    pg.position.set(cx, cy, cz);
    if (axis === "x") {
      pg.rotation.y = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (axis === "z" && sign < 0) {
      pg.rotation.y = Math.PI;
    }
    shellGroup.add(pg);
    return pg;
  }

  // 4.1 Right Upper Removable Bolted Access Shroud (y: 2.46..4.02, leaving Right Discharge Portal y=0.28..1.92 100% OPEN!)
  addBoltedPanel(2.58, 1.54, 0.08, 2.68, 3.24, 0, "x", 1, 4);

  // 4.2 Left Side Removable Service Fairings (framing cleanly around Left Infeed Portal, Trough Gussets z=±0.32 & Pressure Gauge z=+0.72!)
  addBoltedPanel(2.58, 1.14, 0.08, -2.68, 3.45, 0, "x", -1, 3);
  addBoltedPanel(0.84, 0.86, 0.08, -2.68, 0.89, -0.88, "x", -1, 2);

  // 4.3 Rear 3-Panel Ventilated Inspection Shroud (split into 3 bolted panels so no >2m flat plate!)
  addBoltedPanel(1.26, 3.52, 0.08, -1.56, 2.24, -1.92, "z", -1, 5);
  addBoltedPanel(1.72, 3.52, 0.08, 0.0, 2.24, -1.92, "z", -1, 6);
  addBoltedPanel(1.26, 3.52, 0.08, 1.56, 2.24, -1.92, "z", -1, 5);

  // 4.4 Crown Front Removable Service Hatch Covers (seated inside left & right bays of crownFront C-channel)
  addBoltedPanel(1.42, 0.34, 0.06, -1.90, 4.53, 1.85, "z", 1, 0);
  addBoltedPanel(1.42, 0.34, 0.06, 1.90, 4.53, 1.85, "z", 1, 0);

  // 4.5 Front Tempered Safety Viewing Shield (mounted in real bolted 4-sided aluminum clamping rails on front columns!)
  {
    const topRail = new THREE.Mesh(new RoundedBoxGeometry(4.24, 0.11, 0.12, 2, 0.018), M.titanium);
    topRail.position.set(0, 4.00, 1.72);
    const botRail = new THREE.Mesh(new RoundedBoxGeometry(4.24, 0.09, 0.12, 2, 0.015), M.titanium);
    botRail.position.set(0, 0.46, 1.72);
    const railL = new THREE.Mesh(new RoundedBoxGeometry(0.11, 3.62, 0.12, 2, 0.018), M.titanium);
    railL.position.set(-2.08, 2.23, 1.72);
    const railR = new THREE.Mesh(new RoundedBoxGeometry(0.11, 3.62, 0.12, 2, 0.018), M.titanium);
    railR.position.set(2.08, 2.23, 1.72);
    shellGroup.add(topRail, botRail, railL, railR);

    // 4 real clamping bolts fastening the safety window frame onto the front columns
    for (const bx of [-2.08, 2.08]) {
      for (const by of [0.56, 3.92]) {
        addHexBolt(shellGroup, bx, by, 1.78, M, "z", 1);
      }
    }

    // Ultra-clear safety glass seated cleanly inside the 4 rails (never veils interior!)
    const glassMat = isTokenM(M)
      ? new TokenOverlayMaterial({
          color: UI_TOKENS.bgSurface,
          opacity: 0.08,
          mode: "glass",
        })
      : isPipeM(M)
      ? new PipelineMaterial({
          color: 0xd8e2ec,
          roughness: 0.08,
          metalness: 0.0,
          transparent: true,
          opacity: 0.04,
          depthWrite: false,
          surface: "void surface(inout Surface s){ s.specular *= 0.16; s.albedo *= 0.22; }",
        })
      : new THREE.MeshStandardMaterial({
          color: 0xa8c0d8,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.075,
          depthWrite: false,
        });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 3.44), glassMat);
    glass.position.set(0, 2.23, 1.72);
    glass.userData.noShadow = true;
    shellGroup.add(glass);
  }

  g.add(shellGroup);

  // 4.6 Optical Scan Bar (zero-bloom oscilloscope scan curtain)
  const scanBarMat = isTokenM(M)
    ? new TokenOverlayMaterial({
        color: UI_TOKENS.accentConst,
        opacity: 0.0,
        mode: "scan",
      })
    : isPipeM(M)
    ? new PipelineMaterial({
        color: 0x5f86d6,
        emissive: 0x5f86d6,
        emissiveIntensity: 1.0,
        roughness: 0.2,
        metalness: 0.0,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        surface: /* glsl */ `
void surface(inout Surface s) {
  float edge = 1.0 - smoothstep(0.30, 0.50, abs(vUv.y - 0.5));
  float core = smoothstep(0.18, 0.0, abs(vObjectPosition.x) / 0.06);
  s.albedo *= 0.25;
  s.emissive *= (0.55 + 0.85 * core);
  s.alpha *= edge * (0.28 + 0.42 * core);
}`,
      })
    : makeSelfLitMat(M, { color: UI_TOKENS.accentConst, opacity: 0.0 });
  const scanBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.6, 2.5),
    scanBarMat,
  );
  scanBar.position.set(-1.6, 2.0, 0.25);
  scanBar.userData.noShadow = true;
  g.add(scanBar);

  g.userData = { piston, scanBar, shellGroup, ejector, rollers };
  return g;
}

/** 第二阶段重构：底层 Eq.refl 双钥匙金库大锁（4 组锚固支脚 + 法兰承重机架 + 真钥匙槽导轨 + 轴承座转芯 + 锁销双导套） */
export function createEqReflVaultLock(M) {
  const g = new THREE.Group();

  // 4 组落地锚固支脚（y=0，彻底告别底座直接贴地砖）
  [-4.75, -1.65, 1.65, 4.75].forEach((fx) => {
    [-1.08, 1.08].forEach((fz) => {
      const foot = createMachineFoot({ w: 0.92, d: 0.78, padT: 0.10, neckR: 0.22, totalH: 0.18 }, M);
      foot.position.set(fx, 0, fz);
      g.add(foot);
    });
  });

  // 底座与顶梁（分块带前端 C 形凹槽加强肋，杜绝 >2m 空白大平板）
  const base = new THREE.Mesh(new RoundedBoxGeometry(10.8, 0.78, 2.9, 4, 0.08), M.castIron);
  base.position.y = 0.56; // y: 0.17..0.95
  const topBeam = new THREE.Mesh(new RoundedBoxGeometry(10.8, 1.12, 2.9, 4, 0.08), M.castIron);
  topBeam.position.y = 4.68; // y: 4.12..5.24
  const midPillar = new THREE.Mesh(new RoundedBoxGeometry(2.85, 3.25, 2.35, 4, 0.07), M.gunmetal);
  midPillar.position.set(0, 2.58, -0.22);
  const leftWall = new THREE.Mesh(new RoundedBoxGeometry(1.15, 3.25, 2.9, 4, 0.07), M.gunmetal);
  leftWall.position.set(-4.82, 2.58, 0);
  const rightWall = new THREE.Mesh(new RoundedBoxGeometry(1.15, 3.25, 2.9, 4, 0.07), M.gunmetal);
  rightWall.position.set(4.82, 2.58, 0);
  [base, topBeam, midPillar, leftWall, rightWall].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  });

  // 正面顶/底连接法兰压板 + 真实压紧六角螺栓（每颗螺栓压在真实法兰板上）
  for (const bx of [-4.82, 4.82]) {
    const botPlate = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.52, 0.12, 2, 0.02), M.titanium);
    botPlate.position.set(bx, 0.62, 1.46);
    const topPlate = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.62, 0.12, 2, 0.02), M.titanium);
    topPlate.position.set(bx, 4.68, 1.46);
    g.add(botPlate, topPlate);
    for (const dx of [-0.42, 0.42]) {
      addHexBolt(g, bx + dx, 0.62, 1.52, M, "z", 1);
      addHexBolt(g, bx + dx, 4.68, 1.52, M, "z", 1);
    }
  }
  // 顶梁正面分槽压条（打破 10.8m 顶梁平直立面）
  [-2.8, 2.8].forEach((tx) => {
    const recess = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.36, 0.06, 2, 0.015), M.darkRecess);
    recess.position.set(tx, 4.68, 1.44);
    g.add(recess);
  });

  // 左右真钥匙孔槽：外圈 45° 导入倒角锁框 + 真凹腔（容纳 1.78×1.26 lit 方块）+ 槽底双滑轨
  [-2.8, 2.8].forEach((kx) => {
    const kw = 2.08, kh = 1.56, kd = 2.56, kt = 0.20;
    const tBar = new THREE.Mesh(new RoundedBoxGeometry(kw + kt * 2, kt, kd, 3, 0.03), M.titanium);
    tBar.position.set(kx, 2.58 + kh / 2 + kt / 2, 0.04);
    const bBar = new THREE.Mesh(new RoundedBoxGeometry(kw + kt * 2, kt, kd, 3, 0.03), M.titanium);
    bBar.position.set(kx, 2.58 - kh / 2 - kt / 2, 0.04);
    const lBar = new THREE.Mesh(new RoundedBoxGeometry(kt, kh + kt * 2, kd, 3, 0.03), M.gunmetal);
    lBar.position.set(kx - kw / 2 - kt / 2, 2.58, 0.04);
    const rBar = new THREE.Mesh(new RoundedBoxGeometry(kt, kh + kt * 2, kd, 3, 0.03), M.gunmetal);
    rBar.position.set(kx + kw / 2 + kt / 2, 2.58, 0.04);
    const back = new THREE.Mesh(new RoundedBoxGeometry(kw + 0.1, kh + 0.1, 0.20, 2, 0.02), M.darkRecess);
    back.position.set(kx, 2.58, -1.16);
    [tBar, bBar, lBar, rBar, back].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
    // 槽内底部双镀铬滑轨（承托插入的 lit 方块）
    [-0.62, 0.62].forEach((rx) => {
      const rail = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.06, 2.2, 2, 0.01), M.chromeRod);
      rail.position.set(kx + rx, 2.58 - kh / 2 + 0.03, 0.06);
      g.add(rail);
    });
  });

  // 中央转芯轴承座（真实带顶部双锁销开口槽的精密法兰，锁销沿剪切线落位绝不穿模！）
  {
    const outerR = 1.18;
    const innerR = 0.875;
    // 从右侧锁销角开始绕下方 270°+ 形成真开槽 C 形锁壳（顶部 x ∈ [-0.80, +0.80] 留出锁销通道！）
    const gapAng = Math.asin(0.76 / outerR); // ~0.70 rad
    const aStart = Math.PI / 2 + gapAng;
    const aEnd = Math.PI * 2 + (Math.PI / 2 - gapAng);
    const housingShape = new THREE.Shape();
    housingShape.absarc(0, 0, outerR, aStart, aEnd, false);
    const inGapAng = Math.asin(0.76 / innerR);
    housingShape.absarc(0, 0, innerR, Math.PI * 2 + (Math.PI / 2 - inGapAng), Math.PI / 2 + inGapAng, true);
    housingShape.closePath();
    const housingGeo = new THREE.ExtrudeGeometry(housingShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2,
      curveSegments: 48,
    });
    const coreHousing = new THREE.Mesh(housingGeo, M.titanium);
    coreHousing.position.set(0, 2.58, 0.92);
    coreHousing.castShadow = true;
    coreHousing.receiveShadow = true;
    g.add(coreHousing);
    // 下半周 6 颗真实紧固六角螺栓（完全避开顶部锁销通道）
    const boltR = (outerR + innerR) * 0.5;
    for (let i = 0; i < 6; i++) {
      const ang = aStart + 0.22 + (i / 5) * (aEnd - aStart - 0.44);
      addHexBolt(g, Math.cos(ang) * boltR, 2.58 + Math.sin(ang) * boltR, 1.178, M, "z", 1);
    }
    // 两根锁销之间的中心定位隔块（位于 x ∈ [-0.26, +0.26]，精准隔开两销！）
    const centerBridge = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.34, 0.24, 2, 0.02), M.gunmetal);
    centerBridge.position.set(0, 3.60, 1.04);
    centerBridge.castShadow = true;
    g.add(centerBridge);
  }

  // 中央转芯（外径严格 r=0.86：在 x=±0.56 处的剪切线 y = 2.58 + sqrt(0.86^2 - 0.56^2) = 3.233！）
  const coreMat = M.gunmetal.clone();
  if (coreMat.isTokenSurfaceMaterial && coreMat.uniforms?.uAutoEdge) {
    coreMat.uniforms.uAutoEdge.value = 1.0;
  }
  const coreDrum = new THREE.Group();
  coreDrum.position.set(0, 2.58, 1.04);
  const drumPts = [
    new THREE.Vector2(0.01, -0.22),
    new THREE.Vector2(0.86, -0.22),
    new THREE.Vector2(0.86, 0.14),
    new THREE.Vector2(0.79, 0.22),
    new THREE.Vector2(0.62, 0.22),
    new THREE.Vector2(0.58, 0.17),
    new THREE.Vector2(0.01, 0.17),
  ];
  const drum = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 48), coreMat);
  drum.rotation.x = Math.PI / 2;
  drum.castShadow = true;
  const bevelRing = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.048, 16, 48), M.titanium);
  bevelRing.position.z = 0.20;
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.14, 0.46, 3, 0.03), M.darkRecess);
  coreDrum.add(drum, bevelRing, slot);
  g.add(coreDrum);

  // 两根黄铜弹子锁销 + 上横梁真实带法兰导套（严格按真实弹子锁剪切线设计：落位 y=3.25 时底端齐平 y=3.24 贴合转芯外缘，旋转 90° 零穿模！）
  [-0.56, 0.56].forEach((px) => {
    const pinGuide = createBushing(
      { innerR: 0.20, outerR: 0.28, flangeR: 0.36, height: 0.54, flangeT: 0.10, flangePos: "top", boltCount: 4, mat: M.titanium, linerMat: M.castIron },
      M,
    );
    pinGuide.position.set(px, 3.84, 1.06); // y: 3.57..4.11（紧贴顶梁底面 y=4.12，下沿留出清晰锁销落位行程！）
    g.add(pinGuide);
    // 顶梁上沿导向护圈（锁销静止上抬时由此伸出，视觉清晰）
    const topCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.12, 24), M.titanium);
    topCollar.position.set(px, 5.26, 1.06);
    g.add(topCollar);
  });

  // 锁销车削轮廓（局部 y ∈ [-0.01, +0.96]：静止 y=4.12 时底端 4.11 藏入导套，落位 y=3.25 时底端 3.240 精准吻合 3.233 剪切线！）
  const pinPts = [
    new THREE.Vector2(0.01, -0.01),
    new THREE.Vector2(0.13, -0.01),
    new THREE.Vector2(0.18, 0.07),
    new THREE.Vector2(0.18, 0.88),
    new THREE.Vector2(0.23, 0.90),
    new THREE.Vector2(0.23, 0.96),
    new THREE.Vector2(0.01, 0.96),
  ];
  const pinGeo = new THREE.LatheGeometry(pinPts, 28);
  const pin1 = new THREE.Mesh(pinGeo, M.brushedBrass);
  pin1.position.set(-0.56, 4.12, 1.06);
  pin1.castShadow = true;
  const pin2 = new THREE.Mesh(pinGeo, M.brushedBrass);
  pin2.position.set(0.56, 4.12, 1.06);
  pin2.castShadow = true;
  g.add(pin1, pin2);

  // 顶部螺栓固定状态灯座
  const lampHousing = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.36, 0.48, 3, 0.04), M.gunmetal);
  lampHousing.position.set(0, 5.40, 1.18);
  lampHousing.castShadow = true;
  g.add(lampHousing);
  [-2.14, 2.14].forEach((lx) => addHexBolt(g, lx, 5.40, 1.42, M, "z", 1));

  const lampMat = makeDynMat(M, { color: 0x2a2c32, roughness: 0.32, metalness: 0.18, emissive: 0x000000, emissiveIntensity: 0 });
  const lamp = new THREE.Mesh(new RoundedBoxGeometry(4.0, 0.18, 0.38, 2, 0.025), lampMat);
  lamp.position.set(0, 5.40, 1.26);
  g.add(lamp);

  g.userData = { coreDrum, coreMat, bevelRing, pin1, pin2, lampMat };
  return g;
}

/** 第二阶段重构：锁体左侧内置 whnf 压折机（4 支脚 + 4 H柱+法兰角撑 + 双直线导轨 + 导套龙门与光学吊臂 + 支承式快速滑道） */
export function createWhnfPress(M) {
  const g = new THREE.Group();

  // 4 组锚固支脚 + 带凹槽机座平台
  for (const sx of [-3.92, 3.92]) {
    for (const sz of [-2.44, 2.44]) {
      const foot = createMachineFoot({ w: 0.86, d: 0.86, padT: 0.10, neckR: 0.22, totalH: 0.18 }, M);
      foot.position.set(sx, 0, sz);
      g.add(foot);
    }
  }
  const floor = new THREE.Mesh(new RoundedBoxGeometry(8.3, 0.24, 5.5, 4, 0.05), M.castIron);
  floor.position.y = 0.28; // y: 0.16..0.40
  floor.receiveShadow = true;
  floor.castShadow = true;
  g.add(floor);

  // 4 根立柱 + 底法兰 + 顶法兰 + 角撑 + 纤细祖母绿状态指示条
  for (const sx of [-3.92, 3.92]) {
    for (const sz of [-2.44, 2.44]) {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.36, 4.92, 0.36, 3, 0.04), M.gunmetal);
      col.position.set(sx, 2.86, sz);
      col.castShadow = true;
      col.receiveShadow = true;
      g.add(col);

      const bFl = createFlange({ shape: "rect", w: 0.64, d: 0.64, t: 0.14, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 }, M);
      bFl.position.set(sx, 0.40, sz);
      g.add(bFl);
      const tFl = createFlange({ shape: "rect", w: 0.64, d: 0.64, t: 0.14, boltCount: 4, boltDir: -1, mat: M.titanium, bevel: 0.015 }, M);
      tFl.position.set(sx, 5.14, sz);
      g.add(tFl);

      const gs = createGusset({ legX: 0.38, legY: 0.38, t: 0.14, mat: M.titanium }, M);
      gs.position.set(sx - Math.sign(sx) * 0.18, 5.14, sz);
      gs.scale.y = -1;
      if (sx > 0) gs.rotation.y = Math.PI;
      g.add(gs);

      if (sz > 0) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.3, 0.06), M.anodizedGreen);
        strip.position.set(sx, 2.86, sz + 0.17);
        g.add(strip);
      }
    }
  }

  // 双顶梁 + 镀铬直线导轨 + 端限位挡块
  [-2.44, 2.44].forEach((rz) => {
    const topBeam = new THREE.Mesh(new RoundedBoxGeometry(8.3, 0.32, 0.38, 3, 0.04), M.gunmetal);
    topBeam.position.set(0, 5.42, rz);
    topBeam.castShadow = true;
    g.add(topBeam);
    const guideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 7.6, 16), M.chromeRod);
    guideRod.rotation.z = Math.PI / 2;
    guideRod.position.set(0, 5.12, rz - Math.sign(rz) * 0.16);
    g.add(guideRod);
  });

  // 移动式扫描龙门桥（含两端导套滑车 + 竖向光学吊臂真连接扫描环，告别悬空绿环！）
  const gantry = new THREE.Group();
  gantry.position.set(0, 4.98, 0);
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.30, 5.28, 3, 0.04), M.titanium);
  bridge.castShadow = true;
  gantry.add(bridge);
  [-2.44, 2.44].forEach((cz) => {
    const carriage = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.44, 0.56, 2, 0.03), M.gunmetal);
    carriage.position.set(0, 0.14, cz);
    carriage.castShadow = true;
    gantry.add(carriage);
  });
  // 连接龙门与扫描环的可伸缩机械光学吊臂（高度单位 1.0，由 world3d 动态伸缩直抵扫描环顶！）
  const dropMast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.0, 16), M.chromeRod);
  dropMast.position.set(0, -0.5, 0.65);
  const mastFl = createFlange({ shape: "round", outerR: 0.18, innerR: 0.08, t: 0.10, boltCount: 4, boltDir: -1, mat: M.gunmetal, bevel: 0.01 }, M);
  mastFl.position.set(0, -0.15, 0.65);
  gantry.add(dropMast, mastFl);

  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.05, 16, 44),
    makeSelfLitMat(M, { color: UI_TOKENS.accentLambda, opacity: 0.0, mode: "scan" }),
  );
  scanRing.position.set(0, -1.6, 0.65);
  scanRing.userData.noShadow = true;
  gantry.add(scanRing);
  g.add(gantry);

  // reduce_nat 精密快速滑道（带真实立柱支承座与法兰，间距 ±3.15 避开 Nat.add，按透明度显隐！）
  const fastRail = new THREE.Group();
  fastRail.position.set(0.8, 1.75, 0);
  const fastRailMat = makeDynMat(M, { color: COLORS.okGreen, roughness: 0.34, metalness: 0.35, emissive: COLORS.okGreen, emissiveIntensity: 0.25, transparent: true, opacity: 0.0 });
  const bed = new THREE.Mesh(new RoundedBoxGeometry(7.9, 0.22, 1.62, 3, 0.04), fastRailMat);
  bed.userData.noShadow = true;
  fastRail.add(bed);
  [-3.15, 3.15].forEach((px) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.24, 1.18, 2, 0.025), M.gunmetal);
    leg.position.set(px, -0.73, 0);
    leg.castShadow = true;
    const fl = createFlange({ shape: "rect", w: 0.56, d: 1.48, t: 0.12, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 }, M);
    fl.position.set(px, -1.35, 0);
    fastRail.add(leg, fl);
  });
  fastRail.visible = false;
  g.add(fastRail);

  g.userData = { gantry, scanRing, dropMast, fastRail, fastRailMat };
  return g;
}

/** 第二阶段重构：S7 CPU 硅片 + 8 条红铜总线 + 落地限位门 + 多模块钟表风 ADD ALU（彻底消灭空白灰盒！）+ 落地 Expr 承接台 */
export function createCpuWafer(M) {
  const g = new THREE.Group();

  // 带外框护边与凹槽总线床的多级基座
  const wafer = new THREE.Mesh(new RoundedBoxGeometry(20.5, 0.65, 14.2, 4, 0.08), M.castIron);
  wafer.position.y = -0.325;
  wafer.receiveShadow = true;
  g.add(wafer);
  // 基座前后装饰压条（打破 20.5m 空白边沿）
  [-6.85, 6.85].forEach((rz) => {
    const trim = new THREE.Mesh(new RoundedBoxGeometry(19.8, 0.12, 0.36, 2, 0.02), M.gunmetal);
    trim.position.set(0, 0.04, rz);
    g.add(trim);
    [-9.2, -3.0, 3.0, 9.2].forEach((bx) => addHexBolt(g, bx, 0.10, rz, M, "y", 1));
  });

  // 8 条红铜比特通道 + 端头接线法兰
  const lanes = [];
  for (let i = 0; i < 8; i++) {
    const lz = -3.15 + i * 0.9;
    const trough = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.04, 0.42), M.darkRecess);
    trough.position.set(-1.5, 0.02, lz);
    const rail = new THREE.Mesh(new RoundedBoxGeometry(16.2, 0.10, 0.18, 2, 0.02), M.anodizedOrange);
    rail.position.set(-1.5, 0.06, lz);
    rail.castShadow = true;
    const termL = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.16, 0.34, 2, 0.02), M.titanium);
    termL.position.set(-9.55, 0.08, lz);
    g.add(trough, rail, termL);
    lanes.push(lz);
  }

  // 落地式窄缝比特限位闸门（两侧真立柱 + 底法兰 + 角撑，不再悬空！）
  const gateGroup = new THREE.Group();
  [-4.35, 4.35].forEach((pz) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.56, 1.80, 0.52, 3, 0.04), M.gunmetal);
    post.position.set(-2.2, 0.90, pz);
    post.castShadow = true;
    const fl = createFlange({ shape: "rect", w: 0.88, d: 0.82, t: 0.14, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 }, M);
    fl.position.set(-2.2, 0, pz);
    gateGroup.add(post, fl);
  });
  const barrierTop = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.86, 8.3, 4, 0.06), M.gunmetal);
  barrierTop.position.set(-2.2, 1.30, 0);
  barrierTop.castShadow = true;
  gateGroup.add(barrierTop);
  const warnMat = makeDynMat(M, { color: 0x3b2226, roughness: 0.36, metalness: 0.18, emissive: 0x000000, emissiveIntensity: 0 });
  const warnBar = new THREE.Mesh(new RoundedBoxGeometry(0.30, 0.22, 8.0, 3, 0.03), warnMat);
  warnBar.position.set(-2.2, 1.84, 0);
  gateGroup.add(warnBar);
  g.add(gateGroup);

  // 彻底重构 S7 大号 ADD ALU 封装（分块、散热片、寄存器窗、16 根弯脚黄铜引脚 + 铭牌，绝非空白灰盒！）
  const aluGroup = new THREE.Group();
  aluGroup.position.set(1.6, 0, 0);
  // 下层陶瓷/黑钢基板（y: 0..0.52）
  const aluSub = new THREE.Mesh(new RoundedBoxGeometry(3.45, 0.52, 8.65, 3, 0.05), M.castIron);
  aluSub.position.y = 0.26;
  aluSub.castShadow = true;
  aluSub.receiveShadow = true;
  aluGroup.add(aluSub);
  // 中层 10 片铣削散热鳍片（y: 0.54..1.28）
  const aluCore = new THREE.Mesh(new RoundedBoxGeometry(2.86, 0.78, 7.95, 2, 0.03), M.darkRecess);
  aluCore.position.y = 0.90;
  aluGroup.add(aluCore);
  for (let k = 0; k < 10; k++) {
    const fz = -3.65 + k * 0.81;
    const fin = new THREE.Mesh(new RoundedBoxGeometry(3.36, 0.66, 0.16, 2, 0.02), M.gunmetal);
    fin.position.set(0, 0.90, fz);
    fin.castShadow = true;
    aluGroup.add(fin);
  }
  // 顶层三段分块黄铜压边顶盖（打破 8.5m 长板！）
  [-2.75, 0.0, 2.75].forEach((bz, idx) => {
    const blen = idx === 1 ? 3.1 : 2.35;
    const cap = new THREE.Mesh(new RoundedBoxGeometry(3.32, 0.42, blen, 3, 0.05), M.gunmetal);
    cap.position.set(0, 1.48, bz);
    cap.castShadow = true;
    cap.receiveShadow = true;
    aluGroup.add(cap);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(3.14, 0.08, blen - 0.22, 2, 0.015), M.titanium);
    frame.position.set(0, 1.70, bz);
    aluGroup.add(frame);
    for (const sx of [-1.36, 1.36]) {
      for (const sz of [-(blen / 2 - 0.28), blen / 2 - 0.28]) {
        addHexBolt(aluGroup, sx, 1.74, bz + sz, M, "y", 1);
      }
    }
  });
  // 中段顶面蚀刻 ADD 8-BIT 工艺铭牌（768x640 精确匹配 2.75x2.35 平面长宽比，零字体拉伸，支持 S6→S7 特写变形镜头超清可读！）
  const aluTex = createCanvasTex(768, 640, (ctx, w, h) => {
    ctx.fillStyle = UI_TOKEN_CSS.bgSurface;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = UI_TOKEN_CSS.accentProof;
    ctx.fillRect(0, 0, 20, h);
    ctx.strokeStyle = UI_TOKEN_CSS.borderSubtle;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = UI_TOKEN_CSS.textMuted;
    ctx.font = "600 40px Inter, 'PingFang SC', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("CPU ALU · 8-BIT", 60, 125);
    ctx.fillStyle = UI_TOKEN_CSS.textPrimary;
    ctx.font = "700 62px 'JetBrains Mono', monospace";
    ctx.fillText("ADD 0001 + 0001", 60, 310, w - 96);
    ctx.fillStyle = UI_TOKEN_CSS.accentProof;
    ctx.font = "700 64px 'JetBrains Mono', monospace";
    ctx.fillText("→ 0010", 60, 465, w - 96);
  });
  const aluPlate = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 2.35), makePlateMat(M, aluTex, { roughness: 0.34, metalness: 0.18 }));
  aluPlate.rotation.x = -Math.PI / 2;
  aluPlate.position.set(0, 1.755, 0);
  aluGroup.add(aluPlate);
  // 左右各 8 根阶梯弯脚 IC 引脚直插 8 条陶土橙总线（保留金色仅用于同构证毕）
  for (let i = 0; i < 8; i++) {
    const lz = lanes[i];
    [-1, 1].forEach((dir) => {
      const shoulder = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.16, 0.22, 2, 0.025), M.titanium);
      shoulder.position.set(dir * 1.88, 0.26, lz);
      const footPin = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.18, 0.24, 2, 0.02), M.anodizedOrange);
      footPin.position.set(dir * 2.12, 0.12, lz);
      aluGroup.add(shoulder, footPin);
    });
  }
  g.add(aluGroup);

  // 8 枚祖母绿具体比特滑块
  const bits = [];
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.36, 0.44, 3, 0.05), M.anodizedGreen);
    b.position.set(-7.5, 0.24, lanes[i]);
    b.castShadow = true;
    g.add(b);
    bits.push(b);
  }

  const blockedCrate = createFvarCrate("x", M, 1.12);
  blockedCrate.position.set(-8.5, 0.8, 0);
  g.add(blockedCrate);

  // 右侧：落地式 Expr 承接工位（4 支脚 + 后置悬臂龙门真实吊装 bracket！）
  const exprTray = new THREE.Group();
  exprTray.position.set(11.6, 0, 0);
  for (const fx of [-3.2, 3.2]) {
    for (const fz of [-2.7, 2.7]) {
      const foot = createMachineFoot({ w: 0.78, d: 0.78, padT: 0.09, neckR: 0.20, totalH: 0.16 }, M);
      foot.position.set(fx, 0, fz);
      exprTray.add(foot);
    }
  }
  const trayBase = new THREE.Mesh(new RoundedBoxGeometry(7.3, 0.32, 6.3, 4, 0.06), M.castIron);
  trayBase.position.y = 0.30;
  trayBase.receiveShadow = true;
  trayBase.castShadow = true;
  exprTray.add(trayBase);
  // 后置支承立柱与悬臂梁连接 bracket 顶座（消除支架悬空）
  const trayPost = new THREE.Mesh(new RoundedBoxGeometry(0.46, 3.9, 0.46, 3, 0.04), M.gunmetal);
  trayPost.position.set(0, 2.38, -2.55);
  const trayArm = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.38, 2.95, 3, 0.04), M.gunmetal);
  trayArm.position.set(0, 4.14, -1.22);
  const trayDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.76, 20), M.titanium);
  trayDrop.position.set(0, 3.74, 0);
  const trayGs = createGusset({ legX: 0.56, legY: 0.56, t: 0.16, mat: M.titanium }, M);
  trayGs.position.set(0, 3.95, -2.32);
  trayGs.rotation.y = -Math.PI / 2;
  trayGs.scale.y = -1;
  exprTray.add(trayPost, trayArm, trayDrop, trayGs);

  const bracket = createAppBracket(3.1, 1.4, M, 0.9);
  bracket.position.set(0, 3.05, 0);
  exprTray.add(bracket);
  const trayCrate = createFvarCrate("x", M, 0.92);
  trayCrate.position.set(-1.55, 1.25, 0);
  const trayLit0 = createLitBlock("0", M, 0.86);
  trayLit0.position.set(1.55, 1.25, 0);
  exprTray.add(trayCrate, trayLit0);
  g.add(exprTray);

  g.userData = { bits, blockedCrate, warnMat, exprTray, trayCrate, trayLit0, bracket, aluGroup, gateGroup };
  return g;
}

/** 第二阶段重构：S8–S9 精密金属滑轨分拣工位（压板导轨 + 法兰转盘拨叉 + 角撑悬臂读头 + 精致扫描环 + 落地规则立牌 + 轴承滑台） */
export function createPrecisionSorter(M) {
  const g = new THREE.Group();

  // 与摄影棚同系深色精密平台底板（在 Pipeline 模式下作为工位基台，边沿带倒角）
  const ground = new THREE.Mesh(new RoundedBoxGeometry(36, 0.65, 26, 3, 0.08), M.castIron);
  ground.position.set(4, -0.325, 0);
  ground.receiveShadow = true;
  g.add(ground);

  function addGuideRail(x0, z0, x1, z1, accentMat = null) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dz, dx);
    const tg = new THREE.Group();
    tg.position.set(x0, 0, z0);
    tg.rotation.y = -angle;

    const base = new THREE.Mesh(new RoundedBoxGeometry(len, 0.14, 1.68, 3, 0.03), M.gunmetal);
    base.position.set(len / 2, 0.07, 0);
    base.receiveShadow = true;
    tg.add(base);

    // 规律间距的压轨夹板（每 2.4 单位一套，压紧导轨）
    const clampCount = Math.max(2, Math.floor(len / 2.6));
    for (let i = 0; i <= clampCount; i++) {
      const cx = (i / clampCount) * (len - 0.6) + 0.3;
      const tie = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.06, 1.84, 2, 0.01), M.titanium);
      tie.position.set(cx, 0.14, 0);
      tg.add(tie);
    }

    [-0.56, 0.56].forEach((rz) => {
      const r = new THREE.Mesh(new RoundedBoxGeometry(len, 0.14, 0.12, 2, 0.03), M.chromeRod);
      r.position.set(len / 2, 0.21, rz);
      r.castShadow = true;
      tg.add(r);
    });

    if (accentMat) {
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, 0.04, 0.18), accentMat);
      inlay.position.set(len / 2, 0.155, 0);
      tg.add(inlay);
    }
    g.add(tg);
    return tg;
  }

  // 严格几何解耦的三岔道岔交汇区（偏角 θ = atan(0.34) = 0.327848 rad，两分叉起于半径 R=3.30 处，彼此间距 +0.55，绝无任何穿模！）
  const SW_THETA = Math.atan(0.34);
  const SW_COS = Math.cos(SW_THETA);
  const SW_SIN = Math.sin(SW_THETA);
  const R_BRANCH = 3.30;

  // 主干固定轨止于 x = -0.24（与旋转桥跟部留出清洁回转伸缩缝，绝不穿模）
  const mainRail = addGuideRail(-12, 0, -0.24, 0, null);
  // 上分叉 (.zero 绿色)：严格沿 -atan(0.34) 射线从 R=3.30 延伸至 (16, -5.44)
  const zeroBranch = addGuideRail(R_BRANCH * SW_COS, -R_BRANCH * SW_SIN, 16, -5.44, M.anodizedGreen);
  // 下分叉 (.succ 红铜)：严格沿 +atan(0.34) 射线从 R=3.30 延伸至 (16, +5.44)
  const succBranch = addGuideRail(R_BRANCH * SW_COS, R_BRANCH * SW_SIN, 16, 5.44, M.anodizedOrange);

  // 精密扇形道岔转盘底床 + 外圈黄铜弧形导轨（沉于活动桥下方 y=0..0.08，支撑桥体平稳摆动）
  {
    const pitShape = new THREE.Shape();
    pitShape.absarc(0, 0, 0.92, Math.PI * 0.5, Math.PI * 1.5, false);
    pitShape.absarc(0, 0, 3.34, -0.58, 0.58, false);
    pitShape.closePath();
    const pitGeo = new THREE.ExtrudeGeometry(pitShape, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 48 });
    pitGeo.rotateX(Math.PI / 2); // 展平至 XZ 平面 (top at y=0.075)
    const pitMesh = new THREE.Mesh(pitGeo, M.castIron);
    pitMesh.position.y = 0.075;
    pitMesh.receiveShadow = true;
    g.add(pitMesh);

    // 外圈扇形黄铜承重弧轨 (R=2.92, y=0.08)
    const arcShape = new THREE.Shape();
    arcShape.absarc(0, 0, 3.04, -0.54, 0.54, false);
    arcShape.absarc(0, 0, 2.82, 0.54, -0.54, true);
    arcShape.closePath();
    const arcGeo = new THREE.ExtrudeGeometry(arcShape, { depth: 0.03, bevelEnabled: false, curveSegments: 48 });
    arcGeo.rotateX(Math.PI / 2);
    const arcMesh = new THREE.Mesh(arcGeo, M.titanium);
    arcMesh.position.y = 0.10;
    g.add(arcMesh);
  }

  // 回转枢纽法兰 + 外露黄铜转向驱动直齿轮（可见齿轮推动道岔摆动！）
  const pivotBase = createFlange({ shape: "round", outerR: 0.64, innerR: 0.24, t: 0.11, boltCount: 6, boltDir: 1, mat: M.titanium, bevel: 0.015 }, M);
  pivotBase.position.set(0, 0.02, 0);
  g.add(pivotBase);

  const switchDriveGear = createSpurGear(
    { teeth: 18, pitchR: 0.44, thickness: 0.08, boreR: 0.12, spokes: 6, mat: M.titanium, hubMat: M.gunmetal },
    M,
  );
  switchDriveGear.rotation.x = Math.PI / 2;
  switchDriveGear.position.set(0, 0.13, 0);
  g.add(switchDriveGear);

  // 活动精密分拣转轨桥 (blades)：跟部 x=+0.20 至尖端 x=+3.24，轨距严格 ±0.56、轨面高度严格 y=0.21！
  // 居中 (α=0) 绝不碰两分叉；旋至 ±atan(0.34) 时双镀铬轨与目标分支零误差共线对齐（仅留 0.06 标准道岔伸缩缝）！
  const blades = new THREE.Group();
  blades.position.set(0, 0, 0);
  const pivotCap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.18, 24), M.gunmetal);
  pivotCap.position.set(0, 0.14, 0);
  blades.add(pivotCap);

  // 旋转桥钢板床身 (x: 0.20..3.16, 宽 1.44，任意角度 α ∈ [-θ, +θ] 严格位于 R=3.30 之内，零穿模！)
  const bridgeBed = new THREE.Mesh(new RoundedBoxGeometry(2.96, 0.08, 1.44, 2, 0.018), M.gunmetal);
  bridgeBed.position.set(1.68, 0.12, 0);
  bridgeBed.castShadow = true;
  bridgeBed.receiveShadow = true;
  blades.add(bridgeBed);

  // 旋转桥横拉黄铜连杆（与弧轨咬合）
  [1.05, 2.05, 2.92].forEach((tx) => {
    const tie = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.055, 1.54, 2, 0.01), M.titanium);
    tie.position.set(tx, 0.155, 0);
    blades.add(tie);
  });

  // 旋转桥双镀铬导轨 (x: 0.20..3.24, z=±0.56, y=0.21 —— 与固定轨完全同高同距！)
  [-0.56, 0.56].forEach((rz) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(3.04, 0.14, 0.12, 2, 0.03), M.chromeRod);
    b.position.set(1.72, 0.21, rz);
    b.castShadow = true;
    blades.add(b);
  });
  g.add(blades);

  // 后置单臂悬梁光学读头（锚固支脚 + 真三角角撑 + 车削多级镜头筒）
  const readerGroup = new THREE.Group();
  const mastFoot = createMachineFoot({ w: 1.24, d: 1.24, padT: 0.14, neckR: 0.34, totalH: 0.26 }, M);
  mastFoot.position.set(-1.6, 0, -2.6);
  const postL = new THREE.Mesh(new RoundedBoxGeometry(0.46, 4.94, 0.46, 3, 0.05), M.gunmetal);
  postL.position.set(-1.6, 2.73, -2.6);
  const beam = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.44, 3.25, 3, 0.05), M.gunmetal);
  beam.position.set(-1.6, 5.02, -1.18);
  const mastGs = createGusset({ legX: 0.92, legY: 0.92, t: 0.18, cutoutR: 0.14, mat: M.titanium }, M);
  mastGs.position.set(-1.6, 4.80, -2.37);
  mastGs.rotation.y = -Math.PI / 2;
  mastGs.scale.y = -1;
  [postL, beam].forEach((m) => { m.castShadow = true; readerGroup.add(m); });
  readerGroup.add(mastFoot, mastGs);

  // 车削阶梯光学读头筒（LatheGeometry）
  const headPts = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.48, -0.34),
    new THREE.Vector2(0.56, -0.22),
    new THREE.Vector2(0.56, 0.06),
    new THREE.Vector2(0.44, 0.14),
    new THREE.Vector2(0.44, 0.34),
    new THREE.Vector2(0.01, 0.34),
  ];
  const readerHead = new THREE.Mesh(new THREE.LatheGeometry(headPts, 32), M.titanium);
  readerHead.position.set(-1.6, 4.52, 0);
  readerHead.castShadow = true;
  readerGroup.add(readerHead);
  g.add(readerGroup);

  // 评审改进：把廉价宽红色圆锥换成精致的精密水平光学扫描环 + 轻薄渐变光幕（保持 userData.scanCone & scanConeMat 不变！）
  const scanConeMat = isTokenM(M)
    ? new TokenOverlayMaterial({
        color: UI_TOKENS.accentLambda,
        opacity: 0.0,
        mode: "scanCone",
      })
    : isPipeM(M)
    ? new PipelineMaterial({
        color: COLORS.okGreen,
        emissive: COLORS.okGreen,
        emissiveIntensity: 1.0,
        roughness: 0.25,
        metalness: 0.0,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        surface: /* glsl */ `
void surface(inout Surface s) {
  s.albedo *= 0.2;
  // 扫描环高亮锐利，薄圆锥光幕自动衰减为轻盈雾纱（不遮挡后方 fvar x）
  float isSkirt = step(0.15, abs(vObjectPosition.y));
  float grad = smoothstep(0.0, 1.0, vUv.y);
  s.alpha *= mix(1.65, 0.38 * (0.35 + 0.65 * grad), isSkirt);
}`,
      })
    : makeSelfLitMat(M, { color: COLORS.okGreen, opacity: 0.0 });
  const scanCone = new THREE.Group();
  scanCone.position.set(-1.6, 2.45, 0);
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 12, 36), scanConeMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 1.65;
  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.042, 12, 40), scanConeMat);
  ringMid.rotation.x = Math.PI / 2;
  ringMid.position.y = 0.25;
  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.046, 12, 44), scanConeMat);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.y = -0.95;
  const beamSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 1.04, 2.6, 32, 1, true), scanConeMat);
  beamSkirt.position.y = 0.35;
  [ringTop, ringMid, ringBot, beamSkirt].forEach((m) => { m.userData.noShadow = true; scanCone.add(m); });
  g.add(scanCone);

  // 精密信号灯柱（带锚固法兰 + 遮光罩）
  const sigFl = createFlange({ shape: "round", outerR: 0.34, innerR: 0.12, t: 0.12, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 }, M);
  sigFl.position.set(1.25, 0, -2.65);
  const sigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.85, 20), M.gunmetal);
  sigPost.position.set(1.25, 1.92, -2.65);
  const sigFrame = new THREE.Mesh(new RoundedBoxGeometry(0.70, 0.98, 0.56, 3, 0.05), M.castIron);
  sigFrame.position.set(1.25, 3.85, -2.65);
  const sigHood = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.08, 0.42, 2, 0.015), M.titanium);
  sigHood.position.set(1.25, 4.32, -2.32);
  const sigLampMat = makeDynMat(M, { color: 0x2a2c32, roughness: 0.32, metalness: 0.18, emissive: 0x000000, emissiveIntensity: 0 });
  const sigLamp = new THREE.Mesh(new RoundedBoxGeometry(0.50, 0.72, 0.58, 2, 0.04), sigLampMat);
  sigLamp.position.set(1.25, 3.85, -2.65);
  g.add(sigFl, sigPost, sigFrame, sigHood, sigLamp);

  // 后方落地式工业规则立牌（双落地立柱 + 支脚，告别空中悬浮看板！）
  const wallTex = makeSignTexture("Nat.add · Recurses on Right Arg", [
    { text: "Nat.add a 0       = a", color: UI_TOKEN_CSS.accentLambda },
    { text: "Nat.add a (b + 1) = (Nat.add a b) + 1", color: UI_TOKEN_CSS.accentApp },
  ], UI_TOKEN_CSS.accentProof);
  const wallBoard = new THREE.Group();
  wallBoard.position.set(7.6, 4.15, -7.2);
  wallBoard.rotation.y = -0.18;
  const boardMesh = new THREE.Mesh(new RoundedBoxGeometry(10.4, 3.5, 0.32, 3, 0.05), [
    M.castIron, M.castIron, M.castIron, M.castIron,
    makePlateMat(M, wallTex, { roughness: 0.38, metalness: 0.14 }),
    M.castIron,
  ]);
  boardMesh.castShadow = true;
  wallBoard.add(boardMesh);
  [-3.8, 3.8].forEach((px) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.32, 3.9, 0.32, 2, 0.03), M.gunmetal);
    leg.position.set(px, -1.95, 0);
    const ft = createMachineFoot({ w: 0.84, d: 0.84, padT: 0.10, neckR: 0.22, totalH: 0.18 }, M);
    ft.position.set(px, -3.9, 0);
    wallBoard.add(leg, ft);
  });
  g.add(wallBoard);

  // 精密双槽铝合金滑台载体（含 4 组直线轴承滑靴 + 铰接铜连杆）
  function makeSled(leftCargo, rightCargo) {
    const tg = new THREE.Group();
    const carL = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.34, 1.62, 3, 0.05), M.gunmetal);
    carL.position.set(-1.36, 0.48, 0);
    const carR = new THREE.Mesh(new RoundedBoxGeometry(2.14, 0.34, 1.62, 3, 0.05), M.gunmetal);
    carR.position.set(1.36, 0.48, 0);
    // 直线滑块轴承靴咬合在 ±0.56 双镀铬导轨上
    for (const cx of [-2.05, -0.68, 0.68, 2.05]) {
      for (const cz of [-0.56, 0.56]) {
        const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.18, 0.28, 2, 0.02), M.titanium);
        shoe.position.set(cx, 0.26, cz);
        tg.add(shoe);
      }
    }
    const coupler = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.16, 0.28, 2, 0.03), M.anodizedOrange);
    coupler.position.set(0, 0.48, 0);
    [-0.30, 0.30].forEach((px) => {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 14), M.chromeRod);
      pin.position.set(px, 0.48, 0);
      tg.add(pin);
    });
    carL.castShadow = true;
    carR.castShadow = true;
    tg.add(carL, carR, coupler);

    leftCargo.position.set(-1.36, 1.34, 0);
    rightCargo.position.set(1.36, 1.34, 0);
    tg.add(leftCargo, rightCargo);
    tg.userData = { leftCargo, rightCargo, carR };
    return tg;
  }

  const sled1 = makeSled(createFvarCrate("x", M, 0.94), createLitBlock("0", M, 0.92));
  sled1.position.set(-11, 0, 0);
  g.add(sled1);

  const sled2 = makeSled(createLitBlock("0", M, 0.92), createFvarCrate("x", M, 0.96));
  sled2.position.set(-11, 0, 0);
  sled2.visible = false;
  g.add(sled2);

  // S9 伏笔：两台 UI Token 执行态半透明线框滑台（15% 填充 + 锐利矢量边框）
  const ghost0 = new THREE.Mesh(
    new RoundedBoxGeometry(2.4, 1.32, 1.38, 3, 0.08),
    makeDynMat(M, { color: UI_TOKENS.accentLambda, roughness: 0.28, metalness: 0.1, emissive: UI_TOKENS.accentLambda, emissiveIntensity: 0.25, transparent: true, opacity: 0.42, depthWrite: false, mode: "ghostBlock" }),
  );
  const ghost1 = new THREE.Mesh(
    new RoundedBoxGeometry(2.4, 1.32, 1.38, 3, 0.08),
    makeDynMat(M, { color: UI_TOKENS.accentApp, roughness: 0.28, metalness: 0.1, emissive: UI_TOKENS.accentApp, emissiveIntensity: 0.25, transparent: true, opacity: 0.42, depthWrite: false, mode: "ghostBlock" }),
  );
  if (isTokenM(M)) {
    attachTokenEdges(ghost0, UI_TOKENS.accentLambda, 0.95, 15, [2.4, 1.32, 1.38]);
    attachTokenEdges(ghost1, UI_TOKENS.accentApp, 0.95, 15, [2.4, 1.32, 1.38]);
  }
  ghost0.userData.noShadow = true;
  ghost1.userData.noShadow = true;
  ghost0.visible = false;
  ghost1.visible = false;
  g.add(ghost0, ghost1);

  g.userData = { blades, switchDriveGear, scanCone, scanConeMat, sigLampMat, sled1, sled2, ghost0, ghost1, wallBoard, mainRail, zeroBranch, succBranch, readerGroup };
  return g;
}

/* ---------- 接触阴影贴片：一块径向渐变的半透明黑面，垫在机器脚下（补环境光遮蔽） ---------- */
let _blobTex = null;
function getContactBlobTexture() {
  if (_blobTex) return _blobTex;
  _blobTex = createCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.55, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, false);
  return _blobTex;
}

export function createContactBlob(w, d, strength = 0.8) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: getContactBlobTexture(),
      transparent: true,
      opacity: strength,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}

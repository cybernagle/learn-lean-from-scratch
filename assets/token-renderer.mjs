import * as THREE from "./three.module.min.js";

/* =====================================================================
   Matte Hardware Dark — UI Token 3D 抽象线条渲染系统
   原则：降饱和 · 零 PBR 贴图 · 零辉光 (Bloom 0%) · 屏幕空间语义描边 + 空间坐标线框
   严格对齐 tokens.css 与 tokens-error-preview.html（异常色已收敛为氧化铁锈 #9E5A54）
   ===================================================================== */

export const UI_TOKENS = {
  // 1. 基础画布与硬件结构层（占画面 80%）
  bgCanvas: 0x161618, // --bg-canvas
  bgDeep: 0x1a1b1f, // 深层底座/床身
  bgSurface: 0x1f2024, // --bg-surface 主体结构
  bgElevated: 0x292b33, // 法兰/角撑/齿轮/压条（哑光硬件灰蓝，彻底取代满屏黄铜）
  bgRecess: 0x101114, // 凹槽/内腔
  borderSubtle: 0x2e3038, // --border-subtle 空间网格与微弱分割线
  borderCrisp: 0x525768, // 结构主轮廓线
  borderLight: 0x7a7e8c, // --text-muted 导杆/亮灰轮廓线
  textPrimary: 0xe6e6e8, // --text-primary 主墨白
  textMuted: 0x7a7e8c, // --text-muted 辅助标注

  // 2. 核心实体 Token（低饱和工业仪器色）
  accentConst: 0x5b82a6, // --accent-const  雾霾蓝：Const / Expr.lit
  accentLambda: 0x5a9377, // --accent-lambda 灰松绿：Lambda / whnf / .zero / OK
  accentApp: 0xc7824e, // --accent-app    陶土橙：App / + / .succ
  accentError: 0x9e5a54, // --accent-error  氧化铁锈（新版）：Exception / Stuck
  accentProof: 0xc9a86a, // --accent-proof  哑光香槟金：Eq.refl / 证毕（仅在 S6 等同构核心点亮）

  // 3. 暖纸白 Token（用于不透明密封盒 fvar x）
  paperBg: 0xf4f3ef, // --paper-bg
  paperSurface: 0xeae8e1, // --paper-surface
  paperBorder: 0xd5d2c8, // --paper-border
  paperInk: 0x1c1c1e, // --paper-ink
  paperMuted: 0x6c6a64, // --paper-muted
};

export const UI_TOKEN_CSS = {
  bgCanvas: "#161618",
  bgSurface: "#1F2024",
  borderSubtle: "#2E3038",
  textPrimary: "#E6E6E8",
  textMuted: "#7A7E8C",
  accentConst: "#5B82A6",
  accentLambda: "#5A9377",
  accentApp: "#C7824E",
  accentError: "#9E5A54",
  accentProof: "#C9A86A",
  paperBg: "#F4F3EF",
  paperSurface: "#EAE8E1",
  paperBorder: "#D5D2C8",
  paperInk: "#1C1C1E",
  paperMuted: "#6C6A64",
};

const BG_COLOR = new THREE.Color(UI_TOKENS.bgCanvas);

/* ---------- 共享全局 Uniforms（接触暗池 + 景深雾效） ---------- */
export const tokenGlobals = {
  uBgColor: { value: BG_COLOR.clone() },
  uKeyDir: { value: new THREE.Vector3(-0.46, 0.82, 0.52).normalize() },
  uFogNear: { value: 28.0 },
  uFogFar: { value: 92.0 },
  uOccluders: {
    value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)),
  },
  uOccluderCount: { value: 0 },
  uGridCenter: { value: new THREE.Vector2(0, 0) },
};

/* ---------- 1. 哑光 UI Token 实体材质（单 Pass 输出 MRT：色块 + 法线深度 + 语义线色） ---------- */
const SURFACE_VERT = /* glsl */ `
out vec3 vWorldPos;
out vec3 vViewPos;
out vec3 vViewNormal;
out vec3 vWorldNormal;
out vec2 vUv;

void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 vp = viewMatrix * wp;
  vViewPos = vp.xyz;
  vViewNormal = normalize(normalMatrix * normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * vp;
}
`;

const SURFACE_FRAG = /* glsl */ `
precision highp float;

layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormalDepth;
layout(location = 2) out vec4 gEdge;

uniform vec3 uColor;
uniform vec3 uEmissive;
uniform float uEmissiveIntensity;
uniform vec3 uEdgeColor;
uniform float uEdgeWeight;
uniform float uAutoEdge;
uniform float uShadingStrength;
uniform float uHasMap;
uniform sampler2D uMap;

uniform vec3 uBgColor;
uniform vec3 uKeyDir;
uniform float uFogNear;
uniform float uFogFar;

in vec3 vWorldPos;
in vec3 vViewPos;
in vec3 vViewNormal;
in vec3 vWorldNormal;
in vec2 vUv;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 VN = normalize(vViewNormal);
  if (!gl_FrontFacing) {
    N = -N;
    VN = -VN;
  }

  vec3 baseCol = uColor;
  if (uHasMap > 0.5) {
    vec4 tex = texture(uMap, vUv);
    baseCol = tex.rgb;
  }

  // 三阶建筑轴测哑光面分离（顶面微提、正面标准、背侧微压；零高光、零颗粒噪点）
  float ndl = dot(N, uKeyDir);
  float hemi = N.y * 0.5 + 0.5;
  float shade = mix(0.76, 1.13, clamp(ndl * 0.5 + 0.5, 0.0, 1.0)) * mix(0.90, 1.06, hemi);
  // 轻量化三阶柔和量化，保留圆角/圆柱体块顺滑过渡的同时带出建筑插画层次
  float stepped = floor(shade * 5.0 + 0.5) / 5.0;
  float finalShade = mix(1.0, mix(shade, stepped, 0.28), uShadingStrength);

  vec3 col = baseCol * finalShade + uEmissive * (uEmissiveIntensity * 0.42);

  // 动态状态材质（锁芯/告警灯）变色时同步抬亮语义描边色
  vec3 edgeCol = uEdgeColor;
  if (uAutoEdge > 0.5) {
    float lum = dot(uColor, vec3(0.2126, 0.7152, 0.0722));
    vec3 boosted = mix(uColor, vec3(1.0), 0.36);
    vec3 fallback = vec3(0.11, 0.12, 0.16);
    edgeCol = mix(fallback, boosted, smoothstep(0.025, 0.09, lum));
    if (uEmissiveIntensity > 0.05) {
      edgeCol = mix(edgeCol, mix(uEmissive, vec3(1.0), 0.30), clamp(uEmissiveIntensity, 0.0, 1.0));
    }
  }

  // 平滑融入深灰画布背景，避免远景生硬截断
  float linDepth = max(0.01, -vViewPos.z);
  float fog = smoothstep(uFogNear, uFogFar, linDepth);
  col = mix(col, uBgColor, fog * 0.85);
  edgeCol = mix(edgeCol, uBgColor, fog * 0.75);

  gColor = vec4(col, 1.0);
  gNormalDepth = vec4(VN * 0.5 + 0.5, linDepth);
  gEdge = vec4(edgeCol, uEdgeWeight);
}
`;

export class TokenSurfaceMaterial extends THREE.ShaderMaterial {
  constructor({
    color = UI_TOKENS.bgSurface,
    edgeColor = UI_TOKENS.borderCrisp,
    edgeWeight = 1.0,
    emissive = 0x000000,
    emissiveIntensity = 0.0,
    shadingStrength = 1.0,
    autoEdge = false,
    map = null,
    side = THREE.FrontSide,
  } = {}) {
    const colObj = new THREE.Color(color);
    const emObj = new THREE.Color(emissive);
    const edgeObj = new THREE.Color(edgeColor);

    super({
      glslVersion: THREE.GLSL3,
      vertexShader: SURFACE_VERT,
      fragmentShader: SURFACE_FRAG,
      side,
      uniforms: {
        uColor: { value: colObj },
        uEmissive: { value: emObj },
        uEmissiveIntensity: { value: emissiveIntensity },
        uEdgeColor: { value: edgeObj },
        uEdgeWeight: { value: edgeWeight },
        uAutoEdge: { value: autoEdge ? 1.0 : 0.0 },
        uShadingStrength: { value: map ? 0.24 : shadingStrength },
        uHasMap: { value: map ? 1.0 : 0.0 },
        uMap: { value: map },
        uBgColor: tokenGlobals.uBgColor,
        uKeyDir: tokenGlobals.uKeyDir,
        uFogNear: tokenGlobals.uFogNear,
        uFogFar: tokenGlobals.uFogFar,
      },
    });

    this.isTokenMaterial = true;
    this.isTokenSurfaceMaterial = true;
    this._color = colObj;
    this._emissive = emObj;
    this._edgeColor = edgeObj;
    this._metalness = 0.0;
    this._roughness = 1.0;
    this._opacity = 1.0;
    this._map = map;
  }

  get color() {
    return this.uniforms?.uColor ? this.uniforms.uColor.value : this._color;
  }
  set color(v) {
    if (this.uniforms?.uColor) this.uniforms.uColor.value.set(v);
    else if (this._color) this._color.set(v);
  }

  get emissive() {
    return this.uniforms?.uEmissive ? this.uniforms.uEmissive.value : this._emissive;
  }
  set emissive(v) {
    if (this.uniforms?.uEmissive) this.uniforms.uEmissive.value.set(v);
    else if (this._emissive) this._emissive.set(v);
  }

  get emissiveIntensity() {
    return this.uniforms?.uEmissiveIntensity ? this.uniforms.uEmissiveIntensity.value : this._emissiveIntensity ?? 0;
  }
  set emissiveIntensity(v) {
    this._emissiveIntensity = v;
    if (this.uniforms?.uEmissiveIntensity) this.uniforms.uEmissiveIntensity.value = v;
  }

  get edgeColor() {
    return this.uniforms?.uEdgeColor ? this.uniforms.uEdgeColor.value : this._edgeColor;
  }
  set edgeColor(v) {
    if (this.uniforms?.uEdgeColor) this.uniforms.uEdgeColor.value.set(v);
    else if (this._edgeColor) this._edgeColor.set(v);
  }

  clone() {
    return new TokenSurfaceMaterial({
      color: this.color.getHex(),
      edgeColor: this.edgeColor.getHex(),
      edgeWeight: this.edgeWeight,
      emissive: this.emissive.getHex(),
      emissiveIntensity: this.emissiveIntensity,
      shadingStrength: this.uniforms.uShadingStrength.value,
      autoEdge: this.uniforms.uAutoEdge.value > 0.5,
      map: this.map,
      side: this.side,
    });
  }

  get edgeWeight() {
    return this.uniforms?.uEdgeWeight ? this.uniforms.uEdgeWeight.value : 1.0;
  }
  set edgeWeight(v) {
    if (this.uniforms?.uEdgeWeight) this.uniforms.uEdgeWeight.value = v;
  }

  get map() {
    return this._map;
  }
  set map(tex) {
    this._map = tex;
    if (this.uniforms?.uMap) {
      this.uniforms.uMap.value = tex;
      this.uniforms.uHasMap.value = tex ? 1.0 : 0.0;
    }
  }

  // 兼容 world3d.mjs 动态属性写入（无 PBR 反光副作用）
  get metalness() {
    return this._metalness;
  }
  set metalness(v) {
    this._metalness = v;
  }
  get roughness() {
    return this._roughness;
  }
  set roughness(v) {
    this._roughness = v;
  }
  get opacity() {
    return this._opacity;
  }
  set opacity(v) {
    this._opacity = v;
  }
}

/* ---------- 2. 建筑蓝图坐标地板材质（锐利 fwidth 网格 + 十字标尺 + 底部接触暗池） ---------- */
const DECK_FRAG = /* glsl */ `
precision highp float;

layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormalDepth;
layout(location = 2) out vec4 gEdge;

uniform vec3 uFloorColor;
uniform vec3 uMinorGridColor;
uniform vec3 uMajorGridColor;
uniform vec3 uTickColor;
uniform vec3 uEdgeColor;
uniform vec3 uBgColor;
uniform float uGridFadeStart;
uniform float uGridFadeEnd;
uniform float uFogNear;
uniform float uFogFar;
uniform vec4 uOccluders[8];
uniform int uOccluderCount;
uniform vec2 uGridCenter;

in vec3 vWorldPos;
in vec3 vViewPos;
in vec3 vViewNormal;
in vec3 vWorldNormal;
in vec2 vUv;

float gridLine(vec2 coord, float widthScale) {
  vec2 g = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord) * widthScale, 1e-4);
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 VN = normalize(vViewNormal);
  if (!gl_FrontFacing) {
    N = -N;
    VN = -VN;
  }

  vec3 col = uFloorColor;
  float edgeW = 0.65;

  // 顶面画建筑坐标网格与十字基准点，立面保留微弱边缘描边（如电梯井切口壁）
  if (N.y > 0.7) {
    edgeW = 0.0;
    vec2 p = vWorldPos.xz;
    float distFromCenter = length(p - uGridCenter);
    float fade = 1.0 - smoothstep(uGridFadeStart, uGridFadeEnd, distFromCenter);

    float minor = gridLine(p * 1.0, 1.05);
    float major = gridLine(p * 0.25, 1.30);

    // 4 单位大格交点处绘制极简 + 号标尺刻度
    vec2 cellLocal = abs(fract(p * 0.25 + 0.5) - 0.5) * 4.0;
    float armX = step(cellLocal.x, 0.14) * (1.0 - smoothstep(0.0, max(fwidth(p.y) * 1.4, 0.015), cellLocal.y));
    float armY = step(cellLocal.y, 0.14) * (1.0 - smoothstep(0.0, max(fwidth(p.x) * 1.4, 0.015), cellLocal.x));
    float crossTick = clamp(max(armX, armY), 0.0, 1.0);

    col = mix(col, uMinorGridColor, minor * fade * 0.58);
    col = mix(col, uMajorGridColor, major * fade * 0.82);
    col = mix(col, uTickColor, crossTick * fade * 0.85);

    // 柔和几何接触暗池（让机器稳稳落于坐标面上，绝不漂浮）
    float pool = 1.0;
    for (int i = 0; i < 8; i++) {
      if (i >= uOccluderCount) break;
      vec4 o = uOccluders[i];
      if (o.w <= 0.0) continue;
      float dy = o.y - vWorldPos.y;
      if (dy < -0.5 || dy > 5.5) continue;
      float gap = max(dy - o.w, 0.08);
      float d = length(vWorldPos.xz - o.xz) / (o.w + 0.65 * gap);
      float k = o.w / (o.w + gap);
      pool *= 1.0 - 0.48 * k * k * exp(-1.55 * d * d);
    }
    col *= pool;
  } else {
    // 楼板切口立面压深，配清晰边界线
    col *= 0.86;
  }

  float linDepth = max(0.01, -vViewPos.z);
  float fog = smoothstep(uFogNear, uFogFar, linDepth);
  col = mix(col, uBgColor, fog * 0.92);

  gColor = vec4(col, 1.0);
  gNormalDepth = vec4(VN * 0.5 + 0.5, linDepth);
  gEdge = vec4(uEdgeColor, edgeW);
}
`;

export function makeTokenDeckMaterial({
  floorColor = 0x17181c,
  minorGridColor = UI_TOKENS.borderSubtle,
  majorGridColor = 0x3b3f4c,
  tickColor = 0x62687c,
  edgeColor = UI_TOKENS.borderCrisp,
  gridFadeStart = 12.0,
  gridFadeEnd = 28.0,
  side = THREE.FrontSide,
} = {}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: SURFACE_VERT,
    fragmentShader: DECK_FRAG,
    side,
    uniforms: {
      uFloorColor: { value: new THREE.Color(floorColor) },
      uMinorGridColor: { value: new THREE.Color(minorGridColor) },
      uMajorGridColor: { value: new THREE.Color(majorGridColor) },
      uTickColor: { value: new THREE.Color(tickColor) },
      uEdgeColor: { value: new THREE.Color(edgeColor) },
      uBgColor: tokenGlobals.uBgColor,
      uGridFadeStart: { value: gridFadeStart },
      uGridFadeEnd: { value: gridFadeEnd },
      uFogNear: tokenGlobals.uFogNear,
      uFogFar: tokenGlobals.uFogFar,
      uOccluders: tokenGlobals.uOccluders,
      uOccluderCount: tokenGlobals.uOccluderCount,
      uGridCenter: tokenGlobals.uGridCenter,
    },
  });
  mat.isTokenMaterial = true;
  mat.isTokenDeckMaterial = true;
  return mat;
}

/* ---------- 3. 示波器 / 扫描光幕 / 虚影透明叠层材质（Pass 3 深度测试绘制，零 Bloom） ---------- */
const OVERLAY_VERT = /* glsl */ `
out vec3 vViewNormal;
out vec3 vViewDir;
out vec3 vLocalPos;
out vec2 vUv;

void main() {
  vUv = uv;
  vLocalPos = position;
  vec4 vp = modelViewMatrix * vec4(position, 1.0);
  vViewNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-vp.xyz);
  gl_Position = projectionMatrix * vp;
}
`;

const OVERLAY_FRAG = /* glsl */ `
precision highp float;

out vec4 outColor;

uniform vec3 uColor;
uniform vec3 uEmissive;
uniform float uEmissiveIntensity;
uniform float uOpacity;
uniform float uMode; // 0: glass, 1: scan, 2: ghostError (dashed oscilloscope), 3: ghostBlock, 4: scanCone

in vec3 vViewNormal;
in vec3 vViewDir;
in vec3 vLocalPos;
in vec2 vUv;

void main() {
  if (uOpacity <= 0.002) discard;

  vec3 N = normalize(vViewNormal);
  if (!gl_FrontFacing) N = -N;
  float ndv = clamp(abs(dot(N, normalize(vViewDir))), 0.0, 1.0);
  float fresnel = pow(1.0 - ndv, 2.2);

  vec3 baseCol = uColor;
  float alpha = uOpacity;

  if (uMode < 0.5) {
    // 0: 磨砂玻璃（极淡灰底 + 细微蓝灰轮廓边缘）
    baseCol = mix(uColor, vec3(0.32, 0.39, 0.48), fresnel * 0.55);
    alpha = uOpacity * (0.65 + fresnel * 0.75);
  } else if (uMode < 1.5) {
    // 1: 光学扫描条 / 扫描环（8%-25% 轻填充 + 清晰中心/边缘线条）
    float edgeFade = 1.0 - smoothstep(0.36, 0.50, abs(vUv.y - 0.5));
    float rim = smoothstep(0.15, 0.85, fresnel);
    baseCol = mix(uColor, mix(uColor, vec3(1.0), 0.35), rim * 0.65);
    alpha = uOpacity * (0.20 + 0.55 * rim) * mix(0.65, 1.0, edgeFade);
  } else if (uMode < 2.5) {
    // 2: 氧化铁锈异常态虚影环（精密示波器虚线轮廓 + 8% 极微弱填充）
    float dash = step(0.32, fract((vUv.x * 16.0) + (vUv.y * 2.0)));
    float rim = smoothstep(0.22, 0.82, fresnel);
    baseCol = mix(uColor, mix(uColor, vec3(1.0), 0.28), rim);
    alpha = uOpacity * (0.14 + rim * mix(0.35, 1.05, dash));
  } else if (uMode < 3.5) {
    // 3: S9 执行态半透明幽灵滑台（15% 填充 + 锐利边沿）
    float rim = smoothstep(0.30, 0.88, fresnel);
    baseCol = mix(uColor, mix(uColor, vec3(1.0), 0.25), rim);
    alpha = uOpacity * (0.34 + 0.55 * rim);
  } else {
    // 4: S8 分拣读头扫描光幕（克制细环 + 轻薄渐变雾幕）
    float isSkirt = step(0.15, abs(vLocalPos.y));
    float grad = smoothstep(0.0, 1.0, vUv.y);
    float rim = smoothstep(0.25, 0.85, fresnel);
    baseCol = mix(uColor, mix(uColor, vec3(1.0), 0.25), rim * 0.6);
    alpha = uOpacity * mix(1.05, 0.24 * (0.35 + 0.65 * grad) + 0.22 * rim, isSkirt);
  }

  outColor = vec4(baseCol, clamp(alpha, 0.0, 0.96));
}
`;

export class TokenOverlayMaterial extends THREE.ShaderMaterial {
  constructor({
    color = UI_TOKENS.accentConst,
    emissive = color,
    emissiveIntensity = 0.0,
    opacity = 0.25,
    mode = "scan", // "glass" | "scan" | "ghostError" | "ghostBlock" | "scanCone"
    side = THREE.DoubleSide,
  } = {}) {
    const modeMap = { glass: 0, scan: 1, ghostError: 2, ghostBlock: 3, scanCone: 4 };
    const colObj = new THREE.Color(color);
    const emObj = new THREE.Color(emissive);
    super({
      glslVersion: THREE.GLSL3,
      vertexShader: OVERLAY_VERT,
      fragmentShader: OVERLAY_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side,
      uniforms: {
        uColor: { value: colObj },
        uEmissive: { value: emObj },
        uEmissiveIntensity: { value: emissiveIntensity },
        uOpacity: { value: opacity },
        uMode: { value: modeMap[mode] ?? 1 },
      },
    });
    this.isTokenMaterial = true;
    this.isTokenOverlayMaterial = true;
    this._color = colObj;
    this._emissive = emObj;
    this._metalness = 0.0;
    this._roughness = 1.0;
    this._opacity = opacity;
    this.uniforms.uOpacity.value = opacity;
  }

  get color() {
    return this.uniforms?.uColor ? this.uniforms.uColor.value : this._color;
  }
  set color(v) {
    if (this.uniforms?.uColor) this.uniforms.uColor.value.set(v);
    else if (this._color) this._color.set(v);
  }
  get emissive() {
    return this.uniforms?.uEmissive ? this.uniforms.uEmissive.value : this._emissive;
  }
  set emissive(v) {
    if (this.uniforms?.uEmissive) this.uniforms.uEmissive.value.set(v);
    else if (this._emissive) this._emissive.set(v);
  }
  clone() {
    const modeNames = ["glass", "scan", "ghostError", "ghostBlock", "scanCone"];
    return new TokenOverlayMaterial({
      color: this.color.getHex(),
      emissive: this.emissive.getHex(),
      emissiveIntensity: this.emissiveIntensity,
      opacity: this.opacity,
      mode: modeNames[Math.round(this.uniforms.uMode.value)] ?? "scan",
      side: this.side,
    });
  }
  get emissiveIntensity() {
    return this.uniforms?.uEmissiveIntensity ? this.uniforms.uEmissiveIntensity.value : this._emissiveIntensity ?? 0;
  }
  set emissiveIntensity(v) {
    this._emissiveIntensity = v;
    if (this.uniforms?.uEmissiveIntensity) this.uniforms.uEmissiveIntensity.value = v;
  }
  get opacity() {
    return this.uniforms?.uOpacity ? this.uniforms.uOpacity.value : this._opacity ?? 1;
  }
  set opacity(v) {
    this._opacity = v;
    if (this.uniforms?.uOpacity) this.uniforms.uOpacity.value = v;
  }
  get metalness() {
    return this._metalness;
  }
  set metalness(v) {
    this._metalness = v;
  }
  get roughness() {
    return this._roughness;
  }
  set roughness(v) {
    this._roughness = v;
  }
}

/* ---------- 4. 全套 UI Token 材质工厂（无缝兼容 scene-kit.mjs） ---------- */
export function makeTokenMaterials() {
  return {
    // 机架深底座（比画布 #161618 稍抬，配克制蓝灰轮廓线）
    castIron: new TokenSurfaceMaterial({
      color: 0x1b1c21,
      edgeColor: 0x4c5163,
      edgeWeight: 0.92,
    }),
    // 主机械结构（精确对齐 --bg-surface #1F2024，微抬 2 阶保三维明度 + 清晰建筑线）
    gunmetal: new TokenSurfaceMaterial({
      color: 0x22242b,
      edgeColor: 0x62687c,
      edgeWeight: 1.0,
    }),
    // 法兰 / 角撑 / 齿轮 / 压条（哑光硬件深板岩灰 + --text-muted #7A7E8C 精密线框，彻底告别大面积黄铜！）
    titanium: new TokenSurfaceMaterial({
      color: 0x2d303a,
      edgeColor: 0x8b91a4,
      edgeWeight: 1.05,
    }),
    // 导杆 / 活塞杆 / 轨道 / 螺栓（哑光浅岩灰 + --text-primary 细锐轮廓，零镜面眩光）
    chromeRod: new TokenSurfaceMaterial({
      color: 0x646a7a,
      edgeColor: 0xc2c6d4,
      edgeWeight: 0.95,
    }),
    // 内腔凹槽 / 减震垫 / 散热槽
    darkRecess: new TokenSurfaceMaterial({
      color: 0x111216,
      edgeColor: 0x343846,
      edgeWeight: 0.72,
    }),
    // --accent-const 雾霾蓝 (#5B82A6)：压头 / Expr.lit / const
    anodizedBlue: new TokenSurfaceMaterial({
      color: 0x3b5670,
      edgeColor: 0x7ea8ce,
      edgeWeight: 1.18,
    }),
    // --accent-app 陶土橙 (#C7824E)：app 支架 / + 号 / 驱动小齿轮 / 铜总线
    anodizedOrange: new TokenSurfaceMaterial({
      color: 0x8f5d38,
      edgeColor: 0xde9a66,
      edgeWeight: 1.15,
    }),
    // --accent-lambda 灰松绿 (#5A9377)：whnf 指示条 / .zero 通道
    anodizedGreen: new TokenSurfaceMaterial({
      color: 0x3e6b55,
      edgeColor: 0x7bb99b,
      edgeWeight: 1.15,
    }),
    // --accent-error 氧化铁锈 (#9E5A54)：异常指示件
    anodizedRed: new TokenSurfaceMaterial({
      color: 0x78443f,
      edgeColor: 0xc47e77,
      edgeWeight: 1.18,
    }),
    // --accent-proof 哑光香槟金 (#C9A86A)：严守仅用于 Eq.refl 锁销、S6 证毕锁芯与核心同构点亮！
    brushedBrass: new TokenSurfaceMaterial({
      color: 0xa88b55,
      edgeColor: 0xe6ca8f,
      edgeWeight: 1.22,
    }),
    // --paper-surface 暖纸白 (#EAE8E1) + --paper-ink (#1C1C1E) 墨黑锐线：不透明密封盒 fvar x
    ceramicIvory: new TokenSurfaceMaterial({
      color: UI_TOKENS.paperSurface,
      edgeColor: UI_TOKENS.paperInk,
      edgeWeight: 1.2,
      shadingStrength: 0.55,
    }),
    // 可拆机罩面板（低干扰哑光暗壳 + 克制结构线）
    shellMat: new TokenSurfaceMaterial({
      color: 0x1a1c21,
      edgeColor: 0x454a5b,
      edgeWeight: 0.85,
    }),
  };
}

export function makeTokenDynMat({
  color = UI_TOKENS.bgSurface,
  emissive = 0x000000,
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  side = THREE.FrontSide,
  mode = "ghostBlock",
} = {}) {
  if (transparent) {
    return new TokenOverlayMaterial({ color, emissive, emissiveIntensity, opacity, mode, side });
  }
  return new TokenSurfaceMaterial({
    color,
    edgeColor: UI_TOKENS.borderCrisp,
    edgeWeight: 1.12,
    emissive,
    emissiveIntensity,
    autoEdge: true,
    side,
  });
}

export function makeTokenSelfLitMat({ color = UI_TOKENS.accentConst, opacity = 0.0, side = THREE.DoubleSide, mode = "scan" } = {}) {
  return new TokenOverlayMaterial({ color, emissive: color, emissiveIntensity: 0.25, opacity, mode, side });
}

export function makeTokenPlateMat(tex, { edgeColor = UI_TOKENS.borderCrisp, edgeWeight = 0.7 } = {}) {
  return new TokenSurfaceMaterial({
    color: 0xffffff,
    edgeColor,
    edgeWeight,
    map: tex,
    shadingStrength: 0.22,
  });
}

/* ---------- 5. 安全归一化场景树（所有实件走 MRT，所有透明件与 3D 蓝图线走 Pass 3 叠层） ---------- */
export function convertGroupToToken(root) {
  root.traverse((o) => {
    if (o.isLine || o.isLineSegments || o.isLineLoop) {
      o.userData.tokenPass = "overlay";
      o.layers.set(1);
      return;
    }
    if (!o.isMesh || !o.material) return;

    const convertOne = (mat) => {
      if (mat.isTokenMaterial) return mat;
      if (mat.transparent) {
        return new TokenOverlayMaterial({
          color: mat.color ? mat.color.getHex() : UI_TOKENS.accentConst,
          opacity: mat.opacity ?? 0.25,
          mode: mat.opacity <= 0.12 ? "glass" : "ghostBlock",
          side: mat.side ?? THREE.DoubleSide,
        });
      }
      if (mat.map) {
        return makeTokenPlateMat(mat.map);
      }
      return new TokenSurfaceMaterial({
        color: mat.color ? mat.color.getHex() : UI_TOKENS.bgSurface,
        edgeColor: UI_TOKENS.borderCrisp,
        edgeWeight: 0.95,
        side: mat.side ?? THREE.FrontSide,
      });
    };

    if (Array.isArray(o.material)) {
      o.material = o.material.map(convertOne);
      const isOv = o.material.some((m) => m.transparent);
      o.userData.tokenPass = isOv ? "overlay" : "opaque";
      o.layers.set(isOv ? 1 : 0);
    } else {
      o.material = convertOne(o.material);
      const isOv = !!o.material.transparent;
      o.userData.tokenPass = isOv ? "overlay" : "opaque";
      o.layers.set(isOv ? 1 : 0);
    }
  });
}

/** 给透明示波器块体（如玻璃码板、S9 幽灵滑台）挂上 UI Token 风格 2px 锐利矢量边框 */
export function attachTokenEdges(mesh, colorHex, opacity = 0.85, thresholdDeg = 22, boxDims = null) {
  const srcGeo = boxDims ? new THREE.BoxGeometry(boxDims[0], boxDims[1], boxDims[2]) : mesh.geometry;
  const edgesGeo = new THREE.EdgesGeometry(srcGeo, thresholdDeg);
  const lineMat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(edgesGeo, lineMat);
  lines.userData.tokenPass = "overlay";
  lines.layers.set(1);
  mesh.add(lines);
  return lines;
}

/* ---------- 6. 纯线条构建 3D 空间坐标框架（三层竖井标尺 / 落料虚轴 / 分拣蓝图射线） ---------- */
function makeLineSegments(pts, colorHex, opacity = 0.65) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: false,
  });
  const seg = new THREE.LineSegments(geo, mat);
  seg.userData.tokenPass = "overlay";
  seg.layers.set(1);
  return seg;
}

export function buildSpatialBlueprintGuides() {
  const worldA = new THREE.Group();
  const subtlePts = [];
  const accentPts = [];
  const dropAxisPts = [];

  // 1) 世界 A 四角竖向坐标标尺线（从底层 y=-14 贯通至顶层 y=+18，每 2m 一个水平短刻度）
  const corners = [
    [-14.0, -9.5],
    [22.0, -9.5],
    [-14.0, 9.5],
    [22.0, 9.5],
  ];
  for (const [cx, cz] of corners) {
    subtlePts.push(cx, -14.0, cz, cx, 18.5, cz);
    const sx = cx > 0 ? -1 : 1;
    const sz = cz > 0 ? -1 : 1;
    for (let y = -14; y <= 18; y += 2) {
      const isDatum = y === -14 || y === 0 || y === 14;
      const len = isDatum ? 0.85 : 0.32;
      const target = isDatum ? accentPts : subtlePts;
      target.push(cx, y, cz, cx + sx * len, y, cz);
      target.push(cx, y, cz, cx, y, cz + sz * len);
    }
  }

  // 2) 顶层漏斗中心虚线落料轴 (x=0, z=0, y=6.35 .. 14.0) + 顶层靶心十字线
  for (let y = 6.4; y < 13.9; y += 0.55) {
    dropAxisPts.push(0, y, 0, 0, Math.min(13.9, y + 0.26), 0);
  }
  // 顶层圆孔外围四向十字对准线
  const ringR0 = 2.45;
  const ringR1 = 3.55;
  accentPts.push(-ringR1, 14.02, 0, -ringR0, 14.02, 0);
  accentPts.push(ringR0, 14.02, 0, ringR1, 14.02, 0);
  accentPts.push(0, 14.02, -ringR1, 0, 14.02, -ringR0);
  accentPts.push(0, 14.02, ringR0, 0, 14.02, ringR1);

  // 3) 电梯竖井两侧高度标尺（x=8.0 & x=20.6, z=-1.68, y=-14..0）
  for (const sx of [8.0, 20.6]) {
    subtlePts.push(sx, -14.0, -1.68, sx, 0.0, -1.68);
    const dir = sx < 14 ? 1 : -1;
    for (let y = -13; y <= -1; y += 1) {
      const tick = y % 2 === 0 ? 0.36 : 0.18;
      subtlePts.push(sx, y, -1.68, sx + dir * tick, y, -1.68);
    }
  }

  // 4) 底层金库中心对称基准线（x=2.4, y=-13.98）
  accentPts.push(2.4, -13.97, 3.8, 2.4, -13.97, 6.2);

  worldA.add(
    makeLineSegments(subtlePts, UI_TOKENS.borderSubtle, 0.85),
    makeLineSegments(accentPts, 0x4b5060, 0.90),
    makeLineSegments(dropAxisPts, UI_TOKENS.accentConst, 0.58),
  );

  // World B (CPU x=80)：8 条总线外延坐标基准虚线 + 工位边界框线
  const worldB = new THREE.Group();
  const cpuPts = [];
  const cpuAccentPts = [];
  for (let x = 68; x <= 98; x += 2) {
    cpuPts.push(x, 0.02, -6.5, x, 0.02, -6.15);
    cpuPts.push(x, 0.02, 6.5, x, 0.02, 6.15);
  }
  cpuPts.push(68, 0.02, -6.5, 98, 0.02, -6.5);
  cpuPts.push(68, 0.02, 6.5, 98, 0.02, 6.5);
  cpuAccentPts.push(81.6, 0.025, -6.8, 81.6, 0.025, -5.2);
  cpuAccentPts.push(81.6, 0.025, 5.2, 81.6, 0.025, 6.8);
  worldB.add(
    makeLineSegments(cpuPts, UI_TOKENS.borderSubtle, 0.85),
    makeLineSegments(cpuAccentPts, UI_TOKENS.accentConst, 0.55),
  );

  // World C (Sorter x=140)：分拣道岔几何投影射线（.zero 灰松绿虚线 + .succ 陶土橙虚线 + 中心轴）
  const worldC = new THREE.Group();
  const sortBasePts = [];
  const zeroBranchPts = [];
  const succBranchPts = [];
  sortBasePts.push(127.0, 0.025, 0, 140.0, 0.025, 0);
  // 枢纽圆心十字
  sortBasePts.push(140.0, 0.025, -3.5, 140.0, 0.025, 3.5);
  // 两条分支的地面投影虚线（严格对齐 ±0.34 斜率）
  for (let d = 1.0; d < 16.5; d += 0.9) {
    const d1 = Math.min(16.5, d + 0.45);
    zeroBranchPts.push(140.0 + d, 0.025, -d * 0.34, 140.0 + d1, 0.025, -d1 * 0.34);
    succBranchPts.push(140.0 + d, 0.025, d * 0.34, 140.0 + d1, 0.025, d1 * 0.34);
  }
  worldC.add(
    makeLineSegments(sortBasePts, 0x454a5a, 0.85),
    makeLineSegments(zeroBranchPts, UI_TOKENS.accentLambda, 0.55),
    makeLineSegments(succBranchPts, UI_TOKENS.accentApp, 0.55),
  );

  return { worldA, worldB, worldC };
}

/* ---------- 7. 全屏后处理 Shader：屏幕空间深度轮廓 + 法线折边 + 语义线色合成 + FXAA ---------- */
const FULLSCREEN_VERT = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const EDGE_COMPOSITE_FRAG = /* glsl */ `
precision highp float;

out vec4 outColor;

uniform sampler2D uColorTex;
uniform sampler2D uNormalDepthTex;
uniform sampler2D uEdgeTex;
uniform sampler2D uDepthTex;
uniform vec2 uTexelSize;
uniform vec3 uBgColor;

in vec2 vUv;

float fetchDepth(vec2 uv, out vec3 normal, out float linDepth) {
  float rawD = texture(uDepthTex, uv).r;
  vec4 nd = texture(uNormalDepthTex, uv);
  normal = nd.rgb * 2.0 - 1.0;
  linDepth = rawD >= 0.99995 ? 1000.0 : max(0.01, nd.a);
  return rawD;
}

void main() {
  vec3 nC;
  float dC;
  float rawC = fetchDepth(vUv, nC, dC);
  vec4 baseSample = texture(uColorTex, vUv);
  vec4 edgeC = texture(uEdgeTex, vUv);

  // 写入精确硬件深度供 Pass 3 透明件与空间蓝图线做深度测试
  gl_FragDepth = rawC;

  vec2 t = uTexelSize;

  // 4 邻域采样（外轮廓深度突变 + 内折边法线突变）
  vec3 nL, nR, nU, nD;
  float dL, dR, dU, dD;
  fetchDepth(vUv + vec2(-t.x, 0.0), nL, dL);
  fetchDepth(vUv + vec2( t.x, 0.0), nR, dR);
  fetchDepth(vUv + vec2(0.0,  t.y), nU, dU);
  fetchDepth(vUv + vec2(0.0, -t.y), nD, dD);

  // 找最近前景像素：前景永远主导轮廓线色（避免背景灰污染前景蓝/橙/金轮廓）
  float minD = dC;
  vec2 bestUv = vUv;
  if (dL < minD) { minD = dL; bestUv = vUv + vec2(-t.x, 0.0); }
  if (dR < minD) { minD = dR; bestUv = vUv + vec2( t.x, 0.0); }
  if (dU < minD) { minD = dU; bestUv = vUv + vec2(0.0,  t.y); }
  if (dD < minD) { minD = dD; bestUv = vUv + vec2(0.0, -t.y); }

  // 深度二阶差分抑制光滑斜坡/地面误报，同时精准捕获物体外沿与前后遮挡边缘
  float diffL = abs(dC - dL);
  float diffR = abs(dC - dR);
  float diffU = abs(dC - dU);
  float diffD = abs(dC - dD);
  float depthJumpX = abs(diffL - diffR);
  float depthJumpY = abs(diffU - diffD);
  float maxJump = max(depthJumpX, depthJumpY);
  // 同时检测紧贴背景天空的外轮廓边界
  float skyBoundary = float((rawC < 0.99995) && (dL > 900.0 || dR > 900.0 || dU > 900.0 || dD > 900.0));
  float relDepthEdge = maxJump / max(minD * 0.036, 0.055);
  float silhouette = max(smoothstep(0.65, 1.55, relDepthEdge), skyBoundary);

  // 法线突变（内部直角折边、法兰边、倒角棱、齿轮齿形，对光滑圆柱侧面自然静默）
  float nDiff = 0.0;
  if (rawC < 0.99995) {
    float eL = 1.0 - max(0.0, dot(nC, nL));
    float eR = 1.0 - max(0.0, dot(nC, nR));
    float eU = 1.0 - max(0.0, dot(nC, nU));
    float eD = 1.0 - max(0.0, dot(nC, nD));
    nDiff = max(max(eL, eR), max(eU, eD));
  }
  // 内部折边按距离微柔化，防止远处密集齿块糊成实心色块
  float distFade = clamp(1.0 - minD * 0.011, 0.36, 1.0);
  float crease = smoothstep(0.14, 0.42, nDiff) * distFade;

  vec4 bestEdge = texture(uEdgeTex, bestUv);
  float silWeight = bestEdge.a;
  float creaseWeight = edgeC.a;

  // 外轮廓实且锐利，内部折边更纤细克制，构成两级线宽视觉秩序
  float silAlpha = silhouette * clamp(silWeight * 0.92, 0.0, 0.98);
  float creaseAlpha = crease * clamp(creaseWeight * 0.62, 0.0, 0.78);

  vec3 col = rawC >= 0.99995 ? uBgColor : baseSample.rgb;
  // 先叠内部折边，再叠主导前景外轮廓
  col = mix(col, edgeC.rgb, creaseAlpha);
  col = mix(col, bestEdge.rgb, silAlpha);

  outColor = vec4(col, 1.0);
}
`;

/* FXAA 3.11 + 精确 Linear→sRGB 输出（零 AgX 偏色，100% 还原 UI Token 色值） */
const FXAA_SRGB_FRAG = /* glsl */ `
precision highp float;

out vec4 outColor;

uniform sampler2D uTex;
uniform vec2 uTexelSize;

in vec2 vUv;

vec3 linearToSRGB(vec3 c) {
  c = max(c, vec3(0.0));
  vec3 lo = c * 12.92;
  vec3 hi = pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec2 t = uTexelSize;
  vec3 cM  = linearToSRGB(texture(uTex, vUv).rgb);
  vec3 cNW = linearToSRGB(texture(uTex, vUv + vec2(-t.x,  t.y)).rgb);
  vec3 cNE = linearToSRGB(texture(uTex, vUv + vec2( t.x,  t.y)).rgb);
  vec3 cSW = linearToSRGB(texture(uTex, vUv + vec2(-t.x, -t.y)).rgb);
  vec3 cSE = linearToSRGB(texture(uTex, vUv + vec2( t.x, -t.y)).rgb);

  float lM  = luma(cM);
  float lNW = luma(cNW);
  float lNE = luma(cNE);
  float lSW = luma(cSW);
  float lSE = luma(cSE);

  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  float range = lMax - lMin;

  if (range < max(0.04, lMax * 0.10)) {
    outColor = vec4(cM, 1.0);
    return;
  }

  vec2 dir;
  dir.x = -((lNW + lNE) - (lSW + lSE));
  dir.y =  ((lNW + lSW) - (lNE + lSE));

  float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 1.0 / 128.0);
  float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
  dir = clamp(dir * rcpDirMin, vec2(-6.0), vec2(6.0)) * t;

  vec3 rgbA = 0.5 * (
    linearToSRGB(texture(uTex, vUv + dir * (1.0 / 3.0 - 0.5)).rgb) +
    linearToSRGB(texture(uTex, vUv + dir * (2.0 / 3.0 - 0.5)).rgb)
  );
  vec3 rgbB = rgbA * 0.5 + 0.25 * (
    linearToSRGB(texture(uTex, vUv + dir * -0.5).rgb) +
    linearToSRGB(texture(uTex, vUv + dir *  0.5).rgb)
  );

  float lB = luma(rgbB);
  vec3 finalRgb = (lB < lMin || lB > lMax) ? rgbA : rgbB;
  outColor = vec4(finalRgb, 1.0);
}
`;

function createQuadGeo() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  return geo;
}

/* ---------- 8. 主渲染管线类：TokenLineRenderer ---------- */
export class TokenLineRenderer {
  constructor(renderer, width = 1920, height = 1080) {
    this.renderer = renderer;
    this.width = width;
    this.height = height;

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.autoClear = false;

    const depthTex = new THREE.DepthTexture(width, height);
    depthTex.format = THREE.DepthFormat;
    depthTex.type = THREE.UnsignedIntType;
    depthTex.minFilter = THREE.NearestFilter;
    depthTex.magFilter = THREE.NearestFilter;

    this.gBuffer = new THREE.WebGLRenderTarget(width, height, {
      count: 3,
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
      depthTexture: depthTex,
    });

    this.compTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });

    this._fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = createQuadGeo();

    this._edgeMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: EDGE_COMPOSITE_FRAG,
      depthTest: false,
      depthWrite: true,
      uniforms: {
        uColorTex: { value: this.gBuffer.textures[0] },
        uNormalDepthTex: { value: this.gBuffer.textures[1] },
        uEdgeTex: { value: this.gBuffer.textures[2] },
        uDepthTex: { value: this.gBuffer.depthTexture },
        uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
        uBgColor: tokenGlobals.uBgColor,
      },
    });
    this._edgeScene = new THREE.Scene();
    this._edgeScene.add(new THREE.Mesh(quadGeo, this._edgeMat));

    this._fxaaMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: FXAA_SRGB_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTex: { value: this.compTarget.texture },
        uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
      },
    });
    this._fxaaScene = new THREE.Scene();
    this._fxaaScene.add(new THREE.Mesh(quadGeo, this._fxaaMat));
  }

  setSize(width, height, edgeScale = 1.0) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (w !== this.width || h !== this.height) {
      this.width = w;
      this.height = h;
      this.renderer.setSize(w, h, false);
      this.gBuffer.setSize(w, h);
      this.compTarget.setSize(w, h);
    }
    const es = Math.max(0.75, edgeScale);
    this._edgeMat.uniforms.uTexelSize.value.set(es / this.width, es / this.height);
    this._fxaaMat.uniforms.uTexelSize.value.set(1 / this.width, 1 / this.height);
  }

  setOccluders(occluders, count) {
    for (let i = 0; i < 8; i++) {
      if (i < count && occluders[i]) {
        tokenGlobals.uOccluders.value[i].copy(occluders[i]);
      } else {
        tokenGlobals.uOccluders.value[i].set(0, 0, 0, 0);
      }
    }
    tokenGlobals.uOccluderCount.value = Math.min(8, count);
  }

  setGridCenter(x, z) {
    tokenGlobals.uGridCenter.value.set(x, z);
  }

  render(scene, camera) {
    const r = this.renderer;

    // Pass 1: 仅渲染 layer 0 实件至 3-target MRT (Color + ViewNormal/LinearDepth + SemanticEdge)
    camera.layers.set(0);
    r.setRenderTarget(this.gBuffer);
    r.setClearColor(BG_COLOR, 1.0);
    r.clear(true, true, true);
    r.render(scene, camera);

    // Pass 2: 屏幕空间语义轮廓 + 折边合成，并回写精确硬件深度至 compTarget
    r.setRenderTarget(this.compTarget);
    r.clear(true, true, false);
    r.render(this._edgeScene, this._fsCam);

    // Pass 3: 保持深度缓冲不清空，仅绘制 layer 1 的 3D 空间蓝图线框与半透明示波器叠层
    camera.layers.set(1);
    r.render(scene, camera);
    camera.layers.set(0);

    // Pass 4: FXAA 抗锯齿 + 精确 Linear→sRGB 输出到主画布
    r.setRenderTarget(null);
    r.render(this._fxaaScene, this._fsCam);
  }
}

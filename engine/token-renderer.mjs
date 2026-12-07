import * as THREE from "../vendor/three.module.js";

/* =====================================================================
   Multi-Mode UI Token 3D Line Renderer (Dark · X-Ray · Paper Light)
   支持：透视/正交无缝切换 · 零 PBR 贴图 · 零辉光 · 实体高亮聚焦 · 动态分辨率
   ===================================================================== */

export const UI_TOKENS = {
  bgCanvas: 0x161618,
  bgDeep: 0x1a1b1f,
  bgSurface: 0x1f2024,
  bgElevated: 0x292b33,
  bgRecess: 0x101114,
  borderSubtle: 0x2e3038,
  borderCrisp: 0x525768,
  borderLight: 0x7a7e8c,
  textPrimary: 0xe6e6e8,
  textMuted: 0x7a7e8c,
  accentConst: 0x5b82a6,
  accentLambda: 0x5a9377,
  accentApp: 0xc7824e,
  accentError: 0x9e5a54,
  accentProof: 0xc9a86a,
  paperBg: 0xf4f3ef,
  paperSurface: 0xeae8e1,
  paperBorder: 0xd5d2c8,
  paperInk: 0x1c1c1e,
  paperMuted: 0x6c6a64,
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

export const PALETTES = {
  dark: {
    bgCanvas: 0x161618,
    floor: 0x17181c,
    minorGrid: 0x2c2e36,
    majorGrid: 0x3f4352,
    tick: 0x62687c,
    structure: { fill: 0x1f2024, edge: 0x5c6275 },
    structureDeep: { fill: 0x18191e, edge: 0x484d5e },
    structureLight: { fill: 0x2b2e38, edge: 0x868c9f },
    rod: { fill: 0x5b6172, edge: 0xc2c6d4 },
    recess: { fill: 0x101114, edge: 0x333745 },
    const: { fill: 0x39536d, edge: 0x7ea8ce },
    lambda: { fill: 0x3c6752, edge: 0x7bb99b },
    app: { fill: 0x8b5a36, edge: 0xde9a66 },
    error: { fill: 0x77443f, edge: 0xc47e77 },
    proof: { fill: 0xa88b55, edge: 0xe6ca8f },
    paper: { fill: 0xeae8e1, edge: 0x1c1c1e },
    xray: 0.0,
    isLight: 0.0,
  },
  xray: {
    bgCanvas: 0x131418,
    floor: 0x141519,
    minorGrid: 0x252832,
    majorGrid: 0x3a3f4f,
    tick: 0x5b82a6,
    structure: { fill: 0x171920, edge: 0x555c70 },
    structureDeep: { fill: 0x14161c, edge: 0x424858 },
    structureLight: { fill: 0x1a1d26, edge: 0x7a8298 },
    rod: { fill: 0x212633, edge: 0x9fa6ba },
    recess: { fill: 0x121318, edge: 0x313646 },
    const: { fill: 0x1c2835, edge: 0x75a4cf },
    lambda: { fill: 0x1b2c25, edge: 0x72b695 },
    app: { fill: 0x2f2119, edge: 0xd9925c },
    error: { fill: 0x2c1b1a, edge: 0xc27770 },
    proof: { fill: 0x30291c, edge: 0xe0c181 },
    paper: { fill: 0x26262a, edge: 0xe6e6e8 },
    xray: 1.0,
    isLight: 0.0,
  },
  light: {
    bgCanvas: 0xf4f3ef,
    floor: 0xf1efe9,
    minorGrid: 0xdad7cd,
    majorGrid: 0xc2beb2,
    tick: 0x8f8b80,
    structure: { fill: 0xe7e4dc, edge: 0x2b2b2e },
    structureDeep: { fill: 0xdcd8ce, edge: 0x1c1c1e },
    structureLight: { fill: 0xf0eee8, edge: 0x46464a },
    rod: { fill: 0xc8c5bc, edge: 0x1c1c1e },
    recess: { fill: 0xd0ccc1, edge: 0x56544e },
    const: { fill: 0xc3d5e5, edge: 0x2e5478 },
    lambda: { fill: 0xc5dcd0, edge: 0x2d6249 },
    app: { fill: 0xe7ceb9, edge: 0x985324 },
    error: { fill: 0xe2c7c4, edge: 0x823e39 },
    proof: { fill: 0xeadcb8, edge: 0x87672b },
    paper: { fill: 0xfbfaf7, edge: 0x1c1c1e },
    xray: 0.0,
    isLight: 1.0,
  },
};
PALETTES.paper = PALETTES.light;

export const tokenGlobals = {
  uBgColor: { value: new THREE.Color(PALETTES.dark.bgCanvas) },
  uKeyDir: { value: new THREE.Vector3(-0.45, 0.82, 0.52).normalize() },
  uFogNear: { value: 22.0 },
  uFogFar: { value: 64.0 },
  uXray: { value: 0.0 },
  uIsLight: { value: 0.0 },
  uMorphGhost: { value: 0.0 },
  uGridCenter: { value: new THREE.Vector2(0, 0) },
  uOccluders: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uOccluderCount: { value: 0 },
};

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
uniform vec3 uEdgeColor;
uniform float uEdgeWeight;
uniform float uHighlight;
uniform float uDim;
uniform float uShading;
uniform float uHasMap;
uniform sampler2D uMap;

uniform vec3 uBgColor;
uniform vec3 uKeyDir;
uniform float uFogNear;
uniform float uFogFar;
uniform float uXray;
uniform float uIsLight;
uniform float uMorphGhost;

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
    baseCol = texture(uMap, vUv).rgb;
  }

  // 三阶极简建筑面分明度（零高光、零颗粒噪点）
  float ndl = dot(N, uKeyDir);
  float hemi = N.y * 0.5 + 0.5;
  float shade = mix(0.82, 1.12, clamp(ndl * 0.5 + 0.5, 0.0, 1.0)) * mix(0.93, 1.05, hemi);
  float stepped = floor(shade * 5.0 + 0.5) / 5.0;
  float finalShade = mix(1.0, mix(shade, stepped, 0.30), uShading);

  vec3 col = baseCol * finalShade;

  // X-Ray 模式下把实心填充大幅压淡，只保留清晰语义线框与极微弱体块感
  if (uXray > 0.5 && uHasMap < 0.5) {
    col = mix(uBgColor, col, 0.34);
  }

  // 实体焦点高亮 / 背景柔和退让（零辉光，高对比建筑工程聚焦）
  vec3 edgeCol = uEdgeColor;
  float edgeW = uEdgeWeight;
  if (uHighlight > 0.01) {
    vec3 liftTarget = uIsLight > 0.5 ? vec3(0.02) : vec3(1.0);
    edgeCol = mix(edgeCol, liftTarget, 0.62 * uHighlight);
    col = mix(col, edgeCol, 0.28 * uHighlight);
    edgeW = max(edgeW, 1.88);
  } else if (uDim > 0.01) {
    col = mix(col, uBgColor, 0.56 * uDim);
    edgeCol = mix(edgeCol, uBgColor, 0.60 * uDim);
    edgeW *= (1.0 - 0.52 * uDim);
  }

  float linDepth = max(0.01, -vViewPos.z);
  float fog = smoothstep(uFogNear, uFogFar, linDepth);
  col = mix(col, uBgColor, fog * 0.88);
  edgeCol = mix(edgeCol, uBgColor, fog * 0.80);

  // 代码变换态：3D 压扁几何平滑退为低干扰蓝图残影，让前景代码 Token 100% 清晰可读
  if (uMorphGhost > 0.01) {
    col = mix(col, uBgColor, 0.82 * uMorphGhost);
    edgeCol = mix(edgeCol, uBgColor, 0.68 * uMorphGhost);
    edgeW *= mix(1.0, 0.62, uMorphGhost);
  }

  gColor = vec4(col, 1.0);
  gNormalDepth = vec4(VN * 0.5 + 0.5, linDepth);
  gEdge = vec4(edgeCol, edgeW);
}
`;

export class TokenSurfaceMaterial extends THREE.ShaderMaterial {
  constructor({
    semantic = "structure",
    edgeWeight = 1.0,
    shading = 1.0,
    map = null,
    side = THREE.FrontSide,
  } = {}) {
    const pal = PALETTES.dark[semantic] || PALETTES.dark.structure;
    super({
      glslVersion: THREE.GLSL3,
      vertexShader: SURFACE_VERT,
      fragmentShader: SURFACE_FRAG,
      side,
      uniforms: {
        uColor: { value: new THREE.Color(map ? 0xffffff : pal.fill) },
        uEdgeColor: { value: new THREE.Color(pal.edge) },
        uEdgeWeight: { value: edgeWeight },
        uHighlight: { value: 0.0 },
        uDim: { value: 0.0 },
        uShading: { value: map ? 0.15 : shading },
        uHasMap: { value: map ? 1.0 : 0.0 },
        uMap: { value: map },
        uBgColor: tokenGlobals.uBgColor,
        uKeyDir: tokenGlobals.uKeyDir,
        uFogNear: tokenGlobals.uFogNear,
        uFogFar: tokenGlobals.uFogFar,
        uXray: tokenGlobals.uXray,
        uIsLight: tokenGlobals.uIsLight,
        uMorphGhost: tokenGlobals.uMorphGhost,
      },
    });
    this.isTokenMaterial = true;
    this.isTokenSurfaceMaterial = true;
    this.semantic = semantic;
    this._hasMap = !!map;
    this._baseEdgeWeight = edgeWeight;
    this._emissive = new THREE.Color(0x000000);
    this._emissiveIntensity = 0;
    this._metalness = 0;
    this._roughness = 1;
    this._opacity = 1;
    this._map = map;
  }

  get color() { return this.uniforms.uColor.value; }
  set color(v) { if (this.uniforms?.uColor) this.uniforms.uColor.value.set(v); }
  get emissive() { return this._emissive; }
  set emissive(v) { if (this._emissive) this._emissive.set(v); }
  get emissiveIntensity() { return this._emissiveIntensity; }
  set emissiveIntensity(v) { this._emissiveIntensity = v; }
  get metalness() { return this._metalness; }
  set metalness(v) { this._metalness = v; }
  get roughness() { return this._roughness; }
  set roughness(v) { this._roughness = v; }
  get opacity() { return this._opacity; }
  set opacity(v) { this._opacity = v; }
  get map() { return this._map; }
  set map(tex) {
    this._map = tex;
    if (this.uniforms?.uMap) {
      this.uniforms.uMap.value = tex;
      this.uniforms.uHasMap.value = tex ? 1.0 : 0.0;
    }
  }

  clone() {
    const c = new TokenSurfaceMaterial({
      semantic: this.semantic,
      edgeWeight: this._baseEdgeWeight,
      shading: this.uniforms.uShading.value,
      map: this._map,
      side: this.side,
    });
    c.uniforms.uColor.value.copy(this.uniforms.uColor.value);
    c.uniforms.uEdgeColor.value.copy(this.uniforms.uEdgeColor.value);
    c.uniforms.uEdgeWeight.value = this.uniforms.uEdgeWeight.value;
    return c;
  }

  applyPalette(modeName) {
    const p = PALETTES[modeName] || PALETTES.dark;
    const entry = p[this.semantic] || p.structure;
    if (!this._hasMap) {
      this.uniforms.uColor.value.setHex(entry.fill);
    }
    this.uniforms.uEdgeColor.value.setHex(entry.edge);
    this.uniforms.uEdgeWeight.value = modeName === "xray" ? Math.max(1.08, this._baseEdgeWeight) : this._baseEdgeWeight;
  }

  setSemantic(semantic, modeName = "dark") {
    this.semantic = semantic;
    this.applyPalette(modeName);
  }

  setFocusState(highlight, dim) {
    this.uniforms.uHighlight.value = highlight;
    this.uniforms.uDim.value = dim;
  }
}

/* ---------- 坐标网格地板材质 ---------- */
const DECK_FRAG = /* glsl */ `
precision highp float;

layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormalDepth;
layout(location = 2) out vec4 gEdge;

uniform vec3 uFloorColor;
uniform vec3 uMinorGridColor;
uniform vec3 uMajorGridColor;
uniform vec3 uTickColor;
uniform vec3 uBgColor;
uniform float uIsLight;
uniform float uFogNear;
uniform float uFogFar;
uniform vec2 uGridCenter;
uniform vec4 uOccluders[6];
uniform int uOccluderCount;

in vec3 vWorldPos;
in vec3 vViewPos;
in vec3 vViewNormal;
in vec3 vWorldNormal;

float gridLine(vec2 coord, float widthScale) {
  vec2 g = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord) * widthScale, 1e-4);
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  vec3 VN = normalize(vViewNormal);
  vec2 p = vWorldPos.xz;
  float dist = length(p - uGridCenter);
  float fade = 1.0 - smoothstep(22.0, 56.0, dist);

  float minor = gridLine(p * 1.0, 1.05);
  float major = gridLine(p * 0.25, 1.25);

  vec2 cellLocal = abs(fract(p * 0.25 + 0.5) - 0.5) * 4.0;
  float armX = step(cellLocal.x, 0.14) * (1.0 - smoothstep(0.0, max(fwidth(p.y) * 1.4, 0.015), cellLocal.y));
  float armY = step(cellLocal.y, 0.14) * (1.0 - smoothstep(0.0, max(fwidth(p.x) * 1.4, 0.015), cellLocal.x));
  float crossTick = clamp(max(armX, armY), 0.0, 1.0);

  vec3 col = uFloorColor;
  col = mix(col, uMinorGridColor, minor * fade * 0.55);
  col = mix(col, uMajorGridColor, major * fade * 0.78);
  col = mix(col, uTickColor, crossTick * fade * 0.85);

  // 底部接触柔和阴影池（深色与暖纸白模式自动适配）
  float pool = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= uOccluderCount) break;
    vec4 o = uOccluders[i];
    if (o.w <= 0.0) continue;
    float gap = max(o.y - o.w, 0.08);
    float d = length(vWorldPos.xz - o.xz) / (o.w + 0.65 * gap);
    float k = o.w / (o.w + gap);
    pool *= 1.0 - (uIsLight > 0.5 ? 0.16 : 0.44) * k * k * exp(-1.6 * d * d);
  }
  col *= pool;

  float linDepth = max(0.01, -vViewPos.z);
  float fog = smoothstep(uFogNear, uFogFar, linDepth);
  col = mix(col, uBgColor, fog * 0.94);

  gColor = vec4(col, 1.0);
  gNormalDepth = vec4(VN * 0.5 + 0.5, linDepth);
  gEdge = vec4(uMajorGridColor, 0.0);
}
`;

export function createTokenDeckMaterial() {
  const p = PALETTES.dark;
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: SURFACE_VERT,
    fragmentShader: DECK_FRAG,
    uniforms: {
      uFloorColor: { value: new THREE.Color(p.floor) },
      uMinorGridColor: { value: new THREE.Color(p.minorGrid) },
      uMajorGridColor: { value: new THREE.Color(p.majorGrid) },
      uTickColor: { value: new THREE.Color(p.tick) },
      uBgColor: tokenGlobals.uBgColor,
      uIsLight: tokenGlobals.uIsLight,
      uFogNear: tokenGlobals.uFogNear,
      uFogFar: tokenGlobals.uFogFar,
      uGridCenter: tokenGlobals.uGridCenter,
      uOccluders: tokenGlobals.uOccluders,
      uOccluderCount: tokenGlobals.uOccluderCount,
    },
  });
  mat.isTokenDeckMaterial = true;
  mat.applyPalette = (modeName) => {
    const pal = PALETTES[modeName] || PALETTES.dark;
    mat.uniforms.uFloorColor.value.setHex(pal.floor);
    mat.uniforms.uMinorGridColor.value.setHex(pal.minorGrid);
    mat.uniforms.uMajorGridColor.value.setHex(pal.majorGrid);
    mat.uniforms.uTickColor.value.setHex(pal.tick);
  };
  return mat;
}

/* ---------- 示波器半透明叠层材质 ---------- */
const OVERLAY_VERT = /* glsl */ `
out vec3 vViewNormal;
out vec3 vViewDir;
out vec2 vUv;
void main() {
  vUv = uv;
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
uniform float uOpacity;
uniform float uMode; // 0: scan, 1: dashedError, 2: ghostBox
uniform float uHighlight;
uniform float uDim;
in vec3 vViewNormal;
in vec3 vViewDir;
in vec2 vUv;

void main() {
  if (uOpacity <= 0.002) discard;
  vec3 N = normalize(vViewNormal);
  if (!gl_FrontFacing) N = -N;
  float ndv = clamp(abs(dot(N, normalize(vViewDir))), 0.0, 1.0);
  float fresnel = pow(1.0 - ndv, 2.0);
  float alpha = uOpacity;

  if (uMode < 0.5) {
    alpha = uOpacity * (0.20 + 0.55 * fresnel);
  } else if (uMode < 1.5) {
    float dash = step(0.32, fract(vUv.x * 16.0));
    alpha = uOpacity * (0.14 + smoothstep(0.2, 0.85, fresnel) * mix(0.32, 1.0, dash));
  } else {
    alpha = uOpacity * (0.24 + 0.45 * fresnel);
  }
  vec3 col = uColor;
  if (uHighlight > 0.01) {
    col = mix(col, vec3(1.0), 0.32 * uHighlight);
    alpha = clamp(alpha * (1.0 + 0.75 * uHighlight) + 0.18 * uHighlight, 0.0, 0.94);
  } else if (uDim > 0.01) {
    alpha *= (1.0 - 0.72 * uDim);
  }
  outColor = vec4(col, clamp(alpha, 0.0, 0.94));
}
`;

export class TokenOverlayMaterial extends THREE.ShaderMaterial {
  constructor({ semantic = null, color = null, opacity = 0.25, mode = "scan", side = THREE.DoubleSide } = {}) {
    const map = { glass: 0, scan: 0, scanCone: 0, dashedError: 1, ghostError: 1, ghostBox: 2, ghostBlock: 2 };
    const resolvedSem = semantic || inferSemanticFromHex(color) || "const";
    const pal = PALETTES.dark[resolvedSem] || PALETTES.dark.const;
    super({
      glslVersion: THREE.GLSL3,
      vertexShader: OVERLAY_VERT,
      fragmentShader: OVERLAY_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side,
      uniforms: {
        uColor: { value: new THREE.Color(color != null ? color : pal.edge) },
        uOpacity: { value: opacity },
        uMode: { value: map[mode] ?? 0 },
        uHighlight: { value: 0.0 },
        uDim: { value: 0.0 },
      },
    });
    this.isTokenMaterial = true;
    this.isTokenOverlayMaterial = true;
    this.semantic = resolvedSem;
    this._opacity = opacity;
    this._emissive = this.uniforms.uColor.value;
    this._emissiveIntensity = 0;
    this.uniforms.uOpacity.value = opacity;
  }

  get color() { return this.uniforms.uColor.value; }
  set color(v) { if (this.uniforms?.uColor) this.uniforms.uColor.value.set(v); }
  get emissive() { return this._emissive; }
  set emissive(v) { if (this._emissive) this._emissive.set(v); }
  get emissiveIntensity() { return this._emissiveIntensity; }
  set emissiveIntensity(v) { this._emissiveIntensity = v; }
  get opacity() {
    return this.uniforms?.uOpacity ? this.uniforms.uOpacity.value : this._opacity ?? 0.25;
  }
  set opacity(v) {
    this._opacity = v;
    if (this.uniforms?.uOpacity) this.uniforms.uOpacity.value = v;
  }

  applyPalette(modeName) {
    const p = PALETTES[modeName] || PALETTES.dark;
    const entry = p[this.semantic] || p.const;
    this.uniforms.uColor.value.setHex(entry.edge);
  }

  setSemantic(semantic, modeName = "dark") {
    this.semantic = semantic;
    this.applyPalette(modeName);
  }

  setFocusState(highlight, dim) {
    if (this.uniforms?.uHighlight) this.uniforms.uHighlight.value = highlight;
    if (this.uniforms?.uDim) this.uniforms.uDim.value = dim;
  }

  clone() {
    const c = new TokenOverlayMaterial({
      semantic: this.semantic,
      opacity: this.opacity,
      side: this.side,
    });
    c.uniforms.uColor.value.copy(this.uniforms.uColor.value);
    c.uniforms.uMode.value = this.uniforms.uMode.value;
    return c;
  }
}

function inferSemanticFromHex(hex) {
  if (hex == null) return null;
  if (hex === UI_TOKENS.accentConst) return "const";
  if (hex === UI_TOKENS.accentLambda) return "lambda";
  if (hex === UI_TOKENS.accentApp) return "app";
  if (hex === UI_TOKENS.accentError) return "error";
  if (hex === UI_TOKENS.accentProof) return "proof";
  if (hex === UI_TOKENS.paperSurface || hex === UI_TOKENS.paperBg) return "paper";
  return "structure";
}

export function makeRichTokenMaterials() {
  return {
    castIron: new TokenSurfaceMaterial({ semantic: "structureDeep", edgeWeight: 0.92 }),
    gunmetal: new TokenSurfaceMaterial({ semantic: "structure", edgeWeight: 1.0 }),
    titanium: new TokenSurfaceMaterial({ semantic: "structureLight", edgeWeight: 1.05 }),
    chromeRod: new TokenSurfaceMaterial({ semantic: "rod", edgeWeight: 0.95 }),
    darkRecess: new TokenSurfaceMaterial({ semantic: "recess", edgeWeight: 0.72 }),
    anodizedBlue: new TokenSurfaceMaterial({ semantic: "const", edgeWeight: 1.18 }),
    anodizedOrange: new TokenSurfaceMaterial({ semantic: "app", edgeWeight: 1.15 }),
    anodizedGreen: new TokenSurfaceMaterial({ semantic: "lambda", edgeWeight: 1.15 }),
    anodizedRed: new TokenSurfaceMaterial({ semantic: "error", edgeWeight: 1.18 }),
    brushedBrass: new TokenSurfaceMaterial({ semantic: "proof", edgeWeight: 1.22 }),
    ceramicIvory: new TokenSurfaceMaterial({ semantic: "paper", edgeWeight: 1.22, shading: 0.55 }),
    shellMat: new TokenSurfaceMaterial({ semantic: "structureDeep", edgeWeight: 0.85 }),
  };
}

export function makeTokenDynMat({ color = UI_TOKENS.bgSurface, transparent = false, opacity = 1, side = THREE.FrontSide, mode = "ghostBlock" } = {}) {
  const sem = inferSemanticFromHex(color);
  if (transparent) return new TokenOverlayMaterial({ semantic: sem, opacity, mode, side });
  return new TokenSurfaceMaterial({ semantic: sem, edgeWeight: 1.12, side });
}

export function makeTokenSelfLitMat({ color = UI_TOKENS.accentConst, opacity = 0.0, side = THREE.DoubleSide, mode = "scan" } = {}) {
  return new TokenOverlayMaterial({ semantic: inferSemanticFromHex(color), opacity, mode, side });
}

export function makeTokenPlateMat(tex, { edgeWeight = 0.72 } = {}) {
  return new TokenSurfaceMaterial({ semantic: "structure", map: tex, edgeWeight, shading: 0.16 });
}

export function attachTokenEdges(mesh, colorHex, opacity = 0.9, thresholdDeg = 20, boxDims = null) {
  const srcGeo = boxDims ? new THREE.BoxGeometry(boxDims[0], boxDims[1], boxDims[2]) : mesh.geometry;
  const edgesGeo = new THREE.EdgesGeometry(srcGeo, thresholdDeg);
  const lineMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity, depthWrite: false });
  const lines = new THREE.LineSegments(edgesGeo, lineMat);
  lines.userData.semantic = inferSemanticFromHex(colorHex);
  lines.layers.set(1);
  mesh.add(lines);
  return lines;
}

export function convertGroupToToken(root) {
  root.traverse((o) => {
    if (o.isLine || o.isLineSegments || o.isLineLoop) {
      o.layers.set(1);
      return;
    }
    if (!o.isMesh || !o.material) return;
    const convertOne = (mat) => {
      if (mat.isTokenMaterial) return mat;
      if (mat.transparent) {
        return new TokenOverlayMaterial({
          semantic: inferSemanticFromHex(mat.color ? mat.color.getHex() : UI_TOKENS.accentConst),
          opacity: mat.opacity ?? 0.2,
          mode: mat.opacity <= 0.12 ? "glass" : "ghostBlock",
          side: mat.side ?? THREE.DoubleSide,
        });
      }
      if (mat.map) return makeTokenPlateMat(mat.map);
      return new TokenSurfaceMaterial({ semantic: inferSemanticFromHex(mat.color ? mat.color.getHex() : UI_TOKENS.bgSurface) });
    };
    if (Array.isArray(o.material)) {
      o.material = o.material.map(convertOne);
      o.layers.set(o.material.some((m) => m.transparent) ? 1 : 0);
    } else {
      o.material = convertOne(o.material);
      o.layers.set(o.material.transparent ? 1 : 0);
    }
  });
}

/* ---------- 后处理：屏幕空间语义描边 + FXAA + 精确 sRGB ---------- */
const FS_VERT = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const EDGE_FRAG = /* glsl */ `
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
  gl_FragDepth = rawC;

  vec2 t = uTexelSize;
  vec3 nL, nR, nU, nD;
  float dL, dR, dU, dD;
  fetchDepth(vUv + vec2(-t.x, 0.0), nL, dL);
  fetchDepth(vUv + vec2( t.x, 0.0), nR, dR);
  fetchDepth(vUv + vec2(0.0,  t.y), nU, dU);
  fetchDepth(vUv + vec2(0.0, -t.y), nD, dD);

  float minD = dC;
  vec2 bestUv = vUv;
  if (dL < minD) { minD = dL; bestUv = vUv + vec2(-t.x, 0.0); }
  if (dR < minD) { minD = dR; bestUv = vUv + vec2( t.x, 0.0); }
  if (dU < minD) { minD = dU; bestUv = vUv + vec2(0.0,  t.y); }
  if (dD < minD) { minD = dD; bestUv = vUv + vec2(0.0, -t.y); }

  float jumpX = abs(abs(dC - dL) - abs(dC - dR));
  float jumpY = abs(abs(dC - dU) - abs(dC - dD));
  float maxJump = max(jumpX, jumpY);
  float skyBound = float((rawC < 0.99995) && (dL > 900.0 || dR > 900.0 || dU > 900.0 || dD > 900.0));
  float relDepth = maxJump / max(minD * 0.032, 0.05);
  float silhouette = max(smoothstep(0.60, 1.45, relDepth), skyBound);

  float nDiff = 0.0;
  if (rawC < 0.99995) {
    float eL = 1.0 - max(0.0, dot(nC, nL));
    float eR = 1.0 - max(0.0, dot(nC, nR));
    float eU = 1.0 - max(0.0, dot(nC, nU));
    float eD = 1.0 - max(0.0, dot(nC, nD));
    nDiff = max(max(eL, eR), max(eU, eD));
  }
  float distFade = clamp(1.0 - minD * 0.010, 0.42, 1.0);
  float crease = smoothstep(0.16, 0.42, nDiff) * distFade;

  vec4 bestEdge = texture(uEdgeTex, bestUv);
  float silAlpha = silhouette * clamp(bestEdge.a * 0.94, 0.0, 0.98);
  float creaseAlpha = crease * clamp(edgeC.a * 0.68, 0.0, 0.82);

  vec3 col = rawC >= 0.99995 ? uBgColor : baseSample.rgb;
  col = mix(col, edgeC.rgb, creaseAlpha);
  col = mix(col, bestEdge.rgb, silAlpha);
  outColor = vec4(col, 1.0);
}
`;

const FXAA_FRAG = /* glsl */ `
precision highp float;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uTexelSize;
in vec2 vUv;

vec3 toSRGB(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055, step(vec3(0.0031308), c));
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

void main() {
  vec2 t = uTexelSize;
  vec3 cM  = toSRGB(texture(uTex, vUv).rgb);
  vec3 cNW = toSRGB(texture(uTex, vUv + vec2(-t.x,  t.y)).rgb);
  vec3 cNE = toSRGB(texture(uTex, vUv + vec2( t.x,  t.y)).rgb);
  vec3 cSW = toSRGB(texture(uTex, vUv + vec2(-t.x, -t.y)).rgb);
  vec3 cSE = toSRGB(texture(uTex, vUv + vec2( t.x, -t.y)).rgb);
  float lM = luma(cM), lNW = luma(cNW), lNE = luma(cNE), lSW = luma(cSW), lSE = luma(cSE);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < max(0.04, lMax * 0.10)) { outColor = vec4(cM, 1.0); return; }

  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 1.0 / 128.0);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + dirReduce), vec2(-6.0), vec2(6.0)) * t;

  vec3 rgbA = 0.5 * (toSRGB(texture(uTex, vUv + dir * -0.1667).rgb) + toSRGB(texture(uTex, vUv + dir * 0.1667).rgb));
  vec3 rgbB = rgbA * 0.5 + 0.25 * (toSRGB(texture(uTex, vUv + dir * -0.5).rgb) + toSRGB(texture(uTex, vUv + dir * 0.5).rgb));
  float lB = luma(rgbB);
  outColor = vec4((lB < lMin || lB > lMax) ? rgbA : rgbB, 1.0);
}
`;

export class MultiModeLineRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.mode = "dark";
    this.width = 1;
    this.height = 1;

    this._fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.BufferGeometry();
    quad.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));

    this._edgeMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FS_VERT,
      fragmentShader: EDGE_FRAG,
      depthTest: false,
      depthWrite: true,
      uniforms: {
        uColorTex: { value: null },
        uNormalDepthTex: { value: null },
        uEdgeTex: { value: null },
        uDepthTex: { value: null },
        uTexelSize: { value: new THREE.Vector2(1, 1) },
        uBgColor: tokenGlobals.uBgColor,
      },
    });
    this._edgeScene = new THREE.Scene();
    this._edgeScene.add(new THREE.Mesh(quad, this._edgeMat));

    this._fxaaMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FS_VERT,
      fragmentShader: FXAA_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTex: { value: null },
        uTexelSize: { value: new THREE.Vector2(1, 1) },
      },
    });
    this._fxaaScene = new THREE.Scene();
    this._fxaaScene.add(new THREE.Mesh(quad, this._fxaaMat));

    this.gBuffer = null;
    this.compTarget = null;
    this.resize(1280, 720);
  }

  resize(width, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(width * dpr));
    const h = Math.max(2, Math.round(height * dpr));
    if (w === this.width && h === this.height && this.gBuffer) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(w, h, false);

    if (this.gBuffer) this.gBuffer.dispose();
    if (this.compTarget) this.compTarget.dispose();

    const depthTex = new THREE.DepthTexture(w, h);
    depthTex.format = THREE.DepthFormat;
    depthTex.type = THREE.UnsignedIntType;
    depthTex.minFilter = THREE.NearestFilter;
    depthTex.magFilter = THREE.NearestFilter;

    this.gBuffer = new THREE.WebGLRenderTarget(w, h, {
      count: 3,
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
      depthTexture: depthTex,
    });

    this.compTarget = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });

    this._edgeMat.uniforms.uColorTex.value = this.gBuffer.textures[0];
    this._edgeMat.uniforms.uNormalDepthTex.value = this.gBuffer.textures[1];
    this._edgeMat.uniforms.uEdgeTex.value = this.gBuffer.textures[2];
    this._edgeMat.uniforms.uDepthTex.value = this.gBuffer.depthTexture;
    this._edgeMat.uniforms.uTexelSize.value.set(1 / w, 1 / h);

    this._fxaaMat.uniforms.uTex.value = this.compTarget.texture;
    this._fxaaMat.uniforms.uTexelSize.value.set(1 / w, 1 / h);
  }

  setMode(modeName, scene) {
    this.mode = modeName;
    const pal = PALETTES[modeName] || PALETTES.dark;
    tokenGlobals.uBgColor.value.setHex(pal.bgCanvas);
    tokenGlobals.uXray.value = pal.xray;
    tokenGlobals.uIsLight.value = pal.isLight;

    scene.traverse((o) => {
      if (o.isMesh && o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (typeof m.applyPalette === "function") m.applyPalette(modeName);
        });
      } else if ((o.isLineSegments || o.isLine) && o.userData.semantic && o.material?.color) {
        const entry = pal[o.userData.semantic] || pal.structure;
        o.material.color.setHex(entry.edge);
      }
    });
  }

  setOccluders(occList, count) {
    for (let i = 0; i < 6; i++) {
      if (i < count && occList[i]) tokenGlobals.uOccluders.value[i].copy(occList[i]);
      else tokenGlobals.uOccluders.value[i].set(0, 0, 0, 0);
    }
    tokenGlobals.uOccluderCount.value = Math.min(6, count);
  }

  render(scene, camera) {
    const r = this.renderer;
    camera.layers.set(0);
    r.setRenderTarget(this.gBuffer);
    r.setClearColor(tokenGlobals.uBgColor.value, 1.0);
    r.clear(true, true, true);
    r.render(scene, camera);

    r.setRenderTarget(this.compTarget);
    r.clear(true, true, false);
    r.render(this._edgeScene, this._fsCam);

    camera.layers.set(1);
    r.render(scene, camera);
    camera.layers.set(0);

    r.setRenderTarget(null);
    r.render(this._fxaaScene, this._fsCam);
  }
}

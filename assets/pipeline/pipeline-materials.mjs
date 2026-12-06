import * as THREE from "./three.module.js";
import { PipelineMaterial } from "./PipelineMaterial.js";
import { globalUniforms } from "./uniforms.js";

/**
 * Horological / Precision-Instrument PBR Material Factory for `codevember-2026` Pipeline.
 * Every material carries subtle world-space micro-grain / brushed roughness modulation
 * (zero tiling seams, crisp softbox bevel reflections, full GTAO + SSIL + PCSS support).
 */

const MICRO_NOISE_GLSL = /* glsl */ `
float _pmHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float _pmNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(_pmHash(i), _pmHash(i + vec3(1,0,0)), f.x),
        mix(_pmHash(i + vec3(0,1,0)), _pmHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(_pmHash(i + vec3(0,0,1)), _pmHash(i + vec3(1,0,1)), f.x),
        mix(_pmHash(i + vec3(0,1,1)), _pmHash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}
`;

function makeMetalMat({ color, roughness, metalness, clearcoat, clearcoatRoughness = 0.08, grainScale = 34.0, grainAmp = 0.06, brushed = false }) {
  const surface = brushed
    ? /* glsl */ `
void surface(inout Surface s) {
  vec3 p = vObjectPosition * vec3(${(grainScale * 0.18).toFixed(1)}, ${(grainScale * 1.4).toFixed(1)}, ${(grainScale * 0.18).toFixed(1)});
  float n = _pmNoise(p) - 0.5;
  s.roughness = clamp(s.roughness + n * ${(grainAmp * 1.4).toFixed(3)}, 0.06, 0.95);
  s.albedo *= 1.0 + n * 0.06;
}`
    : /* glsl */ `
void surface(inout Surface s) {
  float n = _pmNoise(vObjectPosition * ${grainScale.toFixed(1)}) - 0.5;
  s.roughness = clamp(s.roughness + n * ${grainAmp.toFixed(3)}, 0.06, 0.95);
  s.albedo *= 1.0 + n * 0.05;
}`;

  const opts = {
    color,
    roughness,
    metalness,
    fragmentPars: MICRO_NOISE_GLSL,
    surface,
  };
  if (clearcoat !== undefined) {
    opts.clearcoat = clearcoat;
    opts.clearcoatRoughness = clearcoatRoughness;
  }
  return new PipelineMaterial(opts);
}

/** Textured PipelineMaterial for CanvasTexture labels (Expr.lit, Nat.add, fvar x, signs) */
export function makeTexturedPipelineMaterial(tex, { roughness = 0.36, metalness = 0.12, clearcoat = 0.25 } = {}) {
  return new PipelineMaterial({
    color: 0xffffff,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness: 0.12,
    uniforms: { uMap: { value: tex } },
    fragmentPars: "uniform sampler2D uMap;",
    surface: /* glsl */ `
void surface(inout Surface s) {
  vec4 t = texture(uMap, vUv);
  s.albedo = t.rgb;
  s.alpha *= t.a;
}`,
  });
}

/**
 * Curated palettes modeled directly after `codevember-2026/6`:
 * - "optionA": Strict S6-gold preservation — Oil-blackened steel + dark gunmetal + brushed rhodium steel + heat-blued steel punch (zero gold before S6!)
 * - "optionB": Full Horological Black & Brass — Black enamel/oil-blackened steel + gunmetal + subtle brushed antique brass accents + blued steel punch
 */
export function makePipelineMaterials(preset = "optionA") {
  if (preset === "optionB") {
    return {
      // Deep blackened cast iron base & inner bracing (smooth fine grain, zero temporal Moiré)
      castIron: makeMetalMat({ color: 0x161619, roughness: 0.58, metalness: 0.52, grainScale: 10, grainAmp: 0.03 }),
      // Oil-blackened matte steel columns, crown & die body (#28292d)
      gunmetal: makeMetalMat({ color: 0x28292d, roughness: 0.44, metalness: 0.64, grainScale: 12, grainAmp: 0.025 }),
      // Silky satin antique horological brass (low-frequency micro-grain + 0.36 roughness eliminates specular shimmer!)
      titanium: makeMetalMat({ color: 0xcfa860, roughness: 0.36, metalness: 0.88, grainScale: 10, grainAmp: 0.02, brushed: false }),
      // Satin-polished steel guide rods, piston rods, rollers & hex bolts
      chromeRod: makeMetalMat({ color: 0xd6d9df, roughness: 0.22, metalness: 0.94, grainScale: 12, grainAmp: 0.018, brushed: false }),
      // Deep obsidian inner recess / bumpers / louver slots
      darkRecess: makeMetalMat({ color: 0x09090c, roughness: 0.86, metalness: 0.08, grainScale: 10, grainAmp: 0.02 }),
      // Heat-blued watch steel for moving punch & lit blocks (#2d4c9e)
      anodizedBlue: makeMetalMat({ color: 0x2d4c9e, roughness: 0.28, metalness: 0.82, clearcoat: 0.35, clearcoatRoughness: 0.12, grainScale: 12, grainAmp: 0.02, brushed: false }),
      // Satin brushed copper for app brackets (#c97d58)
      anodizedOrange: makeMetalMat({ color: 0xc97d58, roughness: 0.34, metalness: 0.84, grainScale: 12, grainAmp: 0.02, brushed: false }),
      // Deep emerald enamel for whnf (#1d6647)
      anodizedGreen: makeMetalMat({ color: 0x1d6647, roughness: 0.20, metalness: 0.05, clearcoat: 0.65, grainScale: 10, grainAmp: 0.015 }),
      // Grand-feu crimson enamel for error / gauge needle (#a3201b)
      anodizedRed: makeMetalMat({ color: 0xa3201b, roughness: 0.18, metalness: 0.05, clearcoat: 0.65, grainScale: 10, grainAmp: 0.015 }),
      // Fire-gilt bright gold for S6 unlock climax (#e6be6a)
      brushedBrass: makeMetalMat({ color: 0xe6be6a, roughness: 0.25, metalness: 0.94, grainScale: 12, grainAmp: 0.02, brushed: false }),
      // Grand-feu ivory enamel for fvar x & gauge dial (#ece8df)
      ceramicIvory: makeMetalMat({ color: 0xece8df, roughness: 0.18, metalness: 0.0, clearcoat: 0.50, grainScale: 10, grainAmp: 0.015 }),
      // Satin black enamel for removable outer shells in Option B (#121215)
      shellMat: makeMetalMat({ color: 0x121215, roughness: 0.26, metalness: 0.12, clearcoat: 0.45, clearcoatRoughness: 0.14, grainScale: 10, grainAmp: 0.015 }),
    };
  }

  // Default: "optionA" — Strict S6-gold preservation (Deep Oil-Blackened Steel + Brushed Rhodium-Steel + Heat-Blued Steel)
  return {
    // Deep blackened cast base & inner bracing (#161619)
    castIron: makeMetalMat({ color: 0x161619, roughness: 0.56, metalness: 0.55, grainScale: 26, grainAmp: 0.08 }),
    // Oil-blackened satin steel columns, crown & die body (#2a2b30 — strong figure-ground contrast!)
    gunmetal: makeMetalMat({ color: 0x2a2b30, roughness: 0.40, metalness: 0.70, grainScale: 32, grainAmp: 0.06 }),
    // Brushed Swiss rhodium-steel for flanges, gussets, bushings & accents (#c2c5cb)
    titanium: makeMetalMat({ color: 0xc2c5cb, roughness: 0.26, metalness: 0.90, grainScale: 42, grainAmp: 0.05, brushed: true }),
    // High-polish chrome-rhodium for guide rods, piston rods, rollers & hex bolts (#e2e4e9)
    chromeRod: makeMetalMat({ color: 0xe2e4e9, roughness: 0.16, metalness: 0.96, grainScale: 52, grainAmp: 0.04, brushed: true }),
    // Deep matte obsidian recess / rubber stop bumpers / slots
    darkRecess: makeMetalMat({ color: 0x09090c, roughness: 0.84, metalness: 0.08, grainScale: 24, grainAmp: 0.04 }),
    // Heat-blued watch steel for moving punch & lit blocks (#2d4c9e — exact codevember-2026/6 blued steel!)
    anodizedBlue: makeMetalMat({ color: 0x2d4c9e, roughness: 0.22, metalness: 0.86, clearcoat: 0.40, clearcoatRoughness: 0.08, brushed: true }),
    // Brushed copper for app brackets (#c97d58)
    anodizedOrange: makeMetalMat({ color: 0xc97d58, roughness: 0.28, metalness: 0.86, brushed: true }),
    // Deep emerald enamel for whnf (#1d6647)
    anodizedGreen: makeMetalMat({ color: 0x1d6647, roughness: 0.18, metalness: 0.05, clearcoat: 0.70 }),
    // Grand-feu crimson enamel for error / gauge needle (#a3201b)
    anodizedRed: makeMetalMat({ color: 0xa3201b, roughness: 0.16, metalness: 0.05, clearcoat: 0.70 }),
    // Fire-gilt gold reserved exclusively for S6 unlock (#dcb062)
    brushedBrass: makeMetalMat({ color: 0xdcb062, roughness: 0.20, metalness: 0.95, brushed: true }),
    // Grand-feu ivory enamel for fvar x & gauge dial (#ece8df)
    ceramicIvory: makeMetalMat({ color: 0xece8df, roughness: 0.16, metalness: 0.0, clearcoat: 0.55 }),
    // Satin dark gunmetal for removable outer shells in Option A (#3b3d42) so flanges pop cleanly!
    shellMat: makeMetalMat({ color: 0x3b3d42, roughness: 0.34, metalness: 0.72, grainScale: 36, grainAmp: 0.05 }),
  };
}

/**
 * Convert any residual non-PipelineMaterial mesh inside an existing scene-kit group
 * (such as LitBlock's CanvasTexture front plate, SymbolTile faces, or tempered glass)
 * into proper PipelineMaterial so every surface participates in GTAO + PCSS + AgX!
 */
export function convertGroupToPipeline(root, opts = {}) {
  const { shellMat = null } = opts;
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    // Check if part belongs to removable outer shell & optionB requests black-enamel shell plates
    let inShell = false;
    let p = o;
    while (p) {
      if (p.userData && p.userData.isShell) { inShell = true; break; }
      p = p.parent;
    }

    const convertOne = (mat) => {
      if (mat.isPipelineMaterial) return mat;
      if (mat.map) {
        return makeTexturedPipelineMaterial(mat.map, {
          roughness: mat.roughness ?? 0.38,
          metalness: mat.metalness ?? 0.12,
        });
      }
      if (mat.transparent) {
        // Anti-reflective coated museum glass: whisper-thin edge glare without veiling interior mechanics!
        return new PipelineMaterial({
          color: 0xd8e2ec,
          roughness: 0.08,
          metalness: 0.0,
          transparent: true,
          opacity: Math.min(mat.opacity ?? 0.05, 0.045),
          depthWrite: false,
          side: mat.side ?? THREE.FrontSide,
          surface: /* glsl */ `
void surface(inout Surface s) {
  s.specular *= 0.18;
  s.albedo *= 0.25;
}`,
        });
      }
      return new PipelineMaterial({
        color: mat.color ? mat.color.getHex() : 0x6b7382,
        roughness: mat.roughness ?? 0.45,
        metalness: mat.metalness ?? 0.3,
        side: mat.side ?? THREE.FrontSide,
      });
    };

    if (Array.isArray(o.material)) {
      o.material = o.material.map(convertOne);
    } else {
      // Upgrade removable outer shell louver panels (non-bolt, non-transparent, non-recess) to shellMat
      if (inShell && shellMat && o.material.isPipelineMaterial && !o.material.transparent) {
        const gType = o.geometry?.type;
        const hex = o.material.color.getHex();
        if (gType !== "CylinderGeometry" && (hex === 0xcfa860 || hex === 0xc2c5cb)) {
          // Keep the slim front safety glass frame rails bright; swap only the side/rear/crown cover plates!
          const bb = o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox);
          const sz = bb ? bb.getSize(new THREE.Vector3()) : null;
          if (sz && Math.max(sz.x, sz.y) < 3.6 && Math.min(sz.x, sz.y) > 0.25) {
            o.material = shellMat;
          }
        }
      } else {
        o.material = convertOne(o.material);
      }
    }
  });
}

/**
 * Scaled Seamless Warm Studio Cyclorama (adapted directly from codevember-2026/6/backdrop.js)
 * Floor sits flush at floorY (0.0), sweeping smoothly up into a warm taupe-charcoal studio wall
 * with soft key gradient + subtle studio contact pool directly beneath the machine!
 */
export function createScaledStudioBackdrop({
  floorY = 0,
  floorRadius = 15,
  arcRadius = 8,
  color = "#28262b",
  backdropLevel = 0.28,
  wallFill = 0.36,
  showSubtleGrid = true,
} = {}) {
  const points = [];
  for (let i = 0; i <= 16; i++) points.push(new THREE.Vector2((floorRadius * i) / 16, floorY));
  for (let i = 1; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 0.5;
    points.push(new THREE.Vector2(floorRadius + arcRadius * Math.sin(a), floorY + arcRadius * (1 - Math.cos(a))));
  }
  for (let i = 1; i <= 6; i++) {
    points.push(new THREE.Vector2(floorRadius + arcRadius, floorY + arcRadius + i * 18));
  }
  const geometry = new THREE.LatheGeometry(points, 128);
  const pos = geometry.attributes.position;
  const arc = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const rho = Math.hypot(pos.getX(i), pos.getZ(i));
    const y = pos.getY(i) - floorY;
    if (y < 1e-4) arc[i] = rho;
    else if (y < arcRadius) arc[i] = floorRadius + arcRadius * Math.asin(Math.min(1, (rho - floorRadius) / arcRadius));
    else arc[i] = floorRadius + arcRadius * Math.PI * 0.5 + y - arcRadius;
  }
  geometry.setAttribute("cycS", new THREE.BufferAttribute(arc, 1));

  const material = new PipelineMaterial({
    color,
    defines: { FLOOR_Y: floorY.toFixed(3) },
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
    uniforms: {
      cycSweep: { value: new THREE.Vector2(floorRadius - 2.0, floorRadius + arcRadius * 1.15) },
      backdropLevel: { value: backdropLevel },
      wallFill: { value: wallFill },
      cycTop: { value: 0.72 },
      cycFall: { value: new THREE.Vector2(0.35, 1.0) },
      poolStrength: { value: 0.55 },
      gridStrength: { value: showSubtleGrid ? 0.08 : 0.0 },
    },
    varyings: { vCycS: "float" },
    vertexPars: "in float cycS;",
    vertexMain: "vCycS = cycS;",
    fragmentPars: /* glsl */ `
uniform vec2 cycSweep;
uniform float backdropLevel;
uniform float wallFill;
uniform float cycTop;
uniform vec2 cycFall;
uniform float poolStrength;
uniform float gridStrength;
`,
    surface: /* glsl */ `
void surface(inout Surface s) {
  s.albedo *= backdropLevel;
  s.specular *= 0.65;
  // Subtle hairline architectural grid on flat floor area only (fades before sweep)
  if (gridStrength > 0.001 && vWorldPosition.y < FLOOR_Y + 0.02) {
    vec2 g = abs(fract(vWorldPosition.xz * 0.5 - 0.5) - 0.5) / max(fwidth(vWorldPosition.xz * 0.5), 1e-4);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    float fade = 1.0 - smoothstep(6.0, 14.0, length(vWorldPosition.xz));
    s.albedo += vec3(line * fade * gridStrength * 0.25);
  }
  // Soft fill rising along the curved cyclorama wall (exact codevember-2026/6 technique)
  vec3 L = normalize(lightDirection);
  vec3 open = s.albedo * (lightColor * max(L.y, 0.0) * 0.3183 + max(evalSH(vec3(0.0, 1.0, 0.0)), vec3(0.0)) * envIntensity);
  float w = smoothstep(cycSweep.x, cycSweep.y, vCycS);
  float up = gl_FragCoord.y / max(resolution.y, 1.0);
  s.emissive += open * w * wallFill * mix(1.0, cycTop, smoothstep(cycFall.x, cycFall.y, up));
  // Soft grounded contact occlusion pool directly beneath the machine
  float pool = 1.0;
  for (int i = 0; i < 16; i++) {
    if (i >= occluderCount) break;
    vec4 o = occluders[i];
    if (o.w <= 0.0) continue;
    float gap = max(o.y - o.w - FLOOR_Y, 0.05);
    float d = length(vWorldPosition.xz - o.xz) / (o.w + 0.65 * gap);
    float k = o.w / (o.w + gap);
    pool *= 1.0 - poolStrength * k * k * exp(-1.6 * d * d);
  }
  s.occlusion *= pool;
}
`,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.noShadow = true;
  mesh.renderOrder = 1;
  return { mesh, material };
}

export { globalUniforms };

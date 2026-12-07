import * as THREE from "../assets/three.module.min.js";
import { RoundedBoxGeometry } from "../assets/RoundedBoxGeometry.js";
import {
  UI_TOKENS,
  UI_TOKEN_CSS,
  TokenOverlayMaterial,
  makeTokenMaterials,
  makeTokenDeckMaterial,
  makeTokenPlateMat,
  convertGroupToToken,
  attachTokenEdges,
  buildSpatialBlueprintGuides,
} from "../assets/token-renderer.mjs";
import {
  COLORS,
  makeSignTexture,
  createFlange,
  createSpurGear,
  createGearedConveyor,
  createGearedCarrier,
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
} from "../assets/scene-kit.mjs";

function tagMachine(obj, machineId) {
  obj.userData.machineId = machineId;
  obj.traverse((child) => {
    if (!child.userData.machineId) {
      child.userData.machineId = machineId;
    }
  });
}

export function buildFactoryScene(scene) {
  const M = makeTokenMaterials();

  // Matte Hardware Dark architectural blueprint deck (#17181C + crisp fwidth grid + contact occlusion)
  const deckMat = makeTokenDeckMaterial({
    gridFadeStart: 20.0,
    gridFadeEnd: 48.0,
  });

  // 3D spatial blueprint coordinate guides (L1..L3 datum rulers, funnel drop axis, shaft ticks, CPU & sorter guides)
  const blueprintGuides = buildSpatialBlueprintGuides();
  // In the interactive factory, Nat.add Precision Sorter sits on L1 Kernel East Bay (x=32, y=-14, z=0)
  // rather than isolated World C (x=140, y=0, z=0)
  blueprintGuides.worldC.position.set(32 - 140, -14, 0);
  scene.add(blueprintGuides.worldA, blueprintGuides.worldB, blueprintGuides.worldC);

  // East Wing architectural blueprint floor plane (CPU ALU Contrast)
  const worldBFloor = new THREE.Mesh(new THREE.PlaneGeometry(80, 56), deckMat);
  worldBFloor.rotation.x = -Math.PI / 2;
  worldBFloor.position.set(85, -0.015, -2.0);
  worldBFloor.visible = false;
  scene.add(worldBFloor);

  /* =====================================================================
     MAIN TOWER: L3 Surface (y=+14) · L2 Elaborator (y=0) · L1 Kernel (y=-14)
     ===================================================================== */
  const tower = new THREE.Group();
  scene.add(tower);

  // Structural corner columns framing the 3-story factory
  for (const cx of [-17.5, 23.5]) {
    for (const cz of [-9.5, 9.5]) {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.68, 32, 0.68, 3, 0.08), M.castIron);
      col.position.set(cx, 1, cz);
      col.userData.noShadow = true;
      tower.add(col);
    }
  }

  /* ----- L3 TOP FLOOR (y = +14): Surface Symbol Deck ----- */
  const topFloor = new THREE.Group();
  topFloor.position.y = 14;
  {
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-14, -10);
    slabShape.lineTo(14, -10);
    slabShape.lineTo(14, 8);
    slabShape.lineTo(-14, 8);
    slabShape.closePath();
    const holePath = new THREE.Path();
    holePath.absarc(0, 0, 1.75, 0, Math.PI * 2, true);
    slabShape.holes.push(holePath);
    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.5,
      bevelEnabled: false,
      curveSegments: 64,
    });
    slabGeo.rotateX(Math.PI / 2);
    const topSlab = new THREE.Mesh(slabGeo, deckMat);
    topSlab.userData.noShadow = true;
    topFloor.add(topSlab);

    const collarFlange = createFlange(
      { shape: "round", outerR: 2.18, innerR: 1.74, t: 0.12, boltCount: 12, boltDir: 1, mat: M.titanium, bevel: 0.018 },
      M,
    );
    collarFlange.traverse((o) => { o.userData.noShadow = true; });
    topFloor.add(collarFlange);

    const holeLiner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 0.52, 48, 1, true),
      M.castIron,
    );
    holeLiner.position.y = -0.25;
    holeLiner.userData.noShadow = true;
    topFloor.add(holeLiner);

    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.085, 16, 48), M.titanium);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.13;
    rimRing.userData.noShadow = true;
    topFloor.add(rimRing);
  }

  // Frosted glass code plate on L3
  const glassGroup = new THREE.Group();
  const glassPlate = new THREE.Mesh(
    new RoundedBoxGeometry(10.5, 2.25, 0.14, 3, 0.03),
    new TokenOverlayMaterial({
      color: UI_TOKENS.bgSurface,
      opacity: 0.34,
      mode: "glass",
    }),
  );
  glassPlate.position.set(0, 2.5, -2.5);
  glassPlate.userData.noShadow = true;
  attachTokenEdges(glassPlate, UI_TOKENS.accentConst, 0.65, 24);
  glassGroup.add(glassPlate);

  const glassTopTrim = new THREE.Mesh(new RoundedBoxGeometry(10.7, 0.10, 0.24, 2, 0.02), M.titanium);
  glassTopTrim.position.set(0, 3.64, -2.5);
  glassGroup.add(glassTopTrim);
  [-5.30, 5.30].forEach((sx) => {
    const sideTrim = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.34, 0.24, 2, 0.02), M.titanium);
    sideTrim.position.set(sx, 2.5, -2.5);
    glassGroup.add(sideTrim);
  });
  const glassFrame = new THREE.Mesh(new RoundedBoxGeometry(10.7, 0.14, 0.3, 3, 0.03), M.anodizedBlue);
  glassFrame.position.set(0, 1.36, -2.5);
  glassGroup.add(glassFrame);
  [-4.6, 4.6].forEach((gx) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.36, 0.24, 2, 0.025), M.gunmetal);
    leg.position.set(gx, 0.68, -2.5);
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.10, 0.56, 2, 0.02), M.titanium);
    pad.position.set(gx, 0.05, -2.5);
    glassGroup.add(leg, pad);
  });
  topFloor.add(glassGroup);
  tagMachine(topFloor, "surface_deck");
  tower.add(topFloor);

  // Vertical chrome drop chute rods between L3 and L2
  const rodR = 1.85 * Math.SQRT1_2;
  for (const sx of [-rodR, rodR]) {
    for (const sz of [-rodR, rodR]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 8.6, 16), M.chromeRod);
      rod.position.set(sx, 9.7, sz);
      rod.userData.noShadow = true;
      tower.add(rod);
    }
  }
  [7.2, 9.5, 11.8].forEach((ry) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.055, 12, 48), M.titanium);
    band.rotation.x = Math.PI / 2;
    band.position.y = ry;
    band.userData.noShadow = true;
    tower.add(band);
  });

  // L3 Symbol tiles
  const s1Tiles = [
    { sym: "1", accent: UI_TOKEN_CSS.accentConst, startX: -2.2, t0: 0.4 },
    { sym: "+", accent: UI_TOKEN_CSS.accentApp, startX: -0.75, t0: 1.0 },
    { sym: "1", accent: UI_TOKEN_CSS.accentConst, startX: 0.75, t0: 1.6 },
    { sym: "2", accent: UI_TOKEN_CSS.accentConst, startX: 2.2, t0: 2.2 },
  ].map((cfg) => {
    const mesh = createSymbolTile(cfg.sym, M, cfg.accent);
    mesh.position.set(cfg.startX, 16.5, -2.1);
    tagMachine(mesh, "surface_deck");
    tower.add(mesh);
    return { ...cfg, mesh };
  });

  /* ----- L2 MIDDLE FLOOR (y = 0): Elaborator Press + Conveyor + Elevator Shaft ----- */
  const shaftGroup = new THREE.Group();
  {
    const midShape = new THREE.Shape();
    midShape.moveTo(-18, -22);
    midShape.lineTo(28, -22);
    midShape.lineTo(28, 14);
    midShape.lineTo(20.6, 14);
    midShape.lineTo(20.6, -1.62);
    midShape.lineTo(8.0, -1.62);
    midShape.lineTo(8.0, 14);
    midShape.lineTo(-18, 14);
    midShape.closePath();
    const midGeo = new THREE.ExtrudeGeometry(midShape, { depth: 0.6, bevelEnabled: false });
    midGeo.rotateX(Math.PI / 2);
    const midFloor = new THREE.Mesh(midGeo, deckMat);
    midFloor.userData.noShadow = true;
    tower.add(midFloor);

    const curbSpecs = [
      [14.3, 0.03, -1.70, 12.92, 0.06, 0.16],
      [7.92, 0.03, 6.19, 0.16, 0.06, 15.62],
      [20.68, 0.03, 6.19, 0.16, 0.06, 15.62],
    ];
    curbSpecs.forEach(([x, y, z, w, h, d]) => {
      const c = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.015), M.titanium);
      c.position.set(x, y, z);
      c.userData.noShadow = true;
      shaftGroup.add(c);
    });

    // Twin vertical rack masts spanning L2 -> L1
    [9.4, 19.2].forEach((mx) => {
      const mast = new THREE.Mesh(new RoundedBoxGeometry(0.42, 13.9, 0.36, 3, 0.03), M.gunmetal);
      mast.position.set(mx, -7.05, -1.82);
      mast.userData.noShadow = true;
      shaftGroup.add(mast);
      const rackBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 13.8, 0.08), M.castIron);
      rackBack.position.set(mx, -7.05, -1.62);
      rackBack.userData.noShadow = true;
      shaftGroup.add(rackBack);
      for (let tIdx = 0; tIdx < 34; tIdx++) {
        const ty = -13.6 + tIdx * 0.40;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.09), M.titanium);
        tooth.position.set(mx, ty, -1.56);
        tooth.userData.noShadow = true;
        shaftGroup.add(tooth);
      }
      const mFl = createFlange(
        { shape: "rect", w: 0.76, d: 0.70, t: 0.12, boltCount: 4, boltDir: 1, mat: M.titanium, bevel: 0.015 },
        M,
      );
      mFl.position.set(mx, -14.0, -1.82);
      shaftGroup.add(mFl);
    });

    // TCB Trust Boundary Beam & Etched Plaque (y = -6.8, separating Untrusted L2 from Trusted L1 Kernel)
    const tcbBeam = new THREE.Mesh(new RoundedBoxGeometry(10.6, 0.22, 0.26, 2, 0.02), M.anodizedRed);
    tcbBeam.position.set(14.3, -6.8, -1.96);
    shaftGroup.add(tcbBeam);

    const tcbSignTex = makeSignTexture(
      "TRUST BOUNDARY · DE BRUIJN PRINCIPLE",
      [{ text: "↓ TRUSTED KERNEL (TCB) · EXPR ONLY", color: UI_TOKEN_CSS.accentProof }],
      UI_TOKEN_CSS.accentError,
    );
    const tcbPlaque = new THREE.Mesh(new RoundedBoxGeometry(7.2, 1.55, 0.20, 3, 0.04), [
      M.castIron, M.castIron, M.castIron, M.castIron,
      makeTokenPlateMat(tcbSignTex, { edgeColor: UI_TOKENS.accentError, edgeWeight: 0.9 }),
      M.castIron,
    ]);
    tcbPlaque.position.set(14.3, -5.85, -2.02);
    shaftGroup.add(tcbPlaque);
  }
  tagMachine(shaftGroup, "elevator_shaft");
  tower.add(shaftGroup);

  const engine = createPressEngine(M);
  engine.position.set(0, 0, 0);
  tagMachine(engine, "press_engine");
  tower.add(engine);

  const mainBelt = createGearedConveyor({ length: 5.63, width: 2.5, gearSpacing: 1.55 }, M);
  mainBelt.position.set(2.35, 0, 0);
  tagMachine(mainBelt, "press_engine");
  tower.add(mainBelt);

  const liftDeck = new THREE.Group();
  liftDeck.position.set(8.02, 0, 0);
  const liftConveyor = createGearedConveyor({ length: 12.50, width: 2.5, gearSpacing: 1.55 }, M);
  if (liftConveyor.children[2]) liftConveyor.children[2].position.y = 0.21;
  liftDeck.add(liftConveyor);
  const liftTruss = new THREE.Mesh(new RoundedBoxGeometry(12.35, 0.34, 2.66, 3, 0.04), M.castIron);
  liftTruss.position.set(6.25, -0.18, 0);
  liftDeck.add(liftTruss);
  const liftPinions = [];
  [9.4 - 8.02, 19.2 - 8.02].forEach((lx) => {
    const housing = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.62, 0.54, 2, 0.025), M.gunmetal);
    housing.position.set(lx, -0.18, -1.30);
    liftDeck.add(housing);
    const pinion = createSpurGear(
      { teeth: 16, pitchR: 0.36, thickness: 0.14, boreR: 0.08, spokes: 5, mat: M.titanium, hubMat: M.gunmetal },
      M,
    );
    pinion.rotation.y = Math.PI / 2;
    pinion.position.set(lx, -0.16, -1.24);
    liftDeck.add(pinion);
    liftPinions.push(pinion);
  });
  tagMachine(liftDeck, "elevator_shaft");
  tower.add(liftDeck);

  // Dynamic AST props
  const s2Tile1 = createSymbolTile("1", M, UI_TOKEN_CSS.accentConst);
  tower.add(s2Tile1);
  const s2Lit1 = createLitBlock("1", M, 1.0);
  tower.add(s2Lit1);
  const s2LitMillion = createLitBlock("1000000", M, 1.06);
  tower.add(s2LitMillion);

  const ghostMat = new TokenOverlayMaterial({
    color: UI_TOKENS.accentError,
    opacity: 0.0,
    mode: "ghostError",
  });
  const s2SingleGhostRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.11, 14, 32), ghostMat);
  s2SingleGhostRing.position.set(5.4, 2.35, 0);
  s2SingleGhostRing.userData.noShadow = true;
  tower.add(s2SingleGhostRing);

  const ghostChainMat = new TokenOverlayMaterial({
    color: UI_TOKENS.accentError,
    opacity: 0.0,
    mode: "ghostError",
  });
  const ghostChainGeo = new THREE.TorusGeometry(0.66, 0.14, 14, 28);
  const ghostChainGroup = new THREE.Group();
  const ghostRings = [];
  for (let i = 0; i < 42; i++) {
    const r = new THREE.Mesh(ghostChainGeo, ghostChainMat);
    r.rotation.y = i % 2 === 0 ? 0.15 : Math.PI / 2 + 0.15;
    r.userData.noShadow = true;
    ghostChainGroup.add(r);
    ghostRings.push(r);
  }
  tower.add(ghostChainGroup);

  const s3TilePlus = createSymbolTile("+", M, UI_TOKEN_CSS.accentApp);
  tower.add(s3TilePlus);

  const exprTree = new THREE.Group();
  const outerApp = createAppBracket(4.2, 1.55, M, 1.0);
  outerApp.position.set(0, 3.85, 0);
  exprTree.add(outerApp);

  const innerApp = createAppBracket(2.8, 1.35, M, 0.92);
  innerApp.position.set(-2.1, 2.0, 0);
  exprTree.add(innerApp);

  const natAddCyl = createConstCylinder("Nat.add", M, 0.92);
  natAddCyl.position.set(-3.5, 0.25, 0);
  exprTree.add(natAddCyl);

  const leftSocket = createSocketBay(1.94, 1.42, 1.32, M);
  leftSocket.position.set(-0.7, 0.25, 0);
  exprTree.add(leftSocket);

  const rightSocket = createSocketBay(1.98, 1.38, 1.48, M);
  rightSocket.position.set(2.1, 2.0, 0);
  exprTree.add(rightSocket);

  const treeLitL = createLitBlock("1", M, 0.92);
  treeLitL.position.set(-0.7, 0.25, 0);
  const treeLitR = createLitBlock("1", M, 0.92);
  treeLitR.position.set(2.1, 2.0, 0);
  exprTree.add(treeLitL, treeLitR);
  tower.add(exprTree);

  const soloLit2 = createLitBlock("2", M, 1.0);
  tower.add(soloLit2);
  const reducedLit2 = createLitBlock("2", M, 1.0);
  tower.add(reducedLit2);

  /* ----- L1 BOTTOM FLOOR (y = -14): Kernel Vault (whnf + Eq.refl + Nat.add Sorter) ----- */
  const botFloor = new THREE.Mesh(new THREE.BoxGeometry(74, 0.6, 32), deckMat);
  botFloor.position.set(16, -14.3, -2);
  botFloor.userData.noShadow = true;
  tower.add(botFloor);

  const vaultLock = createEqReflVaultLock(M);
  vaultLock.position.set(2.4, -14, -1.6);
  tagMachine(vaultLock, "eq_refl_lock");
  tower.add(vaultLock);

  const whnfPress = createWhnfPress(M);
  whnfPress.position.set(-7.6, -14, -1.6);
  tagMachine(whnfPress, "whnf_press");
  tower.add(whnfPress);

  // Bottom transfer track with 11 brass spur gear stations
  const botTransferGears = [];
  {
    const trackG = new THREE.Group();
    trackG.position.set(0, -14, 0);
    const mainBed = new THREE.Mesh(new RoundedBoxGeometry(30.6, 0.32, 2.04, 3, 0.03), M.castIron);
    mainBed.position.set(5.1, 0.16, 2.35);
    mainBed.receiveShadow = true;
    trackG.add(mainBed);
    [-0.78, 0.78].forEach((dz) => {
      const r = new THREE.Mesh(new RoundedBoxGeometry(30.6, 0.10, 0.10, 2, 0.02), M.chromeRod);
      r.position.set(5.1, 0.35, 2.35 + dz);
      trackG.add(r);
    });
    [-8.6, -6.0, -3.4, -0.8, 1.8, 4.4, 7.0, 9.6, 12.2, 14.8, 17.4].forEach((gx, idx) => {
      const gBig = createSpurGear(
        { teeth: 16, pitchR: 0.30, thickness: 0.09, boreR: 0.07, spokes: 5, mat: M.titanium, hubMat: M.gunmetal },
        M,
      );
      gBig.position.set(gx, 0.28, 3.44);
      trackG.add(gBig);
      botTransferGears.push({ mesh: gBig, dir: -1, radius: 0.30, phase: idx * 0.2 });

      const gSm = createSpurGear(
        { teeth: 12, pitchR: 0.21, thickness: 0.08, boreR: 0.055, spokes: 4, mat: M.anodizedOrange, hubMat: M.castIron },
        M,
      );
      gSm.position.set(gx + 0.51, 0.24, 3.44);
      trackG.add(gSm);
      botTransferGears.push({ mesh: gSm, dir: 1, radius: 0.21, phase: Math.PI / 12 });

      const brk = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.18, 0.10, 2, 0.02), M.gunmetal);
      brk.position.set(gx + 0.25, 0.14, 3.36);
      trackG.add(brk);
    });
    [-0.78, 0.78].forEach((dx) => {
      const spur = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 3.2, 2, 0.02), M.chromeRod);
      spur.position.set(-7.6 + dx, 0.35, 0.15);
      trackG.add(spur);
    });
    [-0.4, 5.2].forEach((sx) => {
      [-0.78, 0.78].forEach((dx) => {
        const spur = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 1.6, 2, 0.02), M.chromeRod);
        spur.position.set(sx + dx, 0.35, 0.95);
        trackG.add(spur);
      });
    });
    [12.4, 18.4].forEach((sx) => {
      [-0.78, 0.78].forEach((dx) => {
        const spur = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 1.5, 2, 0.02), M.chromeRod);
        spur.position.set(sx + dx, 0.35, 1.15);
        trackG.add(spur);
      });
    });
    tower.add(trackG);
  }

  const treeCarrier = createGearedCarrier(M);
  treeCarrier.position.set(-0.4, -13.60, 2.35);
  treeCarrier.visible = false;
  tower.add(treeCarrier);

  const lit2Carrier = createGearedCarrier(M);
  lit2Carrier.scale.set(0.55, 1.0, 0.92);
  lit2Carrier.position.set(18.4, -13.60, 2.35);
  lit2Carrier.visible = false;
  tower.add(lit2Carrier);

  // Eq.refl Axiom Sign
  const reflSign = new THREE.Group();
  reflSign.position.set(4.6, -7.8, -2.9);
  const reflBoard = new THREE.Mesh(new RoundedBoxGeometry(6.4, 2.2, 0.24, 3, 0.05), [
    M.castIron, M.castIron, M.castIron, M.castIron,
    makeTokenPlateMat(
      makeSignTexture("Kernel's Sole Equality Axiom", [{ text: "Eq.refl a : a = a", color: UI_TOKEN_CSS.accentProof }], UI_TOKEN_CSS.accentProof),
      { edgeColor: UI_TOKENS.accentProof, edgeWeight: 0.9 },
    ),
    M.castIron,
  ]);
  reflSign.add(reflBoard);
  [-2.4, 2.4].forEach((sx) => {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.24, 6.2, 0.24, 2, 0.025), M.gunmetal);
    post.position.set(sx, -3.1, -0.18);
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.62, 2, 0.02), M.titanium);
    pad.position.set(sx, -6.14, -0.18);
    reflSign.add(post, pad);
  });
  tagMachine(reflSign, "eq_refl_lock");
  tower.add(reflSign);

  // L1 Kernel East Bay: Nat.add Precision Switchyard (integrated directly on L1 Kernel Floor!)
  const sorterWorld = createPrecisionSorter(M);
  sorterWorld.position.set(32, -14, 0);
  if (sorterWorld.children[0]) sorterWorld.children[0].visible = false;
  tagMachine(sorterWorld, "precision_sorter");
  tower.add(sorterWorld);

  /* =====================================================================
     EAST WING (x = +80, y = 0): CPU 8-Bit ALU Runtime Contrast
     ===================================================================== */
  const cpuWorld = createCpuWafer(M);
  cpuWorld.position.set(80, 0, 0);
  tagMachine(cpuWorld, "cpu_alu");
  scene.add(cpuWorld);

  // Normalize scene to UI Token Line Renderer (layer 0 solid MRT, layer 1 blueprint lines & overlays)
  convertGroupToToken(scene);

  // Helper drives
  function setMidBeltOffset(off) {
    mainBelt.userData.setOffset(off);
    liftConveyor.userData.setOffset(off);
  }
  function setRollersSpin(dist) {
    for (const r of engine.userData.rollers) r.rotation.y = -dist / 0.08;
  }
  function setBotTrackDrive(dist) {
    for (const item of botTransferGears) {
      item.mesh.rotation.z = item.phase + item.dir * (dist / item.radius);
    }
  }
  function setShellVisible(visible) {
    engine.traverse((o) => {
      if (o.userData && o.userData.isShell) o.visible = visible;
    });
  }

  return {
    M,
    tower,
    blueprintGuides,
    worldBFloor,
    engine,
    mainBelt,
    liftDeck,
    liftConveyor,
    liftPinions,
    s1Tiles,
    s2Tile1,
    s2Lit1,
    s2LitMillion,
    s2SingleGhostRing,
    ghostMat,
    ghostChainGroup,
    ghostChainMat,
    ghostRings,
    s3TilePlus,
    exprTree,
    outerApp,
    innerApp,
    natAddCyl,
    leftSocket,
    rightSocket,
    treeLitL,
    treeLitR,
    soloLit2,
    reducedLit2,
    vaultLock,
    whnfPress,
    treeCarrier,
    lit2Carrier,
    reflSign,
    sorterWorld,
    cpuWorld,
    setMidBeltOffset,
    setRollersSpin,
    setBotTrackDrive,
    setShellVisible,
  };
}

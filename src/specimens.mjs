import { COLORS } from "../assets/scene-kit.mjs";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, t0, t1) => (t1 <= t0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / (t1 - t0), 0, 1));
const mix = (a, b, u) => a + (b - a) * u;
const eo = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u));
const ei = (u) => u * u * u;
const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function springOut(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 - Math.exp(-7.2 * u) * Math.cos(10.8 * u);
}

function v3mix(out, a, b, u) {
  out.set(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u));
  return out;
}

/** Reset all animated props and machine states to clean idle showcase defaults */
export function resetFactoryState(ctx) {
  ctx.s1Tiles.forEach((it) => {
    it.mesh.visible = true;
    it.mesh.position.set(it.startX, 16.5, -2.1);
    it.mesh.rotation.set(0, 0, 0);
  });

  ctx.s2Tile1.visible = false;
  ctx.s2Lit1.visible = true;
  ctx.s2Lit1.position.set(5.4, 0.96, 0);
  ctx.s2LitMillion.visible = false;
  ctx.s2LitMillion.scale.setScalar(1);
  ctx.s2SingleGhostRing.visible = false;
  ctx.ghostChainGroup.visible = false;
  ctx.ghostMat.opacity = 0;
  ctx.ghostChainMat.opacity = 0;
  ctx.s3TilePlus.visible = false;

  ctx.exprTree.visible = true;
  ctx.exprTree.position.set(11.6, 0.95, 0);
  ctx.exprTree.scale.setScalar(1);
  ctx.outerApp.visible = true;
  ctx.innerApp.visible = true;
  ctx.natAddCyl.visible = true;
  ctx.leftSocket.visible = false;
  ctx.rightSocket.visible = false;
  ctx.outerApp.scale.setScalar(1);
  ctx.innerApp.scale.setScalar(1);
  ctx.natAddCyl.scale.setScalar(1);
  ctx.outerApp.position.set(0, 3.85, 0);
  ctx.innerApp.position.set(-2.1, 2.0, 0);
  ctx.natAddCyl.position.set(-3.5, 0.25, 0);
  ctx.outerApp.userData.leftArm.rotation.z = 0;
  ctx.outerApp.userData.rightArm.rotation.z = 0;
  ctx.innerApp.userData.leftArm.rotation.z = 0;
  ctx.innerApp.userData.rightArm.rotation.z = 0;
  ctx.treeLitL.visible = true;
  ctx.treeLitR.visible = true;
  ctx.treeLitL.position.set(-0.7, 0.25, 0);
  ctx.treeLitR.position.set(2.1, 2.0, 0);
  ctx.treeLitL.scale.setScalar(1);
  ctx.treeLitR.scale.setScalar(1);

  ctx.soloLit2.visible = true;
  ctx.soloLit2.position.set(17.6, 0.96, 0);
  ctx.reducedLit2.visible = false;
  ctx.reducedLit2.scale.setScalar(1);

  ctx.liftDeck.position.y = 0;
  for (const p of ctx.liftPinions) p.rotation.x = 0;
  ctx.treeCarrier.visible = true;
  ctx.treeCarrier.position.set(-0.4, -13.60, 2.35);
  ctx.lit2Carrier.visible = true;
  ctx.lit2Carrier.position.set(5.2, -13.60, 2.35);

  ctx.engine.userData.piston.position.y = 3.45;
  ctx.engine.userData.ejector.position.x = 0;
  ctx.engine.userData.scanBar.material.opacity = 0;
  ctx.setMidBeltOffset(0);
  ctx.setRollersSpin(0);
  ctx.setBotTrackDrive(0);
  ctx.treeCarrier.userData.setDrive(0);
  ctx.lit2Carrier.userData.setDrive(0);

  ctx.vaultLock.userData.pin1.position.y = 4.12;
  ctx.vaultLock.userData.pin2.position.y = 4.12;
  ctx.vaultLock.userData.coreDrum.rotation.z = 0;
  ctx.vaultLock.userData.coreMat.color.setHex(COLORS.gunmetal);
  ctx.vaultLock.userData.coreMat.metalness = 0.64;
  ctx.vaultLock.userData.coreMat.roughness = 0.44;
  ctx.vaultLock.userData.coreMat.emissive.setHex(0x000000);
  ctx.vaultLock.userData.coreMat.emissiveIntensity = 0;
  ctx.vaultLock.userData.lampMat.color.setHex(0x343844);
  ctx.vaultLock.userData.lampMat.emissive.setHex(0x000000);
  ctx.vaultLock.userData.lampMat.emissiveIntensity = 0;

  ctx.whnfPress.userData.scanRing.material.opacity = 0;
  ctx.whnfPress.userData.gantry.position.x = 0;
  ctx.whnfPress.userData.scanRing.position.y = -1.6;
  ctx.whnfPress.userData.dropMast.scale.y = 0.84;
  ctx.whnfPress.userData.dropMast.position.y = -0.42;
  ctx.whnfPress.userData.fastRailMat.opacity = 0;
  ctx.whnfPress.userData.fastRail.visible = false;

  const { blades, switchDriveGear, scanConeMat, sigLampMat, sled1, sled2, ghost0, ghost1 } = ctx.sorterWorld.userData;
  blades.rotation.y = 0;
  switchDriveGear.rotation.z = 0;
  scanConeMat.opacity = 0;
  sigLampMat.color.setHex(0x343844);
  sigLampMat.emissive.setHex(0x000000);
  sigLampMat.emissiveIntensity = 0;
  sled1.visible = true;
  sled1.position.set(-2.95, 0, 0);
  sled1.rotation.y = 0;
  sled1.userData.rightCargo.visible = true;
  sled2.visible = false;
  sled2.position.set(-10.5, 0, 0);
  sled2.rotation.y = 0;
  ghost0.visible = false;
  ghost1.visible = false;

  ctx.cpuWorld.userData.warnMat.color.setHex(0x3b2226);
  ctx.cpuWorld.userData.warnMat.emissive.setHex(0x000000);
  ctx.cpuWorld.userData.warnMat.emissiveIntensity = 0;
  ctx.cpuWorld.userData.bits.forEach((b, i) => {
    b.visible = true;
    b.position.x = -5.5 + (i % 4) * 1.1;
  });
  ctx.cpuWorld.userData.blockedCrate.visible = true;
  ctx.cpuWorld.userData.blockedCrate.position.set(-4.8, 0.78, 0);
  ctx.cpuWorld.userData.blockedCrate.rotation.z = 0.12;
  ctx.cpuWorld.userData.trayCrate.position.y = 1.25;
}

export const SPECIMENS = [
  {
    id: "one_add_one",
    code: "1 + 1 = 2 := by rfl",
    badge: "PASS",
    badgeTone: "ok",
    duration: 28,
    en: { title: "1 + 1 = 2 (Full 3-Floor Run)", desc: "Surface drop -> Press Expr -> TCB Elevator -> whnf fold -> Eq.refl unlock" },
    zh: { title: "1 + 1 = 2（三层完整流转）", desc: "顶层落料 -> 压模建树 -> 降过 TCB -> whnf 归约 -> Eq.refl 开锁" },
    stages: [
      { t: 0.0, en: "1. Drop", zh: "1. 落料" },
      { t: 4.5, en: "2. Press AST", zh: "2. 压模建树" },
      { t: 9.2, en: "3. TCB Lift", zh: "3. 降入内核" },
      { t: 13.5, en: "4. Lock Jam", zh: "4. 锁孔卡死" },
      { t: 17.5, en: "5. whnf Fold", zh: "5. whnf 归约" },
      { t: 23.0, en: "6. Unlock", zh: "6. 金库开锁" },
    ],
    apply(t, ctx) {
      resetFactoryState(ctx);
      ctx.s2Lit1.visible = false;
      ctx.treeCarrier.visible = false;
      ctx.lit2Carrier.visible = false;

      // 0..4.5: L3 symbols flip into funnel
      ctx.s1Tiles.forEach((it) => {
        const uLift = springOut(prog(t, it.t0, it.t0 + 0.55));
        const uDrop = ei(prog(t, it.t0 + 0.55, it.t0 + 1.85));
        const py = mix(16.5, 16.95, uLift) - uDrop * 12.6;
        it.mesh.position.set(mix(it.startX, 0, uDrop), py, mix(-2.1, 0, uDrop));
        it.mesh.rotation.x = uDrop * Math.PI * 1.5;
        it.mesh.visible = py >= 4.5;
      });

      // 4.0..8.8: L2 PressEngine stamps & builds 5-node app tree + soloLit2
      const pressU = prog(t, 4.2, 5.1);
      ctx.engine.userData.piston.position.y = 3.45 - Math.sin(pressU * Math.PI) * 1.15;
      if (pressU > 0 && pressU < 1) {
        ctx.engine.userData.scanBar.material.color.setHex(COLORS.appOrange);
        ctx.engine.userData.scanBar.material.emissive.setHex(COLORS.appOrange);
        ctx.engine.userData.scanBar.material.opacity = Math.sin(pressU * Math.PI) * 0.9;
        ctx.engine.userData.scanBar.position.x = mix(-1.6, 1.6, pressU);
      }

      const buildU = springOut(prog(t, 5.0, 6.4));
      ctx.exprTree.visible = t >= 5.0 && t < 21.2;
      ctx.soloLit2.visible = t >= 6.0;

      // 8.8..10.2: Conveyor shifts 1+1 (7.6->12.4) & 2 (13.6->18.4) onto elevator
      const advU = eio(prog(t, 8.6, 9.8));
      const shiftX = advU * 4.8;
      // 9.8..12.2: Elevator descends through TCB boundary (y: 0 -> -13.98)
      const descU = eio(prog(t, 9.8, 12.2));
      const liftY = mix(0, -13.98, descU);
      ctx.liftDeck.position.y = liftY;
      for (const p of ctx.liftPinions) p.rotation.x = -liftY / 0.36;
      ctx.setMidBeltOffset(shiftX);

      // 12.2..14.0: Carriers roll out & approach vault lock
      const fwdU = eio(prog(t, 12.2, 12.8));
      const leftU = eio(prog(t, 12.8, 14.0));
      const insertU = eio(prog(t, 14.0, 14.6));
      const retreatU = eio(prog(t, 14.6, 15.4));

      // 15.4..17.4: Tree moves to whnf bay (-0.4 -> -7.6, z: 2.35 -> -1.6)
      const toWhnfX = eio(prog(t, 15.4, 16.5));
      const toWhnfZ = eio(prog(t, 16.5, 17.4));

      const treeX = t < 15.4 ? mix(7.6 + shiftX, -0.4, leftU) : mix(-0.4, -7.6, toWhnfX);
      const treeY = t < 15.4 ? liftY + mix(0.95, 1.22, descU) : -12.76;
      const treeZ =
        t < 15.4
          ? mix(0, 2.35, fwdU) - insertU * 1.4 + retreatU * 1.4
          : mix(2.35, -1.6, toWhnfZ);
      ctx.exprTree.position.set(treeX, treeY, treeZ);
      ctx.exprTree.scale.setScalar(Math.max(0.01, buildU * mix(1.0, 0.72, descU)));

      const lit2In = eio(prog(t, 6.0, 7.2));
      const lit2LiftUp = eio(prog(t, 13.8, 14.4));
      const lit2X = mix(mix(20.5, 13.6, lit2In) + shiftX, 5.2, leftU);
      const lit2Y = liftY + 0.96 + fwdU * 0.44 + lit2LiftUp * 1.13;
      const lit2Z = mix(0, 2.35, fwdU) - insertU * 2.7;
      ctx.soloLit2.position.set(lit2X, lit2Y, lit2Z);

      if (t >= 12.1) {
        ctx.lit2Carrier.visible = true;
        ctx.lit2Carrier.position.set(lit2X, -13.60, mix(0, 2.35, fwdU));
        ctx.treeCarrier.visible = true;
        if (t < 19.6) {
          ctx.treeCarrier.position.set(treeX, -13.60, treeZ);
          ctx.setBotTrackDrive(-(leftU * 12.8 + toWhnfX * 7.2));
        } else if (t < 21.5) {
          const parkU = eio(prog(t, 19.6, 20.6));
          ctx.treeCarrier.position.set(-7.6, -13.60, mix(-1.6, 2.35, parkU));
        } else {
          const outU = eio(prog(t, 21.5, 22.2));
          const backU = eio(prog(t, 22.2, 23.4));
          ctx.treeCarrier.position.set(mix(-7.6, -0.4, backU), -13.60, mix(-1.6, 2.35, outU));
          ctx.setBotTrackDrive(backU * 7.2);
        }
      }

      // Jam red lamp at t=14.6..23.5
      if (t >= 14.6 && t < 24.5) {
        ctx.vaultLock.userData.lampMat.color.setHex(COLORS.errRed);
        ctx.vaultLock.userData.lampMat.emissive.setHex(COLORS.errRed);
        ctx.vaultLock.userData.lampMat.emissiveIntensity = 1.0;
      }

      // 17.5..21.2: whnf scan & reduce_nat fold
      const ring = ctx.whnfPress.userData.scanRing;
      const gantry = ctx.whnfPress.userData.gantry;
      const dropMast = ctx.whnfPress.userData.dropMast;
      if (t >= 17.5 && t < 19.6) {
        ring.material.opacity = 0.92;
        const su = eio(prog(t, 17.5, 19.4));
        gantry.position.x = mix(0, -1.8, Math.sin(su * Math.PI));
        ring.position.y = mix(-0.96, -3.2, su);
        const mastLen = Math.max(0.25, -(ring.position.y + 0.76));
        dropMast.scale.y = mastLen;
        dropMast.position.y = -mastLen * 0.5;
      }
      const fastOp = eo(prog(t, 19.4, 20.0)) * 0.72 * (1 - prog(t, 21.3, 21.8));
      ctx.whnfPress.userData.fastRailMat.opacity = fastOp;
      ctx.whnfPress.userData.fastRail.visible = fastOp > 0.01;

      const foldU = eio(prog(t, 19.6, 21.1));
      if (foldU > 0) {
        ctx.outerApp.userData.leftArm.rotation.z = foldU * 1.15;
        ctx.outerApp.userData.rightArm.rotation.z = -foldU * 1.15;
        ctx.innerApp.userData.leftArm.rotation.z = foldU * 1.15;
        ctx.innerApp.userData.rightArm.rotation.z = -foldU * 1.15;
        const shrink = Math.max(0.01, 1 - eo(prog(t, 19.9, 20.9)));
        ctx.outerApp.scale.setScalar(shrink);
        ctx.innerApp.scale.setScalar(shrink);
        ctx.natAddCyl.scale.setScalar(shrink);
        const fuseU = ei(prog(t, 20.2, 21.1));
        ctx.treeLitL.position.set(mix(-0.7, 0, fuseU), mix(0.25, 2.0, fuseU), 0);
        ctx.treeLitR.position.set(mix(2.1, 0, fuseU), 2.0, 0);
      }

      // 21.1..28.0: reducedLit2 returns to vault & unlocks 90 deg
      if (t >= 21.1) {
        ctx.reducedLit2.visible = true;
        const popU = springOut(prog(t, 21.1, 21.7));
        const outU = eio(prog(t, 21.5, 22.2));
        const backU = eio(prog(t, 22.2, 23.4));
        const liftUpU = eio(prog(t, 23.4, 24.0));
        const insVaultU = springOut(prog(t, 23.8, 24.7));
        ctx.reducedLit2.scale.setScalar(0.78 + popU * 0.22);
        ctx.reducedLit2.position.set(
          mix(-7.6, -0.4, backU),
          mix(-12.56, -11.45, liftUpU),
          mix(mix(-1.6, 2.35, outU), -0.35, insVaultU),
        );
      }

      const p1 = springOut(prog(t, 24.8, 25.4));
      const p2 = springOut(prog(t, 25.3, 25.9));
      ctx.vaultLock.userData.pin1.position.y = mix(4.12, 3.25, p1);
      ctx.vaultLock.userData.pin2.position.y = mix(4.12, 3.25, p2);

      const unlockU = springOut(prog(t, 26.0, 27.2));
      ctx.vaultLock.userData.coreDrum.rotation.z = unlockU * (Math.PI / 2);
      if (unlockU > 0.05) {
        const cm = ctx.vaultLock.userData.coreMat;
        cm.color.setHex(COLORS.proofGold);
        cm.metalness = 0.94;
        cm.roughness = 0.24;
        cm.emissive.setHex(COLORS.proofGold);
        cm.emissiveIntensity = 0.24;
        ctx.vaultLock.userData.lampMat.color.setHex(COLORS.proofGold);
        ctx.vaultLock.userData.lampMat.emissive.setHex(COLORS.proofGold);
        ctx.vaultLock.userData.lampMat.emissiveIntensity = 0.92;
      }
    },
    followCamera(t, outPos, outLook) {
      if (t < 4.5) {
        const u = eio(prog(t, 2.4, 4.5));
        v3mix(outPos, [0, 19.2, 11.4], [5.4, 4.4, 15.8], u);
        v3mix(outLook, [0, 15.8, -1.8], [6.4, 2.4, 0], u);
      } else if (t < 9.8) {
        const u = eio(prog(t, 8.2, 9.8));
        v3mix(outPos, [5.4, 4.4, 15.8], [15.2, 4.6, 21.8], u);
        v3mix(outLook, [6.4, 2.4, 0], [14.8, 1.2, 0], u);
      } else if (t < 12.6) {
        const u = eio(prog(t, 9.8, 12.2));
        v3mix(outPos, [15.2, 4.6, 21.8], [14.2, -8.8, 18.2], u);
        v3mix(outLook, [14.8, 1.2, 0], [14.0, -11.4, 0.2], u);
      } else if (t < 15.4) {
        const u = eio(prog(t, 12.6, 14.2));
        v3mix(outPos, [14.2, -8.8, 18.2], [2.2, -9.5, 12.4], u);
        v3mix(outLook, [14.0, -11.4, 0.2], [2.2, -11.4, -1.4], u);
      } else if (t < 21.8) {
        const u = eio(prog(t, 15.4, 17.5));
        v3mix(outPos, [2.2, -9.5, 12.4], [-7.2, -9.4, 10.6], u);
        v3mix(outLook, [2.2, -11.4, -1.4], [-7.6, -11.5, -1.6], u);
      } else {
        const u = eio(prog(t, 21.8, 23.6));
        v3mix(outPos, [-7.2, -9.4, 10.6], [2.4, -10.2, 10.0], u);
        v3mix(outLook, [-7.6, -11.5, -1.6], [2.4, -11.4, -1.6], u);
      }
    },
  },

  {
    id: "lit_million",
    code: "Expr.lit 1000000",
    badge: "COMPACT",
    badgeTone: "const",
    duration: 10,
    en: { title: "1,000,000 Literal Compression", desc: "42 counterfactual unary succ rings collapse into 1 compact Expr.lit" },
    zh: { title: "1000000 字面量压缩", desc: "42 枚反事实 Peano succ 红虚影坍缩为单块 Expr.lit" },
    stages: [
      { t: 0.0, en: "1. Stamp lit 1", zh: "1. 压出 lit 1" },
      { t: 3.6, en: "2. Unary Ghost", zh: "2. 百万后继虚影" },
      { t: 7.4, en: "3. Collapse", zh: "3. 坍缩为单块" },
    ],
    apply(t, ctx) {
      resetFactoryState(ctx);
      ctx.exprTree.visible = false;
      ctx.soloLit2.visible = false;
      ctx.s2Lit1.visible = false;

      ctx.s2Tile1.visible = t < 1.65;
      const inU = eio(prog(t, 0.0, 1.35));
      const dropU = eio(prog(t, 1.3, 1.6));
      ctx.s2Tile1.position.set(mix(-8.5, 0, inU), mix(2.1, 1.04, dropU), 0);

      const p1 = prog(t, 1.25, 2.05);
      const p2 = prog(t, 6.8, 7.6);
      ctx.engine.userData.piston.position.y = 3.45 - Math.sin(p1 * Math.PI) * 1.15 - Math.sin(p2 * Math.PI) * 1.25;

      const ejPush = eo(prog(t, 1.65, 2.2)) * (1 - eio(prog(t, 2.35, 3.0)));
      ctx.engine.userData.ejector.position.x = ejPush * 0.85;

      const outU = eio(prog(t, 1.65, 2.9));
      const exitU = eio(prog(t, 3.4, 4.4));
      ctx.setMidBeltOffset(outU * 5.4 + exitU * 14.0);
      ctx.setRollersSpin(outU * 5.4 + exitU * 14.0);

      if (t >= 1.65 && t < 4.5) {
        ctx.s2Lit1.visible = true;
        ctx.s2Lit1.position.set(mix(0, 5.4, outU) + exitU * 14.0, 0.96, 0);
      }

      if (t >= 3.6 && t < 7.7) {
        ctx.ghostChainGroup.visible = true;
        const growU = eo(prog(t, 3.6, 6.2));
        const crushU = ei(prog(t, 6.8, 7.65));
        ctx.ghostChainMat.opacity = (1 - crushU) * 0.62 * prog(t, 3.6, 4.1);
        ctx.ghostRings.forEach((ring, i) => {
          const itemU = clamp(growU * 1.35 - i * 0.022, 0, 1);
          ring.visible = itemU > 0.02;
          ring.position.set(
            mix(5.4, 5.4 + i * 0.92, itemU * (1 - crushU)),
            1.15 + Math.sin(i * 0.35) * 0.08 * (1 - crushU),
            mix(0, -i * 0.68, itemU * (1 - crushU)),
          );
          ring.scale.setScalar(Math.max(0.05, itemU * (1 - crushU * 0.7)));
        });
      }

      if (t >= 7.2) {
        ctx.s2LitMillion.visible = true;
        const popU = springOut(prog(t, 7.2, 8.1));
        ctx.s2LitMillion.position.set(5.4, 0.98 + (1 - popU) * 1.05, 0);
        ctx.s2LitMillion.scale.setScalar(0.84 + popU * 0.16);
      }
    },
    followCamera(t, outPos, outLook) {
      const u1 = eio(prog(t, 3.4, 5.6));
      const u2 = eio(prog(t, 6.8, 8.2));
      v3mix(outPos, [3.6, 3.9, 13.8], [1.6, 4.6, 12.2], u1);
      if (u2 > 0) v3mix(outPos, [1.6, 4.6, 12.2], [4.4, 3.8, 13.4], u2);
      v3mix(outLook, [3.4, 1.8, 0], [8.8, 1.6, -5.0], u1);
      if (u2 > 0) v3mix(outLook, [8.8, 1.6, -5.0], [4.6, 1.6, 0], u2);
    },
  },

  {
    id: "x_add_zero",
    code: "x + 0 = x := by rfl",
    badge: "PASS",
    badgeTone: "ok",
    duration: 9.5,
    en: { title: "x + 0 = x (Hits .zero Branch)", desc: "Right arg is lit 0 -> switchyard routes onto green .zero track" },
    zh: { title: "x + 0 = x（命中 .zero 绿轨）", desc: "右参数为 lit 0 -> 道岔转轨放行，rfl 直接算通" },
    stages: [
      { t: 0.0, en: "1. Arrive", zh: "1. 滑台进站" },
      { t: 2.8, en: "2. Scan lit 0", zh: "2. 扫到 lit 0" },
      { t: 5.5, en: "3. Route .zero", zh: "3. 进入绿轨" },
    ],
    apply(t, ctx) {
      resetFactoryState(ctx);
      const { blades, switchDriveGear, scanConeMat, sigLampMat, sled1, sled2 } = ctx.sorterWorld.userData;
      const SWITCH_ANGLE = Math.atan(0.34);
      sled1.visible = true;
      sled2.visible = false;

      if (t < 2.6) {
        const u = eio(prog(t, 0.1, 2.6));
        sled1.position.set(mix(-10.5, -2.95, u), 0, 0);
        sled1.rotation.y = 0;
        blades.rotation.y = 0;
      } else if (t < 5.2) {
        sled1.position.set(-2.95, 0, 0);
        scanConeMat.color.setHex(COLORS.okGreen);
        scanConeMat.emissive.setHex(COLORS.okGreen);
        scanConeMat.opacity = 0.36;
        const swU = springOut(prog(t, 3.2, 4.2));
        blades.rotation.y = swU * SWITCH_ANGLE;
        if (swU > 0.5) {
          sigLampMat.color.setHex(COLORS.okGreen);
          sigLampMat.emissive.setHex(COLORS.okGreen);
          sigLampMat.emissiveIntensity = 0.78;
        }
      } else {
        blades.rotation.y = SWITCH_ANGLE;
        sigLampMat.color.setHex(COLORS.okGreen);
        sigLampMat.emissive.setHex(COLORS.okGreen);
        sigLampMat.emissiveIntensity = 0.78;
        const goU = eio(prog(t, 5.2, 9.2));
        const tx = mix(-2.95, 11.5, goU);
        const tz = tx > 0 ? -tx * 0.34 : 0;
        sled1.position.set(tx, 0, tz);
        sled1.rotation.y = eio(prog(tx, -0.4, 1.4)) * SWITCH_ANGLE;
        sled1.userData.rightCargo.visible = goU < 0.45;
      }
      switchDriveGear.rotation.z = -blades.rotation.y * 2.5;
    },
    followCamera(t, outPos, outLook) {
      const followU = eio(prog(t, 5.0, 9.2));
      v3mix(outPos, [28.5, -9.2, 11.4], [34.8, -9.0, 11.8], followU);
      v3mix(outLook, [32.2, -12.2, -0.6], [37.2, -12.4, -2.0], followU);
    },
  },

  {
    id: "zero_add_x",
    code: "0 + x = x := by rfl",
    badge: "STUCK",
    badgeTone: "err",
    duration: 11.5,
    en: { title: "0 + x = x (Stalls on fvar x)", desc: "Right arg is opaque box x -> switch stalls -> Induction (EP03) preview" },
    zh: { title: "0 + x = x（卡死在 fvar x）", desc: "右参数是不透明盒 x -> 道岔卡死 -> 引出 EP03 数学归纳法双轨" },
    stages: [
      { t: 0.0, en: "1. Arrive", zh: "1. 滑台进站" },
      { t: 2.6, en: "2. Stuck on x", zh: "2. 卡死在 x" },
      { t: 6.6, en: "3. Induction Split", zh: "3. 归纳双轨预告" },
    ],
    apply(t, ctx) {
      resetFactoryState(ctx);
      const { blades, switchDriveGear, scanConeMat, sigLampMat, sled1, sled2, ghost0, ghost1 } = ctx.sorterWorld.userData;
      const SWITCH_ANGLE = Math.atan(0.34);
      sled1.visible = false;
      sled2.visible = true;

      const arrU = eio(prog(t, 0.0, 2.3));
      sled2.position.set(mix(-10.5, -2.95, arrU), 0, 0);
      sled2.rotation.y = 0;

      if (t >= 2.3) {
        scanConeMat.color.setHex(COLORS.errRed);
        scanConeMat.emissive.setHex(COLORS.errRed);
        scanConeMat.opacity = 0.40;
        sigLampMat.color.setHex(COLORS.errRed);
        sigLampMat.emissive.setHex(COLORS.errRed);
        sigLampMat.emissiveIntensity = 0.78;
        const wobU = prog(t, 2.6, 5.6);
        blades.rotation.y = Math.sin(wobU * Math.PI * 5) * 0.28 * (1 - wobU);
        switchDriveGear.rotation.z = -blades.rotation.y * 2.5;
      }

      if (t >= 6.4) {
        const gU = eio(prog(t, 6.4, 11.0));
        ghost0.visible = true;
        ghost1.visible = true;
        const gx = mix(3.4, 14.5, gU);
        ghost0.position.set(gx, 0.95, -gx * 0.34);
        ghost0.rotation.y = SWITCH_ANGLE;
        ghost1.position.set(gx, 0.95, gx * 0.34);
        ghost1.rotation.y = -SWITCH_ANGLE;
      }
    },
    followCamera(t, outPos, outLook) {
      const closeU = eio(prog(t, 0.4, 5.6));
      const liftU = eio(prog(t, 6.2, 10.8));
      v3mix(outPos, [29.4, -9.2, 11.2], [28.4, -10.8, 8.2], closeU);
      if (liftU > 0) v3mix(outPos, [28.4, -10.8, 8.2], [28.0, -3.6, 17.5], liftU);
      v3mix(outLook, [32.2, -12.2, -0.6], [31.2, -12.5, 0.0], closeU);
      if (liftU > 0) v3mix(outLook, [31.2, -12.5, 0.0], [34.5, -11.8, -0.5], liftU);
    },
  },
];

export const SPECIMEN_MAP = Object.fromEntries(SPECIMENS.map((s) => [s.id, s]));

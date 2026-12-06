import * as THREE from "../assets/three.module.min.js";
import { Pipeline } from "../assets/pipeline/Pipeline.js";
import { createStudioEnvironment } from "../assets/pipeline/studio.js";
import { globalUniforms } from "../assets/pipeline/uniforms.js";
import { UI_STRINGS, getInitialLang, setStoredLang } from "./i18n.mjs";
import { FLOORS, MACHINES, MACHINE_LIST, SERIES_VIDEOS, OVERVIEW_INFO } from "./machines.mjs";
import { CODE_SNIPPETS } from "./snippets.mjs";
import { buildFactoryScene } from "./factory-scene.mjs";
import { SPECIMENS, SPECIMEN_MAP, resetFactoryState } from "./specimens.mjs";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function bootFactoryApp() {
  const canvas = document.getElementById("gl-canvas");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.2, 260);

  // Real-time studio pipeline (zero bloom, AgX, GTAO/SSIL + PCSS)
  const pipeline = new Pipeline(renderer, {
    quality: "high",
    msaa: 2,
    samples: 1,
    shadows: true,
    shadow: { mapSize: 1024, autoFit: false, denoise: false },
    gi: true,
    giOptions: {
      temporal: false,
      slices: 2,
      steps: 8,
      radius: 1.85,
      thickness: 0.65,
      blurPasses: 2,
    },
    bloom: false,
    temporal: false,
    background: 0x1a191c,
    exposure: 1.14,
    vignette: 0.22,
    grain: 0.0,
    contrast: 1.03,
    saturation: 1.02,
    tonemapper: "agx",
  });

  createStudioEnvironment(renderer, {
    keyDirection: new THREE.Vector3(-0.52, 0.78, 0.52),
    keyIntensity: 16,
    keySize: 0.78,
    fill: 0.45,
    fillColor: 0xdfe4ef,
    floor: 0.28,
    ceiling: 0.18,
    tint: 0xfffaf2,
  });
  globalUniforms.envIntensity.value = 1.08;
  globalUniforms.aoIntensity.value = 1.0;
  globalUniforms.aoMin.value = 0.06;
  globalUniforms.giIntensity.value = 1.15;
  globalUniforms.lightSpecular.value = 1.0;
  globalUniforms.specularShadow.value = 1.0;
  globalUniforms.occluderStrength.value = 0.65;
  globalUniforms.occluderReach.value = 3.0;

  const ctx = buildFactoryScene(scene);
  resetFactoryState(ctx);

  // App state
  let lang = getInitialLang();
  let activeFloorId = "overview";
  let selectedMachineId = null;
  let shellHidden = false;
  let studioQuality = false;

  // Specimen playback state
  let activeSpecimen = SPECIMENS[0];
  let simTime = 0;
  let isPlaying = false;
  let followCam = true;

  // Orbit camera state
  const orbit = {
    target: new THREE.Vector3(4.5, -1.5, 0),
    theta: 0.22,
    phi: 1.38,
    radius: 43.0,
    fov: 38,
  };
  let camAnim = null;
  let needsRender = true;
  let settleTimer = null;

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const activeBox = new THREE.Box3();
  const boxMin = new THREE.Vector3();
  const boxMax = new THREE.Vector3();

  function posLookToOrbit(posArr, lookArr, fov = 36) {
    const dx = posArr[0] - lookArr[0];
    const dy = posArr[1] - lookArr[1];
    const dz = posArr[2] - lookArr[2];
    const radius = Math.max(2.5, Math.hypot(dx, dy, dz));
    const phi = Math.acos(clamp(dy / radius, -0.99, 0.99));
    const theta = Math.atan2(dx, dz);
    return {
      target: new THREE.Vector3(lookArr[0], lookArr[1], lookArr[2]),
      theta,
      phi,
      radius,
      fov,
    };
  }

  function applyOrbitToCamera() {
    const sinPhi = Math.sin(orbit.phi);
    camera.position.set(
      orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
      orbit.target.y + orbit.radius * Math.cos(orbit.phi),
      orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta),
    );
    camera.fov = orbit.fov;
    camera.lookAt(orbit.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function animateCamTo(posArr, lookArr, fov = 36, durationMs = 560) {
    const dst = posLookToOrbit(posArr, lookArr, fov);
    let dTheta = dst.theta - orbit.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    dst.theta = orbit.theta + dTheta;

    camAnim = {
      start: performance.now(),
      duration: durationMs,
      from: {
        target: orbit.target.clone(),
        theta: orbit.theta,
        phi: orbit.phi,
        radius: orbit.radius,
        fov: orbit.fov,
      },
      to: dst,
    };
    needsRender = true;
  }

  function goHome(instant = false) {
    selectedMachineId = null;
    selectFloor("overview", instant);
    renderInspector();
  }

  function selectFloor(floorId, instant = false) {
    const fl = FLOORS.find((f) => f.id === floorId) || FLOORS[0];
    activeFloorId = fl.id;
    followCam = false;
    if (fl.id === "overview") selectedMachineId = null;
    updatePlaybackUI();
    if (instant) {
      const dst = posLookToOrbit(fl.cam.pos, fl.cam.look, fl.cam.fov);
      orbit.target.copy(dst.target);
      orbit.theta = dst.theta;
      orbit.phi = dst.phi;
      orbit.radius = dst.radius;
      orbit.fov = dst.fov;
      camAnim = null;
      applyOrbitToCamera();
      needsRender = true;
    } else {
      animateCamTo(fl.cam.pos, fl.cam.look, fl.cam.fov);
    }
    renderFloorTabs();
    renderInspector();
  }

  function selectMachine(machineId, focus = true) {
    const m = MACHINES[machineId] || null;
    selectedMachineId = m ? m.id : null;
    if (m && focus) {
      activeFloorId = m.floor;
      followCam = false;
      updatePlaybackUI();
      animateCamTo(m.cam.pos, m.cam.look, m.cam.fov, 540);
      renderFloorTabs();
    }
    renderInspector();
  }

  function selectSpecimen(specId, autoPlay = false) {
    const spec = SPECIMEN_MAP[specId] || SPECIMENS[0];
    activeSpecimen = spec;
    simTime = 0;
    isPlaying = autoPlay;
    followCam = true;
    activeSpecimen.apply(0, ctx);
    activeSpecimen.followCamera(0, tmpPos, tmpLook);
    animateCamTo([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36, 480);
    renderSpecimenList();
    renderStageChips();
    updatePlaybackUI();
    needsRender = true;
  }

  // Pointer Orbit / Pan / Zoom + Click-to-Zoom Raycaster
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let dragMode = null;
  let lastX = 0;
  let lastY = 0;
  let movedPx = 0;

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    dragMode = e.button === 2 || e.shiftKey ? "pan" : "rot";
    lastX = e.clientX;
    lastY = e.clientY;
    movedPx = 0;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!dragMode) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    movedPx += Math.hypot(dx, dy);

    if (movedPx > 4) {
      camAnim = null;
      if (followCam) {
        followCam = false;
        updatePlaybackUI();
      }
    }

    if (dragMode === "rot") {
      orbit.theta -= dx * 0.0065;
      orbit.phi = clamp(orbit.phi - dy * 0.0065, 0.14, Math.PI * 0.495);
    } else {
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      const s = orbit.radius * 0.0014;
      orbit.target.addScaledVector(right, -dx * s);
      orbit.target.addScaledVector(up, dy * s);
    }
    needsRender = true;
    scheduleSettleRefine();
  });

  canvas.addEventListener("pointerup", (e) => {
    const wasClick = dragMode && movedPx < 6;
    dragMode = null;
    if (wasClick) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const pickRoot = camera.position.x > 55 ? ctx.cpuWorld : ctx.tower;
      const hits = raycaster.intersectObject(pickRoot, true);
      for (const h of hits) {
        if (!h.object.visible) continue;
        let cur = h.object;
        while (cur) {
          if (cur.userData && cur.userData.machineId && MACHINES[cur.userData.machineId]) {
            selectMachine(cur.userData.machineId, true);
            return;
          }
          cur = cur.parent;
        }
        // Fallback: zoom smoothly to any clicked dynamic AST block or sub-part
        const bb = new THREE.Box3().setFromObject(h.object);
        if (!bb.isEmpty()) {
          const center = bb.getCenter(new THREE.Vector3());
          const size = bb.getSize(new THREE.Vector3());
          const dist = clamp(Math.max(size.length() * 2.2, 5.5), 5.5, 18.0);
          followCam = false;
          updatePlaybackUI();
          animateCamTo(
            [center.x + dist * 0.35, center.y + dist * 0.32, center.z + dist * 0.88],
            [center.x, center.y, center.z],
            36,
            520,
          );
          return;
        }
      }
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camAnim = null;
      if (followCam) {
        followCam = false;
        updatePlaybackUI();
      }
      orbit.radius = clamp(orbit.radius * (1 + e.deltaY * 0.001), 4.5, 68.0);
      needsRender = true;
      scheduleSettleRefine();
    },
    { passive: false },
  );

  function scheduleSettleRefine() {
    if (!studioQuality) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      renderPipelineFrame(4);
    }, 240);
  }

  function updateWorldVisibilityAndShadows() {
    const inCpuWing = camera.position.x > 55 || orbit.target.x > 55;
    ctx.tower.visible = !inCpuWing;
    ctx.worldACyc.mesh.visible = !inCpuWing;
    ctx.cpuWorld.visible = inCpuWing;
    ctx.worldBCyc.mesh.visible = inCpuWing;

    const occ = globalUniforms.occluders.value;
    if (inCpuWing) {
      boxMin.set(68, -1, -9);
      boxMax.set(98, 7, 9);
      occ[0].set(81.6, 0.9, 0, 2.6);
      occ[1].set(91.6, 1.1, 0, 2.2);
      globalUniforms.occluderCount.value = 2;
    } else if (orbit.target.y > 9) {
      boxMin.set(-12, 12, -10);
      boxMax.set(12, 19, 8);
      occ[0].set(0, 15.6, -2.5, 2.0);
      globalUniforms.occluderCount.value = 1;
    } else if (orbit.target.y < -7) {
      if (orbit.target.x > 16) {
        boxMin.set(16, -15, -10);
        boxMax.set(48, -6, 10);
        occ[0].set(30.4, -12.8, -2.6, 1.4);
        occ[1].set(32.0, -13.1, 0, 1.8);
        globalUniforms.occluderCount.value = 2;
      } else {
        boxMin.set(-14, -15, -7);
        boxMax.set(12, -6, 6);
        occ[0].set(2.4, -12.6, -1.6, 2.4);
        occ[1].set(-7.6, -12.6, -1.6, 2.5);
        globalUniforms.occluderCount.value = 2;
      }
    } else {
      boxMin.set(-12, -15, -10);
      boxMax.set(44, 19, 10);
      occ[0].set(0, 1.4, 0, 2.3);
      occ[1].set(2.4, -12.6, -1.6, 2.4);
      globalUniforms.occluderCount.value = 2;
    }
    activeBox.set(boxMin, boxMax);
    pipeline.shadow.fit(activeBox);
  }

  function renderPipelineFrame(sampleCount = 1) {
    applyOrbitToCamera();
    updateWorldVisibilityAndShadows();
    pipeline.samples = sampleCount;
    pipeline.hasPrevColor = false;
    pipeline.frame = 0;
    pipeline.render(scene, camera, simTime);
  }

  // Main animation loop
  let prevFrameMs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - prevFrameMs) / 1000);
    prevFrameMs = now;

    if (isPlaying) {
      simTime += dt;
      if (simTime >= activeSpecimen.duration) {
        simTime = activeSpecimen.duration;
        isPlaying = false;
        updatePlaybackUI();
        scheduleSettleRefine();
      }
      activeSpecimen.apply(simTime, ctx);
      if (followCam) {
        activeSpecimen.followCamera(simTime, tmpPos, tmpLook);
        const dst = posLookToOrbit([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36);
        orbit.target.lerp(dst.target, 0.14);
        orbit.radius += (dst.radius - orbit.radius) * 0.14;
        orbit.phi += (dst.phi - orbit.phi) * 0.14;
        let dTheta = dst.theta - orbit.theta;
        while (dTheta > Math.PI) dTheta -= Math.PI * 2;
        while (dTheta < -Math.PI) dTheta += Math.PI * 2;
        orbit.theta += dTheta * 0.14;
        orbit.fov += (dst.fov - orbit.fov) * 0.14;
      }
      updateScrubberOnly();
      needsRender = true;
    }

    if (camAnim) {
      const u = clamp((now - camAnim.start) / camAnim.duration, 0, 1);
      const e = 1 - Math.pow(1 - u, 3);
      orbit.target.lerpVectors(camAnim.from.target, camAnim.to.target, e);
      orbit.theta = camAnim.from.theta + (camAnim.to.theta - camAnim.from.theta) * e;
      orbit.phi = camAnim.from.phi + (camAnim.to.phi - camAnim.from.phi) * e;
      orbit.radius = camAnim.from.radius + (camAnim.to.radius - camAnim.from.radius) * e;
      orbit.fov = camAnim.from.fov + (camAnim.to.fov - camAnim.from.fov) * e;
      needsRender = true;
      if (u >= 1) {
        camAnim = null;
        scheduleSettleRefine();
      }
    }

    if (needsRender) {
      renderPipelineFrame(1);
      needsRender = false;
    }

    requestAnimationFrame(tick);
  }

  /* =====================================================================
     DOM UI BINDING
     ===================================================================== */
  const elBrandHome = document.getElementById("brand-home");
  const elBrandTitle = document.getElementById("brand-title");
  const elBrandSub = document.getElementById("brand-sub");
  const elFloorTabs = document.getElementById("floor-tabs");
  const elBtnShell = document.getElementById("btn-shell");
  const elBtnQuality = document.getElementById("btn-quality");
  const elBtnLang = document.getElementById("btn-lang");
  const elSpecHeader = document.getElementById("spec-header");
  const elSpecList = document.getElementById("spec-list");
  const elStageChips = document.getElementById("stage-chips");
  const elScrubber = document.getElementById("sim-scrubber");
  const elTimeReadout = document.getElementById("sim-time");
  const elBtnPlay = document.getElementById("btn-play");
  const elBtnReset = document.getElementById("btn-reset");
  const elBtnFollow = document.getElementById("btn-follow");
  const elInspector = document.getElementById("inspector");
  const elInspectorBody = document.getElementById("inspector-body");
  const elHint = document.getElementById("controls-hint");
  const elCodeModal = document.getElementById("code-modal");
  const elCodeModalBackdrop = document.getElementById("code-modal-backdrop");
  const elCodeModalTitle = document.getElementById("code-modal-title");
  const elCodeModalMeta = document.getElementById("code-modal-meta");
  const elCodeModalCode = document.getElementById("code-modal-code");
  const elCodeModalCopy = document.getElementById("code-modal-copy");
  const elCodeModalGh = document.getElementById("code-modal-gh");
  const elCodeModalClose = document.getElementById("code-modal-close");
  let activeModalCode = "";

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function tStr(key) {
    return UI_STRINGS[lang][key] || UI_STRINGS.en[key] || key;
  }

  function openCodeModal(snippetKey, primaryUrl) {
    const sn = CODE_SNIPPETS[snippetKey];
    if (!sn) return;
    activeModalCode = sn.code;
    elCodeModalTitle.textContent = sn.file;
    elCodeModalMeta.textContent = `${sn.lines} · ${sn.lang.toUpperCase()}`;
    elCodeModalCode.textContent = sn.code;
    elCodeModalCopy.textContent = tStr("btnCopyCode");
    elCodeModalGh.textContent = tStr("btnOpenGithub");
    if (primaryUrl) {
      elCodeModalGh.href = primaryUrl;
      elCodeModalGh.style.display = "inline-flex";
    } else {
      elCodeModalGh.style.display = "none";
    }
    elCodeModal.classList.add("open");
    elCodeModal.setAttribute("aria-hidden", "false");
  }

  function closeCodeModal() {
    elCodeModal.classList.remove("open");
    elCodeModal.setAttribute("aria-hidden", "true");
  }

  elCodeModalBackdrop.onclick = closeCodeModal;
  elCodeModalClose.onclick = closeCodeModal;
  elCodeModalCopy.onclick = () => {
    if (navigator.clipboard && activeModalCode) {
      navigator.clipboard.writeText(activeModalCode).then(() => {
        elCodeModalCopy.textContent = tStr("btnCopied");
        setTimeout(() => { elCodeModalCopy.textContent = tStr("btnCopyCode"); }, 1400);
      }).catch(() => {});
    }
  };
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && elCodeModal.classList.contains("open")) closeCodeModal();
  });

  function renderSourcesHtml(sources, snippetKey) {
    const sn = CODE_SNIPPETS[snippetKey];
    const links = (sources || [])
      .map((s) => {
        if (s.url) {
          return `<a class="source-link" href="${s.url}" target="_blank" rel="noopener noreferrer"><span>${s.label}</span><span class="ext-arrow">↗</span></a>`;
        }
        return `<span class="source-link"><span>${s.label}</span></span>`;
      })
      .join("");
    const codeBlock = sn
      ? `<div class="code-inline-wrap">
           <div class="code-inline-bar">
             <span class="code-inline-meta">${escapeHtml(sn.lines)}</span>
             <button type="button" class="code-expand-btn" data-snippet="${snippetKey}">${tStr("btnExpandCode")}</button>
           </div>
           <pre class="code-inline"><code>${escapeHtml(sn.code)}</code></pre>
         </div>`
      : "";
    return `
      <div class="ins-block">
        <div class="ins-label">${tStr("labelSource")}</div>
        <div class="source-list">${links}</div>
        ${codeBlock}
      </div>
    `;
  }

  function renderVideosHtml(videoIds) {
    if (!videoIds || !videoIds.length) return "";
    const items = videoIds
      .map((vid) => {
        const v = SERIES_VIDEOS[vid];
        if (!v) return "";
        const title = (v[lang] || v.en).title;
        const links = [];
        if (v.youtubeUrl) {
          links.push(`<a class="vid-pill yt" href="${v.youtubeUrl}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>`);
        } else if (v.youtubeId) {
          links.push(`<span class="vid-pill yt">YT: ${v.youtubeId}</span>`);
        }
        if (v.bilibiliUrl) {
          links.push(`<a class="vid-pill bili" href="${v.bilibiliUrl}" target="_blank" rel="noopener noreferrer">Bilibili ↗</a>`);
        } else if (v.bvid) {
          links.push(`<span class="vid-pill bili">${v.bvid}</span>`);
        }
        if (!links.length) {
          const stLabel = v.status === "soon" ? tStr("videoSoon") : tStr("videoUpcoming");
          links.push(`<span class="vid-pill pending">${stLabel}</span>`);
        }
        return `
          <div class="video-item">
            <div class="video-head">
              <span class="video-ep">${v.code}</span>
              <div class="video-links">${links.join("")}</div>
            </div>
            <div class="video-title">${title}</div>
          </div>
        `;
      })
      .join("");
    return `
      <div class="ins-block">
        <div class="ins-label">${tStr("labelVideos")}</div>
        <div class="video-list">${items}</div>
      </div>
    `;
  }

  function renderFloorTabs() {
    elFloorTabs.innerHTML = "";
    FLOORS.forEach((fl) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn" + (activeFloorId === fl.id ? " active" : "") + (fl.trust === "tcb" ? " tcb" : "");
      btn.textContent = tStr(fl.navKey);
      btn.onclick = () => selectFloor(fl.id);
      elFloorTabs.appendChild(btn);
    });
  }

  function renderSpecimenList() {
    elSpecList.innerHTML = "";
    SPECIMENS.forEach((sp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spec-card" + (activeSpecimen.id === sp.id ? " active" : "");
      const copy = sp[lang] || sp.en;
      btn.innerHTML = `
        <div class="spec-top">
          <code class="spec-code">${sp.code}</code>
          <span class="spec-badge tone-${sp.badgeTone}">${sp.badge}</span>
        </div>
        <div class="spec-title">${copy.title}</div>
      `;
      btn.onclick = () => selectSpecimen(sp.id, true);
      elSpecList.appendChild(btn);
    });
  }

  function renderStageChips() {
    elStageChips.innerHTML = "";
    activeSpecimen.stages.forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stage-chip";
      btn.textContent = st[lang] || st.en;
      btn.onclick = () => {
        simTime = st.t;
        isPlaying = false;
        activeSpecimen.apply(simTime, ctx);
        activeSpecimen.followCamera(simTime, tmpPos, tmpLook);
        animateCamTo([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36, 420);
        updatePlaybackUI();
        needsRender = true;
      };
      elStageChips.appendChild(btn);
    });
  }

  function updateScrubberOnly() {
    elScrubber.max = String(activeSpecimen.duration);
    elScrubber.value = String(simTime.toFixed(2));
    elTimeReadout.textContent = `${simTime.toFixed(1)}s / ${activeSpecimen.duration.toFixed(1)}s`;
    const chips = elStageChips.querySelectorAll(".stage-chip");
    let activeIdx = 0;
    activeSpecimen.stages.forEach((st, i) => {
      if (simTime >= st.t - 0.05) activeIdx = i;
    });
    chips.forEach((c, i) => c.classList.toggle("active", i === activeIdx));
  }

  function updatePlaybackUI() {
    elBtnPlay.textContent = isPlaying ? tStr("btnPause") : tStr("btnPlay");
    elBtnPlay.classList.toggle("primary", !isPlaying);
    elBtnReset.textContent = tStr("btnReset");
    elBtnFollow.textContent = followCam ? tStr("btnFollow") : tStr("btnFree");
    elBtnFollow.classList.toggle("active", followCam);
    updateScrubberOnly();
  }

  function renderInspector() {
    if (!selectedMachineId || !MACHINES[selectedMachineId]) {
      elInspector.classList.add("empty-state");
      const machineButtons = MACHINE_LIST.map(
        (m) => `<button type="button" class="quick-machine" data-mid="${m.id}">${(m[lang] || m.en).name}</button>`,
      ).join("");
      elInspectorBody.innerHTML = `
        <h2 class="ins-title">${tStr("homeTitle")}</h2>
        <p class="ins-empty">${tStr("homeSub")}</p>
        <div class="ins-block">
          <div class="ins-label">${tStr("labelMachines")}</div>
          <div class="quick-machines">${machineButtons}</div>
        </div>
        ${renderSourcesHtml(OVERVIEW_INFO.sources, "overview")}
        ${renderVideosHtml(OVERVIEW_INFO.videoIds)}
      `;
      elInspectorBody.querySelectorAll(".quick-machine").forEach((b) => {
        b.onclick = () => selectMachine(b.dataset.mid, true);
      });
      elInspectorBody.querySelectorAll(".code-expand-btn").forEach((b) => {
        b.onclick = () => openCodeModal(b.dataset.snippet, OVERVIEW_INFO.sources[0]?.url);
      });
      return;
    }

    elInspector.classList.remove("empty-state");
    const m = MACHINES[selectedMachineId];
    const copy = m[lang] || m.en;
    const trustLabel =
      m.trust === "tcb"
        ? tStr("labelTrustTcb")
        : m.trust === "runtime"
          ? tStr("labelTrustRuntime")
          : tStr("labelTrustUntrusted");

    elInspectorBody.innerHTML = `
      <div class="ins-meta">
        <span class="trust-pill trust-${m.trust}">${trustLabel}</span>
        <span class="ep-pill">${m.episode}</span>
      </div>
      <h2 class="ins-title">${copy.name}</h2>
      <div class="ins-sub">${copy.subtitle}</div>
      <div class="ins-block">
        <div class="ins-label">${tStr("labelPhysical")}</div>
        <p>${copy.physical}</p>
      </div>
      <div class="ins-block">
        <div class="ins-label">${tStr("labelKernel")}</div>
        <p>${copy.kernel}</p>
      </div>
      ${renderSourcesHtml(m.sources, m.id)}
      ${renderVideosHtml(m.videoIds)}
      <div class="ins-actions">
        <button type="button" class="ctrl-btn primary" id="ins-focus-btn">${tStr("btnFocus")}</button>
        <button type="button" class="ctrl-btn" id="ins-home-btn">${tStr("btnBackHome")}</button>
      </div>
    `;
    document.getElementById("ins-focus-btn").onclick = () => selectMachine(m.id, true);
    document.getElementById("ins-home-btn").onclick = () => goHome(false);
    elInspectorBody.querySelectorAll(".code-expand-btn").forEach((b) => {
      b.onclick = () => openCodeModal(b.dataset.snippet, m.sources?.[0]?.url);
    });
  }

  function renderAllText() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    elBrandTitle.textContent = tStr("brandTitle");
    elBrandSub.textContent = tStr("brandSub");
    elBtnShell.textContent = tStr("btnShell");
    elBtnShell.classList.toggle("active", shellHidden);
    elBtnQuality.textContent = studioQuality ? tStr("btnQualityStudio") : tStr("btnQualityFast");
    elBtnQuality.classList.toggle("active", studioQuality);
    elBtnLang.textContent = tStr("btnLang");
    elSpecHeader.textContent = tStr("panelSpecimens");
    elHint.textContent = tStr("hintControls");
    renderFloorTabs();
    renderSpecimenList();
    renderStageChips();
    updatePlaybackUI();
    renderInspector();
  }

  elBrandHome.onclick = () => goHome(false);

  elBtnPlay.onclick = () => {
    if (simTime >= activeSpecimen.duration - 0.05) simTime = 0;
    isPlaying = !isPlaying;
    updatePlaybackUI();
    if (!isPlaying) scheduleSettleRefine();
  };

  elBtnReset.onclick = () => {
    isPlaying = false;
    simTime = 0;
    activeSpecimen.apply(0, ctx);
    if (followCam) {
      activeSpecimen.followCamera(0, tmpPos, tmpLook);
      animateCamTo([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36, 420);
    }
    updatePlaybackUI();
    needsRender = true;
  };

  elBtnFollow.onclick = () => {
    followCam = !followCam;
    if (followCam) {
      activeSpecimen.followCamera(simTime, tmpPos, tmpLook);
      animateCamTo([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36, 420);
    }
    updatePlaybackUI();
  };

  elScrubber.addEventListener("input", () => {
    isPlaying = false;
    simTime = Number(elScrubber.value) || 0;
    activeSpecimen.apply(simTime, ctx);
    if (followCam) {
      activeSpecimen.followCamera(simTime, tmpPos, tmpLook);
      const dst = posLookToOrbit([tmpPos.x, tmpPos.y, tmpPos.z], [tmpLook.x, tmpLook.y, tmpLook.z], 36);
      orbit.target.copy(dst.target);
      orbit.theta = dst.theta;
      orbit.phi = dst.phi;
      orbit.radius = dst.radius;
      orbit.fov = dst.fov;
    }
    updatePlaybackUI();
    needsRender = true;
    scheduleSettleRefine();
  });

  elBtnShell.onclick = () => {
    shellHidden = !shellHidden;
    ctx.setShellVisible(!shellHidden);
    elBtnShell.classList.toggle("active", shellHidden);
    needsRender = true;
    scheduleSettleRefine();
  };

  elBtnQuality.onclick = () => {
    studioQuality = !studioQuality;
    elBtnQuality.textContent = studioQuality ? tStr("btnQualityStudio") : tStr("btnQualityFast");
    elBtnQuality.classList.toggle("active", studioQuality);
    if (studioQuality) renderPipelineFrame(4);
    else needsRender = true;
  };

  elBtnLang.onclick = () => {
    lang = lang === "en" ? "zh" : "en";
    setStoredLang(lang);
    renderAllText();
  };

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    needsRender = true;
  });

  // URL Deep-Linking (?floor=...&machine=...&specimen=...)
  const params = new URLSearchParams(window.location.search);
  renderAllText();

  const initSpec = params.get("specimen");
  const initMachine = params.get("machine");
  const initFloor = params.get("floor");
  if (initSpec && SPECIMEN_MAP[initSpec]) {
    selectSpecimen(initSpec, false);
  } else if (initMachine && MACHINES[initMachine]) {
    selectMachine(initMachine, true);
  } else if (initFloor) {
    selectFloor(initFloor, true);
  } else {
    goHome(true);
  }

  requestAnimationFrame(tick);

  window.__leanFactory = {
    goHome,
    selectFloor,
    selectMachine,
    selectSpecimen,
    setShellHidden: (v) => {
      shellHidden = !!v;
      ctx.setShellVisible(!shellHidden);
      needsRender = true;
    },
    renderStudio: () => renderPipelineFrame(4),
  };
}

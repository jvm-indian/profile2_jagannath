import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MEDIA } from '../data/profile';

interface RetroComputer3DProps {
  /** Ref providing current scroll progress P = -(howWrapper.top) / innerHeight */
  progressRef: React.MutableRefObject<number>;
  className?: string;
}

const KEYFRAMES = [
  { p: 0, rotY: -0.78, rotX: 0.16, y: 0, scale: 0.94 },
  { p: 1, rotY: -0.55, rotX: 0.2, y: 0, scale: 1.0 },
  { p: 2, rotY: 0.38, rotX: 0.12, y: 0, scale: 1.0 },
  { p: 3, rotY: -0.22, rotX: 0.42, y: -0.02, scale: 1.0 },
  { p: 4.6, rotY: -1.05, rotX: 0.18, y: 0.2, scale: 0.96 },
];

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

function samplePose(p: number) {
  if (p <= KEYFRAMES[0].p) return { ...KEYFRAMES[0] };
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  if (p >= last.p) return { ...last };
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const a = KEYFRAMES[i];
    const b = KEYFRAMES[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = smoothstep((p - a.p) / (b.p - a.p));
      return {
        p,
        rotY: THREE.MathUtils.lerp(a.rotY, b.rotY, t),
        rotX: THREE.MathUtils.lerp(a.rotX, b.rotX, t),
        y: THREE.MathUtils.lerp(a.y, b.y, t),
        scale: THREE.MathUtils.lerp(a.scale, b.scale, t),
      };
    }
  }
  return { ...KEYFRAMES[0] };
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createFloppyLabelTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Charcoal shell base
  ctx.fillStyle = '#1c1a19';
  ctx.fillRect(0, 0, 512, 512);

  // Metal shutter near top edge
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(148, 22, 216, 128);
  ctx.fillStyle = '#141211';
  ctx.fillRect(184, 42, 48, 86);
  ctx.fillStyle = '#c8ced4';
  ctx.fillRect(256, 36, 92, 98);

  // Orange phosphor label
  ctx.fillStyle = '#ff8a3d';
  ctx.fillRect(72, 212, 368, 270);

  // Cream header band
  ctx.fillStyle = '#f2ede6';
  ctx.fillRect(72, 212, 368, 56);

  ctx.fillStyle = '#101010';
  ctx.font = '700 30px "Sometype Mono", monospace';
  ctx.fillText('JAGANNATHA', 92, 251);

  ctx.fillStyle = '#101010';
  ctx.font = '700 36px "Sometype Mono", monospace';
  ctx.fillText('CIVICPULSE', 92, 336);
  ctx.font = '600 22px "Sometype Mono", monospace';
  ctx.fillText('AI · IOT · 94%', 92, 382);
  ctx.fillText('BENGALURU / 2026', 92, 444);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildProceduralFallbackPc(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xd8cbb8,
    roughness: 0.62,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3b3530,
    roughness: 0.85,
    metalness: 0.05,
  });
  const keyOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xff8a3d,
    roughness: 0.45,
    metalness: 0.05,
  });

  // Base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.66), bodyMat);
  base.position.set(0, 0.07, 0.04);
  g.add(base);

  // Monitor housing
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.44), bodyMat);
  head.position.set(0, 0.36, -0.06);
  g.add(head);

  // Dark recessed screen bezel
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.04), trimMat);
  bezel.position.set(0, 0.37, 0.14);
  g.add(bezel);

  // Keyboard deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.24), trimMat);
  deck.position.set(0, 0.15, 0.31);
  deck.rotation.x = 0.14;
  g.add(deck);

  // Accent orange key row
  const keybar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.05), keyOrangeMat);
  keybar.position.set(0.21, 0.175, 0.35);
  keybar.rotation.x = 0.14;
  g.add(keybar);

  // Floppy slot slit
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.02), trimMat);
  slot.position.set(0.205, 0.056, 0.372);
  g.add(slot);

  return g;
}

export function RetroComputer3D({ progressRef, className = '' }: RetroComputer3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.1, 20);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    // Environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();

    // Lighting rig matching exact PHOSPHOR recipe
    const keyLight = new THREE.DirectionalLight(0xffe1c4, 2.4);
    keyLight.position.set(-1.6, 2.4, 2.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff8a3d, 2.2);
    rimLight.position.set(2.2, 1.2, -1.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xff9d5c, 0.6);
    fillLight.position.set(1.5, -0.4, 2);
    scene.add(fillLight);

    const ambientLight = new THREE.AmbientLight(0x6b3a20, 0.6);
    scene.add(ambientLight);

    // Hierarchy: pc (rotation YXZ) > raw (centered) > GLB + curved screen + floppy + coin
    const pcGroup = new THREE.Group();
    pcGroup.rotation.order = 'YXZ';
    scene.add(pcGroup);

    const rawGroup = new THREE.Group();
    rawGroup.position.set(0.004, -0.2985, -0.045);
    pcGroup.add(rawGroup);

    // Curved live CRT screen canvas texture (640x400)
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 640;
    screenCanvas.height = 400;
    const sctx = screenCanvas.getContext('2d')!;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = maxAniso;

    const v0 = -0.01;
    const screenGeo = new THREE.PlaneGeometry(0.43, 0.252, 24, 16);
    const posAttr = screenGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const u = posAttr.getX(i);
      const v = posAttr.getY(i);
      const domeZ = 0.0958 - 0.66 * u * u - 0.87 * Math.pow(v + v0 + 0.028, 2) + 0.0035;
      posAttr.setZ(i, domeZ);
    }
    screenGeo.computeVertexNormals();

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      transparent: true,
      toneMapped: false,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(-0.004, 0.368 + v0, 0.145);
    screenMesh.rotation.x = -0.199;
    rawGroup.add(screenMesh);

    const screenLight = new THREE.PointLight(0xff6a1a, 0.45, 1.4, 1.6);
    screenLight.position.set(-0.004, 0.318, 0.35);
    rawGroup.add(screenLight);

    // Code-built floppy disk
    const floppyTex = createFloppyLabelTexture(maxAniso);
    const floppySideMat = new THREE.MeshStandardMaterial({
      color: 0x1c1a19,
      roughness: 0.55,
      metalness: 0.1,
    });
    const floppyTopMat = new THREE.MeshStandardMaterial({
      map: floppyTex,
      roughness: 0.45,
      metalness: 0.12,
    });
    const floppyGeo = new THREE.BoxGeometry(0.112, 0.0045, 0.116);
    const floppyMesh = new THREE.Mesh(floppyGeo, [
      floppySideMat,
      floppySideMat,
      floppyTopMat,
      floppySideMat,
      floppySideMat,
      floppySideMat,
    ]);
    floppyMesh.rotation.order = 'YXZ';
    rawGroup.add(floppyMesh);

    // Gold coin & top slot
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc663,
      metalness: 1,
      roughness: 0.28,
      emissive: 0x3a1200,
    });
    const coinGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.008, 32);
    coinGeo.rotateX(Math.PI / 2);
    const coinMesh = new THREE.Mesh(coinGeo, coinMat);
    coinMesh.visible = false;
    rawGroup.add(coinMesh);

    const bezelGroup = new THREE.Group();
    let coinTopY = 0.595;
    const bezelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.004, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x8d877f, roughness: 0.55, metalness: 0.2 })
    );
    const slotMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.005, 0.011),
      new THREE.MeshStandardMaterial({ color: 0x090808, roughness: 0.9 })
    );
    slotMesh.position.y = 0.001;
    bezelGroup.add(bezelMesh, slotMesh);
    bezelGroup.position.set(-0.02, coinTopY, -0.12);
    rawGroup.add(bezelGroup);

    // Load GLB model with MeshoptDecoder and graceful procedural fallback
    let disposed = false;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    let fallbackGroup: THREE.Group | null = null;
    const attachModel = (model: THREE.Object3D, isFallback = false) => {
      if (disposed) return;
      rawGroup.add(model);
      if (isFallback) {
        screenMesh.position.set(0, 0.37, 0.072);
        screenMesh.rotation.x = 0;
        coinTopY = 0.59;
        bezelGroup.position.set(-0.02, coinTopY, -0.06);
      } else {
        model.updateMatrixWorld(true);
        const ray = new THREE.Raycaster(
          new THREE.Vector3(-0.02, 1.5, -0.12),
          new THREE.Vector3(0, -1, 0)
        );
        const hits = ray.intersectObject(model, true);
        if (hits.length > 0) {
          const localHit = rawGroup.worldToLocal(hits[0].point.clone());
          coinTopY = localHit.y;
          bezelGroup.position.set(-0.02, coinTopY, -0.12);
        }
      }
    };

    loader.load(
      MEDIA.pcGlb,
      (gltf) => {
        attachModel(gltf.scene, false);
      },
      undefined,
      () => {
        fallbackGroup = buildProceduralFallbackPc();
        attachModel(fallbackGroup, true);
      }
    );

    const updateCamera = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      const isMobile = window.innerWidth <= 990;
      const dist = isMobile
        ? aspect >= 1
          ? 2.75
          : 3.0
        : aspect < 0.75
          ? 3.45
          : 3.05;
      camera.aspect = aspect;
      camera.position.set(0, 0.34 * dist, dist);
      camera.lookAt(0, isMobile ? -0.02 : -0.03, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    updateCamera();
    const ro = new ResizeObserver(updateCamera);
    ro.observe(container);

    // State & damping
    let curMode: 'load' | 'logo' | 'coin' = 'load';
    let glitch = 0;
    let lastDraw = 0;

    const damped = {
      rotY: KEYFRAMES[0].rotY,
      rotX: KEYFRAMES[0].rotX,
      y: KEYFRAMES[0].y,
      scale: KEYFRAMES[0].scale,
      floppy: 0,
      coin: 0,
    };

    const drawScreen = (mode: 'load' | 'logo' | 'coin', timeSec: number) => {
      const w = 640;
      const h = 400;
      sctx.clearRect(0, 0, w, h);

      // Rounded clip
      sctx.save();
      sctx.beginPath();
      const pad = 6;
      const r = 46;
      sctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, r);
      sctx.clip();

      // Radial phosphor background
      const grad = sctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 360);
      grad.addColorStop(0, '#4a1a06');
      grad.addColorStop(1, '#120400');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, w, h);

      sctx.shadowColor = '#ff5a10';
      sctx.shadowBlur = 14;
      sctx.fillStyle = '#ffb36b';

      if (mode === 'load') {
        sctx.font = '700 40px "Sometype Mono", monospace';
        sctx.fillText('> LOAD PROJECT', 88, 140);
        sctx.fillText('> READY', 88, 200);
        if (Math.floor(timeSec * 2) % 2 === 0) {
          sctx.fillRect(90, 226, 24, 8);
        }
        sctx.save();
        sctx.globalAlpha = 0.7;
        sctx.font = '500 20px "Sometype Mono", monospace';
        sctx.fillText('DSK CIVICPULSE  94% OK', 90, 318);
        sctx.restore();
      } else if (mode === 'logo') {
        sctx.textAlign = 'center';
        sctx.font = '700 84px "Sometype Mono", monospace';
        sctx.fillText('JVM', w / 2, 202);
        sctx.save();
        sctx.globalAlpha = 0.78;
        sctx.font = '500 22px "Sometype Mono", monospace';
        sctx.fillText('AI · IOT · FULL-STACK', w / 2, 248);
        sctx.restore();
        sctx.textAlign = 'left';

        // Four slanted phosphor bars
        const startX = w / 2 - 64;
        for (let i = 0; i < 4; i++) {
          sctx.save();
          sctx.transform(1, 0, -0.5, 1, startX + i * 34, 286);
          sctx.fillRect(0, 0, 22, 24);
          sctx.restore();
        }
      } else {
        // Pixel flames behind coin
        const cols = 22;
        const cell = 13;
        const baseX = (w - cols * cell) / 2;
        for (let i = 0; i < cols; i++) {
          const d = (i - (cols - 1) / 2) / (cols / 2);
          const ht = Math.max(
            1,
            Math.round(
              (1 - d * d) * (9 + 3 * Math.sin(9 * timeSec + 1.7 * i) + 2 * Math.sin(13.3 * timeSec + 0.6 * i))
            )
          );
          for (let j = 0; j < ht; j++) {
            sctx.fillStyle = j < 2 ? '#ffd27a' : j < 5 ? '#ff8a3d' : '#d8380c';
            sctx.fillRect(baseX + i * cell, 308 - j * cell, cell - 2, cell - 2);
          }
        }

        // Pixel-art coin bobbing ±2px
        const bob = Math.sin(timeSec * 4) * 2;
        const cx = w / 2;
        const cy = 178 + bob;
        const px = 12;
        for (let ry = -6; ry <= 6; ry++) {
          for (let rx = -6; rx <= 6; rx++) {
            const dist = Math.hypot(rx, ry);
            if (dist <= 6.2) {
              sctx.fillStyle = dist > 5.0 ? '#c2500e' : dist > 4.2 ? '#fff0c9' : '#ffb347';
              sctx.fillRect(cx + rx * px - px / 2, cy + ry * px - px / 2, px - 1, px - 1);
            }
          }
        }
        // "J" mark
        sctx.fillStyle = '#5c1f00';
        sctx.shadowBlur = 0;
        sctx.fillRect(cx + 8, cy - 30, 14, 52);
        sctx.fillRect(cx - 20, cy + 16, 40, 14);
        sctx.fillRect(cx - 24, cy + 2, 14, 18);

        sctx.fillStyle = '#ffb36b';
        sctx.shadowBlur = 14;
        sctx.textAlign = 'center';
        sctx.font = '700 26px "Sometype Mono", monospace';
        sctx.fillText('3X WIN · SIH FINALIST', w / 2, 354);
        sctx.textAlign = 'left';
      }

      // Rolling scanlines
      sctx.shadowBlur = 0;
      const scanOffset = (timeSec * 30) % 4;
      sctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      for (let y = scanOffset; y < h; y += 4) {
        sctx.fillRect(0, y, w, 1.6);
      }

      // Glitch bars on mode change
      if (glitch > 0.04) {
        for (let i = 0; i < 10; i++) {
          const gy = Math.random() * h;
          const gh = 4 + Math.random() * 14;
          sctx.fillStyle = `rgba(255, 138, 61, ${0.55 * glitch})`;
          sctx.fillRect(0, gy, w, gh);
        }
      }

      // Radial vignette
      const vig = sctx.createRadialGradient(w / 2, h / 2, 160, w / 2, h / 2, 380);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.6)');
      sctx.fillStyle = vig;
      sctx.fillRect(0, 0, w, h);

      sctx.restore();
      screenTex.needsUpdate = true;
    };

    drawScreen('load', 0);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(64, Math.max(8, now - lastTime));
      lastTime = now;
      const t = (now - startTime) / 1000;

      if (inView) {
        const p = progressRef.current;
        const targetPose = samplePose(p);

        const fTarget = clamp01((p - 0.55) / (1.6 - 0.55));
        const cTarget = clamp01((p - 2.35) / (3.0 - 2.35));

        const k = 1 - Math.pow(1 - 0.085, dt / 16.7);
        const kFast = 1 - Math.pow(1 - 0.085 * 1.3, dt / 16.7);

        damped.rotY += (targetPose.rotY - damped.rotY) * k;
        damped.rotX += (targetPose.rotX - damped.rotX) * k;
        damped.y += (targetPose.y - damped.y) * k;
        damped.scale += (targetPose.scale - damped.scale) * k;
        damped.floppy += (fTarget - damped.floppy) * kFast;
        damped.coin += (cTarget - damped.coin) * kFast;

        const floatY = reducedMotion ? 0 : 0.012 * Math.sin(1.4 * t);
        const floatZ = reducedMotion ? 0 : 0.012 * Math.sin(0.9 * t);

        pcGroup.rotation.set(damped.rotX, damped.rotY, floatZ);
        pcGroup.position.y = damped.y + floatY;
        pcGroup.scale.setScalar(damped.scale);

        // Floppy disk path
        const f = damped.floppy;
        const h = 1 - clamp01(2 * f);
        const ins = clamp01(2 * (f - 0.5));
        floppyMesh.visible = ins < 0.99;
        floppyMesh.position.set(
          0.205,
          0.054 + 0.13 * h + (reducedMotion ? 0 : 0.008 * Math.sin(2 * t) * h),
          0.43 + 0.058 + 0.16 * h - 0.136 * ins
        );
        floppyMesh.rotation.set(0.55 * h, Math.PI - 0.35 * h, 0.12 * h);

        // Coin drop into top slot
        const cProg = damped.coin;
        if (cProg > 0.01 && cProg < 0.99) {
          coinMesh.visible = true;
          coinMesh.position.set(-0.02, coinTopY + 0.3 * (1 - cProg * cProg), -0.12);
          coinMesh.rotation.y = (1 - cProg) * 6;
        } else {
          coinMesh.visible = false;
        }

        // Screen mode switches
        const nextMode: 'load' | 'logo' | 'coin' =
          p >= 2.6 ? 'coin' : p >= 1.55 ? 'logo' : 'load';
        if (nextMode !== curMode) {
          curMode = nextMode;
          glitch = 1.0;
        }

        screenLight.intensity = 0.45 + 0.1 * Math.sin(7 * t) + glitch * 0.65;

        if (now - lastDraw >= 42) {
          lastDraw = now;
          drawScreen(curMode, t);
          glitch *= 0.9;
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      io.disconnect();
      envTex.dispose();
      screenGeo.dispose();
      screenMat.dispose();
      screenTex.dispose();
      floppyGeo.dispose();
      floppySideMat.dispose();
      floppyTopMat.dispose();
      floppyTex.dispose();
      coinGeo.dispose();
      coinMat.dispose();
      if (fallbackGroup) {
        fallbackGroup.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
            else m.material.dispose();
          }
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {/* Faint orange radial glow behind the 3D computer */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(255, 138, 61, 0.2) 0%, rgba(255, 90, 20, 0.06) 40%, transparent 68%)',
        }}
      />
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

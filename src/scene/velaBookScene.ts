import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createVelaBookTextures } from './velaBookTextures';
import { createVelaBookAssembly } from './velaBookModel';

const LOOP_DURATION_SEC = 28.0;
const BG_HEX = 0x050505;

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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

export interface VelaBookSceneController {
  dispose: () => void;
}

export function initVelaBookScene(
  container: HTMLElement,
  reducedMotion: boolean
): VelaBookSceneController | null {
  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || Math.min(window.innerHeight * 0.78, 760);

  const isSoftwareGl = detectSoftwareWebGL();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch {
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  renderer.setClearColor(BG_HEX, 1);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.038);

  // Zero-dependency procedural studio environment map for metallic bevels & clearcoat sheen
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // Fixed cinematic camera framing the open book slightly from front-left & above
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);
  camera.position.set(-1.35, 3.05, 8.35);
  camera.lookAt(0.35, -0.05, 0);

  // Restrained studio 3-point lighting + subtle violet rim & inner gutter glow
  const hemiLight = new THREE.HemisphereLight(0x7363a8, 0x06050c, 0.44);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xe4dff2, 1.45);
  keyLight.position.set(-5.0, 7.2, 5.8);
  keyLight.castShadow = !isSoftwareGl;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x6d4cc7, 1.05);
  rimLight.position.set(5.2, 3.4, -5.2);
  scene.add(rimLight);

  const gutterLight = new THREE.PointLight(0x7c4dff, 0.72, 6.2, 2);
  gutterLight.position.set(0.0, 1.35, 0.4);
  scene.add(gutterLight);

  // Procedural zero-404 textures & composite 3D book assembly
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createVelaBookTextures(maxAniso);
  const book = createVelaBookAssembly(textures);

  // Subtle dark reflective floor void + soft contact glow reflection directly under the floating book
  const floorGeo = new THREE.PlaneGeometry(36, 36);
  floorGeo.rotateX(-Math.PI * 0.5);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050509,
    roughness: 0.46,
    metalness: 0.5,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = -2.25;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Subtle elliptical violet contact reflection matching the reference studio look
  const reflectionGeo = new THREE.PlaneGeometry(7.2, 4.6);
  reflectionGeo.rotateX(-Math.PI * 0.5);
  const reflectionMat = new THREE.MeshBasicMaterial({
    map: textures.floorShadowMap,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    toneMapped: true,
    blending: THREE.AdditiveBlending,
  });
  const reflectionMesh = new THREE.Mesh(reflectionGeo, reflectionMat);
  reflectionMesh.position.y = -2.21;
  scene.add(reflectionMesh);

  // Very faint technical studio grid plane on the floor for spatial depth (matching VELA aesthetic)
  const gridHelper = new THREE.GridHelper(28, 36, 0x1b1535, 0x0e0c18);
  const gridMaterials = Array.isArray(gridHelper.material)
    ? gridHelper.material
    : [gridHelper.material];
  for (const gm of gridMaterials) {
    gm.transparent = true;
    gm.opacity = 0.14;
    gm.depthWrite = false;
  }
  gridHelper.position.y = -2.23;
  scene.add(gridHelper);

  // Root anchor keeps the book framed cleanly on the RIGHT side of the hero section
  const anchorGroup = new THREE.Group();
  anchorGroup.add(book.root);
  anchorGroup.add(gutterLight);
  scene.add(anchorGroup);

  // Keep gutter light slightly offset with the book
  const floatingGroup = new THREE.Group();
  anchorGroup.remove(book.root);
  anchorGroup.remove(gutterLight);
  floatingGroup.add(book.root);
  floatingGroup.add(gutterLight);
  anchorGroup.add(floatingGroup);

  // Subtle interactive pointer tilt state
  const BASE_PITCH_X = 0.26;
  const BASE_YAW_Y = -0.34;
  const BASE_ROLL_Z = -0.09;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  let baseReflScale = 1.0;

  const applyLayout = (w: number, h: number) => {
    const aspect = w / Math.max(h, 1);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    if (aspect >= 1.45) {
      // Desktop widescreen: crisp centerpiece anchored in right half beside left hero copy
      anchorGroup.position.set(2.35, -0.08, 0.0);
      anchorGroup.scale.setScalar(0.96);
      baseReflScale = 1.0;
      reflectionMesh.position.set(2.35, -2.21, 0.0);
      reflectionMesh.scale.setScalar(baseReflScale);
    } else if (aspect >= 1.05) {
      // Laptop / narrow desktop
      anchorGroup.position.set(1.85, -0.06, -0.35);
      anchorGroup.scale.setScalar(0.84);
      baseReflScale = 0.88;
      reflectionMesh.position.set(1.85, -2.21, -0.35);
      reflectionMesh.scale.setScalar(baseReflScale);
    } else {
      // Tablet & mobile: gently centered softly behind lower-right of hero
      anchorGroup.position.set(0.35, -0.55, -1.65);
      anchorGroup.scale.setScalar(0.68);
      baseReflScale = 0.75;
      reflectionMesh.position.set(0.35, -2.21, -1.65);
      reflectionMesh.scale.setScalar(baseReflScale);
    }
  };
  applyLayout(width, height);

  // Subtle GPU-only UnrealBloomPass for luminous violet page edges
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.floor(width * 0.5), Math.floor(height * 0.5)),
        0.13,
        0.28,
        0.78
      );
      composer.addPass(bloomPass);
    } catch {
      composer?.dispose();
      composer = null;
      bloomPass = null;
    }
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const updatePose = (elapsedSec: number, dtSec: number) => {
    const phase = ((elapsedSec % LOOP_DURATION_SEC) / LOOP_DURATION_SEC) * Math.PI * 2;

    // Smooth opening breathing: gradually opens from poised angle to wide cinematic spread
    const openProgress = 0.62 + 0.36 * (0.5 + 0.5 * Math.sin(phase - 0.6));

    // Continuous slow page-turn cadence (2 full staggered waves per 28s cycle)
    const pagePhase = ((elapsedSec / 14.0) % 1 + 1) % 1;

    // Gentle floating vertical motion & occasional shifted rest angles
    const floatY = Math.sin(phase * 2) * 0.14 + Math.cos(phase) * 0.06;
    const settleYaw = Math.sin(phase) * 0.32 + Math.sin(phase * 2 + 0.8) * 0.08;
    const settlePitch = Math.sin(phase * 1 + 0.5) * 0.07 + Math.cos(phase * 3) * 0.025;
    const settleRoll = Math.cos(phase * 1) * 0.055;

    // Frame-rate-independent cursor damping (disabled under prefers-reduced-motion)
    if (!reducedMotion && dtSec > 0) {
      const ease = 1 - Math.exp(-4.0 * Math.min(dtSec, 0.1));
      smoothPointerX += (targetPointerX - smoothPointerX) * ease;
      smoothPointerY += (targetPointerY - smoothPointerY) * ease;
    }

    floatingGroup.position.y = floatY;
    floatingGroup.rotation.set(
      BASE_PITCH_X + settlePitch + smoothPointerY * 0.12,
      BASE_YAW_Y + settleYaw + smoothPointerX * 0.18,
      BASE_ROLL_Z + settleRoll - smoothPointerX * 0.035
    );

    // Subtle reflective glow pulse mirroring floating elevation
    reflectionMat.opacity = 0.24 - floatY * 0.16;
    const reflScale = baseReflScale * (1.0 - floatY * 0.25);
    reflectionMesh.scale.set(reflScale, reflScale, 1);

    // Gentle violet gutter light modulation
    gutterLight.intensity = 0.66 + Math.sin(phase * 2) * 0.12;

    book.update({
      openProgress,
      pagePhase,
      loopTimeSec: elapsedSec,
    });
  };

  const renderFrame = () => {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  // Start at a striking, wide-open cinematic hero frame with a page gracefully mid-turn
  const startOffsetSec = 6.4;
  const startTimeMs = performance.now();
  let lastFrameMs = startTimeMs;
  updatePose(startOffsetSec, 0);
  renderFrame();

  let disposed = false;
  let inViewport = true;
  let frameId = 0;
  let isTimeout = false;

  const cancelScheduled = () => {
    if (!frameId) return;
    if (isTimeout) window.clearTimeout(frameId);
    else cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const canAnimate = () => !reducedMotion && !disposed && inViewport && !document.hidden;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      isTimeout = true;
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || !inViewport) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        isTimeout = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        isTimeout = true;
        frameId = window.setTimeout(cb, 80);
      }
    };
    isTimeout = true;
    frameId = window.setTimeout(poll, 5);
  };

  const tick = () => {
    if (!canAnimate()) {
      frameId = 0;
      return;
    }
    const nowMs = performance.now();
    const dtSec = (nowMs - lastFrameMs) * 0.001;
    lastFrameMs = nowMs;
    const elapsedSec = startOffsetSec + (nowMs - startTimeMs) * 0.001;
    updatePose(elapsedSec, dtSec);
    renderFrame();
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      isTimeout = false;
      frameId = requestAnimationFrame(tick);
    }
  };

  const resumeLoop = () => {
    if (!canAnimate() || frameId) return;
    lastFrameMs = performance.now();
    if (isSoftwareGl) afterDraw(tick);
    else {
      isTimeout = false;
      frameId = requestAnimationFrame(tick);
    }
  };

  if (canAnimate()) {
    resumeLoop();
  }

  // Pause rendering automatically whenever the hero scrolls outside the viewport
  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inViewport = entry.isIntersecting;
        if (!inViewport) {
          cancelScheduled();
        } else {
          resumeLoop();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    targetPointerX = THREE.MathUtils.clamp((e.clientX / w) * 2 - 1, -1, 1);
    targetPointerY = THREE.MathUtils.clamp((e.clientY / h) * 2 - 1, -1, 1);
  };

  const handlePointerLeave = () => {
    targetPointerX = 0;
    targetPointerY = 0;
  };

  if (!reducedMotion) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('pointerleave', handlePointerLeave);
  }

  const handleResize = () => {
    if (disposed) return;
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || Math.min(window.innerHeight * 0.78, 760);
    applyLayout(width, height);
    const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height);
    if (composer) {
      composer.setSize(width, height);
    }
    if (bloomPass) {
      bloomPass.resolution.set(Math.floor(width * 0.5), Math.floor(height * 0.5));
    }
    if (reducedMotion || !inViewport) {
      renderFrame();
    }
  };

  window.addEventListener('resize', handleResize);

  const handleVisibility = () => {
    if (document.hidden) {
      cancelScheduled();
    } else {
      resumeLoop();
    }
  };
  document.addEventListener('visibilitychange', handleVisibility);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelScheduled();
  };
  canvas.addEventListener('webglcontextlost', handleContextLost, false);

  return {
    dispose: () => {
      disposed = true;
      cancelScheduled();
      observer?.disconnect();
      if (!reducedMotion) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('blur', handlePointerLeave);
        document.removeEventListener('pointerleave', handlePointerLeave);
      }
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      book.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      reflectionGeo.dispose();
      reflectionMat.dispose();
      gridHelper.geometry.dispose();
      for (const gm of gridMaterials) gm.dispose();
      envRT.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}

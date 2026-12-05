import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useReducedMotion } from 'motion/react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { MotionSensorState } from '../hooks/useMotionSensor';

export type ThreeFinish = 'obsidian' | 'cobalt' | 'platinum';
export type ThreeCameraPreset = 'orbit' | 'aerial' | 'macro';

interface StackhausThreeCanvasProps {
  theme: 'dark' | 'light';
  sensor: MotionSensorState;
  compact?: boolean;
}

const MODULE_LABELS = [
  'D3.js Engine',
  'Python SEO Crawler',
  'GSAP Choreography',
  'Anime.js Wave Grid',
  'Semantic HTML5',
  'Motion Gyro Sensor',
  'Gemini 7-Lang AI',
  'Admin CMS Core',
];

const _dummyObj = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3(0, 0.25, 0);
const _pointerVec = new THREE.Vector2();

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function StackhausThreeCanvas({
  theme,
  sensor,
  compact = false,
}: StackhausThreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [finish, setFinish] = useState<ThreeFinish>('cobalt');
  const [explode, setExplode] = useState<number>(0.22);
  const [preset, setPreset] = useState<ThreeCameraPreset>('orbit');
  const [hoveredModule, setHoveredModule] = useState<string>('STACKHAUS 3D Core');
  const [hudExpanded, setHudExpanded] = useState(!compact);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    theme,
    finish,
    explode,
    preset,
    sensorX: sensor.x,
    sensorY: sensor.y,
    sensorEnabled: sensor.enabled,
    cameraTransitionActive: false,
  });

  stateRef.current.theme = theme;
  stateRef.current.finish = finish;
  stateRef.current.explode = explode;
  stateRef.current.sensorX = sensor.x;
  stateRef.current.sensorY = sensor.y;
  stateRef.current.sensorEnabled = sensor.enabled;

  const triggerPreset = (nextPreset: ThreeCameraPreset) => {
    setPreset(nextPreset);
    stateRef.current.preset = nextPreset;
    stateRef.current.cameraTransitionActive = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(280, container.clientHeight);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkBg = 0x080b12;
    const lightBg = 0xe9eef6;
    const initialBg = stateRef.current.theme === 'dark' ? darkBg : lightBg;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 1.85, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.25, 0);

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitionActive = false;
    });

    // Studio 3-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.5);
    keyLight.position.set(4.5, 6.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 2.4);
    rimLight.position.set(-4.8, 3.2, -4.5);
    scene.add(rimLight);

    const frontFillLight = new THREE.PointLight(0x93c5fd, 14, 18);
    frontFillLight.position.set(0, 1.4, 4.6);
    scene.add(frontFillLight);

    // Materials library (distinct roughness >= 0.25 delta & metalness pairings)
    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x2a364d,
      metalness: 0.78,
      roughness: 0.38,
    });

    const accentGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.92,
      roughness: 0.22,
    });

    const crystalCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.55 : 1,
      ior: 1.68,
      thickness: 1.4,
      clearcoat: 1.0,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.28,
    });

    // Architectural pedestal + contact shadow grounding
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.6,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.58;
    scene.add(shadowPlane);

    const floorGrid = new THREE.GridHelper(16, 24, 0x3b82f6, 0x334155);
    floorGrid.position.y = -1.6;
    const gridMaterials = Array.isArray(floorGrid.material)
      ? floorGrid.material
      : [floorGrid.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.24;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    });
    scene.add(floorGrid);

    // Composite Multi-Part 3D Monument Assembly (9+ distinct parts)
    const monument = new THREE.Group();
    monument.position.set(0, 0.25, 0);
    scene.add(monument);

    // 1. Base Plinth & Upper Crown (machined chassis)
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.38, 0.24, 8), chassisMat);
    plinth.position.y = -1.71;
    plinth.castShadow = !isSoftwareGl;
    plinth.receiveShadow = true;
    monument.add(plinth);

    // 2. Optical Crystal Core + Inner Precision Cage
    const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), crystalCoreMat);
    crystalCore.castShadow = !isSoftwareGl;
    monument.add(crystalCore);

    const innerLattice = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.84, 1),
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        wireframe: true,
        transparent: true,
        opacity: 0.26,
      })
    );
    monument.add(innerLattice);

    // 3. Lower & Upper Stabilizer Flanges (exploded along Y)
    const upperCap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.14, 8), chassisMat);
    upperCap.position.y = 0.92;
    monument.add(upperCap);

    const lowerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.45, 0.14, 8), chassisMat);
    lowerCap.position.y = -0.92;
    monument.add(lowerCap);

    // 4. Three Concentric Machined Gimbal Rings
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.055, 18, 84), primaryMat);
    const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.042, 16, 72), chassisMat);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.028, 14, 64), accentGoldMat);
    monument.add(ringOuter, ringMid, ringInner);

    // 5. 8 Orbiting Service Module Monoliths via InstancedMesh
    const satelliteGeo = new THREE.BoxGeometry(0.24, 0.42, 0.24);
    const satelliteMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.72,
      roughness: 0.26,
    });
    const satellites = new THREE.InstancedMesh(satelliteGeo, satelliteMat, MODULE_LABELS.length);
    satellites.frustumCulled = false;
    satellites.castShadow = !isSoftwareGl;
    monument.add(satellites);

    // Pre-warm shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    let lastRaycast = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycast < 60) return;
      lastRaycast = now;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      _pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerVec, camera);
      const hits = raycaster.intersectObject(satellites, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        setHoveredModule(MODULE_LABELS[hits[0].instanceId] ?? 'STACKHAUS 3D Core');
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredModule('STACKHAUS 3D Core');
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Mutable animation parameters smoothly damped in render loop
    let curExplode = stateRef.current.explode;
    let curTiltX = 0;
    let curTiltY = 0;
    let appliedTheme = '';
    let appliedFinish: ThreeFinish | '' = '';
    let isVisible = true;
    let frameId = 0;
    let elapsed = 0;
    let lastTickTime = performance.now();

    const syncThemeAndFinish = () => {
      const st = stateRef.current;
      if (st.theme !== appliedTheme) {
        appliedTheme = st.theme;
        const bgHex = st.theme === 'dark' ? darkBg : lightBg;
        (scene.background as THREE.Color).setHex(bgHex);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.setHex(bgHex);
        }
        gridMaterials.forEach((m) => {
          m.opacity = st.theme === 'dark' ? 0.22 : 0.14;
        });
      }

      if (st.finish !== appliedFinish) {
        appliedFinish = st.finish;
        if (st.finish === 'obsidian') {
          primaryMat.color.setHex(0x1e293b);
          primaryMat.roughness = 0.34;
          satelliteMat.color.setHex(0x334155);
          crystalCoreMat.emissive.setHex(0x3b82f6);
        } else if (st.finish === 'platinum') {
          primaryMat.color.setHex(0xd1d5db);
          primaryMat.roughness = 0.16;
          satelliteMat.color.setHex(0x94a3b8);
          crystalCoreMat.emissive.setHex(0x2563eb);
        } else {
          primaryMat.color.setHex(0x1d4ed8);
          primaryMat.roughness = 0.2;
          satelliteMat.color.setHex(0x2563eb);
          crystalCoreMat.emissive.setHex(0x1d4ed8);
        }
      }
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const stepScene = (dt: number) => {
      const st = stateRef.current;
      syncThemeAndFinish();

      curExplode = THREE.MathUtils.damp(curExplode, st.explode, 7, dt);
      const targetSx = st.sensorEnabled ? st.sensorX : 0;
      const targetSy = st.sensorEnabled ? st.sensorY : 0;
      curTiltX = THREE.MathUtils.damp(curTiltX, targetSy * 0.28, 7, dt);
      curTiltY = THREE.MathUtils.damp(curTiltY, targetSx * 0.34, 7, dt);

      if (!prefersReduced) {
        elapsed += dt;
        crystalCore.rotation.y = elapsed * 0.55;
        crystalCore.rotation.x = Math.sin(elapsed * 0.4) * 0.18;
        innerLattice.rotation.y = -elapsed * 0.35;

        ringOuter.rotation.x = Math.PI * 0.34 + Math.sin(elapsed * 0.45) * 0.14 + curTiltX;
        ringOuter.rotation.y = elapsed * 0.28 + curTiltY;

        ringMid.rotation.y = -elapsed * 0.42 + curTiltY * 1.1;
        ringMid.rotation.z = Math.PI * 0.22 + curTiltX * 0.9;

        ringInner.rotation.x = elapsed * 0.62 - curTiltX;
        ringInner.rotation.z = elapsed * 0.36;
      }

      // Exploded cap spacing + ring dilation
      upperCap.position.y = 0.92 + curExplode * 0.52;
      lowerCap.position.y = -0.92 - curExplode * 0.52;
      const ringScale = 1 + curExplode * 0.16;
      ringOuter.scale.setScalar(ringScale);
      ringMid.scale.setScalar(1 + curExplode * 0.1);

      // Update 8 orbiting satellite module pillars
      const orbitRadius = 1.98 + curExplode * 0.65;
      for (let i = 0; i < MODULE_LABELS.length; i += 1) {
        const angle = (i / MODULE_LABELS.length) * Math.PI * 2 + elapsed * 0.26;
        const elevation = Math.sin(elapsed * 1.1 + i * 0.85) * (0.24 + curExplode * 0.22);
        _dummyObj.position.set(
          Math.cos(angle) * orbitRadius,
          elevation,
          Math.sin(angle) * orbitRadius
        );
        _dummyObj.rotation.set(elapsed * 0.4 + i, angle, 0);
        const s = 0.92 + curExplode * 0.18;
        _dummyObj.scale.set(s, s, s);
        _dummyObj.updateMatrix();
        satellites.setMatrixAt(i, _dummyObj.matrix);
      }
      satellites.instanceMatrix.needsUpdate = true;

      // Damped camera preset transitions
      if (st.cameraTransitionActive) {
        if (st.preset === 'aerial') {
          _targetCamPos.set(0.2, 5.4, 3.8);
        } else if (st.preset === 'macro') {
          _targetCamPos.set(2.4, 1.1, 3.6);
        } else {
          _targetCamPos.set(0, 1.85, 6.2);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 6, dt);
        controls.target.lerp(_targetLookAt, Math.min(1, dt * 6));
        if (camera.position.distanceTo(_targetCamPos) < 0.04) {
          st.cameraTransitionActive = false;
        }
      }

      controls.update();
    };

    function tick() {
      if (!isVisible) return;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.004, (now - lastTickTime) / 1000));
      lastTickTime = now;

      stepScene(dt);
      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          lastTickTime = performance.now();
          if (prefersReduced) {
            stepScene(0.016);
            renderer.render(scene, camera);
          } else if (!frameId) {
            tick();
          }
        } else {
          window.cancelAnimationFrame(frameId);
          window.clearTimeout(frameId);
          frameId = 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    stepScene(0.016);
    renderer.render(scene, camera);
    if (!prefersReduced) {
      tick();
    }

    return () => {
      isVisible = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReduced]);

  if (webglUnavailable) {
    return (
      <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-xl border border-black/10 dark:border-white/15 bg-slate-100 dark:bg-[#0D1119] p-8 text-center">
        <p className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
          STACKHAUS 3D Geometry Studio
        </p>
        <p className="mt-2 max-w-sm text-xs text-[#475569] dark:text-slate-400">
          Interactive WebGL 3D view is unavailable on this browser context. All D3.js and motion features remain active.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-black/12 dark:border-white/15 bg-[#E9EEF6] dark:bg-[#080B12] ${
        compact ? 'h-[360px] sm:h-[420px] lg:h-[460px]' : 'h-[430px] sm:h-[500px]'
      }`}
    >
      {/* Isolated empty WebGL canvas container */}
      <div ref={mountRef} className="h-full w-full" aria-label="Interactive Three.js 3D architectural assembly" />

      {/* Minimal Top-Left Node Inspector Readout (never obscures 3D center) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg border border-black/10 dark:border-white/15 bg-white/85 dark:bg-[#0B0E16]/85 px-3 py-1.5 text-xs font-mono text-[#0B0D12] dark:text-slate-200">
        {hoveredModule} · Drag to Orbit
      </div>

      {/* Top-Right Compact HUD Toggle */}
      <button
        type="button"
        onClick={() => setHudExpanded((v) => !v)}
        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-lg border border-black/12 dark:border-white/15 bg-white/90 dark:bg-[#0B0E16]/90 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#0B0D12] dark:text-slate-200 transition-colors hover:bg-white dark:hover:bg-[#141A28]"
      >
        {hudExpanded ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
        <span>{hudExpanded ? 'Hide 3D Controls' : '3D Controls'}</span>
      </button>

      {/* Unified Collapsible Bottom Control Dock (Zero Center Occlusion, Zero backdrop-blur) */}
      {hudExpanded && (
        <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-2xl rounded-xl border border-black/12 dark:border-white/15 bg-white/92 dark:bg-[#0B0E16]/92 px-3.5 py-2.5 text-xs text-[#0B0D12] dark:text-slate-200 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Explode Layer Slider */}
            <label className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-[#475569] dark:text-slate-400">Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                className="h-1.5 w-20 accent-[#2563EB] cursor-pointer"
                aria-label="Explode 3D layers"
              />
            </label>

            {/* Material Finishes */}
            <div className="flex items-center gap-1 rounded-md border border-black/10 dark:border-white/10 bg-[#F1F5F9] dark:bg-[#121724] p-0.5">
              {(['cobalt', 'obsidian', 'platinum'] as ThreeFinish[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFinish(f)}
                  className={`rounded px-2 py-1 font-mono text-[11px] capitalize transition-colors whitespace-nowrap shrink-0 ${
                    finish === f
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Camera Presets */}
            <div className="flex items-center gap-1 rounded-md border border-black/10 dark:border-white/10 bg-[#F1F5F9] dark:bg-[#121724] p-0.5">
              {(['orbit', 'aerial', 'macro'] as ThreeCameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => triggerPreset(p)}
                  className={`rounded px-2 py-1 font-mono text-[11px] capitalize transition-colors whitespace-nowrap shrink-0 ${
                    preset === p
                      ? 'bg-[#0B0D12] dark:bg-white text-white dark:text-[#0B0D12]'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setExplode(0.22);
                setFinish('cobalt');
                triggerPreset('orbit');
              }}
              aria-label="Reset 3D view"
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
              title="Reset 3D scene"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

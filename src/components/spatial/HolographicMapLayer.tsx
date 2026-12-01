import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Hospital } from '../../data/hospitals';
import { RotateCcw, Eye, Sparkles } from 'lucide-react';

interface HolographicMapLayerProps {
  hospitals: Hospital[];
  visibleIds?: string[];
  activeHospital: Hospital;
  onSelectHospitalId: (id: string) => void;
  vrParallaxEnabled: boolean;
  metaverseArcsEnabled: boolean;
  hideCornerLabel?: boolean;
  onWebglUnavailable?: () => void;
}

const MAP_WIDTH = 16;
const MAP_HEIGHT = 9;

// Pre-allocated scratch helpers outside render loop (Zero GC)
const _projVec = new THREE.Vector3();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const REGION_COLORS: Record<string, number> = {
  'North America': 0x14b8a6,
  Europe: 0x38bdf8,
  Asia: 0xf59e0b,
  'Middle East': 0xa855f7,
  Oceania: 0x10b981,
};

function mapCoordToWorld(mapX: number, mapY: number, y = 0): THREE.Vector3 {
  const x = (mapX / 100 - 0.5) * MAP_WIDTH;
  const z = (mapY / 100 - 0.5) * MAP_HEIGHT;
  return new THREE.Vector3(x, y, z);
}

/**
 * Draws the exact stylized cartoon continents from CartoonWorldMap onto a 2048x1152 holographic canvas texture.
 */
function createCartoonHoloMapTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 2048;
  const h = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep cyber-teal holographic ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#072235');
  oceanGrad.addColorStop(0.5, '#092d44');
  oceanGrad.addColorStop(1, '#061a2b');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle holographic dot matrix & grid
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.14)';
  ctx.lineWidth = 1.5;
  const stepX = w / 24;
  const stepY = h / 14;
  for (let x = 0; x <= w; x += stepX) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += stepY) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Scale SVG 1000x560 coordinates to 2048x1152
  ctx.save();
  ctx.scale(w / 1000, h / 560);

  // Stylized latitude wave curves matching the cartoon map
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([6, 6]);
  [100, 200, 300, 420].forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.quadraticCurveTo(500, ly + (ly === 300 ? 20 : -20), 1000, ly);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  const continentPaths: Array<{ d: string; fill: string; stroke: string }> = [
    {
      d: 'M 120 70 Q 220 50 310 90 T 330 180 Q 270 230 200 240 T 140 180 Z',
      fill: 'rgba(20, 184, 166, 0.34)',
      stroke: '#5eead4',
    },
    {
      d: 'M 240 280 Q 320 280 340 370 T 280 480 Q 230 450 220 370 Z',
      fill: 'rgba(16, 185, 129, 0.28)',
      stroke: '#6ee7b7',
    },
    {
      d: 'M 450 90 Q 540 80 570 130 T 520 200 Q 460 210 440 160 Z',
      fill: 'rgba(56, 189, 248, 0.32)',
      stroke: '#7dd3fc',
    },
    {
      d: 'M 460 210 Q 560 200 580 290 T 540 420 Q 480 440 450 330 Z',
      fill: 'rgba(20, 184, 166, 0.24)',
      stroke: '#5eead4',
    },
    {
      d: 'M 570 80 Q 750 60 880 110 T 890 240 Q 820 290 680 280 T 560 170 Z',
      fill: 'rgba(20, 184, 166, 0.36)',
      stroke: '#5eead4',
    },
    {
      d: 'M 850 180 Q 880 190 870 240 T 835 220 Z',
      fill: 'rgba(45, 212, 191, 0.42)',
      stroke: '#99f6e4',
    },
    {
      d: 'M 800 380 Q 910 370 920 440 T 840 490 Q 780 460 790 410 Z',
      fill: 'rgba(16, 185, 129, 0.34)',
      stroke: '#6ee7b7',
    },
  ];

  continentPaths.forEach(({ d, fill, stroke }) => {
    const p = new Path2D(d);
    ctx.fillStyle = fill;
    ctx.fill(p);
    ctx.lineWidth = 3;
    ctx.strokeStyle = stroke;
    ctx.stroke(p);
  });

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export const HolographicMapLayer: React.FC<HolographicMapLayerProps> = ({
  hospitals,
  visibleIds,
  activeHospital,
  onSelectHospitalId,
  vrParallaxEnabled,
  metaverseArcsEnabled,
  hideCornerLabel = false,
  onWebglUnavailable,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pinElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const stateRef = useRef({
    activeHospitalId: activeHospital.id,
    visibleIdSet: new Set<string>(visibleIds ?? hospitals.map((h) => h.id)),
    hoveredId: null as string | null,
    vrParallaxEnabled,
    metaverseArcsEnabled,
    pointerNdc: { x: 0, y: 0 },
    resetTrigger: 0,
  });

  const callbacksRef = useRef({
    onSelectHospitalId,
    setHoveredId,
    onWebglUnavailable,
  });

  useEffect(() => {
    callbacksRef.current = { onSelectHospitalId, setHoveredId, onWebglUnavailable };
  }, [onSelectHospitalId, onWebglUnavailable]);

  useEffect(() => {
    stateRef.current.activeHospitalId = activeHospital.id;
    stateRef.current.visibleIdSet = new Set<string>(visibleIds ?? hospitals.map((h) => h.id));
    stateRef.current.vrParallaxEnabled = vrParallaxEnabled;
    stateRef.current.metaverseArcsEnabled = metaverseArcsEnabled;
  }, [activeHospital.id, visibleIds, hospitals, vrParallaxEnabled, metaverseArcsEnabled]);

  const handleResetTilt = useCallback(() => {
    stateRef.current.resetTrigger += 1;
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onWebglUnavailable?.();
      return;
    }

    const width = mount.clientWidth || 840;
    const height = mount.clientHeight || 472;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      callbacksRef.current.onWebglUnavailable?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040d18);
    const sceneFog = new THREE.FogExp2(0x040d18, 0.022);
    scene.fog = sceneFog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0, 10.6, 11.4);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.25, 0);
    controls.minDistance = 8.5;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.43; // Keep tabletop perspective grounded
    controls.enablePan = true;

    // Three-point + Hemisphere lighting
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
    keyLight.position.set(8, 15, 9);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 40;
      const d = 11;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.85);
    rimLight.position.set(-10, 6, -10);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. 3D Tabletop Holographic Map Board (Composite multi-part plinth)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const mapTex = createCartoonHoloMapTexture(maxAnisotropy);
    disposables.push(mapTex);

    const mapBoardGroup = new THREE.Group();
    scene.add(mapBoardGroup);

    const surfaceGeo = new THREE.PlaneGeometry(MAP_WIDTH, MAP_HEIGHT);
    const surfaceMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      roughness: 0.35,
      metalness: 0.25,
    });
    const surfaceMesh = new THREE.Mesh(surfaceGeo, surfaceMat);
    surfaceMesh.rotation.x = -Math.PI / 2;
    surfaceMesh.position.y = 0.01;
    surfaceMesh.receiveShadow = !isSoftwareGl;
    mapBoardGroup.add(surfaceMesh);

    const chassisGeo = new THREE.BoxGeometry(MAP_WIDTH + 0.55, 0.36, MAP_HEIGHT + 0.55);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.28,
      metalness: 0.85,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.position.y = -0.18;
    mapBoardGroup.add(chassisMesh);

    // Glowing holographic perimeter frame
    const frameEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(MAP_WIDTH + 0.58, 0.38, MAP_HEIGHT + 0.58));
    const frameMat = new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.65 });
    const frameLines = new THREE.LineSegments(frameEdges, frameMat);
    frameLines.position.y = -0.18;
    mapBoardGroup.add(frameLines);
    disposables.push(surfaceGeo, surfaceMat, chassisGeo, chassisMat, frameEdges, frameMat);

    // Subtle spatial halo plane beneath table
    const shadowFloorGeo = new THREE.PlaneGeometry(42, 32);
    const shadowFloorMat = new THREE.MeshStandardMaterial({
      color: 0x030811,
      roughness: 0.85,
      metalness: 0.15,
    });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.4;
    scene.add(shadowFloor);
    disposables.push(shadowFloorGeo, shadowFloorMat);

    // 2. 3D Volumetric Hospital Towers & Metaverse Beacons
    const clickableMeshes: THREE.Object3D[] = [];
    const nodeEntries: Array<{
      hospital: Hospital;
      nodeGroup: THREE.Group;
      apexWorld: THREE.Vector3;
      ring: THREE.Mesh;
      crystal: THREE.Mesh;
      beam: THREE.Mesh;
      basePos: THREE.Vector3;
      colorHex: number;
    }> = [];

    const padGeo = new THREE.CylinderGeometry(0.26, 0.32, 0.06, 20);
    const ringGeo = new THREE.TorusGeometry(0.32, 0.022, 10, 28);
    const crystalGeo = new THREE.OctahedronGeometry(0.16, 0);
    const hitGeo = new THREE.CylinderGeometry(0.45, 0.45, 2.2, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(padGeo, ringGeo, crystalGeo, hitGeo, hitMat);

    const worldPositionsById: Record<string, THREE.Vector3> = {};

    hospitals.forEach((h) => {
      const basePos = mapCoordToWorld(h.coordinates.mapX, h.coordinates.mapY, 0.02);
      worldPositionsById[h.id] = basePos.clone();

      // Tower height encodes clinical epigenetic reversal magnitude (-2.9 .. -5.1)
      const mag = Math.abs(h.metrics.bioAgeDeltaAvg);
      const beamHeight = 0.7 + (mag - 2.5) * 0.38;
      const colorHex = REGION_COLORS[h.region] ?? 0x14b8a6;

      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(basePos);
      scene.add(nodeGroup);

      const padMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.82,
        roughness: 0.2,
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.y = 0.03;
      nodeGroup.add(pad);

      const ringMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.8,
        roughness: 0.25,
        metalness: 0.65,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.08;
      nodeGroup.add(ring);

      const beamGeo = new THREE.CylinderGeometry(0.045, 0.14, beamHeight, 14);
      const beamMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.72,
        roughness: 0.2,
        metalness: 0.3,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = beamHeight / 2 + 0.04;
      beam.castShadow = !isSoftwareGl;
      nodeGroup.add(beam);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: colorHex,
        emissiveIntensity: 1.0,
        roughness: 0.12,
        metalness: 0.88,
      });
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.y = beamHeight + 0.28;
      nodeGroup.add(crystal);

      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.position.y = 1.0;
      hitProxy.userData = { hospitalId: h.id };
      hitProxy.layers.enable(1);
      nodeGroup.add(hitProxy);
      clickableMeshes.push(hitProxy);

      const apexWorld = new THREE.Vector3(basePos.x, basePos.y + beamHeight + 0.55, basePos.z);
      nodeEntries.push({
        hospital: h,
        nodeGroup,
        apexWorld,
        ring,
        crystal,
        beam,
        basePos,
        colorHex,
      });

      disposables.push(padMat, ringMat, beamGeo, beamMat, crystalMat);
    });

    // 3. 3D Parabolic Metaverse Data Corridors + Flowing Packets
    const arcGroup = new THREE.Group();
    scene.add(arcGroup);

    const corridorPairs: Array<[string, string]> = [
      ['mayo-clinic', 'harvard-glenn'],
      ['harvard-glenn', 'crick-london'],
      ['crick-london', 'clinique-la-prairie'],
      ['clinique-la-prairie', 'charite-berlin'],
      ['charite-berlin', 'sheba-tel-aviv'],
      ['sheba-tel-aviv', 'pumc-cas'],
      ['pumc-cas', 'tokyo-u-hospital'],
      ['pumc-cas', 'nuhs-singapore'],
      ['nuhs-singapore', 'monash-melbourne'],
      ['buck-institute', 'tokyo-u-hospital'],
    ];

    const arcCurves: THREE.CatmullRomCurve3[] = [];
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
    });
    disposables.push(arcMat);

    corridorPairs.forEach(([idA, idB]) => {
      const pA = worldPositionsById[idA];
      const pB = worldPositionsById[idB];
      if (!pA || !pB) return;

      const dist = pA.distanceTo(pB);
      const lift = Math.min(2.8, Math.max(0.95, dist * 0.28));
      const mid = new THREE.Vector3().lerpVectors(pA, pB, 0.5);
      mid.y += lift;

      const curve = new THREE.CatmullRomCurve3([
        pA.clone().setY(0.18),
        mid,
        pB.clone().setY(0.18),
      ]);
      arcCurves.push(curve);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.022, 6, false);
      const tube = new THREE.Mesh(tubeGeo, arcMat);
      arcGroup.add(tube);
      disposables.push(tubeGeo);
    });

    const packetGeo = new THREE.SphereGeometry(0.065, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x99f6e4 });
    const packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, Math.max(1, arcCurves.length));
    packetMesh.frustumCulled = false;
    arcGroup.add(packetMesh);
    disposables.push(packetGeo, packetMat);

    // Ambient floating metaverse holographic motes
    const moteCount = 90;
    const moteGeo = new THREE.OctahedronGeometry(0.045, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.55 });
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteMesh.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, () => ({
      x: (Math.random() - 0.5) * MAP_WIDTH,
      y: 0.4 + Math.random() * 2.8,
      z: (Math.random() - 0.5) * MAP_HEIGHT,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.7,
    }));
    scene.add(moteMesh);
    disposables.push(moteGeo, moteMat);

    // 4. Pointer Raycasting & VR Parallax Tracking
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHover = 0;

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      mouse.set(nx, ny);
      stateRef.current.pointerNdc.x = nx;
      stateRef.current.pointerNdc.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateMouse(e.clientX, e.clientY);
      const now = performance.now();
      if (now - lastHover < 50) return;
      lastHover = now;

      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.hospitalId as string) : null;
      if (hitId !== stateRef.current.hoveredId) {
        stateRef.current.hoveredId = hitId;
        callbacksRef.current.setHoveredId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.hospitalId as string;
        if (id) callbacksRef.current.onSelectHospitalId(id);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 840;
      const h = mount.clientHeight || 472;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    // 5. Render Loop with Software-WebGL guard + Direct 3D-to-DOM Pin Projection
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastResetCount = stateRef.current.resetTrigger;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Reset camera view on button click
      if (st.resetTrigger !== lastResetCount) {
        lastResetCount = st.resetTrigger;
        camera.position.copy(defaultCamPos);
        controls.target.set(0, 0.25, 0);
      }

      // Toggle holographic data bridges
      arcGroup.visible = st.metaverseArcsEnabled;

      if (st.metaverseArcsEnabled && arcCurves.length > 0) {
        for (let i = 0; i < arcCurves.length; i++) {
          const t = (elapsed * 0.28 + i * 0.19) % 1;
          arcCurves[i].getPointAt(t, _vecA);
          _dummy.position.copy(_vecA);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          packetMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

      // Animate floating motes
      for (let i = 0; i < moteCount; i++) {
        const m = moteSeeds[i];
        _dummy.position.set(m.x, m.y + Math.sin(elapsed * m.speed + m.phase) * 0.22, m.z);
        _dummy.rotation.set(elapsed * 0.5, m.phase, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        moteMesh.setMatrixAt(i, _dummy.matrix);
      }
      moteMesh.instanceMatrix.needsUpdate = true;

      // Subtle VR Spatial Parallax offset driven by pointer movement
      if (st.vrParallaxEnabled) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          camera.position.x + st.pointerNdc.x * 0.06,
          4,
          dt
        );
      }

      controls.update();

      // Update 3D beacon visuals & project their 3D summits directly to DOM pins
      const viewW = mount.clientWidth || width;
      const viewH = mount.clientHeight || height;

      nodeEntries.forEach((entry) => {
        const isVisible = st.visibleIdSet.has(entry.hospital.id);
        entry.nodeGroup.visible = isVisible;

        const isSel = entry.hospital.id === st.activeHospitalId;
        const isHov = entry.hospital.id === st.hoveredId;

        const targetScale = isSel ? 1.42 : isHov ? 1.2 : 1.0;
        entry.crystal.scale.setScalar(THREE.MathUtils.damp(entry.crystal.scale.x, targetScale, 8, dt));
        entry.crystal.rotation.y += dt * (isSel ? 2.5 : 1.0);
        entry.ring.scale.setScalar(isSel ? 1.35 + Math.sin(elapsed * 3) * 0.08 : 1.0);

        const crystalMat = entry.crystal.material as THREE.MeshStandardMaterial;
        crystalMat.emissiveIntensity = isSel ? 1.9 : isHov ? 1.4 : 0.9;

        const pinEl = pinElsRef.current[entry.hospital.id];
        if (pinEl) {
          _projVec.copy(entry.apexWorld).project(camera);
          if (!isVisible || _projVec.z > 1) {
            pinEl.style.opacity = '0';
            pinEl.style.pointerEvents = 'none';
          } else {
            const screenX = ((_projVec.x + 1) / 2) * viewW;
            const screenY = ((-_projVec.y + 1) / 2) * viewH;
            const depthOrder = Math.round((1 - _projVec.z) * 1000);
            pinEl.style.opacity = '1';
            pinEl.style.pointerEvents = 'auto';
            pinEl.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -100%)`;
            pinEl.style.zIndex = String(isSel ? 2000 : depthOrder);
          }
        }
      });

      renderer.render(scene, camera);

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
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [hospitals]);

  return (
    <div className="relative w-full aspect-[16/9] min-h-[380px] sm:min-h-[460px] rounded-xl overflow-hidden bg-slate-950 border border-teal-800/50 shadow-inner select-none">
      {/* Isolated WebGL 3D Hologram Canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* 3D-Projected Interactive Hospital Pins (Synchronized at Camera Summit Coordinates) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {hospitals.map((hospital) => {
          const isSelected = activeHospital.id === hospital.id;
          const isHovered = hoveredId === hospital.id;

          return (
            <button
              key={hospital.id}
              ref={(el) => {
                pinElsRef.current[hospital.id] = el;
              }}
              type="button"
              onClick={() => onSelectHospitalId(hospital.id)}
              onMouseEnter={() => setHoveredId(hospital.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{ top: 0, left: 0 }}
              className={`cursor-pointer absolute flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-left transition-colors shadow-lg ${
                isSelected
                  ? 'bg-teal-600 text-white border-teal-300 ring-2 ring-teal-300/60'
                  : isHovered
                  ? 'bg-slate-900 text-cyan-200 border-cyan-400'
                  : 'bg-slate-950/90 text-slate-100 border-teal-700/70 hover:border-cyan-400'
              }`}
            >
              <span className="text-xs shrink-0" aria-hidden="true">
                🏥
              </span>
              <div className="leading-tight">
                <span className="text-[11px] font-bold block whitespace-nowrap">
                  {hospital.city.split(' ')[0]}
                </span>
                <span
                  className={`text-[9px] font-mono tabular-nums font-semibold block ${
                    isSelected ? 'text-teal-100' : 'text-emerald-400'
                  }`}
                >
                  {hospital.metrics.bioAgeDeltaAvg} 岁
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subtle Corner HUD Actions (Solid alpha, no backdrop-blur over WebGL) */}
      {!hideCornerLabel && (
        <div className="absolute top-3 left-3 z-30 pointer-events-none">
          <div className="bg-slate-950/88 border border-teal-800/70 rounded-lg px-2.5 py-1 text-[11px] text-teal-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>WebGL 三维全息地图图层 · 按住左键 3D 旋转俯仰 / 滚轮缩放</span>
          </div>
        </div>
      )}

      <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5">
        <span className="hidden sm:inline-flex items-center gap-1 bg-slate-950/88 border border-slate-800 rounded-lg px-2 py-1 text-[10px] text-slate-300 font-mono">
          <Eye className="w-3 h-3 text-cyan-400" />
          {vrParallaxEnabled ? 'VR 空间视差: 开' : 'VR 空间视差: 关'}
        </span>
        <button
          type="button"
          onClick={handleResetTilt}
          className="cursor-pointer p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-700 text-slate-200 transition-colors"
          title="重置全息地图 3D 视角"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

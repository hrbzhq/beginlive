import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Hospital } from '../../data/hospitals';
import {
  latLngToVector3,
  getSunDirectionFromUtcHours,
  formatLocalSolarTime,
  createEarthProceduralTexture,
  createMetaverseFloorTexture,
} from './earthProceduralTexture';
import {
  Globe2,
  Orbit,
  Glasses,
  Clock,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  RotateCcw,
  Navigation,
  Eye,
  Layers,
  Building2,
  Calendar,
  Pause,
  Play,
} from 'lucide-react';

export type SpatialMode = 'world-mirror' | 'metaverse' | 'virtual-display';
export type VirtualOpticalMode = 'spatial-parallax' | 'stereo-vr' | 'holo-xray';

interface LongevitySpatialCanvasProps {
  mode: SpatialMode;
  hospitals: Hospital[];
  activeHospital: Hospital;
  onSelectHospitalId: (id: string) => void;
  onInspectHospital: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
}

// Reusable scratch math objects allocated once outside animation loops (Zero GC)
const _up = new THREE.Vector3(0, 1, 0);
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const REGION_COLOR_HEX: Record<string, number> = {
  'North America': 0x14b8a6, // Teal
  Europe: 0x38bdf8,          // Sky
  Asia: 0xf59e0b,            // Amber
  'Middle East': 0xa855f7,   // Violet
  Oceania: 0x10b981,         // Emerald
};

function getCurrentUtcHours(): number {
  const now = new Date();
  return now.getUTCHours() + now.getUTCMinutes() / 60;
}

export const LongevitySpatialCanvas: React.FC<LongevitySpatialCanvasProps> = ({
  mode,
  hospitals,
  activeHospital,
  onSelectHospitalId,
  onInspectHospital,
  onBookHospital,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Interactive Spatial State
  const [utcHours, setUtcHours] = useState<number>(() => getCurrentUtcHours());
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [virtualOpticalMode, setVirtualOpticalMode] = useState<VirtualOpticalMode>('stereo-vr');
  const [virtualHostScene, setVirtualHostScene] = useState<'world-mirror' | 'metaverse'>('world-mirror');
  const [ipdMm, setIpdMm] = useState<number>(64);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoveredHospitalId, setHoveredHospitalId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [metaverseSector, setMetaverseSector] = useState<string>('All');

  // Determine effective 3D world shown inside WebGL
  const effectiveScene: 'world-mirror' | 'metaverse' =
    mode === 'virtual-display' ? virtualHostScene : mode;

  // Refs synced to animation loop without tearing down WebGL renderer
  const stateRef = useRef({
    mode,
    effectiveScene,
    virtualOpticalMode,
    ipdMm,
    utcHours,
    autoSpin,
    activeHospitalId: activeHospital.id,
    hoveredHospitalId: null as string | null,
    pointerNdc: { x: 0, y: 0 },
    cameraTransition: {
      active: false,
      targetPos: new THREE.Vector3(0, 3.2, 10.5),
      targetLook: new THREE.Vector3(0, 0, 0),
    },
  });

  const callbacksRef = useRef({
    onSelectHospitalId,
    setHoveredHospitalId,
  });

  useEffect(() => {
    callbacksRef.current = { onSelectHospitalId, setHoveredHospitalId };
  }, [onSelectHospitalId]);

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.effectiveScene = effectiveScene;
    stateRef.current.virtualOpticalMode = virtualOpticalMode;
    stateRef.current.ipdMm = ipdMm;
    stateRef.current.utcHours = utcHours;
    stateRef.current.autoSpin = autoSpin;
    stateRef.current.activeHospitalId = activeHospital.id;
  }, [mode, effectiveScene, virtualOpticalMode, ipdMm, utcHours, autoSpin, activeHospital.id]);

  // Smoothly focus camera on a hospital when clicked from UI or quick-jump
  const focusCameraOnHospital = useCallback(
    (hospital: Hospital, targetScene: 'world-mirror' | 'metaverse') => {
      const idx = hospitals.findIndex((h) => h.id === hospital.id);
      if (idx === -1) return;

      if (targetScene === 'world-mirror') {
        const normal = latLngToVector3(hospital.coordinates.lat, hospital.coordinates.lng, 1).normalize();
        _desiredCamPos.copy(normal).multiplyScalar(9.8);
        _desiredCamPos.y += 1.1;
        stateRef.current.cameraTransition.targetPos.copy(_desiredCamPos);
        stateRef.current.cameraTransition.targetLook.set(0, 0, 0);
        stateRef.current.cameraTransition.active = true;
      } else {
        const angle = (idx / hospitals.length) * Math.PI * 2;
        const radius = 11.8;
        const px = Math.cos(angle) * radius;
        const pz = Math.sin(angle) * radius;
        // Look at pavilion from slightly inward toward the plaza
        const inwardX = Math.cos(angle) * (radius - 6.8);
        const inwardZ = Math.sin(angle) * (radius - 6.8);
        stateRef.current.cameraTransition.targetPos.set(inwardX, 4.4, inwardZ);
        stateRef.current.cameraTransition.targetLook.set(px, 1.4, pz);
        stateRef.current.cameraTransition.active = true;
      }
    },
    [hospitals]
  );

  // Trigger camera glide when switching modes or clicking a hospital outside
  useEffect(() => {
    if (effectiveScene === 'world-mirror') {
      focusCameraOnHospital(activeHospital, 'world-mirror');
    } else {
      stateRef.current.cameraTransition.targetPos.set(0, 12.5, 22);
      stateRef.current.cameraTransition.targetLook.set(0, 1.2, 0);
      stateRef.current.cameraTransition.active = true;
    }
  }, [mode, effectiveScene]);

  const handleResetView = useCallback(() => {
    if (effectiveScene === 'world-mirror') {
      focusCameraOnHospital(activeHospital, 'world-mirror');
    } else {
      stateRef.current.cameraTransition.targetPos.set(0, 12.5, 22);
      stateRef.current.cameraTransition.targetLook.set(0, 1.2, 0);
      stateRef.current.cameraTransition.active = true;
    }
  }, [effectiveScene, activeHospital, focusCameraOnHospital]);

  const handleSectorJump = useCallback(
    (region: string) => {
      setMetaverseSector(region);
      if (region === 'All') {
        stateRef.current.cameraTransition.targetPos.set(0, 13.5, 23);
        stateRef.current.cameraTransition.targetLook.set(0, 1.2, 0);
        stateRef.current.cameraTransition.active = true;
        return;
      }
      const match = hospitals.find((h) => h.region === region);
      if (match) {
        onSelectHospitalId(match.id);
        focusCameraOnHospital(match, 'metaverse');
      }
    },
    [hospitals, onSelectHospitalId, focusCameraOnHospital]
  );

  // Primary WebGL / Three.js lifecycle
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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
      setWebglError(true);
      return;
    }

    const width = mount.clientWidth || 900;
    const height = mount.clientHeight || 520;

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
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // 2. Scene, Environment, Fog & Cameras
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040b14);
    const sceneFog = new THREE.FogExp2(0x040b14, 0.013);
    scene.fog = sceneFog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 160);
    camera.position.set(0, 3.5, 11);

    const stereoCamera = new THREE.StereoCamera();
    stereoCamera.aspect = 0.5;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI * 0.88;

    const cancelTransitionOnStart = () => {
      stateRef.current.cameraTransition.active = false;
    };
    controls.addEventListener('start', cancelTransitionOnStart);

    // 3. Three-point + Hemisphere Studio Lighting + Solar Key Light
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    sunLight.position.set(12, 8, 10);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 60;
      const d = 18;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.9);
    rimLight.position.set(-10, -4, -12);
    scene.add(rimLight);

    // Track disposable resources for clean teardown
    const disposables: Array<{ dispose: () => void }> = [];
    const clickableMeshes: THREE.Object3D[] = [];
    const beaconVisuals: Map<
      string,
      { spire: THREE.Mesh; ring: THREE.Mesh; head: THREE.Mesh; baseColor: number }
    > = new Map();

    // =========================================================
    // 4. WORLD MIRROR GROUP (3D Digital Twin Globe)
    // =========================================================
    const worldMirrorGroup = new THREE.Group();
    scene.add(worldMirrorGroup);

    const earthRadius = 4.2;
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const earthTextures = createEarthProceduralTexture(maxAnisotropy);
    disposables.push(earthTextures.map, earthTextures.emissiveMap);

    const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTextures.map,
      emissiveMap: earthTextures.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.9,
      roughness: 0.62,
      metalness: 0.14,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.receiveShadow = !isSoftwareGl;
    worldMirrorGroup.add(earthMesh);
    disposables.push(earthGeo, earthMat);

    // Atmosphere Fresnel Rim Halo
    const atmoGeo = new THREE.SphereGeometry(earthRadius * 1.045, 48, 36);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    worldMirrorGroup.add(atmoMesh);
    disposables.push(atmoGeo, atmoMat);

    // Orbital telemetry rings around Earth
    const orbitRingGeo = new THREE.TorusGeometry(earthRadius * 1.24, 0.014, 12, 96);
    const orbitRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.85,
      transparent: true,
      opacity: 0.6,
    });
    const orbitRingA = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRingA.rotation.x = Math.PI * 0.42;
    orbitRingA.rotation.y = Math.PI * 0.1;
    worldMirrorGroup.add(orbitRingA);

    const orbitRingB = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRingB.rotation.x = -Math.PI * 0.35;
    orbitRingB.rotation.z = Math.PI * 0.25;
    worldMirrorGroup.add(orbitRingB);
    disposables.push(orbitRingGeo, orbitRingMat);

    // Hospital Beacons positioned accurately at lat/lng
    const padGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.04, 20);
    const collarGeo = new THREE.TorusGeometry(0.18, 0.02, 10, 24);
    const spireGeo = new THREE.CylinderGeometry(0.025, 0.055, 0.65, 12);
    const headGeo = new THREE.OctahedronGeometry(0.11, 0);
    const proxySphereGeo = new THREE.SphereGeometry(0.32, 10, 10);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(padGeo, collarGeo, spireGeo, headGeo, proxySphereGeo, proxyMat);

    const hospitalSurfacePositions: THREE.Vector3[] = [];

    hospitals.forEach((h) => {
      const surfacePos = latLngToVector3(h.coordinates.lat, h.coordinates.lng, earthRadius);
      hospitalSurfacePositions.push(surfacePos.clone());
      const normal = surfacePos.clone().normalize();

      const beaconGroup = new THREE.Group();
      beaconGroup.position.copy(surfacePos);
      beaconGroup.quaternion.setFromUnitVectors(_up, normal);

      const accentColor = REGION_COLOR_HEX[h.region] ?? 0x14b8a6;

      const padMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.75,
        roughness: 0.28,
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.y = 0.02;
      beaconGroup.add(pad);

      const ringMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.6,
      });
      const ring = new THREE.Mesh(collarGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.045;
      beaconGroup.add(ring);

      const spireMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.55,
        roughness: 0.35,
        metalness: 0.4,
        transparent: true,
        opacity: 0.88,
      });
      const spire = new THREE.Mesh(spireGeo, spireMat);
      spire.position.y = 0.35;
      beaconGroup.add(spire);

      const headMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: accentColor,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.85,
      });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 0.78;
      beaconGroup.add(head);

      // Click proxy
      const hitProxy = new THREE.Mesh(proxySphereGeo, proxyMat);
      hitProxy.position.y = 0.38;
      hitProxy.userData = { hospitalId: h.id, sceneScope: 'world-mirror' };
      hitProxy.layers.enable(1);
      beaconGroup.add(hitProxy);
      clickableMeshes.push(hitProxy);

      beaconVisuals.set(`wm:${h.id}`, { spire, ring, head, baseColor: accentColor });
      disposables.push(padMat, ringMat, spireMat, headMat);
      worldMirrorGroup.add(beaconGroup);
    });

    // Great-Circle Multi-Center Research Corridors + Flowing Packets
    const arcPairs: Array<[number, number]> = [
      [0, 1], [1, 3], [0, 2], [3, 4], [3, 9], [4, 8], [8, 6], [6, 5], [6, 7], [7, 10 - 1], [2, 5],
    ];
    const arcCurves: THREE.CatmullRomCurve3[] = [];
    const arcTubeMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.35,
    });
    disposables.push(arcTubeMat);

    arcPairs.forEach(([aIdx, bIdx]) => {
      const pA = hospitalSurfacePositions[aIdx];
      const pB = hospitalSurfacePositions[bIdx];
      if (!pA || !pB) return;

      const pts: THREE.Vector3[] = [];
      const segments = 24;
      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        const interp = new THREE.Vector3().lerpVectors(pA, pB, t).normalize();
        const arcLift = Math.sin(t * Math.PI) * 1.15;
        interp.multiplyScalar(earthRadius + 0.08 + arcLift);
        pts.push(interp);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      arcCurves.push(curve);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.016, 6, false);
      const tube = new THREE.Mesh(tubeGeo, arcTubeMat);
      worldMirrorGroup.add(tube);
      disposables.push(tubeGeo);
    });

    // Instanced data packets moving along great-circle arcs
    const packetGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const packetCount = arcCurves.length * 2;
    const packetInstances = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetInstances.frustumCulled = false;
    worldMirrorGroup.add(packetInstances);
    disposables.push(packetGeo, packetMat);

    // Background starfield
    const starCount = 480;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 34 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.14, transparent: true, opacity: 0.75 });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
    disposables.push(starGeo, starMat);

    // =========================================================
    // 5. METAVERSE PLAZA GROUP (Navigable 3D Longevity Campus)
    // =========================================================
    const metaverseGroup = new THREE.Group();
    scene.add(metaverseGroup);

    const floorTex = createMetaverseFloorTexture(maxAnisotropy);
    disposables.push(floorTex);

    const groundGeo = new THREE.CircleGeometry(38, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.55,
      metalness: 0.25,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = 0;
    groundMesh.receiveShadow = !isSoftwareGl;
    metaverseGroup.add(groundMesh);
    disposables.push(groundGeo, groundMat);

    // Plaza concentric walkway rings (slightly offset on Y to prevent Z-fighting)
    const walkwayGeo = new THREE.RingGeometry(11.4, 13.8, 64);
    const walkwayMat = new THREE.MeshStandardMaterial({
      color: 0x0d2838,
      roughness: 0.4,
      metalness: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const walkwayMesh = new THREE.Mesh(walkwayGeo, walkwayMat);
    walkwayMesh.rotation.x = -Math.PI / 2;
    walkwayMesh.position.y = 0.025;
    metaverseGroup.add(walkwayMesh);
    disposables.push(walkwayGeo, walkwayMat);

    // Central DNA Double-Helix Longevity Nexus Monument (seated flush at y = 0)
    const centerNexus = new THREE.Group();
    metaverseGroup.add(centerNexus);

    const lathePts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(3.1, 0),
      new THREE.Vector2(2.85, 0.35),
      new THREE.Vector2(2.2, 0.42),
      new THREE.Vector2(1.9, 0.72),
      new THREE.Vector2(0.01, 0.72),
    ];
    const plinthGeo = new THREE.LatheGeometry(lathePts, 36);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.2,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.castShadow = !isSoftwareGl;
    plinthMesh.receiveShadow = !isSoftwareGl;
    centerNexus.add(plinthMesh);
    disposables.push(plinthGeo, plinthMat);

    const helixGroup = new THREE.Group();
    helixGroup.position.y = 0.75;
    centerNexus.add(helixGroup);

    const strandAPoints: THREE.Vector3[] = [];
    const strandBPoints: THREE.Vector3[] = [];
    const helixHeight = 5.4;
    const helixSteps = 40;
    for (let i = 0; i <= helixSteps; i++) {
      const t = i / helixSteps;
      const angle = t * Math.PI * 3.5;
      const r = 0.95;
      const y = t * helixHeight;
      strandAPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      strandBPoints.push(new THREE.Vector3(Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r));
    }

    const strandAGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandAPoints), 48, 0.085, 10, false);
    const strandBGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandBPoints), 48, 0.085, 10, false);
    const strandAMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.6,
    });
    const strandBMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.6,
    });
    helixGroup.add(new THREE.Mesh(strandAGeo, strandAMat));
    helixGroup.add(new THREE.Mesh(strandBGeo, strandBMat));
    disposables.push(strandAGeo, strandBGeo, strandAMat, strandBMat);

    // Base pair rungs connecting helix strands
    const rungGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.9, 8);
    const rungMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.5,
    });
    for (let r = 2; r < helixSteps; r += 4) {
      const p1 = strandAPoints[r];
      const p2 = strandBPoints[r];
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.copy(p1).add(p2).multiplyScalar(0.5);
      rung.quaternion.setFromUnitVectors(_up, _vecA.subVectors(p2, p1).normalize());
      helixGroup.add(rung);
    }
    disposables.push(rungGeo, rungMat);

    const crownRingGeo = new THREE.TorusGeometry(1.75, 0.04, 12, 48);
    const crownRingMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.15,
    });
    const crownRing = new THREE.Mesh(crownRingGeo, crownRingMat);
    crownRing.rotation.x = Math.PI / 2;
    crownRing.position.y = 3.6;
    centerNexus.add(crownRing);
    disposables.push(crownRingGeo, crownRingMat);

    // 10 Composite Architectural Pavilions arranged in regional sectors
    const pavBaseGeo = new THREE.CylinderGeometry(2.1, 2.35, 0.35, 8);
    const pavTowerGeo = new THREE.CylinderGeometry(1.35, 1.55, 2.2, 8);
    const pavDomeGeo = new THREE.SphereGeometry(1.28, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const pavCapGeo = new THREE.OctahedronGeometry(0.32, 0);
    const pavHitGeo = new THREE.CylinderGeometry(2.2, 2.2, 4.2, 8);
    const pavPositions: THREE.Vector3[] = [];
    disposables.push(pavBaseGeo, pavTowerGeo, pavDomeGeo, pavCapGeo, pavHitGeo);

    hospitals.forEach((h, idx) => {
      const angle = (idx / hospitals.length) * Math.PI * 2;
      const radius = 12.6;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius;
      pavPositions.push(new THREE.Vector3(px, 0.25, pz));

      const pavGroup = new THREE.Group();
      pavGroup.position.set(px, 0, pz);
      pavGroup.lookAt(0, 0, 0);

      const accentColor = REGION_COLOR_HEX[h.region] ?? 0x14b8a6;

      // 1. Stone / slate stepped plinth
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.25,
      });
      const baseMesh = new THREE.Mesh(pavBaseGeo, baseMat);
      baseMesh.position.y = 0.175;
      baseMesh.castShadow = !isSoftwareGl;
      baseMesh.receiveShadow = !isSoftwareGl;
      pavGroup.add(baseMesh);

      // 2. Ribbed biotech pavilion drum
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.32,
        metalness: 0.78,
      });
      const towerMesh = new THREE.Mesh(pavTowerGeo, towerMat);
      towerMesh.position.y = 1.45;
      towerMesh.castShadow = !isSoftwareGl;
      pavGroup.add(towerMesh);

      // 3. Translucent skylight dome cap
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.32,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: 0.78,
      });
      const domeMesh = new THREE.Mesh(pavDomeGeo, domeMat);
      domeMesh.position.y = 2.55;
      pavGroup.add(domeMesh);

      // 4. Illuminated roof crest beacon
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: accentColor,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.85,
      });
      const capMesh = new THREE.Mesh(pavCapGeo, capMat);
      capMesh.position.y = 4.35;
      pavGroup.add(capMesh);

      // Radial floor data conduit linking center nexus to pavilion
      const conduitPts = [
        new THREE.Vector3(Math.cos(angle) * 2.9, 0.04, Math.sin(angle) * 2.9),
        new THREE.Vector3(px * 0.82, 0.04, pz * 0.82),
      ];
      const conduitGeo = new THREE.TubeGeometry(new THREE.LineCurve3(conduitPts[0], conduitPts[1]), 4, 0.045, 6, false);
      const conduitMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.55 });
      metaverseGroup.add(new THREE.Mesh(conduitGeo, conduitMat));

      // Click proxy
      const hitMesh = new THREE.Mesh(pavHitGeo, proxyMat);
      hitMesh.position.y = 2.1;
      hitMesh.userData = { hospitalId: h.id, sceneScope: 'metaverse' };
      hitMesh.layers.enable(1);
      pavGroup.add(hitMesh);
      clickableMeshes.push(hitMesh);

      beaconVisuals.set(`mv:${h.id}`, {
        spire: towerMesh,
        ring: domeMesh,
        head: capMesh,
        baseColor: accentColor,
      });

      disposables.push(baseMat, towerMat, domeMat, capMat, conduitGeo, conduitMat);
      metaverseGroup.add(pavGroup);
    });

    // Natural outer horizon pylons framing the campus (never boxed indoor walls)
    const pylonCount = 36;
    const pylonGeo = new THREE.ConeGeometry(0.45, 3.6, 5);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0x0f293a,
      emissive: 0x0d9488,
      emissiveIntensity: 0.15,
      roughness: 0.6,
      metalness: 0.4,
    });
    const pylonMesh = new THREE.InstancedMesh(pylonGeo, pylonMat, pylonCount);
    for (let i = 0; i < pylonCount; i++) {
      const a = (i / pylonCount) * Math.PI * 2;
      const dist = 29 + (i % 3) * 2.4;
      const scaleH = 0.85 + ((i * 7) % 5) * 0.25;
      _dummy.position.set(Math.cos(a) * dist, (3.6 * scaleH) / 2, Math.sin(a) * dist);
      _dummy.scale.set(1, scaleH, 1);
      _dummy.rotation.set(0, a, 0);
      _dummy.updateMatrix();
      pylonMesh.setMatrixAt(i, _dummy.matrix);
    }
    pylonMesh.computeBoundingSphere();
    metaverseGroup.add(pylonMesh);
    disposables.push(pylonGeo, pylonMat);

    // Ambient floating epigenetic motes (InstancedMesh)
    const moteCount = 120;
    const moteGeo = new THREE.OctahedronGeometry(0.06, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.75 });
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteMesh.frustumCulled = false;
    const moteSeeds = Array.from({ length: moteCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 3 + Math.random() * 19,
      baseY: 0.6 + Math.random() * 5.2,
      speed: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));
    metaverseGroup.add(moteMesh);
    disposables.push(moteGeo, moteMat);

    // 8 Autonomous Metaverse Researcher Avatars patrolling circular promenade
    const avatarCount = 8;
    const avatarBodyGeo = new THREE.CapsuleGeometry(0.18, 0.55, 6, 12);
    const avatarBodyMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      metalness: 0.6,
    });
    const avatarMesh = new THREE.InstancedMesh(avatarBodyGeo, avatarBodyMat, avatarCount);
    avatarMesh.frustumCulled = false;
    metaverseGroup.add(avatarMesh);
    disposables.push(avatarBodyGeo, avatarBodyMat);

    // =========================================================
    // 6. INTERACTION: RAYCASTER + WASD + RESIZE
    // =========================================================
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;
    const keys: Record<string, boolean> = {};

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const updateMouseNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      mouse.set(nx, ny);
      stateRef.current.pointerNdc.x = nx;
      stateRef.current.pointerNdc.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateMouseNdc(e.clientX, e.clientY);
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      raycaster.setFromCamera(mouse, camera);
      const activeScope = stateRef.current.effectiveScene;
      const scopedTargets = clickableMeshes.filter((m) => m.userData.sceneScope === activeScope);
      const hits = raycaster.intersectObjects(scopedTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.hospitalId as string) : null;

      if (hitId !== stateRef.current.hoveredHospitalId) {
        stateRef.current.hoveredHospitalId = hitId;
        callbacksRef.current.setHoveredHospitalId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownX;
      const dy = e.clientY - pointerDownY;
      if (Math.hypot(dx, dy) > 6) return; // Dragging orbit, not clicking

      updateMouseNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(mouse, camera);
      const activeScope = stateRef.current.effectiveScene;
      const scopedTargets = clickableMeshes.filter((m) => m.userData.sceneScope === activeScope);
      const hits = raycaster.intersectObjects(scopedTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.hospitalId as string;
        if (hitId) {
          callbacksRef.current.onSelectHospitalId(hitId);
          const matched = hospitals.find((h) => h.id === hitId);
          if (matched) {
            focusCameraOnHospital(matched, activeScope);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 900;
      const h = mount.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    // =========================================================
    // 7. ANIMATION LOOP (WITH SOFTWARE-WEBGL AFTERDRAW PACING)
    // =========================================================
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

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
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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

      // Toggle visible world group & scene lighting mode
      const isMirror = st.effectiveScene === 'world-mirror';
      worldMirrorGroup.visible = isMirror;
      metaverseGroup.visible = !isMirror;
      starPoints.visible = isMirror;
      sceneFog.density = isMirror ? 0.004 : 0.018;

      // Toggle X-Ray optical wireframe when active in Virtual Display
      const isXray = st.mode === 'virtual-display' && st.virtualOpticalMode === 'holo-xray';
      earthMat.wireframe = isXray;
      earthMat.emissiveIntensity = isXray ? 1.45 : 0.9;
      groundMat.wireframe = isXray;

      // Update real-time World Mirror sun direction
      if (isMirror) {
        const sunDir = getSunDirectionFromUtcHours(st.utcHours);
        sunLight.position.copy(sunDir).multiplyScalar(18);
        orbitRingA.rotation.z = elapsed * 0.08;
        orbitRingB.rotation.y = -elapsed * 0.06;

        // Animate flowing packets along great circles
        for (let i = 0; i < arcCurves.length; i++) {
          const curve = arcCurves[i];
          const t1 = (elapsed * 0.24 + i * 0.13) % 1;
          const t2 = (t1 + 0.5) % 1;
          curve.getPointAt(t1, _vecA);
          _dummy.position.copy(_vecA);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          packetInstances.setMatrixAt(i * 2, _dummy.matrix);

          curve.getPointAt(t2, _vecB);
          _dummy.position.copy(_vecB);
          _dummy.updateMatrix();
          packetInstances.setMatrixAt(i * 2 + 1, _dummy.matrix);
        }
        packetInstances.instanceMatrix.needsUpdate = true;
      } else {
        // Animate Metaverse DNA Nexus & ambient motes & researcher avatars
        helixGroup.rotation.y = elapsed * 0.35;
        crownRing.rotation.z = elapsed * 0.25;

        for (let i = 0; i < moteCount; i++) {
          const m = moteSeeds[i];
          const a = m.angle + elapsed * m.speed;
          const y = m.baseY + Math.sin(elapsed * 1.4 + m.phase) * 0.45;
          _dummy.position.set(Math.cos(a) * m.radius, y, Math.sin(a) * m.radius);
          _dummy.rotation.set(elapsed, a, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          moteMesh.setMatrixAt(i, _dummy.matrix);
        }
        moteMesh.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < avatarCount; i++) {
          const a = (i / avatarCount) * Math.PI * 2 + elapsed * (0.14 + (i % 3) * 0.03);
          const rad = 7.4 + (i % 2) * 1.8;
          _dummy.position.set(Math.cos(a) * rad, 0.52 + Math.sin(elapsed * 3 + i) * 0.06, Math.sin(a) * rad);
          _dummy.rotation.set(0, -a, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          avatarMesh.setMatrixAt(i, _dummy.matrix);
        }
        avatarMesh.instanceMatrix.needsUpdate = true;
      }

      // Highlight selected & hovered beacons in both worlds
      const prefix = isMirror ? 'wm:' : 'mv:';
      hospitals.forEach((h) => {
        const vis = beaconVisuals.get(`${prefix}${h.id}`);
        if (!vis) return;
        const isSel = h.id === st.activeHospitalId;
        const isHov = h.id === st.hoveredHospitalId;
        const targetScale = isSel ? 1.42 : isHov ? 1.24 : 1.0;
        vis.head.scale.setScalar(THREE.MathUtils.damp(vis.head.scale.x, targetScale, 8, dt));
        vis.head.rotation.y += dt * (isSel ? 2.4 : 0.9);
        const headMat = vis.head.material as THREE.MeshStandardMaterial;
        headMat.emissiveIntensity = isSel ? 1.85 : isHov ? 1.4 : 0.8;
      });

      // WASD / Arrow navigation inside Metaverse
      if (!isMirror) {
        const moveForward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
        const moveRight = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
        if (moveForward !== 0 || moveRight !== 0) {
          st.cameraTransition.active = false;
          camera.getWorldDirection(_forward);
          _forward.y = 0;
          if (_forward.lengthSq() > 0.0001) _forward.normalize();
          _right.crossVectors(_forward, _up).normalize();

          const moveSpeed = 11 * dt;
          _vecA.set(0, 0, 0);
          _vecA.addScaledVector(_forward, moveForward * moveSpeed);
          _vecA.addScaledVector(_right, moveRight * moveSpeed);

          camera.position.add(_vecA);
          controls.target.add(_vecA);
        }
      }

      // Smooth exponential camera transition
      if (st.cameraTransition.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, st.cameraTransition.targetPos.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, st.cameraTransition.targetPos.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, st.cameraTransition.targetPos.z, 4.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, st.cameraTransition.targetLook.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, st.cameraTransition.targetLook.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, st.cameraTransition.targetLook.z, 4.5, dt);

        if (camera.position.distanceTo(st.cameraTransition.targetPos) < 0.06) {
          st.cameraTransition.active = false;
        }
      } else if (st.autoSpin) {
        // Gentle orbital rotation when user is idle
        controls.autoRotate = !isSoftwareGl;
        controls.autoRotateSpeed = isMirror ? 0.55 : 0.45;
      } else {
        controls.autoRotate = false;
      }

      // Apply subtle spatial parallax offset in Naked-Eye Spatial Display mode
      if (st.mode === 'virtual-display' && st.virtualOpticalMode === 'spatial-parallax') {
        camera.position.x += THREE.MathUtils.clamp(st.pointerNdc.x * 0.03, -0.05, 0.05);
        camera.position.y += THREE.MathUtils.clamp(st.pointerNdc.y * 0.025, -0.04, 0.04);
      }

      controls.update();

      // Render Pipeline: Stereo VR Split-Screen vs Mono Fullscreen
      const curW = renderer.domElement.clientWidth || width;
      const curH = renderer.domElement.clientHeight || height;

      if (st.mode === 'virtual-display' && st.virtualOpticalMode === 'stereo-vr') {
        stereoCamera.eyeSep = st.ipdMm * 0.0022;
        stereoCamera.update(camera);

        renderer.setScissorTest(true);
        const halfW = Math.floor(curW / 2);

        // Left Eye Viewport
        renderer.setScissor(0, 0, halfW, curH);
        renderer.setViewport(0, 0, halfW, curH);
        renderer.render(scene, stereoCamera.cameraL);

        // Right Eye Viewport
        renderer.setScissor(halfW, 0, curW - halfW, curH);
        renderer.setViewport(halfW, 0, curW - halfW, curH);
        renderer.render(scene, stereoCamera.cameraR);

        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, curW, curH);
      } else {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, curW, curH);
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
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.removeEventListener('start', cancelTransitionOnStart);
      controls.dispose();
      envTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [hospitals, focusCameraOnHospital]);

  const solarInfo = formatLocalSolarTime(activeHospital.coordinates.lng, utcHours);
  const hoveredHospital = hoveredHospitalId ? hospitals.find((h) => h.id === hoveredHospitalId) : null;

  const modeTitle =
    mode === 'world-mirror'
      ? '世界镜像 · 全球实时日照与临床数字孪生地球'
      : mode === 'metaverse'
      ? '长寿元宇宙 · 三维多中心科研空间枢纽'
      : '虚拟显示沉浸视窗 · VR 双目立体视差 / 透视';

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-slate-950 border border-teal-900/50 shadow-lg select-none ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'rounded-xl h-[540px] sm:h-[600px]'
      }`}
    >
      {/* Dedicated Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center space-y-3">
          <Globe2 className="w-10 h-10 text-teal-400" />
          <div className="text-base font-bold">当前环境暂未开启 WebGL2 硬件加速</div>
          <p className="text-xs text-slate-400 max-w-md">
            您可切换至“仿真卡通地图”或“医院卡片矩阵”继续查看全球十大表观抗衰医学中心与临床指标。
          </p>
        </div>
      )}

      {/* Binocular VR Center Divider Line */}
      {mode === 'virtual-display' && virtualOpticalMode === 'stereo-vr' && !webglError && (
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center justify-between py-6">
          <div className="px-2 py-0.5 rounded bg-slate-950/90 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
            L · VR BINOCULAR · R
          </div>
          <div className="w-px flex-1 bg-cyan-400/35 my-2" />
          <div className="px-2 py-0.5 rounded bg-slate-950/90 border border-cyan-500/40 text-[10px] font-mono text-cyan-300 tabular-nums">
            IPD {ipdMm}mm
          </div>
        </div>
      )}

      {/* Top-Left Minimal Telemetry & Active Hospital HUD (Zero Blur over WebGL) */}
      <div className="absolute top-3 left-3 z-10 max-w-[82%] sm:max-w-md pointer-events-auto">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white shadow-md space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-teal-300">
            {mode === 'world-mirror' && <Globe2 className="w-3.5 h-3.5 shrink-0" />}
            {mode === 'metaverse' && <Orbit className="w-3.5 h-3.5 shrink-0" />}
            {mode === 'virtual-display' && <Glasses className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">{modeTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-bold text-white truncate max-w-[240px]">
              {hoveredHospital ? `悬停坐标: ${hoveredHospital.name}` : activeHospital.name}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-emerald-400 font-semibold">
              {hoveredHospital ? hoveredHospital.metrics.bioAgeDeltaAvg : activeHospital.metrics.bioAgeDeltaAvg} 岁
            </span>
            {effectiveScene === 'world-mirror' && (
              <>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-cyan-300">
                  {solarInfo.isDaylight ? (
                    <Sun className="w-3 h-3 text-amber-300" />
                  ) : (
                    <Moon className="w-3 h-3 text-indigo-300" />
                  )}
                  当地时间 {solarInfo.timeStr}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onInspectHospital(activeHospital)}
              className="cursor-pointer px-2.5 py-1 rounded-md bg-teal-600/90 hover:bg-teal-600 text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Building2 className="w-3 h-3" />
              <span>院内 3D 沙盘与导览</span>
            </button>
            <button
              type="button"
              onClick={() => onBookHospital(activeHospital)}
              className="cursor-pointer px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Calendar className="w-3 h-3 text-teal-400" />
              <span>预约分诊</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top-Right Compact Viewport Actions */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          className="cursor-pointer p-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-800 text-slate-200 transition-colors"
          title={autoSpin ? '暂停自动巡航' : '开启自动巡航'}
        >
          {autoSpin ? <Pause className="w-4 h-4 text-teal-400" /> : <Play className="w-4 h-4 text-slate-300" />}
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="cursor-pointer p-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-800 text-slate-200 transition-colors"
          title="重置空间视角"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsFullscreen((f) => !f)}
          className="cursor-pointer p-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-800 text-slate-200 transition-colors"
          title={isFullscreen ? '退出全屏' : '全屏沉浸'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4 text-cyan-300" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-4xl flex flex-col items-center pointer-events-auto">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="cursor-pointer px-3 py-1 rounded-t-lg bg-slate-950/90 hover:bg-slate-900 border border-b-0 border-slate-800 text-[11px] font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5 text-teal-400" /> : <ChevronDown className="w-3.5 h-3.5 text-teal-400" />}
          <span>{dockCollapsed ? '展开空间控制坞' : '收起控制坞 (沉浸视图)'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-slate-950/92 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 shadow-xl space-y-2.5">
            {/* Mode-Specific Controls */}
            {mode === 'world-mirror' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex items-center gap-1.5 text-cyan-300 font-semibold whitespace-nowrap shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>实时太阳晨昏线镜像 (UTC):</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={23.9}
                    step={0.1}
                    value={utcHours}
                    onChange={(e) => setUtcHours(parseFloat(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                    aria-label="调整全球日照时间"
                  />
                  <span className="font-mono tabular-nums text-teal-300 font-bold w-14 text-right shrink-0">
                    {String(Math.floor(utcHours)).padStart(2, '0')}:
                    {String(Math.floor((utcHours % 1) * 60)).padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setUtcHours(getCurrentUtcHours())}
                  className="cursor-pointer px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs whitespace-nowrap shrink-0 transition-colors"
                >
                  同步此刻真实世界时间
                </button>
              </div>
            )}

            {mode === 'metaverse' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0 mr-1 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-teal-400" />
                    空间区块传送:
                  </span>
                  {[
                    { id: 'All', label: 'DNA 中心广场' },
                    { id: 'North America', label: '北美科研翼' },
                    { id: 'Europe', label: '欧洲表观港' },
                    { id: 'Asia', label: '亚洲长寿谷' },
                    { id: 'Middle East', label: '中东高压氧舱' },
                  ].map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSectorJump(sec.id)}
                      className={`cursor-pointer px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        metaverseSector === sec.id
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
                <div className="text-[11px] text-slate-400 font-mono whitespace-nowrap shrink-0">
                  支持鼠标拖拽视角 · W/A/S/D 键漫游园区
                </div>
              </div>
            )}

            {mode === 'virtual-display' && (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Optical Display Mode */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 mr-1">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    光学模式:
                  </span>
                  {[
                    { id: 'stereo-vr', label: 'VR 双目分屏' },
                    { id: 'spatial-parallax', label: '裸眼 3D 视差' },
                    { id: 'holo-xray', label: '全息线框透视' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVirtualOpticalMode(opt.id as VirtualOpticalMode)}
                      className={`cursor-pointer px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        virtualOpticalMode === opt.id
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Host World & IPD Control */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setVirtualHostScene('world-mirror')}
                      className={`cursor-pointer px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                        virtualHostScene === 'world-mirror'
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      镜像地球
                    </button>
                    <button
                      type="button"
                      onClick={() => setVirtualHostScene('metaverse')}
                      className={`cursor-pointer px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                        virtualHostScene === 'metaverse'
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      元宇宙园区
                    </button>
                  </div>

                  {virtualOpticalMode === 'stereo-vr' && (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">瞳距 IPD:</span>
                      <input
                        type="range"
                        min={54}
                        max={76}
                        step={1}
                        value={ipdMm}
                        onChange={(e) => setIpdMm(Number(e.target.value))}
                        className="w-24 accent-cyan-400 cursor-pointer"
                        aria-label="瞳距调节"
                      />
                      <span className="font-mono tabular-nums text-cyan-300 text-[11px] w-11">
                        {ipdMm}mm
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick-Jump Hospital Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none pt-1.5 border-t border-slate-800/80">
              <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0 flex items-center gap-1 mr-1">
                <Layers className="w-3 h-3" />
                坐标锁定:
              </span>
              {hospitals.map((h) => {
                const isSel = h.id === activeHospital.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      onSelectHospitalId(h.id);
                      focusCameraOnHospital(h, effectiveScene);
                    }}
                    className={`cursor-pointer px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSel
                        ? 'bg-teal-500/20 text-teal-300 border border-teal-500/50 font-semibold'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {h.city.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

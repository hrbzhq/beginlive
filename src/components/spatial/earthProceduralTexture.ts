import * as THREE from 'three';

/**
 * Converts geographic latitude & longitude (degrees) into a 3D point on a sphere of given radius.
 * Standard equirectangular mapping aligned with Three.js SphereGeometry UV convention.
 */
export function latLngToVector3(lat: number, lng: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);

  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

/**
 * Computes sun direction vector in Earth-fixed world space for a given UTC hour (0..24) and day of year.
 * Used by World Mirror mode to project authentic real-time day/night terminator lighting.
 */
export function getSunDirectionFromUtcHours(utcHours: number, dayOfYear = 317): THREE.Vector3 {
  // Solar declination approximation (-23.44 deg to +23.44 deg)
  const declDeg = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const declRad = THREE.MathUtils.degToRad(declDeg);

  // Subsolar longitude: 12:00 UTC corresponds to 0 deg longitude; +15 deg per hour westward
  const subsolarLngDeg = (12 - utcHours) * 15;
  const subsolarLatDeg = THREE.MathUtils.radToDeg(declRad);

  return latLngToVector3(subsolarLatDeg, subsolarLngDeg, 1).normalize();
}

/**
 * Computes local clock time string at a given longitude.
 */
export function formatLocalSolarTime(lng: number, utcHours: number): { timeStr: string; isDaylight: boolean } {
  const offsetHours = Math.round(lng / 15);
  let localHour = (utcHours + offsetHours) % 24;
  if (localHour < 0) localHour += 24;

  const hh = Math.floor(localHour);
  const mm = Math.floor((localHour - hh) * 60);
  const timeStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const isDaylight = hh >= 6 && hh < 18;
  return { timeStr, isDaylight };
}

/**
 * Procedurally renders a high-resolution equirectangular Earth texture (2048x1024)
 * with deep marine bathymetry, stylized continents, major coastal cities glow, and lat/lng graticules.
 * Zero external asset dependencies (zero 404 guarantee).
 */
export function createEarthProceduralTexture(maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const width = 2048;
  const height = 1024;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;

  const toXY = (lng: number, lat: number): [number, number] => [
    ((lng + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  // Ocean gradient base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0c273a');
  oceanGrad.addColorStop(0.2, '#0a2f47');
  oceanGrad.addColorStop(0.5, '#0b3b57');
  oceanGrad.addColorStop(0.8, '#0a2f47');
  oceanGrad.addColorStop(1, '#091f30');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  // Subtle bathymetric contours
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let lat = -75; lat <= 75; lat += 15) {
    const [, y] = toXY(0, lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let lng = -165; lng <= 180; lng += 15) {
    const [x] = toXY(lng, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Equator highlight
  const [, eqY] = toXY(0, 0);
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, eqY);
  ctx.lineTo(width, eqY);
  ctx.stroke();

  // Simplified high-clarity continental polygons [lng, lat][]
  const continents: Array<Array<[number, number]>> = [
    // North America
    [
      [-168, 65], [-160, 71], [-135, 70], [-115, 72], [-95, 72], [-80, 68],
      [-65, 60], [-55, 52], [-66, 44], [-75, 36], [-81, 25], [-88, 21],
      [-83, 10], [-78, 8], [-85, 11], [-94, 15], [-105, 20], [-112, 28],
      [-118, 33], [-124, 42], [-125, 49], [-138, 58], [-152, 60], [-165, 59],
    ],
    // Greenland
    [
      [-55, 60], [-42, 60], [-22, 70], [-18, 81], [-45, 83], [-68, 78], [-58, 68],
    ],
    // South America
    [
      [-79, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -15],
      [-42, -23], [-52, -33], [-62, -41], [-68, -54], [-74, -52], [-73, -38],
      [-71, -20], [-77, -12], [-81, -4],
    ],
    // Europe
    [
      [-9, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 55], [10, 58],
      [6, 62], [18, 69], [28, 71], [42, 68], [58, 68], [60, 55], [45, 46],
      [38, 45], [29, 41], [23, 38], [16, 38], [12, 42], [6, 43], [0, 38],
    ],
    // UK & Ireland
    [[-6, 50], [1, 51], [-1, 58], [-6, 57], [-10, 53]],
    // Africa
    [
      [-17, 15], [-16, 28], [-6, 35], [10, 37], [25, 32], [33, 31],
      [43, 12], [51, 11], [41, -2], [40, -15], [35, -24], [28, -33],
      [18, -34], [14, -22], [12, -6], [8, 4], [-8, 5], [-15, 11],
    ],
    // Madagascar
    [[44, -25], [49, -24], [50, -13], [45, -16]],
    // Asia
    [
      [27, 41], [38, 42], [42, 46], [58, 52], [60, 68], [85, 73],
      [115, 74], [145, 71], [175, 66], [165, 58], [142, 54], [132, 43],
      [127, 36], [122, 39], [118, 38], [122, 31], [116, 22], [108, 20],
      [104, 2], [98, 10], [92, 21], [82, 16], [77, 8], [72, 20],
      [62, 25], [56, 25], [49, 29], [40, 21], [35, 30], [34, 36],
    ],
    // Japan Archipelago
    [[130, 31], [136, 34], [141, 38], [145, 44], [140, 42], [135, 36], [130, 33]],
    // Indonesia & Maritime SE Asia
    [[96, 5], [106, -6], [115, -8], [117, 4], [104, 0]],
    [[118, -3], [128, -4], [138, -5], [132, -1], [120, 1]],
    // Australia
    [
      [114, -22], [124, -16], [132, -12], [138, -15], [143, -11],
      [150, -22], [153, -29], [149, -37], [140, -38], [132, -32],
      [122, -34], [115, -34], [113, -27],
    ],
    // New Zealand
    [[167, -46], [174, -41], [178, -37], [173, -35], [171, -43]],
    // Antarctica shelf
    [
      [-180, -72], [-120, -73], [-60, -68], [0, -70], [60, -68], [120, -67], [180, -72],
      [180, -90], [-180, -90],
    ],
  ];

  // Draw landmasses with subtle teal/emerald biotech cartographic styling
  continents.forEach((poly, idx) => {
    const isAntarctica = idx === continents.length - 1;
    ctx.beginPath();
    poly.forEach(([lng, lat], pIdx) => {
      const [x, y] = toXY(lng, lat);
      if (pIdx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    if (isAntarctica) {
      ctx.fillStyle = '#1e3a4c';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    } else {
      const landGrad = ctx.createLinearGradient(0, 0, width, height);
      landGrad.addColorStop(0, '#134e4a');
      landGrad.addColorStop(0.5, '#115e59');
      landGrad.addColorStop(1, '#155e75');
      ctx.fillStyle = landGrad;
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
    }
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emissive subtle coastline contour for night side visibility
    if (!isAntarctica) {
      eCtx.beginPath();
      poly.forEach(([lng, lat], pIdx) => {
        const [x, y] = toXY(lng, lat);
        if (pIdx === 0) eCtx.moveTo(x, y);
        else eCtx.lineTo(x, y);
      });
      eCtx.closePath();
      eCtx.fillStyle = 'rgba(13, 148, 136, 0.14)';
      eCtx.fill();
      eCtx.strokeStyle = 'rgba(45, 212, 191, 0.42)';
      eCtx.lineWidth = 1.5;
      eCtx.stroke();
    }
  });

  // Procedural night city-light clusters in major longevity hubs
  const hubCoords: Array<[number, number]> = [
    [-92.4, 44.0], [-71.1, 42.3], [-122.5, 38.1], [-74.0, 40.7], [-118.2, 34.0],
    [6.9, 46.4], [13.3, 52.5], [-0.1, 51.5], [2.3, 48.8], [8.5, 47.3],
    [139.7, 35.7], [116.4, 39.9], [121.4, 31.2], [103.8, 1.3], [34.8, 32.0],
    [144.9, -37.8], [151.2, -33.8], [126.9, 37.5], [55.2, 25.2],
  ];

  hubCoords.forEach(([lng, lat]) => {
    const [cx, cy] = toXY(lng, lat);
    const rad = eCtx.createRadialGradient(cx, cy, 1, cx, cy, 18);
    rad.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
    rad.addColorStop(0.35, 'rgba(45, 212, 191, 0.55)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    eCtx.fillStyle = rad;
    eCtx.beginPath();
    eCtx.arc(cx, cy, 18, 0, Math.PI * 2);
    eCtx.fill();
  });

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}

/**
 * Creates a crisp procedural lab hex-floor albedo texture for Metaverse spatial plaza.
 */
export function createMetaverseFloorTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07131f';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.22)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Secondary micro sub-grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 16; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Corner node crosshairs
  ctx.fillStyle = 'rgba(45, 212, 191, 0.45)';
  for (let x = 0; x <= size; x += step) {
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

import * as THREE from 'three';

/**
 * Zero-404 Procedural Architectural PBR Canvas Textures
 * Enforces SRGBColorSpace for albedo maps and max anisotropy for crisp grazing angles.
 */
export interface ArchitecturalMaterialSet {
  plasterWall: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  flutedSage: THREE.MeshStandardMaterial;
  travertineStone: THREE.MeshStandardMaterial;
  taupeFabric: THREE.MeshStandardMaterial;
  charcoalMetal: THREE.MeshPhysicalMaterial;
  brushedBrass: THREE.MeshPhysicalMaterial;
  sheerDrapery: THREE.MeshStandardMaterial;
  tintedGlass: THREE.MeshPhysicalMaterial;
  warmEmissive: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeWoodTexture(
  baseHex: string,
  grainHex: string,
  anisotropy: number,
  repeatX = 2,
  repeatY = 2
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 6;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.08 + (Math.sin(y * 0.13) + 1) * 0.05;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();
  }

  // Plank seams
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#1E1A16';
  ctx.lineWidth = 1;
  for (let p = 64; p < 512; p += 64) {
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

function makeStoneTexture(
  baseHex: string,
  veinHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Mineral grain
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? veinHex : '#FAF8F4';
    ctx.globalAlpha = 0.06;
    ctx.fillRect(x, y, 6, 2);
  }

  // Veining
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 1.5;
  for (let v = 0; v < 8; v++) {
    const startY = v * 64 + 18;
    ctx.beginPath();
    ctx.moveTo(0, startY);
    ctx.bezierCurveTo(180, startY + 26, 320, startY - 22, 512, startY + 12);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

function makeFlutedTexture(baseHex: string, grooveHex: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);

  for (let x = 0; x < 512; x += 16) {
    const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, grooveHex);
    grad.addColorStop(0.25, baseHex);
    grad.addColorStop(0.75, baseHex);
    grad.addColorStop(1, grooveHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 16, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createArchitecturalMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): ArchitecturalMaterialSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const oakTex = makeWoodTexture('#B69878', '#785A3C', maxAniso, 3, 3);
  const teakTex = makeWoodTexture('#8E6947', '#4D3621', maxAniso, 2, 2);
  const stoneTex = makeStoneTexture('#E5DFD5', '#A99E90', maxAniso);
  const flutedTex = makeFlutedTexture('#778577', '#535F53', maxAniso);

  const plasterWall = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F2ECE2'),
    roughness: 0.9,
    metalness: 0.0,
  });

  const oakFloor = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.56,
    metalness: 0.04,
  });

  const teakWood = new THREE.MeshStandardMaterial({
    map: teakTex,
    roughness: 0.44,
    metalness: 0.06,
  });

  const flutedSage = new THREE.MeshStandardMaterial({
    map: flutedTex,
    roughness: 0.52,
    metalness: 0.05,
  });

  const travertineStone = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.38,
    metalness: 0.04,
  });

  const taupeFabric = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C4B9AA'),
    roughness: 0.94,
    metalness: 0.0,
  });

  const charcoalMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1F1D1A'),
    roughness: 0.34,
    metalness: 0.85,
  });

  const brushedBrass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C49F6E'),
    roughness: 0.22,
    metalness: 0.94,
    anisotropy: isSoftwareGl ? 0 : 0.75,
  });

  const sheerDrapery = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EFE9DF'),
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  const tintedGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3B352E'),
    roughness: 0.08,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.34 : 0.92,
    ior: 1.52,
    depthWrite: false,
  });

  const warmEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFF4DF'),
    emissive: new THREE.Color('#FFD89B'),
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.0,
  });

  const allTextures = [oakTex, teakTex, stoneTex, flutedTex];
  const allMaterials = [
    plasterWall,
    oakFloor,
    teakWood,
    flutedSage,
    travertineStone,
    taupeFabric,
    charcoalMetal,
    brushedBrass,
    sheerDrapery,
    tintedGlass,
    warmEmissive,
  ];

  return {
    plasterWall,
    oakFloor,
    teakWood,
    flutedSage,
    travertineStone,
    taupeFabric,
    charcoalMetal,
    brushedBrass,
    sheerDrapery,
    tintedGlass,
    warmEmissive,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}

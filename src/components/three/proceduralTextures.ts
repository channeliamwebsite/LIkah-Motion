import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface PavilionTextureSet {
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  limestoneFloorMap: THREE.CanvasTexture;
  teakWoodMap: THREE.CanvasTexture;
  boucleMap: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  artworkMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createPavilionTextures(maxAnisotropy: number): PavilionTextureSet {
  const aniso = Math.min(Math.max(maxAnisotropy, 1), 8);

  // 1. Honed Travertine Stone (Color + Bump)
  const travCanvas = document.createElement('canvas');
  travCanvas.width = 512;
  travCanvas.height = 512;
  const tCtx = travCanvas.getContext('2d')!;
  const randT = createSeededRandom(42);

  tCtx.fillStyle = '#DCD3C5';
  tCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 8 + Math.cos(y * 0.12) * 4;
    const tone = 212 + Math.floor(wave + (randT() - 0.5) * 14);
    const r = Math.min(240, tone + 8);
    const g = Math.min(234, tone + 1);
    const b = Math.min(220, tone - 10);
    tCtx.fillStyle = `rgb(${r},${g},${b})`;
    tCtx.fillRect(0, y, 512, 2);
  }

  // Natural travertine horizontal veins and subtle pores
  for (let i = 0; i < 160; i++) {
    const x = randT() * 512;
    const y = randT() * 512;
    const w = 18 + randT() * 90;
    const h = 1 + randT() * 2.4;
    tCtx.fillStyle = randT() > 0.45 ? 'rgba(138, 124, 108, 0.22)' : 'rgba(248, 244, 236, 0.35)';
    tCtx.fillRect(x, y, w, h);
  }

  // Subtle architectural stone block courses
  tCtx.strokeStyle = 'rgba(110, 99, 87, 0.22)';
  tCtx.lineWidth = 1;
  for (let row = 1; row < 4; row++) {
    tCtx.beginPath();
    tCtx.moveTo(0, row * 128);
    tCtx.lineTo(512, row * 128);
    tCtx.stroke();
  }

  const travertineMap = new THREE.CanvasTexture(travCanvas);
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = THREE.RepeatWrapping;
  travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(2.4, 1.4);
  travertineMap.anisotropy = aniso;

  const travertineBump = new THREE.CanvasTexture(travCanvas);
  travertineBump.wrapS = THREE.RepeatWrapping;
  travertineBump.wrapT = THREE.RepeatWrapping;
  travertineBump.repeat.set(2.4, 1.4);

  // 2. Large-Format Honed Limestone Floor Slabs
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = 512;
  floorCanvas.height = 512;
  const fCtx = floorCanvas.getContext('2d')!;
  const randF = createSeededRandom(108);

  fCtx.fillStyle = '#D5CCC0';
  fCtx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const tileSize = 512 / tiles;
  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const delta = Math.floor((randF() - 0.5) * 12);
      fCtx.fillStyle = `rgb(${214 + delta}, ${206 + delta}, ${193 + delta})`;
      fCtx.fillRect(gx * tileSize + 1, gy * tileSize + 1, tileSize - 2, tileSize - 2);
    }
  }
  // Subtle mineral speckles
  for (let i = 0; i < 650; i++) {
    const x = randF() * 512;
    const y = randF() * 512;
    fCtx.fillStyle = randF() > 0.5 ? 'rgba(130, 118, 104, 0.08)' : 'rgba(255, 252, 245, 0.1)';
    fCtx.fillRect(x, y, 2 + randF() * 5, 1 + randF() * 2);
  }
  // Clean architectural grout lines
  fCtx.strokeStyle = 'rgba(115, 104, 92, 0.28)';
  fCtx.lineWidth = 1.5;
  for (let i = 0; i <= tiles; i++) {
    fCtx.beginPath();
    fCtx.moveTo(i * tileSize, 0);
    fCtx.lineTo(i * tileSize, 512);
    fCtx.stroke();
    fCtx.beginPath();
    fCtx.moveTo(0, i * tileSize);
    fCtx.lineTo(512, i * tileSize);
    fCtx.stroke();
  }

  const limestoneFloorMap = new THREE.CanvasTexture(floorCanvas);
  limestoneFloorMap.colorSpace = THREE.SRGBColorSpace;
  limestoneFloorMap.wrapS = THREE.RepeatWrapping;
  limestoneFloorMap.wrapT = THREE.RepeatWrapping;
  limestoneFloorMap.repeat.set(3.5, 3.5);
  limestoneFloorMap.anisotropy = aniso;

  // 3. Burmese Teak Wood Grain
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wCtx = woodCanvas.getContext('2d')!;
  const randW = createSeededRandom(77);

  wCtx.fillStyle = '#6D4B32';
  wCtx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 2) {
    const grain = Math.sin(x * 0.08) * 10 + (randW() - 0.5) * 14;
    wCtx.fillStyle = `rgb(${108 + grain}, ${74 + grain * 0.72}, ${49 + grain * 0.5})`;
    wCtx.fillRect(x, 0, 2, 512);
  }
  for (let i = 0; i < 90; i++) {
    const x = randW() * 512;
    wCtx.strokeStyle = 'rgba(42, 26, 15, 0.25)';
    wCtx.lineWidth = 0.8 + randW() * 1.4;
    wCtx.beginPath();
    wCtx.moveTo(x, 0);
    wCtx.bezierCurveTo(x + (randW() - 0.5) * 12, 170, x + (randW() - 0.5) * 12, 340, x, 512);
    wCtx.stroke();
  }

  const teakWoodMap = new THREE.CanvasTexture(woodCanvas);
  teakWoodMap.colorSpace = THREE.SRGBColorSpace;
  teakWoodMap.wrapS = THREE.RepeatWrapping;
  teakWoodMap.wrapT = THREE.RepeatWrapping;
  teakWoodMap.repeat.set(1, 2);
  teakWoodMap.anisotropy = aniso;

  // 4. Tactile Oatmeal Bouclé Fabric
  const boucleCanvas = document.createElement('canvas');
  boucleCanvas.width = 256;
  boucleCanvas.height = 256;
  const bCtx = boucleCanvas.getContext('2d')!;
  const randB = createSeededRandom(19);

  bCtx.fillStyle = '#E4DDD1';
  bCtx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const shade = Math.floor((randB() - 0.5) * 26);
      bCtx.fillStyle = `rgb(${226 + shade}, ${219 + shade}, ${207 + shade})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const boucleMap = new THREE.CanvasTexture(boucleCanvas);
  boucleMap.colorSpace = THREE.SRGBColorSpace;
  boucleMap.wrapS = THREE.RepeatWrapping;
  boucleMap.wrapT = THREE.RepeatWrapping;
  boucleMap.repeat.set(4, 4);
  boucleMap.anisotropy = aniso;

  // 5. Hand-Loomed Natural Wool Area Rug
  const rugCanvas = document.createElement('canvas');
  rugCanvas.width = 512;
  rugCanvas.height = 512;
  const rCtx = rugCanvas.getContext('2d')!;
  const randR = createSeededRandom(314);

  rCtx.fillStyle = '#CFC6B8';
  rCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 4) {
    rCtx.fillStyle = y % 8 === 0 ? 'rgba(130, 118, 102, 0.14)' : 'rgba(246, 241, 233, 0.16)';
    rCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 1800; i++) {
    rCtx.fillStyle = randR() > 0.5 ? 'rgba(98, 88, 76, 0.12)' : 'rgba(245, 240, 232, 0.15)';
    rCtx.fillRect(randR() * 512, randR() * 512, 3, 2);
  }
  // Subtle architectural woven border
  rCtx.strokeStyle = 'rgba(104, 91, 76, 0.35)';
  rCtx.lineWidth = 8;
  rCtx.strokeRect(26, 26, 460, 460);

  const rugMap = new THREE.CanvasTexture(rugCanvas);
  rugMap.colorSpace = THREE.SRGBColorSpace;
  rugMap.anisotropy = aniso;

  // 6. Minimalist Sculptural Plaster Artwork
  const artCanvas = document.createElement('canvas');
  artCanvas.width = 512;
  artCanvas.height = 640;
  const aCtx = artCanvas.getContext('2d')!;
  aCtx.fillStyle = '#EDE7DC';
  aCtx.fillRect(0, 0, 512, 640);

  // Sculptural geometric plaster relief composition
  aCtx.fillStyle = '#D9CFC0';
  aCtx.beginPath();
  aCtx.arc(256, 270, 150, 0, Math.PI * 2);
  aCtx.fill();

  aCtx.fillStyle = '#24211D';
  aCtx.fillRect(148, 360, 216, 130);

  aCtx.strokeStyle = '#9E7B56';
  aCtx.lineWidth = 4;
  aCtx.beginPath();
  aCtx.moveTo(106, 120);
  aCtx.lineTo(406, 120);
  aCtx.stroke();

  const artworkMap = new THREE.CanvasTexture(artCanvas);
  artworkMap.colorSpace = THREE.SRGBColorSpace;
  artworkMap.anisotropy = aniso;

  return {
    travertineMap,
    travertineBump,
    limestoneFloorMap,
    teakWoodMap,
    boucleMap,
    rugMap,
    artworkMap,
    dispose: () => {
      travertineMap.dispose();
      travertineBump.dispose();
      limestoneFloorMap.dispose();
      teakWoodMap.dispose();
      boucleMap.dispose();
      rugMap.dispose();
      artworkMap.dispose();
    },
  };
}

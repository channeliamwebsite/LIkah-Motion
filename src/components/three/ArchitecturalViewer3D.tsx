import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Layers,
  Upload,
  Eye,
  Compass,
} from 'lucide-react';
import { createArchitecturalMaterials, type ArchitecturalMaterialSet } from './proceduralMaterials';
import { LIKAH_IMAGES } from '../../data/studioData';

export type RoomKey = 'living' | 'dining' | 'kitchen' | 'bedroom';
export type CameraAngleKey = 'hero' | 'detail' | 'plan';

interface RoomSpec {
  id: RoomKey;
  label: string;
  subtitle: string;
  fallbackPhoto: string;
  cameras: Record<CameraAngleKey, { pos: [number, number, number]; target: [number, number, number] }>;
  materials: { name: string; finish: string; hex: string }[];
}

export const STUDIO_3D_ROOMS: Record<RoomKey, RoomSpec> = {
  living: {
    id: 'living',
    label: 'Living Room',
    subtitle: 'Full-height drapery, sculpted timber lounge seating & recessed cove lighting',
    fallbackPhoto: LIKAH_IMAGES.surumiLiving,
    cameras: {
      hero: { pos: [5.4, 2.35, 5.8], target: [-0.2, 1.05, -0.4] },
      detail: { pos: [2.4, 1.45, 2.6], target: [-0.4, 0.72, -0.6] },
      plan: { pos: [0.1, 7.6, 4.6], target: [0, 0.5, -0.2] },
    },
    materials: [
      { name: 'Warm Ivory Plaster', finish: 'Mineral Matte', hex: '#F2ECE2' },
      { name: 'Natural Teak Wood', finish: 'Hand-Rubbed Oil', hex: '#8E6947' },
      { name: 'Taupe Woven Linen', finish: 'Textured Upholstery', hex: '#C4B9AA' },
      { name: 'Brushed Muted Brass', finish: 'Satin Bronze', hex: '#C49F6E' },
    ],
  },
  dining: {
    id: 'dining',
    label: 'Dining Area',
    subtitle: 'Coffered timber ceiling beams, travertine table & bronze sliding glass threshold',
    fallbackPhoto: LIKAH_IMAGES.surumiDiningOpen,
    cameras: {
      hero: { pos: [5.2, 2.3, 5.2], target: [0, 1.05, 0] },
      detail: { pos: [2.2, 1.65, 2.4], target: [0, 0.9, 0] },
      plan: { pos: [0, 7.4, 4.2], target: [0, 0.6, 0] },
    },
    materials: [
      { name: 'Honed Travertine', finish: 'Sealed Matte Stone', hex: '#E5DFD5' },
      { name: 'Seasoned Teak Beams', finish: 'Low-Sheen Oil', hex: '#8E6947' },
      { name: 'Tinted Bronze Glass', finish: 'Acoustic Glazing', hex: '#3B352E' },
      { name: 'Warm Brass Pendant', finish: 'Brushed Metal', hex: '#C49F6E' },
    ],
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    subtitle: 'Vertical fluted sage cabinetry, open timber shelving & honed stone island',
    fallbackPhoto: LIKAH_IMAGES.surumiKitchenWide,
    cameras: {
      hero: { pos: [5.0, 2.2, 5.4], target: [0, 1.05, -0.3] },
      detail: { pos: [2.1, 1.55, 2.2], target: [0, 0.95, -0.7] },
      plan: { pos: [0, 7.2, 4.4], target: [0, 0.6, -0.2] },
    },
    materials: [
      { name: 'Fluted Sage Lacquer', finish: 'Architectural Matte', hex: '#778577' },
      { name: 'Honed Stone Counter', finish: 'Satin Mineral', hex: '#E5DFD5' },
      { name: 'Warm Oak Shelving', finish: 'Natural Matte', hex: '#B69878' },
      { name: 'Charcoal Hardware', finish: 'Anodized Steel', hex: '#1F1D1A' },
    ],
  },
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    subtitle: 'Solid timber headboard, framed wall moldings, brass sconces & integrated wardrobes',
    fallbackPhoto: LIKAH_IMAGES.bedroomClassicMaster,
    cameras: {
      hero: { pos: [5.3, 2.25, 5.5], target: [0, 1.0, -0.4] },
      detail: { pos: [2.3, 1.45, 2.5], target: [0, 0.95, -1.2] },
      plan: { pos: [0, 7.5, 4.4], target: [0, 0.5, -0.2] },
    },
    materials: [
      { name: 'Framed Ivory Molding', finish: 'Velvet Plaster', hex: '#F2ECE2' },
      { name: 'Solid Teak Headboard', finish: 'Hand-Finished Wood', hex: '#8E6947' },
      { name: 'Warm Stone Drapery', finish: 'Full-Height Linen', hex: '#C4B9AA' },
      { name: 'Bedside Brass Sconces', finish: '2700K Warm Glow', hex: '#C49F6E' },
    ],
  },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function buildRoomShell(mats: ArchitecturalMaterialSet, group: THREE.Group, isSoftwareGl: boolean) {
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 7.6), mats.oakFloor);
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = !isSoftwareGl;
  group.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.6, 0.18), mats.plasterWall);
  backWall.position.set(0, 1.8, -3.71);
  backWall.receiveShadow = !isSoftwareGl;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 7.6), mats.plasterWall);
  leftWall.position.set(-4.21, 1.8, 0);
  leftWall.receiveShadow = !isSoftwareGl;
  group.add(leftWall);

  // Architectural timber baseboard & recessed cove cornice
  const baseboardBack = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 0.04), mats.teakWood);
  baseboardBack.position.set(0, 0.06, -3.6);
  group.add(baseboardBack);

  const baseboardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 7.4), mats.teakWood);
  baseboardLeft.position.set(-4.1, 0.06, 0);
  group.add(baseboardLeft);

  const coveStrip = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.04, 0.08), mats.warmEmissive);
  coveStrip.position.set(0, 3.45, -3.54);
  group.add(coveStrip);

  const pelmet = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.18, 0.24), mats.teakWood);
  pelmet.position.set(0, 3.52, -3.48);
  group.add(pelmet);
}

function buildCompositeRoom(room: RoomKey, mats: ArchitecturalMaterialSet, isSoftwareGl: boolean): THREE.Group {
  const root = new THREE.Group();
  buildRoomShell(mats, root, isSoftwareGl);

  if (room === 'living') {
    // Grounded woven rug (Y >= 0.02 above floor to avoid Z-fighting)
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.03, 3.4), mats.taupeFabric);
    rug.position.set(-0.2, 0.015, -0.3);
    rug.receiveShadow = !isSoftwareGl;
    root.add(rug);

    // Composite Architectural Sofa Group (base + plinth + back + arms + 3 cushions)
    const sofa = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.02), mats.teakWood);
    plinth.position.set(0, 0.07, 0);
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.24, 0.96), mats.taupeFabric);
    seatBase.position.set(0, 0.26, 0.02);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.62, 0.22), mats.taupeFabric);
    backrest.position.set(0, 0.56, -0.38);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.98), mats.taupeFabric);
    armL.position.set(-1.48, 0.39, 0);
    const armR = armL.clone();
    armR.position.x = 1.48;
    sofa.add(plinth, seatBase, backrest, armL, armR);
    for (let i = -1; i <= 1; i++) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.16), mats.plasterWall);
      cushion.position.set(i * 0.92, 0.56, -0.2);
      cushion.rotation.x = -0.14;
      sofa.add(cushion);
    }
    sofa.position.set(-0.2, 0.03, -2.05);
    sofa.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = !isSoftwareGl;
        c.receiveShadow = !isSoftwareGl;
      }
    });
    root.add(sofa);

    // Sculptural Travertine Coffee Table Group
    const table = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.07, 36), mats.travertineStone);
    top.position.y = 0.38;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.36, 24), mats.teakWood);
    ped.position.y = 0.18;
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.015, 12, 48), mats.brushedBrass);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0.38;
    table.add(top, ped, brassRing);
    table.position.set(-0.2, 0.03, -0.35);
    root.add(table);

    // Sculpted Curved-Arm Lounge Chair Group
    const chair = new THREE.Group();
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.74), mats.taupeFabric);
    cSeat.position.y = 0.38;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.48, 0.14), mats.taupeFabric);
    cBack.position.set(0, 0.64, -0.3);
    cBack.rotation.x = -0.12;
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.76), mats.teakWood);
    frameL.position.set(-0.4, 0.28, 0);
    const frameR = frameL.clone();
    frameR.position.x = 0.4;
    chair.add(cSeat, cBack, frameL, frameR);
    chair.position.set(1.85, 0.03, -0.35);
    chair.rotation.y = -0.65;
    root.add(chair);

    // Pleated Brass Floor Lamp
    const lamp = new THREE.Group();
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 24), mats.travertineStone);
    lBase.position.y = 0.02;
    const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.56, 16), mats.brushedBrass);
    lStem.position.y = 0.8;
    const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.34, 28, 1, true), mats.warmEmissive);
    lShade.position.y = 1.62;
    lamp.add(lBase, lStem, lShade);
    lamp.position.set(2.1, 0.02, -1.9);
    root.add(lamp);

    // Full-Height Drapery along Left Wall Window Bay
    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 4.2), mats.charcoalMetal);
    windowFrame.position.set(-4.08, 1.6, -0.2);
    root.add(windowFrame);
    for (let f = 0; f < 10; f++) {
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 12), mats.sheerDrapery);
      fold.position.set(-3.92, 1.62, -2.0 + f * 0.4);
      root.add(fold);
    }

    // Framed Monochrome Gallery Wall Artwork
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.06), mats.teakWood);
    artFrame.position.set(-0.2, 1.85, -3.58);
    const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.91, 0.07), mats.travertineStone);
    artCanvas.position.set(-0.2, 1.85, -3.575);
    root.add(artFrame, artCanvas);
  } else if (room === 'dining') {
    // Coffered Timber Ceiling Beams
    for (let i = -2; i <= 2; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 6.2), mats.teakWood);
      beam.position.set(i * 1.4, 3.45, -0.4);
      root.add(beam);
    }

    // Honed Travertine Dining Table
    const dTable = new THREE.Group();
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 1.18), mats.travertineStone);
    dTop.position.y = 0.76;
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 24), mats.teakWood);
    leg1.position.set(-0.88, 0.36, 0);
    const leg2 = leg1.clone();
    leg2.position.x = 0.88;
    dTable.add(dTop, leg1, leg2);
    dTable.position.set(0, 0.02, -0.2);
    root.add(dTable);

    // 6 Dining Chairs around table
    const makeChair = (x: number, z: number, rotY: number) => {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), mats.taupeFabric);
      seat.position.y = 0.46;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.44, 0.08), mats.teakWood);
      back.position.set(0, 0.7, -0.2);
      for (const lx of [-0.2, 0.2]) {
        for (const lz of [-0.18, 0.18]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.45, 10), mats.teakWood);
          leg.position.set(lx, 0.225, lz);
          g.add(leg);
        }
      }
      g.add(seat, back);
      g.position.set(x, 0.02, z);
      g.rotation.y = rotY;
      return g;
    };
    [-0.85, 0, 0.85].forEach((x) => {
      root.add(makeChair(x, -1.02, 0));
      root.add(makeChair(x, 0.62, Math.PI));
    });

    // Sculptural Brass Chandelier
    const chandelier = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 12), mats.brushedBrass);
    rod.position.y = 2.8;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.04), mats.brushedBrass);
    bar.position.y = 2.24;
    chandelier.add(rod, bar);
    [-0.65, 0, 0.65].forEach((gx) => {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mats.warmEmissive);
      globe.position.set(gx, 2.12, 0);
      chandelier.add(globe);
    });
    chandelier.position.set(0, 0, -0.2);
    root.add(chandelier);

    // Bronze Sliding Glass Threshold Partition
    const partition = new THREE.Group();
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 0.09), mats.charcoalMetal);
    frameOuter.position.set(0, 1.4, -3.15);
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(3.96, 2.6, 0.03), mats.tintedGlass);
    glassPane.position.set(0, 1.4, -3.15);
    glassPane.renderOrder = 2;
    partition.add(frameOuter, glassPane);
    root.add(partition);
  } else if (room === 'kitchen') {
    // Back Fluted Sage Kitchen Run
    const lowerCab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.86, 0.68), mats.flutedSage);
    lowerCab.position.set(0, 0.43, -3.25);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.06, 0.74), mats.travertineStone);
    counter.position.set(0, 0.89, -3.24);
    const splash = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.66, 0.05), mats.travertineStone);
    splash.position.set(0, 1.25, -3.57);
    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 0.4), mats.flutedSage);
    upperCab.position.set(-0.9, 2.04, -3.38);
    // Warm Timber Open Shelving Unit
    const openShelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 0.36), mats.teakWood);
    openShelfFrame.position.set(1.9, 2.04, -3.4);
    const underLight = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.025, 0.04), mats.warmEmissive);
    underLight.position.set(0, 1.59, -3.45);
    root.add(lowerCab, counter, splash, upperCab, openShelfFrame, underLight);

    // Sculptural Kitchen Island
    const island = new THREE.Group();
    const islandBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.88, 1.05), mats.flutedSage);
    islandBody.position.y = 0.44;
    const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.07, 1.2), mats.travertineStone);
    islandTop.position.y = 0.915;
    const brassKick = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.98), mats.brushedBrass);
    brassKick.position.y = 0.04;
    island.add(islandBody, islandTop, brassKick);
    island.position.set(0, 0.02, -0.55);
    root.add(island);

    // 3 Counter Stools
    [-0.85, 0, 0.85].forEach((sx) => {
      const stool = new THREE.Group();
      const sTop = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.08, 20), mats.taupeFabric);
      sTop.position.y = 0.66;
      const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.64, 14), mats.charcoalMetal);
      sLeg.position.y = 0.32;
      const sFoot = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 10, 24), mats.brushedBrass);
      sFoot.rotation.x = Math.PI / 2;
      sFoot.position.y = 0.22;
      stool.add(sTop, sLeg, sFoot);
      stool.position.set(sx, 0.02, 0.32);
      root.add(stool);
    });
  } else {
    // Master Bedroom Sanctuary
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.03, 3.6), mats.taupeFabric);
    rug.position.set(0, 0.015, -0.6);
    root.add(rug);

    // Framed Plaster Wall Moldings
    [-2.2, 0, 2.2].forEach((mx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.4, 0.04), mats.plasterWall);
      panel.position.set(mx, 1.65, -3.58);
      root.add(panel);
    });

    // Composite King Bed Group
    const bed = new THREE.Group();
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.32, 0.14), mats.teakWood);
    headboard.position.set(0, 0.68, -1.16);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.28, 2.24), mats.teakWood);
    frame.position.set(0, 0.16, 0);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.28, 2.12), mats.plasterWall);
    mattress.position.set(0, 0.42, 0.02);
    const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 0.82), mats.taupeFabric);
    throwBlanket.position.set(0, 0.54, 0.66);
    const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.42), mats.taupeFabric);
    pillowL.position.set(-0.46, 0.66, -0.78);
    pillowL.rotation.x = 0.2;
    const pillowR = pillowL.clone();
    pillowR.position.x = 0.46;
    bed.add(headboard, frame, mattress, throwBlanket, pillowL, pillowR);
    bed.position.set(0, 0.03, -2.2);
    root.add(bed);

    // Pair of Bedside Tables + Brass Wall Sconces
    [-1.62, 1.62].forEach((nx) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.46), mats.teakWood);
      stand.position.set(nx, 0.26, -3.18);
      const standTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.48), mats.travertineStone);
      standTop.position.set(nx, 0.52, -3.18);
      const sconceBack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), mats.brushedBrass);
      sconceBack.rotation.x = Math.PI / 2;
      sconceBack.position.set(nx, 1.38, -3.58);
      const sconceGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.24, 16), mats.warmEmissive);
      sconceGlow.position.set(nx, 1.46, -3.48);
      root.add(stand, standTop, sconceBack, sconceGlow);
    });

    // Flush Floor-to-Ceiling Wardrobe Run on Left Wall
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.2, 4.4), mats.plasterWall);
    wardrobe.position.set(-3.78, 1.62, -0.2);
    const wardrobeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.16, 0.08), mats.brushedBrass);
    wardrobeTrim.position.set(-3.45, 1.62, -0.2);
    root.add(wardrobe, wardrobeTrim);
  }

  return root;
}

interface ArchitecturalViewer3DProps {
  initialRoom?: RoomKey;
  externalGlbUrl?: string;
  heightClass?: string;
  showUploadTester?: boolean;
  onRoomChange?: (room: RoomKey) => void;
}

export const ArchitecturalViewer3D: React.FC<ArchitecturalViewer3DProps> = ({
  initialRoom = 'living',
  externalGlbUrl,
  heightClass = 'h-[66vh] min-h-[480px] max-h-[760px]',
  showUploadTester = true,
  onRoomChange,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [activeRoom, setActiveRoom] = useState<RoomKey>(initialRoom);
  const [activeAngle, setActiveAngle] = useState<CameraAngleKey>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showMaterials, setShowMaterials] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [photoFallbackMode, setPhotoFallbackMode] = useState(false);
  const [loadedModelLabel, setLoadedModelLabel] = useState<string | null>(
    externalGlbUrl ? 'Approved Studio .GLB Model' : null
  );
  const [glbError, setGlbError] = useState<string | null>(null);
  const [loadingGlb, setLoadingGlb] = useState(false);

  // Refs for imperative Three.js commands without tearing down WebGL context
  const apiRef = useRef<{
    setRoom: (room: RoomKey, angle: CameraAngleKey) => void;
    setAngle: (room: RoomKey, angle: CameraAngleKey) => void;
    loadGlb: (url: string, label: string) => void;
    resetSample: (room: RoomKey) => void;
  } | null>(null);

  useEffect(() => {
    setActiveRoom(initialRoom);
    apiRef.current?.setRoom(initialRoom, 'hero');
  }, [initialRoom]);

  useEffect(() => {
    if (externalGlbUrl) {
      apiRef.current?.loadGlb(externalGlbUrl, 'Approved Studio .GLB Model');
    }
  }, [externalGlbUrl]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (photoFallbackMode) return;
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL Guard (Three.js Skill Directive)
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#161412');
    scene.fog = new THREE.FogExp2('#161412', 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const initCam = STUDIO_3D_ROOMS[initialRoom].cameras.hero;
    camera.position.set(...initCam.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory RoomEnvironment IBL reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Balanced Architectural 3-Point Rig + Warm/Cool Contrast
    const hemi = new THREE.HemisphereLight('#E7EFF8', '#4A3C2E', 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF3E0', 1.55);
    keyLight.position.set(6, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const warmFill = new THREE.PointLight('#FFD8A6', 3.2, 14, 1.8);
    warmFill.position.set(0, 2.9, -1.6);
    scene.add(warmFill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.minDistance = 2.1;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const mats = createArchitecturalMaterials(renderer, isSoftwareGl);
    const modelHost = new THREE.Group();
    scene.add(modelHost);

    let currentGroup: THREE.Object3D = buildCompositeRoom(initialRoom, mats, isSoftwareGl);
    modelHost.add(currentGroup);

    // On-demand render scheduler with software-WebGL fence pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isTransitioning = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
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

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (isTransitioning) {
          const lambda = 6.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);

          if (
            camera.position.distanceTo(_targetPos) < 0.025 &&
            controls.target.distanceTo(_targetLook) < 0.025
          ) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            isTransitioning = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel camera glide when user grabs controls manually
    const onControlStart = () => {
      isTransitioning = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(draco);

    const swapRoom = (room: RoomKey, angle: CameraAngleKey) => {
      modelHost.remove(currentGroup);
      currentGroup = buildCompositeRoom(room, mats, isSoftwareGl);
      modelHost.add(currentGroup);
      setLoadedModelLabel(null);
      setGlbError(null);
      const preset = STUDIO_3D_ROOMS[room].cameras[angle];
      _targetPos.set(...preset.pos);
      _targetLook.set(...preset.target);
      isTransitioning = true;
      lastTime = performance.now();
      requestRender();
    };

    const glideCamera = (room: RoomKey, angle: CameraAngleKey) => {
      const preset = STUDIO_3D_ROOMS[room].cameras[angle];
      _targetPos.set(...preset.pos);
      _targetLook.set(...preset.target);
      isTransitioning = true;
      lastTime = performance.now();
      requestRender();
    };

    const loadExternalGlb = (url: string, label: string) => {
      setLoadingGlb(true);
      setGlbError(null);
      gltfLoader.load(
        url,
        (gltf) => {
          modelHost.remove(currentGroup);
          const loaded = gltf.scene;
          const box = new THREE.Box3().setFromObject(loaded);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scale = 6.2 / maxDim;
          loaded.scale.setScalar(scale);
          loaded.position.sub(center.multiplyScalar(scale));
          loaded.position.y += (size.y * scale) / 2;
          loaded.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = !isSoftwareGl;
              child.receiveShadow = !isSoftwareGl;
            }
          });
          currentGroup = loaded;
          modelHost.add(loaded);
          setLoadedModelLabel(label);
          setLoadingGlb(false);
          _targetPos.set(5.6, 2.5, 5.8);
          _targetLook.set(0, 1.2, 0);
          isTransitioning = true;
          requestRender();
        },
        undefined,
        () => {
          setLoadingGlb(false);
          setGlbError('Could not load .GLB/.GLTF asset. Displaying LIKAH Sample Spatial Room.');
        }
      );
    };

    apiRef.current = {
      setRoom: swapRoom,
      setAngle: glideCamera,
      loadGlb: loadExternalGlb,
      resetSample: (room: RoomKey) => swapRoom(room, 'hero'),
    };

    if (externalGlbUrl) {
      loadExternalGlb(externalGlbUrl, 'Approved Studio .GLB Model');
    } else {
      requestRender();
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      draco.dispose();
      mats.dispose();
      envRT.dispose();
      renderer.dispose();
      apiRef.current = null;
    };
  }, [photoFallbackMode, initialRoom, externalGlbUrl]);

  const handleRoomSelect = useCallback(
    (room: RoomKey) => {
      setActiveRoom(room);
      setActiveAngle('hero');
      onRoomChange?.(room);
      apiRef.current?.setRoom(room, 'hero');
    },
    [onRoomChange]
  );

  const handleAngleSelect = (angle: CameraAngleKey) => {
    setActiveAngle(angle);
    apiRef.current?.setAngle(activeRoom, angle);
  };

  const handleLocalGlbFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    apiRef.current?.loadGlb(blobUrl, file.name);
    e.target.value = '';
  };

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  const spec = STUDIO_3D_ROOMS[activeRoom];

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${isFullscreen ? 'h-screen' : heightClass} bg-[#161412] border border-[#FAF8F4]/12 overflow-hidden select-none`}
    >
      {/* Isolated WebGL Mount Container OR High-Res Authentic Photo Fallback */}
      {!photoFallbackMode ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="relative w-full h-full">
          <img
            src={spec.fallbackPhoto}
            alt={`Authentic LIKAH ${spec.label} photograph`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-transparent to-[#141311]/45" />
        </div>
      )}

      {/* Minimal Top-Left Spec Header (Unobstructed Center Viewport) */}
      <div className="pointer-events-none absolute top-5 left-5 right-5 flex items-start justify-between gap-4 z-10">
        <div className="bg-[#141311]/88 border border-[#FAF8F4]/12 px-4 py-2.5 max-w-md">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#B59168]">
            <Compass className="w-3.5 h-3.5" />
            <span>
              {loadedModelLabel
                ? loadedModelLabel
                : photoFallbackMode
                  ? 'LIKAH Authentic Photograph View'
                  : 'Sample Spatial Model · Ready for Studio .GLB'}
            </span>
          </div>
          <p className="mt-1 font-editorial text-xl text-[#FAF8F4] leading-tight">
            {spec.label}
          </p>
          <p className="text-[11px] text-[#C7BEB1] mt-0.5 hidden sm:block">{spec.subtitle}</p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPhotoFallbackMode((prev) => !prev)}
            className="cursor-pointer inline-flex items-center gap-1.5 bg-[#141311]/88 border border-[#FAF8F4]/16 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#FAF8F4] hover:border-[#B59168] transition-colors"
            title="Switch between Interactive 3D and Authentic Photo Reference"
          >
            <Eye className="w-3.5 h-3.5 text-[#B59168]" />
            <span className="hidden sm:inline">{photoFallbackMode ? 'Open 3D' : 'Photo View'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Enter fullscreen 3D view'}
            className="cursor-pointer bg-[#141311]/88 border border-[#FAF8F4]/16 p-2 text-[#FAF8F4] hover:border-[#B59168] transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Loading / Error Notice */}
      {(loadingGlb || glbError) && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 bg-[#141311]/95 border border-[#B59168]/50 px-4 py-2 text-xs text-[#FAF8F4]">
          {loadingGlb ? 'Loading 3D .GLB model...' : glbError}
        </div>
      )}

      {/* Material Spec Strip (Docked directly above Bottom Dock when toggled — never covers center) */}
      {showMaterials && !dockCollapsed && (
        <div className="absolute bottom-[88px] left-1/2 -translate-x-1/2 z-20 w-[min(920px,94vw)] bg-[#141311]/95 border border-[#FAF8F4]/16 px-4 py-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {spec.materials.map((m) => (
              <div key={m.name} className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: m.hex }}
                  className="w-5 h-5 border border-[#FAF8F4]/25 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#FAF8F4] truncate">{m.name}</p>
                  <p className="text-[10px] text-[#8B7F71] truncate">{m.finish}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Clutter, Zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(920px,94vw)]">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="cursor-pointer mb-1.5 inline-flex items-center gap-1.5 bg-[#141311]/92 border border-[#FAF8F4]/16 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#DDD6CB] hover:text-[#FAF8F4]"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#B59168]" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#B59168]" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#141311]/95 border border-[#FAF8F4]/16 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Room Navigation */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(STUDIO_3D_ROOMS) as RoomKey[]).map((key) => {
                const isActive = activeRoom === key && !loadedModelLabel;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleRoomSelect(key)}
                    className={`cursor-pointer px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#FAF8F4] text-[#141311] font-medium'
                        : 'text-[#DDD6CB] hover:text-[#FAF8F4] border border-transparent hover:border-[#FAF8F4]/20'
                    }`}
                  >
                    {STUDIO_3D_ROOMS[key].label}
                  </button>
                );
              })}
            </div>

            {/* Camera Presets + Materials + GLB Upload */}
            <div className="flex flex-wrap items-center gap-2">
              {!photoFallbackMode && (
                <div className="flex items-center border border-[#FAF8F4]/15">
                  {(['hero', 'detail', 'plan'] as CameraAngleKey[]).map((ang) => (
                    <button
                      key={ang}
                      type="button"
                      onClick={() => handleAngleSelect(ang)}
                      className={`cursor-pointer px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                        activeAngle === ang
                          ? 'bg-[#9E7B56] text-[#FAF8F4]'
                          : 'text-[#C7BEB1] hover:text-[#FAF8F4]'
                      }`}
                    >
                      {ang === 'hero' ? 'Wide' : ang === 'detail' ? 'Detail' : 'Plan'}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowMaterials((p) => !p)}
                className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors ${
                  showMaterials
                    ? 'border-[#B59168] text-[#B59168]'
                    : 'border-[#FAF8F4]/15 text-[#DDD6CB] hover:text-[#FAF8F4]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Materials</span>
              </button>

              {showUploadTester && !photoFallbackMode && (
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border border-[#FAF8F4]/15 text-[#DDD6CB] hover:border-[#B59168] hover:text-[#FAF8F4] transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#B59168]" />
                  <span>Load .GLB</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleLocalGlbFile}
                    className="hidden"
                  />
                </label>
              )}

              {loadedModelLabel && (
                <button
                  type="button"
                  onClick={() => apiRef.current?.resetSample(activeRoom)}
                  className="cursor-pointer inline-flex items-center gap-1 px-2 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#B59168] hover:text-[#FAF8F4]"
                  title="Reset to Sample Room"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

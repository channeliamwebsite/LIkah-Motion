import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPavilionTextures } from './proceduralTextures';

export type LightingMood = 'morning' | 'golden' | 'evening';
export type CameraPresetId = 'overview' | 'hearth' | 'timber' | 'vista';
export type HotspotId = 'hearth' | 'sofa' | 'table' | 'screen' | 'luminaire';

export interface PavilionHotspot {
  id: HotspotId;
  title: string;
  discipline: string;
  material: string;
  description: string;
  position: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const PAVILION_HOTSPOTS: PavilionHotspot[] = [
  {
    id: 'hearth',
    title: 'Monolithic Travertine Wall & Hearth',
    discipline: 'Architecture · Materiality',
    material: 'Vein-Cut Honed Travertine & Recessed Bronze Cove',
    description:
      'Floor-to-ceiling natural travertine blocks anchored by a cantilevered stone hearth bench and warm 2700K indirect grazing illumination.',
    position: [0, 1.85, -3.5],
    cameraPos: [0.4, 2.0, 2.1],
    cameraTarget: [0, 1.55, -3.4],
  },
  {
    id: 'sofa',
    title: 'Low-Profile Modular Bouclé Sofa',
    discipline: 'Bespoke Furniture Design',
    material: 'Unbleached Oatmeal Bouclé & Smoked Walnut Plinth',
    description:
      'Custom-proportioned three-bay architectural seating raised on a recessed shadow plinth to preserve floor continuity and low horizon sightlines.',
    position: [-0.3, 0.92, -0.7],
    cameraPos: [2.8, 1.75, 2.3],
    cameraTarget: [-0.3, 0.72, -0.7],
  },
  {
    id: 'table',
    title: 'Carved Stone Plinth Coffee Table',
    discipline: 'Furniture · Craft',
    material: 'Solid Honed Travertine & Hand-Thrown Stoneware',
    description:
      'Dual asymmetrical carved travertine monoliths supporting a bevel-edged slab top, paired with matte ceramic vessels and studio monographs.',
    position: [-0.25, 0.56, 0.85],
    cameraPos: [2.25, 1.55, 2.95],
    cameraTarget: [-0.25, 0.45, 0.85],
  },
  {
    id: 'screen',
    title: 'Burmese Teak Architectural Louvers',
    discipline: 'Interior Architecture · Joinery',
    material: 'Seasoned Burmese Teak & Dark Bronze Channels',
    description:
      'Full-height vertical timber fins modulate daylight, define circulation zones softly, and introduce acoustic warmth against natural stone.',
    position: [3.65, 1.7, -0.9],
    cameraPos: [0.2, 1.95, 2.6],
    cameraTarget: [3.55, 1.55, -0.8],
  },
  {
    id: 'luminaire',
    title: 'Brushed Bronze Arc Floor Luminaire',
    discipline: 'Bespoke Furnishings · Lighting',
    material: 'Satin Brushed Bronze & Honed Stone Base',
    description:
      'Sculptural cantilevered arc lamp casting a focused warm reading pool across the lounge zone as twilight settles over the courtyard.',
    position: [-2.45, 2.1, -1.55],
    cameraPos: [1.1, 2.0, 2.2],
    cameraTarget: [-2.1, 1.55, -1.4],
  },
];

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Pavilion Overview',
    pos: [4.35, 2.35, 5.1],
    target: [-0.25, 1.15, -0.85],
  },
  hearth: {
    label: 'Hearth & Seating',
    pos: [-1.85, 1.75, 3.65],
    target: [0.1, 1.15, -1.55],
  },
  timber: {
    label: 'Timber & Craft',
    pos: [-2.9, 2.0, 3.2],
    target: [2.6, 1.4, -0.7],
  },
  vista: {
    label: 'Courtyard Glazing',
    pos: [3.4, 1.85, -1.6],
    target: [-3.4, 1.35, 0.4],
  },
};

const LIGHTING_CONFIGS: Record<
  LightingMood,
  {
    bg: string;
    fogColor: string;
    keyColor: string;
    keyIntensity: number;
    keyPos: [number, number, number];
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    lampIntensity: number;
    coveEmissive: number;
    skyBackdrop: string;
  }
> = {
  morning: {
    bg: '#DDD7CC',
    fogColor: '#DDD7CC',
    keyColor: '#FFF6E8',
    keyIntensity: 2.55,
    keyPos: [-6.5, 7.2, 4.2],
    hemiSky: '#DCE6F2',
    hemiGround: '#9E8D7B',
    hemiIntensity: 1.05,
    lampIntensity: 0.75,
    coveEmissive: 0.65,
    skyBackdrop: '#DCE4EC',
  },
  golden: {
    bg: '#C7B8A3',
    fogColor: '#C7B8A3',
    keyColor: '#FFCE96',
    keyIntensity: 2.85,
    keyPos: [-8.2, 4.2, 3.8],
    hemiSky: '#C4CFD9',
    hemiGround: '#826A53',
    hemiIntensity: 0.85,
    lampIntensity: 2.1,
    coveEmissive: 1.45,
    skyBackdrop: '#DEC1A0',
  },
  evening: {
    bg: '#14171D',
    fogColor: '#14171D',
    keyColor: '#6D88AD',
    keyIntensity: 0.85,
    keyPos: [-5.5, 5.5, 3.5],
    hemiSky: '#293548',
    hemiGround: '#241B14',
    hemiIntensity: 0.55,
    lampIntensity: 4.4,
    coveEmissive: 2.5,
    skyBackdrop: '#1A2230',
  },
};

// Reusable scratch vectors (zero GC in render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _dummy = new THREE.Object3D();

interface SceneContentProps {
  mood: LightingMood;
  cameraPreset: CameraPresetId;
  selectedHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId | null) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  isSoftwareGl: boolean;
}

const StudioEnvironmentSetup: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();
    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);
  return null;
};

const PavilionSceneContent: React.FC<SceneContentProps> = ({
  mood,
  cameraPreset,
  selectedHotspot,
  onSelectHotspot,
  scrollProgressRef,
  isSoftwareGl,
}) => {
  const { gl, scene, camera, pointer } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const userDraggingRef = useRef(false);
  const userTookControlRef = useRef(false);
  const [hoveredHotspot, setHoveredHotspot] = useState<HotspotId | null>(null);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const arcLampLightRef = useRef<THREE.PointLight>(null);
  const pendantLightRef = useRef<THREE.PointLight>(null);
  const hearthGlowRef = useRef<THREE.PointLight>(null);
  const coveMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const skyPlaneMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const louverInstancedRef = useRef<THREE.InstancedMesh>(null);
  const ceilingInstancedRef = useRef<THREE.InstancedMesh>(null);
  const foliageInstancedRef = useRef<THREE.InstancedMesh>(null);

  // Release manual orbit override when preset or hotspot changes
  useEffect(() => {
    userTookControlRef.current = false;
  }, [cameraPreset, selectedHotspot]);

  // Procedural high-craft PBR texture library
  const textures = useMemo(() => {
    return createPavilionTextures(gl.capabilities.getMaxAnisotropy());
  }, [gl]);

  useEffect(() => {
    return () => textures.dispose();
  }, [textures]);

  // Arc lamp curved TubeGeometry & sculpted planter LatheGeometry
  const { arcCurveGeo, planterGeo, trunkGeo } = useMemo(() => {
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.36, 0),
      new THREE.Vector3(0, 1.95, 0),
      new THREE.Vector3(0.28, 2.34, 0.14),
      new THREE.Vector3(0.86, 2.28, 0.42),
      new THREE.Vector3(1.18, 2.02, 0.56),
    ]);
    const arcGeo = new THREE.TubeGeometry(arcCurve, 36, 0.022, 12, false);

    const planterPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.34, 0.44),
      new THREE.Vector2(0.30, 0.56),
      new THREE.Vector2(0.27, 0.56),
      new THREE.Vector2(0.27, 0.48),
    ];
    const pGeo = new THREE.LatheGeometry(planterPts, 28);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.45, 0),
      new THREE.Vector3(0.04, 1.05, -0.02),
      new THREE.Vector3(-0.03, 1.58, 0.05),
      new THREE.Vector3(0.06, 2.05, -0.02),
    ]);
    const tGeo = new THREE.TubeGeometry(trunkCurve, 18, 0.042, 10, false);

    return { arcCurveGeo: arcGeo, planterGeo: pGeo, trunkGeo: tGeo };
  }, []);

  useEffect(() => {
    return () => {
      arcCurveGeo.dispose();
      planterGeo.dispose();
      trunkGeo.dispose();
    };
  }, [arcCurveGeo, planterGeo, trunkGeo]);

  // Populate InstancedMesh for Burmese teak architectural louvers, ceiling battens, and indoor olive tree canopy
  useEffect(() => {
    // 1. Vertical Teak Louver Screen (28 precision timber fins)
    if (louverInstancedRef.current) {
      const count = 28;
      for (let i = 0; i < count; i++) {
        const z = -3.35 + i * 0.22;
        _dummy.position.set(3.88, 1.85, z);
        _dummy.rotation.set(0, 0.18, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        louverInstancedRef.current.setMatrixAt(i, _dummy.matrix);
        const tint = 0.92 + ((i * 37) % 15) * 0.011;
        _colorA.setRGB(tint, tint * 0.96, tint * 0.92);
        louverInstancedRef.current.setColorAt(i, _colorA);
      }
      louverInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (louverInstancedRef.current.instanceColor) {
        louverInstancedRef.current.instanceColor.needsUpdate = true;
      }
      louverInstancedRef.current.computeBoundingSphere();
    }

    // 2. Linear Teak Acoustic Ceiling Battens (32 slats)
    if (ceilingInstancedRef.current) {
      const count = 32;
      for (let i = 0; i < count; i++) {
        const x = -4.2 + i * 0.27;
        _dummy.position.set(x, 3.68, -0.35);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        ceilingInstancedRef.current.setMatrixAt(i, _dummy.matrix);
      }
      ceilingInstancedRef.current.instanceMatrix.needsUpdate = true;
      ceilingInstancedRef.current.computeBoundingSphere();
    }

    // 3. Organic Olive Tree Canopy Foliage (96 instanced clusters with natural olive tint variation)
    if (foliageInstancedRef.current) {
      const count = 96;
      for (let i = 0; i < count; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 0.26 + ((i * 17) % 10) * 0.055;
        const x = Math.sin(phi) * Math.cos(theta) * r * 1.15;
        const y = 2.08 + Math.cos(phi) * r * 0.85;
        const z = Math.sin(phi) * Math.sin(theta) * r * 1.05;
        const s = 0.72 + ((i * 23) % 10) * 0.055;
        _dummy.position.set(x, y, z);
        _dummy.rotation.set(phi * 0.6, theta, i * 0.3);
        _dummy.scale.set(s * 1.2, s * 0.7, s);
        _dummy.updateMatrix();
        foliageInstancedRef.current.setMatrixAt(i, _dummy.matrix);
        const greenShift = ((i * 13) % 10) * 0.018;
        _colorA.setRGB(0.24 + greenShift, 0.34 + greenShift * 1.1, 0.21 + greenShift * 0.7);
        foliageInstancedRef.current.setColorAt(i, _colorA);
      }
      foliageInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (foliageInstancedRef.current.instanceColor) {
        foliageInstancedRef.current.instanceColor.needsUpdate = true;
      }
      foliageInstancedRef.current.computeBoundingSphere();
    }
  }, []);

  // Cursor feedback when hovering 3D interactive elements
  useEffect(() => {
    document.body.style.cursor = hoveredHotspot ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredHotspot]);

  // Smooth exponential damping for camera choreography, scroll parallax & lighting mood transitions
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const cfg = LIGHTING_CONFIGS[mood];

    // Smooth atmospheric lighting & horizon transition
    _colorA.set(cfg.bg);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(_colorA, 1 - Math.exp(-3.5 * delta));
    } else {
      scene.background = _colorA.clone();
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(_colorA, 1 - Math.exp(-3.5 * delta));
    }

    if (keyLightRef.current) {
      _colorB.set(cfg.keyColor);
      keyLightRef.current.color.lerp(_colorB, 1 - Math.exp(-4 * delta));
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        cfg.keyIntensity,
        4,
        delta
      );
      keyLightRef.current.position.x = THREE.MathUtils.damp(
        keyLightRef.current.position.x,
        cfg.keyPos[0],
        3.5,
        delta
      );
      keyLightRef.current.position.y = THREE.MathUtils.damp(
        keyLightRef.current.position.y,
        cfg.keyPos[1],
        3.5,
        delta
      );
    }

    if (hemiLightRef.current) {
      _colorB.set(cfg.hemiSky);
      hemiLightRef.current.color.lerp(_colorB, 1 - Math.exp(-4 * delta));
      hemiLightRef.current.intensity = THREE.MathUtils.damp(
        hemiLightRef.current.intensity,
        cfg.hemiIntensity,
        4,
        delta
      );
    }

    if (arcLampLightRef.current) {
      arcLampLightRef.current.intensity = THREE.MathUtils.damp(
        arcLampLightRef.current.intensity,
        cfg.lampIntensity,
        4,
        delta
      );
    }
    if (pendantLightRef.current) {
      pendantLightRef.current.intensity = THREE.MathUtils.damp(
        pendantLightRef.current.intensity,
        cfg.lampIntensity * 0.72,
        4,
        delta
      );
    }
    if (hearthGlowRef.current) {
      hearthGlowRef.current.intensity = THREE.MathUtils.damp(
        hearthGlowRef.current.intensity,
        cfg.lampIntensity * 0.55 + Math.sin(state.clock.elapsedTime * 2.2) * 0.08,
        5,
        delta
      );
    }
    if (coveMatRef.current) {
      coveMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        coveMatRef.current.emissiveIntensity,
        cfg.coveEmissive,
        4,
        delta
      );
    }
    if (skyPlaneMatRef.current) {
      _colorB.set(cfg.skyBackdrop);
      skyPlaneMatRef.current.color.lerp(_colorB, 1 - Math.exp(-3.5 * delta));
    }

    // Smooth camera choreography (scroll-linked + preset + mouse parallax) unless user manually orbited
    if (!userDraggingRef.current && !userTookControlRef.current) {
      const activeSpot = selectedHotspot
        ? PAVILION_HOTSPOTS.find((h) => h.id === selectedHotspot)
        : null;

      if (activeSpot) {
        _targetPos.set(activeSpot.cameraPos[0], activeSpot.cameraPos[1], activeSpot.cameraPos[2]);
        _targetLook.set(
          activeSpot.cameraTarget[0],
          activeSpot.cameraTarget[1],
          activeSpot.cameraTarget[2]
        );
      } else {
        const preset = CAMERA_PRESETS[cameraPreset];
        // Subtle scroll-driven camera orbit in overview mode
        const scrollDrift =
          cameraPreset === 'overview' ? (scrollProgressRef.current - 0.5) * 1.45 : 0;
        const mouseOffsetX = pointer.x * 0.34;
        const mouseOffsetY = pointer.y * 0.16;

        _targetPos.set(
          preset.pos[0] + scrollDrift + mouseOffsetX,
          preset.pos[1] + mouseOffsetY,
          preset.pos[2] - Math.abs(scrollDrift) * 0.25
        );
        _targetLook.set(preset.target[0], preset.target[1], preset.target[2]);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.8, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.8, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.8, delta);

      if (controlsRef.current) {
        controlsRef.current.target.x = THREE.MathUtils.damp(
          controlsRef.current.target.x,
          _targetLook.x,
          4.2,
          delta
        );
        controlsRef.current.target.y = THREE.MathUtils.damp(
          controlsRef.current.target.y,
          _targetLook.y,
          4.2,
          delta
        );
        controlsRef.current.target.z = THREE.MathUtils.damp(
          controlsRef.current.target.z,
          _targetLook.z,
          4.2,
          delta
        );
        controlsRef.current.update();
      } else {
        camera.lookAt(_targetLook);
      }
    }
  });

  const handleObjectClick = (id: HotspotId, e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelectHotspot(selectedHotspot === id ? null : id);
  };

  return (
    <>
      <color attach="background" args={['#C7B8A3']} />
      <fogExp2 attach="fog" args={['#C7B8A3', 0.036]} />

      <StudioEnvironmentSetup />

      {/* Balanced 3-Point Architectural Lighting Rig */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#C4CFD9', '#826A53', 0.85]}
        position={[0, 12, 0]}
      />
      <directionalLight
        ref={keyLightRef}
        position={[-8.2, 4.2, 3.8]}
        intensity={2.85}
        color="#FFCE96"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[6, 3.5, 5]} intensity={0.42} color="#D8E0EA" />

      {/* Warm Interior Architectural Luminaires */}
      <pointLight
        ref={arcLampLightRef}
        position={[-1.4, 2.02, -1.0]}
        intensity={2.1}
        distance={7.5}
        decay={2}
        color="#FFBE7B"
      />
      <pointLight
        ref={pendantLightRef}
        position={[-0.25, 2.52, 0.35]}
        intensity={1.5}
        distance={8.5}
        decay={2}
        color="#FFD29D"
      />
      <pointLight
        ref={hearthGlowRef}
        position={[0, 0.92, -3.28]}
        intensity={1.1}
        distance={4.5}
        decay={2}
        color="#FF9B54"
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.06}
        enablePan={false}
        minDistance={2.4}
        maxDistance={9.2}
        minPolarAngle={0.42}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minAzimuthAngle={-Math.PI * 0.42}
        maxAzimuthAngle={Math.PI * 0.56}
        onStart={() => {
          userDraggingRef.current = true;
          userTookControlRef.current = true;
        }}
        onEnd={() => {
          userDraggingRef.current = false;
        }}
      />

      {/* =================================================================
          1. ARCHITECTURAL PAVILION SHELL
         ================================================================= */}
      <group>
        {/* Main Honed Limestone Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 16]} />
          <meshStandardMaterial
            map={textures.limestoneFloorMap}
            roughness={0.62}
            metalness={0.04}
          />
        </mesh>

        {/* Exterior Courtyard Reflecting Water Basin outside floor-to-ceiling glazing */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6.8, -0.02, -0.4]}>
          <planeGeometry args={[4.6, 12]} />
          <meshPhysicalMaterial
            color="#293534"
            roughness={0.08}
            metalness={0.18}
            clearcoat={0.9}
          />
        </mesh>

        {/* Exterior Sky/Horizon Backdrop beyond courtyard */}
        <mesh position={[-9.8, 3.2, -0.5]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[20, 11]} />
          <meshBasicMaterial ref={skyPlaneMatRef} color="#DEC1A0" />
        </mesh>

        {/* Exterior Garden Architectural Wall */}
        <mesh position={[-8.8, 1.35, -0.5]} receiveShadow>
          <boxGeometry args={[0.35, 2.7, 13.5]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.86} />
        </mesh>

        {/* Back Feature Wall — Vein-Cut Honed Travertine + Hearth */}
        <group
          onClick={(e) => handleObjectClick('hearth', e)}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredHotspot('hearth');
          }}
          onPointerOut={() => setHoveredHotspot(null)}
        >
          {/* Main Travertine Wall */}
          <mesh position={[0, 1.9, -3.75]} receiveShadow castShadow>
            <boxGeometry args={[8.6, 3.8, 0.3]} />
            <meshStandardMaterial
              map={textures.travertineMap}
              bumpMap={textures.travertineBump}
              bumpScale={0.015}
              roughness={0.74}
              metalness={0.02}
            />
          </mesh>

          {/* Cantilevered Monolithic Stone Hearth Bench */}
          <mesh position={[0, 0.38, -3.26]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 0.24, 0.72]} />
            <meshStandardMaterial map={textures.travertineMap} roughness={0.58} metalness={0.04} />
          </mesh>
          {/* Recessed Dark Bronze Hearth Plinth */}
          <mesh position={[0, 0.13, -3.38]}>
            <boxGeometry args={[5.9, 0.26, 0.44]} />
            <meshStandardMaterial color="#1E1B18" roughness={0.55} metalness={0.45} />
          </mesh>
          {/* Linear Architectural Fireplace Recess */}
          <mesh position={[0, 0.86, -3.57]}>
            <boxGeometry args={[1.95, 0.42, 0.12]} />
            <meshStandardMaterial color="#151311" roughness={0.85} />
          </mesh>
          {/* Warm Linear Hearth Ember Bar */}
          <mesh position={[0, 0.72, -3.52]}>
            <boxGeometry args={[1.45, 0.05, 0.05]} />
            <meshStandardMaterial
              color="#FF9B54"
              emissive="#FF7F2A"
              emissiveIntensity={2.2}
              roughness={0.3}
            />
          </mesh>

          {/* Vertical Recessed Brushed Bronze Architectural Reveal */}
          <mesh position={[-2.4, 1.9, -3.59]}>
            <boxGeometry args={[0.045, 3.65, 0.04]} />
            <meshStandardMaterial color="#9E7B56" roughness={0.28} metalness={0.88} />
          </mesh>

          {/* Top Cove Lighting Strip */}
          <mesh position={[0, 3.62, -3.52]}>
            <boxGeometry args={[8.1, 0.035, 0.06]} />
            <meshStandardMaterial
              ref={coveMatRef}
              color="#FFF0D8"
              emissive="#FFD59E"
              emissiveIntensity={1.45}
            />
          </mesh>

          {/* Framed Sculptural Minimalist Plaster Artwork */}
          <group position={[2.25, 2.02, -3.57]}>
            <mesh castShadow>
              <boxGeometry args={[1.38, 1.72, 0.06]} />
              <meshStandardMaterial color="#231F1B" roughness={0.42} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.034]}>
              <planeGeometry args={[1.28, 1.62]} />
              <meshStandardMaterial map={textures.artworkMap} roughness={0.82} />
            </mesh>
          </group>
        </group>

        {/* Floor-to-Ceiling Dark Bronze Glazed Curtain Wall (Left Side) */}
        <group position={[-4.25, 0, -0.35]}>
          {/* Top & Bottom Dark Bronze Structural Tracks */}
          <mesh position={[0, 3.72, 0]}>
            <boxGeometry args={[0.14, 0.14, 7.2]} />
            <meshStandardMaterial color="#2A231D" roughness={0.35} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.14, 0.06, 7.2]} />
            <meshStandardMaterial color="#2A231D" roughness={0.35} metalness={0.78} />
          </mesh>
          {/* Slender Vertical Bronze Mullions */}
          {[-3.4, -1.7, 0, 1.7, 3.4].map((zPos, i) => (
            <mesh key={i} position={[0, 1.88, zPos]} castShadow>
              <boxGeometry args={[0.09, 3.7, 0.065]} />
              <meshStandardMaterial color="#2A231D" roughness={0.32} metalness={0.82} />
            </mesh>
          ))}
          {/* Low-Iron Architectural Glass Panes */}
          <mesh position={[0, 1.88, 0]}>
            <boxGeometry args={[0.02, 3.6, 6.8]} />
            <meshPhysicalMaterial
              color="#EAF0EE"
              roughness={0.05}
              metalness={0.05}
              transmission={isSoftwareGl ? 0 : 0.88}
              transparent
              opacity={isSoftwareGl ? 0.18 : 1}
              ior={1.52}
              thickness={0.08}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Right Side Burmese Teak Architectural Louver Screen (InstancedMesh) */}
        <group
          onClick={(e) => handleObjectClick('screen', e)}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredHotspot('screen');
          }}
          onPointerOut={() => setHoveredHotspot(null)}
        >
          <instancedMesh
            ref={louverInstancedRef}
            args={[undefined, undefined, 28]}
            castShadow={!isSoftwareGl}
            receiveShadow
          >
            <boxGeometry args={[0.065, 3.62, 0.14]} />
            <meshStandardMaterial map={textures.teakWoodMap} roughness={0.56} metalness={0.05} />
          </instancedMesh>
          {/* Top & Bottom Dark Bronze Louver Channels */}
          <mesh position={[3.88, 0.04, -0.38]}>
            <boxGeometry args={[0.2, 0.08, 6.35]} />
            <meshStandardMaterial color="#2A231D" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[3.88, 3.68, -0.38]}>
            <boxGeometry args={[0.2, 0.08, 6.35]} />
            <meshStandardMaterial color="#2A231D" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>

        {/* Coffered Ceiling Slab & Linear Teak Battens */}
        <mesh position={[0, 3.84, -0.35]}>
          <boxGeometry args={[10.5, 0.2, 8.2]} />
          <meshStandardMaterial color="#221E1A" roughness={0.82} />
        </mesh>
        <instancedMesh ref={ceilingInstancedRef} args={[undefined, undefined, 32]}>
          <boxGeometry args={[0.085, 0.08, 7.6]} />
          <meshStandardMaterial map={textures.teakWoodMap} roughness={0.62} />
        </instancedMesh>
      </group>

      {/* =================================================================
          2. WOVEN WOOL AREA RUG (Elevated at Y = 0.015 — Zero Z-Fighting)
         ================================================================= */}
      <mesh position={[-0.2, 0.016, 0.32]} receiveShadow>
        <boxGeometry args={[4.85, 0.03, 3.85]} />
        <meshStandardMaterial map={textures.rugMap} roughness={0.94} metalness={0} />
      </mesh>

      {/* =================================================================
          3. COMPOSITE MODULAR BOUCLÉ SOFA (Multi-Part Group)
         ================================================================= */}
      <group
        position={[-0.3, 0.03, -0.78]}
        onClick={(e) => handleObjectClick('sofa', e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredHotspot('sofa');
        }}
        onPointerOut={() => setHoveredHotspot(null)}
      >
        {/* Recessed Smoked Walnut Plinth Base */}
        <mesh position={[0, 0.075, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.36, 0.15, 0.98]} />
          <meshStandardMaterial map={textures.teakWoodMap} roughness={0.5} metalness={0.05} />
        </mesh>

        {/* Three Sculpted Modular Seat Cushions */}
        {[-1.08, 0, 1.08].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 0.28, 0.06]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.27, 0.96]} />
            <meshStandardMaterial map={textures.boucleMap} roughness={0.92} metalness={0} />
          </mesh>
        ))}

        {/* Contoured Low Architectural Backrest */}
        <mesh position={[0, 0.56, -0.36]} castShadow receiveShadow>
          <boxGeometry args={[3.34, 0.44, 0.26]} />
          <meshStandardMaterial map={textures.boucleMap} roughness={0.92} />
        </mesh>

        {/* Left & Right Sculptural Armrests */}
        <mesh position={[-1.66, 0.44, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.48, 1.04]} />
          <meshStandardMaterial map={textures.boucleMap} roughness={0.92} />
        </mesh>
        <mesh position={[1.66, 0.44, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.48, 1.04]} />
          <meshStandardMaterial map={textures.boucleMap} roughness={0.92} />
        </mesh>

        {/* Accent Lumbar & Throw Pillows (Charcoal & Warm Taupe) */}
        <mesh position={[-1.22, 0.57, -0.14]} rotation={[-0.22, 0.24, 0.05]} castShadow>
          <boxGeometry args={[0.42, 0.36, 0.14]} />
          <meshStandardMaterial color="#3A3530" roughness={0.88} />
        </mesh>
        <mesh position={[-0.84, 0.54, -0.11]} rotation={[-0.18, 0.08, -0.04]} castShadow>
          <boxGeometry args={[0.36, 0.32, 0.13]} />
          <meshStandardMaterial color="#8E7F6F" roughness={0.88} />
        </mesh>
        <mesh position={[1.18, 0.56, -0.13]} rotation={[-0.2, -0.22, -0.05]} castShadow>
          <boxGeometry args={[0.42, 0.36, 0.14]} />
          <meshStandardMaterial color="#2D2925" roughness={0.88} />
        </mesh>
      </group>

      {/* =================================================================
          4. MONOLITHIC CARVED TRAVERTINE COFFEE TABLE + DECOR OBJECTS
         ================================================================= */}
      <group
        position={[-0.25, 0.03, 0.85]}
        onClick={(e) => handleObjectClick('table', e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredHotspot('table');
        }}
        onPointerOut={() => setHoveredHotspot(null)}
      >
        {/* Two Asymmetrical Carved Stone Pedestals */}
        <mesh position={[-0.48, 0.15, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.3, 0.62]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.72} />
        </mesh>
        <mesh position={[0.46, 0.15, -0.06]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.3, 24]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.72} />
        </mesh>
        {/* Monolithic Travertine Slab Tabletop */}
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.09, 0.96]} />
          <meshStandardMaterial
            map={textures.travertineMap}
            bumpMap={textures.travertineBump}
            bumpScale={0.008}
            roughness={0.48}
            metalness={0.04}
          />
        </mesh>

        {/* Curated Ceramic Vessels & Architectural Monographs */}
        <mesh position={[-0.44, 0.49, -0.08]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, 0.22, 20]} />
          <meshStandardMaterial color="#C8BDB0" roughness={0.82} />
        </mesh>
        <mesh position={[-0.26, 0.46, 0.06]} castShadow>
          <cylinderGeometry args={[0.055, 0.068, 0.16, 20]} />
          <meshStandardMaterial color="#3A342E" roughness={0.68} />
        </mesh>
        {/* Stacked Architectural Monographs */}
        <mesh position={[0.36, 0.405, 0.08]} rotation={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.42, 0.04, 0.32]} />
          <meshStandardMaterial color="#23201C" roughness={0.72} />
        </mesh>
        <mesh position={[0.35, 0.445, 0.07]} rotation={[0, -0.06, 0]} castShadow>
          <boxGeometry args={[0.36, 0.038, 0.27]} />
          <meshStandardMaterial color="#E6DFD3" roughness={0.76} />
        </mesh>
        {/* Sculptural Bronze Bowl */}
        <mesh position={[0.35, 0.49, 0.07]} castShadow>
          <cylinderGeometry args={[0.11, 0.055, 0.055, 22]} />
          <meshStandardMaterial color="#9E7B56" roughness={0.28} metalness={0.88} />
        </mesh>
      </group>

      {/* =================================================================
          5. SCULPTURAL TEAK & LEATHER LOUNGE ARMCHAIR
         ================================================================= */}
      <group position={[1.82, 0.03, 0.82]} rotation={[0, -0.78, 0]}>
        {/* Sculpted Timber Frame Legs */}
        {[
          [-0.36, 0.24, -0.34],
          [0.36, 0.24, -0.34],
          [-0.36, 0.24, 0.34],
          [0.36, 0.24, 0.34],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow>
            <boxGeometry args={[0.055, 0.48, 0.055]} />
            <meshStandardMaterial map={textures.teakWoodMap} roughness={0.5} />
          </mesh>
        ))}
        {/* Timber Armrest Rails */}
        <mesh position={[-0.36, 0.5, 0]} castShadow>
          <boxGeometry args={[0.065, 0.045, 0.78]} />
          <meshStandardMaterial map={textures.teakWoodMap} roughness={0.48} />
        </mesh>
        <mesh position={[0.36, 0.5, 0]} castShadow>
          <boxGeometry args={[0.065, 0.045, 0.78]} />
          <meshStandardMaterial map={textures.teakWoodMap} roughness={0.48} />
        </mesh>
        {/* Saddle Leather Seat & Angled Backrest Cushion */}
        <mesh position={[0, 0.36, 0.04]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.14, 0.68]} />
          <meshStandardMaterial color="#7C563B" roughness={0.58} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.64, -0.26]} rotation={[-0.28, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.44, 0.13]} />
          <meshStandardMaterial color="#7C563B" roughness={0.58} metalness={0.05} />
        </mesh>
      </group>

      {/* =================================================================
          6. BRUSHED BRONZE ARC FLOOR LUMINAIRE & LINEAR PENDANT
         ================================================================= */}
      <group
        position={[-2.58, 0.02, -1.62]}
        onClick={(e) => handleObjectClick('luminaire', e)}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredHotspot('luminaire');
        }}
        onPointerOut={() => setHoveredHotspot(null)}
      >
        {/* Honed Travertine Drum Base */}
        <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.21, 0.23, 0.38, 24]} />
          <meshStandardMaterial map={textures.travertineMap} roughness={0.62} />
        </mesh>
        {/* Curved Brushed Bronze Arc Arm */}
        <mesh geometry={arcCurveGeo} castShadow>
          <meshStandardMaterial color="#A9855D" roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Spun Bronze Dome Shade */}
        <mesh position={[1.18, 2.0, 0.56]} castShadow>
          <sphereGeometry args={[0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#A9855D"
            roughness={0.22}
            metalness={0.92}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Warm Emissive Inner Diffuser */}
        <mesh position={[1.18, 1.97, 0.56]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial
            color="#FFF4DF"
            emissive="#FFCB8C"
            emissiveIntensity={mood === 'evening' ? 3.2 : 1.6}
          />
        </mesh>
      </group>

      {/* Linear Brushed Bronze Suspension Pendant */}
      <group position={[-0.25, 2.75, 0.35]}>
        <mesh position={[-0.78, 0.48, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.96, 8]} />
          <meshStandardMaterial color="#2D2721" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0.78, 0.48, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.96, 8]} />
          <meshStandardMaterial color="#2D2721" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[2.1, 0.045, 0.055]} />
          <meshStandardMaterial color="#A6825B" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0, -0.025, 0]}>
          <boxGeometry args={[1.98, 0.015, 0.032]} />
          <meshStandardMaterial
            color="#FFF5E2"
            emissive="#FFD49A"
            emissiveIntensity={mood === 'evening' ? 2.8 : 1.4}
          />
        </mesh>
      </group>

      {/* =================================================================
          7. INDOOR ARCHITECTURAL OLIVE TREE IN CARVED STONE PLANTER
         ================================================================= */}
      <group position={[-3.05, 0, 1.55]}>
        <mesh geometry={planterGeo} castShadow receiveShadow>
          <meshStandardMaterial map={textures.travertineMap} roughness={0.88} />
        </mesh>
        {/* Soil Bed */}
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 20]} />
          <meshStandardMaterial color="#2D251D" roughness={0.96} />
        </mesh>
        {/* Sculpted Organic Trunk */}
        <mesh geometry={trunkGeo} castShadow>
          <meshStandardMaterial color="#584738" roughness={0.88} />
        </mesh>
        {/* Secondary Branch */}
        <mesh position={[-0.14, 1.66, 0.08]} rotation={[0.2, 0, 0.55]} castShadow>
          <cylinderGeometry args={[0.016, 0.028, 0.62, 8]} />
          <meshStandardMaterial color="#584738" roughness={0.88} />
        </mesh>
        {/* Instanced Foliage Canopy */}
        <instancedMesh
          ref={foliageInstancedRef}
          args={[undefined, undefined, 96]}
          castShadow={!isSoftwareGl}
        >
          <dodecahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial roughness={0.82} metalness={0.02} />
        </instancedMesh>
      </group>

      {/* =================================================================
          8. SUBTLE ARCHITECTURAL HOTSPOT MARKERS (Interactive 3D Nodes)
         ================================================================= */}
      {PAVILION_HOTSPOTS.map((spot) => {
        const isActive = selectedHotspot === spot.id;
        const isHovered = hoveredHotspot === spot.id;
        return (
          <group
            key={spot.id}
            position={spot.position}
            onClick={(e) => handleObjectClick(spot.id, e)}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredHotspot(spot.id);
            }}
            onPointerOut={() => setHoveredHotspot(null)}
          >
            {/* Outer Precision Ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.07, 0.092, 24]} />
              <meshBasicMaterial
                color={isActive ? '#FAF8F4' : '#B59168'}
                side={THREE.DoubleSide}
                transparent
                opacity={isActive || isHovered ? 0.95 : 0.65}
              />
            </mesh>
            {/* Inner Core Node */}
            <mesh>
              <sphereGeometry args={[isActive || isHovered ? 0.044 : 0.032, 16, 16]} />
              <meshBasicMaterial color={isActive ? '#FAF8F4' : '#9E7B56'} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

interface PavilionCanvasProps {
  mood: LightingMood;
  cameraPreset: CameraPresetId;
  selectedHotspot: HotspotId | null;
  onSelectHotspot: (id: HotspotId | null) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  isSoftwareGl: boolean;
  onContextLost: () => void;
}

const PavilionCanvas: React.FC<PavilionCanvasProps> = ({
  mood,
  cameraPreset,
  selectedHotspot,
  onSelectHotspot,
  scrollProgressRef,
  isSoftwareGl,
  onContextLost,
}) => {
  return (
    <Canvas
      shadows={!isSoftwareGl}
      dpr={isSoftwareGl ? 1 : [1, 2]}
      camera={{ position: [4.35, 2.35, 5.1], fov: 40, near: 0.1, far: 60 }}
      gl={{
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onContextLost();
          },
          false
        );
      }}
      onPointerMissed={() => onSelectHotspot(null)}
      className="w-full h-full block"
    >
      <PavilionSceneContent
        mood={mood}
        cameraPreset={cameraPreset}
        selectedHotspot={selectedHotspot}
        onSelectHotspot={onSelectHotspot}
        scrollProgressRef={scrollProgressRef}
        isSoftwareGl={isSoftwareGl}
      />
    </Canvas>
  );
};

export default PavilionCanvas;

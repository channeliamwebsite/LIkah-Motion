import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  LIKAH_IMAGES,
  PROCESS_STAGES,
  STUDIO_INFO,
} from '../data/studioData';

/**
 * Modular AI Design Service Layer (Development Adapter)
 * ---------------------------------------------------------------------------
 * All AI capabilities are isolated behind this service interface so production
 * server-side Gemini routes (/api/ai/*) can be connected later via environment
 * variables without changing any UI component contracts.
 *
 * Strictly grounded in verified LIKAH Design Studio services and real projects.
 * Never invents completed LIKAH projects or unverified studio pricing.
 */

export interface UploadedDesignFile {
  id: string;
  name: string;
  category: 'room-photo' | 'floor-plan' | 'inspiration';
  previewUrl: string;
  sizeLabel: string;
}

export interface AIDiscoveryInput {
  propertyType: string;
  roomType: string;
  preferredStyle: string;
  colorPreference: string;
  budget: string;
  notes?: string;
  files: UploadedDesignFile[];
}

export interface RoomImageAnalysis {
  detectedCharacteristics: string[];
  lightingAssessment: string;
  spatialOpportunities: string[];
  recommendedFirstStep: string;
}

export interface MoodboardTile {
  id: string;
  title: string;
  materialNote: string;
  swatchHex: string;
  referenceImage: string;
  conceptualLabel: string;
}

export interface PreliminaryDesignBrief {
  briefCode: string;
  headline: string;
  styleProfile: string;
  spatialStrategy: string;
  colorPalette: { name: string; hex: string; role: string }[];
  materialRecommendations: { material: string; application: string; finish: string }[];
  lightingDirection: string;
  imageAnalysis: RoomImageAnalysis;
  moodboard: MoodboardTile[];
  estimatedStageFocus: string[];
  disclaimer: string;
}

export interface LeadQualificationResult {
  tier: 'Priority Turnkey' | 'Full Interior Commission' | 'Focused Design Advisory';
  recommendedDisciplines: string[];
  summaryNote: string;
}

const STYLE_PALETTES: Record<
  string,
  { name: string; hex: string; role: string }[]
> = {
  'Contemporary Warm Minimalism': [
    { name: 'Warm Ivory Plaster', hex: '#F5F1EA', role: 'Primary Walls & Ceilings' },
    { name: 'Natural Teak Wood', hex: '#9E7B56', role: 'Millwork, Pelmets & Joinery' },
    { name: 'Limestone Taupe', hex: '#C7BEB1', role: 'Upholstery & Sheer Drapery' },
    { name: 'Deep Architectural Charcoal', hex: '#1E1C19', role: 'Window Frames & Hardware' },
  ],
  'Tropical Kerala Modern': [
    { name: 'Lime-Washed Stone', hex: '#EFECE4', role: 'Breathable Wall Surfaces' },
    { name: 'Seasoned Timber', hex: '#7B5A3C', role: 'Coffered Ceilings & Screens' },
    { name: 'Muted Sage Fluted Wood', hex: '#6E7A6E', role: 'Kitchen & Feature Cabinetry' },
    { name: 'Burnished Brass', hex: '#B59168', role: 'Sconces & Architectural Pulls' },
  ],
  'Timeless Classic Elegance': [
    { name: 'Alabaster Moulding', hex: '#FAF8F4', role: 'Framed Wall Paneling' },
    { name: 'Warm Travertine', hex: '#DDD6CB', role: 'Flooring & Hearth Surrounds' },
    { name: 'Walnut Veneer', hex: '#5C4433', role: 'Headboards & Doors' },
    { name: 'Antique Bronze', hex: '#8F6D48', role: 'Chandeliers & Trim Details' },
  ],
  'Quiet Luxury Sanctuary': [
    { name: 'Sandstone Matte', hex: '#E8E1D5', role: 'Acoustic Wall Finishes' },
    { name: 'Smoked Oak', hex: '#463A30', role: 'Bespoke Consoles & Shelving' },
    { name: 'Taupe Linen', hex: '#8B7F71', role: 'Layered Full-Height Curtains' },
    { name: 'Warm Amber Glow', hex: '#C9A272', role: 'Recessed 2700K Cove Lighting' },
  ],
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Future endpoint hook: POST /api/ai/analyze-space
 */
export async function analyzeUploadedSpace(
  input: AIDiscoveryInput
): Promise<RoomImageAnalysis> {
  await wait(420);

  const roomPhotos = input.files.filter((f) => f.category === 'room-photo');
  const floorPlans = input.files.filter((f) => f.category === 'floor-plan');
  const inspirations = input.files.filter((f) => f.category === 'inspiration');

  const characteristics: string[] = [
    `Target typology identified as ${input.propertyType} — ${input.roomType}.`,
    `Aesthetic preference aligned with ${input.preferredStyle} in a ${input.colorPreference.toLowerCase()} tonal register.`,
  ];

  if (roomPhotos.length > 0) {
    characteristics.push(
      `${roomPhotos.length} existing room photograph${roomPhotos.length > 1 ? 's' : ''} queued for proportion, daylight axis, and existing material continuity review.`
    );
  }
  if (floorPlans.length > 0) {
    characteristics.push(
      `${floorPlans.length} floor plan reference${floorPlans.length > 1 ? 's' : ''} noted for circulation clearance, furniture scaling, and partition zoning.`
    );
  }
  if (inspirations.length > 0) {
    characteristics.push(
      `${inspirations.length} visual reference${inspirations.length > 1 ? 's' : ''} cross-matched against natural timber, stone, and warm ambient lighting palettes.`
    );
  }

  return {
    detectedCharacteristics: characteristics,
    lightingAssessment:
      'Layered lighting recommended: diffused daylight filtered through full-height sheer drapery paired with warm 2700K indirect ceiling coves and directional brass accents for evening depth.',
    spatialOpportunities: [
      `Establish clear sightlines in the ${input.roomType.toLowerCase()} using architectural timber framing or sliding glass thresholds rather than heavy solid dividers.`,
      'Integrate flush wall-to-wall cabinetry and concealed pelmets so storage remains serene and visually quiet.',
      'Tailor key furniture dimensions specifically to room clearances to preserve generous circulation.',
    ],
    recommendedFirstStep:
      'Schedule a LIKAH Discovery Session with measured site drawings so our architects can validate proportions, ventilation, and realistic execution milestones.',
  };
}

/**
 * Future endpoint hook: POST /api/ai/moodboard
 * Every tile is clearly labelled as conceptual inspiration, never an approved architectural design.
 */
export async function generateConceptualMoodboard(
  input: AIDiscoveryInput
): Promise<MoodboardTile[]> {
  await wait(480);

  const isKitchen = input.roomType.toLowerCase().includes('kitchen');
  const isBedroom = input.roomType.toLowerCase().includes('bedroom');
  const isDining = input.roomType.toLowerCase().includes('dining');

  const primaryRef = isKitchen
    ? LIKAH_IMAGES.surumiKitchenWide
    : isBedroom
      ? LIKAH_IMAGES.bedroomClassicMaster
      : isDining
        ? LIKAH_IMAGES.surumiDiningOpen
        : LIKAH_IMAGES.surumiLiving;

  const secondaryRef = isBedroom
    ? LIKAH_IMAGES.bedroomCoveSuite
    : isKitchen
      ? LIKAH_IMAGES.surumiCircularScreen
      : LIKAH_IMAGES.surumiLoungeChair;

  const detailRef = isKitchen
    ? LIKAH_IMAGES.surumiJoineryDoor
    : LIKAH_IMAGES.surumiGalleryWall;

  return [
    {
      id: 'mb-spatial-direction',
      title: `${input.roomType} Spatial Atmosphere`,
      materialNote: `${input.preferredStyle} balance of calm plaster planes, warm wood framing, and layered drapery.`,
      swatchHex: '#F5F1EA',
      referenceImage: primaryRef,
      conceptualLabel: 'Conceptual Inspiration — Not an Approved Architectural Design',
    },
    {
      id: 'mb-furniture-craft',
      title: 'Sculpted Joinery & Seating Tone',
      materialNote: 'Hand-finished timber silhouettes paired with tactile warm taupe upholstery and soft brass glow.',
      swatchHex: '#9E7B56',
      referenceImage: secondaryRef,
      conceptualLabel: 'Conceptual Inspiration — Not an Approved Architectural Design',
    },
    {
      id: 'mb-lighting-detail',
      title: 'Architectural Trim & Evening Illumination',
      materialNote: 'Recessed cove lighting washing subtle wall paneling and bespoke vertical fluting.',
      swatchHex: '#1E1C19',
      referenceImage: detailRef,
      conceptualLabel: 'Conceptual Inspiration — Not an Approved Architectural Design',
    },
  ];
}

/**
 * Future endpoint hook: POST /api/ai/design-brief
 */
export async function generatePreliminaryDesignBrief(
  input: AIDiscoveryInput
): Promise<PreliminaryDesignBrief> {
  const [imageAnalysis, moodboard] = await Promise.all([
    analyzeUploadedSpace(input),
    generateConceptualMoodboard(input),
  ]);

  const palette =
    STYLE_PALETTES[input.preferredStyle] ?? STYLE_PALETTES['Contemporary Warm Minimalism'];

  const briefCode = `LIKAH-BRF-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    briefCode,
    headline: `${input.preferredStyle} Direction for ${input.propertyType} (${input.roomType})`,
    styleProfile: `${input.preferredStyle} anchored by a ${input.colorPreference.toLowerCase()} palette and disciplined architectural proportions.`,
    spatialStrategy: `Prioritize calm volume, natural cross-ventilation, and tactile warmth across the ${input.roomType.toLowerCase()}. Combine full-height window treatments, custom timber joinery, and bespoke furniture scaled specifically for your ${input.propertyType.toLowerCase()} within your stated planning bracket (${input.budget}).`,
    colorPalette: palette,
    materialRecommendations: [
      {
        material: 'Natural Teak / Warm Oak Joinery',
        application: 'Door frames, ceiling pelmets, fluted feature consoles, and bespoke seating',
        finish: 'Low-sheen hand-rubbed matte oil',
      },
      {
        material: 'Honed Natural Stone & Lime Plaster',
        application: 'Feature dining tables, wall accents, and tactile threshold surfaces',
        finish: 'Velvet honed matte',
      },
      {
        material: 'Layered Linen & Textured Drapery',
        application: 'Full-height ceiling-track sheers and acoustic evening curtains',
        finish: 'Warm stone / taupe weave',
      },
      {
        material: 'Brushed Muted Brass',
        application: 'Wall sconces, chandelier arms, and minimalist cabinetry hardware',
        finish: 'Satin aged bronze-brass',
      },
    ],
    lightingDirection:
      'Three-layer architectural scheme: concealed warm 2700K ceiling coves for ambient softness, statement sculptural pendants over gathering zones, and low-glare reading/accent sconces.',
    imageAnalysis,
    moodboard,
    estimatedStageFocus: [
      '01 Discovery & Measured Site Audit',
      '02 Volumetric Concept & Material Palette',
      '03 Detailed Joinery & 3D Visualization',
      '04 Transparent Costing & Execution Schedule',
    ],
    disclaimer:
      'Conceptual Inspiration & Preliminary Brief generated in local preview mode. Final architectural drawings, structural detailing, and material schedules are authored exclusively by LIKAH Design Studio after site evaluation.',
  };
}

/**
 * Future endpoint hook: POST /api/ai/qualify-lead
 */
export function qualifyProjectLead(input: {
  propertyType: string;
  discipline: string;
  budget: string;
  location: string;
}): LeadQualificationResult {
  const b = input.budget.toLowerCase();
  const isHighScope =
    b.includes('75') ||
    b.includes('1 cr') ||
    b.includes('crore') ||
    input.discipline === 'Architecture' ||
    input.discipline === 'Construction';

  const isMediumScope = b.includes('35') || b.includes('50') || input.discipline === 'Interior Design';

  if (isHighScope) {
    return {
      tier: 'Priority Turnkey',
      recommendedDisciplines: ['Architecture', 'Interior Design', 'Construction', 'Bespoke Furnishings'],
      summaryNote: `Full architectural & turnkey design-build suitability identified for ${input.propertyType || 'residence'} in ${input.location || 'Kerala'}.`,
    };
  }

  if (isMediumScope) {
    return {
      tier: 'Full Interior Commission',
      recommendedDisciplines: ['Interior Design', 'Furniture Design', 'Bespoke Furnishings'],
      summaryNote: `Comprehensive spatial interiors, custom millwork, and tailored furnishings recommended.`,
    };
  }

  return {
    tier: 'Focused Design Advisory',
    recommendedDisciplines: [input.discipline || 'Interior Design', 'Furniture Design'],
    summaryNote: `Targeted room-level spatial upgrade and custom furniture consultation recommended.`,
  };
}

/**
 * Future endpoint hook: POST /api/ai/studio-assistant
 * Strictly grounded in verified LIKAH services, process, projects, and studio details.
 */
export async function askLikahStudioAssistant(question: string): Promise<string> {
  await wait(360);
  const q = question.toLowerCase();

  if (q.includes('price') || q.includes('cost') || q.includes('fee') || q.includes('rate') || q.includes('sqft')) {
    return `LIKAH Design Studio prepares transparent, project-specific costing during Stage 04 (Costing & Planning) once site area, structural scope, and material selections are reviewed. To receive an accurate estimate for your space, submit a consultation brief via our Enquiry Form or call our studio directly at ${STUDIO_INFO.phones[0]}.`;
  }

  if (q.includes('location') || q.includes('address') || q.includes('where') || q.includes('contact') || q.includes('phone') || q.includes('hours')) {
    return `LIKAH Design Studio is located at ${STUDIO_INFO.address}. We are open ${STUDIO_INFO.hours}, and you can reach our studio desk at ${STUDIO_INFO.phones.join(' or ')}.`;
  }

  if (q.includes('3d') || q.includes('model') || q.includes('presentation') || q.includes('walkthrough')) {
    return `Yes — LIKAH prepares interactive 3D spatial walkthroughs and private Client Presentations where you can inspect rooms, camera presets, material palettes, and design notes before execution begins. You can explore our interactive 3D Spatial Studio directly on the homepage or open a private presentation link shared by our architects.`;
  }

  if (q.includes('process') || q.includes('stage') || q.includes('how do you work') || q.includes('timeline')) {
    const stages = PROCESS_STAGES.map((s) => `${s.number} ${s.title}`).join(' → ');
    return `LIKAH follows a structured seven-stage architectural and design-build process: ${stages}. Every project is guided from initial site discovery through execution, styling, and long-term aftercare.`;
  }

  if (q.includes('service') || q.includes('do you do') || q.includes('discipline') || q.includes('furniture') || q.includes('landscape') || q.includes('construction')) {
    const list = DEFAULT_SERVICES.map((s) => s.title).join(', ');
    return `LIKAH is a multidisciplinary studio offering six integrated disciplines under one roof: ${list}. Because design and execution work together, architectural drawings, joinery, and furnishings remain cohesive from concept to handover.`;
  }

  if (q.includes('project') || q.includes('portfolio') || q.includes('surumi') || q.includes('work')) {
    const names = DEFAULT_PROJECTS.map((p) => `${p.title} (${p.category}, ${p.location})`).join('; ');
    return `Our featured real completed works documented on this platform include: ${names}. You can explore full monograph galleries in the Featured Projects exhibition or compare spatial transitions in the Transformation showcase.`;
  }

  return `Welcome to LIKAH Design Studio (${STUDIO_INFO.region}). I can guide you through our six multidisciplinary services (Architecture, Interior Design, Construction, Landscaping, Furniture Design, and Bespoke Furnishings), our 7-stage process, completed projects, interactive 3D walkthroughs, or help you start an AI Design Discovery brief. What aspect of your upcoming space would you like to explore?`;
}

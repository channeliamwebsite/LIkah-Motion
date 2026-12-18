export const LIKAH_IMAGES = {
  logoBanner: '/likah-authentic/title-likah.jpg',
  surumiLiving: '/likah-authentic/surumi-01.jpg',
  surumiDiningOpen: '/likah-authentic/surumi-21.jpg',
  surumiKitchenWide: '/likah-authentic/surumi-35.jpg',
  surumiKitchenDetail: '/likah-authentic/surumi-29.jpg',
  surumiLoungeChair: '/likah-authentic/surumi-03.jpg',
  surumiCircularScreen: '/likah-authentic/surumi-14a.jpg',
  surumiGalleryWall: '/likah-authentic/surumi-10.jpg',
  surumiDiningAngle: '/likah-authentic/featured-06.jpg',
  surumiJoineryDoor: '/likah-authentic/featured-07.jpg',
  gabledDriveway: '/likah-authentic/featured-01.jpg',
  gabledVeranda: '/likah-authentic/featured-02.jpg',
  bedroomClassicMaster: '/likah-authentic/interior-08.jpg',
  bedroomCoveSuite: '/likah-authentic/interior-07.jpg',
  bedroomStorageSuite: '/likah-authentic/interior-09.jpg',
  familyLivingHall: '/likah-authentic/interior-15.jpg',
  studioWhoWeAre: '/likah-authentic/studio-who-we-are.jpg',
  studioWhyLikah: '/likah-authentic/studio-why-likah.jpg',
  studioApproach: '/likah-authentic/studio-approach.jpg',
  studioAftercare: '/likah-authentic/studio-aftercare.jpg',
} as const;

export const STUDIO_INFO = {
  name: 'LIKAH Design Studio',
  shortName: 'LIKAH',
  tagline: 'Multidisciplinary Architecture, Interiors & Design-Build Practice',
  address: '1st Floor, MGM Building, Arakkunnam Road, Mulanthuruthy, Thuruthikkara, Kerala, India',
  region: 'Mulanthuruthy, Ernakulam · Kerala',
  phones: ['+91 88487 31477', '+91 97443 75229'],
  hours: 'Monday – Saturday, 9:00 AM – 5:30 PM',
  website: 'https://likahdesignstudio.com/home',
} as const;

export type ProjectCategory = 'Architecture' | 'Interiors' | 'Residential' | 'Landscape';

export interface ProjectItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  scope: string;
  typology: string;
  location: string;
  heroImage: string;
  designConcept: string;
  has3DModel: boolean;
  model3dUrl?: string;
  transitionVideoUrl?: string;
  secondaryImages: {
    src: string;
    caption: string;
    aspect: 'landscape' | 'portrait' | 'wide';
  }[];
  summary: string;
  narrative: string[];
  spatialPrinciples: {
    label: string;
    detail: string;
  }[];
  published: boolean;
  order: number;
}

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'surumi-residence',
    slug: 'surumi-residence',
    number: '01',
    title: 'The Surumi Residence',
    subtitle: 'Open-Plan Living, Sculptural Woodwork & Tailored Furnishings',
    category: 'Interiors',
    scope: 'Interior Design · Furniture Design · Bespoke Furnishings',
    typology: 'Contemporary Residential Interiors',
    location: 'Kerala, India',
    heroImage: LIKAH_IMAGES.surumiDiningOpen,
    designConcept:
      'Uniting formal living, coffered dining, and fluted sage kitchen zones through clear architectural sightlines, sliding glass partitions, and bespoke timber joinery.',
    has3DModel: true,
    secondaryImages: [
      {
        src: LIKAH_IMAGES.surumiLiving,
        caption: 'Formal living room framed by full-height drapery, sheer daylight, and timber pelmets.',
        aspect: 'wide',
      },
      {
        src: LIKAH_IMAGES.surumiLoungeChair,
        caption: 'Bespoke curved-arm timber seating and pleated brass floor lighting.',
        aspect: 'portrait',
      },
      {
        src: LIKAH_IMAGES.surumiCircularScreen,
        caption: 'Circular timber-framed interior partition with perforated jali aperture.',
        aspect: 'portrait',
      },
      {
        src: LIKAH_IMAGES.surumiKitchenWide,
        caption: 'Fluted sage-green kitchen cabinetry paired with warm timber open shelves.',
        aspect: 'landscape',
      },
      {
        src: LIKAH_IMAGES.surumiGalleryWall,
        caption: 'Indirect cove-lit timber trim illuminating the family lounge gallery wall.',
        aspect: 'portrait',
      },
      {
        src: LIKAH_IMAGES.surumiJoineryDoor,
        caption: 'Solid timber threshold framing bespoke fluted console joinery.',
        aspect: 'portrait',
      },
    ],
    summary:
      'A completed LIKAH residence uniting formal living, dining, fluted kitchen millwork, and warm timber framing through clear spatial sightlines and bespoke furnishings.',
    narrative: [
      'Photographed as completed by LIKAH Design Studio, the Surumi Residence demonstrates how calm proportions, sliding glass thresholds, and warm natural wood details connect everyday family zones without visual clutter.',
      'From the coffered wooden ceiling above the dining table to the circular perforated partition and muted sage kitchen cabinetry, every corner balances practical storage with tactile residential warmth.',
    ],
    spatialPrinciples: [
      {
        label: 'Connected Spatial Thresholds',
        detail: 'Sliding bronze-tinted glass partitions let dining and kitchen volumes open or close effortlessly.',
      },
      {
        label: 'Handcrafted Wood Detailing',
        detail: 'Coffered timber ceilings, curved armchairs, and solid-wood door frames anchor every sightline.',
      },
      {
        label: 'Layered Atmospheric Lighting',
        detail: 'Full-height sheer drapery tempers Kerala daylight while sculptural pendants and coves warm evening living.',
      },
    ],
    published: true,
    order: 1,
  },
  {
    id: 'gabled-courtyard-home',
    slug: 'gabled-courtyard-home',
    number: '02',
    title: 'The Gabled Courtyard Home',
    subtitle: 'Tropical Kerala Architecture, Shaded Veranda & Stone Arrival',
    category: 'Architecture',
    scope: 'Architecture · Construction · Landscaping',
    typology: 'Private Tropical Residence',
    location: 'Ernakulam, Kerala',
    heroImage: LIKAH_IMAGES.gabledVeranda,
    designConcept:
      'Choreographing a gentle arrival from a sweeping natural stone driveway into a monsoon-resilient gabled residence wrapped in shaded verandas and terracotta jaali screens.',
    has3DModel: true,
    secondaryImages: [
      {
        src: LIKAH_IMAGES.gabledDriveway,
        caption: 'Curved natural stone driveway bordered by lush greenery and warm dusk exterior lighting.',
        aspect: 'portrait',
      },
      {
        src: LIKAH_IMAGES.gabledVeranda,
        caption: 'Pitched terracotta tiled roof sheltering double timber doors and perforated breeze-block walls.',
        aspect: 'wide',
      },
      {
        src: LIKAH_IMAGES.familyLivingHall,
        caption: 'Timber-beamed interior family hall linking verandah light with backlit stone display alcoves.',
        aspect: 'landscape',
      },
    ],
    summary:
      'A climate-responsive Kerala home pairing pitched clay-tile roofs, breathable terracotta screens, and a sweeping natural stone driveway.',
    narrative: [
      'Conceived for Kerala’s tropical sun and monsoon seasons, the Gabled Courtyard Home welcomes visitors along a curved natural stone driveway framed by lush tropical planting.',
      'Deep roof overhangs, perforated breeze-block screens, and double timber entrance doors create a naturally cool microclimate before stepping into the living spaces.',
    ],
    spatialPrinciples: [
      {
        label: 'Monsoon-Ready Envelope',
        detail: 'Generous pitched terracotta roof overhangs shield walls and verandas from driving rain and glare.',
      },
      {
        label: 'Breathable Facade Craft',
        detail: 'Perforated terracotta screens encourage natural airflow while creating dappled evening glow.',
      },
      {
        label: 'Landscape Arrival Sequence',
        detail: 'Curved stone paving and manicured lawns transition visitors gently from gate to shaded sit-out.',
      },
    ],
    published: true,
    order: 2,
  },
  {
    id: 'classic-sanctuary-suites',
    slug: 'classic-sanctuary-suites',
    number: '03',
    title: 'The Classic Sanctuary Suites',
    subtitle: 'Restorative Private Bedrooms, Wall Moldings & Custom Wardrobes',
    category: 'Residential',
    scope: 'Interior Design · Furniture Design · Bespoke Furnishings',
    typology: 'Private Residential Suites',
    location: 'Kerala, India',
    heroImage: LIKAH_IMAGES.bedroomClassicMaster,
    designConcept:
      'Distilling private sleeping suites into quiet symmetry—pairing solid timber headboards, crisp architectural moldings, concealed ceiling coves, and flush floor-to-ceiling joinery.',
    has3DModel: true,
    secondaryImages: [
      {
        src: LIKAH_IMAGES.bedroomClassicMaster,
        caption: 'Master suite featuring a solid wood headboard, brass wall sconces, and framed plaster wainscoting.',
        aspect: 'landscape',
      },
      {
        src: LIKAH_IMAGES.bedroomCoveSuite,
        caption: 'Recessed ceiling coves and soft neutral textiles establishing a calm evening sanctuary.',
        aspect: 'landscape',
      },
      {
        src: LIKAH_IMAGES.bedroomStorageSuite,
        caption: 'Flush full-height wardrobe joinery with warm concealed perimeter lighting.',
        aspect: 'landscape',
      },
    ],
    summary:
      'Serene private bedroom suites defined by solid timber headboards, crisp wall moldings, warm cove illumination, and integrated floor-to-ceiling cabinetry.',
    narrative: [
      'Private rooms should quiet the mind at the end of the day. In these completed LIKAH suites, disciplined wall paneling, warm neutral textiles, and indirect ceiling coves eliminate visual noise.',
      'Every wardrobe, headboard, and bedside sconce is positioned to balance generous storage with uninterrupted calm.',
    ],
    spatialPrinciples: [
      {
        label: 'Calm Wall Symmetry',
        detail: 'Subtle wainscoting moldings frame each bed without heavy ornamentation.',
      },
      {
        label: 'Indirect Evening Illumination',
        detail: 'Recessed ceiling coves and warm bedside sconces cast glare-free nocturnal ambiance.',
      },
      {
        label: 'Flush Integrated Storage',
        detail: 'Floor-to-ceiling wardrobes blend seamlessly into architectural planes.',
      },
    ],
    published: true,
    order: 3,
  },
];

export interface TransformationComparison {
  id: string;
  projectTitle: string;
  roomLabel: string;
  location: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  beforeStyleFilter?: string;
  note: string;
}

export const TRANSFORMATION_PAIRS: TransformationComparison[] = [
  {
    id: 'trans-surumi-living',
    projectTitle: 'The Surumi Residence',
    roomLabel: 'Formal Living & Gathering Zone',
    location: 'Kerala, India',
    beforeLabel: 'Architectural Shell Study',
    afterLabel: 'Completed LIKAH Interior',
    beforeImage: LIKAH_IMAGES.surumiLiving,
    afterImage: LIKAH_IMAGES.surumiLiving,
    beforeStyleFilter: 'grayscale(100%) contrast(1.06) brightness(0.76)',
    note: 'Comparing the structural envelope proportion study against the final warm drapery, timber pelmets, lighting, and custom seating completed by LIKAH.',
  },
  {
    id: 'trans-surumi-dining',
    projectTitle: 'The Surumi Residence',
    roomLabel: 'Dining & Kitchen Threshold',
    location: 'Kerala, India',
    beforeLabel: 'Spatial Framing & Monochrome Study',
    afterLabel: 'Completed Coffered Dining',
    beforeImage: LIKAH_IMAGES.surumiDiningOpen,
    afterImage: LIKAH_IMAGES.surumiDiningOpen,
    beforeStyleFilter: 'grayscale(100%) contrast(1.08) brightness(0.72)',
    note: 'Illustrating how coffered timber ceilings, sculptural floral lighting, and warm wood trim transform a raw open volume into a welcoming dining centerpiece.',
  },
  {
    id: 'trans-master-suite',
    projectTitle: 'The Classic Sanctuary Suites',
    roomLabel: 'Master Bedroom Suite',
    location: 'Kerala, India',
    beforeLabel: 'Spatial Proportion & Shell Study',
    afterLabel: 'Completed Private Sanctuary',
    beforeImage: LIKAH_IMAGES.bedroomClassicMaster,
    afterImage: LIKAH_IMAGES.bedroomClassicMaster,
    beforeStyleFilter: 'grayscale(100%) contrast(1.08) brightness(0.74)',
    note: 'Demonstrating the elevation from structural room geometry to framed moldings, solid wood furniture, and warm 2700K wall sconce lighting.',
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  image: string;
  philosophy: string;
  deliverables: string[];
  craftFocus: string;
  relatedProjectIds: string[];
  order: number;
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'architecture',
    number: '01',
    title: 'Architecture',
    shortDesc: 'Climate-responsive homes and spaces shaped by proportion, shaded verandas, and lasting presence.',
    image: LIKAH_IMAGES.gabledDriveway,
    philosophy:
      'Every LIKAH architectural project begins with site orientation, monsoon resilience, natural daylight, and the daily rhythms of the family or community inhabiting it.',
    deliverables: [
      'Site study, spatial zoning & architectural concept',
      'Climate-responsive roof, louver & ventilation design',
      'Complete structural & working drawings',
      'Renovation, structural facelifting & conservation',
    ],
    craftFocus: 'Harmonizing contemporary clarity with enduring regional craft and natural materials.',
    relatedProjectIds: ['gabled-courtyard-home', 'surumi-residence'],
    order: 1,
  },
  {
    id: 'interior-design',
    number: '02',
    title: 'Interior Design',
    shortDesc: 'Spatial symmetry, creative partitioning, and serene residential and commercial interiors.',
    image: LIKAH_IMAGES.surumiLiving,
    philosophy:
      'We shape interior volume, circulation, storage, and light as one unified architectural composition—creating homes that feel unmistakably personal and deeply restful.',
    deliverables: [
      'Interior spatial layout & creative partitioning',
      'Ceiling, wall molding & ambient lighting design',
      'Custom kitchen, wardrobe & millwork detailing',
      'Complete interior styling & commissioning',
    ],
    craftFocus: 'Warm wood framing, restrained plaster walls, fluted cabinetry, and calm sightlines.',
    relatedProjectIds: ['surumi-residence', 'classic-sanctuary-suites'],
    order: 2,
  },
  {
    id: 'construction',
    number: '03',
    title: 'Construction',
    shortDesc: 'Accountable turnkey design-and-build execution preserving every architectural detail on site.',
    image: LIKAH_IMAGES.gabledVeranda,
    philosophy:
      'Because LIKAH unites design and build under one roof, every structural joint, finish transition, and timeline milestone is executed faithfully from concept to handover.',
    deliverables: [
      'Turnkey residential & commercial civil construction',
      'Transparent costing, planning & milestone supervision',
      'MEP, lighting & finish integration',
      'Structured handover & aftercare service',
    ],
    craftFocus: 'Disciplined on-site execution translating architectural drawings into lasting built form.',
    relatedProjectIds: ['gabled-courtyard-home', 'classic-sanctuary-suites'],
    order: 3,
  },
  {
    id: 'landscaping',
    number: '04',
    title: 'Landscaping',
    shortDesc: 'Inviting driveways, planted thresholds, and serene outdoor spaces woven around the residence.',
    image: LIKAH_IMAGES.gabledDriveway,
    philosophy:
      'Landscape frames the first emotional impression of a home. We choreograph stone pathways, lush greenery, and outdoor lighting so exterior and interior feel seamless.',
    deliverables: [
      'Master landscape planning & arrival choreography',
      'Natural stone driveways, walkways & sit-out terraces',
      'Native tropical planting palettes',
      'Architectural garden & facade illumination',
    ],
    craftFocus: 'Natural stone paving, manicured lawns, and low-maintenance tropical greenery.',
    relatedProjectIds: ['gabled-courtyard-home'],
    order: 4,
  },
  {
    id: 'furniture-design',
    number: '05',
    title: 'Furniture Design',
    shortDesc: 'Custom-proportioned timber chairs, consoles, beds, and dining pieces tailored to each room.',
    image: LIKAH_IMAGES.surumiLoungeChair,
    philosophy:
      'Rather than forcing rooms around standard catalog furniture, we design custom seating, solid wood beds, fluted consoles, and dining tables scaled exactly to each space.',
    deliverables: [
      'Custom solid wood armchairs & tailored sectional sofas',
      'Bespoke dining tables, fluted consoles & headboards',
      'Built-in storage benches & study workstations',
      'Artisanal upholstery & hand-finished woodwork',
    ],
    craftFocus: 'Warm sculpted woodwork paired with durable textured upholstery.',
    relatedProjectIds: ['surumi-residence', 'classic-sanctuary-suites'],
    order: 5,
  },
  {
    id: 'bespoke-furnishings',
    number: '06',
    title: 'Bespoke Furnishings',
    shortDesc: 'Layered drapery, statement chandeliers, wall sconces, and curated finishing touches.',
    image: LIKAH_IMAGES.surumiDiningOpen,
    philosophy:
      'The final layer of drapery, decorative lighting, mirrors, and textiles transforms an architectural shell into a warm, lived-in sanctuary.',
    deliverables: [
      'Full-height layered drapery & sheer window treatments',
      'Statement chandeliers, pendants & brass wall sconces',
      'Curated wall art, mirrors & soft furnishings',
      'Final room-by-room atmospheric styling',
    ],
    craftFocus: 'Soft daylight diffusion, warm evening lighting accents, and tactile fabrics.',
    relatedProjectIds: ['surumi-residence', 'classic-sanctuary-suites'],
    order: 6,
  },
];

export const PROCESS_STAGES = [
  { number: '01', title: 'Discovery', detail: 'Listening to lifestyle, site context, and spatial goals.' },
  { number: '02', title: 'Concept', detail: 'Volumetric massing, layout ideation, and visual direction.' },
  { number: '03', title: 'Design Development', detail: 'Refining interior elevations, 3D views, joinery, and finishes.' },
  { number: '04', title: 'Costing & Planning', detail: 'Technical working drawings, transparent costing, and schedule.' },
  { number: '05', title: 'Execution', detail: 'Supervised construction, woodwork, and artisan craftsmanship.' },
  { number: '06', title: 'Styling', detail: 'Bespoke furniture, drapery, decorative lighting, and curation.' },
  { number: '07', title: 'Handover', detail: 'Final walkthrough, commissioning, and ongoing aftercare.' },
] as const;

export interface TestimonialItem {
  id: string;
  clientName: string;
  projectName: string;
  location: string;
  quote: string;
  mediaType: 'text' | 'image' | 'video';
  mediaUrl?: string;
  published: boolean;
  order: number;
}

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-surumi-family',
    clientName: 'Homeowner · Surumi Residence',
    projectName: 'The Surumi Residence',
    location: 'Ernakulam, Kerala',
    quote:
      'LIKAH transformed how our family experiences every hour of the day. The dining ceiling, sliding glass threshold, and kitchen millwork feel effortless, calm, and unmistakably built for us.',
    mediaType: 'image',
    mediaUrl: LIKAH_IMAGES.surumiDiningOpen,
    published: true,
    order: 1,
  },
  {
    id: 'test-courtyard-family',
    clientName: 'Homeowner · Gabled Residence',
    projectName: 'The Gabled Courtyard Home',
    location: 'Mulanthuruthy, Kerala',
    quote:
      'From initial architectural drawings to the stone driveway and monsoon-ready veranda, having both design and construction managed by LIKAH gave us total peace of mind.',
    mediaType: 'image',
    mediaUrl: LIKAH_IMAGES.gabledVeranda,
    published: true,
    order: 2,
  },
  {
    id: 'test-sanctuary-suites',
    clientName: 'Homeowner · Private Suites',
    projectName: 'The Classic Sanctuary Suites',
    location: 'Kochi, Kerala',
    quote:
      'Every wardrobe joint, wall molding, and evening cove light matched the design presentation faithfully. Walking into our bedroom feels like stepping into a private retreat.',
    mediaType: 'text',
    published: true,
    order: 3,
  },
];

export interface JournalItem {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  coverImageUrl: string;
  published: boolean;
}

export const DEFAULT_JOURNAL: JournalItem[] = [
  {
    id: 'journal-tropical-light',
    title: 'Designing for Kerala Light & Monsoon Calm',
    category: 'Architecture',
    excerpt:
      'How deep pitched roof overhangs, terracotta screens, and sheer full-height drapery temper harsh tropical glare into tranquil residential atmospheres.',
    coverImageUrl: LIKAH_IMAGES.gabledVeranda,
    published: true,
  },
  {
    id: 'journal-timber-joinery',
    title: 'The Tactile Language of Custom Wood Joinery',
    category: 'Craftsmanship',
    excerpt:
      'Why custom-scaled timber pelmets, fluted consoles, and circular jali partitions outlast trend-driven interiors.',
    coverImageUrl: LIKAH_IMAGES.surumiCircularScreen,
    published: true,
  },
];

export interface ClientPresentationItem {
  id: string;
  shareCode: string;
  projectTitle: string;
  clientName: string;
  location: string;
  status: 'draft' | 'active' | 'archived';
  model3dUrl?: string;
  panoramaUrl?: string;
  videoUrl?: string;
  designNotes: string;
  rooms: { id: string; name: string; cameraPreset: 'living' | 'dining' | 'kitchen' | 'bedroom'; note: string }[];
  materials: { name: string; category: string; finish: string; swatchHex: string }[];
  gallery: { src: string; caption: string }[];
  viewCount: number;
}

export const DEFAULT_CLIENT_PRESENTATION: ClientPresentationItem = {
  id: 'LIKAH-SURUMI-3D',
  shareCode: 'LIKAH-SURUMI-3D',
  projectTitle: 'The Surumi Residence — Spatial Presentation',
  clientName: 'Private Residential Commission',
  location: 'Ernakulam, Kerala',
  status: 'active',
  designNotes:
    'Welcome to your private LIKAH 3D Design Presentation. Navigate each room inside the interactive spatial model, inspect the approved teak, honed stone, and muted brass material board, and review the reference photography before final execution sign-off.',
  rooms: [
    {
      id: 'room-living',
      name: 'Formal Living Salon',
      cameraPreset: 'living',
      note: 'Full-height layered drapery, sculptural timber lounge seating, and warm 2700K indirect cove lighting.',
    },
    {
      id: 'room-dining',
      name: 'Coffered Dining & Threshold',
      cameraPreset: 'dining',
      note: 'Veined stone dining centerpiece beneath coffered timber beams with bronze-tinted sliding glass doors.',
    },
    {
      id: 'room-kitchen',
      name: 'Fluted Sage Kitchen',
      cameraPreset: 'kitchen',
      note: 'Vertical fluted cabinetry paired with open warm wood display shelving and honed stone counters.',
    },
    {
      id: 'room-bedroom',
      name: 'Master Sanctuary Suite',
      cameraPreset: 'bedroom',
      note: 'Solid wood headboard, framed plaster moldings, brass reading sconces, and flush floor-to-ceiling wardrobes.',
    },
  ],
  materials: [
    { name: 'Seasoned Natural Teak', category: 'Primary Joinery', finish: 'Hand-rubbed matte oil', swatchHex: '#9E7B56' },
    { name: 'Warm Ivory Lime Plaster', category: 'Wall Envelope', finish: 'Velvet mineral matte', swatchHex: '#F5F1EA' },
    { name: 'Fluted Sage Lacquer', category: 'Kitchen Millwork', finish: 'Satin architectural matte', swatchHex: '#6E7A6E' },
    { name: 'Honed Travertine Stone', category: 'Dining & Counters', finish: 'Sealed honed finish', swatchHex: '#DDD6CB' },
    { name: 'Burnished Muted Brass', category: 'Lighting & Hardware', finish: 'Brushed satin bronze', swatchHex: '#B59168' },
  ],
  gallery: [
    { src: LIKAH_IMAGES.surumiLiving, caption: 'Formal Living Room — Completed Daylight View' },
    { src: LIKAH_IMAGES.surumiDiningOpen, caption: 'Open-Plan Dining & Glass Partition' },
    { src: LIKAH_IMAGES.surumiKitchenWide, caption: 'Fluted Sage Kitchen & Open Timber Shelving' },
    { src: LIKAH_IMAGES.surumiLoungeChair, caption: 'Bespoke Curved-Arm Lounge Seating' },
    { src: LIKAH_IMAGES.bedroomClassicMaster, caption: 'Master Sanctuary Suite & Sconces' },
  ],
  viewCount: 1,
};

export interface SiteSettingsRecord {
  studioTagline: string;
  heroHeadline: string;
  primaryPhone: string;
  secondaryPhone: string;
  studioHours: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  studioTagline: STUDIO_INFO.tagline,
  heroHeadline: 'DESIGNING SPACES. DEFINING EXPERIENCES.',
  primaryPhone: STUDIO_INFO.phones[0],
  secondaryPhone: STUDIO_INFO.phones[1],
  studioHours: STUDIO_INFO.hours,
};

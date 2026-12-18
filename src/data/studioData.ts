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

/**
 * Default authentic projects mapped directly from real LIKAH photographs on likahdesignstudio.com.
 * Can be extended or updated live through the independent Firebase CMS.
 */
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
        detail: 'Sliding tinted glass and solid wood frames link dining, media lounge, and kitchen seamlessly.',
      },
      {
        label: 'Tailored Furniture & Drapery',
        detail: 'Full-height layered curtains and custom-proportioned lounge chairs soften the living footprint.',
      },
      {
        label: 'Integrated Millwork Craft',
        detail: 'Fluted cabinetry, warm open shelves, and concealed cove lighting maintain visual quietude.',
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
    subtitle: 'Traditional-Contemporary Architecture, Veranda Arrival & Landscape',
    category: 'Architecture',
    scope: 'Architecture · Construction · Landscaping',
    typology: 'Private Residence & Grounds',
    location: 'Kerala, India',
    heroImage: LIKAH_IMAGES.gabledVeranda,
    secondaryImages: [
      {
        src: LIKAH_IMAGES.gabledDriveway,
        caption: 'Curved stone-paved driveway and landscaped lawn leading to the illuminated entrance.',
        aspect: 'portrait',
      },
      {
        src: LIKAH_IMAGES.gabledVeranda,
        caption: 'Symmetrical sit-out veranda with pitched terracotta roof, wooden gable detail, and warm lanterns.',
        aspect: 'wide',
      },
    ],
    summary:
      'A welcoming Kerala residence anchored by pitched terracotta roofs, deep shaded verandas, terracotta jali screens, and a sweeping stone-and-lawn arrival approach.',
    narrative: [
      'Rooted in regional climate responsiveness, the architecture pairs crisp white plaster volumes and wide eaves with traditional tiled roofs and warm timber craftsmanship.',
      'A gently curved paved driveway winds through manicured greenery to the lit entrance steps, celebrating the quiet ritual of arriving home.',
    ],
    spatialPrinciples: [
      {
        label: 'The Art of Arrival',
        detail: 'Curved natural stone paving and warm recessed step lighting choreograph the exterior approach.',
      },
      {
        label: 'Climate-Responsive Roofs',
        detail: 'Deep pitched terracotta overhangs and shaded sit-outs shield living spaces from tropical sun and rain.',
      },
      {
        label: 'Architectural Screening',
        detail: 'Patterned terracotta jali panels filter natural daylight and breeze while preserving privacy.',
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
    subtitle: 'Restful Bedroom Suites, Wall Moldings & Family Living Hall',
    category: 'Residential',
    scope: 'Interior Design · Custom Storage · Bespoke Furnishings',
    typology: 'Residential Suites & Living Hall',
    location: 'Ernakulam, Kerala',
    heroImage: LIKAH_IMAGES.bedroomClassicMaster,
    secondaryImages: [
      {
        src: LIKAH_IMAGES.bedroomCoveSuite,
        caption: 'Guest sanctuary with recessed cove lighting, paneled wainscoting, and twin brass wall sconces.',
        aspect: 'landscape',
      },
      {
        src: LIKAH_IMAGES.bedroomStorageSuite,
        caption: 'Seamless overhead storage cabinetry, wooden ceiling band, and study-to-dressing transition.',
        aspect: 'landscape',
      },
      {
        src: LIKAH_IMAGES.familyLivingHall,
        caption: 'Open living hall with sculpted ceiling wood beams, gallery wall, and softly backlit alcove.',
        aspect: 'wide',
      },
    ],
    summary:
      'Timeless residential interiors combining classical wall paneling, warm wood headboards, concealed overhead storage, and layered ambient illumination.',
    narrative: [
      'Designed around comfort and longevity, these private bedroom suites pair refined architectural moldings and brass sconce lighting with solid wood craftsmanship.',
      'Intelligent full-wall and overhead storage blends quietly into the ceiling line so bedrooms remain open, restful, and effortlessly organized.',
    ],
    spatialPrinciples: [
      {
        label: 'Restful Symmetry',
        detail: 'Balanced wall paneling, twin bedside sconces, and warm neutral tones create immediate calm.',
      },
      {
        label: 'Smart Concealed Storage',
        detail: 'Flush overhead loft units and built-in consoles maximize capacity without shrinking room volume.',
      },
      {
        label: 'Layered Warm Illumination',
        detail: 'Recessed ceiling coves and soft accent lights adapt smoothly from bright morning to quiet evening.',
      },
    ],
    published: true,
    order: 3,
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
  { number: '03', title: 'Design Development', detail: 'Refining interior elevations, joinery, and finishes.' },
  { number: '04', title: 'Planning', detail: 'Technical working drawings, transparent costing, and schedule.' },
  { number: '05', title: 'Execution', detail: 'Supervised construction, woodwork, and artisan craftsmanship.' },
  { number: '06', title: 'Styling', detail: 'Bespoke furniture, drapery, decorative lighting, and curation.' },
  { number: '07', title: 'Handover', detail: 'Final walkthrough, commissioning, and ongoing aftercare.' },
] as const;

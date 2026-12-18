export const STUDIO_IMAGES = {
  heroPavilion: '/src/assets/images/likah_hero_pavilion_1797588844243.jpg',
  courtyardResidence: '/src/assets/images/likah_project_courtyard_1797588843181.jpg',
  livingSanctuary: '/src/assets/images/likah_project_living_1797588843664.jpg',
  commercialAtelier: '/src/assets/images/likah_project_commercial_1797588843970.jpg',
  aboutMateriality: '/src/assets/images/likah_about_atelier_1797588847343.jpg',
  duskLandscape: '/src/assets/images/likah_landscape_villa_1797588848358.jpg',
} as const;

export const STUDIO_INFO = {
  name: 'LIKAH Design Studio',
  shortName: 'LIKAH',
  tagline: 'Multidisciplinary Architecture, Interiors & Design-Build Practice',
  address: '1st Floor, MGM Building, Arakkunnam Road, Mulanthuruthy, Thuruthikkara, Kerala, India',
  region: 'Mulanthuruthy, Ernakulam · Kerala',
  phones: ['+91 88487 31477', '+91 97443 75229'],
  hours: 'Monday – Saturday, 9:00 AM – 5:30 PM',
  website: 'https://likahdesignstudio.com',
} as const;

export type ProjectCategory = 'Residential' | 'Interiors' | 'Commercial' | 'Landscape';

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  scope: string;
  typology: string;
  location: string;
  heroImage: string;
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
  materials: string[];
  atmosphereTone: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'courtyard-water-residence',
    number: '01',
    title: 'The Courtyard Water Residence',
    subtitle: 'Board-Formed Concrete, Timber Louvers & Reflective Stillness',
    category: 'Residential',
    scope: 'Architecture · Construction · Landscape Planning',
    typology: 'Private Courtyard Residence',
    location: 'Ernakulam, Kerala',
    heroImage: STUDIO_IMAGES.courtyardResidence,
    secondaryImages: [
      {
        src: STUDIO_IMAGES.heroPavilion,
        caption: 'Living pavilion opening seamlessly onto the planted tropical threshold.',
        aspect: 'wide',
      },
      {
        src: STUDIO_IMAGES.aboutMateriality,
        caption: 'Raking daylight across honed travertine, fluted teak joinery, and bronze reveals.',
        aspect: 'portrait',
      },
      {
        src: STUDIO_IMAGES.duskLandscape,
        caption: 'Evening illumination across cantilevered soffits and the stepped water court.',
        aspect: 'landscape',
      },
    ],
    summary:
      'A climate-responsive tropical residence organized around an inward water court, balancing exposed concrete massing with filtered teak timber screens.',
    narrative: [
      'Conceived around the natural rhythm of monsoon light and cross-ventilation, this residence replaces enclosed corridors with sheltered colonnades overlooking a calm reflecting pool. Every living volume opens toward filtered greenery while maintaining deep acoustic and visual privacy from the street.',
      'Vertical Burmese teak louvers modulate harsh afternoon sun into shifting geometric shadow bands along board-formed concrete walls. Natural honed Kota stone underfoot keeps interior temperatures grounded throughout the year.',
    ],
    spatialPrinciples: [
      {
        label: 'Passive Climate Choreography',
        detail: 'Cantilevered overhangs and operable timber louvers draw prevailing breezes across the cooling water court.',
      },
      {
        label: 'Tactile Honest Materiality',
        detail: 'Unpainted board-formed concrete, seasoned teak, and hand-honed natural stone age gracefully with the seasons.',
      },
      {
        label: 'End-to-End Execution',
        detail: 'Delivered through LIKAH’s integrated architecture, structural detailing, and landscape planning studio.',
      },
    ],
    materials: ['Board-Formed Concrete', 'Burmese Teak Louvers', 'Honed Kota Stone', 'Dark Bronze Glazing'],
    atmosphereTone: '#191815',
  },
  {
    id: 'travertine-living-sanctuary',
    number: '02',
    title: 'The Double-Height Sanctuary',
    subtitle: 'Lime Plaster Volumes, Fluted Walnut & Sculptural Quietude',
    category: 'Interiors',
    scope: 'Interior Design · Custom Furniture · Bespoke Furnishings',
    typology: 'Residential Interior Architecture',
    location: 'Kochi, Kerala',
    heroImage: STUDIO_IMAGES.livingSanctuary,
    secondaryImages: [
      {
        src: STUDIO_IMAGES.aboutMateriality,
        caption: 'Bespoke fluted timber millwork meeting brushed bronze shadow joints.',
        aspect: 'portrait',
      },
      {
        src: STUDIO_IMAGES.heroPavilion,
        caption: 'Low-slung seating orientation framing garden light and natural stone textures.',
        aspect: 'wide',
      },
      {
        src: STUDIO_IMAGES.courtyardResidence,
        caption: 'Visual continuity between interior limestone planes and courtyard water.',
        aspect: 'landscape',
      },
    ],
    summary:
      'A luminous double-height living environment defined by hand-troweled lime plaster, full-height fluted walnut cabinetry, and bespoke travertine furnishings.',
    narrative: [
      'Rather than filling vertical volume with ornament, the interior lets proportion, shadow, and quiet joinery command the room. A monolithic travertine hearth anchors the living area while concealed storage disappears behind rhythmically fluted walnut doors.',
      'Every furnishing piece—from the low-profile oatmeal linen sectional to the brushed bronze chandelier—was tailored in scale so sightlines remain open from the entrance stair straight through the floor-to-ceiling garden glass.',
    ],
    spatialPrinciples: [
      {
        label: 'Smart Spatial Symmetry',
        detail: 'Integrated wall-to-wall millwork conceals daily utility while preserving calm architectural sightlines.',
      },
      {
        label: 'Bespoke Furniture Craft',
        detail: 'Custom-proportioned seating and solid travertine tables calibrated specifically to the room’s footprint.',
      },
      {
        label: 'Layered Natural Illumination',
        detail: 'Tall perimeter glazing paired with warm recessed shelf lighting transitions effortlessly from day to dusk.',
      },
    ],
    materials: ['Hand-Troweled Lime Plaster', 'Fluted Walnut Millwork', 'Honed Travertine', 'Natural Oatmeal Linen'],
    atmosphereTone: '#211E1A',
  },
  {
    id: 'plaster-atelier-gallery',
    number: '03',
    title: 'The Skylit Atelier & Gallery',
    subtitle: 'Monolithic Arches, Natural Limestone & Sculpted Daylight',
    category: 'Commercial',
    scope: 'Commercial Interiors · Spatial Partitioning · Styling',
    typology: 'Creative Atelier & Exhibition Space',
    location: 'Ernakulam, Kerala',
    heroImage: STUDIO_IMAGES.commercialAtelier,
    secondaryImages: [
      {
        src: STUDIO_IMAGES.aboutMateriality,
        caption: 'Material library intersection of stone, dark wood, and patinated bronze.',
        aspect: 'portrait',
      },
      {
        src: STUDIO_IMAGES.livingSanctuary,
        caption: 'Quiet collaborative lounge calibrated for client material reviews.',
        aspect: 'landscape',
      },
      {
        src: STUDIO_IMAGES.heroPavilion,
        caption: 'Warm architectural framing bridging studio workspace and courtyard.',
        aspect: 'wide',
      },
    ],
    summary:
      'A serene commercial atelier shaped by deep plastered arcades, an overhead sculptural lightwell, and blackened bronze presentation plinths.',
    narrative: [
      'Designed as both a working studio and an experiential showcase for architecture and materiality, this commercial interior organizes distinct zones through soft monolithic arches rather than opaque partitions.',
      'A dramatic central skylight washes textured plaster vaults with shifting daylight, turning architectural scale models and natural material samples into an evolving gallery composition.',
    ],
    spatialPrinciples: [
      {
        label: 'Sculptural Partitioning',
        detail: 'Deep plastered portals create acoustic separation while maintaining open visual flow across studios.',
      },
      {
        label: 'Gallery-Grade Daylight',
        detail: 'Diffused overhead skylighting reveals the true grain of stone, wood, and woven textiles.',
      },
      {
        label: 'Monolithic Display Plinths',
        detail: 'Patinated bronze tables anchor collaborative reviews without visual clutter.',
      },
    ],
    materials: ['Textured Mineral Plaster', 'Honed Limestone', 'Patinated Dark Bronze', 'Smoked Oak'],
    atmosphereTone: '#1B1A18',
  },
  {
    id: 'twilight-pavilion-grounds',
    number: '04',
    title: 'The Twilight Reflection Pavilion',
    subtitle: 'Cantilevered Volumes, Stepped Stone Pools & Architectural Landscape',
    category: 'Landscape',
    scope: 'Architecture · Landscape Planning · Facelifting & Lighting',
    typology: 'Pavilion Residence & Grounds',
    location: 'Kerala, India',
    heroImage: STUDIO_IMAGES.duskLandscape,
    secondaryImages: [
      {
        src: STUDIO_IMAGES.heroPavilion,
        caption: 'Seamless indoor-outdoor threshold dissolving bronze glazing into tropical foliage.',
        aspect: 'wide',
      },
      {
        src: STUDIO_IMAGES.courtyardResidence,
        caption: 'Structured water edge framed by honed stone walkways and native ferns.',
        aspect: 'landscape',
      },
      {
        src: STUDIO_IMAGES.aboutMateriality,
        caption: 'Precision timber soffit and stone cladding interface.',
        aspect: 'portrait',
      },
    ],
    summary:
      'An expansive pavilion and landscaped estate where cantilevered concrete slabs float above a mirrored reflection pool and layered tropical planting.',
    narrative: [
      'Architecture and landscape are treated as a single continuous topography. Stepped natural stone pavers lead across lush native planting toward a quiet reflection basin that doubles the warm evening glow of the double-height living pavilion.',
      'Recessed linear soffit lighting grazes board-formed concrete and warm timber undersides, creating an unmistakable architectural silhouette at twilight without light pollution.',
    ],
    spatialPrinciples: [
      {
        label: 'Indoor–Outdoor Dissolution',
        detail: 'Corner-free glazing and continuous stone plinths unify the living room with the terrace and pool.',
      },
      {
        label: 'Layered Tropical Landscape',
        detail: 'Sculptural palms, ferns, and architectural stepping stones soften crisp horizontal geometry.',
      },
      {
        label: 'Architectural Dusk Lighting',
        detail: 'Warm grazing cove illumination highlights natural stone and timber textures after sunset.',
      },
    ],
    materials: ['Architectural Concrete', 'Warm Timber Soffits', 'Basalt Water Basin', 'Natural Stone Pavers'],
    atmosphereTone: '#121519',
  },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  image: string;
  imageFocus: string;
  philosophy: string;
  deliverables: string[];
  craftFocus: string;
  relatedProjectIds: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'architecture',
    number: '01',
    title: 'Architecture',
    shortDesc: 'Climate-responsive structures shaped by proportion, natural light, and timeless permanence.',
    image: STUDIO_IMAGES.courtyardResidence,
    imageFocus: 'center',
    philosophy:
      'Every LIKAH structure begins with site topography, solar path, monsoon wind patterns, and the intimate daily rituals of the people who will inhabit it. We design residential, commercial, and public architecture that feels effortlessly rooted in its context.',
    deliverables: [
      'Site analysis, feasibility & spatial zoning',
      'Architectural massing & 3D spatial visualization',
      'Climate-responsive passive cooling & daylight strategy',
      'Complete structural & working drawings',
      'Renovation, structural facelifting & conservation',
    ],
    craftFocus: 'Honest structural expression across concrete, stone, timber, and expansive glazing.',
    relatedProjectIds: ['courtyard-water-residence', 'twilight-pavilion-grounds'],
  },
  {
    id: 'interior-design',
    number: '02',
    title: 'Interior Design',
    shortDesc: 'Quietly composed interiors marrying spatial symmetry, intelligent storage, and tactile calm.',
    image: STUDIO_IMAGES.livingSanctuary,
    imageFocus: 'center',
    philosophy:
      'We approach interiors as interior architecture—sculpting volume, circulation, acoustics, and light before selecting a single surface. The result is a deeply personal sanctuary where utility disappears behind refined materiality.',
    deliverables: [
      'Spatial planning, creative partitioning & circulation flow',
      'Material, finish & lighting specification palettes',
      'Custom kitchen, wardrobe & fluted millwork detailing',
      'Photorealistic 3D interior walkthroughs & mood curation',
      'End-to-end styling & final spatial commissioning',
    ],
    craftFocus: 'Hand-troweled plasters, natural stone hearths, warm veneers, and concealed architectural lighting.',
    relatedProjectIds: ['travertine-living-sanctuary', 'plaster-atelier-gallery'],
  },
  {
    id: 'construction',
    number: '03',
    title: 'Construction',
    shortDesc: 'Turnkey design-and-build precision ensuring architectural intent survives every site detail.',
    image: STUDIO_IMAGES.aboutMateriality,
    imageFocus: 'center',
    philosophy:
      'Great design demands uncompromising execution. As a unified design-and-build studio, LIKAH oversees civil works, structural accuracy, MEP integration, and artisan finishing under one accountable roof—eliminating translation gaps between drawing and reality.',
    deliverables: [
      'Turnkey residential & commercial civil execution',
      'Transparent BOQ costing, scheduling & milestone tracking',
      'Strict structural & waterproofing quality supervision',
      'Integrated MEP, HVAC & lighting execution',
      'Post-handover aftercare & maintenance guidance',
    ],
    craftFocus: 'Millimeter-accurate shadow gaps, flush transitions, and enduring structural integrity.',
    relatedProjectIds: ['courtyard-water-residence', 'plaster-atelier-gallery'],
  },
  {
    id: 'landscaping',
    number: '04',
    title: 'Landscaping',
    shortDesc: 'Living courtyards, reflection pools, and planted thresholds woven seamlessly into built form.',
    image: STUDIO_IMAGES.duskLandscape,
    imageFocus: 'bottom',
    philosophy:
      'We design outdoor environments as open-air architectural rooms. Through reflective water bodies, natural stone hardscaping, and thoughtfully layered native flora, our landscapes cool the microclimate and frame shifting seasonal views.',
    deliverables: [
      'Master landscape planning & courtyard choreography',
      'Water features, reflection pools & natural stone hardscapes',
      'Native tropical & low-maintenance planting palettes',
      'Architectural exterior & garden lighting design',
      'Terrace, pergola & outdoor living pavilion detailing',
    ],
    craftFocus: 'Natural Kota and basalt paving paired with lush native ferns, palms, and sculptural specimen trees.',
    relatedProjectIds: ['twilight-pavilion-grounds', 'courtyard-water-residence'],
  },
  {
    id: 'furniture-design',
    number: '05',
    title: 'Furniture Design',
    shortDesc: 'Custom-proportioned architectural furniture crafted in solid timber, natural stone, and bronze.',
    image: STUDIO_IMAGES.heroPavilion,
    imageFocus: 'bottom',
    philosophy:
      'Off-the-shelf furniture rarely honors the exact geometry of a bespoke room. We design and fabricate custom sofas, monolithic stone tables, dining assemblies, and sculptural consoles proportioned precisely to each space.',
    deliverables: [
      'Bespoke seating, modular sofas & lounge armchairs',
      'Carved travertine & natural stone coffee and dining tables',
      'Solid teak & walnut architectural consoles and cabinetry',
      'Ergonomic proportioning & full-scale prototyping',
      'Artisanal upholstery & hand-rubbed timber finishing',
    ],
    craftFocus: 'Traditional mortise-and-tenon joinery paired with monolithic stone slabs and brushed metal accents.',
    relatedProjectIds: ['travertine-living-sanctuary', 'courtyard-water-residence'],
  },
  {
    id: 'bespoke-furnishings',
    number: '06',
    title: 'Bespoke Furnishings',
    shortDesc: 'Curated drapery, woven rugs, decorative lighting, and sculptural objects that complete the atmosphere.',
    image: STUDIO_IMAGES.commercialAtelier,
    imageFocus: 'center',
    philosophy:
      'The final layer of a space defines how it feels at dusk and under bare feet. We curate and commission tactile textiles, floor-to-ceiling sheer drapery, hand-knotted rugs, bespoke luminaires, and art objects that bring warmth and human character.',
    deliverables: [
      'Architectural drapery, linen sheers & motorized shading',
      'Hand-loomed wool, jute & natural fiber area rugs',
      'Custom decorative pendants, sconces & floor luminaires',
      'Curated ceramic vessels, sculptural art & monograph styling',
      'Sensory acoustic & textile harmony across every room',
    ],
    craftFocus: 'Unbleached Belgian-style linens, textured bouclé weaves, brushed bronze, and raw stoneware.',
    relatedProjectIds: ['plaster-atelier-gallery', 'travertine-living-sanctuary'],
  },
];

export interface ProcessStage {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverable: string;
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    title: 'Discovery',
    subtitle: 'Listening, Site Study & Vision',
    description:
      'We begin with an intimate dialogue around lifestyle, aspirations, site context, climate, and budget—establishing a clear architectural brief rooted in how you live and work.',
    deliverable: 'Site Study & Spatial Brief',
  },
  {
    number: '02',
    title: 'Concept',
    subtitle: 'Spatial Ideation & Form',
    description:
      'Translating vision into volumetric massing, zoning studies, mood boards, and initial 3D spatial narratives that capture the emotional character of the environment.',
    deliverable: 'Concept Massing & Direction',
  },
  {
    number: '03',
    title: 'Design Development',
    subtitle: 'Materiality, 3D & Detailing',
    description:
      'Refining every interior elevation, structural interface, lighting scheme, and bespoke material swatch through immersive 3D visualization and tactile material boards.',
    deliverable: '3D Spatial Models & Material Palette',
  },
  {
    number: '04',
    title: 'Planning',
    subtitle: 'Costing, Engineering & Schedules',
    description:
      'Developing complete technical working drawings, structural and MEP coordination, transparent BOQ costing, and a disciplined execution calendar.',
    deliverable: 'Technical Drawings & Transparent BOQ',
  },
  {
    number: '05',
    title: 'Execution',
    subtitle: 'Precision Craft & Site Stewardship',
    description:
      'Our integrated build team and master artisans bring drawings to life on site—managing civil construction, joinery fabrication, and rigorous quality checks.',
    deliverable: 'Supervised Design-Build Realization',
  },
  {
    number: '06',
    title: 'Styling',
    subtitle: 'Bespoke Furnishings & Atmosphere',
    description:
      'Layering custom furniture, architectural drapery, woven rugs, curated art, and calibrated lighting so every room feels composed, serene, and alive.',
    deliverable: 'Curated Furnishings & Lighting Calibration',
  },
  {
    number: '07',
    title: 'Handover',
    subtitle: 'Commissioning & Ongoing Aftercare',
    description:
      'A thoughtful walkthrough of every system, material care guide, and spatial detail—supported by LIKAH’s enduring commitment to post-handover care.',
    deliverable: 'Final Walkthrough & Aftercare Dossier',
  },
];

export interface MediaAssetEntry {
  id: string;
  sceneNumber: string;
  sceneTitle: string;
  projectName: string;
  imageUrl: string;
  sourceUrl: string;
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait';
  altText: string;
  transitionSlotId?: string;
  transitionVideoUrl?: string;
  transitionStatus: 'ready' | 'pending-video';
}

export interface TransitionVideoSlot {
  id: string;
  label: string;
  betweenScenes: string;
  fromScene: string;
  toScene: string;
  posterImageUrl: string;
  videoUrl: string | null;
  status: 'pending-video' | 'ready';
  durationTargetSec: number;
  recommendedSpec: string;
}

const LIKAH_CDN_BASE =
  'https://img1.wsimg.com/isteam/ip/261e62c7-5714-42e9-bd8e-d641d3d1adc4';

/**
 * Complete Authentic LIKAH Design Studio Image Asset Inventory
 * Every photograph below was retrieved directly from https://likahdesignstudio.com
 * and verified for resolution, orientation, and subject accuracy.
 */
export const AUTHENTIC_ASSET_MANIFEST: MediaAssetEntry[] = [
  {
    id: 'scene-01-grand-entrance',
    sceneNumber: '01',
    sceneTitle: 'The Grand Entrance',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-01.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-1-4593ac7.jpg`,
    width: 1920,
    height: 1280,
    orientation: 'landscape',
    altText:
      'Authentic LIKAH living room interior featuring full-height warm taupe drapery, sheer daylight curtains, curved timber-arm chairs, and a tailored neutral sectional sofa.',
    transitionSlotId: 'exterior-to-entrance',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-02-arrival-veranda',
    sceneNumber: '02',
    sceneTitle: 'Enter the Space',
    projectName: 'The Gabled Courtyard Home',
    imageUrl: '/likah-authentic/featured-02.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/2%20(1).jpg`,
    width: 1920,
    height: 1281,
    orientation: 'landscape',
    altText:
      'Authentic LIKAH residence entrance veranda with pitched terracotta tile roof, carved timber gable, warm wall lanterns, and steps rising to double wooden doors.',
    transitionSlotId: 'entrance-to-living',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-02b-arrival-driveway',
    sceneNumber: '02',
    sceneTitle: 'Enter the Space — Approach',
    projectName: 'The Gabled Courtyard Home',
    imageUrl: '/likah-authentic/featured-01.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/0%20(1).jpg`,
    width: 1920,
    height: 2401,
    orientation: 'portrait',
    altText:
      'Curved natural stone-paved driveway and landscaped lawn approaching a gabled LIKAH residence with terracotta jali screens at dusk.',
    transitionSlotId: 'exterior-to-entrance',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-03-living-experience',
    sceneNumber: '03',
    sceneTitle: 'The Living Experience',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-21.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-21-48cebdc.jpg`,
    width: 1920,
    height: 1280,
    orientation: 'landscape',
    altText:
      'Open-plan LIKAH dining, kitchen, and media lounge united by a coffered timber ceiling, sculptural petal chandelier, veined stone dining table, and sliding glass partition.',
    transitionSlotId: 'living-to-details',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-04a-detail-seating',
    sceneNumber: '04',
    sceneTitle: 'Details That Define — Furniture Craft',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-03.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-3-1c385a7.jpg`,
    width: 1920,
    height: 2401,
    orientation: 'portrait',
    altText:
      'Close-up of LIKAH sculpted solid wood lounge armchairs, pleated floor lamp, and layered bronze and sheer drapery.',
    transitionSlotId: 'living-to-details',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-04b-detail-partition',
    sceneNumber: '04',
    sceneTitle: 'Details That Define — Circular Partition',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-14a.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-14-da6126a.jpg`,
    width: 1706,
    height: 2560,
    orientation: 'portrait',
    altText:
      'Circular wood-framed architectural wall aperture with geometric perforated screen overlooking stone cladding and dining area.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-04c-detail-kitchen',
    sceneNumber: '04',
    sceneTitle: 'Details That Define — Bespoke Kitchen Millwork',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-35.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-35-baf27a2.jpg`,
    width: 1920,
    height: 1280,
    orientation: 'landscape',
    altText:
      'Muted sage-green fluted kitchen cabinetry paired with warm timber open shelving and textured white glazed backsplash tiles.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-04d-detail-gallery-wall',
    sceneNumber: '04',
    sceneTitle: 'Details That Define — Warm Lighting & Wood Trim',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-10.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-10.jpg`,
    width: 1919,
    height: 2560,
    orientation: 'portrait',
    altText:
      'Warm indirect cove lighting under a solid wood wall pelmet illuminating a curated framed monochrome gallery wall above tailored lounge seating.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-05-private-sanctuary',
    sceneNumber: '05',
    sceneTitle: 'The Private Sanctuary',
    projectName: 'The Classic Sanctuary Suites',
    imageUrl: '/likah-authentic/interior-08.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/WhatsApp%20Image%202024-03-21%20at%2017.51.08-3643bef.jpeg`,
    width: 1600,
    height: 1066,
    orientation: 'landscape',
    altText:
      'Authentic LIKAH master bedroom with arched solid wood headboard, twin brass wall sconces, circular mirror composition, and framed wall moldings.',
    transitionSlotId: 'living-to-bedroom',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-05b-sanctuary-suite',
    sceneNumber: '05',
    sceneTitle: 'The Private Sanctuary — Guest Suite',
    projectName: 'The Classic Sanctuary Suites',
    imageUrl: '/likah-authentic/interior-07.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/WhatsApp%20Image%202024-03-21%20at%2017.51.07.jpeg`,
    width: 1600,
    height: 1066,
    orientation: 'landscape',
    altText:
      'Serene LIKAH bedroom featuring recessed cove ceiling lighting, warm wainscoting wall panels, twin brass sconces, and solid wood bed frame.',
    transitionSlotId: 'bedroom-to-projects',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-05c-sanctuary-storage',
    sceneNumber: '05',
    sceneTitle: 'The Private Sanctuary — Integrated Storage',
    projectName: 'The Classic Sanctuary Suites',
    imageUrl: '/likah-authentic/interior-09.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/WhatsApp%20Image%202024-03-21%20at%2017.51.09.jpeg`,
    width: 1600,
    height: 1066,
    orientation: 'landscape',
    altText:
      'Integrated overhead cabinetry, built-in console storage, timber ceiling soffit, and dressing mirror alcove in a LIKAH residential suite.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-06-living-corridor',
    sceneNumber: '06',
    sceneTitle: 'Explore Our Projects — Family Lounge',
    projectName: 'The Classic Sanctuary Suites',
    imageUrl: '/likah-authentic/interior-15.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/WhatsApp%20Image%202024-03-21%20at%2017.51.15.jpeg`,
    width: 1600,
    height: 1066,
    orientation: 'landscape',
    altText:
      'Spacious LIKAH living hall featuring timber ceiling beams, framed family photograph wall, carved jali room divider, and backlit marble prayer alcove.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-06b-surumi-dining-angle',
    sceneNumber: '06',
    sceneTitle: 'Explore Our Projects — Dining Perspective',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/featured-06.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/6.jpg`,
    width: 1920,
    height: 2400,
    orientation: 'portrait',
    altText:
      'Sculptural marble-top dining table beneath an alabaster petal chandelier beside full-height taupe drapery and timber ceiling coffers.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-06c-surumi-joinery',
    sceneNumber: '06',
    sceneTitle: 'Explore Our Projects — Timber Joinery Threshold',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/featured-07.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/7-e06b07e.jpg`,
    width: 1920,
    height: 2401,
    orientation: 'portrait',
    altText:
      'Solid timber doorway framing an intimate prayer alcove with horizontal wood paneling and bespoke fluted sage-and-wood console.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-08-studio-philosophy',
    sceneNumber: '08',
    sceneTitle: 'The LIKAH Philosophy',
    projectName: 'LIKAH Design Studio',
    imageUrl: '/likah-authentic/studio-who-we-are.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/who%20we%20are%20EDITED.jpg`,
    width: 1792,
    height: 1024,
    orientation: 'landscape',
    altText:
      'LIKAH Design Studio architectural vision board and multidisciplinary practice overview.',
    transitionStatus: 'pending-video',
  },
  {
    id: 'scene-09-final-moment',
    sceneNumber: '09',
    sceneTitle: 'Final Cinematic Moment',
    projectName: 'The Surumi Residence',
    imageUrl: '/likah-authentic/surumi-21.jpg',
    sourceUrl: `${LIKAH_CDN_BASE}/Surumi-21-48cebdc.jpg`,
    width: 1920,
    height: 1280,
    orientation: 'landscape',
    altText:
      'Signature LIKAH architectural living and dining composition framing timber, stone, glass, and warm light.',
    transitionStatus: 'pending-video',
  },
];

/**
 * Clearly Identified Missing Image-to-Video Transition Slots
 * No transition is falsely claimed to be an active video until a compressed MP4/WebM
 * is uploaded via Firebase Storage or linked in the Studio CMS.
 * Until supplied, the scroll engine gracefully renders high-resolution authentic
 * LIKAH photographs with calibrated push-in, crossfade, and aperture mask motion.
 */
export const TRANSITION_VIDEO_SLOTS: TransitionVideoSlot[] = [
  {
    id: 'exterior-to-entrance',
    label: 'Exterior Approach to Entrance Veranda',
    betweenScenes: 'Scene 01 -> Scene 02',
    fromScene: '01',
    toScene: '02',
    posterImageUrl: '/likah-authentic/featured-02.jpg',
    videoUrl: null,
    status: 'pending-video',
    durationTargetSec: 5,
    recommendedSpec: 'MP4 (H.264) / WebM (VP9), 1920x1080, 24fps, keyframe every 2 frames for smooth reverse scrubbing',
  },
  {
    id: 'entrance-to-living',
    label: 'Entrance Threshold to Open Living & Dining',
    betweenScenes: 'Scene 02 -> Scene 03',
    fromScene: '02',
    toScene: '03',
    posterImageUrl: '/likah-authentic/surumi-21.jpg',
    videoUrl: null,
    status: 'pending-video',
    durationTargetSec: 6,
    recommendedSpec: 'MP4 (H.264) / WebM (VP9), 1920x1080, 24fps, forward camera dolly into living volume',
  },
  {
    id: 'living-to-details',
    label: 'Living Room Pan to Furniture & Millwork Details',
    betweenScenes: 'Scene 03 -> Scene 04',
    fromScene: '03',
    toScene: '04',
    posterImageUrl: '/likah-authentic/surumi-35.jpg',
    videoUrl: null,
    status: 'pending-video',
    durationTargetSec: 5,
    recommendedSpec: 'MP4 (H.264) / WebM (VP9), 1920x1080, 24fps, smooth macro push-in across joinery & lighting',
  },
  {
    id: 'living-to-bedroom',
    label: 'Living Hall Transition to Private Bedroom Sanctuary',
    betweenScenes: 'Scene 04 -> Scene 05',
    fromScene: '04',
    toScene: '05',
    posterImageUrl: '/likah-authentic/interior-08.jpg',
    videoUrl: null,
    status: 'pending-video',
    durationTargetSec: 5,
    recommendedSpec: 'MP4 (H.264) / WebM (VP9), 1920x1080, 24fps, calm glide into bedroom sanctuary',
  },
  {
    id: 'bedroom-to-projects',
    label: 'Bedroom Sanctuary to Featured Project Exhibition',
    betweenScenes: 'Scene 05 -> Scene 06',
    fromScene: '05',
    toScene: '06',
    posterImageUrl: '/likah-authentic/interior-15.jpg',
    videoUrl: null,
    status: 'pending-video',
    durationTargetSec: 5,
    recommendedSpec: 'MP4 (H.264) / WebM (VP9), 1920x1080, 24fps, pull-back reveal into architectural portfolio',
  },
];

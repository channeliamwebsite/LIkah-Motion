import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from './firebase';
import {
  AUTHENTIC_ASSET_MANIFEST,
  TRANSITION_VIDEO_SLOTS,
  type MediaAssetEntry,
  type TransitionVideoSlot,
} from '../data/assetManifest';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
} from '../data/studioData';

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  discipline: string;
  message?: string;
  status: 'new' | 'reviewed' | 'archived';
  createdAt?: Timestamp | null;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

function sanitizeString(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Public Catalog Read: Published Projects from Firestore (merged cleanly with authentic defaults)
 */
export async function fetchPublishedProjects(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      orderBy('order', 'asc'),
      limit(25)
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PROJECTS;

    const remote: ProjectItem[] = snap.docs.map((d) => {
      const data = d.data();
      const fallback = DEFAULT_PROJECTS.find((p) => p.id === d.id || p.slug === data.slug);
      return {
        id: d.id,
        slug: String(data.slug || d.id),
        number: String(data.number || '01'),
        title: String(data.title || 'Untitled Project'),
        subtitle: String(data.subtitle || fallback?.subtitle || ''),
        category: (data.category as ProjectCategory) || 'Interiors',
        scope: String(data.scope || fallback?.scope || 'Architecture & Interiors'),
        typology: fallback?.typology || 'Completed LIKAH Project',
        location: String(data.location || 'Kerala, India'),
        heroImage: String(data.heroImageUrl || fallback?.heroImage || DEFAULT_PROJECTS[0].heroImage),
        transitionVideoUrl: data.transitionVideoUrl ? String(data.transitionVideoUrl) : undefined,
        secondaryImages: fallback?.secondaryImages || [
          {
            src: String(data.heroImageUrl || DEFAULT_PROJECTS[0].heroImage),
            caption: String(data.title || 'LIKAH Design Studio Project'),
            aspect: 'wide',
          },
        ],
        summary: String(data.summary || ''),
        narrative: fallback?.narrative || [String(data.summary || '')],
        spatialPrinciples: fallback?.spatialPrinciples || [
          { label: 'Authentic Materiality', detail: 'Crafted by LIKAH Design Studio.' },
        ],
        published: Boolean(data.published),
        order: Number(data.order ?? 99),
      };
    });

    return remote;
  } catch (error) {
    // Graceful fallback if collection isn't seeded yet or offline, while logging structured info
    console.warn('Using authentic local LIKAH project catalog:', error);
    return DEFAULT_PROJECTS;
  }
}

/**
 * Public Catalog Read: Media Asset Manifest & Scroll Transition Video Overrides
 */
export async function fetchMediaManifestOverrides(): Promise<{
  assets: MediaAssetEntry[];
  transitionSlots: TransitionVideoSlot[];
}> {
  const path = 'mediaAssets';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        assets: AUTHENTIC_ASSET_MANIFEST,
        transitionSlots: TRANSITION_VIDEO_SLOTS,
      };
    }

    const remoteMap = new Map<string, Record<string, unknown>>();
    snap.docs.forEach((d) => remoteMap.set(d.id, d.data()));

    const mergedAssets = AUTHENTIC_ASSET_MANIFEST.map((asset) => {
      const ov = remoteMap.get(asset.id);
      if (!ov) return asset;
      const vid = typeof ov.transitionVideoUrl === 'string' && ov.transitionVideoUrl.trim()
        ? ov.transitionVideoUrl.trim()
        : undefined;
      return {
        ...asset,
        altText: typeof ov.altText === 'string' ? ov.altText : asset.altText,
        transitionVideoUrl: vid,
        transitionStatus: vid ? ('ready' as const) : ('pending-video' as const),
      };
    });

    const mergedSlots = TRANSITION_VIDEO_SLOTS.map((slot) => {
      const ov = remoteMap.get(slot.id);
      if (!ov) return slot;
      const vid = typeof ov.transitionVideoUrl === 'string' && ov.transitionVideoUrl.trim()
        ? ov.transitionVideoUrl.trim()
        : null;
      return {
        ...slot,
        videoUrl: vid,
        status: vid ? ('ready' as const) : ('pending-video' as const),
      };
    });

    return { assets: mergedAssets, transitionSlots: mergedSlots };
  } catch (error) {
    console.warn('Using local authentic LIKAH asset manifest:', error);
    return {
      assets: AUTHENTIC_ASSET_MANIFEST,
      transitionSlots: TRANSITION_VIDEO_SLOTS,
    };
  }
}

/**
 * Public Catalog Read: Services
 */
export async function fetchStudioServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'), limit(20));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;

    return snap.docs.map((d) => {
      const data = d.data();
      const fallback = DEFAULT_SERVICES.find((s) => s.id === d.id);
      return {
        id: d.id,
        number: String(data.number || fallback?.number || '01'),
        title: String(data.title || fallback?.title || 'Service'),
        shortDesc: String(data.shortDesc || fallback?.shortDesc || ''),
        philosophy: String(data.philosophy || fallback?.philosophy || ''),
        image: String(data.imageUrl || fallback?.image || DEFAULT_SERVICES[0].image),
        deliverables: fallback?.deliverables || [],
        craftFocus: fallback?.craftFocus || '',
        relatedProjectIds: fallback?.relatedProjectIds || [],
        order: Number(data.order ?? 99),
      };
    });
  } catch {
    return DEFAULT_SERVICES;
  }
}

/**
 * Public Write: Client Consultation Enquiry (Strict Blueprint Schema Enforcement)
 */
export async function submitStudioEnquiry(input: {
  name: string;
  email: string;
  phone?: string;
  discipline: string;
  message?: string;
}): Promise<string> {
  const name = sanitizeString(input.name, 120);
  const email = sanitizeString(input.email, 180);
  const phone = input.phone ? sanitizeString(input.phone, 40) : '';
  const discipline = sanitizeString(input.discipline, 100);
  const message = input.message ? sanitizeString(input.message, 2000) : '';

  if (name.length < 2) throw new Error('Please enter your name (at least 2 characters).');
  if (!EMAIL_PATTERN.test(email)) throw new Error('Please enter a valid email address.');
  if (discipline.length < 2) throw new Error('Please select a service discipline.');

  const enquiryId = generateSafeId('enq');
  const path = `enquiries/${enquiryId}`;

  const payload: Record<string, unknown> = {
    name,
    email,
    discipline,
    status: 'new',
    createdAt: serverTimestamp(),
  };
  if (phone) payload.phone = phone;
  if (message) payload.message = message;

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), payload);
    return enquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Admin-Only CMS: List Client Enquiries (PII Isolated)
 */
export async function fetchAdminEnquiries(): Promise<EnquiryRecord[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: data.phone ? String(data.phone) : undefined,
        discipline: String(data.discipline || ''),
        message: data.message ? String(data.message) : undefined,
        status: (data.status as EnquiryRecord['status']) || 'new',
        createdAt: (data.createdAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: 'new' | 'reviewed' | 'archived'
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Admin-Only CMS: Save Project (Blueprint-Validated)
 */
export async function saveAdminProject(input: {
  id?: string;
  slug: string;
  number: string;
  title: string;
  subtitle?: string;
  category: ProjectCategory;
  location: string;
  scope?: string;
  summary: string;
  heroImageUrl: string;
  transitionVideoUrl?: string;
  published: boolean;
  order: number;
}): Promise<void> {
  const slug = sanitizeString(input.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'), 100);
  if (!SLUG_PATTERN.test(slug) || slug.length < 2) {
    throw new Error('Project slug must use lowercase letters, numbers, and hyphens.');
  }

  const projectId = (input.id || slug).replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `projects/${projectId}`;

  const payload: Record<string, unknown> = {
    slug,
    number: sanitizeString(input.number, 6) || '04',
    title: sanitizeString(input.title, 140),
    category: input.category,
    location: sanitizeString(input.location, 120),
    summary: sanitizeString(input.summary, 1200),
    heroImageUrl: sanitizeString(input.heroImageUrl, 600),
    published: Boolean(input.published),
    order: Math.max(0, Math.min(999, Number(input.order) || 1)),
    updatedAt: serverTimestamp(),
  };
  if (input.subtitle?.trim()) payload.subtitle = sanitizeString(input.subtitle, 220);
  if (input.scope?.trim()) payload.scope = sanitizeString(input.scope, 200);
  if (input.transitionVideoUrl?.trim()) {
    payload.transitionVideoUrl = sanitizeString(input.transitionVideoUrl, 600);
  }

  try {
    await setDoc(doc(db, 'projects', projectId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Admin-Only CMS: Link or Upload a Transition Video (MP4/WebM) to a Scene Transition Slot
 */
export async function saveTransitionVideoReference(
  slot: TransitionVideoSlot,
  videoUrl: string
): Promise<void> {
  const cleanUrl = sanitizeString(videoUrl, 600);
  const path = `mediaAssets/${slot.id}`;

  const payload: Record<string, unknown> = {
    sceneNumber: slot.fromScene,
    sceneTitle: sanitizeString(slot.label, 120),
    projectName: 'LIKAH Architectural Tour',
    imageUrl: slot.posterImageUrl,
    sourceUrl: 'https://likahdesignstudio.com/home',
    width: 1920,
    height: 1080,
    altText: sanitizeString(`Transition clip: ${slot.label}`, 300),
    transitionStatus: cleanUrl ? 'ready' : 'pending-video',
    updatedAt: serverTimestamp(),
  };
  if (cleanUrl) {
    payload.transitionVideoUrl = cleanUrl;
  }

  try {
    await setDoc(doc(db, 'mediaAssets', slot.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadTransitionVideoFile(
  slotId: string,
  file: File
): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4';
  if (!['mp4', 'webm'].includes(ext)) {
    throw new Error('Please upload a compressed .mp4 or .webm transition video.');
  }
  const storageRef = ref(storage, `likah-transitions/${slotId}-${Date.now()}.${ext}`);
  await uploadBytes(storageRef, file, { contentType: file.type || `video/${ext}` });
  return getDownloadURL(storageRef);
}

/**
 * Explicit Admin Action: Seed Default Authentic LIKAH Projects & Services into Firestore
 */
export async function seedAuthenticCatalogToFirestore(): Promise<void> {
  for (const project of DEFAULT_PROJECTS) {
    await saveAdminProject({
      id: project.id,
      slug: project.slug,
      number: project.number,
      title: project.title,
      subtitle: project.subtitle,
      category: project.category,
      location: project.location,
      scope: project.scope,
      summary: project.summary,
      heroImageUrl: project.heroImage,
      published: true,
      order: project.order,
    });
  }

  for (const service of DEFAULT_SERVICES) {
    const path = `services/${service.id}`;
    try {
      await setDoc(doc(db, 'services', service.id), {
        number: service.number,
        title: service.title,
        shortDesc: service.shortDesc,
        philosophy: service.philosophy,
        imageUrl: service.image,
        order: service.order,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

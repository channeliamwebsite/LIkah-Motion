import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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
  DEFAULT_CLIENT_PRESENTATION,
  DEFAULT_JOURNAL,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  type ClientPresentationItem,
  type JournalItem,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
  type SiteSettingsRecord,
  type TestimonialItem,
} from '../data/studioData';

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  propertyType?: string;
  discipline: string;
  budget?: string;
  preferredStyle?: string;
  message?: string;
  leadCategory?: string;
  attachmentNames?: string;
  status: 'new' | 'reviewed' | 'archived';
  createdAt?: Timestamp | null;
}

export interface AIDesignRequestRecord {
  id: string;
  clientName?: string;
  clientEmail?: string;
  propertyType: string;
  roomType: string;
  preferredStyle: string;
  colorPreference?: string;
  budget?: string;
  briefSummary: string;
  status: 'new' | 'reviewed' | 'converted';
  createdAt?: Timestamp | null;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SLUG_PATTERN = /^[a-z0-9-]+$/;
const SHARE_CODE_PATTERN = /^[a-zA-Z0-9_-]{6,64}$/;

function sanitizeString(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Public Read: Published Projects */
export async function fetchPublishedProjects(): Promise<ProjectItem[]> {
  try {
    const q = query(
      collection(db, 'projects'),
      where('published', '==', true),
      orderBy('order', 'asc'),
      limit(25)
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PROJECTS;

    return snap.docs.map((d) => {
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
        designConcept: String(
          data.designConcept || fallback?.designConcept || data.summary || ''
        ),
        has3DModel: Boolean(data.model3dUrl || fallback?.has3DModel),
        model3dUrl: data.model3dUrl ? String(data.model3dUrl) : undefined,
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
  } catch {
    return DEFAULT_PROJECTS;
  }
}

/** Public Read: Media Manifest & Video Overrides */
export async function fetchMediaManifestOverrides(): Promise<{
  assets: MediaAssetEntry[];
  transitionSlots: TransitionVideoSlot[];
}> {
  try {
    const q = query(collection(db, 'mediaAssets'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { assets: AUTHENTIC_ASSET_MANIFEST, transitionSlots: TRANSITION_VIDEO_SLOTS };
    }

    const remoteMap = new Map<string, Record<string, unknown>>();
    snap.docs.forEach((d) => remoteMap.set(d.id, d.data()));

    const mergedAssets = AUTHENTIC_ASSET_MANIFEST.map((asset) => {
      const ov = remoteMap.get(asset.id);
      if (!ov) return asset;
      const vid =
        typeof ov.transitionVideoUrl === 'string' && ov.transitionVideoUrl.trim()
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
      const vid =
        typeof ov.transitionVideoUrl === 'string' && ov.transitionVideoUrl.trim()
          ? ov.transitionVideoUrl.trim()
          : null;
      return {
        ...slot,
        videoUrl: vid,
        status: vid ? ('ready' as const) : ('pending-video' as const),
      };
    });

    return { assets: mergedAssets, transitionSlots: mergedSlots };
  } catch {
    return { assets: AUTHENTIC_ASSET_MANIFEST, transitionSlots: TRANSITION_VIDEO_SLOTS };
  }
}

/** Public Read: Services */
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

/** Public Read: Testimonials */
export async function fetchPublishedTestimonials(): Promise<TestimonialItem[]> {
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('published', '==', true),
      orderBy('order', 'asc'),
      limit(20)
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_TESTIMONIALS;

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        clientName: String(data.clientName || 'LIKAH Client'),
        projectName: String(data.projectName || 'Private Residence'),
        location: String(data.location || 'Kerala, India'),
        quote: String(data.quote || ''),
        mediaType: (data.mediaType as 'text' | 'image' | 'video') || 'text',
        mediaUrl: data.mediaUrl ? String(data.mediaUrl) : undefined,
        published: Boolean(data.published),
        order: Number(data.order ?? 99),
      };
    });
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

/** Public Read: Journal */
export async function fetchPublishedJournal(): Promise<JournalItem[]> {
  try {
    const q = query(
      collection(db, 'journal'),
      where('published', '==', true),
      limit(15)
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_JOURNAL;

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || 'Studio Essay'),
        category: String(data.category || 'Architecture'),
        excerpt: String(data.excerpt || ''),
        coverImageUrl: String(data.coverImageUrl || DEFAULT_JOURNAL[0].coverImageUrl),
        published: Boolean(data.published),
      };
    });
  } catch {
    return DEFAULT_JOURNAL;
  }
}

/** Public Read: Website Settings */
export async function fetchSiteSettings(): Promise<SiteSettingsRecord> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const data = snap.data();
    return {
      studioTagline: String(data.studioTagline || DEFAULT_SITE_SETTINGS.studioTagline),
      heroHeadline: String(data.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline),
      primaryPhone: String(data.primaryPhone || DEFAULT_SITE_SETTINGS.primaryPhone),
      secondaryPhone: String(data.secondaryPhone || DEFAULT_SITE_SETTINGS.secondaryPhone),
      studioHours: String(data.studioHours || DEFAULT_SITE_SETTINGS.studioHours),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

/** Public Write: Multi-Step Consultation Enquiry */
export async function submitStudioEnquiry(input: {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  propertyType?: string;
  discipline: string;
  budget?: string;
  preferredStyle?: string;
  message?: string;
  leadCategory?: string;
  attachmentNames?: string;
}): Promise<string> {
  const name = sanitizeString(input.name, 120);
  const email = sanitizeString(input.email, 180);
  const discipline = sanitizeString(input.discipline, 100);

  if (name.length < 2) throw new Error('Please enter your name (at least 2 characters).');
  if (!EMAIL_PATTERN.test(email)) throw new Error('Please enter a valid email address.');
  if (discipline.length < 2) throw new Error('Please select a project discipline.');

  const enquiryId = generateSafeId('enq');
  const path = `enquiries/${enquiryId}`;

  const payload: Record<string, unknown> = {
    name,
    email,
    discipline,
    status: 'new',
    createdAt: serverTimestamp(),
  };

  if (input.phone?.trim()) payload.phone = sanitizeString(input.phone, 40);
  if (input.location?.trim()) payload.location = sanitizeString(input.location, 140);
  if (input.propertyType?.trim()) payload.propertyType = sanitizeString(input.propertyType, 80);
  if (input.budget?.trim()) payload.budget = sanitizeString(input.budget, 80);
  if (input.preferredStyle?.trim()) payload.preferredStyle = sanitizeString(input.preferredStyle, 100);
  if (input.message?.trim()) payload.message = sanitizeString(input.message, 2500);
  if (input.leadCategory?.trim()) payload.leadCategory = sanitizeString(input.leadCategory, 80);
  if (input.attachmentNames?.trim()) payload.attachmentNames = sanitizeString(input.attachmentNames, 400);

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), payload);
    return enquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/** Public Write: Submit AI Design Discovery Request */
export async function submitAIDesignRequest(input: {
  clientName?: string;
  clientEmail?: string;
  propertyType: string;
  roomType: string;
  preferredStyle: string;
  colorPreference?: string;
  budget?: string;
  briefSummary: string;
}): Promise<string> {
  const reqId = generateSafeId('aibrf');
  const path = `aiDesignRequests/${reqId}`;

  const payload: Record<string, unknown> = {
    propertyType: sanitizeString(input.propertyType, 80),
    roomType: sanitizeString(input.roomType, 80),
    preferredStyle: sanitizeString(input.preferredStyle, 100),
    briefSummary: sanitizeString(input.briefSummary, 4000),
    status: 'new',
    createdAt: serverTimestamp(),
  };
  if (input.clientName?.trim()) payload.clientName = sanitizeString(input.clientName, 120);
  if (input.clientEmail?.trim()) payload.clientEmail = sanitizeString(input.clientEmail, 180);
  if (input.colorPreference?.trim()) payload.colorPreference = sanitizeString(input.colorPreference, 120);
  if (input.budget?.trim()) payload.budget = sanitizeString(input.budget, 80);

  try {
    await setDoc(doc(db, 'aiDesignRequests', reqId), payload);
    return reqId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/** Private Share-Code Read: Fetch a Client 3D Presentation by shareCode (and increment viewCount) */
export async function fetchClientPresentationByCode(
  shareCode: string,
  trackView = true
): Promise<ClientPresentationItem | null> {
  const cleanCode = sanitizeString(shareCode, 64);
  if (!SHARE_CODE_PATTERN.test(cleanCode)) return null;

  if (cleanCode === DEFAULT_CLIENT_PRESENTATION.shareCode) {
    try {
      const snap = await getDoc(doc(db, 'clientPresentations', cleanCode));
      if (!snap.exists()) return DEFAULT_CLIENT_PRESENTATION;
      const item = mapPresentationDoc(snap.id, snap.data());
      if (trackView && item.status === 'active') {
        void incrementPresentationView(snap.id, item.viewCount);
      }
      return item;
    } catch {
      return DEFAULT_CLIENT_PRESENTATION;
    }
  }

  try {
    const snap = await getDoc(doc(db, 'clientPresentations', cleanCode));
    if (!snap.exists()) return null;
    const item = mapPresentationDoc(snap.id, snap.data());
    if (trackView && item.status === 'active') {
      void incrementPresentationView(snap.id, item.viewCount);
    }
    return item;
  } catch {
    return null;
  }
}

async function incrementPresentationView(presentationId: string, currentCount: number): Promise<void> {
  try {
    await updateDoc(doc(db, 'clientPresentations', presentationId), {
      viewCount: currentCount + 1,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Silent fallback if guest view tracking is offline
  }
}

function mapPresentationDoc(id: string, data: Record<string, unknown>): ClientPresentationItem {
  return {
    id,
    shareCode: String(data.shareCode || id),
    projectTitle: String(data.projectTitle || 'Private LIKAH Presentation'),
    clientName: String(data.clientName || 'Client'),
    location: String(data.location || 'Kerala, India'),
    status: (data.status as 'draft' | 'active' | 'archived') || 'active',
    model3dUrl: data.model3dUrl ? String(data.model3dUrl) : undefined,
    panoramaUrl: data.panoramaUrl ? String(data.panoramaUrl) : undefined,
    videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
    designNotes: String(data.designNotes || ''),
    rooms: safeJsonParse(data.roomsJson, DEFAULT_CLIENT_PRESENTATION.rooms),
    materials: safeJsonParse(data.materialsJson, DEFAULT_CLIENT_PRESENTATION.materials),
    gallery: safeJsonParse(data.galleryJson, DEFAULT_CLIENT_PRESENTATION.gallery),
    viewCount: Number(data.viewCount ?? 0),
  };
}

// ============================================================================
// ADMIN-ONLY CMS OPERATIONS (Strictly Verified Admin via Firestore Rules)
// ============================================================================

export async function fetchAdminEnquiries(): Promise<EnquiryRecord[]> {
  try {
    const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: data.phone ? String(data.phone) : undefined,
        location: data.location ? String(data.location) : undefined,
        propertyType: data.propertyType ? String(data.propertyType) : undefined,
        discipline: String(data.discipline || ''),
        budget: data.budget ? String(data.budget) : undefined,
        preferredStyle: data.preferredStyle ? String(data.preferredStyle) : undefined,
        message: data.message ? String(data.message) : undefined,
        leadCategory: data.leadCategory ? String(data.leadCategory) : undefined,
        attachmentNames: data.attachmentNames ? String(data.attachmentNames) : undefined,
        status: (data.status as 'new' | 'reviewed' | 'archived') || 'new',
        createdAt: (data.createdAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: 'new' | 'reviewed' | 'archived'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

export async function fetchAdminAIRequests(): Promise<AIDesignRequestRecord[]> {
  try {
    const q = query(collection(db, 'aiDesignRequests'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        clientName: data.clientName ? String(data.clientName) : undefined,
        clientEmail: data.clientEmail ? String(data.clientEmail) : undefined,
        propertyType: String(data.propertyType || ''),
        roomType: String(data.roomType || ''),
        preferredStyle: String(data.preferredStyle || ''),
        colorPreference: data.colorPreference ? String(data.colorPreference) : undefined,
        budget: data.budget ? String(data.budget) : undefined,
        briefSummary: String(data.briefSummary || ''),
        status: (data.status as 'new' | 'reviewed' | 'converted') || 'new',
        createdAt: (data.createdAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'aiDesignRequests');
  }
}

export async function updateAIRequestStatus(
  requestId: string,
  status: 'new' | 'reviewed' | 'converted'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'aiDesignRequests', requestId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `aiDesignRequests/${requestId}`);
  }
}

export async function fetchAdminPresentations(): Promise<ClientPresentationItem[]> {
  try {
    const q = query(collection(db, 'clientPresentations'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return [DEFAULT_CLIENT_PRESENTATION];
    return snap.docs.map((d) => mapPresentationDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'clientPresentations');
  }
}

export async function saveClientPresentation(
  input: Omit<ClientPresentationItem, 'id'>
): Promise<string> {
  const shareCode = sanitizeString(input.shareCode, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!SHARE_CODE_PATTERN.test(shareCode)) {
    throw new Error('Share code must be 6–64 alphanumeric characters, hyphens, or underscores.');
  }

  const payload: Record<string, unknown> = {
    shareCode,
    projectTitle: sanitizeString(input.projectTitle, 160),
    clientName: sanitizeString(input.clientName, 120),
    location: sanitizeString(input.location, 120),
    status: input.status,
    designNotes: sanitizeString(input.designNotes, 4000),
    roomsJson: JSON.stringify(input.rooms).slice(0, 4000),
    materialsJson: JSON.stringify(input.materials).slice(0, 4000),
    galleryJson: JSON.stringify(input.gallery).slice(0, 4000),
    viewCount: Math.max(0, Math.floor(input.viewCount || 0)),
    updatedAt: serverTimestamp(),
  };

  if (input.model3dUrl?.trim()) payload.model3dUrl = sanitizeString(input.model3dUrl, 600);
  if (input.panoramaUrl?.trim()) payload.panoramaUrl = sanitizeString(input.panoramaUrl, 600);
  if (input.videoUrl?.trim()) payload.videoUrl = sanitizeString(input.videoUrl, 600);

  try {
    await setDoc(doc(db, 'clientPresentations', shareCode), payload);
    return shareCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `clientPresentations/${shareCode}`);
  }
}

export async function deleteClientPresentation(shareCode: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'clientPresentations', shareCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `clientPresentations/${shareCode}`);
  }
}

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
  designConcept?: string;
  heroImageUrl: string;
  model3dUrl?: string;
  transitionVideoUrl?: string;
  published: boolean;
  order: number;
}): Promise<string> {
  const slug = sanitizeString(input.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'), 100);
  if (!SLUG_PATTERN.test(slug) || slug.length < 2) {
    throw new Error('Project slug must use lowercase letters, numbers, and hyphens.');
  }

  const docId = input.id || slug;
  const payload: Record<string, unknown> = {
    slug,
    number: sanitizeString(input.number, 6),
    title: sanitizeString(input.title, 140),
    category: input.category,
    location: sanitizeString(input.location, 120),
    summary: sanitizeString(input.summary, 1200),
    heroImageUrl: sanitizeString(input.heroImageUrl, 600),
    published: Boolean(input.published),
    order: Math.max(0, Math.min(999, Math.floor(input.order))),
    updatedAt: serverTimestamp(),
  };
  if (input.subtitle?.trim()) payload.subtitle = sanitizeString(input.subtitle, 220);
  if (input.scope?.trim()) payload.scope = sanitizeString(input.scope, 200);
  if (input.designConcept?.trim()) payload.designConcept = sanitizeString(input.designConcept, 1200);
  if (input.model3dUrl?.trim()) payload.model3dUrl = sanitizeString(input.model3dUrl, 600);
  if (input.transitionVideoUrl?.trim()) {
    payload.transitionVideoUrl = sanitizeString(input.transitionVideoUrl, 600);
  }

  try {
    await setDoc(doc(db, 'projects', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${docId}`);
  }
}

export async function deleteAdminProject(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

export async function saveAdminTestimonial(input: Omit<TestimonialItem, 'id'> & { id?: string }): Promise<string> {
  const docId = input.id || generateSafeId('test');
  const payload: Record<string, unknown> = {
    clientName: sanitizeString(input.clientName, 120),
    projectName: sanitizeString(input.projectName, 140),
    quote: sanitizeString(input.quote, 1200),
    mediaType: input.mediaType,
    published: Boolean(input.published),
    order: Math.max(0, Math.min(99, Math.floor(input.order))),
    updatedAt: serverTimestamp(),
  };
  if (input.location?.trim()) payload.location = sanitizeString(input.location, 120);
  if (input.mediaUrl?.trim()) payload.mediaUrl = sanitizeString(input.mediaUrl, 600);

  try {
    await setDoc(doc(db, 'testimonials', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${docId}`);
  }
}

export async function saveAdminJournal(input: Omit<JournalItem, 'id'> & { id?: string }): Promise<string> {
  const docId = input.id || generateSafeId('jrn');
  const payload: Record<string, unknown> = {
    title: sanitizeString(input.title, 160),
    category: sanitizeString(input.category, 60),
    excerpt: sanitizeString(input.excerpt, 1200),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };
  if (input.coverImageUrl?.trim()) payload.coverImageUrl = sanitizeString(input.coverImageUrl, 600);

  try {
    await setDoc(doc(db, 'journal', docId), payload);
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `journal/${docId}`);
  }
}

export async function saveSiteSettings(input: SiteSettingsRecord): Promise<void> {
  const payload: Record<string, unknown> = {
    studioTagline: sanitizeString(input.studioTagline, 240),
    heroHeadline: sanitizeString(input.heroHeadline, 160),
    primaryPhone: sanitizeString(input.primaryPhone, 40),
    studioHours: sanitizeString(input.studioHours, 120),
    updatedAt: serverTimestamp(),
  };
  if (input.secondaryPhone?.trim()) payload.secondaryPhone = sanitizeString(input.secondaryPhone, 40);

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function saveTransitionVideoReference(
  slot: TransitionVideoSlot,
  videoUrl: string
): Promise<void> {
  const cleanUrl = sanitizeString(videoUrl, 600);
  const payload: Record<string, unknown> = {
    sceneNumber: sanitizeString(slot.betweenScenes, 40),
    sceneTitle: sanitizeString(slot.label, 120),
    projectName: 'LIKAH Design Studio',
    imageUrl: slot.posterImageUrl,
    sourceUrl: 'https://likahdesignstudio.com/home',
    width: 1920,
    height: 1080,
    altText: sanitizeString(slot.recommendedSpec, 300),
    transitionStatus: cleanUrl ? 'ready' : 'pending-video',
    updatedAt: serverTimestamp(),
  };
  if (cleanUrl) payload.transitionVideoUrl = cleanUrl;

  try {
    await setDoc(doc(db, 'mediaAssets', slot.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `mediaAssets/${slot.id}`);
  }
}

/** Upload Media (GLB/GLTF, MP4/WebM, JPG/WebP) to Firebase Storage */
export async function uploadStudioMediaFile(
  folder: 'models-3d' | 'transition-videos' | 'presentations' | 'galleries',
  file: File
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `likah/${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/** Seed authentic LIKAH starter catalog to Firestore */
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
      designConcept: project.designConcept,
      heroImageUrl: project.heroImage,
      published: true,
      order: project.order,
    });
  }

  for (const svc of DEFAULT_SERVICES) {
    await setDoc(doc(db, 'services', svc.id), {
      number: svc.number,
      title: svc.title,
      shortDesc: svc.shortDesc,
      philosophy: svc.philosophy,
      imageUrl: svc.image,
      order: svc.order,
      updatedAt: serverTimestamp(),
    });
  }

  await saveClientPresentation({
    shareCode: DEFAULT_CLIENT_PRESENTATION.shareCode,
    projectTitle: DEFAULT_CLIENT_PRESENTATION.projectTitle,
    clientName: DEFAULT_CLIENT_PRESENTATION.clientName,
    location: DEFAULT_CLIENT_PRESENTATION.location,
    status: 'active',
    designNotes: DEFAULT_CLIENT_PRESENTATION.designNotes,
    rooms: DEFAULT_CLIENT_PRESENTATION.rooms,
    materials: DEFAULT_CLIENT_PRESENTATION.materials,
    gallery: DEFAULT_CLIENT_PRESENTATION.gallery,
    viewCount: DEFAULT_CLIENT_PRESENTATION.viewCount,
  });

  for (const t of DEFAULT_TESTIMONIALS) {
    await saveAdminTestimonial(t);
  }
  for (const j of DEFAULT_JOURNAL) {
    await saveAdminJournal(j);
  }
  await saveSiteSettings(DEFAULT_SITE_SETTINGS);
}

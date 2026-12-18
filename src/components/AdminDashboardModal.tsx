import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  X,
  LayoutDashboard,
  FolderKanban,
  Images,
  Box,
  Film,
  Compass,
  BookOpen,
  MessageSquareQuote,
  Mail,
  Sparkles,
  Presentation,
  Settings,
  LogIn,
  LogOut,
  Database,
  Upload,
  Trash2,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteAdminProject,
  deleteClientPresentation,
  fetchAdminAIRequests,
  fetchAdminEnquiries,
  fetchAdminPresentations,
  saveAdminJournal,
  saveAdminProject,
  saveAdminTestimonial,
  saveClientPresentation,
  saveSiteSettings,
  saveTransitionVideoReference,
  seedAuthenticCatalogToFirestore,
  updateAIRequestStatus,
  updateEnquiryStatus,
  uploadStudioMediaFile,
  type AIDesignRequestRecord,
  type EnquiryRecord,
} from '../lib/cmsService';
import type { MediaAssetEntry, TransitionVideoSlot } from '../data/assetManifest';
import {
  DEFAULT_CLIENT_PRESENTATION,
  LIKAH_IMAGES,
  type ClientPresentationItem,
  type JournalItem,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
  type SiteSettingsRecord,
  type TestimonialItem,
} from '../data/studioData';

export type AdminModuleId =
  | 'dashboard'
  | 'projects'
  | 'galleries'
  | 'models3d'
  | 'videos'
  | 'services'
  | 'journal'
  | 'testimonials'
  | 'enquiries'
  | 'ai-requests'
  | 'presentations'
  | 'settings';

interface AdminDashboardModalProps {
  open: boolean;
  initialModule?: AdminModuleId;
  onClose: () => void;
  projects: ProjectItem[];
  services: ServiceItem[];
  assets: MediaAssetEntry[];
  transitionSlots: TransitionVideoSlot[];
  testimonials: TestimonialItem[];
  journal: JournalItem[];
  siteSettings: SiteSettingsRecord;
  onOpenPresentation: (shareCode: string) => void;
  onRefreshData: () => Promise<void>;
}

const SIDEBAR_MODULES: { id: AdminModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'galleries', label: 'Project Galleries', icon: Images },
  { id: 'models3d', label: '3D Models', icon: Box },
  { id: 'videos', label: 'Video Library', icon: Film },
  { id: 'services', label: 'Services', icon: Compass },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
  { id: 'ai-requests', label: 'AI Design Requests', icon: Sparkles },
  { id: 'presentations', label: 'Client Presentations', icon: Presentation },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  open,
  initialModule = 'dashboard',
  onClose,
  projects,
  services,
  assets,
  transitionSlots,
  testimonials,
  journal,
  siteSettings,
  onOpenPresentation,
  onRefreshData,
}) => {
  const [moduleId, setModuleId] = useState<AdminModuleId>(initialModule);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin-only collections
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [aiRequests, setAiRequests] = useState<AIDesignRequestRecord[]>([]);
  const [presentations, setPresentations] = useState<ClientPresentationItem[]>([
    DEFAULT_CLIENT_PRESENTATION,
  ]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Project creation form
  const [pTitle, setPTitle] = useState('');
  const [pLocation, setPLocation] = useState('Kerala, India');
  const [pCategory, setPCategory] = useState<ProjectCategory>('Interiors');
  const [pSummary, setPSummary] = useState('');
  const [pHero, setPHero] = useState<string>(LIKAH_IMAGES.surumiLiving);
  const [pModelUrl, setPModelUrl] = useState('');

  // Client Presentation creation form
  const [cpTitle, setCpTitle] = useState('');
  const [cpClient, setCpClient] = useState('');
  const [cpLocation, setCpLocation] = useState('Ernakulam, Kerala');
  const [cpCode, setCpCode] = useState('');
  const [cpModelUrl, setCpModelUrl] = useState('');
  const [cpPanoUrl, setCpPanoUrl] = useState('');
  const [cpVideoUrl, setCpVideoUrl] = useState('');
  const [cpNotes, setCpNotes] = useState(
    'Explore your interactive 3D spatial rooms, material board, and architectural references prepared by LIKAH Design Studio.'
  );

  // Testimonial creation form
  const [tClient, setTClient] = useState('');
  const [tProject, setTProject] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tMediaType, setTMediaType] = useState<'text' | 'image' | 'video'>('text');
  const [tMediaUrl, setTMediaUrl] = useState('');

  // Journal form
  const [jTitle, setJTitle] = useState('');
  const [jCategory, setJCategory] = useState('Architecture');
  const [jExcerpt, setJExcerpt] = useState('');

  // Settings form
  const [sTagline, setSTagline] = useState(siteSettings.studioTagline);
  const [sHeadline, setSHeadline] = useState(siteSettings.heroHeadline);
  const [sPhone1, setSPhone1] = useState(siteSettings.primaryPhone);
  const [sPhone2, setSPhone2] = useState(siteSettings.secondaryPhone);
  const [sHours, setSHours] = useState(siteSettings.studioHours);

  // Video slot inputs
  const [videoUrls, setVideoUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    setModuleId(initialModule);
  }, [initialModule]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const map: Record<string, string> = {};
    transitionSlots.forEach((s) => {
      map[s.id] = s.videoUrl ?? '';
    });
    setVideoUrls(map);
  }, [transitionSlots]);

  useEffect(() => {
    setSTagline(siteSettings.studioTagline);
    setSHeadline(siteSettings.heroHeadline);
    setSPhone1(siteSettings.primaryPhone);
    setSPhone2(siteSettings.secondaryPhone);
    setSHours(siteSettings.studioHours);
  }, [siteSettings]);

  // Hydrate admin-only data when signed in
  useEffect(() => {
    if (!open || !authReady || !user) return;
    let cancelled = false;
    setErrorMsg(null);
    Promise.all([
      fetchAdminEnquiries().catch(() => []),
      fetchAdminAIRequests().catch(() => []),
      fetchAdminPresentations().catch(() => [DEFAULT_CLIENT_PRESENTATION]),
    ]).then(([enq, air, pres]) => {
      if (cancelled) return;
      setEnquiries(enq);
      setAiRequests(air);
      setPresentations(pres);
    });
    return () => {
      cancelled = true;
    };
  }, [open, authReady, user, moduleId]);

  const runAction = async (label: string, fn: () => Promise<void>) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await fn();
      setStatusMsg(label);
      await onRefreshData();
    } catch (err) {
      const m = err instanceof Error ? err.message : 'Admin action failed.';
      setErrorMsg(
        m.includes('permission') || m.includes('insufficient')
          ? 'Verified LIKAH administrator sign-in required for this write operation.'
          : m
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setStatusMsg('Signed in with Firebase Auth.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  const handleCopyShareLink = (code: string) => {
    const url = `${window.location.origin}${window.location.pathname}#presentation/${code}`;
    void navigator.clipboard?.writeText(url);
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[135] bg-[#141311]/88 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1340px] h-[92vh] bg-[#141311] text-[#FAF8F4] border border-[#FAF8F4]/16 flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Top Bar */}
            <header className="px-6 py-4 border-b border-[#FAF8F4]/12 flex flex-wrap items-center justify-between gap-4 bg-[#181614]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#B59168]">
                  LIKAH Protected CMS &amp; Client Presentation Engine
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-light text-[#FAF8F4]">
                  Studio Admin Dashboard
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {user ? (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="hidden sm:inline text-[#C7BEB1]">{user.email}</span>
                    <button
                      type="button"
                      onClick={() => void signOut(auth)}
                      className="cursor-pointer inline-flex items-center gap-1.5 border border-[#FAF8F4]/20 px-3 py-1.5 hover:border-[#B59168]"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="cursor-pointer inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4]"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Admin Sign In</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Dashboard"
                  className="cursor-pointer p-2 text-[#C7BEB1] hover:text-[#FAF8F4]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Body Split: Sidebar + Active Module */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* 12-Module Sidebar */}
              <aside className="md:w-60 border-b md:border-b-0 md:border-r border-[#FAF8F4]/12 bg-[#161412] overflow-x-auto md:overflow-y-auto shrink-0">
                <nav className="flex md:flex-col p-2 gap-1">
                  {SIDEBAR_MODULES.map((m) => {
                    const Icon = m.icon;
                    const active = moduleId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModuleId(m.id)}
                        className={`cursor-pointer flex items-center gap-2.5 px-3 py-2.5 text-xs tracking-wide text-left whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#9E7B56] text-[#FAF8F4] font-medium'
                            : 'text-[#C7BEB1] hover:bg-[#1E1C19] hover:text-[#FAF8F4]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </aside>

              {/* Main Module Stage */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
                {statusMsg && (
                  <div className="p-3.5 bg-[#9E7B56]/20 border border-[#B59168]/50 text-xs text-[#FAF8F4]">
                    {statusMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-3.5 bg-red-950/60 border border-red-400/40 text-xs text-red-100">
                    {errorMsg}
                  </div>
                )}

                {/* 01. DASHBOARD */}
                {moduleId === 'dashboard' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        { label: 'Published Projects', value: projects.length },
                        { label: 'Client Presentations', value: presentations.length },
                        { label: 'Consultation Enquiries', value: enquiries.length },
                        { label: 'AI Design Briefs', value: aiRequests.length },
                      ].map((stat) => (
                        <div key={stat.label} className="bg-[#1B1916] border border-[#FAF8F4]/12 p-5">
                          <span className="text-[11px] uppercase tracking-[0.14em] text-[#8B7F71]">
                            {stat.label}
                          </span>
                          <p className="mt-2 font-editorial text-4xl text-[#B59168] tabular-nums">
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="font-editorial text-2xl">Seed Authentic LIKAH Catalog to Firebase</p>
                        <p className="text-xs text-[#C7BEB1] mt-1">
                          Populates Firestore with LIKAH&apos;s verified projects, 6 services, demo
                          3D presentation, testimonials, journal, and website settings.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy || !user}
                        onClick={() =>
                          void runAction('Authentic LIKAH catalog synced to Firestore.', async () => {
                            await seedAuthenticCatalogToFirestore();
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-5 py-3 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4] shrink-0"
                      >
                        <Database className="w-4 h-4" />
                        <span>Sync Catalog</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 02. PROJECTS */}
                {moduleId === 'projects' && (
                  <div className="space-y-6">
                    <h3 className="font-editorial text-3xl font-light">Projects Catalog</h3>
                    <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={pTitle}
                        onChange={(e) => setPTitle(e.target.value)}
                        placeholder="Project Title"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={pLocation}
                        onChange={(e) => setPLocation(e.target.value)}
                        placeholder="Location"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <select
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value as ProjectCategory)}
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      >
                        <option value="Interiors">Interiors</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Residential">Residential</option>
                        <option value="Landscape">Landscape</option>
                      </select>
                      <input
                        type="text"
                        value={pModelUrl}
                        onChange={(e) => setPModelUrl(e.target.value)}
                        placeholder="Optional .GLB 3D Model URL"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <textarea
                        rows={2}
                        value={pSummary}
                        onChange={(e) => setPSummary(e.target.value)}
                        placeholder="Project editorial summary (min 10 characters)"
                        className="md:col-span-2 bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        disabled={busy || !user || pTitle.trim().length < 2 || pSummary.trim().length < 10}
                        onClick={() =>
                          void runAction(`Saved project "${pTitle}" to Firestore.`, async () => {
                            const slug = pTitle
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/(^-|-$)/g, '');
                            await saveAdminProject({
                              slug,
                              number: `0${projects.length + 1}`,
                              title: pTitle,
                              category: pCategory,
                              location: pLocation,
                              summary: pSummary,
                              heroImageUrl: pHero,
                              model3dUrl: pModelUrl || undefined,
                              published: true,
                              order: projects.length + 1,
                            });
                            setPTitle('');
                            setPSummary('');
                            setPModelUrl('');
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 md:col-span-2 bg-[#FAF8F4] text-[#141311] py-2.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4]"
                      >
                        Publish Project
                      </button>
                    </div>

                    <div className="divide-y divide-[#FAF8F4]/12 border-y border-[#FAF8F4]/12">
                      {projects.map((p) => (
                        <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <img src={p.heroImage} alt={p.title} className="w-16 h-11 object-cover" />
                            <div>
                              <p className="text-sm text-[#FAF8F4]">{p.title}</p>
                              <p className="text-xs text-[#8B7F71]">
                                {p.category} · {p.location}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={busy || !user}
                            onClick={() =>
                              void runAction(`Deleted "${p.title}".`, async () => {
                                await deleteAdminProject(p.id);
                              })
                            }
                            className="cursor-pointer disabled:opacity-40 p-2 text-[#8B7F71] hover:text-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 03. PROJECT GALLERIES */}
                {moduleId === 'galleries' && (
                  <div className="space-y-4">
                    <h3 className="font-editorial text-3xl font-light">
                      Verified LIKAH Photograph Archive ({assets.length} Plates)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {assets.map((a) => (
                        <div key={a.id} className="bg-[#1B1916] border border-[#FAF8F4]/12 overflow-hidden">
                          <img src={a.imageUrl} alt={a.altText} className="w-full aspect-[16/10] object-cover" />
                          <div className="p-3 text-xs">
                            <p className="text-[#FAF8F4] font-medium">{a.projectName}</p>
                            <p className="text-[#8B7F71] mt-0.5">
                              {a.width}×{a.height}px · {a.sceneTitle}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 04. 3D MODELS */}
                {moduleId === 'models3d' && (
                  <div className="space-y-5">
                    <h3 className="font-editorial text-3xl font-light">3D Model Library (.GLB / .GLTF)</h3>
                    <p className="text-xs text-[#C7BEB1] max-w-2xl">
                      Upload designer-approved `.glb` or `.gltf` architectural models to Firebase
                      Storage. Uploading a 2D image never fabricates a fake 3D model—only verified
                      3D assets are attached to projects or Client Presentations.
                    </p>
                    <label className="cursor-pointer inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-5 py-3 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4]">
                      <Upload className="w-4 h-4" />
                      <span>Upload .GLB / .GLTF to Firebase Storage</span>
                      <input
                        type="file"
                        accept=".glb,.gltf"
                        disabled={busy || !user}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          void runAction(`Uploaded 3D model ${file.name}. URL copied into Client Presentations & Projects form.`, async () => {
                            const url = await uploadStudioMediaFile('models-3d', file);
                            setCpModelUrl(url);
                            setPModelUrl(url);
                          });
                        }}
                        className="hidden"
                      />
                    </label>
                    {cpModelUrl && (
                      <div className="p-4 bg-[#1B1916] border border-[#B59168]/40 text-xs break-all">
                        <span className="text-[#B59168] block mb-1">Latest Uploaded Model URL:</span>
                        {cpModelUrl}
                      </div>
                    )}
                  </div>
                )}

                {/* 05. VIDEO LIBRARY */}
                {moduleId === 'videos' && (
                  <div className="space-y-5">
                    <h3 className="font-editorial text-3xl font-light">Video Walkthrough Library</h3>
                    <div className="space-y-4">
                      {transitionSlots.map((slot) => (
                        <div key={slot.id} className="bg-[#1B1916] border border-[#FAF8F4]/12 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-[#FAF8F4]">{slot.label}</span>
                            <span className="text-[#B59168] uppercase tracking-wider text-[10px]">
                              {slot.status === 'ready' ? 'Video Ready' : 'Pending Upload'}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="url"
                              value={videoUrls[slot.id] ?? ''}
                              onChange={(e) =>
                                setVideoUrls((prev) => ({ ...prev, [slot.id]: e.target.value }))
                              }
                              placeholder="https://...mp4 or upload via Firebase Storage"
                              className="flex-1 bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                            />
                            <button
                              type="button"
                              disabled={busy || !user}
                              onClick={() =>
                                void runAction(`Saved video reference for ${slot.label}.`, async () => {
                                  await saveTransitionVideoReference(slot, videoUrls[slot.id] || '');
                                })
                              }
                              className="cursor-pointer disabled:opacity-50 px-4 py-2 bg-[#FAF8F4] text-[#141311] text-xs uppercase tracking-wider"
                            >
                              Save URL
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 06. SERVICES */}
                {moduleId === 'services' && (
                  <div className="space-y-4">
                    <h3 className="font-editorial text-3xl font-light">Studio Disciplines ({services.length})</h3>
                    <div className="divide-y divide-[#FAF8F4]/12 border-y border-[#FAF8F4]/12">
                      {services.map((s) => (
                        <div key={s.id} className="py-4 flex items-start gap-4">
                          <span className="font-editorial text-2xl text-[#B59168]">{s.number}</span>
                          <div>
                            <p className="text-sm font-medium text-[#FAF8F4]">{s.title}</p>
                            <p className="text-xs text-[#C7BEB1] mt-1">{s.shortDesc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 07. JOURNAL */}
                {moduleId === 'journal' && (
                  <div className="space-y-6">
                    <h3 className="font-editorial text-3xl font-light">Studio Journal</h3>
                    <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-5 space-y-3">
                      <input
                        type="text"
                        value={jTitle}
                        onChange={(e) => setJTitle(e.target.value)}
                        placeholder="Journal Essay Title"
                        className="w-full bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={jCategory}
                        onChange={(e) => setJCategory(e.target.value)}
                        placeholder="Category (e.g. Architecture, Materiality)"
                        className="w-full bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <textarea
                        rows={2}
                        value={jExcerpt}
                        onChange={(e) => setJExcerpt(e.target.value)}
                        placeholder="Essay excerpt"
                        className="w-full bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        disabled={busy || !user || jTitle.trim().length < 4 || jExcerpt.trim().length < 10}
                        onClick={() =>
                          void runAction('Published journal essay.', async () => {
                            await saveAdminJournal({
                              title: jTitle,
                              category: jCategory,
                              excerpt: jExcerpt,
                              coverImageUrl: LIKAH_IMAGES.gabledVeranda,
                              published: true,
                            });
                            setJTitle('');
                            setJExcerpt('');
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 px-5 py-2.5 bg-[#FAF8F4] text-[#141311] text-xs uppercase tracking-[0.14em]"
                      >
                        Publish Essay
                      </button>
                    </div>
                    <div className="space-y-3">
                      {journal.map((j) => (
                        <div key={j.id} className="p-4 bg-[#1B1916] border border-[#FAF8F4]/10 text-xs">
                          <span className="text-[#B59168] uppercase tracking-wider">{j.category}</span>
                          <p className="text-sm text-[#FAF8F4] mt-1">{j.title}</p>
                          <p className="text-[#C7BEB1] mt-1">{j.excerpt}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 08. TESTIMONIALS */}
                {moduleId === 'testimonials' && (
                  <div className="space-y-6">
                    <h3 className="font-editorial text-3xl font-light">Verified Client Testimonials</h3>
                    <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={tClient}
                        onChange={(e) => setTClient(e.target.value)}
                        placeholder="Client Name"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={tProject}
                        onChange={(e) => setTProject(e.target.value)}
                        placeholder="Completed Project Name"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <select
                        value={tMediaType}
                        onChange={(e) => setTMediaType(e.target.value as 'text' | 'image' | 'video')}
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      >
                        <option value="text">Text Testimonial</option>
                        <option value="image">Image Testimonial</option>
                        <option value="video">Video Testimonial</option>
                      </select>
                      <input
                        type="text"
                        value={tMediaUrl}
                        onChange={(e) => setTMediaUrl(e.target.value)}
                        placeholder="Optional Image or Video URL"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <textarea
                        rows={2}
                        value={tQuote}
                        onChange={(e) => setTQuote(e.target.value)}
                        placeholder="Verified client quote"
                        className="sm:col-span-2 bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-xs text-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        disabled={busy || !user || tClient.trim().length < 2 || tQuote.trim().length < 10}
                        onClick={() =>
                          void runAction('Saved verified testimonial.', async () => {
                            await saveAdminTestimonial({
                              clientName: tClient,
                              projectName: tProject || 'Private Residence',
                              location: 'Kerala, India',
                              quote: tQuote,
                              mediaType: tMediaType,
                              mediaUrl: tMediaUrl || undefined,
                              published: true,
                              order: testimonials.length + 1,
                            });
                            setTClient('');
                            setTProject('');
                            setTQuote('');
                            setTMediaUrl('');
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 sm:col-span-2 bg-[#FAF8F4] text-[#141311] py-2.5 text-xs uppercase tracking-[0.14em]"
                      >
                        Publish Testimonial
                      </button>
                    </div>
                  </div>
                )}

                {/* 09. ENQUIRIES */}
                {moduleId === 'enquiries' && (
                  <div className="space-y-4">
                    <h3 className="font-editorial text-3xl font-light">
                      Client Enquiries ({enquiries.length})
                    </h3>
                    {!user ? (
                      <p className="text-xs text-[#C7BEB1]">
                        Sign in as verified LIKAH administrator to view PII-protected client enquiries.
                      </p>
                    ) : enquiries.length === 0 ? (
                      <p className="text-xs text-[#8B7F71]">No enquiries recorded yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {enquiries.map((enq) => (
                          <div key={enq.id} className="bg-[#1B1916] border border-[#FAF8F4]/12 p-4 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-medium text-[#FAF8F4]">{enq.name}</span>
                                <span className="text-[#8B7F71] ml-2">{enq.email}</span>
                                {enq.phone && <span className="text-[#8B7F71] ml-2">· {enq.phone}</span>}
                              </div>
                              <div className="flex items-center gap-2">
                                {enq.leadCategory && (
                                  <span className="text-[#B59168] uppercase tracking-wider text-[10px]">
                                    {enq.leadCategory}
                                  </span>
                                )}
                                <select
                                  value={enq.status}
                                  onChange={(e) =>
                                    void runAction('Updated enquiry status.', async () => {
                                      await updateEnquiryStatus(
                                        enq.id,
                                        e.target.value as 'new' | 'reviewed' | 'archived'
                                      );
                                      setEnquiries((prev) =>
                                        prev.map((x) =>
                                          x.id === enq.id
                                            ? { ...x, status: e.target.value as 'new' | 'reviewed' | 'archived' }
                                            : x
                                        )
                                      );
                                    })
                                  }
                                  className="bg-[#141311] border border-[#FAF8F4]/20 px-2 py-1 text-[11px] text-[#FAF8F4]"
                                >
                                  <option value="new">New</option>
                                  <option value="reviewed">Reviewed</option>
                                  <option value="archived">Archived</option>
                                </select>
                              </div>
                            </div>
                            <p className="text-[#C7BEB1]">
                              {enq.discipline} · {enq.propertyType || 'Residential'} · {enq.budget || 'Budget TBD'} · {enq.location || 'Kerala'}
                            </p>
                            {enq.message && <p className="text-[#DDD6CB] font-light">{enq.message}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 10. AI DESIGN REQUESTS */}
                {moduleId === 'ai-requests' && (
                  <div className="space-y-4">
                    <h3 className="font-editorial text-3xl font-light">
                      AI Design Discovery Requests ({aiRequests.length})
                    </h3>
                    {!user ? (
                      <p className="text-xs text-[#C7BEB1]">
                        Sign in as verified LIKAH administrator to review customer AI design briefs.
                      </p>
                    ) : aiRequests.length === 0 ? (
                      <p className="text-xs text-[#8B7F71]">No AI design briefs submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {aiRequests.map((req) => (
                          <div key={req.id} className="bg-[#1B1916] border border-[#FAF8F4]/12 p-4 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[#FAF8F4] font-medium">
                                {req.propertyType} · {req.roomType} ({req.preferredStyle})
                              </span>
                              <select
                                value={req.status}
                                onChange={(e) =>
                                  void runAction('Updated AI request status.', async () => {
                                    await updateAIRequestStatus(
                                      req.id,
                                      e.target.value as 'new' | 'reviewed' | 'converted'
                                    );
                                    setAiRequests((prev) =>
                                      prev.map((x) =>
                                        x.id === req.id
                                          ? { ...x, status: e.target.value as 'new' | 'reviewed' | 'converted' }
                                          : x
                                      )
                                    );
                                  })
                                }
                                className="bg-[#141311] border border-[#FAF8F4]/20 px-2 py-1 text-[11px] text-[#FAF8F4]"
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="converted">Converted</option>
                              </select>
                            </div>
                            <p className="text-[#8B7F71]">
                              {req.clientName || 'Anonymous Visitor'} {req.clientEmail ? `· ${req.clientEmail}` : ''} · {req.budget || 'Budget TBD'}
                            </p>
                            <p className="text-[#DDD6CB] font-light leading-relaxed">{req.briefSummary}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 11. CLIENT PRESENTATIONS (SIGNATURE BUSINESS MODULE) */}
                {moduleId === 'presentations' && (
                  <div className="space-y-6">
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#B59168]">
                        Admin → Client Presentations
                      </span>
                      <h3 className="font-editorial text-3xl font-light mt-1">
                        Private Client 3D Presentation Manager
                      </h3>
                    </div>

                    <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                      <input
                        type="text"
                        value={cpTitle}
                        onChange={(e) => setCpTitle(e.target.value)}
                        placeholder="Presentation / Project Title *"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpClient}
                        onChange={(e) => setCpClient(e.target.value)}
                        placeholder="Client Name *"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpLocation}
                        onChange={(e) => setCpLocation(e.target.value)}
                        placeholder="Site Location *"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpCode}
                        onChange={(e) => setCpCode(e.target.value)}
                        placeholder="Private Share Code (e.g. VILLA-KOCHI-2026)"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpModelUrl}
                        onChange={(e) => setCpModelUrl(e.target.value)}
                        placeholder="Designer-Approved .GLB / .GLTF URL (optional)"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpPanoUrl}
                        onChange={(e) => setCpPanoUrl(e.target.value)}
                        placeholder="360° Panorama Image URL (optional)"
                        className="bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <input
                        type="text"
                        value={cpVideoUrl}
                        onChange={(e) => setCpVideoUrl(e.target.value)}
                        placeholder="Design Video Walkthrough URL (optional)"
                        className="sm:col-span-2 bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <textarea
                        rows={2}
                        value={cpNotes}
                        onChange={(e) => setCpNotes(e.target.value)}
                        placeholder="Architect design notes for client"
                        className="sm:col-span-2 bg-[#141311] border border-[#FAF8F4]/18 px-3 py-2 text-[#FAF8F4]"
                      />
                      <button
                        type="button"
                        disabled={busy || !user || cpTitle.trim().length < 2 || cpClient.trim().length < 2}
                        onClick={() =>
                          void runAction('Created private client 3D presentation.', async () => {
                            const generatedCode =
                              cpCode.trim() ||
                              `LIKAH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
                            await saveClientPresentation({
                              shareCode: generatedCode,
                              projectTitle: cpTitle,
                              clientName: cpClient,
                              location: cpLocation || 'Kerala, India',
                              status: 'active',
                              model3dUrl: cpModelUrl || undefined,
                              panoramaUrl: cpPanoUrl || undefined,
                              videoUrl: cpVideoUrl || undefined,
                              designNotes: cpNotes,
                              rooms: DEFAULT_CLIENT_PRESENTATION.rooms,
                              materials: DEFAULT_CLIENT_PRESENTATION.materials,
                              gallery: DEFAULT_CLIENT_PRESENTATION.gallery,
                              viewCount: 0,
                            });
                            const updated = await fetchAdminPresentations();
                            setPresentations(updated);
                            setCpTitle('');
                            setCpClient('');
                            setCpCode('');
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 sm:col-span-2 bg-[#FAF8F4] text-[#141311] py-3 uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4]"
                      >
                        Create &amp; Generate Private Client Link
                      </button>
                    </div>

                    {/* Existing Presentations */}
                    <div className="space-y-3">
                      {presentations.map((pres) => (
                        <div
                          key={pres.shareCode}
                          className="bg-[#1B1916] border border-[#FAF8F4]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                        >
                          <div>
                            <p className="text-sm text-[#FAF8F4] font-medium">{pres.projectTitle}</p>
                            <p className="text-[#8B7F71] mt-0.5">
                              {pres.clientName} · {pres.location} · Code:{' '}
                              <span className="text-[#B59168]">{pres.shareCode}</span> ·{' '}
                              {pres.viewCount} views
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyShareLink(pres.shareCode)}
                              className="cursor-pointer inline-flex items-center gap-1 border border-[#FAF8F4]/20 px-3 py-1.5 hover:border-[#B59168]"
                            >
                              {copiedCode === pres.shareCode ? (
                                <Check className="w-3.5 h-3.5 text-[#B59168]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-[#B59168]" />
                              )}
                              <span>Copy Link</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenPresentation(pres.shareCode);
                              }}
                              className="cursor-pointer inline-flex items-center gap-1 bg-[#FAF8F4] text-[#141311] px-3 py-1.5 hover:bg-[#9E7B56] hover:text-[#FAF8F4]"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Open</span>
                            </button>
                            {user && pres.shareCode !== DEFAULT_CLIENT_PRESENTATION.shareCode && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction(`Removed presentation ${pres.shareCode}.`, async () => {
                                    await deleteClientPresentation(pres.shareCode);
                                    setPresentations(await fetchAdminPresentations());
                                  })
                                }
                                className="cursor-pointer p-1.5 text-[#8B7F71] hover:text-red-300"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 12. WEBSITE SETTINGS */}
                {moduleId === 'settings' && (
                  <div className="space-y-5 max-w-xl">
                    <h3 className="font-editorial text-3xl font-light">Website Settings</h3>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-[#8B7F71] mb-1.5 uppercase tracking-wider">
                          Studio Tagline
                        </label>
                        <input
                          type="text"
                          value={sTagline}
                          onChange={(e) => setSTagline(e.target.value)}
                          className="w-full bg-[#1B1916] border border-[#FAF8F4]/18 px-3 py-2.5 text-[#FAF8F4]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#8B7F71] mb-1.5 uppercase tracking-wider">
                          Hero Headline
                        </label>
                        <input
                          type="text"
                          value={sHeadline}
                          onChange={(e) => setSHeadline(e.target.value)}
                          className="w-full bg-[#1B1916] border border-[#FAF8F4]/18 px-3 py-2.5 text-[#FAF8F4]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[#8B7F71] mb-1.5 uppercase tracking-wider">
                            Primary Phone
                          </label>
                          <input
                            type="text"
                            value={sPhone1}
                            onChange={(e) => setSPhone1(e.target.value)}
                            className="w-full bg-[#1B1916] border border-[#FAF8F4]/18 px-3 py-2.5 text-[#FAF8F4]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#8B7F71] mb-1.5 uppercase tracking-wider">
                            Secondary Phone
                          </label>
                          <input
                            type="text"
                            value={sPhone2}
                            onChange={(e) => setSPhone2(e.target.value)}
                            className="w-full bg-[#1B1916] border border-[#FAF8F4]/18 px-3 py-2.5 text-[#FAF8F4]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[#8B7F71] mb-1.5 uppercase tracking-wider">
                          Studio Hours
                        </label>
                        <input
                          type="text"
                          value={sHours}
                          onChange={(e) => setSHours(e.target.value)}
                          className="w-full bg-[#1B1916] border border-[#FAF8F4]/18 px-3 py-2.5 text-[#FAF8F4]"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={busy || !user}
                        onClick={() =>
                          void runAction('Saved website settings to Firestore.', async () => {
                            await saveSiteSettings({
                              studioTagline: sTagline,
                              heroHeadline: sHeadline,
                              primaryPhone: sPhone1,
                              secondaryPhone: sPhone2,
                              studioHours: sHours,
                            });
                          })
                        }
                        className="cursor-pointer disabled:opacity-50 bg-[#FAF8F4] text-[#141311] px-6 py-3 uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4]"
                      >
                        Save Settings
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

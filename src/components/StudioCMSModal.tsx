import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  X,
  Film,
  Image as ImageIcon,
  FolderKanban,
  Mail,
  Upload,
  Check,
  LogIn,
  LogOut,
  Trash2,
  Database,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteAdminProject,
  fetchAdminEnquiries,
  saveAdminProject,
  saveTransitionVideoReference,
  seedAuthenticCatalogToFirestore,
  updateEnquiryStatus,
  uploadTransitionVideoFile,
  type EnquiryRecord,
} from '../lib/cmsService';
import type { MediaAssetEntry, TransitionVideoSlot } from '../data/assetManifest';
import { LIKAH_IMAGES, type ProjectCategory, type ProjectItem } from '../data/studioData';

interface StudioCMSModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  assets: MediaAssetEntry[];
  transitionSlots: TransitionVideoSlot[];
  onRefreshData: () => Promise<void>;
}

type TabId = 'manifest' | 'videos' | 'projects' | 'enquiries';

export const StudioCMSModal: React.FC<StudioCMSModalProps> = ({
  open,
  onClose,
  projects,
  assets,
  transitionSlots,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('manifest');
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Enquiries (Admin only)
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);

  // Video URL inputs keyed by slot id
  const [videoInputs, setVideoInputs] = useState<Record<string, string>>({});

  // New Project form state
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('Kerala, India');
  const [newCategory, setNewCategory] = useState<ProjectCategory>('Interiors');
  const [newSummary, setNewSummary] = useState('');
  const [newHeroImage, setNewHeroImage] = useState<string>(LIKAH_IMAGES.surumiLiving);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const initial: Record<string, string> = {};
    transitionSlots.forEach((s) => {
      initial[s.id] = s.videoUrl ?? '';
    });
    setVideoInputs(initial);
  }, [transitionSlots]);

  useEffect(() => {
    if (!open || !authReady || !user || activeTab !== 'enquiries') return;
    let cancelled = false;
    setErrorMessage(null);
    fetchAdminEnquiries()
      .then((list) => {
        if (!cancelled) setEnquiries(list);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? 'Admin authorization required to view client enquiries.'
              : 'Unable to load enquiries.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, authReady, user, activeTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setStatusMessage('Signed in with Google.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setEnquiries([]);
    setStatusMessage('Signed out.');
  };

  const handleSeedCatalog = async () => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await seedAuthenticCatalogToFirestore();
      await onRefreshData();
      setStatusMessage('Authentic LIKAH projects & services synced to Firestore.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? 'Could not sync catalog (verified studio admin account required).'
          : 'Sync failed.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVideoSlot = async (slot: TransitionVideoSlot) => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await saveTransitionVideoReference(slot, videoInputs[slot.id] || '');
      await onRefreshData();
      setStatusMessage(`Updated transition video for "${slot.label}".`);
    } catch {
      setErrorMessage('Verified studio admin sign-in required to update video references.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (slot: TransitionVideoSlot, file: File) => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const url = await uploadTransitionVideoFile(slot.id, file);
      setVideoInputs((prev) => ({ ...prev, [slot.id]: url }));
      await saveTransitionVideoReference(slot, url);
      await onRefreshData();
      setStatusMessage(`Uploaded and linked transition clip for "${slot.label}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Video upload failed. Check admin access.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || newSummary.trim().length < 10) {
      setErrorMessage('Please enter a project title and a description (min 10 characters).');
      return;
    }
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const slug = newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const nextNum = String(projects.length + 1).padStart(2, '0');
      await saveAdminProject({
        slug,
        number: nextNum,
        title: newTitle,
        category: newCategory,
        location: newLocation,
        summary: newSummary,
        heroImageUrl: newHeroImage,
        published: true,
        order: projects.length + 1,
      });
      setNewTitle('');
      setNewSummary('');
      await onRefreshData();
      setStatusMessage(`Saved "${newTitle}" to Firestore.`);
    } catch {
      setErrorMessage('Verified studio admin sign-in required to save projects.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setBusy(true);
    setErrorMessage(null);
    try {
      await deleteAdminProject(id);
      await onRefreshData();
      setStatusMessage('Project removed from Firestore.');
    } catch {
      setErrorMessage('Admin authorization required to delete projects.');
    } finally {
      setBusy(false);
    }
  };

  const handleEnquiryStatus = async (
    id: string,
    status: 'new' | 'reviewed' | 'archived'
  ) => {
    try {
      await updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch {
      setErrorMessage('Unable to update enquiry status.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[130] bg-[#141311]/86 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[88vh] bg-[#F5F1EA] text-[#141311] border border-[#141311]/15 flex flex-col overflow-hidden"
          >
            {/* Header Bar */}
            <div className="px-6 sm:px-8 py-5 bg-[#141311] text-[#FAF8F4] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] tracking-[0.22em] text-[#B59168]">
                  Independent Firebase CMS &amp; Authentic Media Inventory
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-light mt-0.5">
                  LIKAH Studio Asset Manifest &amp; CMS
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {user ? (
                  <div className="flex items-center gap-3 text-xs text-[#DDD6CB]">
                    <span className="hidden sm:inline">{user.email}</span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#FAF8F4]/25 hover:border-[#B59168] text-[#FAF8F4] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSignIn}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#9E7B56] text-[#FAF8F4] text-xs tracking-wider hover:bg-[#B59168] transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Studio Admin Sign-In</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Studio CMS"
                  className="p-2 text-[#DDD6CB] hover:text-[#FAF8F4] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="px-6 sm:px-8 border-b border-[#141311]/12 bg-[#FAF8F4] flex items-center gap-2 overflow-x-auto">
              {[
                { id: 'manifest' as TabId, label: 'Authentic Photo Manifest', icon: ImageIcon },
                { id: 'videos' as TabId, label: 'Transition Video Slots', icon: Film },
                { id: 'projects' as TabId, label: 'Projects CMS', icon: FolderKanban },
                { id: 'enquiries' as TabId, label: 'Client Enquiries', icon: Mail },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs tracking-[0.12em] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#9E7B56] text-[#141311] font-medium'
                        : 'border-transparent text-[#6E6357] hover:text-[#141311]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback Banners */}
            {(statusMessage || errorMessage) && (
              <div
                className={`px-6 sm:px-8 py-3 text-xs flex items-center justify-between ${
                  errorMessage
                    ? 'bg-[#3B1E1A] text-[#FAF8F4]'
                    : 'bg-[#222B21] text-[#FAF8F4]'
                }`}
              >
                <span>{errorMessage || statusMessage}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMessage(null);
                    setErrorMessage(null);
                  }}
                  className="underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Tab Panels */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              {/* TAB 1: COMPLETE AUTHENTIC LIKAH PHOTO MANIFEST */}
              {activeTab === 'manifest' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div>
                      <h3 className="font-editorial text-2xl text-[#141311]">
                        Verified Authentic LIKAH Photographs ({assets.length} Mapped)
                      </h3>
                      <p className="text-xs text-[#6E6357] mt-1">
                        Every photograph is sourced directly from likahdesignstudio.com with verified
                        pixel dimensions and scene mapping.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-[#141311]/12 bg-[#FAF8F4]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#141311]/12 text-[#6E6357]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Preview</th>
                          <th className="py-3 px-4 font-medium">Scene</th>
                          <th className="py-3 px-4 font-medium">Project</th>
                          <th className="py-3 px-4 font-medium">Dimensions</th>
                          <th className="py-3 px-4 font-medium">Alt Text &amp; Source URL</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141311]/10">
                        {assets.map((item) => (
                          <tr key={item.id} className="align-top">
                            <td className="py-3 px-4 w-28">
                              <img
                                src={item.imageUrl}
                                alt={item.altText}
                                className="w-24 h-16 object-cover bg-[#141311]"
                              />
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-medium text-[#9E7B56] tabular-nums">
                                Scene {item.sceneNumber}
                              </span>
                              <span className="block text-[#6E6357] mt-0.5">{item.sceneTitle}</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-[#141311]">
                              {item.projectName}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap tabular-nums text-[#6E6357]">
                              {item.width} × {item.height}
                            </td>
                            <td className="py-3 px-4 max-w-md">
                              <p className="text-[#141311] leading-relaxed">{item.altText}</p>
                              <p className="text-[11px] text-[#8B7F71] mt-1 truncate">
                                Source: {item.sourceUrl}
                              </p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: MISSING IMAGE-TO-VIDEO TRANSITION SLOTS & UPLOADER */}
              {activeTab === 'videos' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-editorial text-2xl text-[#141311]">
                      Image-to-Video Transition Asset Slots (5 Cinematic Bridges)
                    </h3>
                    <p className="text-xs text-[#6E6357] mt-1 max-w-3xl leading-relaxed">
                      Original photographs from likahdesignstudio.com do not yet include MP4/WebM
                      transition videos. Until compressed videos are linked below, the scroll engine
                      transparently uses authentic high-resolution photographs with calibrated camera
                      push-in and crossfades. Linking or uploading an MP4/WebM immediately enables
                      forward &amp; reverse scroll-scrubbed playback for that segment.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {transitionSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="border border-[#141311]/12 bg-[#FAF8F4] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
                      >
                        <div className="lg:col-span-2">
                          <img
                            src={slot.posterImageUrl}
                            alt={slot.label}
                            className="w-full aspect-video object-cover bg-[#141311]"
                          />
                        </div>
                        <div className="lg:col-span-5">
                          <div className="text-[11px] tracking-[0.14em] text-[#9E7B56]">
                            {slot.betweenScenes} ·{' '}
                            {slot.status === 'ready'
                              ? 'Video Active'
                              : 'Pending Image-to-Video Asset (Using Photo Fallback)'}
                          </div>
                          <h4 className="font-editorial text-2xl text-[#141311] mt-1">
                            {slot.label}
                          </h4>
                          <p className="text-[11px] text-[#6E6357] mt-1">{slot.recommendedSpec}</p>
                        </div>
                        <div className="lg:col-span-5 space-y-2.5">
                          <div className="flex gap-2">
                            <input
                              type="url"
                              value={videoInputs[slot.id] ?? ''}
                              onChange={(e) =>
                                setVideoInputs((prev) => ({ ...prev, [slot.id]: e.target.value }))
                              }
                              placeholder="https://.../transition.mp4 or .webm"
                              className="flex-1 bg-white border border-[#141311]/20 px-3 py-2 text-xs text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                            />
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleSaveVideoSlot(slot)}
                              className="px-4 py-2 bg-[#141311] text-[#FAF8F4] text-xs hover:bg-[#9E7B56] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Save URL
                            </button>
                          </div>

                          <label className="inline-flex items-center gap-2 text-xs text-[#6E6357] hover:text-[#141311] cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#9E7B56]" />
                            <span>Upload compressed MP4 / WebM to Firebase Storage</span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleFileUpload(slot, file);
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: PROJECTS CMS */}
              {activeTab === 'projects' && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141311]/12 pb-5">
                    <div>
                      <h3 className="font-editorial text-2xl text-[#141311]">
                        Firestore Project Management
                      </h3>
                      <p className="text-xs text-[#6E6357] mt-1">
                        Manage published LIKAH residences shown in Scene 06 and Project Detail views.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSeedCatalog}
                      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#141311]/25 text-xs hover:border-[#9E7B56] hover:text-[#9E7B56] transition-colors cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Sync Authentic Default Catalog to Firestore</span>
                    </button>
                  </div>

                  {/* Existing Projects List */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="border border-[#141311]/12 bg-[#FAF8F4] overflow-hidden flex flex-col"
                      >
                        <img
                          src={proj.heroImage}
                          alt={proj.title}
                          className="w-full aspect-[16/10] object-cover"
                        />
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] text-[#9E7B56] tabular-nums">
                              {proj.number} · {proj.category}
                            </span>
                            <h4 className="font-editorial text-xl text-[#141311] mt-1">
                              {proj.title}
                            </h4>
                            <p className="text-xs text-[#6E6357] mt-1.5 line-clamp-2">
                              {proj.summary}
                            </p>
                          </div>
                          {user && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteProject(proj.id)}
                              className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#8B3A2B] hover:underline self-start cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Project Form */}
                  <form
                    onSubmit={handleAddProject}
                    className="border border-[#141311]/12 bg-[#FAF8F4] p-6 space-y-4"
                  >
                    <h4 className="font-editorial text-2xl text-[#141311]">
                      Add Completed LIKAH Project
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Project Title"
                        className="bg-white border border-[#141311]/20 px-3 py-2.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        placeholder="Location (e.g. Kochi, Kerala)"
                        className="bg-white border border-[#141311]/20 px-3 py-2.5 text-xs"
                      />
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
                        className="bg-white border border-[#141311]/20 px-3 py-2.5 text-xs"
                      >
                        <option value="Interiors">Interiors</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Residential">Residential</option>
                        <option value="Landscape">Landscape</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      value={newHeroImage}
                      onChange={(e) => setNewHeroImage(e.target.value)}
                      placeholder="Authentic Photograph URL"
                      className="w-full bg-white border border-[#141311]/20 px-3 py-2.5 text-xs"
                    />
                    <textarea
                      rows={3}
                      required
                      value={newSummary}
                      onChange={(e) => setNewSummary(e.target.value)}
                      placeholder="Factual architectural summary of the completed project..."
                      className="w-full bg-white border border-[#141311]/20 px-3 py-2.5 text-xs resize-none"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-6 py-2.5 bg-[#141311] text-[#FAF8F4] text-xs tracking-[0.14em] hover:bg-[#9E7B56] transition-colors cursor-pointer"
                    >
                      Save Project to Firestore
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 4: CLIENT ENQUIRIES (PII ISOLATED TO ADMIN) */}
              {activeTab === 'enquiries' && (
                <div>
                  <h3 className="font-editorial text-2xl text-[#141311] mb-2">
                    Submitted Client Enquiries
                  </h3>
                  {!user ? (
                    <p className="text-xs text-[#6E6357]">
                      Client enquiries contain private contact details and are protected by
                      Firestore security rules. Sign in with the studio admin Google account to view
                      enquiries.
                    </p>
                  ) : enquiries.length === 0 ? (
                    <p className="text-xs text-[#6E6357]">
                      No enquiries recorded in Firestore yet. Submissions from the &ldquo;Start a
                      Project&rdquo; form will appear here.
                    </p>
                  ) : (
                    <div className="space-y-3 mt-4">
                      {enquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="border border-[#141311]/12 bg-[#FAF8F4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#9E7B56]">
                              <span className="font-medium text-[#141311]">{enq.name}</span>
                              <span>·</span>
                              <span>{enq.email}</span>
                              {enq.phone && (
                                <>
                                  <span>·</span>
                                  <span>{enq.phone}</span>
                                </>
                              )}
                            </div>
                            <p className="text-xs text-[#6E6357] mt-1">
                              Discipline: {enq.discipline}
                            </p>
                            {enq.message && (
                              <p className="text-xs text-[#2D2924] mt-1.5">{enq.message}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {(['new', 'reviewed', 'archived'] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleEnquiryStatus(enq.id, st)}
                                className={`px-3 py-1 text-[11px] capitalize cursor-pointer ${
                                  enq.status === st
                                    ? 'bg-[#141311] text-[#FAF8F4]'
                                    : 'border border-[#141311]/20 text-[#6E6357]'
                                }`}
                              >
                                {enq.status === st && (
                                  <Check className="inline w-3 h-3 mr-1" />
                                )}
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

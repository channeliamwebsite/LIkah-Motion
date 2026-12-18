import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CLIENT_PRESENTATION,
  DEFAULT_JOURNAL,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  type JournalItem,
  type ProjectItem,
  type ServiceItem,
  type SiteSettingsRecord,
  type TestimonialItem,
} from './data/studioData';
import {
  AUTHENTIC_ASSET_MANIFEST,
  TRANSITION_VIDEO_SLOTS,
  type MediaAssetEntry,
  type TransitionVideoSlot,
} from './data/assetManifest';
import {
  fetchMediaManifestOverrides,
  fetchPublishedJournal,
  fetchPublishedProjects,
  fetchPublishedTestimonials,
  fetchSiteSettings,
  fetchStudioServices,
} from './lib/cmsService';
import { testConnection } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { CinematicNightHero } from './components/CinematicNightHero';
import { Interactive3DExperience } from './components/Interactive3DExperience';
import { FeaturedProjectsSection } from './components/FeaturedProjectsSection';
import { TransformationSlider } from './components/TransformationSlider';
import { AIDesignDiscovery } from './components/AIDesignDiscovery';
import { ExpertiseSection } from './components/ExpertiseSection';
import { ProcessTimelineSection } from './components/ProcessTimelineSection';
import { StudioStoryAndTestimonials } from './components/StudioStoryAndTestimonials';
import { MultiStepEnquirySection } from './components/MultiStepEnquirySection';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { ClientPresentationView } from './components/ClientPresentationView';
import { Footer } from './components/Footer';
import { InquiryModal } from './components/InquiryModal';
import { AIStudioAssistant } from './components/AIStudioAssistant';
import { AdminDashboardModal, type AdminModuleId } from './components/AdminDashboardModal';
import { PageTransition } from './components/PageTransition';

type RouteState =
  | { view: 'home' }
  | { view: 'project'; slug: string }
  | { view: 'service'; id: string }
  | { view: 'presentation'; shareCode: string };

function parseHashRoute(projects: ProjectItem[], services: ServiceItem[]): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('project/')) {
    const slug = decodeURIComponent(hash.slice('project/'.length));
    if (projects.some((p) => p.slug === slug)) {
      return { view: 'project', slug };
    }
  }
  if (hash.startsWith('service/')) {
    const id = decodeURIComponent(hash.slice('service/'.length));
    if (services.some((s) => s.id === id)) {
      return { view: 'service', id };
    }
  }
  if (hash.startsWith('presentation/')) {
    const shareCode = decodeURIComponent(hash.slice('presentation/'.length)).trim();
    if (shareCode) {
      return { view: 'presentation', shareCode };
    }
  }
  return { view: 'home' };
}

function scrollToSectionElement(sectionId?: string) {
  if (!sectionId) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function LikahStudioShell() {
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [assets, setAssets] = useState<MediaAssetEntry[]>(AUTHENTIC_ASSET_MANIFEST);
  const [transitionSlots, setTransitionSlots] =
    useState<TransitionVideoSlot[]>(TRANSITION_VIDEO_SLOTS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [journal, setJournal] = useState<JournalItem[]>(DEFAULT_JOURNAL);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>(DEFAULT_SITE_SETTINGS);

  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(DEFAULT_PROJECTS, DEFAULT_SERVICES)
  );
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminModule, setAdminModule] = useState<AdminModuleId>('dashboard');

  const pendingSectionRef = useRef<string | null>(null);

  const refreshStudioData = useCallback(async () => {
    const [
      nextProjects,
      nextServices,
      mediaBundle,
      nextTestimonials,
      nextJournal,
      nextSettings,
    ] = await Promise.all([
      fetchPublishedProjects(),
      fetchStudioServices(),
      fetchMediaManifestOverrides(),
      fetchPublishedTestimonials(),
      fetchPublishedJournal(),
      fetchSiteSettings(),
    ]);
    setProjects(nextProjects);
    setServices(nextServices);
    setAssets(mediaBundle.assets);
    setTransitionSlots(mediaBundle.transitionSlots);
    setTestimonials(nextTestimonials);
    setJournal(nextJournal);
    setSiteSettings(nextSettings);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshStudioData();
  }, [refreshStudioData]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(projects, services));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [projects, services]);

  // Complete deferred smooth scroll after navigating back to home from a sub-page
  useEffect(() => {
    if (route.view !== 'home' || pendingSectionRef.current === null) return;
    const targetId = pendingSectionRef.current;
    pendingSectionRef.current = null;
    const timer = window.setTimeout(() => {
      scrollToSectionElement(targetId || undefined);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [route.view]);

  const handleNavigateSection = useCallback(
    (sectionId?: string) => {
      if (route.view !== 'home') {
        pendingSectionRef.current = sectionId || '';
        window.history.pushState(null, '', '#home');
        setRoute({ view: 'home' });
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      scrollToSectionElement(sectionId);
    },
    [route.view]
  );

  const handleSelectProject = useCallback((project: ProjectItem) => {
    window.history.pushState(null, '', `#project/${encodeURIComponent(project.slug)}`);
    setRoute({ view: 'project', slug: project.slug });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectService = useCallback((service: ServiceItem) => {
    window.history.pushState(null, '', `#service/${encodeURIComponent(service.id)}`);
    setRoute({ view: 'service', id: service.id });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenPresentation = useCallback((shareCode: string) => {
    const code = shareCode.trim() || DEFAULT_CLIENT_PRESENTATION.shareCode;
    setAdminOpen(false);
    window.history.pushState(null, '', `#presentation/${encodeURIComponent(code)}`);
    setRoute({ view: 'presentation', shareCode: code });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenInquiry = useCallback((subject = '') => {
    setInquirySubject(subject);
    setInquiryOpen(true);
  }, []);

  const handleOpenAdmin = useCallback((moduleId: AdminModuleId = 'dashboard') => {
    setAdminModule(moduleId);
    setAdminOpen(true);
  }, []);

  const activeProject =
    route.view === 'project'
      ? projects.find((p) => p.slug === route.slug) || projects[0]
      : null;

  const activeService =
    route.view === 'service'
      ? services.find((s) => s.id === route.id) || services[0]
      : null;

  const routeKey =
    route.view === 'home'
      ? 'home'
      : route.view === 'project'
        ? `project-${route.slug}`
        : route.view === 'service'
          ? `service-${route.id}`
          : `presentation-${route.shareCode}`;

  return (
    <div className="min-h-screen bg-[#141311] text-[#FAF8F4] selection:bg-[#9E7B56] selection:text-[#FAF8F4]">
      <Header
        isHome={route.view === 'home'}
        onNavigateSection={handleNavigateSection}
        onOpenInquiry={() => handleOpenInquiry()}
      />

      <PageTransition routeKey={routeKey}>
        <main>
          {route.view === 'home' && (
            <>
              {/* 01 · Cinematic Night Hero */}
              <CinematicNightHero
                settings={siteSettings}
                onExploreWork={() => handleNavigateSection('projects')}
                onExperience3D={() => handleNavigateSection('experience-3d')}
              />

              {/* 02 · Interactive 3D Design Experience */}
              <Interactive3DExperience
                onOpenPresentationDemo={() =>
                  handleOpenPresentation(DEFAULT_CLIENT_PRESENTATION.shareCode)
                }
              />

              {/* 03 · Featured Projects Exhibition */}
              <FeaturedProjectsSection
                projects={projects}
                onSelectProject={handleSelectProject}
              />

              {/* 04 · Experience the Transformation (Before / After Slider) */}
              <TransformationSlider />

              {/* 05 · AI Design Discovery & Preliminary Brief */}
              <AIDesignDiscovery onOpenInquiry={handleOpenInquiry} />

              {/* 06 · Our Expertise (6 Studio Disciplines) */}
              <ExpertiseSection
                services={services}
                onSelectService={handleSelectService}
              />

              {/* 07 · Seven-Stage Animated Design Process */}
              <ProcessTimelineSection />

              {/* 08 · Private Client 3D Portal, 09 · Studio Story & Journal, 10 · Verified Testimonials */}
              <StudioStoryAndTestimonials
                testimonials={testimonials}
                journal={journal}
                onOpenPresentation={handleOpenPresentation}
                onOpenAdminPresentations={() => handleOpenAdmin('presentations')}
              />

              {/* 11 · Multi-Step Qualified Project Enquiry */}
              <MultiStepEnquirySection
                services={services}
                settings={siteSettings}
              />
            </>
          )}

          {route.view === 'project' && activeProject && (
            <ProjectDetailView
              project={activeProject}
              projects={projects}
              onBack={() => handleNavigateSection('projects')}
              onSelectProject={handleSelectProject}
              onOpenInquiry={handleOpenInquiry}
            />
          )}

          {route.view === 'service' && activeService && (
            <ServiceDetailView
              service={activeService}
              services={services}
              projects={projects}
              onBack={() => handleNavigateSection('services')}
              onSelectService={handleSelectService}
              onSelectProject={handleSelectProject}
              onOpenInquiry={handleOpenInquiry}
            />
          )}

          {route.view === 'presentation' && (
            <ClientPresentationView
              shareCode={route.shareCode}
              onBack={() => handleNavigateSection('experience-3d')}
              onOpenInquiry={handleOpenInquiry}
            />
          )}
        </main>

        <Footer
          services={services}
          settings={siteSettings}
          onNavigateSection={handleNavigateSection}
          onSelectService={handleSelectService}
          onOpenInquiry={() => handleOpenInquiry()}
          onOpenPresentation={handleOpenPresentation}
          onOpenAdmin={() => handleOpenAdmin('dashboard')}
        />
      </PageTransition>

      <AIStudioAssistant
        onOpenInquiry={() => handleOpenInquiry()}
        onJumpToDiscovery={() => handleNavigateSection('ai-discovery')}
      />

      <InquiryModal
        open={inquiryOpen}
        initialSubject={inquirySubject}
        services={services}
        onClose={() => setInquiryOpen(false)}
      />

      <AdminDashboardModal
        open={adminOpen}
        initialModule={adminModule}
        onClose={() => setAdminOpen(false)}
        projects={projects}
        services={services}
        assets={assets}
        transitionSlots={transitionSlots}
        testimonials={testimonials}
        journal={journal}
        siteSettings={siteSettings}
        onOpenPresentation={handleOpenPresentation}
        onRefreshData={refreshStudioData}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LikahStudioShell />
    </ErrorBoundary>
  );
}

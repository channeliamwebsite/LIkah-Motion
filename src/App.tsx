import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  type ProjectItem,
  type ServiceItem,
} from './data/studioData';
import {
  AUTHENTIC_ASSET_MANIFEST,
  TRANSITION_VIDEO_SLOTS,
  type MediaAssetEntry,
  type TransitionVideoSlot,
} from './data/assetManifest';
import {
  fetchMediaManifestOverrides,
  fetchPublishedProjects,
  fetchStudioServices,
} from './lib/cmsService';
import { testConnection } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { CinematicTourEngine, type TourSceneDef } from './components/CinematicTourEngine';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { Footer } from './components/Footer';
import { InquiryModal } from './components/InquiryModal';
import { StudioCMSModal } from './components/StudioCMSModal';
import { PageTransition } from './components/PageTransition';

type RouteState =
  | { view: 'home' }
  | { view: 'project'; slug: string }
  | { view: 'service'; id: string };

function parseHashRoute(projects: ProjectItem[], services: ServiceItem[]): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('project/')) {
    const slug = hash.slice('project/'.length);
    if (projects.some((p) => p.slug === slug)) {
      return { view: 'project', slug };
    }
  }
  if (hash.startsWith('service/')) {
    const id = hash.slice('service/'.length);
    if (services.some((s) => s.id === id)) {
      return { view: 'service', id };
    }
  }
  return { view: 'home' };
}

function LikahStudioShell() {
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [assets, setAssets] = useState<MediaAssetEntry[]>(AUTHENTIC_ASSET_MANIFEST);
  const [transitionSlots, setTransitionSlots] =
    useState<TransitionVideoSlot[]>(TRANSITION_VIDEO_SLOTS);

  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(DEFAULT_PROJECTS, DEFAULT_SERVICES)
  );
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');
  const [cmsOpen, setCmsOpen] = useState(false);

  const scrollToSceneRef = useRef<((sceneIndex: number) => void) | null>(null);
  const pendingSceneJumpRef = useRef<number | null>(null);

  const refreshStudioData = useCallback(async () => {
    const [nextProjects, nextServices, mediaBundle] = await Promise.all([
      fetchPublishedProjects(),
      fetchStudioServices(),
      fetchMediaManifestOverrides(),
    ]);
    setProjects(nextProjects);
    setServices(nextServices);
    setAssets(mediaBundle.assets);
    setTransitionSlots(mediaBundle.transitionSlots);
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

  // Complete deferred jump to scene when navigating back to home from a project/service page
  useEffect(() => {
    if (route.view !== 'home' || pendingSceneJumpRef.current === null) return;
    const targetScene = pendingSceneJumpRef.current;
    pendingSceneJumpRef.current = null;
    const timer = window.setTimeout(() => {
      if (scrollToSceneRef.current) {
        scrollToSceneRef.current(targetScene);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 380);
    return () => window.clearTimeout(timer);
  }, [route.view]);

  const handleJumpToScene = useCallback(
    (sceneIndex: number) => {
      if (route.view !== 'home') {
        pendingSceneJumpRef.current = sceneIndex;
        window.history.pushState(null, '', '#home');
        setRoute({ view: 'home' });
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (scrollToSceneRef.current) {
        scrollToSceneRef.current(sceneIndex);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [route.view]
  );

  const handleSelectProject = useCallback((project: ProjectItem) => {
    window.history.pushState(null, '', `#project/${project.slug}`);
    setRoute({ view: 'project', slug: project.slug });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectService = useCallback((service: ServiceItem) => {
    window.history.pushState(null, '', `#service/${service.id}`);
    setRoute({ view: 'service', id: service.id });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenInquiry = useCallback((subject = '') => {
    setInquirySubject(subject);
    setInquiryOpen(true);
  }, []);

  const handleActiveSceneChange = useCallback((scene: TourSceneDef) => {
    setActiveSceneIndex(scene.index);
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
        : `service-${route.id}`;

  return (
    <div className="min-h-screen bg-[#141311] text-[#FAF8F4] selection:bg-[#9E7B56] selection:text-[#FAF8F4]">
      <Header
        isHome={route.view === 'home'}
        activeSceneIndex={activeSceneIndex}
        onJumpToScene={handleJumpToScene}
        onOpenInquiry={() => handleOpenInquiry()}
      />

      <PageTransition routeKey={routeKey}>
        <main>
          {route.view === 'home' && (
            <CinematicTourEngine
              projects={projects}
              services={services}
              transitionSlots={transitionSlots}
              onSelectProject={handleSelectProject}
              onSelectService={handleSelectService}
              onOpenInquiry={handleOpenInquiry}
              onActiveSceneChange={handleActiveSceneChange}
              scrollToSceneRef={scrollToSceneRef}
            />
          )}

          {route.view === 'project' && activeProject && (
            <ProjectDetailView
              project={activeProject}
              projects={projects}
              onBack={() => handleJumpToScene(5)}
              onSelectProject={handleSelectProject}
              onOpenInquiry={handleOpenInquiry}
            />
          )}

          {route.view === 'service' && activeService && (
            <ServiceDetailView
              service={activeService}
              services={services}
              projects={projects}
              onBack={() => handleJumpToScene(6)}
              onSelectService={handleSelectService}
              onSelectProject={handleSelectProject}
              onOpenInquiry={handleOpenInquiry}
            />
          )}
        </main>

        <Footer
          services={services}
          onJumpToScene={handleJumpToScene}
          onSelectService={handleSelectService}
          onOpenInquiry={() => handleOpenInquiry()}
          onOpenCMS={() => setCmsOpen(true)}
        />
      </PageTransition>

      <InquiryModal
        open={inquiryOpen}
        initialSubject={inquirySubject}
        services={services}
        onClose={() => setInquiryOpen(false)}
      />

      <StudioCMSModal
        open={cmsOpen}
        onClose={() => setCmsOpen(false)}
        projects={projects}
        assets={assets}
        transitionSlots={transitionSlots}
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

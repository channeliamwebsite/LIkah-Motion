import React, { useCallback, useEffect, useState } from 'react';
import { PROJECTS, SERVICES, type ProjectItem, type ServiceItem } from './data/studioData';
import { SmoothScroll, useSmoothScroll } from './components/SmoothScroll';
import { InteractiveCursor } from './components/InteractiveCursor';
import { Header } from './components/Header';
import { PageTransition } from './components/PageTransition';
import { CinematicHero } from './components/CinematicHero';
import { ArchitecturalScene3D } from './components/ArchitecturalScene3D';
import { AboutStory } from './components/AboutStory';
import { PinnedProjectShowcase } from './components/PinnedProjectShowcase';
import { ProjectGallery } from './components/ProjectGallery';
import { InteractiveServices } from './components/InteractiveServices';
import { ProcessTimeline } from './components/ProcessTimeline';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { InquiryModal } from './components/InquiryModal';
import { Footer } from './components/Footer';

type RouteView =
  | { type: 'home' }
  | { type: 'project'; id: string }
  | { type: 'service'; id: string };

function parseHashRoute(): RouteView {
  if (typeof window === 'undefined') return { type: 'home' };
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('project/')) {
    const id = hash.slice('project/'.length);
    if (PROJECTS.some((p) => p.id === id)) {
      return { type: 'project', id };
    }
  }
  if (hash.startsWith('service/')) {
    const id = hash.slice('service/'.length);
    if (SERVICES.some((s) => s.id === id)) {
      return { type: 'service', id };
    }
  }
  return { type: 'home' };
}

interface StudioContentProps {
  route: RouteView;
  setRoute: React.Dispatch<React.SetStateAction<RouteView>>;
  introPlayed: boolean;
  onIntroComplete: () => void;
}

const StudioContent: React.FC<StudioContentProps> = ({
  route,
  setRoute,
  introPlayed,
  onIntroComplete,
}) => {
  const { scrollTo } = useSmoothScroll();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');

  const openInquiry = useCallback((subject?: string) => {
    setInquirySubject(subject ?? '');
    setInquiryOpen(true);
  }, []);

  const navigateHome = useCallback(
    (sectionId?: string) => {
      if (route.type !== 'home') {
        window.history.pushState(null, '', '#home');
        setRoute({ type: 'home' });
        window.setTimeout(() => {
          if (sectionId) {
            scrollTo(`#${sectionId}`, { offset: -64 });
          } else {
            scrollTo(0, { immediate: true });
          }
        }, 420);
      } else if (sectionId) {
        scrollTo(`#${sectionId}`, { offset: -64 });
      } else {
        scrollTo(0);
      }
    },
    [route.type, scrollTo, setRoute]
  );

  const navigateProject = useCallback(
    (project: ProjectItem) => {
      window.history.pushState(null, '', `#project/${project.id}`);
      setRoute({ type: 'project', id: project.id });
      window.setTimeout(() => {
        scrollTo(0, { immediate: true });
      }, 280);
    },
    [scrollTo, setRoute]
  );

  const navigateService = useCallback(
    (service: ServiceItem) => {
      window.history.pushState(null, '', `#service/${service.id}`);
      setRoute({ type: 'service', id: service.id });
      window.setTimeout(() => {
        scrollTo(0, { immediate: true });
      }, 280);
    },
    [scrollTo, setRoute]
  );

  const routeKey =
    route.type === 'home'
      ? 'home'
      : route.type === 'project'
        ? `project-${route.id}`
        : `service-${route.id}`;

  const activeProject =
    route.type === 'project'
      ? PROJECTS.find((p) => p.id === route.id) ?? PROJECTS[0]
      : null;

  const activeService =
    route.type === 'service'
      ? SERVICES.find((s) => s.id === route.id) ?? SERVICES[0]
      : null;

  return (
    <div className="relative min-h-screen bg-[#141311]">
      <InteractiveCursor />

      <Header
        isHome={route.type === 'home'}
        onNavigateHome={navigateHome}
        onOpenInquiry={() => openInquiry()}
      />

      <PageTransition routeKey={routeKey}>
        {route.type === 'home' && (
          <main>
            <CinematicHero
              onExploreSpace={() => scrollTo('#spatial-experience', { offset: -64 })}
              onExploreProjects={() => scrollTo('#signature-showcase', { offset: 0 })}
              introAlreadyPlayed={introPlayed}
              onIntroComplete={onIntroComplete}
            />

            <ArchitecturalScene3D />

            <AboutStory onOpenInquiry={() => openInquiry('Studio Introduction Inquiry')} />

            <PinnedProjectShowcase onSelectProject={navigateProject} />

            <ProjectGallery onSelectProject={navigateProject} />

            <InteractiveServices onSelectService={navigateService} />

            <ProcessTimeline />
          </main>
        )}

        {route.type === 'project' && activeProject && (
          <main>
            <ProjectDetailView
              project={activeProject}
              onBack={() => navigateHome('projects')}
              onSelectProject={navigateProject}
              onOpenInquiry={openInquiry}
            />
          </main>
        )}

        {route.type === 'service' && activeService && (
          <main>
            <ServiceDetailView
              service={activeService}
              onBack={() => navigateHome('services')}
              onSelectService={navigateService}
              onSelectProject={navigateProject}
              onOpenInquiry={openInquiry}
            />
          </main>
        )}

        <Footer
          onNavigateHome={navigateHome}
          onSelectService={navigateService}
          onOpenInquiry={() => openInquiry()}
        />
      </PageTransition>

      <InquiryModal
        open={inquiryOpen}
        initialSubject={inquirySubject}
        onClose={() => setInquiryOpen(false)}
      />
    </div>
  );
};

export default function App() {
  const [route, setRoute] = useState<RouteView>(() => parseHashRoute());
  const [introPlayed, setIntroPlayed] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const routeKey =
    route.type === 'home'
      ? 'home'
      : route.type === 'project'
        ? `project-${route.id}`
        : `service-${route.id}`;

  return (
    <SmoothScroll activeRouteKey={routeKey}>
      <StudioContent
        route={route}
        setRoute={setRoute}
        introPlayed={introPlayed}
        onIntroComplete={() => setIntroPlayed(true)}
      />
    </SmoothScroll>
  );
}

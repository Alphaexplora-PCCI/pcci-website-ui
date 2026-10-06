import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { AnimatePresence } from 'motion/react';
import { useLenis } from 'lenis/react';
import { SmoothScroller } from './shared/components/SmoothScroller';
import { Navbar } from './shared/components/Navbar';
import { Footer } from './shared/components/Footer';
import { PageShell } from './shared/components/PageShell';
import { Loader } from './shared/components/Loader';
import { ScrollProgress } from './shared/components/ScrollProgress';

/* Page-level views — one per navbar tab, all lazy-loaded. */
const loadHome = () => import('./features/home/views/Home').then((m) => ({ default: m.Home }));
const loadAbout = () => import('./features/about/views/About').then((m) => ({ default: m.About }));
const loadMembers = () => import('./features/members/views/Members').then((m) => ({ default: m.Members }));
const loadAffiliates = () => import('./features/affiliates/views/Affiliates').then((m) => ({ default: m.Affiliates }));
const loadEvents = () => import('./features/events/views/Events').then((m) => ({ default: m.Events }));
const loadJoin = () => import('./features/join/views/Join').then((m) => ({ default: m.Join }));
const loadNotFound = () => import('./shared/components/NotFound').then((m) => ({ default: m.NotFound }));

const Home = lazy(loadHome);
const About = lazy(loadAbout);
const Members = lazy(loadMembers);
const Affiliates = lazy(loadAffiliates);
const Events = lazy(loadEvents);
const Join = lazy(loadJoin);
const NotFound = lazy(loadNotFound);

const page = (node: ReactNode) => (
  <PageShell>
    <Suspense fallback={<Loader />}>{node}</Suspense>
  </PageShell>
);

function AnimatedRoutes() {
  const location = useLocation();
  const lenis = useLenis();

  // Warm up the other pages once the first one has painted.
  useEffect(() => {
    const id = window.setTimeout(() => {
      [loadHome, loadAbout, loadMembers, loadAffiliates, loadEvents, loadJoin].forEach((l) => void l());
    }, 2500);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }}
    >
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={page(<Home />)} />
        <Route path="/about" element={page(<About />)} />
        <Route path="/members" element={page(<Members />)} />
        <Route path="/affiliates" element={page(<Affiliates />)} />
        <Route path="/events" element={page(<Events />)} />
        <Route path="/join" element={page(<Join />)} />
        <Route path="*" element={page(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <SmoothScroller>
      <ScrollProgress />
      <Navbar />
      <main id="main" className="relative">
        <AnimatedRoutes />
      </main>
      <Footer />
    </SmoothScroller>
  );
}

export default App;

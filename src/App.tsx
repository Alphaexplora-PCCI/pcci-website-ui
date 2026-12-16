import { lazy, Suspense, useEffect, type ComponentType, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { AnimatePresence } from 'motion/react';
import { useLenis } from 'lenis/react';
import { SmoothScroller } from './shared/components/SmoothScroller';
import { SessionProvider } from './shared/components/SessionProvider';
import { Navbar } from './shared/components/Navbar';
import { Footer } from './shared/components/Footer';
import { PageShell } from './shared/components/PageShell';
import { Loader } from './shared/components/Loader';
import { AdminShellSkeleton } from './shared/components/Skeleton';
import { ScrollProgress } from './shared/components/ScrollProgress';
import { NextEventFloat } from './features/events/views/NextEventFloat';

/* Page-level views, one feature folder per navigation tab, all lazy-loaded. */
const named = <T extends Record<string, unknown>>(loader: () => Promise<T>, key: keyof T) => () =>
  loader().then((m) => ({ default: m[key] as unknown as ComponentType }));

const loaders = {
  home: named(() => import('./features/home/views/Home'), 'Home'),
  about: named(() => import('./features/about/views/About'), 'About'),
  news: named(() => import('./features/news/views/News'), 'News'),
  article: named(() => import('./features/news/views/ArticlePage'), 'ArticlePage'),
  resources: named(() => import('./features/resources/views/Resources'), 'Resources'),
  gallery: named(() => import('./features/gallery/views/Gallery'), 'Gallery'),
  album: named(() => import('./features/gallery/views/AlbumPage'), 'AlbumPage'),
  contact: named(() => import('./features/contact/views/Contact'), 'Contact'),
  members: named(() => import('./features/members/views/Members'), 'Members'),
  memberProfile: named(() => import('./features/members/views/MemberProfile'), 'MemberProfile'),
  affiliates: named(() => import('./features/affiliates/views/Affiliates'), 'Affiliates'),
  events: named(() => import('./features/events/views/Events'), 'Events'),
  eventDetail: named(() => import('./features/events/views/EventDetail'), 'EventDetail'),
  join: named(() => import('./features/join/views/Join'), 'Join'),
  paymentLink: named(() => import('./features/join/views/PaymentLink'), 'PaymentLink'),
  login: named(() => import('./features/auth/views/Login'), 'Login'),
  privacy: named(() => import('./features/legal/views/LegalPage'), 'PrivacyPolicy'),
  terms: named(() => import('./features/legal/views/LegalPage'), 'Terms'),
  portal: named(() => import('./features/portal/views/Portal'), 'Portal'),
  admin: named(() => import('./features/admin/views/Admin'), 'Admin'),
  notFound: named(() => import('./shared/components/NotFound'), 'NotFound'),
};

const Home = lazy(loaders.home);
const About = lazy(loaders.about);
const News = lazy(loaders.news);
const ArticlePage = lazy(loaders.article);
const Resources = lazy(loaders.resources);
const Gallery = lazy(loaders.gallery);
const AlbumPage = lazy(loaders.album);
const Contact = lazy(loaders.contact);
const Members = lazy(loaders.members);
const MemberProfile = lazy(loaders.memberProfile);
const Affiliates = lazy(loaders.affiliates);
const Events = lazy(loaders.events);
const EventDetail = lazy(loaders.eventDetail);
const Join = lazy(loaders.join);
const PaymentLink = lazy(loaders.paymentLink);
const Login = lazy(loaders.login);
const PrivacyPolicy = lazy(loaders.privacy);
const Terms = lazy(loaders.terms);
const Portal = lazy(loaders.portal);
const Admin = lazy(loaders.admin);
const NotFound = lazy(loaders.notFound);

const page = (node: ReactNode, fallback: ReactNode = <Loader />) => (
  <PageShell>
    <Suspense fallback={fallback}>{node}</Suspense>
  </PageShell>
);

const isAdmin = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/');

/** The portal and admin animate as one page each; everything else per pathname. */
const transitionKey = (pathname: string) => (pathname.startsWith('/portal') ? '/portal' : isAdmin(pathname) ? '/admin' : pathname);

function AnimatedRoutes() {
  const location = useLocation();
  const lenis = useLenis();

  // Warm up public page chunks once the first page has painted (not the admin panel).
  useEffect(() => {
    const id = window.setTimeout(
      () => Object.entries(loaders).forEach(([k, l]) => k !== 'admin' && void l()),
      2500,
    );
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
      <Routes location={location} key={transitionKey(location.pathname)}>
        <Route path="/" element={page(<Home />)} />
        <Route path="/about" element={page(<About />)} />
        <Route path="/news" element={page(<News />)} />
        <Route path="/news/:slug" element={page(<ArticlePage />)} />
        <Route path="/resources" element={page(<Resources />)} />
        <Route path="/gallery" element={page(<Gallery />)} />
        <Route path="/gallery/:id" element={page(<AlbumPage />)} />
        <Route path="/contact" element={page(<Contact />)} />
        <Route path="/members" element={page(<Members />)} />
        <Route path="/members/:slug" element={page(<MemberProfile />)} />
        <Route path="/affiliates" element={page(<Affiliates />)} />
        <Route path="/events" element={page(<Events />)} />
        <Route path="/events/:slug" element={page(<EventDetail />)} />
        <Route path="/join" element={page(<Join />)} />
        <Route path="/pay/:token" element={page(<PaymentLink />)} />
        <Route path="/login" element={page(<Login />)} />
        <Route path="/privacy" element={page(<PrivacyPolicy />)} />
        <Route path="/terms" element={page(<Terms />)} />
        <Route path="/portal/*" element={page(<Portal />)} />
        <Route path="/admin/*" element={page(<Admin />, <AdminShellSkeleton />)} />
        <Route path="*" element={page(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
}

/** Public chrome (navbar, footer, scroll bar) is hidden inside the admin panel. */
function App() {
  const { pathname } = useLocation();
  const admin = isAdmin(pathname);
  return (
    <SessionProvider>
      <SmoothScroller>
        {!admin && <ScrollProgress />}
        {!admin && <Navbar />}
        <main id="main" className="relative">
          <AnimatedRoutes />
        </main>
        {!admin && <Footer />}
        {!admin && <NextEventFloat />}
      </SmoothScroller>
    </SessionProvider>
  );
}

export default App;

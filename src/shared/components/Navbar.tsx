import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useLenis } from 'lenis/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useSiteViewModel } from '../hooks/useSiteViewModel';
import { Seal } from './Seal';
import { CTAButton } from './CTAButton';

/**
 * Top navigation. Transparent over the navy page headers, then morphs into
 * a solid white bar (shorter, with a shadow) once you scroll.
 */
export const Navbar = () => {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const lenis = useLenis();
  const { navItems, siteConfig } = useSiteViewModel();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open, lenis]);

  const solid = scrolled;

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: solid ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0)',
          boxShadow: solid ? '0 1px 0 rgba(18,24,41,0.08), 0 8px 24px -12px rgba(11,22,64,0.18)' : '0 0 0 rgba(0,0,0,0)',
        }}
        transition={{ duration: 0.25 }}
        className={`fixed inset-x-0 top-0 z-50 backdrop-blur-sm ${solid ? 'text-navy-900' : 'text-white'}`}
      >
        <motion.div
          initial={false}
          animate={{ height: solid ? 68 : 84 }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          className="container-page flex items-center justify-between gap-6"
        >
          <Link to="/" className="flex items-center gap-3" aria-label={`${siteConfig.shortName} — Home`}>
            <span className="rounded-full bg-white p-0.5 shadow-sm">
              <Seal size={solid ? 38 : 44} className="transition-all duration-300" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-extrabold tracking-tight">PCCI New Marikina</span>
              <span className={`hidden text-[11px] font-medium sm:block ${solid ? 'text-slate' : 'text-white/70'}`}>
                Philippine Chamber of Commerce & Industry
              </span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.path} to={item.path} className="relative rounded-md px-4 py-2 text-[15px] font-semibold">
                {({ isActive }) => (
                  <>
                    <span className={isActive ? '' : solid ? 'text-ink/75 hover:text-navy-900' : 'text-white/80 hover:text-white'}>{item.label}</span>
                    {isActive && (
                      <motion.span layoutId="nav-underline" className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-gold-400" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <CTAButton to="/join" tone="gold">
                Become a member
              </CTAButton>
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`grid h-11 w-11 place-items-center rounded-lg border lg:hidden ${solid ? 'border-line text-navy-900' : 'border-white/30 text-white'}`}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </motion.header>

      {/* Mobile menu: a plain, readable drawer */}
      <AnimatePresence>
        {open && (
          <motion.div key="menu" className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.div
              className="absolute inset-0 bg-navy-950/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 right-0 flex w-[86vw] max-w-sm flex-col bg-white pb-safe"
            >
              <div className="flex h-[68px] items-center justify-between border-b border-line px-5">
                <span className="flex items-center gap-2.5">
                  <Seal size={34} />
                  <span className="text-[15px] font-extrabold text-navy-900">PCCI New Marikina</span>
                </span>
                <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-lg text-navy-900 hover:bg-surface" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ul className="flex-1 overflow-y-auto px-3 py-4">
                {[{ label: 'Home', path: '/', hint: 'Overview of the chamber' }, ...navItems].map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-lg px-3 py-3.5 ${isActive ? 'bg-royal-50 text-navy-900' : 'text-ink hover:bg-surface'}`
                      }
                    >
                      <span>
                        <span className="block text-base font-semibold">{item.label}</span>
                        <span className="block text-sm text-slate">{item.hint}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate" />
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="space-y-2 border-t border-line p-5">
                <CTAButton to="/join" tone="gold" fullWidth>
                  Become a member
                </CTAButton>
                <CTAButton to="/events" tone="outline" fullWidth>
                  Register for an event
                </CTAButton>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

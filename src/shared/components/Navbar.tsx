import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useLenis } from 'lenis/react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ArrowRight, ChevronDown, LogIn, Menu, X } from 'lucide-react';
import { useSiteViewModel } from '../hooks/useSiteViewModel';
import { useSession } from '../hooks/useSession';
import type { NavGroup } from '../models/types';
import { Seal } from './Seal';
import { CTAButton } from './CTAButton';
import { initials } from '../utils/format';

const isGroupActive = (g: NavGroup, pathname: string) =>
  g.path ? pathname.startsWith(g.path) : (g.items ?? []).some((i) => pathname.startsWith(i.path.split('#')[0]));

/** Desktop dropdown for a nav group. */
const Dropdown = ({ group, solid, pathname }: { group: NavGroup; solid: boolean; pathname: string }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = isGroupActive(group, pathname);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`relative flex items-center gap-1 rounded-md px-3.5 py-2 text-[15px] font-semibold ${
          active ? '' : solid ? 'text-ink/75 hover:text-navy-900' : 'text-white/80 hover:text-white'
        }`}
      >
        {group.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        {active && <span className="absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-coral" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full w-72 pt-2"
          >
            <ul className="rounded-xl border border-line bg-white p-2 text-ink shadow-[0_18px_40px_-18px_rgba(11,22,64,0.35)]">
              {group.items?.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 hover:bg-surface">
                    <span className="block text-sm font-semibold text-navy-900">{item.label}</span>
                    <span className="block text-xs text-slate">{item.hint}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * Top navigation. Transparent over the navy page headers, then a solid white
 * bar once you scroll. Grouped menus keep the bar short.
 */
export const Navbar = () => {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const lenis = useLenis();
  const { navGroups, siteConfig } = useSiteViewModel();
  const { account } = useSession();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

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

  // The portal, login and directory pages have light backgrounds, keep the bar solid there.
  const lightPage = pathname.startsWith('/portal') || pathname.startsWith('/login') || pathname.startsWith('/pay') || pathname === '/members' || pathname.startsWith('/members/') || pathname === '/affiliates' || pathname === '/news' || pathname.startsWith('/news/') || pathname === '/resources';
  const solid = scrolled || lightPage;
  const accountName = account ? `${account.person.firstName} ${account.person.lastName}` : '';

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: solid ? 'rgba(247,243,234,0.94)' : 'rgba(247,243,234,0)',
          boxShadow: solid ? '0 1px 0 rgba(18,24,41,0.08), 0 8px 24px -12px rgba(11,22,64,0.18)' : '0 0 0 rgba(0,0,0,0)',
        }}
        transition={{ duration: 0.25 }}
        className={`fixed inset-x-0 top-0 z-50 backdrop-blur-sm ${solid ? 'text-navy-900' : 'text-white'}`}
      >
        <motion.div
          initial={false}
          animate={{ height: solid ? 68 : 84 }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          className="container-page flex items-center justify-between gap-4"
        >
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label={`${siteConfig.shortName}: Home`}>
            <span className="rounded-full bg-white p-0.5 shadow-sm">
              <Seal size={solid ? 38 : 44} className="transition-all duration-300" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-extrabold tracking-tight">PCCI New Marikina</span>
              <span className={`hidden text-[11px] font-medium sm:block ${solid ? 'text-slate' : 'text-white/70'}`}>
                Philippine Chamber of Commerce & Industry
              </span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center xl:flex">
            {navGroups.map((g) =>
              g.items ? (
                <Dropdown key={g.label} group={g} solid={solid} pathname={pathname} />
              ) : (
                <NavLink key={g.label} to={g.path!} className="relative rounded-md px-3.5 py-2 text-[15px] font-semibold">
                  {({ isActive }) => (
                    <>
                      <span className={isActive ? '' : solid ? 'text-ink/75 hover:text-navy-900' : 'text-white/80 hover:text-white'}>{g.label}</span>
                      {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-coral" />}
                    </>
                  )}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            {account ? (
              <Link
                to="/portal"
                className={`hidden items-center gap-2 rounded-lg border py-1.5 pl-1.5 pr-3.5 text-sm font-semibold sm:flex ${
                  solid ? 'border-line hover:bg-surface' : 'border-white/30 hover:bg-white/10'
                }`}
              >
                <span className="grid h-8 w-8 place-items-center rounded-md bg-gold-400 text-xs font-bold text-navy-900">{initials(accountName)}</span>
                My portal
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold md:flex ${solid ? 'text-ink/80 hover:text-navy-900' : 'text-white/85 hover:text-white'}`}
                >
                  <LogIn className="h-4 w-4" /> Member login
                </Link>
                <span className="hidden sm:block">
                  <CTAButton to="/join" tone="gold">
                    Become a member
                  </CTAButton>
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={`grid h-11 w-11 place-items-center rounded-lg border xl:hidden ${solid ? 'border-line text-navy-900' : 'border-white/30 text-white'}`}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div key="menu" className="fixed inset-0 z-[70] xl:hidden" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.div className="absolute inset-0 bg-navy-950/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              data-lenis-prevent
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 right-0 flex w-[88vw] max-w-sm flex-col bg-paper pb-safe"
            >
              <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-5">
                <span className="flex items-center gap-2.5">
                  <Seal size={34} />
                  <span className="font-display text-[17px] font-extrabold text-night">PCCI New Marikina</span>
                </span>
                <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-lg text-navy-900 hover:bg-surface" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-3">
                <NavLink to="/" end className={({ isActive }) => `block rounded-lg px-3 py-3 text-base font-semibold ${isActive ? 'bg-royal-50 text-navy-900' : 'text-ink hover:bg-surface'}`}>
                  Home
                </NavLink>
                {navGroups.map((g) =>
                  g.items ? (
                    <div key={g.label} className="mt-2">
                      <p className="px-3 pb-1 pt-3 text-sm font-bold text-night">{g.label}</p>
                      {g.items.map((item) => (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          className={({ isActive }) => `flex items-center justify-between rounded-lg px-3 py-2.5 ${isActive ? 'bg-royal-50 text-navy-900' : 'text-ink hover:bg-surface'}`}
                        >
                          <span>
                            <span className="block text-[15px] font-semibold">{item.label}</span>
                            <span className="block text-xs text-slate">{item.hint}</span>
                          </span>
                          <ArrowRight className="h-4 w-4 text-slate" />
                        </NavLink>
                      ))}
                    </div>
                  ) : (
                    <NavLink
                      key={g.label}
                      to={g.path!}
                      className={({ isActive }) => `mt-1 block rounded-lg px-3 py-3 text-base font-semibold ${isActive ? 'bg-royal-50 text-navy-900' : 'text-ink hover:bg-surface'}`}
                    >
                      {g.label}
                    </NavLink>
                  ),
                )}
              </div>
              <div className="space-y-2 border-t border-line p-5">
                {account ? (
                  <CTAButton to="/portal" tone="navy" fullWidth>
                    My portal · {account.person.firstName}
                  </CTAButton>
                ) : (
                  <>
                    <CTAButton to="/join" tone="gold" fullWidth>
                      Become a member
                    </CTAButton>
                    <CTAButton to="/login" tone="outline" fullWidth icon={<LogIn className="h-4 w-4" />}>
                      Member login
                    </CTAButton>
                  </>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

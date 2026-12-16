import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { fetchUpcomingEvents } from '../../../shared/models/apiService';
import type { ChamberEvent } from '../../../shared/models/types';

/** Pages where the floating card would be in the way, or is not for visitors. */
const HIDDEN_ON = ['/admin', '/portal', '/pay', '/login', '/join'];

/** Remembers which event the visitor tucked away, so a new event shows open again. */
const KEY = 'pcci.nextEvent.hidden';

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());

const readHidden = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** Seconds after a page opens before the card slides in, so it never fights the page for attention. */
const APPEAR_AFTER_MS = 1200;

/**
 * ViewModel for the floating "Next event" card shown across the public
 * website: the soonest event that hasn't happened yet, whether it is open or
 * tucked into a small tab, and whether this page should show it at all.
 */
export const useNextEventViewModel = () => {
  const { pathname } = useLocation();
  // A few, so an event whose day has passed (but isn't marked completed yet) can be skipped.
  const events = useAsyncResource<ChamberEvent[]>((signal) => fetchUpcomingEvents(3, signal), []);
  const now = today();
  const event = events.data.find((e) => !e.date || e.date >= now) ?? null;

  const [hiddenId, setHiddenId] = useState<string | null>(readHidden);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), APPEAR_AFTER_MS);
    return () => window.clearTimeout(t);
  }, []);

  const collapsed = Boolean(event && hiddenId === event.id);
  const setCollapsed = (v: boolean) => {
    const next = v && event ? event.id : null;
    setHiddenId(next);
    try {
      if (next) localStorage.setItem(KEY, next);
      else localStorage.removeItem(KEY);
    } catch {
      /* not remembered */
    }
  };

  // At the top of the home page the hero's figures fill the bottom of the screen; the card sits above them until the visitor scrolls.
  const [nearTop, setNearTop] = useState(() => typeof window === 'undefined' || window.scrollY < 120);
  useEffect(() => {
    const onScroll = () => setNearTop(window.scrollY < 120);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);
  const lifted = pathname === '/' && nearTop;

  const onItsOwnPage = Boolean(event && pathname === `/events/${event.slug}`);
  const visible = ready && Boolean(event) && !onItsOwnPage && !HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return { event, visible, collapsed, setCollapsed, lifted };
};

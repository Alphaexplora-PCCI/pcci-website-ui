import { useEffect, useState, type RefObject } from 'react';

interface MarqueeRefs {
  /** The visible window (receives drag / hover events). */
  container: RefObject<HTMLElement | null>;
  /** The moving row that holds every copy of the set. */
  track: RefObject<HTMLElement | null>;
  /** The first copy of the set — measured to know when to loop. */
  set: RefObject<HTMLElement | null>;
}

/**
 * A true marquee: the row moves continuously with a GPU transform and loops
 * seamlessly, on any screen width (it returns how many copies of the set to
 * render so the row is always wider than the screen). People can drag or
 * swipe it; it pauses while the mouse is over it and resumes on its own.
 * Devices that ask for reduced motion get half speed.
 */
export function useAutoScroll({ container, track, set }: MarqueeRefs, pxPerSecond = 40): number {
  const [copies, setCopies] = useState(2);

  // Enough copies that (copies − 1) sets always cover the screen.
  useEffect(() => {
    const box = container.current;
    const first = set.current;
    if (!box || !first) return;
    const measure = () => {
      const w = first.offsetWidth;
      if (w > 0) setCopies(Math.max(2, Math.ceil(box.clientWidth / w) + 1));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(first);
    return () => ro.disconnect();
  }, [container, set]);

  useEffect(() => {
    const box = container.current;
    const row = track.current;
    const first = set.current;
    if (!box || !row || !first) return;

    const speed = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? pxPerSecond / 2 : pxPerSecond;
    let offset = 0;
    let hovering = false;
    let dragging = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let resumeAt = 0;
    let last = performance.now();
    let raf = 0;

    const wrap = () => {
      const w = first.offsetWidth;
      if (w <= 0) return;
      while (offset <= -w) offset += w;
      while (offset > 0) offset -= w;
    };
    const paint = () => {
      row.style.transform = `translate3d(${offset}px,0,0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!hovering && !dragging && now >= resumeAt) {
        offset -= speed * dt;
        wrap();
        paint();
      }
      raf = requestAnimationFrame(tick);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = false;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartOffset = offset;
      box.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      offset = dragStartOffset + (e.clientX - dragStartX);
      wrap();
      paint();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (box.hasPointerCapture(e.pointerId)) box.releasePointerCapture(e.pointerId);
      // Touch users get a short pause to read where they stopped.
      if (e.pointerType !== 'mouse') resumeAt = performance.now() + 1500;
    };

    box.addEventListener('pointerenter', onEnter);
    box.addEventListener('pointerleave', onLeave);
    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerup', onUp);
    box.addEventListener('pointercancel', onUp);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener('pointerenter', onEnter);
      box.removeEventListener('pointerleave', onLeave);
      box.removeEventListener('pointerdown', onDown);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerup', onUp);
      box.removeEventListener('pointercancel', onUp);
    };
  }, [container, track, set, pxPerSecond]);

  return copies;
}

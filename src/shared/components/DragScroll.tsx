import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react';

interface DragScrollProps {
  children: ReactNode;
  /** Shown on the left of the hint row (e.g. "17 / 21 · caption"). */
  header?: ReactNode;
  className?: string;
  /** Index of the selected item; it is scrolled into view when it changes. */
  activeIndex?: number;
  /** Show "Drag to see more" while some of the strip is hidden. Default true. */
  hint?: boolean;
  /** Colour the edge fades start from (the background behind the strip). */
  fade?: 'white' | 'surface' | 'night';
  /** Round previous/next buttons at the edges (computers). */
  arrows?: boolean;
  /** Space between items. */
  gapClass?: string;
  /** Where the arrows sit vertically (over the pictures, not their captions). */
  arrowTop?: string;
}

/**
 * A horizontal strip that can be dragged with the mouse (touch screens swipe
 * it natively), with a "Drag to see more" hint while some of it is hidden.
 * A drag never counts as a click on the item under the pointer.
 */
export const DragScroll = ({ children, header, className = '', activeIndex, hint = true, fade = 'white', arrows = false, gapClass = 'gap-2', arrowTop = 'top-1/2' }: DragScrollProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [touch] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setOverflows(el.scrollWidth > el.clientWidth + 1);
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // Keep the selected thumbnail in view when the photo changes (arrows, keyboard).
  useEffect(() => {
    if (activeIndex === undefined) return;
    const item = ref.current?.children[activeIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, [activeIndex]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !ref.current) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      ref.current.setPointerCapture(e.pointerId);
    }
    ref.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const moved = drag.current?.moved;
    drag.current = null;
    setDragging(false);
    // Swallow the click that ends a drag.
    if (moved) ref.current?.addEventListener('click', (ev) => ev.stopPropagation(), { capture: true, once: true });
  };

  const page = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  const from = fade === 'night' ? 'from-night' : fade === 'surface' ? 'from-surface' : 'from-white';
  const showHint = hint && overflows;

  return (
    <div className={className}>
      {(header || showHint) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0 text-sm text-slate">{header}</div>
          {showHint && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate" aria-hidden>
              <MoveHorizontal className="h-4 w-4" />
              {touch ? 'Swipe to see more' : 'Drag to see more'}
            </span>
          )}
        </div>
      )}
      <div className="group/rail relative">
        <div
          ref={ref}
          onScroll={measure}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(e) => e.preventDefault()}
          className={`no-scrollbar flex overflow-x-auto select-none ${gapClass} ${overflows ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''} ${dragging ? '' : 'scroll-smooth'}`}
        >
          {children}
        </div>
        {/* Fades at the edges while there is more to see that way. */}
        {overflows && !edges.start && <span aria-hidden className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r ${from} to-transparent`} />}
        {overflows && !edges.end && <span aria-hidden className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l ${from} to-transparent`} />}
        {arrows && overflows && !touch && (
          <>
            {!edges.start && (
              <button type="button" onClick={() => page(-1)} aria-label="Scroll back" className={`absolute left-2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-night opacity-0 shadow-lg transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 ${arrowTop}`}>
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </button>
            )}
            {!edges.end && (
              <button type="button" onClick={() => page(1)} aria-label="Scroll forward" className={`absolute right-2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-night opacity-0 shadow-lg transition-opacity group-hover/rail:opacity-100 focus-visible:opacity-100 ${arrowTop}`}>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

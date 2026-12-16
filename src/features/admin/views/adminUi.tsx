/**
 * Presentational building blocks for the admin panel (admin feature only).
 *
 * Page structure follows the ROG CMS admin (header with the action on the
 * right, tables, phased wizards with an action bar). The look is a quiet
 * office register: paper and ink with one blue for links, IBM Plex Sans
 * for everything (headings, text and figures), thin rules instead of cards,
 * text actions instead of icon buttons. Colours are `adm-*` tokens, so the
 * same components work in light and dark.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { useLenis } from 'lenis/react';
import { ChevronLeft, ChevronRight, Loader2, Lock, Monitor, Moon, Search, Sun, X } from 'lucide-react';
import { Skel, SkeletonGroup } from '../../../shared/components/Skeleton';

/* ── Page layout ─────────────────────────────────────── */

export const PAD = 'px-5 sm:px-8 xl:px-12';

export const Header = ({
  title,
  subtitle,
  back,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: { to: string; label: string; onClick?: (e: React.MouseEvent) => void };
  actions?: ReactNode;
}) => (
  <header className={`${PAD} pt-8 pb-7 lg:pt-11`}>
    {back && (
      <Link to={back.to} onClick={back.onClick} className="mb-3 inline-block text-[13px] text-adm-muted underline-offset-2 hover:text-adm-strong hover:underline">
        ← {back.label}
      </Link>
    )}
    <div className="flex flex-col gap-4 border-b border-adm-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-3xl">
        <h1 className="text-[30px] leading-[1.15] text-adm-strong sm:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-adm-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  </header>
);

export const Content = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`${PAD} pb-20 ${className}`}>{children}</div>
);

export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`adm-panel ${className}`}>{children}</div>
);

/** A titled box: a header row with the title (and an optional link), then the body. */
export const Section = ({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`adm-panel flex flex-col ${className}`}>
    <div className="flex items-baseline justify-between gap-3 border-b border-adm-line px-5 py-3.5">
      <h2 className="text-[16px] text-adm-strong">{title}</h2>
      {aside}
    </div>
    <div className="flex flex-1 flex-col px-5 py-4">{children}</div>
  </section>
);

/* ── Buttons and text actions ────────────────────────── */

type Variant = 'default' | 'secondary' | 'tertiary' | 'danger' | 'danger-light' | 'ghost';
const VARIANT: Record<Variant, string> = {
  default: 'bg-adm-primary text-adm-on-primary hover:bg-adm-primary-hover hover:text-white dark:hover:text-adm-on-primary',
  secondary: 'border border-adm-strong text-adm-strong hover:bg-adm-strong hover:text-adm-on-primary',
  tertiary: 'border border-adm-line-strong text-adm-text hover:border-adm-strong',
  danger: 'bg-adm-danger text-white hover:brightness-110',
  'danger-light': 'border border-adm-danger text-adm-danger-text hover:bg-adm-danger hover:text-white',
  ghost: 'text-adm-muted hover:text-adm-strong',
};
const SIZE = { S: 'h-8 px-3 text-[13px]', M: 'h-9 px-4 text-sm', L: 'h-10 px-5 text-sm' };

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: keyof typeof SIZE;
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
}

const btnClass = (variant: Variant = 'default', size: keyof typeof SIZE = 'M', extra = '') =>
  `inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${SIZE[size]} ${VARIANT[variant]} ${extra}`;

export const Btn = ({ variant = 'default', size = 'M', loading, startIcon, endIcon, fullWidth, className = '', children, disabled, type = 'button', ...rest }: BtnProps) => (
  <button type={type} disabled={disabled || loading} className={btnClass(variant, size, `${fullWidth ? 'w-full' : ''} ${className}`)} {...rest}>
    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : startIcon}
    {children}
    {!loading && endIcon}
  </button>
);

export const LinkBtn = ({ to, variant = 'default', size = 'M', startIcon, children, className = '' }: { to: string; variant?: Variant; size?: keyof typeof SIZE; startIcon?: ReactNode; children: ReactNode; className?: string }) => (
  <Link to={to} className={btnClass(variant, size, className)}>
    {startIcon}
    {children}
  </Link>
);

/** A plain underlined text action, e.g. "Edit", "Delete". */
export const TextAction = ({ children, onClick, tone = 'neutral', disabled, label }: { children: ReactNode; onClick?: (e: React.MouseEvent) => void; tone?: 'neutral' | 'danger' | 'link'; disabled?: boolean; label?: string }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className={`shrink-0 text-[13px] underline decoration-1 underline-offset-[3px] disabled:opacity-40 ${
      tone === 'danger' ? 'text-adm-danger-text decoration-adm-danger/40 hover:decoration-current' : tone === 'link' ? 'text-adm-primary-text decoration-adm-primary-text/40 hover:decoration-current' : 'text-adm-text decoration-adm-line-strong hover:decoration-current'
    }`}
  >
    {children}
  </button>
);

export const TextLink = ({ to, children, label }: { to: string; children: ReactNode; label?: string }) => (
  <Link to={to} aria-label={label} className="shrink-0 text-[13px] text-adm-text underline decoration-adm-line-strong decoration-1 underline-offset-[3px] hover:decoration-current">
    {children}
  </Link>
);

/** Kept for the few square icon controls (dialog close). */
export const IconBtn = ({ label, children, onClick }: { label: string; children: ReactNode; onClick?: (e: React.MouseEvent) => void }) => (
  <button type="button" aria-label={label} title={label} onClick={onClick} className="grid h-8 w-8 shrink-0 place-items-center rounded-[3px] text-adm-muted hover:bg-adm-subtle hover:text-adm-strong">
    {children}
  </button>
);

export const TextBtn = ({ children, onClick }: { children: ReactNode; onClick: () => void; icon?: ReactNode }) => (
  <TextAction onClick={onClick} tone="link">
    {children}
  </TextAction>
);

/* ── Status, notices ─────────────────────────────────── */

export type Tone = 'success' | 'warning' | 'danger' | 'primary' | 'neutral';
const TEXT: Record<Tone, string> = {
  success: 'text-adm-success-text',
  warning: 'text-adm-warning-text',
  danger: 'text-adm-danger-text',
  primary: 'text-adm-primary-text',
  neutral: 'text-adm-muted',
};
const SOFT: Record<Tone, string> = {
  success: 'border-adm-success-text bg-adm-success-soft',
  warning: 'border-adm-warning-text bg-adm-warning-soft',
  danger: 'border-adm-danger bg-adm-danger-soft',
  primary: 'border-adm-primary-text bg-adm-primary-soft',
  neutral: 'border-adm-line-strong bg-adm-subtle',
};

/** Status as plain coloured words. */
export const Badge = ({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) => (
  <span className={`text-[13px] font-medium whitespace-nowrap ${TEXT[tone]}`}>{children}</span>
);

export const Notice = ({ tone = 'neutral', title, children }: { tone?: Tone; title: string; children?: ReactNode }) => (
  <div className={`border-l-2 px-4 py-3 ${SOFT[tone]}`}>
    <p className="text-sm font-medium text-adm-strong">{title}</p>
    {children && <div className="mt-0.5 text-[13px] text-adm-muted">{children}</div>}
  </div>
);

/* ── Search, fields ──────────────────────────────────── */

export const Searchbar = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <label className="relative block w-full max-w-[400px]">
    <span className="sr-only">{placeholder}</span>
    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-adm-faint" />
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="adm-input pr-9 pl-9" />
    {value && (
      <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center text-adm-faint hover:text-adm-strong">
        <X className="h-3.5 w-3.5" />
      </button>
    )}
  </label>
);

export const Field = ({ label, required, error, hint, children, className = '' }: { label: string; required?: boolean; error?: string; hint?: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text">
        {label}
        {required && <span className="text-adm-danger-text"> *</span>}
      </span>
      {children}
    </label>
    {error ? (
      <p className="mt-1.5 text-[13px] text-adm-danger-text" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="mt-1.5 text-[13px] text-adm-muted">{hint}</p>
    ) : null}
  </div>
);

export const Check2 = ({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-adm-text">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--adm-strong)]" />
    {children}
  </label>
);

/* ── Tabs ────────────────────────────────────────────── */

/**
 * A short description shown on hover or keyboard focus. Rendered at the
 * top of the admin panel, so a table's scroll area never clips it.
 */
export const Tooltip = ({ text, children }: { text: ReactNode; children: ReactNode }) => {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; below: boolean; host: Element } | null>(null);
  const show = () => {
    const el = ref.current;
    const host = el?.closest('.admin-ui');
    if (!el || !host) return;
    const r = el.getBoundingClientRect();
    const below = r.top < 80;
    setPos({ x: Math.min(Math.max(r.left + r.width / 2, 140), window.innerWidth - 140), y: below ? r.bottom + 6 : r.top - 6, below, host });
  };
  return (
    <span ref={ref} className="inline-flex" onMouseEnter={show} onMouseLeave={() => setPos(null)} onFocus={show} onBlur={() => setPos(null)} aria-describedby={pos ? id : undefined}>
      {children}
      {pos &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            style={{ left: pos.x, top: pos.y }}
            className={`pointer-events-none fixed z-[80] w-max max-w-[17rem] -translate-x-1/2 rounded-[3px] bg-adm-strong px-2.5 py-1.5 text-[12px] leading-snug text-adm-on-primary shadow-lg ${pos.below ? '' : '-translate-y-full'}`}
          >
            {text}
          </span>,
          pos.host,
        )}
    </span>
  );
};

/* ── Pagination ──────────────────────────────────────── */

/** Page numbers to show: all of them when few, else first, last and the neighbours of the current page. */
const pageItems = (page: number, count: number): (number | 'gap')[] => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const near = [page - 1, page, page + 1].filter((p) => p > 1 && p < count);
  if (page <= 3) near.push(2, 3, 4);
  if (page >= count - 2) near.push(count - 3, count - 2, count - 1);
  const pages = [...new Set([1, ...near, count])].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  return pages.flatMap((p, i) => (i > 0 && p - pages[i - 1]! > 1 ? (['gap', p] as const) : ([p] as const)));
};

/**
 * Numbered pages under a table: "Showing 11–20 of 47 members", then
 * Previous, the page numbers and Next. With a single page only the count shows.
 */
export const Pagination = ({
  page,
  pageCount,
  total,
  pageSize,
  noun,
  onChange,
  busy,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  /** Singular and plural, e.g. ['member', 'members']. */
  noun: [string, string];
  onChange: (page: number) => void;
  busy?: boolean;
}) => {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = 'inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-[3px] px-2 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[13px] text-adm-muted" aria-live="polite">
        {total === 0 ? `No ${noun[1]}` : pageCount <= 1 ? `${total} ${total === 1 ? noun[0] : noun[1]}` : `Showing ${from}–${to} of ${total} ${noun[1]}`}
      </p>
      {pageCount > 1 && (
        <nav aria-label="Pages" className={`flex items-center gap-1 ${busy ? 'opacity-60' : ''}`}>
          <button type="button" className={`${btn} text-adm-text hover:bg-adm-subtle`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
            <ChevronLeft size={15} aria-hidden /> <span className="hidden sm:inline">Previous</span>
          </button>
          {pageItems(page, pageCount).map((p, i) =>
            p === 'gap' ? (
              <span key={`gap-${i}`} className="px-1 text-[13px] text-adm-faint" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => p !== page && onChange(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                className={`${btn} ${p === page ? 'bg-adm-strong font-medium text-adm-on-primary' : 'text-adm-text hover:bg-adm-subtle'}`}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={`${btn} text-adm-text hover:bg-adm-subtle`} disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Next page">
            <span className="hidden sm:inline">Next</span> <ChevronRight size={15} aria-hidden />
          </button>
        </nav>
      )}
    </div>
  );
};

export const Tabs = <T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: { id: T; label: string; count?: number | null; disabled?: boolean; hint?: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) => (
  <div role="tablist" aria-label={label} className="no-scrollbar flex gap-6 overflow-x-auto border-b border-adm-line">
    {items.map((t) => {
      const active = t.id === value;
      const tab = (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          aria-disabled={t.disabled || undefined}
          onClick={() => !t.disabled && onChange(t.id)}
          className={`-mb-px flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 text-sm transition-colors ${
            active ? 'border-adm-strong font-medium text-adm-strong' : t.disabled ? 'cursor-not-allowed border-transparent text-adm-faint' : 'border-transparent text-adm-muted hover:text-adm-strong'
          }`}
        >
          {t.disabled && <Lock className="h-3.5 w-3.5" aria-hidden />}
          {t.label}
          {t.count === null ? <Skel className="ml-1.5 inline-block! h-2.5 w-3 align-middle" /> : t.count !== undefined && <span className="adm-num ml-1.5 text-[12px] text-adm-faint">{t.count}</span>}
        </button>
      );
      // A hint shows as a tooltip on hover or keyboard focus.
      return t.hint ? (
        <Tooltip key={t.id} text={t.hint}>
          {tab}
        </Tooltip>
      ) : (
        tab
      );
    })}
  </div>
);

/* ── Tables ──────────────────────────────────────────── */

export const Table = ({ head, children, className = '' }: { head: (string | { label: string; className?: string; srOnly?: boolean })[]; children: ReactNode; className?: string }) => (
  <div className={`adm-panel overflow-x-auto ${className}`}>
    <table className="w-full border-collapse text-left text-sm [&_td:not(:first-child)]:whitespace-nowrap [&_th]:whitespace-nowrap">
      <thead>
        <tr>
          {head.map((h, i) => {
            const c = typeof h === 'string' ? { label: h } : h;
            return (
              <th key={i} scope="col" className={`adm-sigma bg-adm-subtle/60 px-3 py-2.5 first:pl-5 last:pr-5 ${c.className ?? ''}`}>
                <span className={c.srOnly ? 'sr-only' : ''}>{c.label}</span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export const Tr = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
  <tr onClick={onClick} className={`border-t border-adm-line-soft ${onClick ? 'cursor-pointer hover:bg-adm-subtle/60' : ''}`}>
    {children}
  </tr>
);

export const Td = ({ children, className = '', stop }: { children?: ReactNode; className?: string; stop?: boolean }) => (
  <td onClick={stop ? (e) => e.stopPropagation() : undefined} className={`px-3 py-3.5 align-middle text-adm-text first:pl-5 last:pr-5 ${className}`}>
    {children}
  </td>
);

/* ── Empty, loading ──────────────────────────────────── */

export const EmptyState = ({ title, action }: { title: string; action?: ReactNode; icon?: ReactNode }) => (
  <div className="adm-panel px-6 py-12 text-center">
    <p className="adm-head text-[17px] text-adm-strong">{title}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/*
 * Loading = skeletons (LinkedIn-style): grey shapes in the layout of what is
 * coming, with a soft shimmer, so the page keeps its shape while data loads.
 */

type Head = Parameters<typeof Table>[0]['head'];
const times = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Varying widths so the rows don't look like a barcode. */
const W = ['w-3/4', 'w-1/2', 'w-2/3', 'w-5/12', 'w-3/5', 'w-1/3'];

/** A table with its real header and grey rows; hidden columns stay hidden at the same breakpoints. */
/** `main` is the wide column (the one with a name and a second line). */
export const TableSkeleton = ({ head, rows = 6, label = 'Loading', main = 0 }: { head: Head; rows?: number; label?: string; main?: number }) => (
  <SkeletonGroup label={label}>
    <Table head={head}>
      {times(rows).map((r) => (
        <Tr key={r}>
          {head.map((h, c) => {
            const cls = typeof h === 'string' ? '' : (h.className ?? '').replace(/text-right/, '');
            return (
              <Td key={c} className={c === main ? `w-full max-w-0 ${cls}` : cls}>
                {c === main ? (
                  <span className="block space-y-2">
                    <Skel className={`h-3.5 ${W[r % W.length]}`} />
                    <Skel className={`h-3 ${W[(r + 2) % W.length]} max-w-40`} />
                  </span>
                ) : (
                  <Skel className={`h-3.5 ${c === head.length - 1 ? 'ml-auto w-12' : 'w-20'}`} />
                )}
              </Td>
            );
          })}
        </Tr>
      ))}
    </Table>
  </SkeletonGroup>
);

/** Generic block (any screen without a more specific skeleton). */
export const Loading = ({ label = 'Loading' }: { label?: string }) => (
  <SkeletonGroup label={label.replace(/…$/, '')} className="adm-panel space-y-4 px-5 py-5">
    <Skel className="h-4 w-1/3" />
    {times(4).map((i) => (
      <div key={i} className="flex items-center gap-4 border-t border-adm-line-soft pt-4">
        <Skel className="h-9 w-9 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skel className={`h-3.5 ${W[i % W.length]}`} />
          <Skel className={`h-3 ${W[(i + 3) % W.length]}`} />
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

/** A form page (review, wizards): a step bar, then labelled fields. */
export const FormSkeleton = ({ fields = 5, aside = true }: { fields?: number; aside?: boolean }) => (
  <SkeletonGroup label="Loading" className={`grid items-start gap-6 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_320px]' : ''}`}>
    <div className="adm-panel space-y-6 px-5 py-6 sm:px-6">
      <div className="flex gap-3">
        {times(3).map((i) => (
          <Skel key={i} className="h-7 w-28" />
        ))}
      </div>
      {times(fields).map((i) => (
        <div key={i} className="space-y-2">
          <Skel className="h-3 w-24" />
          <Skel className={`${i === fields - 1 ? 'h-28' : 'h-10'} w-full`} />
        </div>
      ))}
    </div>
    {aside && (
      <div className="adm-panel space-y-3 px-5 py-5">
        <Skel className="h-4 w-1/2" />
        {times(4).map((i) => (
          <div key={i} className="flex justify-between gap-3 border-t border-adm-line-soft pt-3">
            <Skel className="h-3 w-20" />
            <Skel className={`h-3 ${W[i % W.length]} max-w-32`} />
          </div>
        ))}
      </div>
    )}
  </SkeletonGroup>
);

/** Search results: a few hits, each a section tag, a title and a snippet. */
export const ResultsSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <SkeletonGroup label="Searching" className="adm-panel divide-y divide-adm-line-soft">
    {times(rows).map((i) => (
      <div key={i} className="space-y-2.5 px-5 py-4">
        <Skel className="h-3 w-16" />
        <Skel className={`h-4 ${W[i % W.length]}`} />
        <Skel className="h-3 w-11/12" />
      </div>
    ))}
  </SkeletonGroup>
);

/** The dashboard's layout: four figures, the attention list, the calendar. */
export const DashboardSkeleton = () => (
  <SkeletonGroup label="Loading the dashboard" className="space-y-10">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {times(4).map((i) => (
        <div
          key={i}
          className={`flex flex-col rounded-[6px] border border-adm-line bg-adm-panel px-4 py-4 sm:px-5 ${i === 0 ? 'col-span-2 sm:col-span-3 xl:col-span-1' : ''} ${i === 3 ? 'col-span-2 sm:col-span-1' : ''}`}
        >
          <Skel className="h-3 w-28" />
          <Skel className="mt-3 h-8 w-24 sm:h-9" />
          <Skel className="mt-3 h-3 w-32" />
          <span className="mt-3 border-t border-adm-line pt-2.5">
            <Skel className="h-3 w-36" />
          </span>
        </div>
      ))}
    </div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <Skel className="mb-3 h-4 w-40" />
        <div className="adm-panel">
          <div className="flex justify-between border-b border-adm-line px-5 py-4">
            <Skel className="h-4 w-32" />
            <Skel className="h-3 w-14" />
          </div>
          <ul className="px-5 py-2">
            {times(4).map((i) => (
              <li key={i} className="grid grid-cols-[2.75rem_1fr_auto] items-start gap-x-3 border-b border-adm-line-soft py-4 last:border-0 sm:grid-cols-[3rem_1fr_auto]">
                <Skel className="h-7 w-7" />
                <span className="space-y-2">
                  <Skel className={`h-4 ${W[i % W.length]} max-w-64`} />
                  <Skel className="h-3 w-full" />
                  <Skel className="h-3 w-2/3" />
                </span>
                <Skel className="h-3 w-10 self-center" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div>
        <Skel className="mb-3 h-4 w-24" />
        <div className="space-y-4">
          <div className="adm-panel">
            <div className="flex justify-between border-b border-adm-line px-5 py-4">
              <Skel className="h-4 w-24" />
              <Skel className="h-3 w-16" />
            </div>
            <div className="space-y-2.5 px-5 py-4">
              <Skel className="h-3 w-32" />
              <Skel className="h-5 w-11/12" />
              <Skel className="h-3 w-3/4" />
              <Skel className="mt-4 h-1.5 w-full rounded-full!" />
              <Skel className="h-3 w-40" />
            </div>
          </div>
          <div className="adm-panel">
            <div className="flex justify-between border-b border-adm-line px-5 py-4">
              <Skel className="h-4 w-24" />
              <Skel className="h-3 w-16" />
            </div>
            <ul className="px-5 py-1.5">
              {times(4).map((i) => (
                <li key={i} className="grid grid-cols-[3.75rem_1fr] gap-2 border-b border-adm-line-soft py-3 last:border-0">
                  <Skel className="h-3.5 w-10" />
                  <Skel className={`h-3.5 ${W[(i + 1) % W.length]}`} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </SkeletonGroup>
);

/** Small "01" row numbers for registers. */
export const Numeral = ({ n, className = '' }: { n: number; className?: string }) => (
  <span aria-hidden className={`adm-num shrink-0 text-adm-faint ${className}`}>{String(n).padStart(2, '0')}</span>
);

/** Widget kept as an alias of Section (dashboard). */
export const Widget = ({ title, link, children, className = '' }: { icon?: ReactNode; title: string; link?: { to: string; label: string }; children: ReactNode; className?: string }) => (
  <Section title={title} className={className} aside={link ? <TextLink to={link.to}>{link.label}</TextLink> : undefined}>
    {children}
  </Section>
);

/* ── Wizard: steps, sections, review, action bar ─────── */

export const Stepper = ({ steps, current, reached, onGo }: { steps: { label: string; hint: string }[]; current: number; reached: number; onGo: (i: number) => void }) => (
  <nav aria-label="Progress" className="adm-panel px-5">
    <ol className="no-scrollbar flex gap-6 overflow-x-auto">
      {steps.map((s, i) => {
        const clickable = i <= reached && i !== current;
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={s.label} className="shrink-0">
            <button
              type="button"
              disabled={!clickable}
              aria-current={i === current ? 'step' : undefined}
              onClick={() => clickable && onGo(i)}
              className={`-mb-px border-b-2 py-2.5 text-sm enabled:cursor-pointer ${
                state === 'current' ? 'border-adm-strong font-medium text-adm-strong' : state === 'done' ? 'border-transparent text-adm-text enabled:hover:text-adm-strong' : 'border-transparent text-adm-faint'
              }`}
            >
              <span className="adm-num mr-1.5 text-[12px]">{i + 1}.</span>
              {s.label}
              {state === 'done' && <span className="ml-1.5 text-adm-success-text">✓</span>}
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);

/** A form block: title on the left, fields on the right, rule above. */
export const FormSection = ({ title, hint, children }: { n?: number; title: string; hint?: string; children: ReactNode }) => (
  <section className="adm-panel">
    <div className="border-b border-adm-line px-5 py-3.5">
      <h3 className="text-[16px] text-adm-strong">{title}</h3>
      {hint && <p className="mt-0.5 text-[13px] text-adm-muted">{hint}</p>}
    </div>
    <div className="grid max-w-4xl gap-5 px-5 py-5 sm:grid-cols-2">{children}</div>
  </section>
);

export const StepIntro = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h2 className="text-[22px] text-adm-strong">{title}</h2>
    <p className="mt-1 text-sm text-adm-muted">{children}</p>
  </div>
);

export const ReviewRow = ({ label, value, onEdit }: { label: string; value: ReactNode; onEdit: () => void }) => (
  <div className="flex flex-wrap items-start gap-x-4 gap-y-1 border-b border-adm-line py-3 last:border-0">
    <span className="adm-sigma w-full pt-0.5 sm:w-[140px] sm:shrink-0">{label}</span>
    <div className="min-w-0 flex-1 text-sm break-words whitespace-pre-line text-adm-text">{value}</div>
    <TextAction onClick={onEdit} tone="link" label={`Edit ${label.toLowerCase()}`}>
      Edit
    </TextAction>
  </div>
);

export const WizardBar = ({ step, total, onBack, children, busy }: { step: number; total: number; onBack: () => void; children: ReactNode; busy?: boolean }) => (
  <div className="adm-panel sticky bottom-3 z-10 flex items-center justify-between gap-3 px-5 py-3 shadow-[var(--adm-shadow-pop)]">
    <Btn variant="tertiary" disabled={step === 0 || busy} onClick={onBack}>
      Back
    </Btn>
    <span className="adm-num hidden text-[12px] text-adm-muted sm:block">
      Step {step + 1} of {total}
    </span>
    {children}
  </div>
);

/* ── Dialogs ─────────────────────────────────────────── */

const useScrollLock = (open: boolean, onClose: () => void) => {
  const lenis = useLenis();
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, lenis]);
};

/** Form / detail dialog: title bar, scrolling body, footer. */
export const Modal = ({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) => {
  useScrollLock(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="m" className="admin-ui fixed inset-0 z-[90] flex items-end justify-center !bg-transparent sm:items-center sm:p-6" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div className="absolute inset-0 bg-[#151514]/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal
            aria-label={title}
            data-lenis-prevent
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className={`relative flex max-h-[92svh] w-full flex-col overflow-hidden border border-adm-line-strong bg-adm-panel shadow-[var(--adm-shadow-pop)] sm:rounded-[3px] ${wide ? 'sm:max-w-3xl' : 'sm:max-w-xl'}`}
          >
            <div className="flex items-center justify-between gap-4 border-b border-adm-line px-6 py-3.5">
              <h2 className="text-lg text-adm-strong">{title}</h2>
              <IconBtn label="Close" onClick={onClose}>
                <X className="h-4 w-4" />
              </IconBtn>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex flex-col-reverse gap-2 border-t border-adm-line px-6 py-3.5 sm:flex-row sm:justify-end">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/** Confirmation dialog: a sentence and two buttons. */
export const Confirm = ({ open, onClose, title, children, confirmLabel, onConfirm, busy, error }: { open: boolean; onClose: () => void; title: string; children: ReactNode; confirmLabel: string; onConfirm: () => void; busy?: boolean; error?: string | null }) => {
  useScrollLock(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="c" className="admin-ui fixed inset-0 z-[95] grid place-items-center !bg-transparent p-5" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <motion.div className="absolute inset-0 bg-[#151514]/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !busy && onClose()} />
          <motion.div role="alertdialog" aria-modal aria-label={title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="relative w-full max-w-[420px] border border-adm-line-strong bg-adm-panel p-6 shadow-[var(--adm-shadow-pop)] sm:rounded-[3px]">
            <h2 className="text-lg text-adm-strong">{title}</h2>
            <div className="mt-2 text-sm text-adm-text">
              {children}
              {error && <p className="mt-2 text-[13px] text-adm-danger-text">{error}</p>}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Btn variant="tertiary" disabled={busy} onClick={onClose}>
                Cancel
              </Btn>
              <Btn variant="danger" loading={busy} onClick={onConfirm}>
                {confirmLabel}
              </Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/** Label / value list used in detail blocks. */
export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="text-sm">
    {rows.map(([k, v]) => (
      <div key={k} className="grid grid-cols-1 gap-1 border-b border-adm-line py-2.5 last:border-0 sm:grid-cols-[150px_1fr] sm:gap-4">
        <dt className="adm-sigma pt-0.5">{k}</dt>
        <dd className="min-w-0 break-words text-adm-text">{v}</dd>
      </div>
    ))}
  </dl>
);

/** Light / Dark / Device switch for the admin's colours. */
export const ThemeSwitch = ({ value, onChange }: { value: 'light' | 'dark' | 'system'; onChange: (v: 'light' | 'dark' | 'system') => void }) => {
  const options = [
    { id: 'light' as const, label: 'Light', icon: <Sun className="h-3.5 w-3.5" aria-hidden /> },
    { id: 'dark' as const, label: 'Dark', icon: <Moon className="h-3.5 w-3.5" aria-hidden /> },
    { id: 'system' as const, label: 'Device', icon: <Monitor className="h-3.5 w-3.5" aria-hidden /> },
  ];
  return (
    <div role="radiogroup" aria-label="Colour theme" className="grid grid-cols-3 gap-0.5 rounded-lg border border-adm-line bg-adm-subtle p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          title={o.id === 'system' ? 'Follow this device’s light or dark setting' : `${o.label} colours`}
          onClick={() => onChange(o.id)}
          className={`flex h-7 items-center justify-center gap-1.5 rounded-md text-[12px] transition-colors ${
            value === o.id ? 'bg-adm-panel font-medium text-adm-strong shadow-[0_1px_2px_rgba(0,0,0,0.12)]' : 'text-adm-muted hover:text-adm-strong'
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
};

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, CircleX, Clock, MoreHorizontal, Search, X } from 'lucide-react';

/*
 * A clean data table for the admin (Members, Events): a card holding the
 * tabs, a toolbar (search, filter, sort, columns), the table with sortable
 * headings, status pills and row actions (one or two buttons and a "⋯" menu),
 * and a footer with the count and numbered pages.
 */

/* ── Card ─────────────────────────────────────────────── */

export const DataCard = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-xl border border-adm-line bg-adm-panel shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>{children}</div>
);

/** The row of controls at the top of the card. */
export const Toolbar = ({ left, right }: { left: ReactNode; right?: ReactNode }) => (
  <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
    <div className="flex flex-1 items-center gap-2">{left}</div>
    {right && <div className="flex items-center gap-2">{right}</div>}
  </div>
);

export const SearchField = ({ value, onChange, placeholder, className = 'min-w-0 flex-1 sm:w-80 sm:flex-none' }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) => (
  <label className={`relative ${className}`}>
    <span className="sr-only">{placeholder}</span>
    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-adm-faint" aria-hidden />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-9 w-full rounded-lg border border-adm-line-strong bg-adm-panel pr-8 pl-9 text-[13px] text-adm-strong placeholder:text-adm-faint focus:border-adm-accent focus:shadow-[0_0_0_1px_var(--adm-accent)] focus:outline-none!"
    />
    {value && (
      <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute top-1/2 right-2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-adm-muted hover:text-adm-strong">
        <X className="h-3.5 w-3.5" />
      </button>
    )}
  </label>
);

/* ── Menus (rendered on top of everything, so a table never clips them) ── */

export interface MenuItem {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  to?: string;
  /** Opens in a new tab (e.g. the public page). */
  external?: boolean;
  tone?: 'danger' | 'default';
  disabled?: boolean;
  /** Shown under the label, small. */
  hint?: string;
  /** For a choice list: the chosen one shows a tick. */
  checked?: boolean;
}

const usePopover = () => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean; host: Element | null }>({ top: 0, left: 0, up: false, host: null });
  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    // Rendered inside the admin root, where the admin colours are defined.
    const host = button.current?.closest('.admin-ui') ?? document.body;
    const width = panel.current?.offsetWidth ?? 240;
    const height = panel.current?.offsetHeight ?? 200;
    const up = r.bottom + height + 8 > window.innerHeight && r.top > height + 8;
    setPos({ top: up ? r.top - height - 6 : r.bottom + 6, left: Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8)), up, host });
  };
  useLayoutEffect(() => {
    if (open) place();
  }, [open]);
  // Measure again once the panel sits in the admin root, with its real size.
  useLayoutEffect(() => {
    if (open && pos.host) place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos.host]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return;
      if (e.type === 'mousedown' && (panel.current?.contains(e.target as Node) || button.current?.contains(e.target as Node))) return;
      setOpen(false);
      if (e.type === 'keydown') button.current?.focus();
    };
    const reflow = () => place();
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    window.addEventListener('scroll', reflow, true);
    window.addEventListener('resize', reflow);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
      window.removeEventListener('scroll', reflow, true);
      window.removeEventListener('resize', reflow);
    };
  }, [open]);
  return { open, setOpen, button, panel, pos };
};

const MenuPanel = ({ id, items, title, onDone, panel, pos }: { id: string; items: MenuItem[]; title?: string; onDone: () => void; panel: React.RefObject<HTMLDivElement | null>; pos: { top: number; left: number; host: Element | null } }) =>
  createPortal(
    <div
      ref={panel}
      id={id}
      role="menu"
      style={{ top: pos.top, left: pos.left, visibility: pos.host ? 'visible' : 'hidden' }}
      className="fixed z-[60] min-w-[220px] max-w-[300px] rounded-lg border border-adm-line bg-adm-panel py-1.5 text-[13px] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
    >
      {title && <p className="px-3 pt-1 pb-1.5 text-[11px] font-medium tracking-wide text-adm-faint uppercase">{title}</p>}
      {items.map((it, i) => {
        const cls = `flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
          it.tone === 'danger' ? 'text-adm-danger-text hover:bg-adm-danger-soft' : 'text-adm-text hover:bg-adm-subtle'
        }`;
        const body = (
          <>
            <span className="mt-px w-4 shrink-0 text-current [&_svg]:h-4 [&_svg]:w-4">{it.checked !== undefined ? it.checked && <Check /> : it.icon}</span>
            <span className="min-w-0 flex-1">
              <span className={`block ${it.checked ? 'font-medium text-adm-strong' : ''}`}>{it.label}</span>
              {it.hint && <span className="mt-0.5 block text-[12px] leading-snug text-adm-muted">{it.hint}</span>}
            </span>
          </>
        );
        if (it.to)
          return it.external ? (
            <a key={i} role="menuitem" href={it.to} target="_blank" rel="noreferrer" className={cls} onClick={onDone}>
              {body}
            </a>
          ) : (
            <Link key={i} role="menuitem" to={it.to} className={cls} onClick={onDone}>
              {body}
            </Link>
          );
        return (
          <button
            key={i}
            type="button"
            role={it.checked !== undefined ? 'menuitemradio' : 'menuitem'}
            aria-checked={it.checked}
            disabled={it.disabled}
            className={cls}
            onClick={() => {
              onDone();
              it.onClick?.();
            }}
          >
            {body}
          </button>
        );
      })}
    </div>,
    pos.host ?? document.body,
  );

/** A toolbar button that opens a list: "Sort by: Name ▾", "Filter", "Columns". */
export const DropdownButton = ({
  icon,
  label,
  value,
  items,
  title,
  badge,
  keepOpen,
  className = '',
  labelClassName = '',
}: {
  icon?: ReactNode;
  /** Empty: only the value shows ("All statuses ▾"). */
  label: string;
  value?: string;
  items: MenuItem[];
  title?: string;
  badge?: number;
  keepOpen?: boolean;
  className?: string;
  /** e.g. hide "Sort by:" on phones, keeping only the value. */
  labelClassName?: string;
}) => {
  const id = useId();
  const { open, setOpen, button, panel, pos } = usePopover();
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={[label || title, value].filter(Boolean).join(' ')}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors ${open ? 'border-adm-muted bg-adm-subtle' : 'border-adm-line-strong bg-adm-panel hover:bg-adm-subtle'} ${className}`}
      >
        {icon && <span className="text-adm-muted [&_svg]:h-4 [&_svg]:w-4">{icon}</span>}
        {label && <span className={`font-medium text-adm-strong ${labelClassName}`}>{label}</span>}
        {value && <span className={label ? 'text-adm-muted' : 'font-medium text-adm-strong'}>{value}</span>}
        {badge ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-adm-strong px-1.5 text-[11px] font-medium text-adm-on-primary">{badge}</span> : null}
        <ChevronDown className={`h-3.5 w-3.5 text-adm-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && <MenuPanel id={id} items={items} title={title} onDone={() => !keepOpen && setOpen(false)} panel={panel} pos={pos} />}
    </>
  );
};

/** The "⋯" at the end of a row: the actions that don't need their own button. */
export const RowMenu = ({ label, items, variant = 'row' }: { label: string; items: MenuItem[]; /** card: a white square button that sits on a photo. */ variant?: 'row' | 'card' }) => {
  const id = useId();
  const { open, setOpen, button, panel, pos } = usePopover();
  if (items.length === 0) return <span className="inline-block h-8 w-8" aria-hidden />;
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        title="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={
          variant === 'card'
            ? `grid h-8 w-8 place-items-center rounded-lg border border-adm-line bg-adm-panel text-adm-strong shadow-sm transition-colors hover:bg-adm-subtle ${open ? 'bg-adm-subtle' : ''}`
            : `grid h-8 w-8 place-items-center rounded-full border transition-colors ${open ? 'border-adm-line-strong bg-adm-subtle text-adm-strong' : 'border-transparent text-adm-muted hover:border-adm-line hover:bg-adm-subtle hover:text-adm-strong'}`
        }
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && <MenuPanel id={id} items={items} onDone={() => setOpen(false)} panel={panel} pos={pos} />}
    </>
  );
};

/** A small outlined row button with an icon ("View", "Remind", "Manage"). */
export const RowButton = ({ icon, children, onClick, to, label, disabled, tone = 'default' }: { icon: ReactNode; children: ReactNode; onClick?: () => void; to?: string; label?: string; disabled?: boolean; tone?: 'default' | 'primary' }) => {
  const cls = `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:h-3.5 [&_svg]:w-3.5 ${
    tone === 'primary' ? 'border-adm-primary-line bg-adm-primary-soft text-adm-primary-text hover:bg-adm-primary-soft/70' : 'border-adm-line-strong bg-adm-panel text-adm-text hover:bg-adm-subtle hover:text-adm-strong'
  }`;
  return to ? (
    <Link to={to} aria-label={label} className={cls} onClick={(e) => e.stopPropagation()}>
      {icon}
      {children}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className={cls}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      {icon}
      {children}
    </button>
  );
};

/* ── Table ────────────────────────────────────────────── */

export interface Column {
  id: string;
  label: string;
  className?: string;
  /** Sort values for this column: [ascending, descending]. Clicking cycles between them. */
  sort?: [string, string];
  srOnly?: boolean;
}

/** A checkbox in the admin's style (selection column). */
export const Tick = ({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: (v: boolean) => void; label: string }) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate && !checked);
  }, [indeterminate, checked]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 cursor-pointer rounded border-adm-line-strong accent-[var(--adm-strong)]"
    />
  );
};

export const DataTable = ({
  columns,
  sort,
  onSort,
  select,
  children,
  busy,
}: {
  columns: Column[];
  sort?: string | null;
  onSort?: (s: string) => void;
  /** Selection column: whether every row on the page is ticked, some are, and how to tick them all. */
  select?: { all: boolean; some: boolean; onAll: (v: boolean) => void };
  children: ReactNode;
  busy?: boolean;
}) => (
  <div aria-busy={busy} className={`overflow-x-auto border-y border-adm-line transition-opacity ${busy ? 'opacity-60' : ''}`}>
    <table className="w-full border-collapse text-left text-[13px] [&_td:not(:first-child)]:whitespace-nowrap">
      <thead>
        <tr className="bg-adm-subtle/70">
          {select && (
            <th scope="col" className="w-10 py-3 pr-1 pl-4 sm:pl-5">
              <Tick checked={select.all} indeterminate={select.some} onChange={select.onAll} label="Select every row on this page" />
            </th>
          )}
          {columns.map((c) => {
            const on = c.sort && (sort === c.sort[0] || sort === c.sort[1]);
            // A column with one order (both values the same) always shows the up arrow.
            const desc = on && c.sort![0] !== c.sort![1] && sort === c.sort![1];
            return (
              <th key={c.id} scope="col" aria-sort={on ? (desc ? 'descending' : 'ascending') : undefined} className={`px-3 py-3 text-[12px] font-medium whitespace-nowrap text-adm-muted first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5 ${c.className ?? ''}`}>
                {c.sort && onSort ? (
                  <button type="button" onClick={() => onSort(on && !desc ? c.sort![1] : c.sort![0])} className={`inline-flex items-center gap-1.5 hover:text-adm-strong ${on ? 'text-adm-strong' : ''}`}>
                    {c.label}
                    {on ? desc ? <ArrowDown className="h-3.5 w-3.5" aria-hidden /> : <ArrowUp className="h-3.5 w-3.5" aria-hidden /> : <ArrowUpDown className="h-3.5 w-3.5 opacity-60" aria-hidden />}
                  </button>
                ) : (
                  <span className={c.srOnly ? 'sr-only' : ''}>{c.label}</span>
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className="[&>tr:first-child]:border-t-0">{children}</tbody>
    </table>
  </div>
);

export const Row = ({ children, onClick, selected }: { children: ReactNode; onClick?: () => void; selected?: boolean }) => (
  <tr onClick={onClick} className={`border-t border-adm-line-soft transition-colors ${selected ? 'bg-adm-primary-soft/50' : onClick ? 'cursor-pointer hover:bg-adm-subtle/60' : 'hover:bg-adm-subtle/40'}`}>
    {children}
  </tr>
);

export const Cell = ({ children, className = '', stop }: { children?: ReactNode; className?: string; stop?: boolean }) => (
  <td onClick={stop ? (e) => e.stopPropagation() : undefined} className={`px-3 py-3 align-middle text-adm-text first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5 ${className}`}>
    {children}
  </td>
);

/* ── Bits inside rows ─────────────────────────────────── */

const AVATAR = [
  'bg-[#E8EEFF] text-[#2645F5] dark:bg-[#2645F5]/20 dark:text-[#A9B8FF]',
  'bg-[#FFF4D6] text-[#8A5A00] dark:bg-[#E8A400]/18 dark:text-[#F2C766]',
  'bg-[#E3F6EC] text-[#0B7A3E] dark:bg-[#0B7A3E]/25 dark:text-[#7FD8A6]',
  'bg-[#FDE8E4] text-[#B42318] dark:bg-[#B42318]/25 dark:text-[#F5A097]',
  'bg-[#EFE8FF] text-[#5B3CC4] dark:bg-[#5B3CC4]/25 dark:text-[#C4B3FF]',
  'bg-[#E4F4F8] text-[#0E6E85] dark:bg-[#0E6E85]/30 dark:text-[#86D3E6]',
];

/** Initials in a coloured circle (the colour follows the name), or a picture. */
export const Avatar = ({ name, src, square }: { name: string; src?: string | null; square?: boolean }) => {
  const initials =
    name
      .split(/\s+/)
      .filter((w) => /[A-Za-z0-9]/.test(w[0] ?? ''))
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join('') || '•';
  const tone = AVATAR[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR.length];
  const shape = square ? 'h-10 w-14 rounded-md' : 'h-9 w-9 rounded-full';
  return src ? (
    <img src={src} alt="" loading="lazy" className={`${shape} shrink-0 object-cover ring-1 ring-adm-line`} />
  ) : (
    <span aria-hidden className={`${shape} grid shrink-0 place-items-center text-[12px] font-semibold ${tone}`}>
      {initials}
    </span>
  );
};

export type PillTone = 'success' | 'danger' | 'warning' | 'info' | 'neutral';
const PILL: Record<PillTone, string> = {
  success: 'bg-adm-success-soft text-adm-success-text',
  danger: 'bg-adm-danger-soft text-adm-danger-text',
  warning: 'bg-adm-warning-soft text-adm-warning-text',
  info: 'bg-adm-primary-soft text-adm-primary-text',
  neutral: 'bg-adm-subtle text-adm-muted',
};
const PILL_ICON: Record<PillTone, ReactNode> = {
  success: <CircleCheck />,
  danger: <CircleX />,
  warning: <Clock />,
  info: <CircleAlert />,
  neutral: <CircleAlert />,
};

/** A status in a soft coloured pill with its icon ("Active ✓", "Expired ✕"). */
export const StatusPill = ({ tone, children, icon }: { tone: PillTone; children: ReactNode; icon?: ReactNode }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium whitespace-nowrap [&_svg]:h-3.5 [&_svg]:w-3.5 ${PILL[tone]}`}>
    {children}
    {icon ?? PILL_ICON[tone]}
  </span>
);

/* ── Footer ───────────────────────────────────────────── */

/** Pages to show: first, last, the current one and its neighbours, with gaps. */
const pageList = (page: number, count: number): (number | '…')[] => {
  const want = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...want].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1]! > 1 ? ['…' as const, p] : [p]));
};

/** "Showing 1–10 of 23 members" and numbered pages. */
export const Pager = ({ page, pageCount, total, pageSize, noun, onChange, busy }: { page: number; pageCount: number; total: number; pageSize: number; noun: [string, string]; onChange: (p: number) => void; busy?: boolean }) => {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = 'grid h-8 min-w-8 place-items-center rounded-md border px-2 text-[13px] adm-num transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-[13px] text-adm-muted" aria-live="polite">
        {total === 0 ? (
          `No ${noun[1]}`
        ) : (
          <>
            Showing <span className="adm-num font-medium text-adm-strong">{from}–{to}</span> of <span className="adm-num font-medium text-adm-strong">{total}</span> {total === 1 ? noun[0] : noun[1]}
            <span className="text-adm-faint"> · {pageSize} per page</span>
          </>
        )}
      </p>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1">
          <button type="button" className={`${btn} border-adm-line text-adm-text hover:bg-adm-subtle`} onClick={() => onChange(page - 1)} disabled={page <= 1 || busy} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pageList(page, pageCount).map((p, i) =>
            p === '…' ? (
              <span key={`gap-${i}`} className="px-1 text-adm-faint">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onChange(p)}
                disabled={busy}
                className={`${btn} ${p === page ? 'border-adm-strong bg-adm-strong text-adm-on-primary' : 'border-adm-line text-adm-text hover:bg-adm-subtle'}`}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={`${btn} border-adm-line text-adm-text hover:bg-adm-subtle`} onClick={() => onChange(page + 1)} disabled={page >= pageCount || busy} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

/** Shown above the table while rows are ticked. */
export const SelectionBar = ({ count, noun, children, onClear }: { count: number; noun: [string, string]; children: ReactNode; onClear: () => void }) => (
  <div className="flex flex-wrap items-center gap-3 border-t border-adm-line bg-adm-primary-soft/60 px-4 py-2.5 text-[13px] sm:px-5">
    <span className="font-medium text-adm-strong">
      {count} {count === 1 ? noun[0] : noun[1]} selected
    </span>
    <span className="flex flex-wrap items-center gap-2">{children}</span>
    <button type="button" onClick={onClear} className="ml-auto text-adm-muted underline underline-offset-2 hover:text-adm-strong">
      Clear selection
    </button>
  </div>
);

/** A table's empty state, inside the card. */
export const EmptyRows = ({ title, action }: { title: string; action?: ReactNode }) => (
  <div className="border-t border-adm-line px-6 py-14 text-center">
    <p className="adm-head text-[15px] text-adm-strong">{title}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/** The tabs at the top of the card, each with its count in a small chip. */
export const CardTabs = <T extends string>({ items, value, onChange, label }: { items: { id: T; label: string; count?: number | null; hint?: string }[]; value: T; onChange: (v: T) => void; label: string }) => (
  <div role="tablist" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-adm-line px-3 pt-2 sm:px-4">
    {items.map((t) => {
      const on = t.id === value;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={on}
          title={t.hint}
          onClick={() => onChange(t.id)}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-2.5 pt-2 pb-3 text-[13px] transition-colors ${on ? 'border-adm-strong font-medium text-adm-strong' : 'border-transparent text-adm-muted hover:text-adm-strong'}`}
        >
          {t.label}
          {t.count === null ? (
            <span className="inline-block h-[18px] w-6 animate-pulse rounded-full bg-adm-subtle" aria-hidden />
          ) : (
            t.count !== undefined && <span className={`adm-num rounded-full px-1.5 py-px text-[11px] font-medium ${on ? 'bg-adm-strong text-adm-on-primary' : 'bg-adm-subtle text-adm-muted'}`}>{t.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

/** Placeholder rows while the first page loads. */
export const SkeletonRows = ({ cols, rows = 6 }: { cols: number; rows?: number }) => (
  <div className="border-t border-adm-line" aria-busy aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex items-center gap-4 border-b border-adm-line-soft px-5 py-3.5 last:border-0">
        <span className="h-9 w-9 animate-pulse rounded-full bg-adm-subtle" />
        <span className="h-3 w-48 animate-pulse rounded bg-adm-subtle" />
        {Array.from({ length: Math.max(0, cols - 2) }, (_, j) => (
          <span key={j} className="hidden h-3 w-24 animate-pulse rounded bg-adm-subtle md:block" />
        ))}
      </div>
    ))}
  </div>
);

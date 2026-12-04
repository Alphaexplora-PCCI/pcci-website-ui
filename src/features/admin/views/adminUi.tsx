/**
 * Presentational building blocks for the admin panel (admin feature only).
 * Calm tool UI on the same tokens as the public site: ruled lists instead
 * of card grids, no icon tiles, no gradients.
 */
import { Loader2, Search } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export const AdminPage = ({ title, intro, actions, back, children }: { title: string; intro?: ReactNode; actions?: ReactNode; back?: ReactNode; children: ReactNode }) => (
  <div className="mx-auto w-full max-w-[1180px] px-5 pt-8 pb-24 sm:px-8 lg:pt-12">
    {back}
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-[-0.03em] text-night sm:text-[40px]">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-[15px] text-slate">{intro}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
    <div className="mt-8">{children}</div>
  </div>
);

type BtnTone = 'primary' | 'gold' | 'ghost' | 'danger' | 'quiet';
const BTN: Record<BtnTone, string> = {
  primary: 'bg-night text-white hover:bg-cobalt',
  gold: 'bg-gold-400 text-night hover:bg-night hover:text-white',
  ghost: 'border border-night/15 bg-white text-night hover:border-night',
  danger: 'border border-maroon-700/25 bg-white text-maroon-700 hover:bg-maroon-700 hover:text-white',
  quiet: 'text-cobalt hover:text-night',
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: BtnTone;
  busy?: boolean;
  size?: 'sm' | 'md';
}

export const Btn = ({ tone = 'primary', busy, size = 'md', className = '', children, disabled, type = 'button', ...rest }: BtnProps) => (
  <button
    type={type}
    disabled={disabled || busy}
    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
      tone === 'quiet' ? 'h-auto px-0' : size === 'sm' ? 'h-9 px-4 text-sm' : 'h-11 px-5 text-[15px]'
    } ${BTN[tone]} ${className}`}
    {...rest}
  >
    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
    {children}
  </button>
);

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export const Tabs = <T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string }) => (
  <div role="tablist" aria-label={label} className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0">
    {items.map((t) => {
      const active = t.id === value;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.id)}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 py-3 text-[15px] font-semibold transition-colors ${active ? 'border-coral text-night' : 'border-transparent text-slate hover:text-night'}`}
        >
          {t.label}
          {t.count !== undefined && <span className={`tabular-nums text-sm ${active ? 'text-coral' : 'text-slate/70'}`}>{t.count}</span>}
        </button>
      );
    })}
  </div>
);

export const SearchField = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => (
  <label className="relative block w-full sm:max-w-xs">
    <span className="sr-only">{placeholder}</span>
    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate" />
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field-input !py-2.5 pl-10" />
  </label>
);

export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{children}</div>
);

/** A ruled list: rows split by thin lines, no boxes. */
export const RuledList = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <ul className={`divide-y divide-line border-y border-line ${className}`}>{children}</ul>
);

export const Field = ({ label, error, hint, children, className = '' }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
    {error ? (
      <p className="mt-1.5 text-sm text-maroon-700" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p className="mt-1.5 text-xs text-slate">{hint}</p>
    ) : null}
  </div>
);

export const Blank = ({ title, body }: { title: string; body?: string }) => (
  <div className="border-y border-line py-14 text-center">
    <p className="font-display text-xl font-bold text-night">{title}</p>
    {body && <p className="mx-auto mt-1 max-w-md text-[15px] text-slate">{body}</p>}
  </div>
);

export const Loading = () => (
  <p className="flex items-center gap-2 border-y border-line py-10 text-sm text-slate" role="status">
    <Loader2 className="h-4 w-4 animate-spin text-cobalt" /> Loading…
  </p>
);

/** Label/value pairs on thin rules (detail drawers). */
export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="divide-y divide-line border-y border-line text-[15px]">
    {rows.map(([k, v]) => (
      <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 sm:grid-cols-[9rem_1fr]">
        <dt className="text-slate">{k}</dt>
        <dd className="min-w-0 break-words text-ink">{v}</dd>
      </div>
    ))}
  </dl>
);

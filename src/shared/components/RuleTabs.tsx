interface RuleTabsProps<T extends string> {
  label: string;
  options: { value: T; label: string; count?: number | null }[];
  value: T;
  onChange: (v: T) => void;
}

/** One-choice filter set as text on a rule; the chosen one is underlined (the register's tabs). */
export const RuleTabs = <T extends string>({ label, options, value, onChange }: RuleTabsProps<T>) => (
  <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
    <div role="radiogroup" aria-label={label} className="flex min-w-max gap-6 border-b border-night/15 sm:gap-8">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`-mb-px inline-flex items-baseline gap-1.5 border-b-2 pt-1 pb-3 text-[15px] font-semibold transition-colors ${
              on ? 'border-night text-night' : 'border-transparent text-slate hover:text-night'
            }`}
          >
            {o.label}
            {o.count !== null && o.count !== undefined && <span className={`text-xs tabular-nums ${on ? 'text-cobalt-deep' : 'text-slate/80'}`}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  </div>
);

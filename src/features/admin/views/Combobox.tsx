import { useId, useRef, useState } from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';

type Option = string | { value: string; label: string };

interface ComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  /** Lets the Secretariat add an entry that isn't listed (e.g. "category"). Omit for a fixed list. */
  addNoun?: string;
  /** Called with a new entry before it is chosen. */
  onAdd?: (name: string) => void;
  placeholder?: string;
  invalid?: boolean;
}

const valueOf = (o: Option) => (typeof o === 'string' ? o : o.value);
const labelOf = (o: Option) => (typeof o === 'string' ? o : o.label);
/** A new entry as the API accepts it: trimmed, no < or >, at most 60 characters. */
const clean = (s: string) => s.trim().replace(/[<>]/g, '').slice(0, 60);

/**
 * A dropdown you can type in: typing filters the list, a click or Enter
 * chooses. With `addNoun`, a name that isn't listed can be added; it is only
 * saved with the item, when the item is published.
 */
export const Combobox = ({ value, onChange, options, addNoun, onAdd, placeholder = 'Choose…', invalid }: ComboboxProps) => {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const current = options.find((o) => valueOf(o) === value);
  const shown = current ? labelOf(current) : value;
  const q = query.trim().toLowerCase();
  const matches = q ? options.filter((o) => labelOf(o).toLowerCase().includes(q)) : options;
  const name = clean(query);
  const exact = options.some((o) => labelOf(o).toLowerCase() === name.toLowerCase() || valueOf(o).toLowerCase() === name.toLowerCase());
  const canAdd = Boolean(addNoun && name && !exact);
  const count = matches.length + (canAdd ? 1 : 0);

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const choose = (v: string) => {
    onChange(v);
    close();
  };
  const add = () => {
    onAdd?.(name);
    choose(name);
  };
  const pick = (i: number) => (i < matches.length ? choose(valueOf(matches[i])) : canAdd ? add() : undefined);

  return (
    <div className="relative">
      <input
        ref={input}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && count ? `${id}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        value={open ? query : shown}
        placeholder={open ? shown || placeholder : placeholder}
        onFocus={() => {
          setOpen(true);
          setActive(Math.max(0, matches.findIndex((o) => valueOf(o) === value)));
        }}
        onBlur={close}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) return setOpen(true);
            setActive((i) => (count ? (i + (e.key === 'ArrowDown' ? 1 : -1) + count) % count : 0));
          } else if (e.key === 'Enter') {
            if (!open) return;
            e.preventDefault();
            pick(active);
            input.current?.blur();
          } else if (e.key === 'Escape') {
            close();
            input.current?.blur();
          }
        }}
        autoComplete="off"
        className="adm-input pr-9"
      />
      <ChevronDown className={`pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-adm-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          // Keep focus in the box while clicking an option.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-auto border border-adm-line-strong bg-adm-panel py-1 text-sm shadow-[var(--adm-shadow-pop)]"
        >
          {matches.map((o, i) => {
            const selected = valueOf(o) === value;
            return (
              <li
                key={valueOf(o)}
                id={`${id}-${i}`}
                role="option"
                aria-selected={selected}
                onClick={() => {
                  choose(valueOf(o));
                  input.current?.blur();
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 ${i === active ? 'bg-adm-subtle text-adm-strong' : 'text-adm-text'}`}
              >
                {labelOf(o)}
                {selected && <Check className="h-4 w-4 shrink-0 text-adm-strong" aria-hidden />}
              </li>
            );
          })}
          {canAdd && (
            <li
              id={`${id}-${matches.length}`}
              role="option"
              aria-selected={false}
              onClick={() => {
                add();
                input.current?.blur();
              }}
              onMouseEnter={() => setActive(matches.length)}
              className={`flex cursor-pointer items-center gap-2 border-t border-adm-line px-3 py-2 font-medium ${active === matches.length ? 'bg-adm-subtle text-adm-strong' : 'text-adm-primary-text'}`}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden />
              Add “{name}” as a new {addNoun}
            </li>
          )}
          {count === 0 && <li className="px-3 py-2 text-adm-muted">No matches.</li>}
        </ul>
      )}
    </div>
  );
};

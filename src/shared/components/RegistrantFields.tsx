import { motion } from 'motion/react';
import { AtSign, Phone, User } from 'lucide-react';
import type { RegistrantField } from '../models/types';
import type { RegistrantFormApi } from '../hooks/useRegistrantForm';

interface FieldDef {
  name: RegistrantField;
  label: string;
  placeholder: string;
  type: string;
  autoComplete: string;
  inputMode?: 'text' | 'tel' | 'email';
  icon: typeof User;
  half?: boolean;
}

const FIELDS: FieldDef[] = [
  { name: 'firstName', label: 'First name', placeholder: 'Juan', type: 'text', autoComplete: 'given-name', icon: User, half: true },
  { name: 'lastName', label: 'Last name', placeholder: 'Dela Cruz', type: 'text', autoComplete: 'family-name', icon: User, half: true },
  { name: 'contactNumber', label: 'Contact number', placeholder: '0917 123 4567', type: 'tel', autoComplete: 'tel', inputMode: 'tel', icon: Phone },
  { name: 'email', label: 'Email', placeholder: 'juan@yourbusiness.ph', type: 'email', autoComplete: 'email', inputMode: 'email', icon: AtSign },
];

interface RegistrantFieldsProps {
  form: RegistrantFormApi;
  idPrefix: string;
  dark?: boolean;
}

/**
 * The 4 registration fields — First name, Last name, Contact number, Email.
 * Presentational only; state lives in the feature ViewModel via useRegistrantForm.
 */
export const RegistrantFields = ({ form, idPrefix, dark = false }: RegistrantFieldsProps) => (
  <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
    {FIELDS.map((f, i) => {
      const id = `${idPrefix}-${f.name}`;
      const error = form.touched[f.name] ? form.errors[f.name] : undefined;
      const Icon = f.icon;
      return (
        <motion.div
          key={f.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.04 * i, duration: 0.3 }}
          className={f.half ? '' : 'sm:col-span-2'}
        >
          <label htmlFor={id} className={`mb-1.5 block text-sm font-semibold ${dark ? 'text-white/80' : 'text-ink'}`}>
            {f.label} <span className="text-maroon-700" aria-hidden>*</span>
          </label>
          <div className="relative">
            <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate/60" />
            <input
              id={id}
              name={f.name}
              type={f.type}
              inputMode={f.inputMode}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              value={form.values[f.name]}
              onChange={(e) => form.setField(f.name, e.target.value)}
              onBlur={() => form.blurField(f.name)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-err` : undefined}
              required
              className="field-input pl-11"
            />
          </div>
          {error && (
            <motion.p
              id={`${id}-err`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-1.5 text-sm font-medium ${dark ? 'text-[#ffb3bf]' : 'text-maroon-700'}`}
              role="alert"
            >
              {error}
            </motion.p>
          )}
        </motion.div>
      );
    })}
  </div>
);

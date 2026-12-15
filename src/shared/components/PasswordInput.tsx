import { useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** `admin`: the admin panel's colours (light and dark). */
  tone?: 'site' | 'admin';
};

/**
 * A password field with an eye button that shows or hides what was typed.
 * Takes the usual input props (value, onChange, autoComplete, aria-*).
 */
export const PasswordInput = ({ className = 'field-input', tone = 'site', ...props }: PasswordInputProps) => {
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={visible ? 'text' : 'password'} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        title={visible ? 'Hide password' : 'Show password'}
        className={`absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg transition-colors ${tone === 'admin' ? 'text-adm-muted hover:text-adm-strong focus-visible:text-adm-strong' : 'text-slate hover:text-navy-900 focus-visible:text-navy-900'}`}
      >
        {visible ? <EyeOff className="h-[18px] w-[18px]" aria-hidden /> : <Eye className="h-[18px] w-[18px]" aria-hidden />}
      </button>
    </span>
  );
};

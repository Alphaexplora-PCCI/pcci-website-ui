import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';

type Tone = 'gold' | 'navy' | 'cobalt' | 'outline' | 'outline-light' | 'light';

interface CTAButtonProps {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  tone?: Tone;
  type?: 'button' | 'submit';
  disabled?: boolean;
  /** Pass false to hide the arrow */
  icon?: ReactNode | false;
  className?: string;
  size?: 'md' | 'lg';
  fullWidth?: boolean;
}

const tones: Record<Tone, string> = {
  gold: 'bg-gold-400 text-night hover:bg-white',
  navy: 'bg-night text-white hover:bg-cobalt',
  cobalt: 'bg-cobalt text-white hover:bg-night',
  outline: 'border border-night/20 bg-transparent text-night hover:border-night hover:bg-night hover:text-white',
  'outline-light': 'border border-white/35 text-white hover:border-white hover:bg-white hover:text-night',
  light: 'bg-white text-night hover:bg-gold-400',
};

/** The site's single button component. */
export const CTAButton = ({
  children,
  to,
  onClick,
  tone = 'navy',
  type = 'button',
  disabled,
  icon,
  className = '',
  size = 'md',
  fullWidth = false,
}: CTAButtonProps) => {
  const cls = `group inline-flex items-center justify-center gap-2.5 rounded-full font-semibold transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
    size === 'lg' ? 'h-14 pl-7 pr-2.5 text-base' : 'h-11 pl-5 pr-2 text-[15px]'
  } ${icon === false ? (size === 'lg' ? '!pr-7' : '!pr-5') : ''} ${fullWidth ? 'w-full' : ''} ${tones[tone]} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {icon !== false && (
        <span
          className={`grid shrink-0 place-items-center rounded-full bg-current/10 transition-transform duration-300 group-hover:translate-x-0.5 ${size === 'lg' ? 'h-9 w-9' : 'h-7 w-7'}`}
        >
          {icon ?? <ArrowRight className="h-4 w-4" strokeWidth={2.25} />}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {content}
    </button>
  );
};

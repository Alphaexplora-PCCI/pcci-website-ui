import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { ReactNode } from 'react';

type Tone = 'gold' | 'navy' | 'outline' | 'outline-light' | 'light';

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
  gold: 'bg-gold-400 text-navy-900 hover:bg-gold-500',
  navy: 'bg-navy-900 text-white hover:bg-navy-700',
  outline: 'border border-navy-900/20 bg-white text-navy-900 hover:border-navy-900 hover:bg-navy-900 hover:text-white',
  'outline-light': 'border border-white/30 text-white hover:border-white hover:bg-white hover:text-navy-900',
  light: 'bg-white text-navy-900 hover:bg-gold-50',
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
  const cls = `group inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
    size === 'lg' ? 'h-13 px-6 text-base' : 'h-11 px-5 text-[15px]'
  } ${fullWidth ? 'w-full' : ''} ${tones[tone]} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {icon !== false &&
        (icon ?? <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.25} />)}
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

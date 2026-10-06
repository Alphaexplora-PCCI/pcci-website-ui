import { memo } from 'react';

interface SealProps {
  size?: number | string;
  className?: string;
  alt?: string;
}

/** The chamber's seal (official logo), circle-cropped. */
export const Seal = memo(({ size = 56, className = '', alt = 'PCCI New Marikina seal' }: SealProps) => (
  <img
    src="/images/seal.webp"
    alt={alt}
    width={typeof size === 'number' ? size : undefined}
    height={typeof size === 'number' ? size : undefined}
    style={{ width: size, height: size }}
    className={`select-none rounded-full object-cover ${className}`}
    draggable={false}
  />
));
Seal.displayName = 'Seal';

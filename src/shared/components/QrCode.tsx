import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeProps {
  value: string;
  size?: number;
  className?: string;
  label?: string;
}

/** Renders a QR code image (used for e-tickets and member IDs). */
export const QrCode = ({ value, size = 160, className = '', label = 'QR code' }: QrCodeProps) => {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { margin: 1, width: size * 2, color: { dark: '#0b1640', light: '#ffffff' } })
      .then((url) => alive && setSrc(url))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [value, size]);

  return src ? (
    <img src={src} alt={label} width={size} height={size} className={className} />
  ) : (
    <span className={`block animate-pulse rounded bg-surface ${className}`} style={{ width: size, height: size }} />
  );
};

import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ReactNode } from 'react';

const STYLES = {
  info: { cls: 'bg-royal-50 ring-royal-100 text-ink', icon: Info, iconCls: 'text-royal-600' },
  sample: { cls: 'bg-gold-50 ring-gold-100 text-ink', icon: Info, iconCls: 'text-gold-500' },
  success: { cls: 'bg-green-50 ring-green-700/15 text-ink', icon: CheckCircle2, iconCls: 'text-green-700' },
  warning: { cls: 'bg-maroon-700/5 ring-maroon-700/15 text-ink', icon: AlertTriangle, iconCls: 'text-maroon-700' },
};

/** Inline message banner. */
export const Notice = ({ tone = 'info', children, className = '' }: { tone?: keyof typeof STYLES; children: ReactNode; className?: string }) => {
  const s = STYLES[tone];
  return (
    <div className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm ring-1 ${s.cls} ${className}`} role={tone === 'warning' ? 'alert' : undefined}>
      <s.icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.iconCls}`} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};

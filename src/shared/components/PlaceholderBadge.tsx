export const PlaceholderBadge = ({ label = 'Sample', className = '' }: { label?: string; className?: string }) => (
  <span
    className={`inline-flex items-center rounded-full border border-dashed border-current px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase opacity-70 ${className}`}
    title="Placeholder content — to be replaced with the chamber's real data"
  >
    {label}
  </span>
);

/** The register's double rule (thick over thin), used under mastheads and section titles. */
export const RegisterRule = ({ className = '' }: { className?: string }) => (
  <div aria-hidden className={`border-t-2 border-night pt-[3px] ${className}`}>
    <div className="border-t border-night" />
  </div>
);

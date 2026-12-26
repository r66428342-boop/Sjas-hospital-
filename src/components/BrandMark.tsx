interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandMark({ variant = 'light', compact = false }: BrandMarkProps) {
  const isDark = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-3 shrink-0 whitespace-nowrap select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="4"
          fill={isDark ? '#173451' : '#10243A'}
          stroke="#C6A46A"
          strokeWidth="1.2"
        />
        <path
          d="M18 9.5V26.5M9.5 18H26.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <rect x="15.5" y="15.5" width="5" height="5" fill="#C6A46A" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-[var(--font-display)] font-semibold tracking-[0.06em] ${
            compact ? 'text-[17px]' : 'text-[18px]'
          } ${isDark ? 'text-white' : 'text-[#10243A]'}`}
        >
          SJAS
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] tracking-[0.18em] uppercase font-medium ${
              isDark ? 'text-slate-300' : 'text-[#687786]'
            }`}
          >
            Super Specialty
          </span>
        )}
      </span>
    </span>
  );
}

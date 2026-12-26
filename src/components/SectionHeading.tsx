import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
}: SectionHeadingProps) {
  const isDark = tone === 'dark';
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignClass}`}>
      <p
        className={`text-[11px] font-semibold tracking-[0.2em] uppercase ${
          isDark ? 'text-[#C6A46A]' : 'text-[#4B9995]'
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-3 font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.02em] leading-[1.16] ${
          isDark ? 'text-white' : 'text-[#10243A]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-[15px] sm:text-[16px] leading-[1.7] ${
            isDark ? 'text-slate-300' : 'text-[#687786]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  currentPage: string;
}

export function PageHero({ eyebrow, title, description, currentPage }: PageHeroProps) {
  return (
    <section className="relative bg-[#10243A] text-white overflow-hidden">
      <div className="absolute inset-0 architectural-grid opacity-70 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#C6A46A]/40" />

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20 lg:py-24">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[12px] text-slate-300">
          <Link to="/" className="hover:text-white transition-colors whitespace-nowrap">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C6A46A] shrink-0" />
          <span className="text-[#C6A46A] whitespace-nowrap">{currentPage}</span>
        </nav>

        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C6A46A] animate-fade-rise">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-[var(--font-display)] text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.025em] leading-[1.12] text-white animate-fade-rise-delay-1">
            {title}
          </h1>
          <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.7] text-slate-300 max-w-2xl animate-fade-rise-delay-2">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}

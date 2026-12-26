import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface FinalCtaSectionProps {
  title?: string;
  description?: string;
}

export function FinalCtaSection({
  title = 'Your Health Deserves the Right Care.',
  description = 'Connect with SJAS Super Specialty Hospital for department information, OPD timing guidance, and appointment assistance.',
}: FinalCtaSectionProps) {
  const { general } = useSiteContent();

  return (
    <section className="relative bg-[#10243A] text-white overflow-hidden">
      <div className="absolute inset-0 architectural-grid opacity-55 pointer-events-none" />
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-12 border-t border-white/15 pt-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C6A46A]">
              {general.shortName} Patient Assistance
            </p>
            <h2 className="mt-3 font-[var(--font-display)] text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold tracking-[-0.02em] leading-[1.15] text-white">
              {title}
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.7] text-slate-300 max-w-xl">
              {description}
            </p>
            {general.phoneDisplay && general.phoneHref && (
              <a
                href={general.phoneHref.startsWith('tel:') ? general.phoneHref : `tel:${general.phoneHref}`}
                className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium text-[#C6A46A] hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4" strokeWidth={1.7} />
                {general.phoneDisplay}
              </a>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
            <Link
              to="/patient-care#appointment-form"
              className="inline-flex items-center justify-center gap-2.5 bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[13px] tracking-[0.06em] uppercase px-7 py-3.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
            >
              Book Appointment
              <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 border border-white/30 hover:border-white/70 text-white font-medium text-[13px] tracking-[0.06em] uppercase px-7 py-3.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
            >
              Contact {general.shortName}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/SectionHeading';
import { FinalCtaSection } from '../components/FinalCtaSection';

export function PatientPortalPage() {
  const { general, getPage } = useSiteContent();
  const page = getPage('patient-portal');
  usePageMeta(
    page?.seoTitle || 'Patient Portal — SJAS Super Specialty Hospital',
    page?.seoDescription || 'Patient portal information, diagnostic reports assistance, and appointment support at SJAS Dhanbad.',
  );

  const sections = page?.sections ?? [];

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Digital Patient Services'}
        currentPage="Patient Portal"
        title={page?.heroTitle || 'Patient Portal Information.'}
        description={
          page?.heroDescription ||
          'Guidance on accessing outpatient reports, appointment follow-ups, and reception support at SJAS Super Specialty Hospital.'
        }
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 lg:px-10 space-y-6">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="p-7 sm:p-8 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px]"
            >
              <h2 className="font-[var(--font-display)] text-[22px] font-semibold text-[#10243A]">
                {sec.heading}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.72] text-[#687786] whitespace-pre-line">
                {sec.body}
              </p>
              {sec.ctaText && sec.ctaLink && (
                <Link
                  to={sec.ctaLink}
                  className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#10243A] hover:text-[#C6A46A]"
                >
                  {sec.ctaText}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          ))}

          <div className="p-7 bg-[#10243A] text-white rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6A46A]">
                Direct Reception Assistance
              </p>
              <p className="mt-1 text-[15px] text-slate-200">
                Call our hospital desk for diagnostic report status and confirmed appointment slots.
              </p>
            </div>
            <a
              href={general.phoneHref}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#C6A46A] text-[#10243A] font-semibold text-[13px] rounded-[4px] whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-4 h-4" />
              {general.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}

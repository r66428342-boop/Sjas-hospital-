import { Link } from 'react-router-dom';
import { ArrowRight, Check, Info } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { EditorialImage } from './MediaFrames';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

interface DiagnosticsShowcaseProps {
  id?: string;
  showViewAllLink?: boolean;
  tone?: 'light' | 'soft';
}

export function DiagnosticsShowcase({
  id = 'diagnostics',
  showViewAllLink = false,
  tone = 'light',
}: DiagnosticsShowcaseProps) {
  const { services } = useSiteContent();
  const diagnostics = services.filter((s) => s.type === 'diagnostic' && s.enabled);
  const featuredEquipment = diagnostics.filter((t) => t.featured && t.image);
  const additionalTests = diagnostics.filter((t) => !t.featured || !t.image);
  const bgClass = tone === 'soft' ? 'bg-[#F5F7FA]' : 'bg-white';

  return (
    <section
      id={id}
      className={`${bgClass} py-20 sm:py-24 lg:py-28 border-t border-[#10243A]/8 scroll-mt-24`}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
            <SectionHeading
              eyebrow="Diagnostics & Imaging"
              title="MRI, Scans & Diagnostic Testing."
              description="Explore imaging modalities, diagnostic machines, and clinical laboratory tests. Confirm active test availability, slots, and preparation steps with SJAS reception."
            />
            {showViewAllLink && (
              <Link
                to="/specialities#diagnostics"
                className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap shrink-0"
              >
                View All Diagnostics
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Link>
            )}
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {featuredEquipment.map((item, idx) => (
            <Reveal key={item.id} delayMs={idx * 65} className="h-full">
              <article className="group h-full flex flex-col bg-white border border-[#10243A]/10 hover:border-[#C6A46A]/80 rounded-[4px] overflow-hidden sjas-card-hover">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAF1F6]">
                  <EditorialImage
                    src={item.image}
                    alt={`${item.name} diagnostic equipment suite`}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover group-hover:scale-[1.035]"
                  />
                </div>

                <div className="p-6 sm:p-7 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
                      {item.category}
                    </span>
                    {item.imageCaption && (
                      <span className="text-[#687786]">{item.imageCaption}</span>
                    )}
                  </div>

                  <h3 className="mt-2.5 font-[var(--font-display)] text-[22px] font-semibold text-[#10243A] leading-snug">
                    {item.name}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.68] text-[#687786]">
                    {item.description}
                  </p>

                  <ul className="mt-5 pt-4 border-t border-[#10243A]/8 space-y-2 text-[13.5px] text-[#263646] flex-1">
                    {(item.highlights ?? []).map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0"
                          strokeWidth={2.1}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-[#10243A]/8 flex items-center justify-between gap-4">
                    <Link
                      to="/patient-care#appointment-form"
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap"
                    >
                      Enquire / Book Test
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={1.8}
                      />
                    </Link>
                    <span className="text-[12px] text-[#687786]">Confirm availability</span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {additionalTests.length > 0 && (
          <Reveal delayMs={80}>
            <div className="mt-10 pt-10 border-t border-[#10243A]/10">
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995] mb-6">
                Additional Diagnostic &amp; Specialised Tests
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {additionalTests.map((test) => (
                  <div
                    key={test.id}
                    className={`${
                      tone === 'soft' ? 'bg-white' : 'bg-[#F5F7FA]'
                    } border border-[#10243A]/10 hover:border-[#C6A46A]/80 rounded-[4px] p-6 sjas-card-hover flex flex-col`}
                  >
                    <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#687786]">
                      {test.category}
                    </p>
                    <h3 className="mt-2 font-[var(--font-display)] text-[17px] font-semibold text-[#10243A] leading-snug">
                      {test.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-[1.62] text-[#687786] flex-1">
                      {test.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-[#10243A]/8 space-y-1 text-[12px] text-[#263646]">
                      {(test.highlights ?? []).map((h) => (
                        <p key={h}>· {h}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        <div className="mt-8 flex items-start gap-2.5 text-[12.5px] text-[#687786]">
          <Info className="w-4 h-4 text-[#C6A46A] shrink-0 mt-0.5" strokeWidth={1.6} />
          <p className="leading-relaxed">
            Equipment images above are illustrative editorial visuals representing MRI, CT,
            Ultrasound/X-Ray, and laboratory setups. Confirm exact active diagnostic machines,
            fasting rules, and fees directly with SJAS reception before visiting.
          </p>
        </div>
      </div>
    </section>
  );
}

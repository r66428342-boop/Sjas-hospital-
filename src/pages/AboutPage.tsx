import { ShieldCheck, Compass, HeartHandshake, Eye } from 'lucide-react';
import { EDITORIAL_MEDIA } from '../data/hospitalData';
import { useSiteContent } from '../context/SiteContentContext';
import { sanitizeUrl } from '../lib/cmsService';
import { usePageMeta } from '../hooks/usePageMeta';
import { BuildingPlaceholder, EditorialImage } from '../components/MediaFrames';
import { PageHero, SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { FinalCtaSection } from '../components/FinalCtaSection';

export function AboutPage() {
  const { general, hero, services, getPage } = useSiteContent();
  const aboutPage = getPage('about');
  const facilityItems = services.filter((s) => s.enabled && s.type === 'facility' && s.image);
  const overviewPhoto = sanitizeUrl(aboutPage?.heroImage || hero.heroImageUrl || '');

  usePageMeta(
    aboutPage?.seoTitle || `About ${general.hospitalName} — ${general.city}`,
    aboutPage?.seoDescription ||
      `Learn about ${general.hospitalName} in ${general.city}—our patient-care philosophy, core values, institutional overview, and verified facility information.`,
  );

  const coreValues = [
    {
      number: '01',
      title: 'Clinical Integrity',
      description:
        'Committed to transparent communication, honest information, and ethical medical practice across every department.',
      icon: ShieldCheck,
    },
    {
      number: '02',
      title: 'Patient Dignity',
      description:
        'Respecting privacy, cultural sensitivity, and family involvement throughout outpatient and inpatient care.',
      icon: HeartHandshake,
    },
    {
      number: '03',
      title: 'Clear Guidance',
      description:
        'Helping visitors understand department pathways, consultation preparation, and hospital procedures in plain language.',
      icon: Compass,
    },
    {
      number: '04',
      title: 'Accountability',
      description:
        'Publishing only verified institutional details, real credentials, and accurate service availability.',
      icon: Eye,
    },
  ];

  const customSections = aboutPage?.sections || [];
  const overviewSection = customSections[0];

  return (
    <>
      <PageHero
        eyebrow={aboutPage?.heroEyebrow || 'About SJAS'}
        currentPage={aboutPage?.title || 'About SJAS'}
        title={aboutPage?.heroTitle || 'Thoughtful Healthcare for Dhanbad & Jharkhand.'}
        description={
          aboutPage?.heroDescription ||
          'An institutional overview of SJAS Super Specialty Hospital—grounded in professional care, quiet spaces, and honest patient communication.'
        }
      />

      {/* Hospital Overview */}
      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <Reveal>
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex">
              {overviewPhoto ? (
                <EditorialImage
                  src={overviewPhoto}
                  alt={`${general.hospitalName} building exterior in ${general.city}`}
                  containerClassName="w-full flex flex-col"
                  className="w-full h-full min-h-[340px] lg:min-h-[460px] object-cover object-center rounded-[4px] border border-[#10243A]/10"
                  caption={`${general.hospitalName} · ${general.fullAddress}.`}
                />
              ) : (
                <BuildingPlaceholder
                  className="w-full min-h-[360px] lg:min-h-[480px] rounded-[4px] border border-[#C6A46A]/30"
                  title="OFFICIAL SJAS HOSPITAL PHOTOGRAPH TO BE ADDED"
                  subtitle={`Reserved slot for the verified exterior photograph of ${general.hospitalName}, ${general.fullAddress}.`}
                  showSources
                />
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionHeading
                eyebrow="Institutional Overview"
                title={overviewSection?.heading || 'A Multi-Specialty Setting Focused on Patient Confidence.'}
              />
              <div className="mt-6 space-y-5 text-[15px] leading-[1.75] text-[#687786]">
                {overviewSection?.body ? (
                  <p className="whitespace-pre-line">{overviewSection.body}</p>
                ) : (
                  <>
                    <p>
                      {general.hospitalName} is located at {general.fullAddress}. Public reports note
                      the hospital is developed under the {general.trustName} and structured to
                      deliver multi-specialty medical, surgical, and emergency services across the
                      region.
                    </p>
                    <p>
                      To uphold strict factual accuracy, unverified rankings, awards, or clinical
                      statistics are intentionally excluded. Approved historical milestones and
                      leadership statements can be added once formally confirmed by hospital
                      administration.
                    </p>
                  </>
                )}
              </div>

              <dl className="mt-8 pt-6 border-t border-[#10243A]/10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-[14px]">
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
                    Campus Location
                  </dt>
                  <dd className="mt-1.5 text-[#10243A] font-medium leading-snug">
                    {general.fullAddress}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
                    Emergency Service
                  </dt>
                  <dd className="mt-1.5 text-[#10243A] font-medium leading-snug">
                    {general.emergencyLabel}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Mission & Vision — Navy Editorial Split */}
      <section className="bg-[#10243A] text-white py-20 sm:py-24">
        <Reveal>
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 divide-y md:divide-y-0 md:divide-x divide-white/15">
            <div className="pb-10 md:pb-0 md:pr-12">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C6A46A]">
                Our Mission
              </p>
              <h2 className="mt-4 font-[var(--font-display)] text-[26px] sm:text-[30px] font-semibold leading-tight text-white">
                Deliver attentive, ethical healthcare with clarity and respect.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.75] text-slate-300">
                To serve every patient and accompanying family with professional diligence, clear
                communication, and coordinated multi-specialty medical attention tailored to real
                clinical needs.
              </p>
              <p className="mt-4 text-[12px] text-slate-400">
                Editable draft statement — confirm official wording with SJAS leadership.
              </p>
            </div>

            <div className="pt-10 md:pt-0 md:pl-12">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C6A46A]">
                Our Vision
              </p>
              <h2 className="mt-4 font-[var(--font-display)] text-[26px] sm:text-[30px] font-semibold leading-tight text-white">
                Earn lasting trust across Dhanbad and Eastern Jharkhand.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.75] text-slate-300">
                To be recognized as a dependable healthcare institution where modern medical
                readiness, calm hospital environments, and honest human care work hand in hand.
              </p>
              <p className="mt-4 text-[12px] text-slate-400">
                Editable draft statement — confirm official wording with SJAS leadership.
              </p>
            </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Core Values */}
      <section className="bg-[#F5F7FA] py-20 sm:py-24 lg:py-28 border-b border-[#10243A]/8">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal>
            <SectionHeading
              eyebrow="Guiding Principles"
              title="Core Values That Shape Everyday Care."
              description="Every interaction—at reception, inside consultation rooms, and across follow-up guidance—is guided by four quiet commitments."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {coreValues.map((value, idx) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.number} delayMs={idx * 55} className="h-full">
                  <div className="h-full bg-white border border-[#10243A]/10 hover:border-[#C6A46A]/80 rounded-[4px] p-7 sjas-card-hover flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-[var(--font-display)] text-[12px] font-semibold text-[#C6A46A] tabular-nums">
                        {value.number}
                      </span>
                      <Icon className="w-5 h-5 text-[#173451]" strokeWidth={1.6} />
                    </div>
                    <h3 className="font-[var(--font-display)] text-[18px] font-semibold text-[#10243A]">
                      {value.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.68] text-[#687786]">
                      {value.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Patient-Care Philosophy */}
      <section className="bg-white py-20 sm:py-24 lg:py-28">
        <Reveal>
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionHeading
                eyebrow="Care Philosophy"
                title="Calm Environments Support Better Conversations."
                description="Healthcare visits often arrive during moments of uncertainty. Thoughtful interior design, unhurried reception guidance, and direct clinical communication help patients feel heard from the moment they step inside."
              />
              <p className="mt-5 text-[15px] leading-[1.72] text-[#687786]">
                Whether coordinating an outpatient consultation, supporting a family member during
                recovery, or navigating urgent emergency care, our aim is consistency: clear
                information, clean spaces, and respectful treatment for everyone.
              </p>
            </div>
            <div className="lg:col-span-6 flex">
              <EditorialImage
                src={EDITORIAL_MEDIA.patientSuite}
                alt="Quiet sunlit healthcare consultation lounge with warm wood and navy seating"
                containerClassName="w-full flex flex-col"
                className="w-full h-full min-h-[320px] lg:min-h-[420px] object-cover rounded-[4px]"
                caption="Illustrative consultation environment · Official SJAS photography pending verification."
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Facility Photography Gallery */}
      <section className="bg-[#F5F7FA] py-20 sm:py-24 border-t border-[#10243A]/8">
        <Reveal>
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
            <SectionHeading
              eyebrow="Media Archive"
              title="Hospital Environment Gallery."
              description="Official exterior, diagnostic, and ward photographs supplied by SJAS can be dropped directly into this gallery layout."
            />

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {facilityItems.map((facility) => (
                <EditorialImage
                  key={facility.id}
                  src={sanitizeUrl(facility.image)}
                  alt={facility.name}
                  className="w-full aspect-[4/3] object-cover rounded-[4px] border border-[#10243A]/10 hover:scale-[1.03]"
                  caption={`${facility.name}${facility.imageCaption ? ` — ${facility.imageCaption}` : ''}`}
                />
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <FinalCtaSection
        title="Plan Your Visit to SJAS."
        description="Explore our listed specialities, review appointment preparation guidance, or speak directly with the hospital enquiry desk."
      />
    </>
  );
}

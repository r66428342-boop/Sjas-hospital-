import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  CalendarCheck,
  HeartHandshake,
  MessageSquareText,
  PhoneCall,
  Stethoscope,
  UserSearch,
} from 'lucide-react';
import { EDITORIAL_MEDIA, type DoctorRecord, type SpecialityItem } from '../data/hospitalData';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { BuildingPlaceholder, EditorialImage } from '../components/MediaFrames';
import { SectionHeading } from '../components/SectionHeading';
import { SpecialityIcon } from '../components/SpecialityIcon';
import { DoctorCard, DoctorProfileModal } from '../components/DoctorComponents';
import { DiagnosticsShowcase } from '../components/DiagnosticsShowcase';
import { Reveal } from '../components/Reveal';
import { FinalCtaSection } from '../components/FinalCtaSection';

export function HomePage() {
  const { general, hero, seo, doctors, departments, services, getPage } = useSiteContent();
  const homePage = getPage('home');

  usePageMeta(
    homePage?.seoTitle || seo.siteTitle || 'SJAS Super Specialty Hospital — Dhanbad, Jharkhand',
    homePage?.seoDescription ||
      seo.metaDescription ||
      'Dedicated to patient-focused healthcare, professional medical services, and compassionate care in Dhanbad, Jharkhand.',
  );

  const [selectedDoctor, setSelectedDoctor] = useState<DoctorRecord | null>(null);

  const featuredSpecialities = departments.filter((s) => s.featured && s.visible);
  const spotlightDoctors = (doctors.some((d) => d.featured) ? doctors.filter((d) => d.featured) : doctors).slice(0, 4);
  const facilities = services.filter((s) => s.type === 'facility' && s.enabled);

  const introSection = homePage?.sections?.[0];

  const quickActions = [
    {
      title: 'Find a Doctor',
      description: 'Browse candidate specialist profiles and verify current OPD availability.',
      to: '/doctors',
      icon: UserSearch,
    },
    {
      title: 'Our Specialities',
      description: 'Explore departments spanning cardiology, oncology, neurology, orthopaedics, and more.',
      to: '/specialities',
      icon: Stethoscope,
    },
    {
      title: 'Patient Care',
      description: 'Prepare for your visit, read patient FAQs, or submit an appointment request.',
      to: '/patient-care',
      icon: HeartHandshake,
    },
    {
      title: 'Contact Hospital',
      description: 'View the Dhanbad address, directions, and publicly listed enquiry numbers.',
      to: '/contact',
      icon: PhoneCall,
    },
  ];

  const carePillars = [
    {
      number: '01',
      title: 'Patient Support & Respect',
      description:
        'A calm, dignified clinical setting designed around patient comfort, attentive listening, and clear family guidance.',
    },
    {
      number: '02',
      title: 'Appointment Assistance',
      description:
        'Straightforward pathways to enquire about department availability and prepare required documents before travelling.',
    },
    {
      number: '03',
      title: 'Hospital Wayfinding',
      description:
        'Clear department directories, front-desk orientation, and structured outpatient guidance from arrival onward.',
    },
    {
      number: '04',
      title: 'Thoughtful Communication',
      description:
        'Plain-language information about consultations, diagnostic readiness, and follow-up expectations without exaggerated claims.',
    },
  ];

  return (
    <>
      {hero.bannerEnabled && hero.bannerText && (
        <div className="bg-[#C6A46A] text-[#10243A] text-center px-4 py-2.5 text-[13px] font-medium">
          <Link to={hero.bannerLink || '/patient-care#appointment-form'} className="hover:underline">
            {hero.bannerText}
          </Link>
        </div>
      )}

      {/* SECTION A — Full-Bleed Hospital Hero (Live CMS Controlled) */}
      <section className="relative bg-[#0D1E31] text-white overflow-hidden min-h-[76svh] sm:min-h-[78vh] flex items-center">
        {hero.heroImageUrl ? (
          <>
            <img
              src={hero.heroImageUrl}
              alt={`${general.hospitalName} building exterior in Dhanbad, Jharkhand`}
              className="absolute inset-0 w-full h-full object-cover object-[52%_38%] sm:object-[60%_40%]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#0D1E31]/74 via-[#0D1E31]/52 to-[#0D1E31]/82 lg:bg-gradient-to-r lg:from-[#0D1E31]/84 lg:via-[#0D1E31]/52 lg:to-[#0D1E31]/22"
              aria-hidden="true"
            />
          </>
        ) : (
          <div className="absolute inset-0 architectural-grid opacity-55" aria-hidden="true" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C6A46A]/65 to-transparent z-10" />

        <div className="relative z-10 w-full max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 animate-fade-rise">
              <span className="w-7 h-px bg-[#C6A46A] shrink-0" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E7CD98] drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                {hero.eyebrow}
              </p>
            </div>

            <h1 className="mt-5 font-[var(--font-display)] text-[clamp(2.25rem,5.2vw,4.15rem)] font-semibold tracking-[-0.03em] leading-[1.06] drop-shadow-[0_3px_22px_rgba(0,0,0,0.55)] animate-fade-rise-delay-1">
              <span className="block text-white">{hero.headlineLine1}</span>
              <span className="block text-[#F2E7CF] mt-1">{hero.headlineLine2}</span>
            </h1>

            <p className="mt-5 text-[15.5px] sm:text-[17px] leading-[1.68] text-slate-100/95 max-w-[50ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] animate-fade-rise-delay-2">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 animate-fade-rise-delay-2">
              <Link
                to={hero.primaryCtaLink || '/patient-care#appointment-form'}
                className="group font-[var(--font-ui)] inline-flex items-center justify-center gap-2.5 bg-[#C6A46A] hover:bg-[#D1B179] text-[#10243A] font-semibold text-[13px] tracking-[0.07em] uppercase px-7 py-3.5 rounded-[4px] shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                {hero.primaryCtaText}
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.9}
                />
              </Link>
              <Link
                to={hero.secondaryCtaLink || '/specialities#diagnostics'}
                className="font-[var(--font-ui)] inline-flex items-center justify-center gap-2 border border-white/45 bg-[#0D1E31]/35 backdrop-blur-[2px] hover:border-[#C6A46A] hover:bg-[#0D1E31]/60 text-white font-medium text-[13px] tracking-[0.07em] uppercase px-7 py-3.5 rounded-[4px] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                {hero.secondaryCtaText}
              </Link>
            </div>

            <div className="mt-9 pt-5 border-t border-white/25 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-slate-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)] animate-fade-rise-delay-2">
              <span>{hero.anchorText1}</span>
              <span className="text-[#E7CD98]" aria-hidden="true">
                ·
              </span>
              <span>{hero.anchorText2}</span>
              <span className="text-[#E7CD98]" aria-hidden="true">
                ·
              </span>
              <a
                href={general.phoneHref}
                className="inline-flex items-center gap-1.5 text-white hover:text-[#E7CD98] transition-colors tabular-nums"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#E7CD98]" strokeWidth={1.7} />
                {general.phoneDisplay}
              </a>
            </div>
          </div>

          <a
            href="#quick-access"
            className="hidden lg:inline-flex items-center gap-2.5 mt-12 text-[11px] tracking-[0.2em] uppercase text-slate-200 hover:text-[#E7CD98] transition-colors drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#E7CD98]" strokeWidth={1.6} />
            Scroll to explore
          </a>
        </div>
      </section>

      {hero.showQuickAccess && (
        <section
          id="quick-access"
          className="bg-[#F5F7FA] border-b border-[#10243A]/10"
          aria-label="Quick navigation"
        >
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-14">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {quickActions.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.title} delayMs={idx * 55} className="h-full">
                    <Link
                      to={card.to}
                      className="group h-full bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[4px] p-6 sjas-card-hover flex flex-col"
                    >
                      <div className="w-10 h-10 rounded-[4px] bg-[#EAF1F6] text-[#10243A] group-hover:bg-[#10243A] group-hover:text-[#C6A46A] transition-colors flex items-center justify-center mb-5">
                        <Icon className="w-5 h-5" strokeWidth={1.6} />
                      </div>
                      <h2 className="font-[var(--font-display)] text-[17px] font-semibold text-[#10243A] leading-snug">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-[14px] leading-[1.6] text-[#687786] flex-1">
                        {card.description}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#173451] group-hover:text-[#C6A46A] transition-colors">
                        Explore
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {hero.showIntro && (
        <section className="bg-white py-20 sm:py-24 lg:py-28">
          <Reveal>
            <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              <div className="lg:col-span-6 flex">
                <EditorialImage
                  src={introSection?.imageUrl || EDITORIAL_MEDIA.atriumDesk}
                  alt="Serene contemporary hospital reception lobby interior"
                  containerClassName="w-full flex flex-col"
                  className="w-full h-full min-h-[320px] lg:min-h-[460px] object-cover rounded-[4px] hover:scale-[1.02]"
                  caption="Illustrative supporting interior photograph · Official SJAS photography to be added."
                />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center">
                <SectionHeading
                  eyebrow="About SJAS"
                  title={introSection?.heading || 'Healthcare Built Around People.'}
                  description={
                    introSection?.body ||
                    `${general.hospitalName} serves ${general.city} from ${general.fullAddress}. Our focus pairs multi-specialty clinical capability with calm environments, clear guidance, and respectful care.`
                  }
                />
                <p className="mt-5 text-[15px] leading-[1.72] text-[#687786]">
                  Publicly reported as developed by the {general.trustName}, the hospital is
                  positioned to offer coordinated medical, surgical, and emergency services. Confirm
                  active department schedules and doctor rosters directly with hospital reception
                  prior to visiting.
                </p>
                <div className="mt-8 pt-6 border-t border-[#10243A]/10 flex flex-wrap items-center gap-6">
                  <Link
                    to={introSection?.ctaLink || '/about'}
                    className="font-[var(--font-ui)] inline-flex items-center gap-2 bg-[#10243A] hover:bg-[#173451] text-white font-semibold text-[13px] tracking-[0.06em] uppercase px-6 py-3 rounded-[4px] transition-colors whitespace-nowrap"
                  >
                    {introSection?.ctaText || 'Read More About SJAS'}
                    <ArrowRight className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.7} />
                  </Link>
                  <span className="text-[13px] text-[#687786]">Pandarpala · Dhanbad - 828130</span>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {hero.showSpecialities && (
        <section className="bg-[#F5F7FA] py-20 sm:py-24 lg:py-28 border-t border-b border-[#10243A]/8">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
              <SectionHeading
                eyebrow="Specialities & Services"
                title="Comprehensive Clinical Departments."
                description="Preview potential multi-specialty departments to verify against the official current SJAS hospital list."
              />
              <Link
                to="/specialities"
                className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap shrink-0"
              >
                View All {departments.length} Departments
                <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredSpecialities.map((item, idx) => (
                <Reveal key={item.id} delayMs={idx * 45} className="h-full">
                  <Link
                    to={`/specialities?department=${item.id}`}
                    className="group h-full bg-white border border-[#10243A]/10 hover:border-[#C6A46A]/80 rounded-[4px] p-6 sjas-card-hover flex flex-col"
                  >
                    <div className="w-11 h-11 rounded-[4px] bg-[#EAF1F6] text-[#173451] group-hover:bg-[#10243A] group-hover:text-[#C6A46A] transition-colors flex items-center justify-center mb-5">
                      <SpecialityIcon
                        iconKey={item.iconKey as SpecialityItem['iconKey']}
                        className="w-5 h-5"
                      />
                    </div>
                    <h3 className="font-[var(--font-display)] text-[18px] font-semibold text-[#10243A] leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-[#687786] flex-1">
                      {item.shortDescription}
                    </p>
                    <span className="mt-5 pt-4 border-t border-[#10243A]/8 inline-flex items-center justify-between text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] group-hover:text-[#C6A46A] transition-colors">
                      Learn More
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={1.7}
                      />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {hero.showDiagnostics && <DiagnosticsShowcase id="diagnostics" showViewAllLink tone="light" />}

      {hero.showDoctors && (
        <section className="bg-[#F5F7FA] py-20 sm:py-24 lg:py-28 border-t border-[#10243A]/8">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
                <SectionHeading
                  eyebrow="Medical Directory"
                  title="Our Doctors."
                  description="Candidate names drawn from public listings for initial directory preparation. Each record is clearly labelled pending official hospital verification."
                />
                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap shrink-0"
                >
                  View Full Directory ({doctors.length})
                  <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {spotlightDoctors.map((doc, idx) => (
                <Reveal key={doc.id} delayMs={idx * 55} className="h-full">
                  <DoctorCard
                    doctor={{ ...doc, photoUrl: doc.photoUrl || null }}
                    onViewProfile={setSelectedDoctor}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {hero.showFacilities && facilities.length > 0 && (
        <section className="bg-white py-20 sm:py-24 lg:py-28 border-t border-[#10243A]/8">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
            <Reveal>
              <SectionHeading
                eyebrow="Hospital Environment"
                title="Spaces Designed for Calm & Clarity."
                description="Authentic SJAS exterior and interior photographs should replace the labelled placeholders and illustrative images below prior to launch."
              />
            </Reveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {facilities.map((facility, idx) => (
                <Reveal key={facility.id} delayMs={idx * 60} className="h-full">
                  <article className="group h-full flex flex-col">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[#10243A]/10">
                      {!facility.image ? (
                        <BuildingPlaceholder
                          className="w-full h-full"
                          title={facility.imageCaption}
                          subtitle={facility.description}
                        />
                      ) : (
                        <EditorialImage
                          src={facility.image}
                          alt={facility.name}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="pt-5 flex flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995]">
                          {facility.subtitle || facility.category}
                        </p>
                        <span className="text-[11px] text-[#687786]">{facility.imageCaption}</span>
                      </div>
                      <h3 className="mt-2 font-[var(--font-display)] text-[20px] font-semibold text-[#10243A]">
                        {facility.name}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.68] text-[#687786] max-w-xl">
                        {facility.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {hero.showPatientCare && (
        <section className="bg-[#F5F7FA] py-20 sm:py-24 lg:py-28 border-t border-[#10243A]/8">
          <Reveal>
            <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <SectionHeading
                  eyebrow="Patient-Centred Care"
                  title="Every Patient Deserves Thoughtful Care."
                  description="Clear guidance and respectful communication help patients and families feel informed at every step—without unsupported promises."
                />

                <div className="mt-10 divide-y divide-[#10243A]/10 border-t border-b border-[#10243A]/10">
                  {carePillars.map((pillar) => (
                    <div key={pillar.number} className="py-5 flex items-start gap-5">
                      <span className="font-[var(--font-display)] text-[13px] font-semibold text-[#C6A46A] tabular-nums pt-0.5 shrink-0">
                        {pillar.number}
                      </span>
                      <div>
                        <h3 className="font-[var(--font-display)] text-[16px] font-semibold text-[#10243A]">
                          {pillar.title}
                        </h3>
                        <p className="mt-1.5 text-[14px] leading-[1.65] text-[#687786]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex items-center gap-6 text-[13px] text-[#687786]">
                  <span className="inline-flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.6} />
                    Appointment Guidance
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MessageSquareText className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.6} />
                    Transparent Information
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <EditorialImage
                  src={EDITORIAL_MEDIA.careConsultation}
                  alt="Doctor offering calm reassuring guidance to a patient during consultation"
                  containerClassName="w-full flex flex-col"
                  className="w-full h-full min-h-[340px] lg:min-h-[500px] object-cover rounded-[4px]"
                  caption="Illustrative consultation photograph · Official SJAS team photography to be added."
                />
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <FinalCtaSection />

      <DoctorProfileModal doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />
    </>
  );
}

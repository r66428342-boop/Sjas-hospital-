import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Info, Search, X } from 'lucide-react';
import { SPECIALITY_CATEGORIES, type SpecialityCategory, type SpecialityItem } from '../data/hospitalData';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero, SectionHeading } from '../components/SectionHeading';
import { SpecialityIcon } from '../components/SpecialityIcon';
import { DiagnosticsShowcase } from '../components/DiagnosticsShowcase';
import { FinalCtaSection } from '../components/FinalCtaSection';
import type { DepartmentCms } from '../lib/cmsTypes';

export function SpecialitiesPage() {
  const { departments, getPage } = useSiteContent();
  const page = getPage('specialities');

  usePageMeta(
    page?.seoTitle || 'Specialities & Services — SJAS Super Specialty Hospital',
    page?.seoDescription ||
      'Browse multi-specialty medical and surgical departments at SJAS Super Specialty Hospital in Dhanbad, Jharkhand. Search by speciality and explore service areas.',
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SpecialityCategory>('All');
  const [activeDepartment, setActiveDepartment] = useState<DepartmentCms | null>(null);

  useEffect(() => {
    const depId = searchParams.get('department');
    if (depId) {
      const match = departments.find((s) => s.id === depId);
      if (match) setActiveDepartment(match);
    }
  }, [searchParams, departments]);

  useEffect(() => {
    if (!activeDepartment) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDepartment]);

  const handleOpenModal = (item: DepartmentCms) => {
    setActiveDepartment(item);
    setSearchParams({ department: item.id }, { replace: true });
  };

  const handleCloseModal = () => {
    setActiveDepartment(null);
    if (searchParams.has('department')) {
      searchParams.delete('department');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return departments.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.services ?? []).some((srv) => srv.toLowerCase().includes(q))
      );
    });
  }, [departments, query, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Medical Directory'}
        currentPage="Specialities & Services"
        title={page?.heroTitle || 'Specialities & Clinical Services.'}
        description={
          page?.heroDescription ||
          'Explore publicly listed medical and surgical departments at SJAS Super Specialty Hospital, Dhanbad. Contact reception to confirm active services and specialist consultation days.'
        }
      />

      <section className="bg-[#F5F7FA] border-b border-[#10243A]/10 py-10 sm:py-12">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="w-4 h-4 text-[#687786] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.7}
              />
              <label htmlFor="speciality-search" className="sr-only">
                Search medical specialities
              </label>
              <input
                id="speciality-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by department or service..."
                className="w-full h-11 pl-11 pr-10 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] placeholder:text-[#687786] focus:border-[#C6A46A] focus:outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#687786] hover:text-[#10243A] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-[13px] text-[#687786] tabular-nums">
              Showing <strong className="text-[#10243A] font-semibold">{filtered.length}</strong> of{' '}
              {departments.length} listed departments
            </p>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter specialities by category"
          >
            {SPECIALITY_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 text-[13px] font-medium rounded-[4px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#10243A] text-white'
                      : 'bg-white text-[#263646] border border-[#10243A]/12 hover:border-[#C6A46A]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          {filtered.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] max-w-xl mx-auto">
              <p className="font-[var(--font-display)] text-[20px] font-semibold text-[#10243A]">
                No matching specialities found
              </p>
              <p className="mt-2 text-[14px] text-[#687786]">
                Try clearing your search term or selecting a different department category.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center justify-center bg-[#10243A] hover:bg-[#173451] text-white text-[13px] font-semibold tracking-[0.05em] uppercase px-6 py-2.5 rounded-[4px] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[4px] p-7 sjas-card-hover"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-[4px] bg-[#EAF1F6] text-[#173451] group-hover:bg-[#10243A] group-hover:text-[#C6A46A] transition-colors flex items-center justify-center shrink-0">
                      <SpecialityIcon
                        iconKey={item.iconKey as SpecialityItem['iconKey']}
                        className="w-5 h-5"
                      />
                    </div>
                    <span className="text-[11px] tracking-[0.12em] uppercase text-[#4B9995] font-medium text-right pt-1">
                      {item.category}
                    </span>
                  </div>

                  <h2 className="font-[var(--font-display)] text-[20px] font-semibold text-[#10243A] leading-snug">
                    {item.name}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-[1.68] text-[#687786]">
                    {item.shortDescription}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#10243A]/8 pt-4 text-[13px] text-[#263646] flex-1">
                    {(item.services ?? []).slice(0, 3).map((srv) => (
                      <li key={srv} className="flex items-start gap-2.5">
                        <Check
                          className="w-3.5 h-3.5 text-[#C6A46A] mt-1 shrink-0"
                          strokeWidth={2.2}
                        />
                        <span>{srv}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-[#10243A]/8 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(item)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Learn More
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                    <Link
                      to={`/patient-care?speciality=${item.id}#appointment-form`}
                      className="text-[12px] font-medium text-[#4B9995] hover:text-[#10243A] transition-colors whitespace-nowrap"
                    >
                      Book Enquiry
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-14 p-5 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] flex items-start gap-3.5 max-w-4xl">
            <Info className="w-5 h-5 text-[#C6A46A] shrink-0 mt-0.5" strokeWidth={1.6} />
            <p className="text-[13px] leading-relaxed text-[#687786]">
              <strong className="text-[#10243A]">Department Verification Notice:</strong> The
              specialities above are managed live from the SJAS Admin Portal. Confirm individual
              procedures, sub-speciality clinics, and diagnostic equipment directly with reception.
            </p>
          </div>
        </div>
      </section>

      <DiagnosticsShowcase id="diagnostics" tone="soft" />

      <section className="bg-[#EAF1F6] py-16 sm:py-20 border-t border-[#10243A]/8">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <SectionHeading
            eyebrow="Not Sure Which Department?"
            title="Start with General Medicine or Speak with Reception."
            description="Our patient care guide explains what to bring, how outpatient registration works, and how to enquire about the right specialist."
          />
          <Link
            to="/patient-care"
            className="inline-flex items-center justify-center gap-2 bg-[#10243A] hover:bg-[#173451] text-white font-semibold text-[13px] tracking-[0.06em] uppercase px-7 py-3.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
          >
            Patient Care Guide
            <ArrowRight className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.8} />
          </Link>
        </div>
      </section>

      <FinalCtaSection />

      {activeDepartment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#10243A]/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="speciality-modal-title"
          onClick={handleCloseModal}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-[4px] border border-[#10243A]/15 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#10243A] text-white p-6 sm:p-8 flex items-start justify-between gap-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C6A46A]">
                  {activeDepartment.category}
                </p>
                <h2
                  id="speciality-modal-title"
                  className="mt-2 font-[var(--font-display)] text-[24px] sm:text-[28px] font-semibold leading-tight"
                >
                  {activeDepartment.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close department details"
                className="w-10 h-10 rounded-[4px] border border-white/20 flex items-center justify-center text-white hover:border-[#C6A46A] hover:text-[#C6A46A] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-[15px] leading-[1.72] text-[#263646]">
                {activeDepartment.overview}
              </p>

              <div>
                <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995] mb-3.5">
                  Indicative Areas of Care
                </h3>
                <ul className="divide-y divide-[#10243A]/8 border-t border-b border-[#10243A]/8">
                  {(activeDepartment.services ?? []).map((srv) => (
                    <li
                      key={srv}
                      className="py-3 flex items-start gap-3 text-[14px] text-[#263646]"
                    >
                      <Check
                        className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0"
                        strokeWidth={2}
                      />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[12px] text-[#687786] bg-[#F5F7FA] p-4 rounded-[4px] border border-[#10243A]/8">
                {activeDepartment.verificationNote}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to={`/patient-care?speciality=${activeDepartment.id}#appointment-form`}
                  onClick={handleCloseModal}
                  className="inline-flex items-center justify-center gap-2 bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[13px] tracking-[0.06em] uppercase px-6 py-3 rounded-[4px] transition-colors"
                >
                  <Calendar className="w-4 h-4" strokeWidth={1.7} />
                  Request Appointment
                </Link>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="inline-flex items-center justify-center border border-[#10243A]/15 hover:border-[#10243A]/40 text-[#10243A] font-medium text-[13px] tracking-[0.06em] uppercase px-6 py-3 rounded-[4px] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

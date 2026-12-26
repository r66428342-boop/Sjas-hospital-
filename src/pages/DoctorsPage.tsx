import { useMemo, useState } from 'react';
import { Search, ShieldAlert, X } from 'lucide-react';
import type { DoctorRecord } from '../data/hospitalData';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/SectionHeading';
import { DoctorCard, DoctorProfileModal } from '../components/DoctorComponents';
import { FinalCtaSection } from '../components/FinalCtaSection';

export function DoctorsPage() {
  const { doctors, departments, getPage } = useSiteContent();
  const page = getPage('doctors');

  usePageMeta(
    page?.seoTitle || 'Our Doctors — SJAS Super Specialty Hospital, Dhanbad',
    page?.seoDescription ||
      'Browse candidate doctor records for SJAS Super Specialty Hospital in Dhanbad. Search by doctor name, filter by speciality, and verify current OPD availability.',
  );

  const [query, setQuery] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState<string>('all');
  const [activeDoctor, setActiveDoctor] = useState<DoctorRecord | null>(null);

  const doctorList: DoctorRecord[] = useMemo(
    () => doctors.map((d) => ({ ...d, photoUrl: d.photoUrl || null })),
    [doctors],
  );

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctorList.filter((doc) => {
      const matchesSpec =
        selectedSpeciality === 'all' ||
        (selectedSpeciality === 'pending'
          ? doc.specialityId === null
          : doc.specialityId === selectedSpeciality);
      if (!matchesSpec) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialityName.toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q)
      );
    });
  }, [doctorList, query, selectedSpeciality]);

  const hasFilters = query.trim() !== '' || selectedSpeciality !== 'all';

  const clearFilters = () => {
    setQuery('');
    setSelectedSpeciality('all');
  };

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Medical Directory'}
        currentPage="Our Doctors"
        title={page?.heroTitle || 'Our Doctors.'}
        description={
          page?.heroDescription ||
          'A structured medical professional directory displaying candidate names from public listings. Verify active association, qualifications, specialities, and photos with SJAS prior to publication.'
        }
      />

      <section className="bg-[#EAF1F6] border-b border-[#10243A]/10 py-5">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 flex items-start sm:items-center gap-3.5 text-[13px] text-[#263646]">
          <ShieldAlert className="w-5 h-5 text-[#C6A46A] shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.6} />
          <p className="leading-relaxed">
            <strong>Directory Verification Notice:</strong> Showing {doctorList.length} published
            doctor records managed through the SJAS Administration Portal. Confirm active OPD
            timings directly with hospital reception before visiting.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F7FA] border-b border-[#10243A]/10 py-10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="doctor-search"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#687786] mb-2"
              >
                Search by Doctor Name
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#687786] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.7}
                />
                <input
                  id="doctor-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search doctor name..."
                  className="w-full h-11 pl-11 pr-10 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] placeholder:text-[#687786] focus:border-[#C6A46A] focus:outline-none transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#687786] hover:text-[#10243A] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="speciality-filter"
                className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#687786] mb-2"
              >
                Filter by Speciality
              </label>
              <select
                id="speciality-filter"
                value={selectedSpeciality}
                onChange={(e) => setSelectedSpeciality(e.target.value)}
                className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none transition-colors"
              >
                <option value="all">All Published Records ({doctorList.length})</option>
                <option value="pending">Speciality Pending Verification</option>
                {departments.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 h-11">
              <span className="text-[13px] text-[#687786] tabular-nums whitespace-nowrap">
                {filteredDoctors.length} {filteredDoctors.length === 1 ? 'record' : 'records'}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          {filteredDoctors.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] max-w-xl mx-auto">
              <p className="font-[var(--font-display)] text-[20px] font-semibold text-[#10243A]">
                No matching doctor records found
              </p>
              <p className="mt-2 text-[14px] text-[#687786]">
                Try adjusting your search keyword or clearing the filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center justify-center bg-[#10243A] hover:bg-[#173451] text-white text-[13px] font-semibold tracking-[0.05em] uppercase px-6 py-2.5 rounded-[4px] transition-colors cursor-pointer"
              >
                Show All Records
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doc) => (
                <DoctorCard key={doc.id} doctor={doc} onViewProfile={setActiveDoctor} />
              ))}
            </div>
          )}
        </div>
      </section>

      <FinalCtaSection
        title="Confirm Specialist Availability with Reception."
        description="Because doctor rosters can change, please call SJAS directly to verify active consultants and OPD timings before visiting."
      />

      <DoctorProfileModal doctor={activeDoctor} onClose={() => setActiveDoctor(null)} />
    </>
  );
}

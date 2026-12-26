import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, ShieldAlert, X } from 'lucide-react';
import type { DoctorRecord } from '../data/hospitalData';
import { sanitizeUrl } from '../lib/cmsService';

export type DisplayDoctor = DoctorRecord & {
  photoUrl?: string | null;
  availabilityStatus?: string;
};

interface DoctorCardProps {
  doctor: DisplayDoctor;
  onViewProfile: (doctor: DisplayDoctor) => void;
}

export function DoctorCard({ doctor, onViewProfile }: DoctorCardProps) {
  const safePhoto = doctor.photoUrl ? sanitizeUrl(doctor.photoUrl) : '';

  return (
    <article className="group flex flex-col bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[4px] p-6 sm:p-7 shadow-[0_2px_10px_rgba(16,36,58,0.025)] sjas-card-hover">
      <div className="flex flex-col flex-1">
        {safePhoto ? (
          <div className="flex items-center gap-4 mb-4">
            <img
              src={safePhoto}
              alt={doctor.name}
              className="w-16 h-16 rounded-full object-cover object-top border border-[#C6A46A]/40 shrink-0 bg-[#F5F7FA]"
              loading="lazy"
            />
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
                {doctor.verificationStatus}
              </p>
              <h3 className="mt-1 font-[var(--font-display)] text-[19px] font-semibold text-[#10243A] leading-snug">
                {doctor.name}
              </h3>
            </div>
          </div>
        ) : (
          <>
            <span className="w-8 h-[2px] bg-[#C6A46A]/80 group-hover:w-12 transition-all duration-300 mb-4" aria-hidden="true" />
            <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
              {doctor.verificationStatus}
            </p>
            <h3 className="mt-2.5 font-[var(--font-display)] text-[19px] font-semibold text-[#10243A] leading-snug">
              {doctor.name}
            </h3>
          </>
        )}
        <div className="mt-2.5 space-y-1 text-[13px] text-[#687786]">
          <p>{doctor.qualification}</p>
          <p>{doctor.specialityName}</p>
        </div>

        <div className="pt-5 mt-auto">
          <div className="pt-4 border-t border-[#10243A]/8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onViewProfile(doctor)}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.05em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Profile
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>

            <Link
              to={`/patient-care?doctor=${doctor.id}${
                doctor.specialityId ? `&speciality=${doctor.specialityId}` : ''
              }#appointment-form`}
              className="inline-flex items-center justify-center bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] text-[11px] font-semibold tracking-[0.05em] uppercase px-3.5 py-2 rounded-[3px] transition-colors whitespace-nowrap shrink-0"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

interface DoctorProfileModalProps {
  doctor: DisplayDoctor | null;
  onClose: () => void;
}

export function DoctorProfileModal({ doctor, onClose }: DoctorProfileModalProps) {
  useEffect(() => {
    if (!doctor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doctor, onClose]);

  if (!doctor) return null;
  const safePhoto = doctor.photoUrl ? sanitizeUrl(doctor.photoUrl) : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#10243A]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-[4px] border border-[#10243A]/15 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-6 p-6 sm:p-8 bg-[#10243A] text-white">
          <div className="flex items-center gap-4">
            {safePhoto && (
              <img
                src={safePhoto}
                alt={doctor.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover object-top border-2 border-[#C6A46A]/60 shrink-0 bg-white/10"
              />
            )}
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C6A46A]">
                {doctor.verificationStatus}
              </p>
              <h2
                id="doctor-modal-title"
                className="mt-2 font-[var(--font-display)] text-[22px] sm:text-[26px] font-semibold leading-tight"
              >
                {doctor.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="w-10 h-10 rounded-[4px] border border-white/20 flex items-center justify-center text-white hover:border-[#C6A46A] hover:text-[#C6A46A] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3 p-4 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px]">
            <ShieldAlert className="w-5 h-5 text-[#C6A46A] shrink-0 mt-0.5" strokeWidth={1.6} />
            <p className="text-[13px] leading-relaxed text-[#263646]">
              <strong>Candidate Record Notice:</strong> This name appeared in public hospital or
              clinic listings. Current association with SJAS Super Specialty Hospital, degrees,
              speciality, experience, and photograph have not been independently verified here.
            </p>
          </div>

          <p className="text-[15px] leading-[1.7] text-[#687786]">{doctor.overview}</p>

          <dl className="divide-y divide-[#10243A]/10 border-t border-b border-[#10243A]/10 text-[14px]">
            <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#687786]">Verification Status</dt>
              <dd className="font-medium text-[#10243A]">{doctor.verificationStatus}</dd>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#687786]">Medical Qualification</dt>
              <dd className="font-medium text-[#10243A]">{doctor.qualification}</dd>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#687786]">Speciality</dt>
              <dd className="font-medium text-[#10243A]">{doctor.specialityName}</dd>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#687786]">Verified Experience</dt>
              <dd className="font-medium text-[#10243A]">{doctor.experience}</dd>
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#687786] inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.6} />
                OPD Schedule
              </dt>
              <dd className="font-medium text-[#10243A]">{doctor.consultationDays}</dd>
            </div>
          </dl>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link
              to={`/patient-care?doctor=${doctor.id}${
                doctor.specialityId ? `&speciality=${doctor.specialityId}` : ''
              }#appointment-form`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[13px] tracking-[0.06em] uppercase px-6 py-3 rounded-[4px] transition-colors"
            >
              <Calendar className="w-4 h-4" strokeWidth={1.7} />
              Book Appointment
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center border border-[#10243A]/15 hover:border-[#10243A]/40 text-[#10243A] font-medium text-[13px] tracking-[0.06em] uppercase px-6 py-3 rounded-[4px] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

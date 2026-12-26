import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, Loader2, Phone, ShieldAlert } from 'lucide-react';
import { FAQ_ITEMS, PATIENT_GUIDANCE_ITEMS } from '../data/hospitalData';
import { useSiteContent } from '../context/SiteContentContext';
import { submitAppointmentRequest } from '../lib/cmsService';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero, SectionHeading } from '../components/SectionHeading';
import { FaqAccordion } from '../components/FaqAccordion';

interface FormValues {
  fullName: string;
  mobile: string;
  email: string;
  speciality: string;
  preferredDoctor: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

export function PatientCarePage() {
  const { general, doctors, departments, getPage } = useSiteContent();
  const page = getPage('patient-care');

  usePageMeta(
    page?.seoTitle || 'Patient Care & Appointments — SJAS Super Specialty Hospital',
    page?.seoDescription ||
      'Request an appointment enquiry, review visit preparation guidance, and read frequently asked questions for SJAS Super Specialty Hospital, Dhanbad.',
  );

  const [searchParams] = useSearchParams();
  const initialSpeciality = searchParams.get('speciality') ?? '';
  const initialDoctor = searchParams.get('doctor') ?? '';
  const validInitial = departments.some((s) => s.id === initialSpeciality) ? initialSpeciality : '';
  const validDoctor = doctors.some((d) => d.id === initialDoctor) ? initialDoctor : '';

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    mobile: '',
    email: '',
    speciality: validInitial,
    preferredDoctor: validDoctor,
    preferredDate: '',
    preferredTime: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    id: string;
    name: string;
    specialityName: string;
    date: string;
  } | null>(null);

  useEffect(() => {
    if (validInitial || validDoctor) {
      setValues((prev) => ({
        ...prev,
        speciality: validInitial || prev.speciality,
        preferredDoctor: validDoctor || prev.preferredDoctor,
      }));
    }
  }, [validInitial, validDoctor]);

  const validate = (data: FormValues): FormErrors => {
    const next: FormErrors = {};
    if (!data.fullName.trim() || data.fullName.trim().length < 2) {
      next.fullName = 'Please enter the patient’s full name.';
    }
    const digitsOnly = data.mobile.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      next.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address or leave this field blank.';
    }
    if (!data.speciality) {
      next.speciality = 'Please select a department or speciality.';
    }
    if (!data.preferredDate) {
      next.preferredDate = 'Please select a preferred consultation date.';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(`${data.preferredDate}T00:00:00`);
      if (chosen < today) {
        next.preferredDate = 'Please choose today or a future date.';
      }
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    setSubmittedRef(null);

    const dept = departments.find((s) => s.id === values.speciality);
    const docRecord = doctors.find((d) => d.id === values.preferredDoctor);
    const specialityName = dept?.name ?? values.speciality;

    try {
      const id = await submitAppointmentRequest({
        patientName: values.fullName,
        mobile: values.mobile,
        email: values.email,
        departmentId: dept?.id ?? values.speciality,
        departmentName: specialityName,
        doctorId: docRecord?.id ?? '',
        doctorName: docRecord?.name ?? '',
        preferredDate: values.preferredDate,
        preferredTime: values.preferredTime,
        message: values.message,
      });

      setSubmittedRef({
        id,
        name: values.fullName.trim(),
        specialityName,
        date: values.preferredDate,
      });
      setValues({
        fullName: '',
        mobile: '',
        email: '',
        speciality: '',
        preferredDoctor: '',
        preferredDate: '',
        preferredTime: '',
        message: '',
      });
    } catch {
      setSubmitError(
        `We could not record your request online right now. Please call ${general.phoneDisplay} directly to schedule your visit.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  const matchingDoctors = values.speciality
    ? doctors.filter((d) => d.specialityId === null || d.specialityId === values.speciality)
    : doctors;

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Patient Care & Appointments'}
        currentPage="Patient Care"
        title={page?.heroTitle || 'Simple, Reassuring Patient Guidance.'}
        description={
          page?.heroDescription ||
          'Everything you need to prepare for a consultation at SJAS Super Specialty Hospital, Dhanbad—plus our appointment enquiry form.'
        }
      />

      <section id="appointment-form" className="bg-white py-16 sm:py-24 scroll-mt-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 space-y-8">
            <SectionHeading
              eyebrow="Appointment Request"
              title="Request a Consultation."
              description="Submit your preferred speciality and date below. Requests are saved directly to our hospital reception queue for administrator confirmation."
            />

            <div className="p-5 bg-[#EAF1F6] border border-[#10243A]/10 rounded-[4px] space-y-2.5">
              <div className="flex items-center gap-2 text-[#10243A] font-semibold text-[13px]">
                <ShieldAlert className="w-4 h-4 text-[#C6A46A] shrink-0" strokeWidth={1.7} />
                Confirmation Required Notice
              </div>
              <p className="text-[13px] leading-relaxed text-[#263646]">
                Submitting this form records a <strong>pending appointment request</strong> inside
                the SJAS Admin Portal. Your slot is <strong>not confirmed</strong> until an
                authorized hospital administrator reviews and confirms it.
              </p>
            </div>

            <div className="border-t border-[#10243A]/10 pt-6 space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995]">
                Direct Reception Desk
              </p>
              <a
                href={general.phoneHref}
                className="inline-flex items-center gap-2.5 text-[20px] font-[var(--font-display)] font-semibold text-[#10243A] hover:text-[#C6A46A] transition-colors tabular-nums"
              >
                <Phone className="w-5 h-5 text-[#C6A46A]" strokeWidth={1.7} />
                {general.phoneDisplay}
              </a>
              <p className="text-[13px] text-[#687786] leading-relaxed">
                {general.opdHoursLabel}
                <br />
                For urgent emergencies, please proceed directly to the 24×7 Emergency entrance.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] p-6 sm:p-9">
              {submittedRef && (
                <div
                  role="status"
                  className="mb-7 p-5 bg-white border border-[#4B9995]/50 rounded-[4px] flex items-start gap-3.5"
                >
                  <CheckCircle2
                    className="w-5 h-5 text-[#4B9995] shrink-0 mt-0.5"
                    strokeWidth={1.8}
                  />
                  <div className="text-[14px] leading-relaxed text-[#263646]">
                    <p className="font-semibold text-[#10243A]">
                      Appointment Request Received (Pending Hospital Confirmation)
                    </p>
                    <p className="mt-1 text-[#687786]">
                      Thank you, <strong>{submittedRef.name}</strong>. Your request (Ref:{' '}
                      <span className="font-mono text-[#10243A]">{submittedRef.id}</span>) for{' '}
                      <strong>{submittedRef.specialityName}</strong> on{' '}
                      <strong className="tabular-nums">{submittedRef.date}</strong> has been stored
                      for our reception desk. This is not yet a confirmed booking—please wait for
                      confirmation or call{' '}
                      <a
                        href={general.phoneHref}
                        className="text-[#10243A] font-medium underline underline-offset-2"
                      >
                        {general.phoneDisplay}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mb-6 p-4 bg-red-50 border border-red-200 rounded-[4px] flex items-start gap-2.5 text-[13px] text-red-800"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>{submitError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="appt-name"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Patient Full Name <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="appt-name"
                      type="text"
                      value={values.fullName}
                      onChange={(e) => setValues({ ...values, fullName: e.target.value })}
                      aria-invalid={Boolean(errors.fullName)}
                      placeholder="Enter full name"
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="appt-mobile"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Mobile Number <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="appt-mobile"
                      type="tel"
                      value={values.mobile}
                      onChange={(e) => setValues({ ...values, mobile: e.target.value })}
                      aria-invalid={Boolean(errors.mobile)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] tabular-nums focus:border-[#C6A46A] focus:outline-none"
                    />
                    {errors.mobile && (
                      <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="appt-email"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Email Address <span className="text-[#687786] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="appt-email"
                      type="email"
                      value={values.email}
                      onChange={(e) => setValues({ ...values, email: e.target.value })}
                      aria-invalid={Boolean(errors.email)}
                      placeholder="name@example.com"
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="appt-date"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Preferred Date <span className="text-[#B45309]">*</span>
                    </label>
                    <input
                      id="appt-date"
                      type="date"
                      min={minDate}
                      value={values.preferredDate}
                      onChange={(e) => setValues({ ...values, preferredDate: e.target.value })}
                      aria-invalid={Boolean(errors.preferredDate)}
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] tabular-nums focus:border-[#C6A46A] focus:outline-none"
                    />
                    {errors.preferredDate && (
                      <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.preferredDate}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="appt-speciality"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Select Speciality <span className="text-[#B45309]">*</span>
                    </label>
                    <select
                      id="appt-speciality"
                      value={values.speciality}
                      onChange={(e) => setValues({ ...values, speciality: e.target.value })}
                      aria-invalid={Boolean(errors.speciality)}
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none"
                    >
                      <option value="">Choose a speciality</option>
                      {departments.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    {errors.speciality && (
                      <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.speciality}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="appt-doctor"
                      className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                    >
                      Preferred Doctor <span className="text-[#687786] font-normal">(Optional)</span>
                    </label>
                    <select
                      id="appt-doctor"
                      value={values.preferredDoctor}
                      onChange={(e) => setValues({ ...values, preferredDoctor: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none"
                    >
                      <option value="">Any available specialist</option>
                      {matchingDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} (
                          {d.verificationStatus === 'Verified'
                            ? d.specialityName
                            : 'Pending Verification'}
                          )
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="appt-time"
                    className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                  >
                    Preferred Time Slot <span className="text-[#687786] font-normal">(Optional)</span>
                  </label>
                  <select
                    id="appt-time"
                    value={values.preferredTime}
                    onChange={(e) => setValues({ ...values, preferredTime: e.target.value })}
                    className="w-full h-11 px-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none"
                  >
                    <option value="">Any time / Flexible</option>
                    <option value="Morning (9:00 AM – 12:00 PM)">Morning (9:00 AM – 12:00 PM)</option>
                    <option value="Afternoon (12:00 PM – 4:00 PM)">Afternoon (12:00 PM – 4:00 PM)</option>
                    <option value="Evening (4:00 PM – 7:00 PM)">Evening (4:00 PM – 7:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="appt-message"
                    className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                  >
                    Additional Message <span className="text-[#687786] font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="appt-message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => setValues({ ...values, message: e.target.value })}
                    placeholder="Share preferred time window or general assistance needed (avoid sensitive medical history)."
                    className="w-full p-3.5 bg-white border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:border-[#C6A46A] focus:outline-none resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#C6A46A] hover:bg-[#B39054] disabled:opacity-65 text-[#10243A] font-semibold text-[13px] tracking-[0.08em] uppercase px-8 py-3.5 rounded-[4px] transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    'Submit Appointment Request'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F5F7FA] py-20 sm:py-24 border-t border-b border-[#10243A]/8">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Hospital Visit Preparation"
            title="Preparing for a Smooth Visit."
            description="General outpatient guidance below helps you prepare documentation and arrive comfortably."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PATIENT_GUIDANCE_ITEMS.map((item) => (
              <div
                key={item.number}
                className="bg-white border border-[#10243A]/10 rounded-[4px] p-7 flex flex-col"
              >
                <span className="font-[var(--font-display)] text-[12px] font-semibold text-[#C6A46A] tabular-nums">
                  {item.number}
                </span>
                <h3 className="mt-4 font-[var(--font-display)] text-[18px] font-semibold text-[#10243A]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.68] text-[#687786]">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-2.5 text-[12px] text-[#687786]">
            <Info className="w-4 h-4 text-[#C6A46A] shrink-0 mt-0.5" strokeWidth={1.6} />
            <p>Confirm specific visitor hours, admission deposits, and empanelled insurance desks with hospital reception prior to arrival.</p>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-white py-20 sm:py-24 scroll-mt-24">
        <div className="max-w-[920px] mx-auto px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Clear Answers Before You Visit."
            align="center"
          />
          <div className="mt-12">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </>
  );
}

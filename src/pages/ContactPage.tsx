import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { submitEnquiry } from '../lib/cmsService';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero, SectionHeading } from '../components/SectionHeading';

interface ContactValues {
  fullName: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export function ContactPage() {
  const { general, getPage } = useSiteContent();
  const page = getPage('contact');

  usePageMeta(
    page?.seoTitle || 'Contact Us — SJAS Super Specialty Hospital, Dhanbad',
    page?.seoDescription ||
      'Get in touch with SJAS Super Specialty Hospital in Dhanbad, Jharkhand. View location directions, hospital phone numbers, email, and general enquiry form.',
  );

  const [values, setValues] = useState<ContactValues>({
    fullName: '',
    mobile: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  const validate = (data: ContactValues): ContactErrors => {
    const next: ContactErrors = {};
    if (!data.fullName.trim() || data.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    const digits = data.mobile.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      next.mobile = 'Please enter a valid mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!data.subject.trim()) {
      next.subject = 'Please enter an enquiry subject.';
    }
    if (!data.message.trim() || data.message.trim().length < 10) {
      next.message = 'Please enter a brief message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    setSubmitted(null);

    try {
      await submitEnquiry({
        fullName: values.fullName,
        mobile: values.mobile,
        email: values.email,
        subject: values.subject,
        message: values.message,
      });
      setSubmitted(values.fullName.trim());
      setValues({
        fullName: '',
        mobile: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch {
      setSubmitError(
        `Unable to deliver your enquiry online right now. Please email ${general.email} or call ${general.phoneDisplay}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (general.whatsappNumber || '').replace(/\D/g, '');

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Contact & Directions'}
        currentPage="Contact Us"
        title={page?.heroTitle || 'Reach SJAS Super Specialty Hospital.'}
        description={
          page?.heroDescription ||
          'Hospital contact details, campus address in Dhanbad, and our general enquiry form.'
        }
      />

      <section className="bg-[#F5F7FA] border-b border-[#10243A]/10 py-14 sm:py-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-[#10243A]/10 rounded-[4px] p-6 flex flex-col">
            <MapPin className="w-5 h-5 text-[#C6A46A] mb-4" strokeWidth={1.6} />
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995]">
              Hospital Address
            </h2>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-[#10243A]">
              {general.fullAddress}
            </p>
          </div>

          <div className="bg-white border border-[#10243A]/10 rounded-[4px] p-6 flex flex-col">
            <Phone className="w-5 h-5 text-[#C6A46A] mb-4" strokeWidth={1.6} />
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995]">
              Phone Numbers
            </h2>
            <div className="mt-2.5 space-y-1.5 text-[14px] tabular-nums">
              <a
                href={general.phoneHref}
                className="block font-semibold text-[#10243A] hover:text-[#C6A46A] transition-colors"
              >
                {general.phoneDisplay}
              </a>
              <a
                href={`tel:${general.tollFreeDisplay.replace(/[^\d+]/g, '')}`}
                className="block text-[#687786] hover:text-[#10243A] transition-colors"
              >
                Toll-Free: {general.tollFreeDisplay}
              </a>
              <a
                href={`tel:${general.enquiryPhoneDisplay.replace(/[^\d+]/g, '')}`}
                className="block text-[#687786] hover:text-[#10243A] transition-colors"
              >
                Desk: {general.enquiryPhoneDisplay}
              </a>
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-medium text-[#4B9995] hover:text-[#10243A]"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Desk
                </a>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#10243A]/10 rounded-[4px] p-6 flex flex-col">
            <Mail className="w-5 h-5 text-[#C6A46A] mb-4" strokeWidth={1.6} />
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4B9995]">
              Email Address
            </h2>
            <a
              href={`mailto:${general.email}`}
              className="mt-2.5 text-[14px] font-medium text-[#10243A] hover:text-[#C6A46A] transition-colors break-all"
            >
              {general.email}
            </a>
            <p className="mt-2 text-[12px] text-[#687786]">
              For non-urgent administrative or department enquiries.
            </p>
          </div>

          <div className="bg-[#10243A] text-white rounded-[4px] p-6 flex flex-col">
            <Clock className="w-5 h-5 text-[#C6A46A] mb-4" strokeWidth={1.6} />
            <h2 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C6A46A]">
              Working Hours
            </h2>
            <p className="mt-2.5 text-[14px] font-medium text-white leading-snug">
              {general.emergencyLabel}
            </p>
            <p className="mt-2 text-[13px] text-slate-300 leading-relaxed">
              {general.opdHoursLabel}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Send a Message"
              title="General Enquiry Form."
              description="Questions regarding departments, visiting hours, or directions? Messages are sent directly to our hospital enquiry inbox."
            />

            {submitted && (
              <div
                role="status"
                className="mt-6 p-5 bg-[#F5F7FA] border border-[#4B9995]/50 rounded-[4px] flex items-start gap-3"
              >
                <CheckCircle2
                  className="w-5 h-5 text-[#4B9995] shrink-0 mt-0.5"
                  strokeWidth={1.8}
                />
                <p className="text-[14px] leading-relaxed text-[#263646]">
                  Thank you, <strong>{submitted}</strong>. Your enquiry has been saved for the SJAS
                  reception desk. For urgent matters, please call{' '}
                  <a href={general.phoneHref} className="underline text-[#10243A] font-medium">
                    {general.phoneDisplay}
                  </a>
                  .
                </p>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-6 p-4 bg-red-50 border border-red-200 rounded-[4px] flex items-start gap-2.5 text-[13px] text-red-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>{submitError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                  >
                    Full Name <span className="text-[#B45309]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={values.fullName}
                    onChange={(e) => setValues({ ...values, fullName: e.target.value })}
                    aria-invalid={Boolean(errors.fullName)}
                    placeholder="Your name"
                    className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-mobile"
                    className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                  >
                    Mobile Number <span className="text-[#B45309]">*</span>
                  </label>
                  <input
                    id="contact-mobile"
                    type="tel"
                    value={values.mobile}
                    onChange={(e) => setValues({ ...values, mobile: e.target.value })}
                    aria-invalid={Boolean(errors.mobile)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] tabular-nums focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                  />
                  {errors.mobile && (
                    <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.mobile}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                >
                  Email Address <span className="text-[#B45309]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => setValues({ ...values, email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                >
                  Subject <span className="text-[#B45309]">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) => setValues({ ...values, subject: e.target.value })}
                  aria-invalid={Boolean(errors.subject)}
                  placeholder="e.g. OPD schedule enquiry"
                  className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.subject}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-2"
                >
                  Message <span className="text-[#B45309]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={values.message}
                  onChange={(e) => setValues({ ...values, message: e.target.value })}
                  aria-invalid={Boolean(errors.message)}
                  placeholder="Write your enquiry..."
                  className="w-full p-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 text-[12px] text-[#B45309]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#C6A46A] hover:bg-[#B39054] disabled:opacity-65 text-[#10243A] font-semibold text-[13px] tracking-[0.08em] uppercase px-8 py-3.5 rounded-[4px] transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Enquiry...
                  </>
                ) : (
                  'Send Enquiry'
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <SectionHeading
              eyebrow="Location Map"
              title="Find Us in Dhanbad."
              description="Located near Binod Bihari Chowk along Bypass Road Bhuli. Confirm exact entrance pin in Google Maps before travelling."
            />

            <div className="mt-7 flex-1 min-h-[380px] flex flex-col bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] overflow-hidden">
              <iframe
                title="Map showing SJAS Super Specialty Hospital area on Bhuli Bye Pass Road, Pandarpala, Dhanbad"
                src={general.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[320px] border-0"
              />
              <div className="p-5 bg-white border-t border-[#10243A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[12px] text-[#687786] leading-relaxed">
                  Verify exact gate pin prior to departure · Pandarpala, Dhanbad - 828130
                </p>
                <a
                  href={general.mapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#10243A] hover:text-[#C6A46A] transition-colors whitespace-nowrap shrink-0"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
                </a>
              </div>
            </div>

            <p className="mt-4 text-[12px] leading-relaxed text-[#687786]">
              {general.verificationDisclaimer}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

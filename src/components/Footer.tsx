import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useSiteContent } from '../context/SiteContentContext';

export function Footer() {
  const { general, navigation, departments, design } = useSiteContent();
  const footerSpecialities = departments.filter((s) => s.featured && s.visible).slice(0, 6);
  const footerLinks = navigation.menuItems.filter((item) => item.visible).slice(0, 7);

  return (
    <footer className="bg-[#0B1929] text-slate-300 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4">
            <Link to="/" aria-label={`${general.hospitalName} — Home`} className="inline-block">
              {design.logoUrl ? (
                <img src={design.logoUrl} alt={general.hospitalName} className="h-10 w-auto object-contain" />
              ) : (
                <BrandMark variant="dark" />
              )}
            </Link>
            <p className="mt-5 text-[14px] leading-[1.7] text-slate-300/90 max-w-xs">
              {navigation.footerDescription}
            </p>
            <p className="mt-5 text-[12px] leading-relaxed text-slate-400 max-w-xs">
              {navigation.footerNote}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C6A46A]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <Link to={link.to} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C6A46A]">
              Key Specialities
            </h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {footerSpecialities.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/specialities?department=${item.id}`}
                    className="hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#C6A46A]">
              Contact & Location
            </h3>
            <ul className="mt-5 space-y-4 text-[14px]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A46A] mt-1 shrink-0" strokeWidth={1.6} />
                <span className="leading-[1.6] text-slate-300">{general.fullAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C6A46A] shrink-0" strokeWidth={1.6} />
                <a
                  href={general.phoneHref}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {general.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C6A46A] shrink-0" strokeWidth={1.6} />
                <a
                  href={`mailto:${general.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {general.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C6A46A] mt-1 shrink-0" strokeWidth={1.6} />
                <span className="leading-[1.55] text-slate-300">{general.emergencyLabel}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-slate-400">
          <p>
            © {new Date().getFullYear()} {navigation.copyrightText}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/patient-care#faq" className="hover:text-white transition-colors">
              Patient Notice & Privacy
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Hospital Enquiry
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#C6A46A] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

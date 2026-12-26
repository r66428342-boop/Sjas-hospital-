import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useSiteContent } from '../context/SiteContentContext';
import { sanitizeUrl } from '../lib/cmsService';

export function Header() {
  const { general, navigation, design } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const visibleLinks = navigation.menuItems.filter((item) => item.visible);
  const isNavyHeader = design.headerStyle === 'navy';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_6px_24px_rgba(16,36,58,0.08)]' : ''
      }`}
    >
      {navigation.showUtilityBar && (
        <div className="hidden md:block bg-[#10243A] text-slate-200 border-b border-white/10">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 h-9 flex items-center justify-between gap-6 text-[12px]">
            <div className="flex items-center gap-6 min-w-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-[#C6A46A] shrink-0" strokeWidth={1.6} />
                {general.city}
              </span>
              <span className="hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap text-slate-300">
                <Clock className="w-3.5 h-3.5 text-[#C6A46A] shrink-0" strokeWidth={1.6} />
                {general.emergencyLabel}
              </span>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <a
                href={general.phoneHref}
                className="inline-flex items-center gap-1.5 text-white hover:text-[#C6A46A] transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#C6A46A] shrink-0" strokeWidth={1.6} />
                {general.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      )}

      <div
        className={`backdrop-blur-sm border-b ${
          isNavyHeader
            ? 'bg-[#10243A]/98 border-white/10 text-white'
            : 'bg-white/98 border-[#10243A]/10 text-[#10243A]'
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 h-[64px] md:h-[74px] flex items-center justify-between gap-6">
          <Link
            to="/"
            className="focus-visible:outline-[#C6A46A] rounded-[2px] shrink-0"
            aria-label={`${general.hospitalName} — Home`}
          >
            {design.logoUrl && sanitizeUrl(design.logoUrl) ? (
              <img src={sanitizeUrl(design.logoUrl)} alt={general.hospitalName} className="h-10 w-auto object-contain" />
            ) : (
              <BrandMark variant={isNavyHeader ? 'dark' : 'light'} />
            )}
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-6 text-[14px] font-medium"
          >
            {visibleLinks.map((link) => (
              <NavLink
                key={link.id}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isNavyHeader
                      ? isActive
                        ? 'text-white'
                        : 'text-slate-300 hover:text-white'
                      : isActive
                        ? 'text-[#10243A]'
                        : 'text-[#687786] hover:text-[#10243A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#C6A46A] transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={navigation.headerCtaLink || '/patient-care#appointment-form'}
              className="hidden sm:inline-flex items-center justify-center bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[12px] tracking-[0.06em] uppercase px-5 py-2.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
            >
              {navigation.headerCtaText || 'Book Appointment'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[4px] border transition-colors cursor-pointer ${
                isNavyHeader
                  ? 'border-white/25 text-white'
                  : 'border-[#10243A]/15 text-[#10243A] hover:bg-[#F5F7FA]'
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.7} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.7} />
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-navigation-menu"
        className={`lg:hidden bg-white border-b border-[#10243A]/12 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen ? 'max-h-[580px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="px-5 sm:px-8 py-5 space-y-1">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#10243A]/8">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.id}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `py-3.5 text-[15px] font-medium flex items-center justify-between transition-colors ${
                    isActive ? 'text-[#10243A]' : 'text-[#687786] hover:text-[#10243A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && <span className="w-5 h-[2px] bg-[#C6A46A]" aria-hidden="true" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="pt-5 space-y-3 border-t border-[#10243A]/10">
            <Link
              to={navigation.headerCtaLink || '/patient-care#appointment-form'}
              className="w-full inline-flex items-center justify-center bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[13px] tracking-[0.06em] uppercase px-6 py-3.5 rounded-[4px] transition-colors"
            >
              {navigation.headerCtaText || 'Book Appointment'}
            </Link>
            <a
              href={general.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2 border border-[#10243A]/15 text-[#10243A] font-medium text-[14px] px-6 py-3 rounded-[4px] tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.6} />
              {general.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

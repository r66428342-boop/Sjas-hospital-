import { useState } from 'react';
import { Building2, ImageIcon } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/hospitalData';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  caption?: string;
}

export function EditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  caption,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`m-0 ${containerClassName}`}>
      <div className="relative w-full h-full overflow-hidden bg-[#EAF1F6]">
        {hasError ? (
          <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center p-8 text-center bg-[#EAF1F6] architectural-grid-light text-[#10243A]">
            <ImageIcon className="w-8 h-8 text-[#C6A46A] mb-3" strokeWidth={1.4} />
            <p className="text-xs tracking-[0.12em] uppercase text-[#687786] max-w-xs">{alt}</p>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`${className} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`}
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[12px] leading-relaxed text-[#687786]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

interface BuildingPlaceholderProps {
  className?: string;
  title?: string;
  subtitle?: string;
  showSources?: boolean;
}

/**
 * Honest architectural placeholder for the authentic SJAS building photograph.
 * Uses the exact label requested when the official image is unavailable.
 */
export function BuildingPlaceholder({
  className = '',
  title = 'OFFICIAL SJAS HOSPITAL PHOTOGRAPH TO BE ADDED',
  subtitle = 'Reserved exclusively for the verified SJAS Super Specialty Hospital building photograph in Dhanbad. No unrelated or AI-generated hospital building is substituted.',
  showSources = false,
}: BuildingPlaceholderProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#10243A] text-white architectural-grid ${className}`}
      role="img"
      aria-label="Official SJAS Hospital Photograph to be added — reserved for the authentic building exterior"
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.14] pointer-events-none"
        viewBox="0 0 600 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <line x1="0" y1="360" x2="600" y2="360" stroke="#C6A46A" strokeWidth="1" />
        <line x1="80" y1="90" x2="80" y2="360" stroke="#FFFFFF" strokeWidth="0.7" />
        <line x1="520" y1="90" x2="520" y2="360" stroke="#FFFFFF" strokeWidth="0.7" />
        <rect x="130" y="130" width="340" height="230" stroke="#FFFFFF" strokeWidth="0.7" />
        <line x1="243" y1="130" x2="243" y2="360" stroke="#FFFFFF" strokeWidth="0.5" />
        <line x1="357" y1="130" x2="357" y2="360" stroke="#FFFFFF" strokeWidth="0.5" />
        <line x1="130" y1="205" x2="470" y2="205" stroke="#C6A46A" strokeWidth="0.5" />
        <line x1="130" y1="282" x2="470" y2="282" stroke="#FFFFFF" strokeWidth="0.5" />
        <rect x="44" y="44" width="24" height="24" stroke="#C6A46A" strokeWidth="0.8" />
        <path d="M56 36V76M36 56H76" stroke="#C6A46A" strokeWidth="0.6" />
      </svg>

      <div className="relative z-10 w-full h-full flex flex-col justify-between p-7 sm:p-10">
        <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-4">
          <span className="text-[11px] tracking-[0.18em] uppercase text-[#C6A46A] font-medium">
            Authentic Campus Media Slot
          </span>
          <span className="text-[11px] tracking-[0.12em] uppercase text-slate-300 tabular-nums">
            16:9
          </span>
        </div>

        <div className="my-auto py-8 max-w-md">
          <Building2 className="w-7 h-7 text-[#C6A46A] mb-4" strokeWidth={1.35} />
          <p className="font-[var(--font-display)] text-[16px] sm:text-[18px] font-semibold tracking-[0.06em] text-white leading-snug">
            {title}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{subtitle}</p>
          {showSources && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px]">
              <a
                href={HOSPITAL_INFO.officialWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C6A46A] hover:text-white underline underline-offset-4 transition-colors"
              >
                sjashospitals.com
              </a>
              <span className="text-white/30" aria-hidden="true">
                ·
              </span>
              <a
                href={HOSPITAL_INFO.projectGalleryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C6A46A] hover:text-white underline underline-offset-4 transition-colors"
              >
                TRLS Project Gallery
              </a>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <span>Sri Ram Vihar, Bhuli Bye Pass Road, Dhanbad</span>
          <span className="text-[#C6A46A]">Official Image Pending</span>
        </div>
      </div>
    </div>
  );
}

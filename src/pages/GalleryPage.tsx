import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/SectionHeading';
import { FinalCtaSection } from '../components/FinalCtaSection';
import type { GalleryItemCms } from '../lib/cmsTypes';

export function GalleryPage() {
  const { gallery, getPage } = useSiteContent();
  const page = getPage('gallery');
  usePageMeta(
    page?.seoTitle || 'Gallery — SJAS Super Specialty Hospital, Dhanbad',
    page?.seoDescription || 'Explore hospital campus photos, diagnostic suites, and interiors at SJAS Super Specialty Hospital.',
  );

  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState<GalleryItemCms | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)))],
    [gallery],
  );

  const visible = gallery.filter((g) => category === 'All' || g.category === category);

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Media Archive'}
        currentPage="Gallery"
        title={page?.heroTitle || 'Hospital Gallery.'}
        description={
          page?.heroDescription ||
          'Browse campus photographs, diagnostic suites, and hospital interiors curated by SJAS administration.'
        }
      />

      <section className="bg-[#F5F7FA] border-b border-[#10243A]/10 py-6">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 flex items-center gap-2 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-[13px] font-medium rounded-[4px] whitespace-nowrap cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#10243A] text-white'
                  : 'bg-white border border-[#10243A]/12 text-[#263646] hover:border-[#C6A46A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          {visible.length === 0 ? (
            <p className="text-center text-[#687786] py-16">No published photographs in this category yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visible.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="text-left group bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[4px] overflow-hidden sjas-card-hover cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF1F6]">
                    <img
                      src={item.imageUrl}
                      alt={item.altText || item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1">
                    <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#4B9995]">
                      {item.category}
                    </p>
                    <h2 className="mt-1.5 font-[var(--font-display)] text-[18px] font-semibold text-[#10243A]">
                      {item.title}
                    </h2>
                    {item.description && (
                      <p className="mt-1.5 text-[13.5px] text-[#687786] leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1929]/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="max-w-4xl w-full bg-white rounded-[4px] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="relative bg-[#0B1929]">
              <img src={lightbox.imageUrl} alt={lightbox.altText || lightbox.title} className="w-full max-h-[70vh] object-contain mx-auto" />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#10243A]/85 text-white flex items-center justify-center hover:text-[#C6A46A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4B9995]">{lightbox.category}</p>
              <h3 className="mt-1 font-[var(--font-display)] text-[20px] font-semibold text-[#10243A]">{lightbox.title}</h3>
              {lightbox.description && <p className="mt-1 text-[14px] text-[#687786]">{lightbox.description}</p>}
            </div>
          </div>
        </div>
      )}

      <FinalCtaSection />
    </>
  );
}

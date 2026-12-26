import { useState } from 'react';
import { ArrowRight, Calendar, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/SectionHeading';
import { FinalCtaSection } from '../components/FinalCtaSection';
import type { BlogPostCms } from '../lib/cmsTypes';

export function BlogPage() {
  const { blogs, getPage } = useSiteContent();
  const page = getPage('blog');
  usePageMeta(
    page?.seoTitle || 'News & Blog — SJAS Super Specialty Hospital, Dhanbad',
    page?.seoDescription || 'Official announcements and health information published by SJAS Super Specialty Hospital.',
  );

  const [activePost, setActivePost] = useState<BlogPostCms | null>(null);

  return (
    <>
      <PageHero
        eyebrow={page?.heroEyebrow || 'Updates & Health Information'}
        currentPage="News & Blog"
        title={page?.heroTitle || 'News & Health Articles.'}
        description={
          page?.heroDescription ||
          'Official announcements, health awareness articles, and updates published by SJAS Super Specialty Hospital.'
        }
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10">
          {blogs.length === 0 ? (
            <div className="max-w-xl mx-auto text-center py-14 px-6 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px]">
              <h2 className="font-[var(--font-display)] text-[22px] font-semibold text-[#10243A]">
                No Published Articles Yet
              </h2>
              <p className="mt-2 text-[14px] text-[#687786]">
                Official hospital news, camp schedules, and health guidance articles published from
                the SJAS Admin Panel will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[4px] overflow-hidden sjas-card-hover flex flex-col"
                >
                  {post.featuredImage && (
                    <div className="aspect-[16/10] overflow-hidden bg-[#EAF1F6]">
                      <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-[11px] text-[#687786]">
                      <span className="font-semibold uppercase tracking-[0.14em] text-[#4B9995]">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3" /> {post.publishDate}
                      </span>
                    </div>
                    <h2 className="mt-2.5 font-[var(--font-display)] text-[19px] font-semibold text-[#10243A] leading-snug">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-[14px] text-[#687786] leading-relaxed flex-1">
                      {post.excerpt}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
                    >
                      Read Article <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-[#10243A]/70 flex items-center justify-center p-4"
          onClick={() => setActivePost(null)}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-[4px] shadow-2xl"
          >
            {activePost.featuredImage && (
              <img src={activePost.featuredImage} alt={activePost.title} className="w-full max-h-[320px] object-cover" />
            )}
            <div className="p-6 sm:p-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4B9995]">
                    {activePost.category} · {activePost.publishDate}
                  </p>
                  <h2 className="mt-2 font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
                    {activePost.title}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[#687786]">By {activePost.authorName}</p>
                </div>
                <button type="button" onClick={() => setActivePost(null)} className="text-[#687786] hover:text-[#10243A] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 text-[15px] leading-[1.8] text-[#263646] whitespace-pre-line">
                {activePost.content}
              </div>
            </div>
          </article>
        </div>
      )}

      <FinalCtaSection />
    </>
  );
}

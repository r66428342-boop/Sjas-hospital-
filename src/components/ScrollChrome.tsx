import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollChrome() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(ratio);
      setShowTop(scrollTop > 520);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Subtle champagne-gold reading progress hairline */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none origin-left bg-[#C6A46A]"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      {/* Refined floating Back to Top affordance */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        className={`fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-[#10243A] text-[#C6A46A] border border-[#C6A46A]/45 shadow-[0_10px_28px_rgba(16,36,58,0.28)] flex items-center justify-center hover:bg-[#173451] hover:border-[#C6A46A] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
          showTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4 h-4" strokeWidth={1.9} />
      </button>
    </>
  );
}

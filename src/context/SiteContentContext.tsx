import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db, testConnection } from '../lib/firebase';
import { recordDailyVisit } from '../lib/cmsService';
import {
  DEFAULT_BLOGS,
  DEFAULT_DEPARTMENTS,
  DEFAULT_DESIGN_CONFIG,
  DEFAULT_DOCTORS,
  DEFAULT_GALLERY,
  DEFAULT_GENERAL_CONFIG,
  DEFAULT_HERO_CONFIG,
  DEFAULT_NAVIGATION_CONFIG,
  DEFAULT_PAGES,
  DEFAULT_SEO_CONFIG,
  DEFAULT_SERVICES,
} from '../lib/cmsDefaults';
import type {
  BlogPostCms,
  DepartmentCms,
  DesignConfig,
  DoctorCms,
  GalleryItemCms,
  GeneralConfig,
  HeroConfig,
  NavigationConfig,
  PageContentDoc,
  SeoConfig,
  ServiceCms,
} from '../lib/cmsTypes';

interface SiteContentValue {
  general: GeneralConfig;
  hero: HeroConfig;
  design: DesignConfig;
  navigation: NavigationConfig;
  seo: SeoConfig;
  pages: PageContentDoc[];
  doctors: DoctorCms[];
  departments: DepartmentCms[];
  services: ServiceCms[];
  gallery: GalleryItemCms[];
  blogs: BlogPostCms[];
  hasLiveData: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  getPage: (pageId: string) => PageContentDoc | undefined;
}

const SiteContentContext = createContext<SiteContentValue | null>(null);

function applyDesignTokens(design: DesignConfig, seo: SeoConfig) {
  const root = document.documentElement;
  if (design.primaryColor) root.style.setProperty('--color-sjas-navy', design.primaryColor);
  if (design.secondaryColor) root.style.setProperty('--color-sjas-royal', design.secondaryColor);
  if (design.accentColor) root.style.setProperty('--color-sjas-gold', design.accentColor);
  if (design.backgroundColor) root.style.setProperty('--color-sjas-white', design.backgroundColor);
  if (design.softSurfaceColor) root.style.setProperty('--color-sjas-soft', design.softSurfaceColor);
  root.style.setProperty('--sjas-radius', `${design.borderRadiusPx ?? 4}px`);

  if (design.headingFont) {
    root.style.setProperty('--font-display', `"${design.headingFont}", system-ui, -apple-system, sans-serif`);
  }
  if (design.bodyFont) {
    root.style.setProperty('--font-sans', `"${design.bodyFont}", system-ui, -apple-system, sans-serif`);
  }

  if (design.faviconUrl && (design.faviconUrl.startsWith('https://') || design.faviconUrl.startsWith('/'))) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = design.faviconUrl;
  }

  // Indexing meta tag control
  let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!seo.allowIndexing) {
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
  } else if (robots) {
    robots.content = 'index, follow';
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [general, setGeneral] = useState<GeneralConfig>(DEFAULT_GENERAL_CONFIG);
  const [hero, setHero] = useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [design, setDesign] = useState<DesignConfig>(DEFAULT_DESIGN_CONFIG);
  const [navigation, setNavigation] = useState<NavigationConfig>(DEFAULT_NAVIGATION_CONFIG);
  const [seo, setSeo] = useState<SeoConfig>(DEFAULT_SEO_CONFIG);
  const [pages, setPages] = useState<PageContentDoc[]>(DEFAULT_PAGES);
  const [doctors, setDoctors] = useState<DoctorCms[]>(DEFAULT_DOCTORS);
  const [departments, setDepartments] = useState<DepartmentCms[]>(DEFAULT_DEPARTMENTS);
  const [services, setServices] = useState<ServiceCms[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItemCms[]>(DEFAULT_GALLERY);
  const [blogs, setBlogs] = useState<BlogPostCms[]>(DEFAULT_BLOGS);
  const [hasLiveData, setHasLiveData] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadLiveContent = useCallback(async () => {
    try {
      const [
        genSnap,
        heroSnap,
        designSnap,
        navSnap,
        seoSnap,
        pagesSnap,
        doctorsSnap,
        deptsSnap,
        servicesSnap,
        gallerySnap,
        blogsSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'siteConfig', 'general')).catch(() => null),
        getDoc(doc(db, 'siteConfig', 'hero')).catch(() => null),
        getDoc(doc(db, 'siteConfig', 'design')).catch(() => null),
        getDoc(doc(db, 'siteConfig', 'navigation')).catch(() => null),
        getDoc(doc(db, 'siteConfig', 'seo')).catch(() => null),
        getDocs(query(collection(db, 'pages'), where('published', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'doctors'), where('published', '==', true), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'departments'), where('visible', '==', true), limit(150))).catch(() => null),
        getDocs(query(collection(db, 'services'), where('enabled', '==', true), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'gallery'), where('published', '==', true), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'blogs'), where('status', '==', 'published'), limit(100))).catch(() => null),
      ]);

      let foundAny = false;

      if (genSnap?.exists()) {
        setGeneral({ ...DEFAULT_GENERAL_CONFIG, ...(genSnap.data() as GeneralConfig) });
        foundAny = true;
      }
      if (heroSnap?.exists()) {
        setHero({ ...DEFAULT_HERO_CONFIG, ...(heroSnap.data() as HeroConfig) });
        foundAny = true;
      }
      if (designSnap?.exists()) {
        setDesign({ ...DEFAULT_DESIGN_CONFIG, ...(designSnap.data() as DesignConfig) });
        foundAny = true;
      }
      if (navSnap?.exists()) {
        setNavigation({ ...DEFAULT_NAVIGATION_CONFIG, ...(navSnap.data() as NavigationConfig) });
        foundAny = true;
      }
      if (seoSnap?.exists()) {
        setSeo({ ...DEFAULT_SEO_CONFIG, ...(seoSnap.data() as SeoConfig) });
        foundAny = true;
      }

      if (pagesSnap && !pagesSnap.empty) {
        setPages(pagesSnap.docs.map((d) => ({ ...(d.data() as PageContentDoc), id: d.id })));
        foundAny = true;
      }
      if (doctorsSnap && !doctorsSnap.empty) {
        setDoctors(
          doctorsSnap.docs
            .map((d) => ({ ...(d.data() as DoctorCms), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        );
        foundAny = true;
      }
      if (deptsSnap && !deptsSnap.empty) {
        setDepartments(
          deptsSnap.docs
            .map((d) => ({ ...(d.data() as DepartmentCms), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        );
        foundAny = true;
      }
      if (servicesSnap && !servicesSnap.empty) {
        setServices(
          servicesSnap.docs
            .map((d) => ({ ...(d.data() as ServiceCms), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        );
        foundAny = true;
      }
      if (gallerySnap && !gallerySnap.empty) {
        setGallery(
          gallerySnap.docs
            .map((d) => ({ ...(d.data() as GalleryItemCms), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
        );
        foundAny = true;
      }
      if (blogsSnap && !blogsSnap.empty) {
        setBlogs(
          blogsSnap.docs
            .map((d) => ({ ...(d.data() as BlogPostCms), id: d.id }))
            .sort((a, b) => (b.publishDate ?? '').localeCompare(a.publishDate ?? '')),
        );
        foundAny = true;
      }

      setHasLiveData(foundAny);
    } catch {
      // Keep default SJAS data seamlessly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadLiveContent();
    if (!window.location.pathname.startsWith('/admin')) {
      void recordDailyVisit();
    }
  }, [loadLiveContent]);

  useEffect(() => {
    applyDesignTokens(design, seo);
  }, [design, seo]);

  const getPage = useCallback(
    (pageId: string) => pages.find((p) => p.id === pageId),
    [pages],
  );

  return (
    <SiteContentContext.Provider
      value={{
        general,
        hero,
        design,
        navigation,
        seo,
        pages,
        doctors,
        departments,
        services,
        gallery,
        blogs,
        hasLiveData,
        loading,
        refresh: loadLiveContent,
        getPage,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}

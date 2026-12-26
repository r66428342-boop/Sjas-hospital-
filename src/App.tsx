import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollChrome } from './components/ScrollChrome';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { SpecialitiesPage } from './pages/SpecialitiesPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { PatientCarePage } from './pages/PatientCarePage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { BlogPage } from './pages/BlogPage';
import { PatientPortalPage } from './pages/PatientPortalPage';

const AdminApp = lazy(() => import('./admin/AdminApp'));

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#0D1E31] flex items-center justify-center text-white gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-[#C6A46A]" />
            <span className="text-[14px]">Loading SJAS Admin CMS...</span>
          </div>
        }
      >
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#263646]">
      <ScrollChrome />
      <Header />
      <main id="main-content" className="flex-1">
        <div key={location.pathname} className="animate-page-enter">
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/specialities" element={<SpecialitiesPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/patient-care" element={<PatientCarePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/patient-portal" element={<PatientPortalPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SiteContentProvider>
        <BrowserRouter>
          <ScrollManager />
          <AppShell />
        </BrowserRouter>
      </SiteContentProvider>
    </AuthProvider>
  );
}

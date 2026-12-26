import { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteContent } from '../context/SiteContentContext';
import {
  fetchAdminInvites,
  fetchAdminUsers,
  fetchAllAppointments,
  fetchAllBlogs,
  fetchAllDepartments,
  fetchAllDoctors,
  fetchAllEnquiries,
  fetchAllGallery,
  fetchAllMedia,
  fetchAllPages,
  fetchAllServices,
  fetchAuditLogs,
  fetchBackups,
  fetchSiteStats,
} from '../lib/cmsService';
import type {
  AdminInviteRecord,
  AdminUserRecord,
  AppointmentRecord,
  AuditLogRecord,
  BackupRecord,
  BlogPostCms,
  DepartmentCms,
  DoctorCms,
  EnquiryRecord,
  GalleryItemCms,
  MediaAssetCms,
  PageContentDoc,
  ServiceCms,
  SiteStatRecord,
} from '../lib/cmsTypes';
import { AdminLayout, type AdminSection } from './AdminLayout';
import { AdminLoginPage } from './AdminLoginPage';
import { ToastProvider } from './components/AdminUi';
import { DashboardModule } from './modules/DashboardModule';
import { HeroManagerModule, PagesManagerModule } from './modules/HeroAndPagesModule';
import {
  DepartmentsManagerModule,
  DoctorsManagerModule,
  ServicesManagerModule,
} from './modules/DirectoryModules';
import { AppointmentsManagerModule, EnquiriesManagerModule } from './modules/PatientDeskModules';
import {
  BlogManagerModule,
  GalleryManagerModule,
  MediaLibraryModule,
} from './modules/MediaAndContentModules';
import {
  BackupAndSecurityModule,
  DesignSettingsModule,
  GeneralSettingsModule,
  NavigationManagerModule,
  SeoSettingsModule,
  UsersManagerModule,
} from './modules/AppearanceAndSystemModules';

function AdminWorkspace() {
  const { authReady, isAuthorizedAdmin, isSuperAdmin, canManageContent, canManageAppointments } =
    useAuth();
  const siteContent = useSiteContent();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  const [pages, setPages] = useState<PageContentDoc[]>(siteContent.pages);
  const [doctors, setDoctors] = useState<DoctorCms[]>(siteContent.doctors);
  const [departments, setDepartments] = useState<DepartmentCms[]>(siteContent.departments);
  const [services, setServices] = useState<ServiceCms[]>(siteContent.services);
  const [gallery, setGallery] = useState<GalleryItemCms[]>(siteContent.gallery);
  const [blogs, setBlogs] = useState<BlogPostCms[]>(siteContent.blogs);
  const [media, setMedia] = useState<MediaAssetCms[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [invites, setInvites] = useState<AdminInviteRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [stats, setStats] = useState<SiteStatRecord[]>([]);

  const refreshAll = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    try {
      await siteContent.refresh();

      const tasks: Promise<void>[] = [
        fetchAllDoctors()
          .then((d) => {
            if (d.length > 0) setDoctors(d);
            else setDoctors(siteContent.doctors);
          })
          .catch(() => undefined),
        fetchAllDepartments()
          .then((d) => {
            if (d.length > 0) setDepartments(d);
            else setDepartments(siteContent.departments);
          })
          .catch(() => undefined),
        fetchAllServices()
          .then((s) => {
            if (s.length > 0) setServices(s);
            else setServices(siteContent.services);
          })
          .catch(() => undefined),
        fetchAllGallery()
          .then((g) => {
            if (g.length > 0) setGallery(g);
            else setGallery(siteContent.gallery);
          })
          .catch(() => undefined),
        fetchAllPages()
          .then((p) => {
            if (p.length > 0) setPages(p);
            else setPages(siteContent.pages);
          })
          .catch(() => undefined),
        fetchSiteStats(14).then(setStats).catch(() => undefined),
      ];

      if (canManageContent) {
        tasks.push(
          fetchAllBlogs().then(setBlogs).catch(() => undefined),
          fetchAllMedia().then(setMedia).catch(() => undefined),
        );
      }

      if (canManageAppointments) {
        tasks.push(
          fetchAllAppointments().then(setAppointments).catch(() => undefined),
          fetchAllEnquiries().then(setEnquiries).catch(() => undefined),
        );
      }

      if (isSuperAdmin) {
        tasks.push(
          fetchAdminUsers().then(setAdminUsers).catch(() => undefined),
          fetchAdminInvites().then(setInvites).catch(() => undefined),
          fetchAuditLogs(100).then(setAuditLogs).catch(() => undefined),
          fetchBackups().then(setBackups).catch(() => undefined),
        );
      }

      await Promise.all(tasks);
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin, isSuperAdmin, canManageContent, canManageAppointments]);

  useEffect(() => {
    document.title = 'Admin Dashboard — SJAS Super Specialty Hospital';
    if (authReady && isAuthorizedAdmin) {
      void refreshAll();
    }
  }, [authReady, isAuthorizedAdmin, refreshAll]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0D1E31] flex items-center justify-center text-white gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-[#C6A46A]" />
        <span className="text-[14px]">Verifying administrator session...</span>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return <AdminLoginPage />;
  }

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;

  const denyPanel = (
    <div className="bg-white border border-[#10243A]/10 rounded-[6px] p-10 text-center max-w-lg mx-auto">
      <ShieldAlert className="w-8 h-8 text-[#C6A46A] mx-auto mb-3" />
      <h2 className="font-[var(--font-display)] text-[20px] font-semibold text-[#10243A]">
        Role Access Restricted
      </h2>
      <p className="mt-2 text-[13.5px] text-[#687786]">
        Your current administrator role does not have permission to open this module.
      </p>
    </div>
  );

  return (
    <AdminLayout
      activeSection={section}
      onSelectSection={setSection}
      globalSearch={globalSearch}
      onGlobalSearch={setGlobalSearch}
      pendingCount={pendingCount}
    >
      {loadingData && (
        <div className="mb-4 px-3.5 py-2 bg-[#EAF1F6] border border-[#10243A]/10 rounded-[4px] flex items-center gap-2 text-[12px] text-[#10243A]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6A46A]" />
          Synchronizing live data with Firestore...
        </div>
      )}

      {section === 'dashboard' && (
        <DashboardModule
          hasLiveData={siteContent.hasLiveData}
          doctors={doctors}
          departments={departments}
          appointments={appointments}
          enquiries={enquiries}
          stats={stats}
          auditLogs={auditLogs}
          onNavigate={setSection}
          onRefreshAll={refreshAll}
        />
      )}

      {section === 'hero' &&
        (canManageContent ? (
          <HeroManagerModule hero={siteContent.hero} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'pages' &&
        (canManageContent ? <PagesManagerModule pages={pages} onSaved={refreshAll} /> : denyPanel)}

      {section === 'doctors' &&
        (canManageContent ? (
          <DoctorsManagerModule
            doctors={doctors}
            departments={departments}
            globalSearch={globalSearch}
            onSaved={refreshAll}
          />
        ) : (
          denyPanel
        ))}

      {section === 'departments' &&
        (canManageContent ? (
          <DepartmentsManagerModule departments={departments} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'services' &&
        (canManageContent ? (
          <ServicesManagerModule services={services} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'appointments' &&
        (canManageAppointments ? (
          <AppointmentsManagerModule
            appointments={appointments}
            doctors={doctors}
            globalSearch={globalSearch}
            onSaved={refreshAll}
          />
        ) : (
          denyPanel
        ))}

      {section === 'enquiries' &&
        (canManageAppointments ? (
          <EnquiriesManagerModule
            enquiries={enquiries}
            globalSearch={globalSearch}
            onSaved={refreshAll}
          />
        ) : (
          denyPanel
        ))}

      {section === 'gallery' &&
        (canManageContent ? (
          <GalleryManagerModule gallery={gallery} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'blogs' &&
        (canManageContent ? <BlogManagerModule blogs={blogs} onSaved={refreshAll} /> : denyPanel)}

      {section === 'media' &&
        (canManageContent ? <MediaLibraryModule media={media} onSaved={refreshAll} /> : denyPanel)}

      {section === 'design' &&
        (canManageContent ? (
          <DesignSettingsModule design={siteContent.design} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'navigation' &&
        (canManageContent ? (
          <NavigationManagerModule navigation={siteContent.navigation} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'seo' &&
        (canManageContent ? (
          <SeoSettingsModule seo={siteContent.seo} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'users' &&
        (isSuperAdmin ? (
          <UsersManagerModule adminUsers={adminUsers} invites={invites} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'backup' &&
        (isSuperAdmin ? (
          <BackupAndSecurityModule backups={backups} auditLogs={auditLogs} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}

      {section === 'settings' &&
        (isSuperAdmin ? (
          <GeneralSettingsModule general={siteContent.general} onSaved={refreshAll} />
        ) : (
          denyPanel
        ))}
    </AdminLayout>
  );
}

export default function AdminApp() {
  return (
    <ToastProvider>
      <AdminWorkspace />
    </ToastProvider>
  );
}

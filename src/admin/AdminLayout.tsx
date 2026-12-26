import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bell,
  Building2,
  CalendarCheck,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  Image,
  KeyRound,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Palette,
  Search,
  Settings,
  Shield,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { AdminBadge, useToast } from './components/AdminUi';

export type AdminSection =
  | 'dashboard'
  | 'pages'
  | 'hero'
  | 'doctors'
  | 'departments'
  | 'services'
  | 'appointments'
  | 'enquiries'
  | 'gallery'
  | 'blogs'
  | 'media'
  | 'design'
  | 'navigation'
  | 'seo'
  | 'users'
  | 'backup'
  | 'settings';

interface NavEntry {
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
  group: string;
  access: 'all' | 'content' | 'appointments' | 'super';
}

export const ADMIN_NAV_ITEMS: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview', access: 'all' },
  { id: 'hero', label: 'Hero & Homepage', icon: LayoutTemplate, group: 'Content CMS', access: 'content' },
  { id: 'pages', label: 'Website Management', icon: FileText, group: 'Content CMS', access: 'content' },
  { id: 'doctors', label: 'Doctors', icon: Stethoscope, group: 'Hospital Directory', access: 'content' },
  { id: 'departments', label: 'Departments', icon: Building2, group: 'Hospital Directory', access: 'content' },
  { id: 'services', label: 'Services & Diagnostics', icon: Activity, group: 'Hospital Directory', access: 'content' },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck, group: 'Patient Desk', access: 'appointments' },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare, group: 'Patient Desk', access: 'appointments' },
  { id: 'gallery', label: 'Gallery', icon: Image, group: 'Media & Publishing', access: 'content' },
  { id: 'blogs', label: 'Blog & News', icon: Newspaper, group: 'Media & Publishing', access: 'content' },
  { id: 'media', label: 'Media Library', icon: FolderOpen, group: 'Media & Publishing', access: 'content' },
  { id: 'design', label: 'Design Settings', icon: Palette, group: 'Appearance & SEO', access: 'content' },
  { id: 'navigation', label: 'Header & Footer', icon: LayoutTemplate, group: 'Appearance & SEO', access: 'content' },
  { id: 'seo', label: 'SEO Settings', icon: Globe, group: 'Appearance & SEO', access: 'content' },
  { id: 'users', label: 'User Management', icon: Users, group: 'System & Security', access: 'super' },
  { id: 'backup', label: 'Backup & Security', icon: DatabaseBackup, group: 'System & Security', access: 'super' },
  { id: 'settings', label: 'General Settings', icon: Settings, group: 'System & Security', access: 'super' },
];

export function AdminLayout({
  activeSection,
  onSelectSection,
  globalSearch,
  onGlobalSearch,
  pendingCount,
  children,
}: {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  globalSearch: string;
  onGlobalSearch: (val: string) => void;
  pendingCount: number;
  children: ReactNode;
}) {
  const { user, adminProfile, role, isSuperAdmin, canManageContent, canManageAppointments, logout, changeOwnPassword } =
    useAuth();
  const { pushToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const visibleItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.access === 'all') return true;
    if (item.access === 'super') return isSuperAdmin;
    if (item.access === 'content') return canManageContent;
    if (item.access === 'appointments') return canManageAppointments;
    return false;
  });

  const groups = Array.from(new Set(visibleItems.map((i) => i.group)));

  const roleLabel =
    role === 'super_admin'
      ? 'Super Admin'
      : role === 'content_manager'
        ? 'Content Manager'
        : 'Appointment Manager';

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 8) {
      pushToast('error', 'New password must be at least 8 characters.');
      return;
    }
    setPwBusy(true);
    try {
      await changeOwnPassword(currentPw, newPw);
      pushToast('success', 'Password updated successfully.');
      setCurrentPw('');
      setNewPw('');
      setPwModalOpen(false);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPwBusy(false);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#10243A] text-slate-200">
      <div className="h-[68px] px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <BrandMark variant="dark" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group}>
            <p className="px-3 mb-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#C6A46A]/85">
              {group}
            </p>
            <div className="space-y-0.5">
              {visibleItems
                .filter((i) => i.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectSection(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C6A46A] text-[#10243A] font-semibold'
                          : 'text-slate-200/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {(item.id === 'appointments' || item.id === 'enquiries') && pendingCount > 0 && item.id === 'appointments' && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                            active ? 'bg-[#10243A] text-white' : 'bg-[#C6A46A] text-[#10243A]'
                          }`}
                        >
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        <button
          type="button"
          onClick={() => setPwModalOpen(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] text-slate-300 hover:bg-white/10 hover:text-white rounded-[4px] cursor-pointer"
        >
          <KeyRound className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.7} />
          Change Password
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] text-red-200 hover:bg-red-500/20 hover:text-white rounded-[4px] cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.7} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-[#10243A]/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-[270px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-[68px] bg-white border-b border-[#10243A]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 rounded-[4px] border border-[#10243A]/15 flex items-center justify-center text-[#10243A] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="w-4 h-4 text-[#687786] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearch(e.target.value)}
                placeholder="Search doctors, pages, appointments..."
                className="w-full h-9 pl-9 pr-3 bg-[#F5F7FA] border border-[#10243A]/12 rounded-[4px] text-[13px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#10243A] hover:text-[#C6A46A] border border-[#10243A]/15 rounded-[4px] px-3 py-1.5 transition-colors whitespace-nowrap"
            >
              View Live Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {canManageAppointments && (
              <button
                type="button"
                onClick={() => onSelectSection('appointments')}
                aria-label="Pending notifications"
                className="relative w-9 h-9 rounded-[4px] border border-[#10243A]/12 flex items-center justify-center text-[#10243A] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C6A46A] text-[#10243A] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </button>
            )}

            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-[#10243A]/10">
              <div className="text-right">
                <p className="text-[12.5px] font-semibold text-[#10243A] leading-tight max-w-[160px] truncate">
                  {adminProfile?.displayName || user?.email?.split('@')[0] || 'Admin'}
                </p>
                <p className="text-[10.5px] text-[#687786] leading-tight">{roleLabel}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#10243A] text-[#C6A46A] flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
            </div>
          </div>
        </header>

        {/* Active Module Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 md:hidden">
            <AdminBadge tone="gold">{roleLabel}</AdminBadge>
            <Link to="/" className="text-[12px] font-medium text-[#10243A] underline">
              View Live Site
            </Link>
          </div>
          {children}
        </main>
      </div>

      {/* Change Password Modal */}
      {pwModalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#10243A]/60"
          onClick={() => setPwModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-[var(--font-display)] text-[18px] font-semibold text-[#10243A]">
                Change Account Password
              </h3>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="text-[#687786] hover:text-[#10243A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[12.5px] text-[#687786] mb-4">
              Works for Email/Password administrator accounts. Google Sign-In accounts manage their
              password directly in Google Account settings.
            </p>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwModalOpen(false)}
                  className="px-4 py-2 text-[13px] border border-[#10243A]/15 rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwBusy}
                  className="px-4 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] disabled:opacity-60 cursor-pointer"
                >
                  {pwBusy ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

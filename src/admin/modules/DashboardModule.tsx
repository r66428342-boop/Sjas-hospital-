import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  DatabaseZap,
  Eye,
  Loader2,
  MessageSquare,
  Stethoscope,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { initializeCmsDatabase, formatTimestamp } from '../../lib/cmsService';
import type {
  AppointmentRecord,
  AuditLogRecord,
  DepartmentCms,
  DoctorCms,
  EnquiryRecord,
  SiteStatRecord,
} from '../../lib/cmsTypes';
import type { AdminSection } from '../AdminLayout';
import { AdminBadge, AdminCard, useToast } from '../components/AdminUi';

export function DashboardModule({
  hasLiveData,
  doctors,
  departments,
  appointments,
  enquiries,
  stats,
  auditLogs,
  onNavigate,
  onRefreshAll,
}: {
  hasLiveData: boolean;
  doctors: DoctorCms[];
  departments: DepartmentCms[];
  appointments: AppointmentRecord[];
  enquiries: EnquiryRecord[];
  stats: SiteStatRecord[];
  auditLogs: AuditLogRecord[];
  onNavigate: (section: AdminSection) => void;
  onRefreshAll: () => Promise<void>;
}) {
  const { isSuperAdmin, canManageContent, canManageAppointments, role } = useAuth();
  const { pushToast } = useToast();
  const [seeding, setSeeding] = useState(false);

  const totalVisitors = stats.reduce((sum, s) => sum + (Number(s.views) || 0), 0);
  const pendingAppts = appointments.filter((a) => a.status === 'pending').length;
  const confirmedAppts = appointments.filter((a) => a.status === 'confirmed').length;
  const openEnquiries = enquiries.filter((e) => e.status !== 'resolved').length;

  const statusCounts = [
    { name: 'Pending', count: pendingAppts },
    { name: 'Confirmed', count: confirmedAppts },
    { name: 'Rescheduled', count: appointments.filter((a) => a.status === 'rescheduled').length },
    { name: 'Rejected', count: appointments.filter((a) => a.status === 'rejected').length },
    { name: 'Cancelled', count: appointments.filter((a) => a.status === 'cancelled').length },
  ];

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await initializeCmsDatabase(role ?? 'super_admin');
      await onRefreshAll();
      pushToast('success', `Live CMS database initialized with ${res.count} SJAS records.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to initialize database.');
    } finally {
      setSeeding(false);
    }
  };

  const kpis = [
    {
      label: 'Total Website Visitors',
      value: totalVisitors,
      sub: stats.length > 0 ? `Across ${stats.length} tracked day(s)` : 'Awaiting first visit stats',
      icon: Eye,
      tone: 'navy' as const,
      target: 'dashboard' as AdminSection,
    },
    {
      label: 'Total Doctors',
      value: doctors.length,
      sub: `${doctors.filter((d) => d.published).length} published profiles`,
      icon: Stethoscope,
      tone: 'teal' as const,
      target: 'doctors' as AdminSection,
    },
    {
      label: 'Departments',
      value: departments.length,
      sub: `${departments.filter((d) => d.visible).length} visible online`,
      icon: Building2,
      tone: 'navy' as const,
      target: 'departments' as AdminSection,
    },
    {
      label: 'Total Appointments',
      value: canManageAppointments ? appointments.length : '—',
      sub: canManageAppointments ? `${pendingAppts} pending · ${confirmedAppts} confirmed` : 'Restricted to desk role',
      icon: CalendarCheck,
      tone: 'gold' as const,
      target: 'appointments' as AdminSection,
    },
    {
      label: 'Pending Requests',
      value: canManageAppointments ? pendingAppts : '—',
      sub: 'Requires desk review',
      icon: Clock,
      tone: 'amber' as const,
      target: 'appointments' as AdminSection,
    },
    {
      label: 'Confirmed Appointments',
      value: canManageAppointments ? confirmedAppts : '—',
      sub: `${openEnquiries} open enquiries`,
      icon: CheckCircle2,
      tone: 'teal' as const,
      target: 'appointments' as AdminSection,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            SJAS Operations Overview
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {canManageContent && (
            <button
              type="button"
              onClick={() => onNavigate('hero')}
              className="px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.05em] bg-white border border-[#10243A]/15 hover:border-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer"
            >
              Edit Homepage
            </button>
          )}
          {canManageAppointments && (
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.05em] bg-[#10243A] hover:bg-[#173451] text-white rounded-[4px] cursor-pointer"
            >
              Manage Appointments
            </button>
          )}
        </div>
      </div>

      {/* First-Run Database Seeding Prompt (Super Admin only when Firestore is empty) */}
      {!hasLiveData && isSuperAdmin && (
        <div className="bg-[#10243A] text-white rounded-[6px] p-6 border border-[#C6A46A]/45 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-[4px] bg-[#C6A46A]/20 text-[#C6A46A] flex items-center justify-center shrink-0">
              <DatabaseZap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">
                Initialize Your Live Firestore Database
              </h2>
              <p className="mt-1 text-[13.5px] text-slate-300 max-w-2xl">
                Copy all existing SJAS Hospital pages, 19 candidate doctors, 16 departments,
                MRI/CT diagnostic machines, gallery items, hero configuration, navigation, and SEO
                defaults into Firestore in one click so every edit syncs live to the public site.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C6A46A] hover:bg-[#B39054] text-[#10243A] font-semibold text-[13px] uppercase tracking-[0.06em] rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {seeding && <Loader2 className="w-4 h-4 animate-spin" />}
            {seeding ? 'Initializing...' : 'Initialize Live CMS'}
          </button>
        </div>
      )}

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-white border border-[#10243A]/10 hover:border-[#C6A46A] rounded-[6px] p-5 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#687786]">
                    {card.label}
                  </p>
                  <p className="mt-2 font-[var(--font-display)] text-[30px] font-semibold text-[#10243A] tabular-nums leading-none">
                    {card.value}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-[4px] bg-[#EAF1F6] group-hover:bg-[#10243A] text-[#10243A] group-hover:text-[#C6A46A] transition-colors flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
              </div>
              <p className="mt-3 text-[12.5px] text-[#687786]">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AdminCard
          title="Website Visitors Trend"
          subtitle="Live daily page visits stored in Firestore (no fabricated figures)"
        >
          {stats.length === 0 ? (
            <div className="h-[240px] flex flex-col items-center justify-center text-center text-[#687786] text-[13px]">
              <Eye className="w-7 h-7 text-[#C6A46A] mb-2" />
              No daily visitor counts recorded yet. Visit the public site to begin tracking.
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#687786' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#687786' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke="#10243A"
                    fill="#C6A46A"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminCard>

        <AdminCard
          title="Appointments by Status"
          subtitle="Real-time breakdown of submitted appointment requests"
        >
          {!canManageAppointments ? (
            <div className="h-[240px] flex items-center justify-center text-[13px] text-[#687786]">
              Appointment analytics are restricted to Super Admin &amp; Appointment Manager roles.
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#687786' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#687786' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10243A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </AdminCard>
      </div>

      {/* Recent Enquiries & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AdminCard
          title="Recent Enquiries"
          action={
            canManageAppointments && (
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )
          }
        >
          {!canManageAppointments ? (
            <p className="text-[13px] text-[#687786]">Restricted to Appointment Desk &amp; Super Admin.</p>
          ) : enquiries.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[#687786]">
              <MessageSquare className="w-6 h-6 text-[#C6A46A] mx-auto mb-2" />
              No contact enquiries received yet.
            </div>
          ) : (
            <div className="divide-y divide-[#10243A]/8">
              {enquiries.slice(0, 5).map((enq) => (
                <div key={enq.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#10243A] truncate">
                      {enq.fullName} — {enq.subject}
                    </p>
                    <p className="text-[12px] text-[#687786] truncate">
                      {enq.mobile} · {formatTimestamp(enq.createdAt)}
                    </p>
                  </div>
                  <AdminBadge
                    tone={
                      enq.status === 'resolved'
                        ? 'teal'
                        : enq.status === 'in_progress'
                          ? 'gold'
                          : 'amber'
                    }
                  >
                    {enq.status.replace('_', ' ')}
                  </AdminBadge>
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard
          title="Recent Website & Admin Activity"
          action={
            isSuperAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('backup')}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
              >
                Security Logs <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )
          }
        >
          {!isSuperAdmin ? (
            <p className="text-[13px] text-[#687786]">Security &amp; audit logs are visible to Super Admins only.</p>
          ) : auditLogs.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[#687786]">
              <Activity className="w-6 h-6 text-[#C6A46A] mx-auto mb-2" />
              Activity logs will appear here as you manage content and logins.
            </div>
          ) : (
            <div className="divide-y divide-[#10243A]/8">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#10243A]">{log.summary}</p>
                    <p className="text-[11.5px] text-[#687786]">
                      {log.actorEmail || log.actorRole} · {formatTimestamp(log.createdAt)}
                    </p>
                  </div>
                  <AdminBadge tone="slate">{log.action.replace('_', ' ')}</AdminBadge>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}

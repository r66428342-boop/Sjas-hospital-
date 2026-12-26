import { useState } from 'react';
import {
  CalendarCheck,
  Check,
  Download,
  Loader2,
  MessageSquare,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  exportToCsv,
  formatTimestamp,
  removeAppointment,
  removeEnquiry,
  updateAppointment,
  updateEnquiry,
} from '../../lib/cmsService';
import type {
  AppointmentRecord,
  AppointmentStatus,
  DoctorCms,
  EnquiryRecord,
  EnquiryStatus,
} from '../../lib/cmsTypes';
import { AdminBadge, AdminCard, ConfirmDialog, useToast } from '../components/AdminUi';

function appointmentTone(status: AppointmentStatus) {
  if (status === 'confirmed') return 'teal' as const;
  if (status === 'pending') return 'amber' as const;
  if (status === 'rescheduled') return 'gold' as const;
  if (status === 'rejected' || status === 'cancelled') return 'red' as const;
  return 'slate' as const;
}

export function AppointmentsManagerModule({
  appointments,
  doctors,
  globalSearch,
  onSaved,
}: {
  appointments: AppointmentRecord[];
  doctors: DoctorCms[];
  globalSearch: string;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [selected, setSelected] = useState<AppointmentRecord | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedTime, setReschedTime] = useState('');
  const [reschedDoctor, setReschedDoctor] = useState('');
  const [notes, setNotes] = useState('');
  const [deleting, setDeleting] = useState<AppointmentRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const filtered = appointments.filter((a) => {
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (!effectiveQuery) return true;
    return (
      a.patientName.toLowerCase().includes(effectiveQuery) ||
      a.mobile.toLowerCase().includes(effectiveQuery) ||
      a.departmentName.toLowerCase().includes(effectiveQuery) ||
      (a.doctorName ?? '').toLowerCase().includes(effectiveQuery)
    );
  });

  const openManage = (record: AppointmentRecord) => {
    setSelected(record);
    setReschedDate(record.preferredDate);
    setReschedTime(record.preferredTime ?? '');
    setReschedDoctor(record.doctorId ?? '');
    setNotes(record.internalNotes ?? '');
  };

  const applyStatus = async (status: AppointmentStatus) => {
    if (!selected) return;
    setBusy(true);
    try {
      const matchedDoc = doctors.find((d) => d.id === reschedDoctor);
      await updateAppointment(
        selected.id,
        {
          status,
          preferredDate: reschedDate || selected.preferredDate,
          preferredTime: reschedTime,
          doctorId: matchedDoc ? matchedDoc.id : selected.doctorId ?? '',
          doctorName: matchedDoc ? matchedDoc.name : selected.doctorName ?? '',
          internalNotes: notes,
        },
        role ?? 'admin',
      );
      await onSaved();
      setSelected(null);
      pushToast('success', `Appointment marked as ${status}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeAppointment(deleting.id, deleting.patientName, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', 'Appointment record deleted.');
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    exportToCsv(
      `sjas-appointments-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Patient Name', 'Mobile', 'Email', 'Department', 'Doctor', 'Preferred Date', 'Time', 'Status', 'Message', 'Notes'],
      filtered.map((a) => [
        a.patientName,
        a.mobile,
        a.email ?? '',
        a.departmentName,
        a.doctorName ?? '',
        a.preferredDate,
        a.preferredTime ?? '',
        a.status,
        a.message ?? '',
        a.internalNotes ?? '',
      ]),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Patient Appointment Desk
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Appointment Requests ({appointments.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] bg-white border border-[#10243A]/15 hover:border-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <AdminCard>
        <div className="mb-4 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-[#687786] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient, mobile, department..."
              className="w-full h-10 pl-9 pr-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'pending', 'confirmed', 'rescheduled', 'rejected', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-[11.5px] font-semibold uppercase rounded-[4px] cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#10243A] text-white'
                      : 'bg-[#F5F7FA] text-[#263646] hover:bg-[#EAF1F6]'
                  }`}
                >
                  {st}
                </button>
              ),
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[#687786] text-[13.5px]">
            <CalendarCheck className="w-8 h-8 text-[#C6A46A] mx-auto mb-2" />
            No appointment requests match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#10243A]/10 text-[11px] uppercase tracking-[0.08em] text-[#687786]">
                  <th className="py-3 pr-4">Patient</th>
                  <th className="py-3 pr-4">Department / Doctor</th>
                  <th className="py-3 pr-4">Preferred Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/8">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F5F7FA]/60">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#10243A]">{a.patientName}</p>
                      <p className="text-[11.5px] text-[#687786] tabular-nums">
                        {a.mobile} {a.email ? `· ${a.email}` : ''}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#263646]">{a.departmentName}</p>
                      <p className="text-[11.5px] text-[#687786]">
                        {a.doctorName || 'Any available specialist'}
                      </p>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      <p className="text-[#10243A]">{a.preferredDate}</p>
                      <p className="text-[11.5px] text-[#687786]">{a.preferredTime || 'Time flexible'}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <AdminBadge tone={appointmentTone(a.status)}>{a.status}</AdminBadge>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => openManage(a)}
                        className="px-3 py-1 text-[11.5px] font-semibold bg-[#EAF1F6] hover:bg-[#10243A] text-[#10243A] hover:text-white rounded-[4px] cursor-pointer"
                      >
                        Review
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(a)}
                        className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer align-middle"
                        aria-label="Delete appointment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {selected && (
        <div
          className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#C6A46A]">
                  Submitted {formatTimestamp(selected.createdAt)}
                </p>
                <h2 className="font-[var(--font-display)] text-[18px] font-semibold">
                  {selected.patientName}
                </h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-[13px]">
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#F5F7FA] rounded-[4px] border border-[#10243A]/8">
                <div>
                  <span className="text-[10.5px] uppercase text-[#687786]">Contact</span>
                  <p className="font-semibold text-[#10243A] tabular-nums">{selected.mobile}</p>
                  <p className="text-[#687786] break-all">{selected.email || 'No email'}</p>
                </div>
                <div>
                  <span className="text-[10.5px] uppercase text-[#687786]">Department</span>
                  <p className="font-semibold text-[#10243A]">{selected.departmentName}</p>
                  <p className="text-[#687786]">{selected.doctorName || 'Any specialist'}</p>
                </div>
              </div>

              {selected.message && (
                <div className="p-3.5 bg-[#EAF1F6]/60 rounded-[4px]">
                  <span className="text-[10.5px] font-semibold uppercase text-[#4B9995]">
                    Patient Message
                  </span>
                  <p className="mt-1 text-[#263646]">{selected.message}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={reschedDate}
                    onChange={(e) => setReschedDate(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">
                    Confirmed Time Slot
                  </label>
                  <input
                    type="text"
                    value={reschedTime}
                    onChange={(e) => setReschedTime(e.target.value)}
                    placeholder="e.g. 11:30 AM"
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">
                  Assign Doctor
                </label>
                <select
                  value={reschedDoctor}
                  onChange={(e) => setReschedDoctor(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px]"
                >
                  <option value="">Keep current / Unassigned</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialityName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">
                  Internal Reception Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call confirmation notes, room number..."
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px]"
                />
              </div>

              <div className="pt-3 border-t border-[#10243A]/10 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void applyStatus('confirmed')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold bg-[#4B9995] text-white rounded-[4px] cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Confirm
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void applyStatus('rescheduled')}
                  className="px-4 py-2 text-[12px] font-semibold bg-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer"
                >
                  Reschedule
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void applyStatus('rejected')}
                  className="px-4 py-2 text-[12px] font-semibold bg-red-600 text-white rounded-[4px] cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void applyStatus('cancelled')}
                  className="px-4 py-2 text-[12px] font-semibold border border-[#10243A]/20 text-[#263646] rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                {busy && <Loader2 className="w-4 h-4 animate-spin text-[#10243A] self-center" />}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Appointment?"
        message={`Permanently delete appointment record for ${deleting?.patientName}?`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

export function EnquiriesManagerModule({
  enquiries,
  globalSearch,
  onSaved,
}: {
  enquiries: EnquiryRecord[];
  globalSearch: string;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [notes, setNotes] = useState('');
  const [deleting, setDeleting] = useState<EnquiryRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const filtered = enquiries.filter((e) => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    if (!effectiveQuery) return true;
    return (
      e.fullName.toLowerCase().includes(effectiveQuery) ||
      e.subject.toLowerCase().includes(effectiveQuery) ||
      e.email.toLowerCase().includes(effectiveQuery) ||
      e.mobile.toLowerCase().includes(effectiveQuery)
    );
  });

  const handleSaveStatus = async (status: EnquiryStatus) => {
    if (!selected) return;
    setBusy(true);
    try {
      await updateEnquiry(selected.id, { status, internalNotes: notes }, role ?? 'admin');
      await onSaved();
      setSelected(null);
      pushToast('success', `Enquiry marked as ${status.replace('_', ' ')}.`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeEnquiry(deleting.id, deleting.fullName, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', 'Enquiry deleted.');
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    exportToCsv(
      `sjas-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Name', 'Mobile', 'Email', 'Subject', 'Status', 'Message', 'Internal Notes'],
      filtered.map((e) => [e.fullName, e.mobile, e.email, e.subject, e.status, e.message, e.internalNotes ?? '']),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Contact Desk Inbox
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Contact Enquiries ({enquiries.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] bg-white border border-[#10243A]/15 hover:border-[#C6A46A] rounded-[4px] cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <AdminCard>
        <div className="mb-4 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-[#687786] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search enquiries..."
              className="w-full h-10 pl-9 pr-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'new', 'in_progress', 'resolved'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11.5px] font-semibold uppercase rounded-[4px] cursor-pointer ${
                  statusFilter === st ? 'bg-[#10243A] text-white' : 'bg-[#F5F7FA] text-[#263646]'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[#687786] text-[13.5px]">
            <MessageSquare className="w-8 h-8 text-[#C6A46A] mx-auto mb-2" />
            No contact enquiries found.
          </div>
        ) : (
          <div className="divide-y divide-[#10243A]/8">
            {filtered.map((enq) => (
              <div key={enq.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-[#10243A] text-[14px]">{enq.subject}</p>
                    <AdminBadge
                      tone={enq.status === 'resolved' ? 'teal' : enq.status === 'in_progress' ? 'gold' : 'amber'}
                    >
                      {enq.status.replace('_', ' ')}
                    </AdminBadge>
                  </div>
                  <p className="text-[12.5px] text-[#687786] mt-0.5">
                    {enq.fullName} · {enq.mobile} · {enq.email}
                  </p>
                  <p className="text-[13px] text-[#263646] mt-1 line-clamp-2">{enq.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(enq);
                      setNotes(enq.internalNotes ?? '');
                    }}
                    className="px-3 py-1.5 text-[12px] font-semibold bg-[#EAF1F6] hover:bg-[#10243A] text-[#10243A] hover:text-white rounded-[4px] cursor-pointer"
                  >
                    Manage
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(enq)}
                    className="p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      {selected && (
        <div
          className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between">
              <h2 className="font-[var(--font-display)] text-[17px] font-semibold">
                {selected.subject}
              </h2>
              <button type="button" onClick={() => setSelected(null)} className="text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[13px]">
              <p className="text-[#687786]">
                From <strong className="text-[#10243A]">{selected.fullName}</strong> ({selected.mobile},{' '}
                {selected.email})
              </p>
              <p className="p-3.5 bg-[#F5F7FA] rounded-[4px] text-[#263646] whitespace-pre-line">
                {selected.message}
              </p>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">
                  Internal Staff Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px]"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSaveStatus('in_progress')}
                  className="px-4 py-2 text-[12px] font-semibold bg-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer"
                >
                  Mark In Progress
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSaveStatus('resolved')}
                  className="px-4 py-2 text-[12px] font-semibold bg-[#4B9995] text-white rounded-[4px] cursor-pointer"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Enquiry?"
        message={`Delete enquiry submitted by ${deleting?.fullName}?`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

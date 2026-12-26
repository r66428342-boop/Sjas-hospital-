import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  removeDepartment,
  removeDoctor,
  removeService,
  saveDepartment,
  saveDoctor,
  saveService,
  slugifyId,
} from '../../lib/cmsService';
import type { DepartmentCms, DoctorCms, ServiceCms } from '../../lib/cmsTypes';
import {
  AdminBadge,
  AdminCard,
  ConfirmDialog,
  ImageUploadField,
  ToggleSwitch,
  useToast,
} from '../components/AdminUi';

const ICON_OPTIONS = [
  'heart',
  'brain',
  'bone',
  'baby',
  'users',
  'stethoscope',
  'activity',
  'shield',
  'droplets',
  'scissors',
  'ribbon',
  'wind',
  'testTube',
  'heartPulse',
  'accessibility',
  'sparkles',
];

const DEPT_CATEGORIES = [
  'Cardiac & Neuro',
  'Surgical Care',
  'Internal & Organ Care',
  'Women & Child',
  'Cancer & Blood Care',
  'Support & Emergency',
];

export function DoctorsManagerModule({
  doctors,
  departments,
  globalSearch,
  onSaved,
}: {
  doctors: DoctorCms[];
  departments: DepartmentCms[];
  globalSearch: string;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<DoctorCms | null>(null);
  const [deleting, setDeleting] = useState<DoctorCms | null>(null);
  const [busy, setBusy] = useState(false);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const filtered = doctors.filter((d) =>
    !effectiveQuery
      ? true
      : d.name.toLowerCase().includes(effectiveQuery) ||
        d.specialityName.toLowerCase().includes(effectiveQuery) ||
        d.qualification.toLowerCase().includes(effectiveQuery),
  );

  const openNew = () =>
    setEditing({
      id: `dr-${Date.now()}`,
      name: '',
      photoUrl: '',
      qualification: 'Qualification Pending Verification',
      specialityId: null,
      specialityName: 'Speciality Pending Verification',
      experience: 'Experience Pending Verification',
      verificationStatus: 'Profile Pending Hospital Verification',
      availabilityStatus: 'Confirm current association & OPD timing with SJAS',
      overview: '',
      consultationDays: 'To be confirmed with reception',
      published: true,
      featured: false,
      order: doctors.length,
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || editing.name.trim().length < 2) {
      pushToast('error', 'Please enter the doctor name.');
      return;
    }
    setBusy(true);
    try {
      const selectedDept = departments.find((d) => d.id === editing.specialityId);
      await saveDoctor(
        {
          ...editing,
          id: editing.id || slugifyId(editing.name),
          specialityName: selectedDept
            ? selectedDept.name
            : editing.specialityName || 'Speciality Pending Verification',
        },
        role ?? 'admin',
      );
      await onSaved();
      setEditing(null);
      pushToast('success', `Saved profile for ${editing.name}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save doctor.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeDoctor(deleting.id, deleting.name, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', `Removed ${deleting.name}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Medical Directory CMS
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Doctor Management ({doctors.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] hover:bg-[#173451] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A46A]" /> Add Doctor
        </button>
      </div>

      <AdminCard>
        <div className="mb-4 relative max-w-sm">
          <Search className="w-4 h-4 text-[#687786] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter doctors..."
            className="w-full h-10 pl-9 pr-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#10243A]/10 text-[11px] uppercase tracking-[0.08em] text-[#687786]">
                <th className="py-3 pr-4">Doctor Name</th>
                <th className="py-3 pr-4">Department</th>
                <th className="py-3 pr-4">Verification</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10243A]/8">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#F5F7FA]/60">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      {doc.photoUrl ? (
                        <img
                          src={doc.photoUrl}
                          alt={doc.name}
                          className="w-9 h-9 rounded-full object-cover border border-[#10243A]/10 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#EAF1F6] text-[#10243A] font-semibold text-[11px] flex items-center justify-center shrink-0">
                          {doc.name.replace(/^Dr\.\s*/i, '').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-[#10243A]">{doc.name}</p>
                        <p className="text-[11.5px] text-[#687786]">{doc.qualification}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-[#263646]">{doc.specialityName}</td>
                  <td className="py-3 pr-4">
                    <AdminBadge tone={doc.verificationStatus === 'Verified' ? 'teal' : 'amber'}>
                      {doc.verificationStatus === 'Verified' ? 'Verified' : 'Pending'}
                    </AdminBadge>
                  </td>
                  <td className="py-3 pr-4">
                    <AdminBadge tone={doc.published ? 'navy' : 'slate'}>
                      {doc.published ? 'Published' : 'Hidden'}
                    </AdminBadge>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...doc })}
                      className="p-1.5 text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
                      aria-label={`Edit ${doc.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(doc)}
                      className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer ml-1"
                      aria-label={`Delete ${doc.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {editing && (
        <div
          className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between sticky top-0 z-10">
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">
                {doctors.some((d) => d.id === editing.id) ? 'Edit Doctor Profile' : 'Add New Doctor'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <ImageUploadField
                label="Doctor Photograph (Optional — only add verified official portrait)"
                value={editing.photoUrl}
                folder="doctors"
                actorRole={role ?? 'admin'}
                onChange={(url) => setEditing({ ...editing, photoUrl: url })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Assign Department
                  </label>
                  <select
                    value={editing.specialityId ?? ''}
                    onChange={(e) => {
                      const val = e.target.value || null;
                      const match = departments.find((d) => d.id === val);
                      setEditing({
                        ...editing,
                        specialityId: val,
                        specialityName: match ? match.name : 'Speciality Pending Verification',
                      });
                    }}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  >
                    <option value="">Pending Verification</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Qualification
                  </label>
                  <input
                    value={editing.qualification}
                    onChange={(e) => setEditing({ ...editing, qualification: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Experience
                  </label>
                  <input
                    value={editing.experience}
                    onChange={(e) => setEditing({ ...editing, experience: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Consultation Timings / Days
                  </label>
                  <input
                    value={editing.consultationDays}
                    onChange={(e) => setEditing({ ...editing, consultationDays: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Verification Status
                  </label>
                  <select
                    value={editing.verificationStatus}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        verificationStatus: e.target.value as DoctorCms['verificationStatus'],
                      })
                    }
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  >
                    <option value="Profile Pending Hospital Verification">
                      Profile Pending Hospital Verification
                    </option>
                    <option value="Verified">Verified</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Availability Note
                </label>
                <input
                  value={editing.availabilityStatus}
                  onChange={(e) => setEditing({ ...editing, availabilityStatus: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Professional Biography / Overview
                </label>
                <textarea
                  rows={3}
                  value={editing.overview}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <ToggleSwitch
                  checked={editing.published}
                  onChange={(v) => setEditing({ ...editing, published: v })}
                  label="Published on Live Website"
                />
                <ToggleSwitch
                  checked={editing.featured}
                  onChange={(v) => setEditing({ ...editing, featured: v })}
                  label="Featured on Homepage"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#10243A]/10">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-[13px] border border-[#10243A]/15 rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />}
                  Save Doctor
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Doctor Profile?"
        message={`This will permanently remove ${deleting?.name} from the live directory.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

export function DepartmentsManagerModule({
  departments,
  onSaved,
}: {
  departments: DepartmentCms[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<DepartmentCms | null>(null);
  const [deleting, setDeleting] = useState<DepartmentCms | null>(null);
  const [servicesText, setServicesText] = useState('');
  const [busy, setBusy] = useState(false);

  const openEditor = (dept: DepartmentCms) => {
    setEditing({ ...dept });
    setServicesText((dept.services ?? []).join('\n'));
  };

  const openNew = () => {
    const fresh: DepartmentCms = {
      id: `dept-${Date.now()}`,
      name: '',
      category: 'Internal & Organ Care',
      shortDescription: '',
      overview: '',
      iconKey: 'stethoscope',
      image: '',
      services: [],
      featured: false,
      visible: true,
      verificationNote: 'Confirm active availability directly with SJAS reception.',
      order: departments.length,
    };
    openEditor(fresh);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setBusy(true);
    try {
      await saveDepartment(
        {
          ...editing,
          id: editing.id || slugifyId(editing.name),
          services: servicesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        role ?? 'admin',
      );
      await onSaved();
      setEditing(null);
      pushToast('success', `Saved department: ${editing.name}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save department.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeDepartment(deleting.id, deleting.name, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', `Deleted department ${deleting.name}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Clinical Specialities
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Department Management ({departments.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] hover:bg-[#173451] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A46A]" /> Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {departments.map((dept) => (
          <AdminCard key={dept.id} className="flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4B9995]">
                  {dept.category}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-[17px] font-semibold text-[#10243A]">
                  {dept.name}
                </h3>
              </div>
              <AdminBadge tone={dept.visible ? 'teal' : 'slate'}>
                {dept.visible ? 'Visible' : 'Hidden'}
              </AdminBadge>
            </div>
            <p className="mt-2 text-[13px] text-[#687786] line-clamp-2 flex-1">
              {dept.shortDescription}
            </p>
            <div className="mt-4 pt-3 border-t border-[#10243A]/8 flex items-center justify-between">
              <span className="text-[11.5px] text-[#687786]">
                {(dept.services ?? []).length} services {dept.featured ? '· Featured' : ''}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEditor(dept)}
                  className="p-1.5 text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(dept)}
                  className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between sticky top-0 z-10">
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">
                {departments.some((d) => d.id === editing.id) ? 'Edit Department' : 'Add Department'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Department Name *
                  </label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  >
                    {DEPT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Icon Key
                  </label>
                  <select
                    value={editing.iconKey}
                    onChange={(e) => setEditing({ ...editing, iconKey: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  >
                    {ICON_OPTIONS.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Department Image (Optional)"
                value={editing.image}
                folder="departments"
                actorRole={role ?? 'admin'}
                onChange={(url) => setEditing({ ...editing, image: url })}
              />

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Short Card Description
                </label>
                <textarea
                  rows={2}
                  value={editing.shortDescription}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Full Modal Overview
                </label>
                <textarea
                  rows={3}
                  value={editing.overview}
                  onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Department Services (one per line)
                </label>
                <textarea
                  rows={4}
                  value={servicesText}
                  onChange={(e) => setServicesText(e.target.value)}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <ToggleSwitch
                  checked={editing.visible}
                  onChange={(v) => setEditing({ ...editing, visible: v })}
                  label="Visible on Public Website"
                />
                <ToggleSwitch
                  checked={editing.featured}
                  onChange={(v) => setEditing({ ...editing, featured: v })}
                  label="Featured on Homepage"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#10243A]/10">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-[13px] border border-[#10243A]/15 rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />}
                  Save Department
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Department?"
        message={`This removes ${deleting?.name} from the website directory.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

export function ServicesManagerModule({
  services,
  onSaved,
}: {
  services: ServiceCms[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'diagnostic' | 'facility' | 'service'>('all');
  const [editing, setEditing] = useState<ServiceCms | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [deleting, setDeleting] = useState<ServiceCms | null>(null);
  const [busy, setBusy] = useState(false);

  const visible = services.filter((s) => filter === 'all' || s.type === filter);

  const openEditor = (item: ServiceCms) => {
    setEditing({ ...item });
    setHighlightsText((item.highlights ?? []).join('\n'));
  };

  const openNew = () =>
    openEditor({
      id: `srv-${Date.now()}`,
      name: '',
      category: 'Imaging & Radiology',
      type: 'diagnostic',
      description: '',
      highlights: [],
      image: '',
      imageCaption: 'Official SJAS photo pending verification',
      iconKey: 'activity',
      featured: false,
      enabled: true,
      order: services.length,
    });

  const handleMove = async (item: ServiceCms, dir: -1 | 1) => {
    const idx = services.findIndex((s) => s.id === item.id);
    const swap = services[idx + dir];
    if (!swap) return;
    setBusy(true);
    try {
      await Promise.all([
        saveService({ ...item, order: swap.order }, role ?? 'admin'),
        saveService({ ...swap, order: item.order }, role ?? 'admin'),
      ]);
      await onSaved();
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setBusy(true);
    try {
      await saveService(
        {
          ...editing,
          id: editing.id || slugifyId(editing.name),
          highlights: highlightsText
            .split('\n')
            .map((h) => h.trim())
            .filter(Boolean),
        },
        role ?? 'admin',
      );
      await onSaved();
      setEditing(null);
      pushToast('success', `Saved ${editing.name}.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save item.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeService(deleting.id, deleting.name, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', `Deleted ${deleting.name}.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Tests, Machines &amp; Spaces
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Services, Diagnostics &amp; Facilities
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] hover:bg-[#173451] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A46A]" /> Add Service / Test
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'diagnostic', 'facility', 'service'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] rounded-[4px] cursor-pointer ${
              filter === t
                ? 'bg-[#10243A] text-white'
                : 'bg-white border border-[#10243A]/15 text-[#263646]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((item) => (
          <AdminCard key={item.id}>
            <div className="flex gap-4">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-20 rounded-[4px] object-cover border border-[#10243A]/10 shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <AdminBadge tone={item.type === 'diagnostic' ? 'gold' : 'navy'}>
                      {item.type}
                    </AdminBadge>
                    <h3 className="mt-1.5 font-[var(--font-display)] text-[16px] font-semibold text-[#10243A]">
                      {item.name}
                    </h3>
                  </div>
                  <AdminBadge tone={item.enabled ? 'teal' : 'slate'}>
                    {item.enabled ? 'Active' : 'Disabled'}
                  </AdminBadge>
                </div>
                <p className="mt-1.5 text-[12.5px] text-[#687786] line-clamp-2">{item.description}</p>
                <div className="mt-3 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => void handleMove(item, -1)}
                    className="p-1.5 text-[#687786] hover:text-[#10243A] cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMove(item, 1)}
                    className="p-1.5 text-[#687786] hover:text-[#10243A] cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(item)}
                    className="p-1.5 text-[#10243A] hover:text-[#C6A46A] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between sticky top-0 z-10">
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">
                {services.some((s) => s.id === editing.id) ? 'Edit Service / Test' : 'Add Service / Test'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-300 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Name *
                  </label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Type
                  </label>
                  <select
                    value={editing.type}
                    onChange={(e) => setEditing({ ...editing, type: e.target.value as ServiceCms['type'] })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  >
                    <option value="diagnostic">Diagnostic / Test / Machine</option>
                    <option value="facility">Facility / Space</option>
                    <option value="service">General Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Category
                  </label>
                  <input
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                    Image Caption
                  </label>
                  <input
                    value={editing.imageCaption}
                    onChange={(e) => setEditing({ ...editing, imageCaption: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Equipment / Facility Image"
                value={editing.image}
                folder="services"
                actorRole={role ?? 'admin'}
                onChange={(url) => setEditing({ ...editing, image: url })}
              />

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                  Highlights / Tests Included (one per line)
                </label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <ToggleSwitch
                  checked={editing.enabled}
                  onChange={(v) => setEditing({ ...editing, enabled: v })}
                  label="Enabled on Website"
                />
                <ToggleSwitch
                  checked={editing.featured}
                  onChange={(v) => setEditing({ ...editing, featured: v })}
                  label="Featured Machine Card (shows image)"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#10243A]/10">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-[13px] border border-[#10243A]/15 rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Record?"
        message={`Remove "${deleting?.name}" from the website?`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

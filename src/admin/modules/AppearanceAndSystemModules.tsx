import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  DatabaseBackup,
  Download,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createCmsBackup,
  deleteBackup,
  formatTimestamp,
  removeAdminInvite,
  removeAdminUser,
  restoreCmsBackup,
  saveAdminInvite,
  saveSiteConfig,
  updateAdminUserRole,
} from '../../lib/cmsService';
import type {
  AdminInviteRecord,
  AdminRole,
  AdminUserRecord,
  AuditLogRecord,
  BackupRecord,
  DesignConfig,
  GeneralConfig,
  NavigationConfig,
  SeoConfig,
} from '../../lib/cmsTypes';
import {
  AdminBadge,
  AdminCard,
  ConfirmDialog,
  ImageUploadField,
  ToggleSwitch,
  useToast,
} from '../components/AdminUi';

export function DesignSettingsModule({
  design,
  onSaved,
}: {
  design: DesignConfig;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<DesignConfig>(design);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(design);
  }, [design]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig('design', draft, role ?? 'admin');
      await onSaved();
      pushToast('success', 'Design & typography tokens updated live across the website.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">Brand Identity</p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">Design &amp; Appearance Control</h1>
        </div>
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />} Save Design
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminCard title="Color Palette" subtitle="Default SJAS identity: Navy #10243A · Gold #C6A46A · White #FFFFFF">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Primary Color (Navy)', key: 'primaryColor' as const },
              { label: 'Secondary Color (Royal Blue)', key: 'secondaryColor' as const },
              { label: 'Accent Color (Champagne Gold)', key: 'accentColor' as const },
              { label: 'Main Background', key: 'backgroundColor' as const },
              { label: 'Soft Section Surface', key: 'softSurfaceColor' as const },
            ].map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A]">{field.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft[field.key]}
                    onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                    className="w-10 h-10 rounded-[4px] border border-[#10243A]/15 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draft[field.key]}
                    onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                    className="flex-1 h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px] font-mono"
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="Typography, Layout & Branding">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Heading Font</label>
                <select value={draft.headingFont} onChange={(e) => setDraft({ ...draft, headingFont: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]">
                  <option value="Manrope">Manrope (SJAS Default)</option>
                  <option value="Inter">Inter</option>
                  <option value="DM Sans">DM Sans</option>
                  <option value="Playfair Display">Playfair Display</option>
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Body Font</label>
                <select value={draft.bodyFont} onChange={(e) => setDraft({ ...draft, bodyFont: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]">
                  <option value="Inter">Inter (SJAS Default)</option>
                  <option value="DM Sans">DM Sans</option>
                  <option value="Manrope">Manrope</option>
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Border Radius ({draft.borderRadiusPx}px)</label>
                <input type="range" min={0} max={16} value={draft.borderRadiusPx} onChange={(e) => setDraft({ ...draft, borderRadiusPx: Number(e.target.value) })} className="w-full accent-[#10243A]" />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Header Style</label>
                <select value={draft.headerStyle} onChange={(e) => setDraft({ ...draft, headerStyle: e.target.value as DesignConfig['headerStyle'] })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]">
                  <option value="light">Crisp White Header</option>
                  <option value="navy">Deep Navy Header</option>
                </select>
              </div>
            </div>
            <ImageUploadField label="Custom Hospital Logo (Optional)" value={draft.logoUrl} folder="banners" actorRole={role ?? 'admin'} onChange={(url) => setDraft({ ...draft, logoUrl: url })} />
            <ImageUploadField label="Favicon Image (Optional)" value={draft.faviconUrl} folder="banners" actorRole={role ?? 'admin'} onChange={(url) => setDraft({ ...draft, faviconUrl: url })} />
          </div>
        </AdminCard>
      </div>
    </div>
  );
}

export function NavigationManagerModule({
  navigation,
  onSaved,
}: {
  navigation: NavigationConfig;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<NavigationConfig>(navigation);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(navigation);
  }, [navigation]);

  const moveItem = (idx: number, dir: -1 | 1) => {
    const next = [...draft.menuItems];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft({ ...draft, menuItems: next });
  };

  const addItem = () => {
    setDraft({
      ...draft,
      menuItems: [...draft.menuItems, { id: `nav-${Date.now()}`, label: 'New Link', to: '/about', visible: true }],
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig('navigation', draft, role ?? 'admin');
      await onSaved();
      pushToast('success', 'Header navigation & footer updated live.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">Navigation &amp; Chrome</p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">Header &amp; Footer Manager</h1>
        </div>
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />} Publish Menu
        </button>
      </div>

      <AdminCard
        title="Navigation Menu Items"
        action={
          <button type="button" onClick={addItem} className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold bg-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Link
          </button>
        }
      >
        <div className="space-y-3">
          {draft.menuItems.map((item, idx) => (
            <div key={item.id} className="p-3 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] flex flex-col sm:flex-row sm:items-center gap-3">
              <input value={item.label} onChange={(e) => { const next = [...draft.menuItems]; next[idx] = { ...item, label: e.target.value }; setDraft({ ...draft, menuItems: next }); }} className="h-9 px-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[13px] flex-1" placeholder="Label" />
              <input value={item.to} onChange={(e) => { const next = [...draft.menuItems]; next[idx] = { ...item, to: e.target.value }; setDraft({ ...draft, menuItems: next }); }} className="h-9 px-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[13px] sm:w-48" placeholder="/route" />
              <ToggleSwitch checked={item.visible} onChange={(v) => { const next = [...draft.menuItems]; next[idx] = { ...item, visible: v }; setDraft({ ...draft, menuItems: next }); }} label="Show" />
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => moveItem(idx, -1)} className="p-1 text-[#687786] cursor-pointer"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" onClick={() => moveItem(idx, 1)} className="p-1 text-[#687786] cursor-pointer"><ArrowDown className="w-4 h-4" /></button>
                <button type="button" onClick={() => setDraft({ ...draft, menuItems: draft.menuItems.filter((x) => x.id !== item.id) })} className="p-1 text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      <AdminCard title="Header Button & Footer Text">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Header CTA Label</label>
              <input value={draft.headerCtaText} onChange={(e) => setDraft({ ...draft, headerCtaText: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Header CTA Link</label>
              <input value={draft.headerCtaLink} onChange={(e) => setDraft({ ...draft, headerCtaLink: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
          </div>
          <ToggleSwitch checked={draft.showUtilityBar} onChange={(v) => setDraft({ ...draft, showUtilityBar: v })} label="Show top navy utility bar (Location, Emergency label & Phone)" />
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Footer Description</label>
            <textarea rows={2} value={draft.footerDescription} onChange={(e) => setDraft({ ...draft, footerDescription: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Copyright Line</label>
            <input value={draft.copyrightText} onChange={(e) => setDraft({ ...draft, copyrightText: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
        </div>
      </AdminCard>
    </div>
  );
}

export function SeoSettingsModule({
  seo,
  onSaved,
}: {
  seo: SeoConfig;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<SeoConfig>(seo);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(seo);
  }, [seo]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig('seo', draft, role ?? 'admin');
      await onSaved();
      pushToast('success', 'SEO & social sharing metadata saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">Search Visibility</p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">SEO &amp; Social Metadata</h1>
        </div>
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />} Save SEO
        </button>
      </div>

      <AdminCard>
        <div className="space-y-4">
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Default Site Title</label>
            <input value={draft.siteTitle} onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]" />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Meta Description</label>
            <textarea rows={3} value={draft.metaDescription} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Keywords</label>
            <input value={draft.keywords} onChange={(e) => setDraft({ ...draft, keywords: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Canonical Base URL</label>
            <input value={draft.canonicalBaseUrl} onChange={(e) => setDraft({ ...draft, canonicalBaseUrl: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <ImageUploadField label="Open Graph Share Image" value={draft.ogImage} folder="banners" actorRole={role ?? 'admin'} onChange={(url) => setDraft({ ...draft, ogImage: url })} />
          <div className="flex flex-wrap gap-6 pt-2">
            <ToggleSwitch checked={draft.allowIndexing} onChange={(v) => setDraft({ ...draft, allowIndexing: v })} label="Allow Search Engine Indexing (index, follow)" />
            <ToggleSwitch checked={draft.includeSitemap} onChange={(v) => setDraft({ ...draft, includeSitemap: v })} label="Include Public Routes in Sitemap" />
          </div>
        </div>
      </AdminCard>
    </div>
  );
}

export function GeneralSettingsModule({
  general,
  onSaved,
}: {
  general: GeneralConfig;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<GeneralConfig>(general);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(general);
  }, [general]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleaned = {
        ...draft,
        phoneHref: `tel:${draft.phoneDisplay.replace(/[^\d+]/g, '')}`,
      };
      await saveSiteConfig('general', cleaned, role ?? 'admin');
      await onSaved();
      pushToast('success', 'Hospital contact & general settings saved live.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">Hospital Identity &amp; Contacts</p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">General Settings</h1>
        </div>
        <button type="button" disabled={saving} onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />} Save Settings
        </button>
      </div>

      <AdminCard title="Hospital Contact Information">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['Hospital Name', 'hospitalName'],
            ['Short Name', 'shortName'],
            ['Primary Phone', 'phoneDisplay'],
            ['Toll-Free Number', 'tollFreeDisplay'],
            ['Desk / Landline', 'enquiryPhoneDisplay'],
            ['WhatsApp Number (digits only)', 'whatsappNumber'],
            ['Official Email', 'email'],
            ['City / Region', 'city'],
            ['Emergency Hours Label', 'emergencyLabel'],
            ['OPD Hours Label', 'opdHoursLabel'],
          ].map(([label, key]) => (
            <div key={key}>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">{label}</label>
              <input
                value={String(draft[key as keyof GeneralConfig] ?? '')}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Full Hospital Address</label>
            <textarea rows={2} value={draft.fullAddress} onChange={(e) => setDraft({ ...draft, fullAddress: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Google Maps Search URL</label>
              <input value={draft.mapsSearchUrl} onChange={(e) => setDraft({ ...draft, mapsSearchUrl: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Google Maps Embed URL</label>
              <input value={draft.mapsEmbedUrl} onChange={(e) => setDraft({ ...draft, mapsEmbedUrl: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Facebook URL</label>
              <input value={draft.socialFacebook ?? ''} onChange={(e) => setDraft({ ...draft, socialFacebook: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Instagram URL</label>
              <input value={draft.socialInstagram ?? ''} onChange={(e) => setDraft({ ...draft, socialInstagram: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">YouTube URL</label>
              <input value={draft.socialYoutube ?? ''} onChange={(e) => setDraft({ ...draft, socialYoutube: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">LinkedIn URL</label>
              <input value={draft.socialLinkedin ?? ''} onChange={(e) => setDraft({ ...draft, socialLinkedin: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
            </div>
          </div>
        </div>
      </AdminCard>
    </div>
  );
}

export function UsersManagerModule({
  adminUsers,
  invites,
  onSaved,
}: {
  adminUsers: AdminUserRecord[];
  invites: AdminInviteRecord[];
  onSaved: () => Promise<void>;
}) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('content_manager');
  const [busy, setBusy] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setBusy(true);
    try {
      await saveAdminInvite({
        email: inviteEmail,
        username: inviteUsername || inviteEmail.split('@')[0],
        displayName: inviteName || inviteEmail.split('@')[0],
        role: inviteRole,
        active: true,
      });
      setInviteEmail('');
      setInviteName('');
      setInviteUsername('');
      await onSaved();
      pushToast('success', 'Admin invitation saved. They can now sign in with that verified email.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save invite.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">RBAC Access Control</p>
        <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">User Roles &amp; Permissions</h1>
      </div>

      <AdminCard title="Authorize New Administrator Email">
        <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">Email *</label>
            <input type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="staff@sjashospitals.com" className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">Display Name</label>
            <input value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Full name" className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">Username</label>
            <input value={inviteUsername} onChange={(e) => setInviteUsername(e.target.value)} placeholder="sjas-desk" className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#10243A] mb-1">Role</label>
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as AdminRole)} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]">
              <option value="super_admin">Super Admin</option>
              <option value="content_manager">Content Manager</option>
              <option value="appointment_manager">Appointment Manager</option>
            </select>
          </div>
          <button type="submit" disabled={busy} className="h-10 inline-flex items-center justify-center gap-2 px-4 bg-[#10243A] text-white text-[12.5px] font-semibold rounded-[4px] cursor-pointer">
            <UserPlus className="w-4 h-4 text-[#C6A46A]" /> Authorize
          </button>
        </form>
      </AdminCard>

      <AdminCard title="Active Administrator Accounts">
        <div className="divide-y divide-[#10243A]/8">
          {adminUsers.map((adm) => (
            <div key={adm.uid} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[#10243A] text-[13.5px]">
                  {adm.displayName || adm.email}{' '}
                  {adm.uid === user?.uid && <AdminBadge tone="gold">You</AdminBadge>}
                </p>
                <p className="text-[12px] text-[#687786]">
                  {adm.email} · Last login: {formatTimestamp(adm.lastLoginAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={adm.role}
                  disabled={adm.uid === user?.uid}
                  onChange={async (e) => {
                    await updateAdminUserRole(adm.uid, e.target.value as AdminRole, adm.active, adm.email);
                    await onSaved();
                    pushToast('success', 'Updated admin role.');
                  }}
                  className="h-9 px-2.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[12.5px]"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="content_manager">Content Manager</option>
                  <option value="appointment_manager">Appointment Manager</option>
                </select>
                {adm.uid !== user?.uid && (
                  <button
                    type="button"
                    onClick={async () => {
                      await removeAdminUser(adm.uid, adm.email);
                      await onSaved();
                      pushToast('success', 'Removed admin access.');
                    }}
                    className="p-1.5 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {invites.length > 0 && (
        <AdminCard title="Authorized Email Invites (Claimed on First Verified Sign-In)">
          <div className="divide-y divide-[#10243A]/8">
            {invites.map((inv) => (
              <div key={inv.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-semibold text-[#10243A]">{inv.email}</p>
                  <p className="text-[12px] text-[#687786]">Role: {inv.role.replace('_', ' ')}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await removeAdminInvite(inv.id, inv.email);
                    await onSaved();
                    pushToast('success', 'Invite removed.');
                  }}
                  className="p-1.5 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </AdminCard>
      )}
    </div>
  );
}

export function BackupAndSecurityModule({
  backups,
  auditLogs,
  onSaved,
}: {
  backups: BackupRecord[];
  auditLogs: AuditLogRecord[];
  onSaved: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<BackupRecord | null>(null);

  const handleCreateBackup = async () => {
    setBusy(true);
    try {
      await createCmsBackup(label || `Snapshot ${new Date().toISOString().slice(0, 10)}`);
      setLabel('');
      await onSaved();
      pushToast('success', 'Database CMS backup snapshot created.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Backup failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = (backup: BackupRecord) => {
    const blob = new Blob([JSON.stringify(backup.snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sjas-cms-backup-${backup.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">Resilience &amp; Auditing</p>
        <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">Backup, Restore &amp; Security Logs</h1>
      </div>

      <AdminCard title="Create Database Content Backup">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Backup label (e.g. Before doctor roster update)"
            className="flex-1 h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
          />
          <button type="button" disabled={busy} onClick={handleCreateBackup} className="inline-flex items-center justify-center gap-2 px-5 h-10 bg-[#10243A] text-white text-[12.5px] font-semibold rounded-[4px] cursor-pointer">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <DatabaseBackup className="w-4 h-4 text-[#C6A46A]" />}
            Create Backup
          </button>
        </div>

        <div className="mt-5 divide-y divide-[#10243A]/8">
          {backups.length === 0 ? (
            <p className="py-6 text-[13px] text-[#687786] text-center">No backups created yet.</p>
          ) : (
            backups.map((b) => (
              <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#10243A] text-[13.5px]">{b.label}</p>
                  <p className="text-[12px] text-[#687786]">
                    {b.itemCount ?? 0} records · By {b.createdBy} · {formatTimestamp(b.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleDownload(b)} className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] border border-[#10243A]/15 rounded-[4px] cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> JSON
                  </button>
                  <button type="button" onClick={() => setRestoreTarget(b)} className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold bg-[#C6A46A]/20 text-[#7B5F26] rounded-[4px] cursor-pointer">
                    <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </button>
                  <button type="button" onClick={async () => { await deleteBackup(b.id, b.label); await onSaved(); }} className="p-1.5 text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </AdminCard>

      <AdminCard title="Login Activity & Change History" subtitle="Immutable audit trail recorded in Firestore">
        {auditLogs.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-[#687786]">
            <ShieldCheck className="w-7 h-7 text-[#C6A46A] mx-auto mb-2" />
            No activity logs recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[#10243A]/10 text-[10.5px] uppercase tracking-[0.08em] text-[#687786]">
                  <th className="py-2.5 pr-4">Time</th>
                  <th className="py-2.5 pr-4">Actor</th>
                  <th className="py-2.5 pr-4">Action</th>
                  <th className="py-2.5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/8">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 whitespace-nowrap tabular-nums text-[#687786]">{formatTimestamp(log.createdAt)}</td>
                    <td className="py-2.5 pr-4 text-[#10243A]">{log.actorEmail || log.actorRole}</td>
                    <td className="py-2.5 pr-4"><AdminBadge tone="slate">{log.action.replace('_', ' ')}</AdminBadge></td>
                    <td className="py-2.5 text-[#263646]">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title="Restore CMS Backup?"
        message={`This will overwrite current live pages, doctors, departments, services, gallery, blogs, and settings with "${restoreTarget?.label}".`}
        confirmLabel="Restore Snapshot"
        busy={busy}
        onCancel={() => setRestoreTarget(null)}
        onConfirm={async () => {
          if (!restoreTarget) return;
          setBusy(true);
          try {
            const count = await restoreCmsBackup(restoreTarget);
            await onSaved();
            setRestoreTarget(null);
            pushToast('success', `Restored ${count} CMS records.`);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

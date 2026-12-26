import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { savePageContent, saveSiteConfig } from '../../lib/cmsService';
import type { HeroConfig, PageContentDoc, PageSectionItem } from '../../lib/cmsTypes';
import {
  AdminBadge,
  AdminCard,
  ImageUploadField,
  ToggleSwitch,
  useToast,
} from '../components/AdminUi';

export function HeroManagerModule({
  hero,
  onSaved,
}: {
  hero: HeroConfig;
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [draft, setDraft] = useState<HeroConfig>(hero);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(hero);
  }, [hero]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteConfig('hero', draft, role ?? 'admin');
      await onSaved();
      pushToast('success', 'Homepage Hero & section layout published live.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save hero settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Homepage Control
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Hero Section &amp; Homepage Layout
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold border border-[#10243A]/15 bg-white rounded-[4px] text-[#10243A] hover:border-[#C6A46A]"
          >
            Preview Live <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] hover:bg-[#173451] text-white rounded-[4px] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#C6A46A]" />}
            Publish Changes
          </button>
        </div>
      </div>

      {/* Live Preview Strip */}
      <div className="relative rounded-[6px] overflow-hidden border border-[#10243A]/15 min-h-[210px] flex items-center p-6 sm:p-8 bg-[#0D1E31] text-white">
        {draft.heroImageUrl && (
          <img
            src={draft.heroImageUrl}
            alt="Hero preview"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D1E31]/88 via-[#0D1E31]/55 to-[#0D1E31]/25" />
        <div className="relative z-10 max-w-xl">
          <p className="text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#E7CD98]">
            {draft.eyebrow}
          </p>
          <p className="mt-2 font-[var(--font-display)] text-[26px] sm:text-[32px] font-semibold leading-tight">
            <span className="block">{draft.headlineLine1}</span>
            <span className="block text-[#F2E7CF]">{draft.headlineLine2}</span>
          </p>
          <p className="mt-2 text-[13px] text-slate-200 line-clamp-2">{draft.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <AdminCard title="Hero Content & Building Photograph">
            <div className="space-y-4">
              <ImageUploadField
                label="Main Hero Hospital Photograph"
                value={draft.heroImageUrl}
                folder="hero"
                actorRole={role ?? 'admin'}
                onChange={(url) => setDraft({ ...draft, heroImageUrl: url })}
                helper="Upload genuine SJAS Hospital exterior photos (JPG/PNG/WEBP). Optimized automatically."
              />

              <div>
                <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={draft.eyebrow}
                  onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Headline Line 1
                  </label>
                  <input
                    type="text"
                    value={draft.headlineLine1}
                    onChange={(e) => setDraft({ ...draft, headlineLine1: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Headline Line 2 (Accent)
                  </label>
                  <input
                    type="text"
                    value={draft.headlineLine2}
                    onChange={(e) => setDraft({ ...draft, headlineLine2: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                  Hero Subtitle
                </label>
                <textarea
                  rows={3}
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Primary CTA Text
                  </label>
                  <input
                    type="text"
                    value={draft.primaryCtaText}
                    onChange={(e) => setDraft({ ...draft, primaryCtaText: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={draft.primaryCtaLink}
                    onChange={(e) => setDraft({ ...draft, primaryCtaLink: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Secondary CTA Text
                  </label>
                  <input
                    type="text"
                    value={draft.secondaryCtaText}
                    onChange={(e) => setDraft({ ...draft, secondaryCtaText: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                    Secondary CTA Link
                  </label>
                  <input
                    type="text"
                    value={draft.secondaryCtaLink}
                    onChange={(e) => setDraft({ ...draft, secondaryCtaLink: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                  />
                </div>
              </div>
            </div>
          </AdminCard>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <AdminCard title="Homepage Announcement Banner" subtitle="Optional top notice strip">
            <div className="space-y-4">
              <ToggleSwitch
                checked={draft.bannerEnabled}
                onChange={(v) => setDraft({ ...draft, bannerEnabled: v })}
                label="Show Announcement Banner on Homepage"
              />
              <div>
                <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                  Banner Message
                </label>
                <input
                  type="text"
                  value={draft.bannerText}
                  onChange={(e) => setDraft({ ...draft, bannerText: e.target.value })}
                  placeholder="e.g. Confirm active OPD schedules with reception..."
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold uppercase text-[#10243A] mb-1">
                  Banner Link
                </label>
                <input
                  type="text"
                  value={draft.bannerLink}
                  onChange={(e) => setDraft({ ...draft, bannerLink: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard title="Homepage Section Visibility" subtitle="Toggle sections on or off live">
            <div className="space-y-3.5">
              <ToggleSwitch
                checked={draft.showQuickAccess}
                onChange={(v) => setDraft({ ...draft, showQuickAccess: v })}
                label="Quick Access Strip"
              />
              <ToggleSwitch
                checked={draft.showIntro}
                onChange={(v) => setDraft({ ...draft, showIntro: v })}
                label="About SJAS Introduction"
              />
              <ToggleSwitch
                checked={draft.showSpecialities}
                onChange={(v) => setDraft({ ...draft, showSpecialities: v })}
                label="Featured Specialities"
              />
              <ToggleSwitch
                checked={draft.showDiagnostics}
                onChange={(v) => setDraft({ ...draft, showDiagnostics: v })}
                label="MRI, CT & Diagnostics Showcase"
              />
              <ToggleSwitch
                checked={draft.showDoctors}
                onChange={(v) => setDraft({ ...draft, showDoctors: v })}
                label="Featured Doctors Directory"
              />
              <ToggleSwitch
                checked={draft.showFacilities}
                onChange={(v) => setDraft({ ...draft, showFacilities: v })}
                label="Hospital Facilities & Spaces"
              />
              <ToggleSwitch
                checked={draft.showPatientCare}
                onChange={(v) => setDraft({ ...draft, showPatientCare: v })}
                label="Patient-Centred Care Pillars"
              />
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

export function PagesManagerModule({
  pages,
  onSaved,
}: {
  pages: PageContentDoc[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [selectedId, setSelectedId] = useState(pages[0]?.id ?? 'home');
  const [draft, setDraft] = useState<PageContentDoc | null>(pages[0] ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const found = pages.find((p) => p.id === selectedId) ?? pages[0] ?? null;
    setDraft(found ? { ...found, sections: found.sections ? [...found.sections] : [] } : null);
  }, [selectedId, pages]);

  const handleAddSection = () => {
    if (!draft) return;
    const next: PageSectionItem = {
      id: `sec-${Date.now()}`,
      heading: 'New Content Section',
      body: 'Write your updated hospital information here.',
      imageUrl: '',
      ctaText: '',
      ctaLink: '',
    };
    setDraft({ ...draft, sections: [...(draft.sections ?? []), next] });
  };

  const handleMoveSection = (idx: number, dir: -1 | 1) => {
    if (!draft?.sections) return;
    const next = [...draft.sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft({ ...draft, sections: next });
  };

  const handleSave = async (statusOverride?: 'draft' | 'published') => {
    if (!draft) return;
    setSaving(true);
    try {
      const finalStatus = statusOverride ?? draft.status;
      await savePageContent(
        {
          ...draft,
          status: finalStatus,
          published: finalStatus === 'published',
        },
        role ?? 'admin',
      );
      await onSaved();
      pushToast(
        'success',
        finalStatus === 'published'
          ? `Page "${draft.title}" published live.`
          : `Page "${draft.title}" saved as draft.`,
      );
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save page.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
          Page Builder &amp; Content
        </p>
        <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
          Website Management
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Page Selector List */}
        <div className="lg:col-span-3">
          <AdminCard title="Website Pages">
            <div className="space-y-1">
              {pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-[4px] flex items-center justify-between gap-2 text-[13px] cursor-pointer transition-colors ${
                    p.id === selectedId
                      ? 'bg-[#10243A] text-white font-semibold'
                      : 'hover:bg-[#F5F7FA] text-[#263646]'
                  }`}
                >
                  <span className="truncate">{p.title}</span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      p.published ? 'bg-[#4B9995]' : 'bg-amber-400'
                    }`}
                  />
                </button>
              ))}
            </div>
          </AdminCard>
        </div>

        {/* Page Editor */}
        <div className="lg:col-span-9 space-y-5">
          {draft ? (
            <>
              <AdminCard
                title={`Editing: ${draft.title}`}
                subtitle={`Route: ${draft.slug}`}
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminBadge tone={draft.status === 'published' ? 'teal' : 'amber'}>
                      {draft.status}
                    </AdminBadge>
                    <a
                      href={draft.slug || '/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium border border-[#10243A]/15 rounded-[4px] hover:border-[#C6A46A]"
                    >
                      Preview <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSave('draft')}
                      className="px-3.5 py-1.5 text-[12px] font-semibold border border-[#10243A]/20 rounded-[4px] text-[#10243A] hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSave('published')}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-[12px] font-semibold bg-[#10243A] text-white rounded-[4px] hover:bg-[#173451] cursor-pointer"
                    >
                      {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Publish Live
                    </button>
                  </div>
                }
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                        Hero Eyebrow
                      </label>
                      <input
                        type="text"
                        value={draft.heroEyebrow ?? ''}
                        onChange={(e) => setDraft({ ...draft, heroEyebrow: e.target.value })}
                        className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                        Page Title / URL Label
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                      Hero Heading
                    </label>
                    <input
                      type="text"
                      value={draft.heroTitle ?? ''}
                      onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
                      className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                      Hero Description
                    </label>
                    <textarea
                      rows={3}
                      value={draft.heroDescription ?? ''}
                      onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
                      className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13.5px]"
                    />
                  </div>
                  <ImageUploadField
                    label="Hero / Banner Image"
                    value={draft.heroImage ?? ''}
                    folder="pages"
                    actorRole={role ?? 'admin'}
                    onChange={(url) => setDraft({ ...draft, heroImage: url })}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#10243A]/8">
                    <div>
                      <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                        SEO Title
                      </label>
                      <input
                        type="text"
                        value={draft.seoTitle ?? ''}
                        onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                        className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">
                        SEO Meta Description
                      </label>
                      <input
                        type="text"
                        value={draft.seoDescription ?? ''}
                        onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                        className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
                      />
                    </div>
                  </div>
                </div>
              </AdminCard>

              <AdminCard
                title="Page Content Sections"
                subtitle="Add, edit, reorder, or remove sections on this page"
                action={
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#C6A46A] text-[#10243A] rounded-[4px] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Section
                  </button>
                }
              >
                {(draft.sections ?? []).length === 0 ? (
                  <p className="text-[13px] text-[#687786] py-6 text-center">
                    No custom content blocks yet. Click <strong>Add Section</strong> to add one.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {(draft.sections ?? []).map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="p-4 bg-[#F5F7FA] border border-[#10243A]/10 rounded-[4px] space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B9995]">
                            Section {idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveSection(idx, -1)}
                              className="p-1 text-[#687786] hover:text-[#10243A] cursor-pointer"
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveSection(idx, 1)}
                              className="p-1 text-[#687786] hover:text-[#10243A] cursor-pointer"
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  sections: (draft.sections ?? []).filter((s) => s.id !== sec.id),
                                })
                              }
                              className="p-1 text-red-600 hover:text-red-800 cursor-pointer"
                              aria-label="Delete section"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={sec.heading}
                          onChange={(e) => {
                            const next = [...(draft.sections ?? [])];
                            next[idx] = { ...sec, heading: e.target.value };
                            setDraft({ ...draft, sections: next });
                          }}
                          placeholder="Section heading"
                          className="w-full h-10 px-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[13.5px] font-medium"
                        />
                        <textarea
                          rows={3}
                          value={sec.body}
                          onChange={(e) => {
                            const next = [...(draft.sections ?? [])];
                            next[idx] = { ...sec, body: e.target.value };
                            setDraft({ ...draft, sections: next });
                          }}
                          placeholder="Section description"
                          className="w-full p-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[13px]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={sec.ctaText ?? ''}
                            onChange={(e) => {
                              const next = [...(draft.sections ?? [])];
                              next[idx] = { ...sec, ctaText: e.target.value };
                              setDraft({ ...draft, sections: next });
                            }}
                            placeholder="Optional button text"
                            className="h-9 px-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[12.5px]"
                          />
                          <input
                            type="text"
                            value={sec.ctaLink ?? ''}
                            onChange={(e) => {
                              const next = [...(draft.sections ?? [])];
                              next[idx] = { ...sec, ctaLink: e.target.value };
                              setDraft({ ...draft, sections: next });
                            }}
                            placeholder="Optional link (/patient-care)"
                            className="h-9 px-3 bg-white border border-[#10243A]/15 rounded-[4px] text-[12.5px]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </AdminCard>
            </>
          ) : (
            <AdminCard>
              <p className="text-[13px] text-[#687786]">Select a page from the list to edit.</p>
            </AdminCard>
          )}
        </div>
      </div>
    </div>
  );
}

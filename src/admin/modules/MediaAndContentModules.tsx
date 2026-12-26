import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  registerMediaUrl,
  removeBlogPost,
  removeGalleryItem,
  removeMediaAsset,
  saveBlogPost,
  saveGalleryItem,
  slugifyId,
  uploadCmsImage,
} from '../../lib/cmsService';
import type { BlogPostCms, GalleryItemCms, MediaAssetCms } from '../../lib/cmsTypes';
import {
  AdminBadge,
  AdminCard,
  ConfirmDialog,
  ImageUploadField,
  ToggleSwitch,
  useToast,
} from '../components/AdminUi';

const GALLERY_CATEGORIES = [
  'Campus & Building',
  'Diagnostics & Machines',
  'Interiors',
  'Events & Camps',
  'Patient Care',
];

const MEDIA_FOLDERS = ['general', 'hero', 'doctors', 'departments', 'services', 'gallery', 'banners'];

export function GalleryManagerModule({
  gallery,
  onSaved,
}: {
  gallery: GalleryItemCms[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<GalleryItemCms | null>(null);
  const [deleting, setDeleting] = useState<GalleryItemCms | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () =>
    setEditing({
      id: `gal-${Date.now()}`,
      title: '',
      description: '',
      category: 'Campus & Building',
      imageUrl: '',
      altText: '',
      published: true,
      featured: false,
      order: gallery.length,
    });

  const handleMove = async (item: GalleryItemCms, dir: -1 | 1) => {
    const idx = gallery.findIndex((g) => g.id === item.id);
    const swap = gallery[idx + dir];
    if (!swap) return;
    await Promise.all([
      saveGalleryItem({ ...item, order: swap.order }, role ?? 'admin'),
      saveGalleryItem({ ...swap, order: item.order }, role ?? 'admin'),
    ]);
    await onSaved();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim() || !editing.imageUrl.trim()) {
      pushToast('error', 'Please enter a title and upload or paste an image URL.');
      return;
    }
    setBusy(true);
    try {
      await saveGalleryItem(editing, role ?? 'admin');
      await onSaved();
      setEditing(null);
      pushToast('success', 'Gallery photograph saved.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeGalleryItem(deleting.id, deleting.title, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', 'Gallery image deleted.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            Hospital Photos
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Gallery Management ({gallery.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C6A46A]" /> Add Photo
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#10243A]/10 rounded-[6px] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#EAF1F6] overflow-hidden">
              <img src={item.imageUrl} alt={item.altText || item.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold uppercase text-[#4B9995]">
                  {item.category}
                </span>
                <AdminBadge tone={item.published ? 'teal' : 'slate'}>
                  {item.published ? 'Published' : 'Hidden'}
                </AdminBadge>
              </div>
              <h3 className="mt-1.5 font-semibold text-[#10243A] text-[14.5px]">{item.title}</h3>
              <p className="mt-1 text-[12.5px] text-[#687786] line-clamp-2 flex-1">
                {item.description}
              </p>
              <div className="mt-3 pt-3 border-t border-[#10243A]/8 flex items-center justify-end gap-1">
                <button type="button" onClick={() => void handleMove(item, -1)} className="p-1.5 text-[#687786] cursor-pointer">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => void handleMove(item, 1)} className="p-1.5 text-[#687786] cursor-pointer">
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setEditing({ ...item })} className="p-1.5 text-[#10243A] cursor-pointer">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setDeleting(item)} className="p-1.5 text-red-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl bg-white rounded-[6px] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between">
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">Gallery Image Details</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-300 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <ImageUploadField label="Photograph *" value={editing.imageUrl} folder="gallery" actorRole={role ?? 'admin'} onChange={(url) => setEditing({ ...editing, imageUrl: url })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Title *</label>
                  <input required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Category</label>
                  <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]">
                    {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Alt Text (SEO)</label>
                <input value={editing.altText} onChange={(e) => setEditing({ ...editing, altText: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Description / Caption</label>
                <textarea rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
              </div>
              <div className="flex flex-wrap gap-6">
                <ToggleSwitch checked={editing.published} onChange={(v) => setEditing({ ...editing, published: v })} label="Published" />
                <ToggleSwitch checked={editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} label="Featured" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#10243A]/10">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-[13px] border border-[#10243A]/15 rounded-[4px] cursor-pointer">Cancel</button>
                <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer">
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />} Save Photo
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleting)} title="Delete Gallery Photo?" message={`Remove "${deleting?.title}" from gallery?`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void handleDelete()} />
    </div>
  );
}

export function BlogManagerModule({
  blogs,
  onSaved,
}: {
  blogs: BlogPostCms[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<BlogPostCms | null>(null);
  const [deleting, setDeleting] = useState<BlogPostCms | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () =>
    setEditing({
      id: `post-${Date.now()}`,
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category: 'Hospital News',
      featuredImage: '',
      publishDate: new Date().toISOString().slice(0, 10),
      status: 'draft',
      authorName: 'SJAS Editorial Team',
    });

  const handleSave = async (statusOverride?: 'draft' | 'published') => {
    if (!editing || editing.title.trim().length < 2) {
      pushToast('error', 'Please enter an article title.');
      return;
    }
    setBusy(true);
    try {
      const nextStatus = statusOverride ?? editing.status;
      await saveBlogPost(
        { ...editing, status: nextStatus, slug: editing.slug || slugifyId(editing.title) },
        role ?? 'admin',
      );
      await onSaved();
      setEditing(null);
      pushToast('success', nextStatus === 'published' ? 'Article published live.' : 'Draft saved.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await removeBlogPost(deleting.id, deleting.title, role ?? 'admin');
      await onSaved();
      setDeleting(null);
      pushToast('success', 'Article deleted.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
            News &amp; Health Awareness
          </p>
          <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
            Blog &amp; News ({blogs.length})
          </h1>
        </div>
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.06em] bg-[#10243A] text-white rounded-[4px] cursor-pointer">
          <Plus className="w-4 h-4 text-[#C6A46A]" /> New Article
        </button>
      </div>

      <AdminCard>
        {blogs.length === 0 ? (
          <p className="py-10 text-center text-[13.5px] text-[#687786]">
            No articles created yet. Click <strong>New Article</strong> to publish hospital news or health guidance.
          </p>
        ) : (
          <div className="divide-y divide-[#10243A]/8">
            {blogs.map((post) => (
              <div key={post.id} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {post.featuredImage && (
                    <img src={post.featuredImage} alt={post.title} className="w-16 h-12 rounded-[4px] object-cover shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#10243A] truncate">{post.title}</p>
                      <AdminBadge tone={post.status === 'published' ? 'teal' : 'amber'}>{post.status}</AdminBadge>
                    </div>
                    <p className="text-[12px] text-[#687786]">{post.category} · {post.publishDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => setEditing({ ...post })} className="p-1.5 text-[#10243A] cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setDeleting(post)} className="p-1.5 text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      {editing && (
        <div className="fixed inset-0 z-[80] bg-[#10243A]/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-white rounded-[6px] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#10243A] text-white flex items-center justify-between sticky top-0 z-10">
              <h2 className="font-[var(--font-display)] text-[18px] font-semibold">Article Editor</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-300 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <ImageUploadField label="Featured Image" value={editing.featuredImage} folder="banners" actorRole={role ?? 'admin'} onChange={(url) => setEditing({ ...editing, featuredImage: url })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Title *</label>
                  <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Category</label>
                  <input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Publish Date</label>
                  <input type="date" value={editing.publishDate} onChange={(e) => setEditing({ ...editing, publishDate: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Author</label>
                  <input value={editing.authorName} onChange={(e) => setEditing({ ...editing, authorName: e.target.value })} className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Short Excerpt</label>
                <textarea rows={2} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold uppercase text-[#10243A] mb-1">Article Body</label>
                <textarea rows={6} value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className="w-full p-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#10243A]/10">
                <button type="button" disabled={busy} onClick={() => void handleSave('draft')} className="px-4 py-2 text-[13px] border border-[#10243A]/20 rounded-[4px] cursor-pointer">Save Draft</button>
                <button type="button" disabled={busy} onClick={() => void handleSave('published')} className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer">
                  <Save className="w-4 h-4 text-[#C6A46A]" /> Publish Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog open={Boolean(deleting)} title="Delete Article?" message={`Delete "${deleting?.title}"?`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void handleDelete()} />
    </div>
  );
}

export function MediaLibraryModule({
  media,
  onSaved,
}: {
  media: MediaAssetCms[];
  onSaved: () => Promise<void>;
}) {
  const { role } = useAuth();
  const { pushToast } = useToast();
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [urlName, setUrlName] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<MediaAssetCms | null>(null);

  const visible = media.filter((m) => folder === 'all' || m.folder === folder);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of files) {
        await uploadCmsImage(file, uploadFolder, file.name, role ?? 'admin');
        uploaded++;
      }
      await onSaved();
      pushToast('success', `Uploaded ${uploaded} optimized image(s).`);
    } catch (err) {
      pushToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Storage upload failed — check Firebase Storage rules in Console.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMediaUrl(urlName, urlValue, uploadFolder, urlName, role ?? 'admin');
      setUrlName('');
      setUrlValue('');
      await onSaved();
      pushToast('success', 'Image URL saved to media library.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Invalid URL.');
    }
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url).catch(() => undefined);
    pushToast('info', 'Image URL copied to clipboard.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#4B9995]">
          Central Asset Manager
        </p>
        <h1 className="font-[var(--font-display)] text-[26px] font-semibold text-[#10243A]">
          Media Library ({media.length})
        </h1>
      </div>

      <AdminCard title="Upload Photos or Register Image URL">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <label className="text-[12px] font-semibold uppercase text-[#10243A]">Folder:</label>
              <select
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value)}
                className="h-9 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
              >
                {MEDIA_FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#10243A]/20 hover:border-[#C6A46A] rounded-[6px] bg-[#F5F7FA] cursor-pointer text-center">
              {uploading ? (
                <Loader2 className="w-6 h-6 animate-spin text-[#10243A] mb-2" />
              ) : (
                <Upload className="w-6 h-6 text-[#C6A46A] mb-2" />
              )}
              <span className="text-[13px] font-semibold text-[#10243A]">
                {uploading ? 'Optimizing & uploading...' : 'Select One or Multiple Images'}
              </span>
              <span className="text-[11.5px] text-[#687786] mt-1">
                JPG, PNG, WEBP · Automatically resized &amp; compressed for fast loading
              </span>
              <input type="file" multiple accept="image/*" onChange={handleMultiUpload} className="sr-only" disabled={uploading} />
            </label>
          </div>

          <form onSubmit={handleAddUrl} className="space-y-3">
            <p className="text-[12px] font-semibold uppercase text-[#10243A]">Or Register Existing URL</p>
            <input
              required
              value={urlName}
              onChange={(e) => setUrlName(e.target.value)}
              placeholder="Asset label (e.g. Main Building Photo)"
              className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
            />
            <input
              required
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://... or /assets/aistudio/..."
              className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px]"
            />
            <button type="submit" className="px-4 py-2 text-[12.5px] font-semibold bg-[#10243A] text-white rounded-[4px] cursor-pointer">
              Add to Library
            </button>
          </form>
        </div>
      </AdminCard>

      <div className="flex flex-wrap gap-2">
        {['all', ...MEDIA_FOLDERS].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`px-3 py-1.5 text-[11.5px] font-semibold uppercase rounded-[4px] cursor-pointer ${
              folder === f ? 'bg-[#10243A] text-white' : 'bg-white border border-[#10243A]/15 text-[#263646]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <AdminCard>
          <p className="py-8 text-center text-[13px] text-[#687786]">
            No media items in this folder yet. Upload photographs above to reuse them across pages.
          </p>
        </AdminCard>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {visible.map((asset) => (
            <div key={asset.id} className="bg-white border border-[#10243A]/10 rounded-[6px] overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#EAF1F6]">
                <img src={asset.url} alt={asset.altText || asset.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 space-y-2">
                <p className="text-[12.5px] font-semibold text-[#10243A] truncate">{asset.name}</p>
                <div className="flex items-center justify-between gap-2">
                  <AdminBadge tone="slate">{asset.folder}</AdminBadge>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => void handleCopy(asset.url)} className="p-1 text-[#10243A] hover:text-[#C6A46A] cursor-pointer" title="Copy URL">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleting(asset)} className="p-1 text-red-600 cursor-pointer" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Media Asset?"
        message={`Remove "${deleting?.name}" from Storage and Media Library?`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          await removeMediaAsset(deleting, role ?? 'admin');
          await onSaved();
          setDeleting(null);
          pushToast('success', 'Asset deleted.');
        }}
      />
    </div>
  );
}

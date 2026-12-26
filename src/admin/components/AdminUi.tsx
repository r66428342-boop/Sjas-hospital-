import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { sanitizeUrl, uploadCmsImage } from '../../lib/cmsService';

interface ToastItem {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

const ToastContext = createContext<{
  pushToast: (type: ToastItem['type'], message: string) => void;
} | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-[6px] shadow-xl border text-[13px] leading-snug bg-white ${
              t.type === 'success'
                ? 'border-[#4B9995]/50 text-[#10243A]'
                : t.type === 'error'
                  ? 'border-red-300 text-red-900'
                  : 'border-[#C6A46A]/60 text-[#10243A]'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4B9995] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  t.type === 'error' ? 'text-red-600' : 'text-[#C6A46A]'
                }`}
              />
            )}
            <p className="flex-1">{t.message}</p>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#10243A]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-[6px] border border-[#10243A]/15 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-[var(--font-display)] text-[19px] font-semibold text-[#10243A]">
          {title}
        </h3>
        <p className="mt-2.5 text-[14px] leading-relaxed text-[#687786]">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 text-[13px] font-medium text-[#263646] border border-[#10243A]/15 rounded-[4px] hover:bg-[#F5F7FA] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-[4px] cursor-pointer"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminCard({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-[#10243A]/10 rounded-[6px] shadow-[0_1px_3px_rgba(16,36,58,0.04)] ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-[#10243A]/8 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && (
              <h2 className="font-[var(--font-display)] text-[16px] font-semibold text-[#10243A]">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-[12.5px] text-[#687786] mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function AdminBadge({
  tone = 'slate',
  children,
}: {
  tone?: 'navy' | 'gold' | 'teal' | 'amber' | 'red' | 'slate';
  children: ReactNode;
}) {
  const styles: Record<string, string> = {
    navy: 'bg-[#10243A]/10 text-[#10243A] border-[#10243A]/15',
    gold: 'bg-[#C6A46A]/18 text-[#7B5F26] border-[#C6A46A]/40',
    teal: 'bg-[#4B9995]/14 text-[#2C6C69] border-[#4B9995]/30',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] uppercase border rounded-[3px] whitespace-nowrap ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 cursor-pointer group"
    >
      <span
        className={`relative w-10 h-5 rounded-full transition-colors ${
          checked ? 'bg-[#10243A]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5 bg-[#C6A46A]' : 'translate-x-0'
          }`}
        />
      </span>
      {label && <span className="text-[13px] text-[#263646]">{label}</span>}
    </button>
  );
}

export function ImageUploadField({
  label,
  value,
  folder,
  onChange,
  actorRole,
  helper,
}: {
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
  actorRole?: string;
  helper?: string;
}) {
  const { pushToast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('error', 'Please select a JPG, PNG, or WEBP image file.');
      return;
    }
    setUploading(true);
    try {
      const asset = await uploadCmsImage(file, folder, label, actorRole);
      onChange(asset.url);
      pushToast('success', 'Image optimized and uploaded to Firebase Storage.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      pushToast(
        'error',
        msg.includes('storage/')
          ? 'Firebase Storage needs enabling or Storage rules updated in the Firebase Console. You can also paste an image URL below.'
          : msg,
      );
    } finally {
      setUploading(false);
    }
  };

  const safePreview = sanitizeUrl(value);

  return (
    <div className="space-y-2">
      <label className="block text-[12px] font-semibold tracking-[0.05em] uppercase text-[#10243A]">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 rounded-[4px] border border-[#10243A]/15 bg-[#F5F7FA] overflow-hidden flex items-center justify-center shrink-0">
          {safePreview ? (
            <img src={safePreview} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImagePlus className="w-5 h-5 text-[#687786]" />
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /assets/..."
            className="w-full h-10 px-3 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[13px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-[#EAF1F6] hover:bg-[#10243A] text-[#10243A] hover:text-white rounded-[4px] transition-colors cursor-pointer">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFile}
                className="sr-only"
                disabled={uploading}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] text-red-700 hover:bg-red-50 rounded-[4px] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
          {helper && <p className="text-[11.5px] text-[#687786]">{helper}</p>}
        </div>
      </div>
    </div>
  );
}

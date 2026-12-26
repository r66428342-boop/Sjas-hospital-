import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  emailToInviteId,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DESIGN_CONFIG,
  DEFAULT_DOCTORS,
  DEFAULT_GALLERY,
  DEFAULT_GENERAL_CONFIG,
  DEFAULT_HERO_CONFIG,
  DEFAULT_NAVIGATION_CONFIG,
  DEFAULT_PAGES,
  DEFAULT_SEO_CONFIG,
  DEFAULT_SERVICES,
} from './cmsDefaults';
import type {
  AdminInviteRecord,
  AdminRole,
  AdminUserRecord,
  AppointmentRecord,
  AppointmentStatus,
  AuditLogRecord,
  BackupRecord,
  BlogPostCms,
  DepartmentCms,
  DesignConfig,
  DoctorCms,
  EnquiryRecord,
  EnquiryStatus,
  GalleryItemCms,
  GeneralConfig,
  HeroConfig,
  MediaAssetCms,
  NavigationConfig,
  PageContentDoc,
  SeoConfig,
  ServiceCms,
  SiteStatRecord,
} from './cmsTypes';

export function slugifyId(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || `item-${Date.now()}`;
}

export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  );
}

export function sanitizeUrl(url: string | undefined | null, fallback = ''): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return '';
  return isSafeUrl(trimmed) ? trimmed : fallback;
}

export async function logAuditEvent(
  action: string,
  summary: string,
  targetType?: string,
  targetId?: string,
  actorRole?: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      actorUid: user.uid,
      actorEmail: user.email ?? '',
      actorRole: actorRole ?? 'admin',
      action: action.slice(0, 120),
      targetType: (targetType ?? 'system').slice(0, 80),
      targetId: (targetId ?? '').slice(0, 128),
      summary: summary.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-fatal so UI workflows remain usable even if audit write hits permissions
    console.warn('Audit log skipped:', err);
  }
}

function getActorEmail(): string {
  return auth.currentUser?.email ?? 'system';
}

// ---------------------------------------------------------------------------
// Daily Public Visitor Counter (strict +1 increment via Firestore rules)
// ---------------------------------------------------------------------------
export async function recordDailyVisit(): Promise<void> {
  const sessionKey = 'sjas_visit_counted_date';
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (sessionStorage.getItem(sessionKey) === today) return;
    sessionStorage.setItem(sessionKey, today);
  } catch {
    // Continue if sessionStorage is unavailable
  }

  try {
    await setDoc(
      doc(db, 'siteStats', today),
      { date: today, views: increment(1) },
      { merge: true },
    );
  } catch {
    // Silently ignore if offline or blocked by rules
  }
}

// ---------------------------------------------------------------------------
// Site Config Read / Write
// ---------------------------------------------------------------------------
export async function saveSiteConfig<
  T extends GeneralConfig | HeroConfig | DesignConfig | NavigationConfig | SeoConfig,
>(configId: T['configKey'], data: T, actorRole?: string): Promise<void> {
  const path = `siteConfig/${configId}`;
  try {
    await setDoc(doc(db, 'siteConfig', configId), {
      ...data,
      configKey: configId,
      updatedAt: serverTimestamp(),
      updatedBy: getActorEmail(),
    });
    await logAuditEvent('config_update', `Updated ${configId} configuration`, 'siteConfig', configId, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------------------------
// One-Click First-Run Database Seeding (Admin Only)
// ---------------------------------------------------------------------------
export async function initializeCmsDatabase(actorRole: string): Promise<{ count: number }> {
  const batch = writeBatch(db);
  const updatedBy = getActorEmail();
  let count = 0;

  batch.set(doc(db, 'siteConfig', 'general'), {
    ...DEFAULT_GENERAL_CONFIG,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
  batch.set(doc(db, 'siteConfig', 'hero'), {
    ...DEFAULT_HERO_CONFIG,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
  batch.set(doc(db, 'siteConfig', 'design'), {
    ...DEFAULT_DESIGN_CONFIG,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
  batch.set(doc(db, 'siteConfig', 'navigation'), {
    ...DEFAULT_NAVIGATION_CONFIG,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
  batch.set(doc(db, 'siteConfig', 'seo'), {
    ...DEFAULT_SEO_CONFIG,
    updatedAt: serverTimestamp(),
    updatedBy,
  });
  count += 5;

  for (const page of DEFAULT_PAGES) {
    batch.set(doc(db, 'pages', page.id), {
      ...page,
      updatedAt: serverTimestamp(),
      updatedBy,
    });
    count++;
  }

  for (const doctor of DEFAULT_DOCTORS) {
    batch.set(doc(db, 'doctors', doctor.id), {
      ...doctor,
      updatedAt: serverTimestamp(),
      updatedBy,
    });
    count++;
  }

  for (const dept of DEFAULT_DEPARTMENTS) {
    batch.set(doc(db, 'departments', dept.id), {
      ...dept,
      updatedAt: serverTimestamp(),
      updatedBy,
    });
    count++;
  }

  for (const service of DEFAULT_SERVICES) {
    batch.set(doc(db, 'services', service.id), {
      ...service,
      updatedAt: serverTimestamp(),
      updatedBy,
    });
    count++;
  }

  for (const item of DEFAULT_GALLERY) {
    batch.set(doc(db, 'gallery', item.id), {
      ...item,
      updatedAt: serverTimestamp(),
      updatedBy,
    });
    count++;
  }

  await batch.commit();
  await logAuditEvent(
    'cms_initialize',
    `Initialized CMS database with ${count} default SJAS records`,
    'system',
    'seed',
    actorRole,
  );
  return { count };
}

// ---------------------------------------------------------------------------
// Pages CRUD
// ---------------------------------------------------------------------------
export async function fetchAllPages(): Promise<PageContentDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'pages'), limit(50)));
    return snap.docs.map((d) => ({ ...(d.data() as PageContentDoc), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'pages');
  }
}

export async function savePageContent(page: PageContentDoc, actorRole?: string): Promise<void> {
  const id = slugifyId(page.id);
  try {
    await setDoc(doc(db, 'pages', id), {
      ...page,
      id,
      heroImage: sanitizeUrl(page.heroImage),
      updatedAt: serverTimestamp(),
      updatedBy: getActorEmail(),
    });
    await logAuditEvent('page_save', `Saved page "${page.title}" (${page.status})`, 'pages', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pages/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Doctors CRUD
// ---------------------------------------------------------------------------
export async function fetchAllDoctors(): Promise<DoctorCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'doctors'), limit(200)));
    return snap.docs
      .map((d) => ({ ...(d.data() as DoctorCms), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'doctors');
  }
}

export async function saveDoctor(doctor: DoctorCms, actorRole?: string): Promise<DoctorCms> {
  const id = slugifyId(doctor.id || doctor.name);
  const payload: DoctorCms = {
    id,
    name: doctor.name.trim(),
    photoUrl: sanitizeUrl(doctor.photoUrl),
    qualification: doctor.qualification.trim(),
    specialityId: doctor.specialityId || null,
    specialityName: doctor.specialityName.trim(),
    experience: doctor.experience.trim(),
    verificationStatus: doctor.verificationStatus,
    availabilityStatus: doctor.availabilityStatus.trim(),
    overview: doctor.overview.trim(),
    consultationDays: doctor.consultationDays.trim(),
    published: Boolean(doctor.published),
    featured: Boolean(doctor.featured),
    order: Number(doctor.order ?? 0),
    updatedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'doctors', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('doctor_save', `Saved doctor profile: ${payload.name}`, 'doctors', id, actorRole);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `doctors/${id}`);
  }
}

export async function removeDoctor(id: string, name: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'doctors', id));
    await logAuditEvent('doctor_delete', `Deleted doctor profile: ${name}`, 'doctors', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `doctors/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Departments CRUD
// ---------------------------------------------------------------------------
export async function fetchAllDepartments(): Promise<DepartmentCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'departments'), limit(150)));
    return snap.docs
      .map((d) => ({ ...(d.data() as DepartmentCms), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'departments');
  }
}

export async function saveDepartment(dept: DepartmentCms, actorRole?: string): Promise<DepartmentCms> {
  const id = slugifyId(dept.id || dept.name);
  const payload: DepartmentCms = {
    id,
    name: dept.name.trim(),
    category: dept.category.trim(),
    shortDescription: dept.shortDescription.trim(),
    overview: dept.overview.trim(),
    iconKey: dept.iconKey || 'stethoscope',
    image: sanitizeUrl(dept.image),
    services: dept.services.map((s) => s.trim()).filter(Boolean).slice(0, 30),
    featured: Boolean(dept.featured),
    visible: Boolean(dept.visible),
    verificationNote: dept.verificationNote.trim(),
    order: Number(dept.order ?? 0),
    updatedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'departments', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('department_save', `Saved department: ${payload.name}`, 'departments', id, actorRole);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `departments/${id}`);
  }
}

export async function removeDepartment(id: string, name: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'departments', id));
    await logAuditEvent('department_delete', `Deleted department: ${name}`, 'departments', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `departments/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Services / Facilities / Diagnostics CRUD
// ---------------------------------------------------------------------------
export async function fetchAllServices(): Promise<ServiceCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'services'), limit(200)));
    return snap.docs
      .map((d) => ({ ...(d.data() as ServiceCms), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function saveService(item: ServiceCms, actorRole?: string): Promise<ServiceCms> {
  const id = slugifyId(item.id || item.name);
  const payload: ServiceCms = {
    id,
    name: item.name.trim(),
    category: item.category.trim(),
    subtitle: (item.subtitle ?? '').trim(),
    type: item.type,
    description: item.description.trim(),
    highlights: (item.highlights ?? []).map((h) => h.trim()).filter(Boolean).slice(0, 20),
    image: sanitizeUrl(item.image),
    imageCaption: (item.imageCaption ?? '').trim(),
    iconKey: item.iconKey || 'activity',
    featured: Boolean(item.featured),
    enabled: Boolean(item.enabled),
    order: Number(item.order ?? 0),
    updatedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'services', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('service_save', `Saved ${payload.type}: ${payload.name}`, 'services', id, actorRole);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
  }
}

export async function removeService(id: string, name: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
    await logAuditEvent('service_delete', `Deleted service/facility: ${name}`, 'services', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Gallery CRUD
// ---------------------------------------------------------------------------
export async function fetchAllGallery(): Promise<GalleryItemCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'gallery'), limit(200)));
    return snap.docs
      .map((d) => ({ ...(d.data() as GalleryItemCms), id: d.id }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }
}

export async function saveGalleryItem(item: GalleryItemCms, actorRole?: string): Promise<GalleryItemCms> {
  const id = slugifyId(item.id || item.title);
  const payload: GalleryItemCms = {
    id,
    title: item.title.trim(),
    description: item.description.trim(),
    category: item.category.trim() || 'Campus & Building',
    imageUrl: sanitizeUrl(item.imageUrl),
    altText: (item.altText || item.title).trim(),
    published: Boolean(item.published),
    featured: Boolean(item.featured),
    order: Number(item.order ?? 0),
    updatedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'gallery', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('gallery_save', `Saved gallery item: ${payload.title}`, 'gallery', id, actorRole);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${id}`);
  }
}

export async function removeGalleryItem(id: string, title: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
    await logAuditEvent('gallery_delete', `Deleted gallery item: ${title}`, 'gallery', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Blog & News CRUD
// ---------------------------------------------------------------------------
export async function fetchAllBlogs(): Promise<BlogPostCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'blogs'), limit(200)));
    return snap.docs
      .map((d) => ({ ...(d.data() as BlogPostCms), id: d.id }))
      .sort((a, b) => (b.publishDate ?? '').localeCompare(a.publishDate ?? ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function saveBlogPost(post: BlogPostCms, actorRole?: string): Promise<BlogPostCms> {
  const id = slugifyId(post.id || post.title);
  const payload: BlogPostCms = {
    id,
    title: post.title.trim(),
    slug: slugifyId(post.slug || post.title),
    excerpt: post.excerpt.trim(),
    content: post.content,
    category: post.category.trim() || 'Hospital News',
    featuredImage: sanitizeUrl(post.featuredImage),
    publishDate: post.publishDate || new Date().toISOString().slice(0, 10),
    status: post.status,
    authorName: (post.authorName || 'SJAS Editorial Team').trim(),
    updatedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'blogs', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent('blog_save', `Saved article "${payload.title}" (${payload.status})`, 'blogs', id, actorRole);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `blogs/${id}`);
  }
}

export async function removeBlogPost(id: string, title: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
    await logAuditEvent('blog_delete', `Deleted article: ${title}`, 'blogs', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Media Library + Image Compression & Firebase Storage Upload
// ---------------------------------------------------------------------------
async function optimizeImageForWeb(file: File, maxDim = 1600, quality = 0.84): Promise<Blob> {
  if (file.type === 'image/svg+xml' || file.size < 120 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => resolve(blob ?? file),
        'image/webp',
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export async function uploadCmsImage(
  file: File,
  folder: string,
  altText = '',
  actorRole?: string,
): Promise<MediaAssetCms> {
  const safeFolder = slugifyId(folder || 'general');
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const optimizedBlob = await optimizeImageForWeb(file);
  const ext = optimizedBlob.type === 'image/webp' ? 'webp' : file.name.split('.').pop() || 'jpg';
  const storagePath = `cms/${safeFolder}/${id}.${ext}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, optimizedBlob, {
    contentType: optimizedBlob.type || file.type || 'image/webp',
    cacheControl: 'public,max-age=31536000',
  });
  const url = await getDownloadURL(storageRef);

  const asset: MediaAssetCms = {
    id,
    name: file.name.slice(0, 200),
    folder: safeFolder,
    url,
    storagePath,
    altText: (altText || file.name.replace(/\.[^.]+$/, '')).slice(0, 300),
    mimeType: optimizedBlob.type || file.type,
    sizeBytes: optimizedBlob.size,
    uploadedBy: getActorEmail(),
  };

  try {
    await setDoc(doc(db, 'media', id), {
      ...asset,
      createdAt: serverTimestamp(),
    });
    await logAuditEvent('media_upload', `Uploaded image ${asset.name} to ${safeFolder}`, 'media', id, actorRole);
    return asset;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `media/${id}`);
  }
}

export async function registerMediaUrl(
  name: string,
  url: string,
  folder: string,
  altText = '',
  actorRole?: string,
): Promise<MediaAssetCms> {
  const cleanUrl = sanitizeUrl(url);
  if (!cleanUrl) throw new Error('Please enter a valid https:// or local /assets/ image URL.');
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const asset: MediaAssetCms = {
    id,
    name: name.trim().slice(0, 200) || 'Hospital Image',
    folder: slugifyId(folder || 'general'),
    url: cleanUrl,
    altText: (altText || name).slice(0, 300),
    mimeType: 'image/external',
    sizeBytes: 0,
    uploadedBy: getActorEmail(),
  };
  try {
    await setDoc(doc(db, 'media', id), {
      ...asset,
      createdAt: serverTimestamp(),
    });
    await logAuditEvent('media_add_url', `Added media URL ${asset.name}`, 'media', id, actorRole);
    return asset;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `media/${id}`);
  }
}

export async function fetchAllMedia(): Promise<MediaAssetCms[]> {
  try {
    const snap = await getDocs(query(collection(db, 'media'), limit(300)));
    return snap.docs.map((d) => ({ ...(d.data() as MediaAssetCms), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'media');
  }
}

export async function removeMediaAsset(asset: MediaAssetCms, actorRole?: string): Promise<void> {
  try {
    if (asset.storagePath) {
      await deleteObject(ref(storage, asset.storagePath)).catch(() => undefined);
    }
    await deleteDoc(doc(db, 'media', asset.id));
    await logAuditEvent('media_delete', `Deleted media asset: ${asset.name}`, 'media', asset.id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${asset.id}`);
  }
}

// ---------------------------------------------------------------------------
// Appointments (Public Create = pending, Admin Manage)
// ---------------------------------------------------------------------------
export async function submitAppointmentRequest(input: {
  patientName: string;
  mobile: string;
  email?: string;
  departmentId?: string;
  departmentName: string;
  doctorId?: string;
  doctorName?: string;
  preferredDate: string;
  preferredTime?: string;
  message?: string;
}): Promise<string> {
  const id = `appt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const payload = {
    patientName: input.patientName.trim().slice(0, 160),
    mobile: input.mobile.trim().slice(0, 24),
    email: (input.email ?? '').trim().slice(0, 180),
    departmentId: (input.departmentId ?? '').trim().slice(0, 128),
    departmentName: input.departmentName.trim().slice(0, 160),
    doctorId: (input.doctorId ?? '').trim().slice(0, 128),
    doctorName: (input.doctorName ?? '').trim().slice(0, 160),
    preferredDate: input.preferredDate.trim().slice(0, 20),
    preferredTime: (input.preferredTime ?? '').trim().slice(0, 60),
    message: (input.message ?? '').trim().slice(0, 2000),
    status: 'pending' as AppointmentStatus,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'appointments', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `appointments/${id}`);
  }
}

export async function fetchAllAppointments(): Promise<AppointmentRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'appointments'), orderBy('createdAt', 'desc'), limit(250)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as AppointmentRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'appointments');
  }
}

export async function updateAppointment(
  id: string,
  updates: Partial<
    Pick<
      AppointmentRecord,
      'status' | 'preferredDate' | 'preferredTime' | 'doctorId' | 'doctorName' | 'departmentId' | 'departmentName' | 'internalNotes'
    >
  >,
  actorRole?: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'appointments', id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent(
      'appointment_update',
      `Updated appointment ${id} → ${updates.status ?? 'modified'}`,
      'appointments',
      id,
      actorRole,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${id}`);
  }
}

export async function removeAppointment(id: string, patientName: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'appointments', id));
    await logAuditEvent(
      'appointment_delete',
      `Deleted appointment record for ${patientName}`,
      'appointments',
      id,
      actorRole,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `appointments/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Enquiries (Public Create = new, Admin Manage)
// ---------------------------------------------------------------------------
export async function submitEnquiry(input: {
  fullName: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      fullName: input.fullName.trim().slice(0, 160),
      mobile: input.mobile.trim().slice(0, 24),
      email: input.email.trim().slice(0, 180),
      subject: input.subject.trim().slice(0, 240),
      message: input.message.trim().slice(0, 3000),
      status: 'new' as EnquiryStatus,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enquiries/${id}`);
  }
}

export async function fetchAllEnquiries(): Promise<EnquiryRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(250)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as EnquiryRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiry(
  id: string,
  updates: Partial<Pick<EnquiryRecord, 'status' | 'internalNotes'>>,
  actorRole?: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await logAuditEvent(
      'enquiry_update',
      `Updated enquiry ${id} → ${updates.status ?? 'notes'}`,
      'enquiries',
      id,
      actorRole,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
  }
}

export async function removeEnquiry(id: string, fullName: string, actorRole?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
    await logAuditEvent('enquiry_delete', `Deleted enquiry from ${fullName}`, 'enquiries', id, actorRole);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Admin Users, Invites, Stats, Audit Logs & Backups
// ---------------------------------------------------------------------------
export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'adminUsers'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as AdminUserRecord), uid: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminUsers');
  }
}

export async function fetchAdminInvites(): Promise<AdminInviteRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'adminInvites'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as AdminInviteRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminInvites');
  }
}

export async function saveAdminInvite(input: {
  email: string;
  username: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
}): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const id = emailToInviteId(email);
  try {
    await setDoc(doc(db, 'adminInvites', id), {
      email,
      username: input.username.trim().slice(0, 80),
      displayName: input.displayName.trim().slice(0, 120),
      role: input.role,
      active: input.active,
      invitedBy: getActorEmail(),
      createdAt: serverTimestamp(),
    });
    await logAuditEvent('admin_invite', `Saved admin invite for ${email} (${input.role})`, 'adminInvites', id, 'super_admin');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `adminInvites/${id}`);
  }
}

export async function removeAdminInvite(id: string, email: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminInvites', id));
    await logAuditEvent('admin_invite_delete', `Removed admin invite for ${email}`, 'adminInvites', id, 'super_admin');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminInvites/${id}`);
  }
}

export async function updateAdminUserRole(
  uid: string,
  role: AdminRole,
  active: boolean,
  email: string,
): Promise<void> {
  try {
    const snap = await getDoc(doc(db, 'adminUsers', uid));
    const existing = snap.data() as AdminUserRecord | undefined;
    await setDoc(
      doc(db, 'adminUsers', uid),
      {
        uid,
        email: existing?.email ?? email,
        username: existing?.username ?? '',
        displayName: existing?.displayName ?? '',
        role,
        active,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await logAuditEvent('admin_role_update', `Updated ${email} role=${role}, active=${active}`, 'adminUsers', uid, 'super_admin');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `adminUsers/${uid}`);
  }
}

export async function removeAdminUser(uid: string, email: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminUsers', uid));
    await logAuditEvent('admin_delete', `Removed admin user ${email}`, 'adminUsers', uid, 'super_admin');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminUsers/${uid}`);
  }
}

export async function fetchAuditLogs(maxItems = 100): Promise<AuditLogRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(maxItems)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as AuditLogRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function fetchSiteStats(days = 14): Promise<SiteStatRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'siteStats'), orderBy('date', 'desc'), limit(days)),
    );
    return snap.docs
      .map((d) => d.data() as SiteStatRecord)
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return [];
  }
}

export async function fetchBackups(): Promise<BackupRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'backups'), orderBy('createdAt', 'desc'), limit(20)),
    );
    return snap.docs.map((d) => ({ ...(d.data() as BackupRecord), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'backups');
  }
}

export async function createCmsBackup(label: string): Promise<BackupRecord> {
  const [configSnap, doctorsSnap, deptsSnap, servicesSnap, gallerySnap, blogsSnap, pagesSnap] =
    await Promise.all([
      getDocs(query(collection(db, 'siteConfig'), where('configKey', '!=', ''), limit(20))),
      getDocs(query(collection(db, 'doctors'), limit(200))),
      getDocs(query(collection(db, 'departments'), limit(150))),
      getDocs(query(collection(db, 'services'), limit(200))),
      getDocs(query(collection(db, 'gallery'), limit(200))),
      getDocs(query(collection(db, 'blogs'), limit(200))),
      getDocs(query(collection(db, 'pages'), limit(50))),
    ]);

  const clean = (docs: typeof doctorsSnap.docs) =>
    docs.map((d) => {
      const data = { ...d.data() };
      delete (data as Record<string, unknown>).updatedAt;
      delete (data as Record<string, unknown>).createdAt;
      return { _id: d.id, ...data };
    });

  const snapshot = {
    siteConfig: clean(configSnap.docs),
    doctors: clean(doctorsSnap.docs),
    departments: clean(deptsSnap.docs),
    services: clean(servicesSnap.docs),
    gallery: clean(gallerySnap.docs),
    blogs: clean(blogsSnap.docs),
    pages: clean(pagesSnap.docs),
  };

  const itemCount = Object.values(snapshot).reduce((sum, arr) => sum + arr.length, 0);
  const id = `backup-${Date.now()}`;
  const createdBy = getActorEmail();

  await setDoc(doc(db, 'backups', id), {
    label: label.trim().slice(0, 160) || `CMS Backup ${new Date().toISOString().slice(0, 10)}`,
    createdBy,
    itemCount,
    snapshot,
    createdAt: serverTimestamp(),
  });
  await logAuditEvent('backup_create', `Created backup "${label}" (${itemCount} records)`, 'backups', id, 'super_admin');

  return { id, label, createdBy, itemCount, snapshot };
}

export async function restoreCmsBackup(backup: BackupRecord): Promise<number> {
  const batch = writeBatch(db);
  const updatedBy = getActorEmail();
  let count = 0;

  const collections = [
    'siteConfig',
    'pages',
    'doctors',
    'departments',
    'services',
    'gallery',
    'blogs',
  ] as const;

  for (const colName of collections) {
    const items = (backup.snapshot?.[colName] ?? []) as Array<Record<string, unknown>>;
    for (const raw of items) {
      const id = String(raw._id ?? raw.id ?? '');
      if (!id) continue;
      const copy = { ...raw };
      delete copy._id;
      batch.set(doc(db, colName, id), {
        ...copy,
        updatedAt: serverTimestamp(),
        updatedBy,
      });
      count++;
    }
  }

  await batch.commit();
  await logAuditEvent(
    'backup_restore',
    `Restored backup "${backup.label}" (${count} records)`,
    'backups',
    backup.id,
    'super_admin',
  );
  return count;
}

export function deleteBackup(id: string, label: string): Promise<void> {
  return deleteDoc(doc(db, 'backups', id)).then(() =>
    logAuditEvent('backup_delete', `Deleted backup "${label}"`, 'backups', id, 'super_admin'),
  );
}

// ---------------------------------------------------------------------------
// Safe CSV Export (Neutralizes Formula Injection)
// ---------------------------------------------------------------------------
function csvCell(value: unknown): string {
  let text = String(value ?? '').replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text}"`;
}

export function exportToCsv(filename: string, headers: string[], rows: Array<Array<unknown>>): void {
  const lines = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatTimestamp(value: unknown): string {
  if (!value) return '—';
  if (typeof value === 'string') return value.slice(0, 16).replace('T', ' ');
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return '—';
}

import type { SpecialityCategory, SpecialityItem } from '../data/hospitalData';

export type AdminRole = 'super_admin' | 'content_manager' | 'appointment_manager';

export interface GeneralConfig {
  configKey: 'general';
  hospitalName: string;
  shortName: string;
  city: string;
  fullAddress: string;
  phoneDisplay: string;
  phoneHref: string;
  tollFreeDisplay: string;
  enquiryPhoneDisplay: string;
  whatsappNumber: string;
  email: string;
  emergencyLabel: string;
  opdHoursLabel: string;
  mapsSearchUrl: string;
  mapsEmbedUrl: string;
  officialWebsiteUrl: string;
  trustName: string;
  verificationDisclaimer: string;
  socialFacebook?: string;
  socialInstagram?: string;
  socialYoutube?: string;
  socialLinkedin?: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface HeroConfig {
  configKey: 'hero';
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  heroImageUrl: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  anchorText1: string;
  anchorText2: string;
  bannerEnabled: boolean;
  bannerText: string;
  bannerLink: string;
  showQuickAccess: boolean;
  showIntro: boolean;
  showSpecialities: boolean;
  showDiagnostics: boolean;
  showDoctors: boolean;
  showFacilities: boolean;
  showPatientCare: boolean;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface DesignConfig {
  configKey: 'design';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  softSurfaceColor: string;
  headingFont: string;
  bodyFont: string;
  buttonStyle: 'solid' | 'sharp' | 'rounded';
  borderRadiusPx: number;
  sectionSpacing: 'compact' | 'comfortable' | 'spacious';
  headerStyle: 'light' | 'navy';
  footerStyle: 'navy' | 'charcoal';
  logoUrl: string;
  faviconUrl: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  to: string;
  visible: boolean;
}

export interface NavigationConfig {
  configKey: 'navigation';
  menuItems: NavMenuItem[];
  headerCtaText: string;
  headerCtaLink: string;
  showUtilityBar: boolean;
  footerDescription: string;
  footerNote: string;
  copyrightText: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface SeoConfig {
  configKey: 'seo';
  siteTitle: string;
  metaDescription: string;
  ogImage: string;
  canonicalBaseUrl: string;
  allowIndexing: boolean;
  includeSitemap: boolean;
  keywords: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface PageSectionItem {
  id: string;
  heading: string;
  body: string;
  imageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface PageContentDoc {
  id: string;
  title: string;
  slug: string;
  heroEyebrow?: string;
  heroTitle?: string;
  heroDescription?: string;
  heroImage?: string;
  seoTitle?: string;
  seoDescription?: string;
  sections?: PageSectionItem[];
  status: 'draft' | 'published';
  published: boolean;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface DoctorCms {
  id: string;
  name: string;
  photoUrl: string;
  qualification: string;
  specialityId: string | null;
  specialityName: string;
  experience: string;
  verificationStatus: 'Profile Pending Hospital Verification' | 'Verified';
  availabilityStatus: string;
  overview: string;
  consultationDays: string;
  published: boolean;
  featured: boolean;
  order: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface DepartmentCms {
  id: string;
  name: string;
  category: Exclude<SpecialityCategory, 'All'> | string;
  shortDescription: string;
  overview: string;
  iconKey: SpecialityItem['iconKey'] | string;
  image: string;
  services: string[];
  featured: boolean;
  visible: boolean;
  verificationNote: string;
  order: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface ServiceCms {
  id: string;
  name: string;
  category: string;
  subtitle?: string;
  type: 'diagnostic' | 'service' | 'facility';
  description: string;
  highlights: string[];
  image: string;
  imageCaption: string;
  iconKey: string;
  featured: boolean;
  enabled: boolean;
  order: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface GalleryItemCms {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  altText: string;
  published: boolean;
  featured: boolean;
  order: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface BlogPostCms {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  featuredImage: string;
  publishDate: string;
  status: 'draft' | 'published';
  authorName: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface MediaAssetCms {
  id: string;
  name: string;
  folder: string;
  url: string;
  storagePath?: string;
  altText?: string;
  mimeType?: string;
  sizeBytes?: number;
  uploadedBy?: string;
  createdAt?: unknown;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'rescheduled' | 'rejected' | 'cancelled';

export interface AppointmentRecord {
  id: string;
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
  status: AppointmentStatus;
  internalNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnquiryStatus = 'new' | 'in_progress' | 'resolved';

export interface EnquiryRecord {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  username?: string;
  displayName?: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminInviteRecord {
  id: string;
  email: string;
  username?: string;
  displayName?: string;
  role: AdminRole;
  active: boolean;
  invitedBy?: string;
  createdAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}

export interface BackupRecord {
  id: string;
  label: string;
  createdBy: string;
  itemCount?: number;
  snapshot: Record<string, unknown>;
  createdAt?: unknown;
}

export interface SiteStatRecord {
  date: string;
  views: number;
}

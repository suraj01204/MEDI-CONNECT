export type UserRole = 'customer' | 'owner' | 'admin';

export type PlanId = 'basic' | 'premium' | 'pro';

export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type BillingCycle = 'monthly' | 'annual';

export type StaffRole = 'pharmacist' | 'inventory_manager' | 'cashier';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  pharmacyId?: string;
  /** Demo-only placeholder hash. Real auth must use bcrypt/Argon2 on the backend. */
  passwordDemo: string;
  createdAt: string;
}

export type StorefrontSectionId = 'offers' | 'featured' | 'catalogue' | 'pharmacist' | 'location';

export type ProLayoutTemplate = 'editorial' | 'showcase' | 'clinical';
export type ProAccentPreset = 'champagne' | 'silver' | 'lavender';
export type ProTypography = 'modern' | 'editorial' | 'futuristic';
export type SeasonalTheme = 'none' | 'monsoon' | 'winter' | 'wellness';

export interface StorefrontCustomization {
  template: ProLayoutTemplate;
  accentPreset: ProAccentPreset;
  typography: ProTypography;
  seasonalTheme: SeasonalTheme;
  sectionOrder: StorefrontSectionId[];
  customBannerHeadline?: string;
  customBannerSubtext?: string;
}

export interface PharmacyOffer {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  active: boolean;
  bannerStyle?: 'teal' | 'turquoise' | 'purple' | 'champagne';
  ctaLabel?: string;
}

export interface Pharmacy {
  id: string;
  slug: string;
  subdomain: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  isOpen24x7: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
  logoInitials: string;
  logoColor: string;
  ownerId: string;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  planId: PlanId;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  offers: PharmacyOffer[];
  storefrontConfig?: StorefrontCustomization;
  /** Simulated analytics counters for demo purposes */
  analytics: {
    monthlyViews: number;
    medicineSearches: number;
    qrScans: number;
    whatsappClicks: number;
    callClicks: number;
    dailyTraffic: Array<{ day: string; views: number; searches: number; scans: number }>;
  };
}

export interface PharmacyLicence {
  id: string;
  pharmacyId: string;
  drugLicenceNumber: string;
  licenceHolderName: string;
  licenceType: 'Retail (Form 20 & 21)' | 'Wholesale & Retail (Form 20B & 21B)' | '24x7 Retail';
  validUntil: string;
  documentFileName: string;
  documentUploadedAt: string;
  /** Demo data URL or synthetic SVG preview restricted strictly to admin & owning pharmacy */
  documentPreviewUrl?: string;
}

export interface Pharmacist {
  id: string;
  pharmacyId: string;
  fullName: string;
  registrationNumber: string;
  stateCouncil: string;
  qualification: string;
  experienceYears: number;
  photoUrl?: string;
  documentFileName: string;
}

export interface VerificationAuditLog {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  action: 'registered' | 'approved' | 'rejected' | 'suspended' | 'reactivated' | 'plan_changed' | 'profile_updated';
  previousStatus?: VerificationStatus;
  newStatus?: VerificationStatus;
  performedBy: string;
  performedByRole: UserRole;
  reason?: string;
  timestamp: string;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  badge: string;
  priceMonthly: number;
  priceAnnual: number;
  tagline: string;
  themeLabel: string;
  description: string;
  isPopular?: boolean;
  features: string[];
  capabilities: {
    promotionalBanners: boolean;
    multiplePromotions: boolean;
    featuredMedicines: boolean;
    advancedFilters: boolean;
    whatsappEnquiry: boolean;
    basicAnalytics: boolean;
    advancedAnalytics: boolean;
    lowStockAlerts: boolean;
    bulkUpload: boolean;
    staffAccounts: boolean;
    customBranding: boolean;
    exportReports: boolean;
  };
  limits: {
    maxMedicines: number | 'unlimited';
    maxStaff: number;
    maxOffers: number;
  };
}

export interface PharmacySubscription {
  id: string;
  pharmacyId: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  status: 'active' | 'pending_payment' | 'cancelled';
  startedAt: string;
  renewsAt: string;
}

export interface MedicineCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface Medicine {
  id: string;
  pharmacyId: string;
  name: string;
  brand: string;
  genericName: string;
  category: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  description: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  prescriptionRequired: boolean;
  isFeatured: boolean;
  lastUpdated: string;
}

export interface StaffAccount {
  id: string;
  pharmacyId: string;
  name: string;
  email: string;
  role: StaffRole;
  status: 'active' | 'invited';
  createdAt: string;
}

export interface QrCodeRecord {
  id: string;
  pharmacyId: string;
  targetUrl: string;
  subdomainUrl: string;
  scans: number;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface MediConnectDatabase {
  version: number;
  users: User[];
  pharmacies: Pharmacy[];
  licences: PharmacyLicence[];
  pharmacists: Pharmacist[];
  subscriptions: PharmacySubscription[];
  medicines: Medicine[];
  categories: MedicineCategory[];
  staff: StaffAccount[];
  qrCodes: QrCodeRecord[];
  auditLogs: VerificationAuditLog[];
  contactMessages: ContactMessage[];
}

export interface PharmacyRegistrationPayload {
  // Pharmacy info
  name: string;
  slug: string;
  tagline: string;
  description: string;
  address: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  isOpen24x7: boolean;
  // Licence info
  drugLicenceNumber: string;
  licenceHolderName: string;
  licenceType: PharmacyLicence['licenceType'];
  licenceValidUntil: string;
  licenceDocumentName: string;
  licenceDocumentPreview?: string;
  // Pharmacist info
  pharmacistName: string;
  pharmacistRegNumber: string;
  stateCouncil: string;
  qualification: string;
  experienceYears: number;
  pharmacistPhotoUrl?: string;
  pharmacistDocumentName: string;
  // Subscription & account
  planId: PlanId;
  billingCycle: BillingCycle;
  ownerName: string;
  password: string;
}

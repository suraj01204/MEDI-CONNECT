import { SEED_DATABASE } from '../data/seed';
import { getPlan } from '../data/plans';
import { getPharmacyQrTargetUrl, getPharmacySubdomain } from '../lib/tenant';
import { computeStockStatus, createId } from '../lib/utils';
import { PLATFORM_CONFIG } from '../config/platform';
import { isValidVerificationToken } from './verificationEmail';
import {
  BillingCycle,
  ContactMessage,
  MediConnectDatabase,
  Medicine,
  Pharmacy,
  PharmacyOffer,
  PharmacyRegistrationPayload,
  PlanId,
  StaffAccount,
  StaffRole,
  StorefrontCustomization,
  User,
  VerificationStatus,
} from '../types';

/**
 * DEMO_MODE separates the localStorage-backed frontend prototype from a real
 * Node/Express + PostgreSQL REST API. Replace method implementations below with
 * authenticated fetch() calls when integrating the backend.
 */
export const DEMO_MODE = true;
const STORAGE_KEY = 'mediconnect_db_v1';
const SESSION_KEY = 'mediconnect_session_v1';

export function loadDatabase(): MediConnectDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATABASE));
      return structuredClone(SEED_DATABASE);
    }
    const parsed = JSON.parse(raw) as MediConnectDatabase;
    if (!parsed || parsed.version !== SEED_DATABASE.version || !Array.isArray(parsed.pharmacies)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATABASE));
      return structuredClone(SEED_DATABASE);
    }
    return parsed;
  } catch {
    return structuredClone(SEED_DATABASE);
  }
}

export function saveDatabase(db: MediConnectDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Handle storage quota gracefully in demo mode
  }
}

export function resetDemoDatabase(): MediConnectDatabase {
  const fresh = structuredClone(SEED_DATABASE);
  saveDatabase(fresh);
  return fresh;
}

export function loadSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) localStorage.setItem(SESSION_KEY, userId);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

/* -------------------------------------------------------------------------- */
/* Tenant-isolation & authorization guards (mirrored from planned backend)     */
/* -------------------------------------------------------------------------- */

export function assertAdmin(user: User | null): asserts user is User {
  if (!user || user.role !== 'admin') {
    throw new Error('Admin authorization required for this action.');
  }
}

export function assertPharmacyOwner(user: User | null, pharmacyId: string): asserts user is User {
  if (!user) throw new Error('Authentication required.');
  if (user.role === 'admin') return;
  if (user.role !== 'owner' || user.pharmacyId !== pharmacyId) {
    throw new Error('Tenant access denied: you can only modify your own pharmacy.');
  }
}

export function assertPlanEntitlement(
  pharmacy: Pharmacy,
  capability: keyof ReturnType<typeof getPlan>['capabilities'],
  featureName: string
): void {
  const plan = getPlan(pharmacy.planId);
  if (!plan.capabilities[capability]) {
    throw new Error(`Plan entitlement required: "${featureName}" is not available on the ${plan.name} plan.`);
  }
}

export function getPublicPharmacies(db: MediConnectDatabase): Pharmacy[] {
  return db.pharmacies.filter((p) => p.verificationStatus === 'approved');
}

export function isSlugAvailable(db: MediConnectDatabase, slug: string): boolean {
  const normalized = slug.toLowerCase().trim();
  if (!normalized || normalized.length < 3) return false;
  return !db.pharmacies.some((p) => p.slug === normalized);
}

/* -------------------------------------------------------------------------- */
/* Domain mutation helpers (immutable DB updates)                              */
/* -------------------------------------------------------------------------- */

const LOGO_COLORS: Record<PlanId, string> = {
  basic: '#15803d',
  premium: '#0f766e',
  pro: '#5b21b6',
};

export function registerPharmacyRecord(
  db: MediConnectDatabase,
  payload: PharmacyRegistrationPayload
): { db: MediConnectDatabase; user: User; pharmacy: Pharmacy } {
  const cleanSlug = payload.slug.toLowerCase().trim();
  if (!isSlugAvailable(db, cleanSlug)) {
    throw new Error(`The subdomain "${cleanSlug}.mediconnect.in" is already taken.`);
  }
  if (db.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase().trim())) {
    throw new Error('An account with this email address already exists.');
  }

  const now = new Date().toISOString();
  const renews = new Date(Date.now() + (payload.billingCycle === 'annual' ? 365 : 30) * 86400 * 1000).toISOString();
  const userId = createId('usr');
  const pharmacyId = createId('ph');

  const initials = payload.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'MC';

  const newUser: User = {
    id: userId,
    email: payload.email.toLowerCase().trim(),
    name: payload.ownerName.trim(),
    role: 'owner',
    pharmacyId,
    passwordDemo: payload.password,
    createdAt: now,
  };

  // Approximate city coordinates fallback for new Indian pharmacy demo entries
  const cityCoords: Record<string, { lat: number; lng: number }> = {
    bengaluru: { lat: 12.9716, lng: 77.5946 },
    bangalore: { lat: 12.9716, lng: 77.5946 },
    mumbai: { lat: 19.076, lng: 72.8777 },
    delhi: { lat: 28.6139, lng: 77.209 },
    'new delhi': { lat: 28.6139, lng: 77.209 },
    pune: { lat: 18.5204, lng: 73.8567 },
    hyderabad: { lat: 17.385, lng: 78.4867 },
    chennai: { lat: 13.0827, lng: 80.2707 },
    kolkata: { lat: 22.5726, lng: 88.3639 },
    jaipur: { lat: 26.9124, lng: 75.7873 },
    ahmedabad: { lat: 23.0225, lng: 72.5714 },
  };
  const baseCoord = cityCoords[payload.city.toLowerCase().trim()] ?? { lat: 20.5937, lng: 78.9629 };
  const jitter = () => (Math.random() - 0.5) * 0.04;

  const newPharmacy: Pharmacy = {
    id: pharmacyId,
    slug: cleanSlug,
    subdomain: getPharmacySubdomain(cleanSlug),
    name: payload.name.trim(),
    tagline: payload.tagline.trim() || `Verified Medical Store in ${payload.city.trim()}`,
    description:
      payload.description.trim() ||
      `${payload.name.trim()} is a registered pharmacy serving ${payload.area.trim()}, ${payload.city.trim()}.`,
    address: payload.address.trim(),
    area: payload.area.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    pinCode: payload.pinCode.trim(),
    phone: payload.phone.trim(),
    whatsapp: payload.whatsapp.trim() || payload.phone.trim(),
    email: payload.email.toLowerCase().trim(),
    openingHours: payload.isOpen24x7 ? 'Open 24 Hours, 7 Days a Week' : payload.openingHours.trim() || '9:00 AM – 10:00 PM',
    isOpen24x7: payload.isOpen24x7,
    coordinates: { lat: baseCoord.lat + jitter(), lng: baseCoord.lng + jitter() },
    logoInitials: initials,
    logoColor: LOGO_COLORS[payload.planId],
    ownerId: userId,
    verificationStatus: 'pending',
    planId: payload.planId,
    createdAt: now,
    updatedAt: now,
    offers: [],
    analytics: {
      monthlyViews: 0,
      medicineSearches: 0,
      qrScans: 0,
      whatsappClicks: 0,
      callClicks: 0,
      dailyTraffic: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
        day,
        views: 0,
        searches: 0,
        scans: 0,
      })),
    },
  };

  const nextDb: MediConnectDatabase = {
    ...db,
    users: [...db.users, newUser],
    pharmacies: [newPharmacy, ...db.pharmacies],
    licences: [
      {
        id: createId('lic'),
        pharmacyId,
        drugLicenceNumber: payload.drugLicenceNumber.trim().toUpperCase(),
        licenceHolderName: payload.licenceHolderName.trim(),
        licenceType: payload.licenceType,
        validUntil: payload.licenceValidUntil,
        documentFileName: payload.licenceDocumentName || 'uploaded-drug-licence.pdf',
        documentUploadedAt: now,
        documentPreviewUrl: payload.licenceDocumentPreview,
      },
      ...db.licences,
    ],
    pharmacists: [
      {
        id: createId('pharm'),
        pharmacyId,
        fullName: payload.pharmacistName.trim(),
        registrationNumber: payload.pharmacistRegNumber.trim().toUpperCase(),
        stateCouncil: payload.stateCouncil.trim(),
        qualification: payload.qualification.trim(),
        experienceYears: Number(payload.experienceYears) || 1,
        photoUrl: payload.pharmacistPhotoUrl,
        documentFileName: payload.pharmacistDocumentName || 'pharmacist-registration.pdf',
      },
      ...db.pharmacists,
    ],
    subscriptions: [
      {
        id: createId('sub'),
        pharmacyId,
        planId: payload.planId,
        billingCycle: payload.billingCycle,
        status: 'pending_payment',
        startedAt: now,
        renewsAt: renews,
      },
      ...db.subscriptions,
    ],
    qrCodes: [
      {
        id: createId('qr'),
        pharmacyId,
        targetUrl: getPharmacyQrTargetUrl(cleanSlug),
        subdomainUrl: getPharmacySubdomain(cleanSlug),
        scans: 0,
        createdAt: now,
      },
      ...db.qrCodes,
    ],
    auditLogs: [
      {
        id: createId('aud'),
        pharmacyId,
        pharmacyName: newPharmacy.name,
        action: 'registered',
        newStatus: 'pending',
        performedBy: newUser.name,
        performedByRole: 'owner',
        reason: `Submitted onboarding application on ${payload.planId.toUpperCase()} plan.`,
        timestamp: now,
      },
      ...db.auditLogs,
    ],
  };

  return { db: nextDb, user: newUser, pharmacy: newPharmacy };
}

export function updateVerificationStatusRecord(
  db: MediConnectDatabase,
  adminUser: User,
  pharmacyId: string,
  newStatus: VerificationStatus,
  reason?: string
): MediConnectDatabase {
  assertAdmin(adminUser);
  const target = db.pharmacies.find((p) => p.id === pharmacyId);
  if (!target) throw new Error('Pharmacy not found.');
  if (newStatus === 'rejected' && (!reason || !reason.trim())) {
    throw new Error('A rejection reason is required.');
  }

  const now = new Date().toISOString();
  const actionMap: Record<VerificationStatus, MediConnectDatabase['auditLogs'][0]['action']> = {
    approved: target.verificationStatus === 'suspended' ? 'reactivated' : 'approved',
    rejected: 'rejected',
    suspended: 'suspended',
    pending: 'profile_updated',
  };

  return {
    ...db,
    pharmacies: db.pharmacies.map((p) =>
      p.id === pharmacyId
        ? {
            ...p,
            verificationStatus: newStatus,
            rejectionReason: newStatus === 'rejected' ? reason?.trim() : undefined,
            verifiedAt: newStatus === 'approved' ? now : p.verifiedAt,
            updatedAt: now,
          }
        : p
    ),
    subscriptions: db.subscriptions.map((s) =>
      s.pharmacyId === pharmacyId
        ? { ...s, status: newStatus === 'approved' ? 'active' : newStatus === 'rejected' ? 'cancelled' : s.status }
        : s
    ),
    auditLogs: [
      {
        id: createId('aud'),
        pharmacyId,
        pharmacyName: target.name,
        action: actionMap[newStatus],
        previousStatus: target.verificationStatus,
        newStatus,
        performedBy: adminUser.name,
        performedByRole: 'admin',
        reason: reason?.trim() || `Status changed from ${target.verificationStatus} to ${newStatus}.`,
        timestamp: now,
      },
      ...db.auditLogs,
    ],
  };
}

export function verifyStoreByEmailTokenRecord(
  db: MediConnectDatabase,
  pharmacyId: string,
  token: string
): MediConnectDatabase {
  const target = db.pharmacies.find((p) => p.id === pharmacyId);
  if (!target) throw new Error('Pharmacy not found.');
  if (!isValidVerificationToken(target.id, target.slug, token)) {
    throw new Error('Invalid or expired verification token.');
  }
  const now = new Date().toISOString();
  return {
    ...db,
    pharmacies: db.pharmacies.map((p) =>
      p.id === pharmacyId
        ? {
            ...p,
            verificationStatus: 'approved',
            rejectionReason: undefined,
            verifiedAt: now,
            updatedAt: now,
          }
        : p
    ),
    subscriptions: db.subscriptions.map((s) =>
      s.pharmacyId === pharmacyId ? { ...s, status: 'active' } : s
    ),
    auditLogs: [
      {
        id: createId('aud'),
        pharmacyId,
        pharmacyName: target.name,
        action: 'approved',
        previousStatus: target.verificationStatus,
        newStatus: 'approved',
        performedBy: `Email Verification (${PLATFORM_CONFIG.verificationEmail})`,
        performedByRole: 'admin',
        reason: `Store verified via one-click email verification link sent to ${PLATFORM_CONFIG.verificationEmail}.`,
        timestamp: now,
      },
      ...db.auditLogs,
    ],
  };
}

export function upsertMedicineRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  input: Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'> & { id?: string }
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  const now = new Date().toISOString();
  const stockStatus = computeStockStatus(input.stockQuantity, input.lowStockThreshold);

  if (input.id) {
    return {
      ...db,
      medicines: db.medicines.map((m) =>
        m.id === input.id && m.pharmacyId === pharmacyId
          ? { ...m, ...input, stockStatus, lastUpdated: now }
          : m
      ),
    };
  }

  const created: Medicine = {
    ...input,
    id: createId('med'),
    pharmacyId,
    stockStatus,
    lastUpdated: now,
  };
  return {
    ...db,
    medicines: [created, ...db.medicines],
  };
}

export function bulkAddMedicinesRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  items: Array<Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'>>
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  const pharmacy = db.pharmacies.find((p) => p.id === pharmacyId);
  if (pharmacy) assertPlanEntitlement(pharmacy, 'bulkUpload', 'Bulk CSV Upload');
  const now = new Date().toISOString();
  const created: Medicine[] = items.map((item) => ({
    ...item,
    id: createId('med'),
    pharmacyId,
    stockStatus: computeStockStatus(item.stockQuantity, item.lowStockThreshold),
    lastUpdated: now,
  }));
  return {
    ...db,
    medicines: [...created, ...db.medicines],
  };
}

export function deleteMedicineRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  medicineId: string
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  return {
    ...db,
    medicines: db.medicines.filter((m) => !(m.id === medicineId && m.pharmacyId === pharmacyId)),
  };
}

export function updatePharmacyProfileRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  patch: Partial<
    Pick<
      Pharmacy,
      | 'name'
      | 'tagline'
      | 'description'
      | 'address'
      | 'area'
      | 'city'
      | 'state'
      | 'pinCode'
      | 'phone'
      | 'whatsapp'
      | 'email'
      | 'openingHours'
      | 'isOpen24x7'
    >
  > & { offers?: PharmacyOffer[]; storefrontConfig?: StorefrontCustomization }
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  const target = db.pharmacies.find((p) => p.id === pharmacyId);
  if (target && patch.offers && patch.offers.length > 0) {
    assertPlanEntitlement(target, 'promotionalBanners', 'Promotional Campaigns');
  }
  const now = new Date().toISOString();
  return {
    ...db,
    pharmacies: db.pharmacies.map((p) =>
      p.id === pharmacyId ? { ...p, ...patch, updatedAt: now } : p
    ),
  };
}

export function changePharmacyPlanRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  newPlanId: PlanId,
  billingCycle: BillingCycle
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  const target = db.pharmacies.find((p) => p.id === pharmacyId);
  if (!target) throw new Error('Pharmacy not found.');
  const now = new Date().toISOString();
  const renewsAt = new Date(Date.now() + (billingCycle === 'annual' ? 365 : 30) * 86400 * 1000).toISOString();

  return {
    ...db,
    pharmacies: db.pharmacies.map((p) =>
      p.id === pharmacyId
        ? { ...p, planId: newPlanId, logoColor: LOGO_COLORS[newPlanId], updatedAt: now }
        : p
    ),
    subscriptions: db.subscriptions.map((s) =>
      s.pharmacyId === pharmacyId
        ? { ...s, planId: newPlanId, billingCycle, status: 'active', startedAt: now, renewsAt }
        : s
    ),
    auditLogs: [
      {
        id: createId('aud'),
        pharmacyId,
        pharmacyName: target.name,
        action: 'plan_changed',
        performedBy: actor.name,
        performedByRole: actor.role,
        reason: `Switched subscription plan from ${target.planId.toUpperCase()} to ${newPlanId.toUpperCase()} (${billingCycle}).`,
        timestamp: now,
      },
      ...db.auditLogs,
    ],
  };
}

export function addStaffMemberRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  name: string,
  email: string,
  role: StaffRole
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  const newStaff: StaffAccount = {
    id: createId('st'),
    pharmacyId,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    status: 'invited',
    createdAt: new Date().toISOString(),
  };
  return { ...db, staff: [newStaff, ...db.staff] };
}

export function removeStaffMemberRecord(
  db: MediConnectDatabase,
  actor: User,
  pharmacyId: string,
  staffId: string
): MediConnectDatabase {
  assertPharmacyOwner(actor, pharmacyId);
  return {
    ...db,
    staff: db.staff.filter((s) => !(s.id === staffId && s.pharmacyId === pharmacyId)),
  };
}

export function recordQrScan(db: MediConnectDatabase, pharmacyId: string): MediConnectDatabase {
  return {
    ...db,
    qrCodes: db.qrCodes.map((q) => (q.pharmacyId === pharmacyId ? { ...q, scans: q.scans + 1 } : q)),
    pharmacies: db.pharmacies.map((p) =>
      p.id === pharmacyId
        ? { ...p, analytics: { ...p.analytics, qrScans: p.analytics.qrScans + 1 } }
        : p
    ),
  };
}

export function recordStorefrontEvent(
  db: MediConnectDatabase,
  pharmacyId: string,
  event: 'view' | 'search' | 'whatsapp' | 'call'
): MediConnectDatabase {
  return {
    ...db,
    pharmacies: db.pharmacies.map((p) => {
      if (p.id !== pharmacyId) return p;
      const a = p.analytics;
      return {
        ...p,
        analytics: {
          ...a,
          monthlyViews: event === 'view' ? a.monthlyViews + 1 : a.monthlyViews,
          medicineSearches: event === 'search' ? a.medicineSearches + 1 : a.medicineSearches,
          whatsappClicks: event === 'whatsapp' ? a.whatsappClicks + 1 : a.whatsappClicks,
          callClicks: event === 'call' ? a.callClicks + 1 : a.callClicks,
        },
      };
    }),
  };
}

export function addContactMessageRecord(
  db: MediConnectDatabase,
  payload: Omit<ContactMessage, 'id' | 'createdAt'>
): MediConnectDatabase {
  const msg: ContactMessage = {
    ...payload,
    id: createId('msg'),
    createdAt: new Date().toISOString(),
  };
  return { ...db, contactMessages: [msg, ...db.contactMessages] };
}

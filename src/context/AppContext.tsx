import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  addContactMessageRecord,
  addStaffMemberRecord,
  bulkAddMedicinesRecord,
  changePharmacyPlanRecord,
  deleteMedicineRecord,
  getPublicPharmacies,
  loadDatabase,
  loadSessionUserId,
  recordQrScan,
  recordStorefrontEvent,
  registerPharmacyRecord,
  removeStaffMemberRecord,
  resetDemoDatabase,
  saveDatabase,
  saveSessionUserId,
  updatePharmacyProfileRecord,
  updateVerificationStatusRecord,
  upsertMedicineRecord,
  verifyStoreByEmailTokenRecord,
} from '../services/api';
import {
  BillingCycle,
  ContactMessage,
  MediConnectDatabase,
  Medicine,
  Pharmacy,
  PharmacyOffer,
  PharmacyRegistrationPayload,
  PlanId,
  StaffRole,
  StorefrontCustomization,
  User,
  VerificationStatus,
} from '../types';
import { createId } from '../lib/utils';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface AppContextValue {
  db: MediConnectDatabase;
  currentUser: User | null;
  publicPharmacies: Pharmacy[];
  toasts: ToastItem[];
  notify: (type: ToastItem['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => User;
  loginAsDemoUser: (userId: string) => User;
  logout: () => void;
  registerPharmacy: (payload: PharmacyRegistrationPayload) => { user: User; pharmacy: Pharmacy };
  setVerificationStatus: (pharmacyId: string, status: VerificationStatus, reason?: string) => void;
  verifyStoreWithEmailToken: (pharmacyId: string, token: string) => void;
  upsertMedicine: (
    pharmacyId: string,
    input: Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'> & { id?: string }
  ) => void;
  bulkAddMedicines: (
    pharmacyId: string,
    items: Array<Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'>>
  ) => void;
  deleteMedicine: (pharmacyId: string, medicineId: string) => void;
  updatePharmacyProfile: (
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
  ) => void;
  changePharmacyPlan: (pharmacyId: string, planId: PlanId, cycle: BillingCycle) => void;
  addStaffMember: (pharmacyId: string, name: string, email: string, role: StaffRole) => void;
  removeStaffMember: (pharmacyId: string, staffId: string) => void;
  trackQrScan: (pharmacyId: string) => void;
  trackStorefrontEvent: (pharmacyId: string, event: 'view' | 'search' | 'whatsapp' | 'call') => void;
  submitContactMessage: (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<MediConnectDatabase>(() => loadDatabase());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => loadSessionUserId());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const commitDb = useCallback((next: MediConnectDatabase) => {
    setDb(next);
    saveDatabase(next);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastItem['type'], title: string, message?: string) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    return db.users.find((u) => u.id === sessionUserId) ?? null;
  }, [db.users, sessionUserId]);

  const publicPharmacies = useMemo(() => getPublicPharmacies(db), [db]);

  const login = useCallback(
    (email: string, password: string): User => {
      const found = db.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.passwordDemo === password
      );
      if (!found) {
        throw new Error('Invalid email or password. Use one of the demo accounts below or register a pharmacy.');
      }
      setSessionUserId(found.id);
      saveSessionUserId(found.id);
      notify('success', `Welcome back, ${found.name.split(' ')[0]}!`);
      return found;
    },
    [db.users, notify]
  );

  const loginAsDemoUser = useCallback(
    (userId: string): User => {
      const found = db.users.find((u) => u.id === userId);
      if (!found) throw new Error('Demo account not found.');
      setSessionUserId(found.id);
      saveSessionUserId(found.id);
      notify('success', `Signed in as ${found.name}`);
      return found;
    },
    [db.users, notify]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    saveSessionUserId(null);
    notify('info', 'Signed out successfully');
  }, [notify]);

  const registerPharmacy = useCallback(
    (payload: PharmacyRegistrationPayload) => {
      const result = registerPharmacyRecord(db, payload);
      commitDb(result.db);
      setSessionUserId(result.user.id);
      saveSessionUserId(result.user.id);
      notify(
        'success',
        'Pharmacy application submitted!',
        'Your account is now Pending Verification until reviewed by a MediConnect admin.'
      );
      return { user: result.user, pharmacy: result.pharmacy };
    },
    [db, commitDb, notify]
  );

  const setVerificationStatus = useCallback(
    (pharmacyId: string, status: VerificationStatus, reason?: string) => {
      if (!currentUser) throw new Error('Admin login required.');
      const next = updateVerificationStatusRecord(db, currentUser, pharmacyId, status, reason);
      commitDb(next);
      notify(
        status === 'rejected' ? 'info' : 'success',
        `Pharmacy status updated to ${status.toUpperCase()}`,
        reason
      );
    },
    [db, currentUser, commitDb, notify]
  );

  const verifyStoreWithEmailToken = useCallback(
    (pharmacyId: string, token: string) => {
      const next = verifyStoreByEmailTokenRecord(db, pharmacyId, token);
      commitDb(next);
      notify('success', 'Store verified & published!', 'The pharmacy storefront is now live.');
    },
    [db, commitDb, notify]
  );

  const upsertMedicine = useCallback(
    (
      pharmacyId: string,
      input: Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'> & { id?: string }
    ) => {
      if (!currentUser) throw new Error('Login required.');
      const next = upsertMedicineRecord(db, currentUser, pharmacyId, input);
      commitDb(next);
      notify('success', input.id ? 'Medicine updated' : 'Medicine added to catalogue', input.name);
    },
    [db, currentUser, commitDb, notify]
  );

  const bulkAddMedicines = useCallback(
    (
      pharmacyId: string,
      items: Array<Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'>>
    ) => {
      if (!currentUser) throw new Error('Login required.');
      const next = bulkAddMedicinesRecord(db, currentUser, pharmacyId, items);
      commitDb(next);
      notify('success', `Imported ${items.length} medicines`, 'Catalogue timestamps have been updated.');
    },
    [db, currentUser, commitDb, notify]
  );

  const deleteMedicine = useCallback(
    (pharmacyId: string, medicineId: string) => {
      if (!currentUser) throw new Error('Login required.');
      const next = deleteMedicineRecord(db, currentUser, pharmacyId, medicineId);
      commitDb(next);
      notify('info', 'Medicine removed from catalogue');
    },
    [db, currentUser, commitDb, notify]
  );

  const updatePharmacyProfile = useCallback(
    (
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
    ) => {
      if (!currentUser) throw new Error('Login required.');
      const next = updatePharmacyProfileRecord(db, currentUser, pharmacyId, patch);
      commitDb(next);
      notify('success', 'Pharmacy profile saved');
    },
    [db, currentUser, commitDb, notify]
  );

  const changePharmacyPlan = useCallback(
    (pharmacyId: string, planId: PlanId, cycle: BillingCycle) => {
      if (!currentUser) throw new Error('Login required.');
      const next = changePharmacyPlanRecord(db, currentUser, pharmacyId, planId, cycle);
      commitDb(next);
      notify(
        'success',
        `Plan switched to ${planId.toUpperCase()}`,
        'Your individual pharmacy storefront theme has been updated immediately.'
      );
    },
    [db, currentUser, commitDb, notify]
  );

  const addStaffMember = useCallback(
    (pharmacyId: string, name: string, email: string, role: StaffRole) => {
      if (!currentUser) throw new Error('Login required.');
      const next = addStaffMemberRecord(db, currentUser, pharmacyId, name, email, role);
      commitDb(next);
      notify('success', 'Staff member invited', email);
    },
    [db, currentUser, commitDb, notify]
  );

  const removeStaffMember = useCallback(
    (pharmacyId: string, staffId: string) => {
      if (!currentUser) throw new Error('Login required.');
      const next = removeStaffMemberRecord(db, currentUser, pharmacyId, staffId);
      commitDb(next);
      notify('info', 'Staff account removed');
    },
    [db, currentUser, commitDb, notify]
  );

  const trackQrScan = useCallback(
    (pharmacyId: string) => {
      const next = recordQrScan(db, pharmacyId);
      commitDb(next);
    },
    [db, commitDb]
  );

  const trackStorefrontEvent = useCallback(
    (pharmacyId: string, event: 'view' | 'search' | 'whatsapp' | 'call') => {
      const next = recordStorefrontEvent(db, pharmacyId, event);
      commitDb(next);
    },
    [db, commitDb]
  );

  const submitContactMessage = useCallback(
    (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const next = addContactMessageRecord(db, payload);
      commitDb(next);
      notify('success', 'Message received', 'Our MediConnect support team will respond shortly.');
    },
    [db, commitDb, notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDemoDatabase();
    setDb(fresh);
    setSessionUserId(null);
    saveSessionUserId(null);
    notify('info', 'Demo data restored to defaults');
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        publicPharmacies,
        toasts,
        notify,
        dismissToast,
        login,
        loginAsDemoUser,
        logout,
        registerPharmacy,
        setVerificationStatus,
        verifyStoreWithEmailToken,
        upsertMedicine,
        bulkAddMedicines,
        deleteMedicine,
        updatePharmacyProfile,
        changePharmacyPlan,
        addStaffMember,
        removeStaffMember,
        trackQrScan,
        trackStorefrontEvent,
        submitContactMessage,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

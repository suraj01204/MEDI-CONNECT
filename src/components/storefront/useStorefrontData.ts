import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Medicine, Pharmacy, Pharmacist, PlanId } from '../../types';

export interface StorefrontViewModel {
  pharmacy: Pharmacy;
  pharmacist?: Pharmacist;
  storeMedicines: Medicine[];
  featuredMedicines: Medicine[];
  filteredMedicines: Medicine[];
  categories: string[];
  categoryCounts: Map<string, number>;
  inStockCount: number;
  activeOffers: Pharmacy['offers'];
  directionsUrl: string;
  query: string;
  setQuery: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  stockFilter: 'all' | 'in_stock';
  setStockFilter: (f: 'all' | 'in_stock') => void;
  rxFilter: 'all' | 'otc' | 'rx';
  setRxFilter: (f: 'all' | 'otc' | 'rx') => void;
  activeMedicine: Medicine | null;
  setActiveMedicine: (med: Medicine | null) => void;
  qrOpen: boolean;
  setQrOpen: (open: boolean) => void;
  effectivePlan: PlanId;
  previewPlan: PlanId | null;
  setPreviewPlan: (plan: PlanId | null) => void;
  isPrivilegedPreview: boolean;
  trackCall: () => void;
  trackWhatsapp: () => void;
}

export function useStorefrontData(
  pharmacy: Pharmacy,
  initialQuery: string,
  previewPlan: PlanId | null,
  setPreviewPlan: (plan: PlanId | null) => void
): StorefrontViewModel {
  const { db, currentUser, trackStorefrontEvent } = useApp();

  const [query, setQueryState] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock'>('all');
  const [rxFilter, setRxFilter] = useState<'all' | 'otc' | 'rx'>('all');
  const [activeMedicine, setActiveMedicine] = useState<Medicine | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  const isPrivilegedPreview =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'owner' && currentUser.pharmacyId === pharmacy.id);

  const pharmacist = useMemo(
    () => db.pharmacists.find((p) => p.pharmacyId === pharmacy.id),
    [db.pharmacists, pharmacy.id]
  );

  const storeMedicines = useMemo(
    () => db.medicines.filter((m) => m.pharmacyId === pharmacy.id),
    [db.medicines, pharmacy.id]
  );

  const featuredMedicines = useMemo(
    () => storeMedicines.filter((m) => m.isFeatured),
    [storeMedicines]
  );

  const inStockCount = useMemo(
    () => storeMedicines.filter((m) => m.stockStatus === 'in_stock').length,
    [storeMedicines]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    storeMedicines.forEach((m) => counts.set(m.category, (counts.get(m.category) ?? 0) + 1));
    return counts;
  }, [storeMedicines]);

  const categories = useMemo(
    () => ['All', ...Array.from(categoryCounts.keys()).sort()],
    [categoryCounts]
  );

  const filteredMedicines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return storeMedicines.filter((m) => {
      if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
      if (stockFilter === 'in_stock' && m.stockStatus === 'out_of_stock') return false;
      if (rxFilter === 'otc' && m.prescriptionRequired) return false;
      if (rxFilter === 'rx' && !m.prescriptionRequired) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [storeMedicines, selectedCategory, stockFilter, rxFilter, query]);

  const activeOffers = useMemo(
    () => pharmacy.offers.filter((o) => o.active),
    [pharmacy.offers]
  );

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${pharmacy.name}, ${pharmacy.address}, ${pharmacy.area}, ${pharmacy.city} ${pharmacy.pinCode}`
  )}`;

  const setQuery = (val: string) => {
    setQueryState(val);
    if (val.trim().length === 3 && pharmacy.verificationStatus === 'approved') {
      trackStorefrontEvent(pharmacy.id, 'search');
    }
  };

  return {
    pharmacy,
    pharmacist,
    storeMedicines,
    featuredMedicines,
    filteredMedicines,
    categories,
    categoryCounts,
    inStockCount,
    activeOffers,
    directionsUrl,
    query,
    setQuery,
    selectedCategory,
    setSelectedCategory,
    stockFilter,
    setStockFilter,
    rxFilter,
    setRxFilter,
    activeMedicine,
    setActiveMedicine,
    qrOpen,
    setQrOpen,
    effectivePlan: previewPlan ?? pharmacy.planId,
    previewPlan,
    setPreviewPlan,
    isPrivilegedPreview,
    trackCall: () => trackStorefrontEvent(pharmacy.id, 'call'),
    trackWhatsapp: () => trackStorefrontEvent(pharmacy.id, 'whatsapp'),
  };
}

import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Copy,
  CreditCard,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  LayoutDashboard,
  Lock,
  Palette,
  Pill,
  Plus,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPlan, SUBSCRIPTION_PLANS } from '../data/plans';
import { STOREFRONT_THEMES } from '../lib/themeEngine';
import {
  getPharmacyPreviewPath,
  getPharmacyQrTargetUrl,
  isLocalEnvironment,
} from '../lib/tenant';
import { downloadTextFile, formatCurrencyINR, formatRelativeTime } from '../lib/utils';
import { PlanBadge, RxBadge, StockBadge, VerificationStatusBadge } from '../components/ui/Badges';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ProCustomizerPanel } from '../components/dashboard/ProCustomizerPanel';
import { BillingCycle, Medicine, PharmacyOffer, PlanId, StaffRole } from '../types';

type OwnerTab = 'overview' | 'inventory' | 'profile' | 'design' | 'subscription' | 'qr' | 'staff' | 'analytics';

interface MedicineFormValues {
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
  prescriptionRequired: boolean;
  isFeatured: boolean;
}

export const OwnerDashboardPage: React.FC = () => {
  const {
    db,
    currentUser,
    upsertMedicine,
    bulkAddMedicines,
    deleteMedicine,
    updatePharmacyProfile,
    changePharmacyPlan,
    addStaffMember,
    removeStaffMember,
    notify,
  } = useApp();

  const [tab, setTab] = useState<OwnerTab>('overview');
  const [medSearch, setMedSearch] = useState('');
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [deletingMedId, setDeletingMedId] = useState<string | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkPreview, setBulkPreview] = useState<
    Array<Omit<Medicine, 'id' | 'pharmacyId' | 'stockStatus' | 'lastUpdated'>>
  >([]);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferSubtitle, setNewOfferSubtitle] = useState('');
  const [newOfferBadge, setNewOfferBadge] = useState('STORE OFFER');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('pharmacist');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrMode, setQrMode] = useState<'local' | 'production'>(() =>
    isLocalEnvironment() ? 'local' : 'production'
  );
  const [qrCustomOrigin, setQrCustomOrigin] = useState('');
  const qrCanvasWrapRef = useRef<HTMLDivElement>(null);

  const pharmacy = useMemo(() => {
    if (!currentUser) return null;
    if (currentUser.role === 'admin') return db.pharmacies[0] ?? null;
    return db.pharmacies.find((p) => p.id === currentUser.pharmacyId) ?? null;
  }, [db.pharmacies, currentUser]);

  const {
    register: regMed,
    handleSubmit: handleMedSubmit,
    reset: resetMedForm,
    formState: { errors: medErrors },
  } = useForm<MedicineFormValues>();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!pharmacy) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Pharmacy Associated</h1>
        <p className="mt-2 text-sm text-slate-600">
          This account does not have an assigned pharmacy record.
        </p>
        <Link
          to="/register"
          className="mt-4 inline-flex rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Register a Pharmacy
        </Link>
      </div>
    );
  }

  const plan = getPlan(pharmacy.planId);
  const caps = plan.capabilities;
  const pharmacist = db.pharmacists.find((p) => p.pharmacyId === pharmacy.id);
  const licence = db.licences.find((l) => l.pharmacyId === pharmacy.id);
  const qrRecord = db.qrCodes.find((q) => q.pharmacyId === pharmacy.id);
  const subscription = db.subscriptions.find((s) => s.pharmacyId === pharmacy.id);
  const storeMedicines = db.medicines.filter((m) => m.pharmacyId === pharmacy.id);
  const lowStockMeds = storeMedicines.filter(
    (m) => m.stockStatus === 'low_stock' || m.stockStatus === 'out_of_stock'
  );
  const storeStaff = db.staff.filter((s) => s.pharmacyId === pharmacy.id);

  const filteredMedicines = storeMedicines.filter((m) => {
    if (!medSearch.trim()) return true;
    const q = medSearch.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  });

  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    storeMedicines.forEach((m) => map.set(m.category, (map.get(m.category) ?? 0) + 1));
    return Array.from(map.entries()).map(([name, count]) => ({
      name: name.length > 14 ? `${name.slice(0, 14)}…` : name,
      count,
    }));
  }, [storeMedicines]);

  const stockPieData = [
    { name: 'In Stock', value: storeMedicines.filter((m) => m.stockStatus === 'in_stock').length, color: '#10b981' },
    { name: 'Low Stock', value: storeMedicines.filter((m) => m.stockStatus === 'low_stock').length, color: '#f59e0b' },
    { name: 'Out of Stock', value: storeMedicines.filter((m) => m.stockStatus === 'out_of_stock').length, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const openAddMedicine = () => {
    setEditingMed(null);
    resetMedForm({
      name: '',
      brand: '',
      genericName: '',
      category: db.categories[0]?.name ?? 'Fever & Pain Relief',
      strength: '',
      dosageForm: 'Tablet',
      packSize: 'Strip of 10',
      description: '',
      price: 50,
      stockQuantity: 25,
      lowStockThreshold: 10,
      prescriptionRequired: false,
      isFeatured: false,
    });
    setMedModalOpen(true);
  };

  const openEditMedicine = (med: Medicine) => {
    setEditingMed(med);
    resetMedForm({
      name: med.name,
      brand: med.brand,
      genericName: med.genericName,
      category: med.category,
      strength: med.strength,
      dosageForm: med.dosageForm,
      packSize: med.packSize,
      description: med.description,
      price: med.price,
      stockQuantity: med.stockQuantity,
      lowStockThreshold: med.lowStockThreshold,
      prescriptionRequired: med.prescriptionRequired,
      isFeatured: med.isFeatured,
    });
    setMedModalOpen(true);
  };

  const onSaveMedicine = (data: MedicineFormValues) => {
    upsertMedicine(pharmacy.id, {
      id: editingMed?.id,
      name: data.name,
      brand: data.brand,
      genericName: data.genericName,
      category: data.category,
      strength: data.strength,
      dosageForm: data.dosageForm,
      packSize: data.packSize,
      description: data.description,
      price: Number(data.price),
      stockQuantity: Number(data.stockQuantity),
      lowStockThreshold: Number(data.lowStockThreshold),
      prescriptionRequired: Boolean(data.prescriptionRequired),
      isFeatured: Boolean(data.isFeatured),
    });
    setMedModalOpen(false);
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      'name,brand,genericName,category,strength,dosageForm,packSize,price,stockQuantity,lowStockThreshold,prescriptionRequired,description',
      'Calpol 500,GSK,Paracetamol,Fever & Pain Relief,500 mg,Tablet,Strip of 15,28,60,15,false,Fever and mild pain reliever',
      'Omez 20,Dr. Reddy\'s,Omeprazole,Gastro & Acidity,20 mg,Capsule,Strip of 20,62,40,10,true,Acid reflux and gastritis relief',
    ].join('\n');
    downloadTextFile('mediconnect-bulk-template.csv', sample);
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result);
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        notify('error', 'Empty CSV', 'Include a header row and at least one medicine row.');
        return;
      }
      const parsed = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        return {
          name: cols[0] || 'Unnamed Medicine',
          brand: cols[1] || 'Generic',
          genericName: cols[2] || 'N/A',
          category: cols[3] || 'First Aid & OTC',
          strength: cols[4] || 'Standard',
          dosageForm: cols[5] || 'Tablet',
          packSize: cols[6] || 'Strip of 10',
          price: Number(cols[7]) || 0,
          stockQuantity: Number(cols[8]) || 0,
          lowStockThreshold: Number(cols[9]) || 10,
          prescriptionRequired: String(cols[10]).toLowerCase() === 'true',
          isFeatured: false,
          description: cols[11] || 'Imported via Pro Bulk CSV Upload.',
        };
      });
      setBulkPreview(parsed);
    };
    reader.readAsText(file);
  };

  const handleExportInventoryCsv = () => {
    const header = 'Name,Brand,Generic,Category,Strength,Price INR,Stock Qty,Status,Rx Required,Last Updated';
    const rows = storeMedicines.map((m) =>
      [
        `"${m.name}"`,
        `"${m.brand}"`,
        `"${m.genericName}"`,
        `"${m.category}"`,
        `"${m.strength}"`,
        m.price,
        m.stockQuantity,
        m.stockStatus,
        m.prescriptionRequired,
        m.lastUpdated,
      ].join(',')
    );
    downloadTextFile(`${pharmacy.slug}-inventory-report.csv`, [header, ...rows].join('\n'));
    notify('success', 'Inventory CSV exported');
  };

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferTitle.trim()) return;
    if (pharmacy.offers.length >= plan.limits.maxOffers) {
      notify('error', 'Offer limit reached', `Your ${plan.name} plan allows up to ${plan.limits.maxOffers} offers.`);
      return;
    }
    const nextOffers: PharmacyOffer[] = [
      ...pharmacy.offers,
      {
        id: `off_${Date.now()}`,
        title: newOfferTitle.trim(),
        subtitle: newOfferSubtitle.trim() || 'Visit our pharmacy counter for details.',
        badge: newOfferBadge.trim() || 'OFFER',
        active: true,
      },
    ];
    updatePharmacyProfile(pharmacy.id, { offers: nextOffers });
    setNewOfferTitle('');
    setNewOfferSubtitle('');
  };

  const handleRemoveOffer = (offerId: string) => {
    updatePharmacyProfile(pharmacy.id, {
      offers: pharmacy.offers.filter((o) => o.id !== offerId),
    });
  };

  const handleCopyQrUrl = async () => {
    const targetUrl = getPharmacyQrTargetUrl(pharmacy.slug, qrMode, qrCustomOrigin);
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedUrl(true);
      notify('success', 'Storefront URL copied', targetUrl);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      notify('info', 'Copy URL', targetUrl);
    }
  };

  const handleDownloadQrPng = () => {
    const canvas = qrCanvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${pharmacy.slug}-mediconnect-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify('success', 'QR code PNG downloaded');
  };

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    addStaffMember(pharmacy.id, staffName, staffEmail, staffRole);
    setStaffName('');
    setStaffEmail('');
  };

  const TABS: Array<{ id: OwnerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inventory', label: 'Medicines', icon: Pill },
    { id: 'profile', label: 'Store Profile', icon: Store },
    { id: 'design', label: 'Storefront Design', icon: Palette },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'qr', label: 'QR Code', icon: QrCode },
    { id: 'staff', label: 'Staff', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const qrTargetUrl = getPharmacyQrTargetUrl(pharmacy.slug, qrMode, qrCustomOrigin);
  const previewPath = getPharmacyPreviewPath(pharmacy.slug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-sm"
            style={{ backgroundColor: pharmacy.logoColor }}
          >
            {pharmacy.logoInitials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                {pharmacy.name}
              </h1>
              <VerificationStatusBadge status={pharmacy.verificationStatus} />
              <PlanBadge planId={pharmacy.planId} />
            </div>
            <p className="mt-1 text-xs font-mono text-slate-500 truncate">
              {pharmacy.subdomain} &middot; Tenant ID: {pharmacy.id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to={previewPath}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <Eye className="h-4 w-4" /> Preview Storefront
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Verification Status Callouts */}
      {pharmacy.verificationStatus === 'pending' && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Pending Manual Verification:</strong> Your pharmacy is hidden from public
            discovery and QR access until an admin reviews your drug licence ({licence?.drugLicenceNumber})
            and pharmacist registration. You may prepare your inventory now.
          </div>
        </div>
      )}

      {pharmacy.verificationStatus === 'rejected' && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-950">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong>Application Rejected:</strong>{' '}
            {pharmacy.rejectionReason || 'Please contact MediConnect support to re-submit valid documents.'}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-6 flex overflow-x-auto gap-1.5 pb-1">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {t.id === 'inventory' && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {storeMedicines.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============================ OVERVIEW ============================ */}
      {tab === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Listed Medicines', value: storeMedicines.length, sub: `Limit: ${plan.limits.maxMedicines === 'unlimited' ? 'Unlimited' : plan.limits.maxMedicines}` },
              { label: 'Low / Out of Stock', value: lowStockMeds.length, sub: lowStockMeds.length > 0 ? 'Needs restock review' : 'Healthy inventory', alert: lowStockMeds.length > 0 },
              { label: 'Monthly Store Views', value: caps.basicAnalytics ? pharmacy.analytics.monthlyViews.toLocaleString('en-IN') : '—', sub: caps.basicAnalytics ? 'Demo metric' : 'Premium / Pro feature' },
              { label: 'Permanent QR Scans', value: qrRecord?.scans ?? pharmacy.analytics.qrScans, sub: 'Cumulative scans' },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                <p className={`mt-2 text-2xl sm:text-3xl font-extrabold ${kpi.alert ? 'text-amber-600' : 'text-slate-900'}`}>
                  {kpi.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">Weekly Storefront Traffic</h2>
                  <p className="text-xs text-slate-500">Views, medicine searches, and QR scans</p>
                </div>
                <PlanBadge planId={pharmacy.planId} />
              </div>

              {caps.basicAnalytics ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pharmacy.analytics.dailyTraffic}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                      <Tooltip />
                      <Area type="monotone" dataKey="views" stroke="#0d9488" fill="#ccfbf1" strokeWidth={2} name="Store Views" />
                      <Area type="monotone" dataKey="searches" stroke="#6366f1" fill="#e0e7ff" strokeWidth={2} name="Searches" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                  <Lock className="h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm font-bold text-slate-800">Analytics Unlocked on Premium &amp; Pro</p>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm">
                    Upgrade your storefront plan to track visitor trends, medicine searches, and QR
                    engagement.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('subscription')}
                    className="mt-3 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Compare Plans
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Stock Alerts</h2>
                <button
                  type="button"
                  onClick={() => setTab('inventory')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Manage
                </button>
              </div>
              {lowStockMeds.length === 0 ? (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800">
                  All listed medicines are comfortably stocked.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {lowStockMeds.map((m) => (
                    <div key={m.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{m.name}</p>
                        <p className="text-[11px] text-slate-500">Qty: {m.stockQuantity} (Threshold: {m.lowStockThreshold})</p>
                      </div>
                      <StockBadge status={m.stockStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================ INVENTORY ============================ */}
      {tab === 'inventory' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search inventory by name, brand, or salt..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-teal-500 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {caps.bulkUpload ? (
                <button
                  type="button"
                  onClick={() => {
                    setBulkPreview([]);
                    setBulkModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 px-4 py-2.5 text-xs font-bold text-purple-800"
                >
                  <Upload className="h-4 w-4" /> Bulk CSV Upload
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTab('subscription')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-600"
                  title="Available on Pro plan"
                >
                  <Lock className="h-3.5 w-3.5" /> Bulk CSV (Pro)
                </button>
              )}
              {caps.exportReports && (
                <button
                  type="button"
                  onClick={handleExportInventoryCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              )}
              <button
                type="button"
                onClick={openAddMedicine}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Add Medicine
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-bold">Medicine</th>
                    <th className="py-3 px-4 font-bold">Category</th>
                    <th className="py-3 px-4 font-bold">Price</th>
                    <th className="py-3 px-4 font-bold">Stock</th>
                    <th className="py-3 px-4 font-bold">Rx</th>
                    <th className="py-3 px-4 font-bold">Updated</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMedicines.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                        No medicines found. Click &ldquo;Add Medicine&rdquo; to build your catalogue.
                      </td>
                    </tr>
                  ) : (
                    filteredMedicines.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900">{m.name}</p>
                            {m.isFeatured && (
                              <span className="rounded-full bg-purple-100 text-purple-800 px-1.5 py-0.5 text-[10px] font-bold">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {m.brand} &middot; {m.strength} &middot; {m.packSize}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">{m.category}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {formatCurrencyINR(m.price)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <StockBadge status={m.stockStatus} />
                            <span className="text-xs text-slate-500">({m.stockQuantity})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <RxBadge required={m.prescriptionRequired} />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatRelativeTime(m.lastUpdated)}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditMedicine(m)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMedId(m.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 ml-1"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================ PROFILE & OFFERS ============================ */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          <ProfileEditorForm
            pharmacy={pharmacy}
            onSave={(patch) => updatePharmacyProfile(pharmacy.id, patch)}
          />

          <div className="lg:col-span-5 space-y-6">
            {/* Promotional offers */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Promotional Banners</h3>
                  <p className="text-xs text-slate-500">
                    {caps.promotionalBanners
                      ? `Up to ${plan.limits.maxOffers} offers on ${plan.name} plan`
                      : 'Upgrade to Premium or Pro to display store offers'}
                  </p>
                </div>
              </div>

              {caps.promotionalBanners ? (
                <>
                  <div className="space-y-2.5">
                    {pharmacy.offers.map((offer) => (
                      <div key={offer.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-teal-700">{offer.badge}</span>
                          <p className="text-sm font-bold text-slate-900">{offer.title}</p>
                          <p className="text-xs text-slate-600">{offer.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveOffer(offer.id)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {pharmacy.offers.length < plan.limits.maxOffers && (
                    <form onSubmit={handleAddOffer} className="space-y-2.5 pt-2 border-t border-slate-100">
                      <input
                        value={newOfferBadge}
                        onChange={(e) => setNewOfferBadge(e.target.value)}
                        placeholder="Badge (e.g. STORE OFFER)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none"
                      />
                      <input
                        value={newOfferTitle}
                        onChange={(e) => setNewOfferTitle(e.target.value)}
                        placeholder="Offer title"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
                      />
                      <input
                        value={newOfferSubtitle}
                        onChange={(e) => setNewOfferSubtitle(e.target.value)}
                        placeholder="Offer details"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 py-2 text-xs font-bold text-white"
                      >
                        Add Promotional Banner
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setTab('subscription')}
                  className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs text-slate-600 hover:border-teal-400"
                >
                  <Lock className="h-6 w-6 mx-auto text-slate-400 mb-1.5" />
                  <span className="font-bold text-slate-800 block">Unlock Store Offers</span>
                  Switch to Premium or Pro to add promotional banners.
                </button>
              )}
            </div>

            {/* Pharmacist read-only secure summary */}
            {pharmacist && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
                  <ShieldCheck className="h-4 w-4" /> Pharmacist on Record
                </div>
                <div className="flex items-center gap-3">
                  {pharmacist.photoUrl && (
                    <img
                      src={pharmacist.photoUrl}
                      alt={pharmacist.fullName}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-200"
                    />
                  )}
                  <div>
                    <p className="text-sm font-bold text-slate-900">{pharmacist.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {pharmacist.qualification} &middot; {pharmacist.registrationNumber}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  To protect verification integrity, changes to registered pharmacist or drug
                  licence records must go through admin re-verification.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================ STOREFRONT DESIGN (PRO) ============================ */}
      {tab === 'design' && (
        <ProCustomizerPanel
          pharmacy={pharmacy}
          hasProAccess={pharmacy.planId === 'pro'}
          onSaveConfig={(storefrontConfig) => updatePharmacyProfile(pharmacy.id, { storefrontConfig })}
          onGoToSubscription={() => setTab('subscription')}
        />
      )}

      {/* ============================ SUBSCRIPTION ============================ */}
      {tab === 'subscription' && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Current Storefront Subscription
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                <h2 className="text-2xl font-extrabold text-slate-900">{plan.name} Plan</h2>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                  {subscription?.status.replace('_', ' ') ?? 'Active'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Theme: <strong>{plan.themeLabel}</strong> &middot; Demo billing (no payment charged)
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  billingCycle === 'annual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Annual
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((p) => {
              const isCurrent = p.id === pharmacy.planId;
              const theme = STOREFRONT_THEMES[p.id];
              const price = billingCycle === 'monthly' ? p.priceMonthly : p.priceAnnual;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border-2 p-6 bg-white flex flex-col ${
                    isCurrent ? 'border-teal-600 shadow-elevated' : 'border-slate-200 shadow-card'
                  }`}
                >
                  <div className="flex gap-1.5 mb-3">
                    {theme.paletteSwatches.slice(0, 3).map((hex) => (
                      <span key={hex} className="h-3 flex-1 rounded-full" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-slate-900">{p.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-teal-100 text-teal-800 px-2.5 py-0.5 text-[11px] font-bold">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{theme.label}</p>
                  <p className="mt-4 text-3xl font-extrabold text-slate-900">
                    {formatCurrencyINR(price)}
                    <span className="text-xs font-medium text-slate-500">
                      /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                    </span>
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-700 flex-1">
                    {p.features.slice(0, 6).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => changePharmacyPlan(pharmacy.id, p.id as PlanId, billingCycle)}
                    className={`mt-6 w-full rounded-xl py-2.5 text-sm font-bold transition-colors ${
                      isCurrent
                        ? 'bg-slate-100 text-slate-400 cursor-default'
                        : p.id === 'pro'
                        ? 'bg-purple-700 hover:bg-purple-800 text-white'
                        : p.id === 'premium'
                        ? 'bg-teal-700 hover:bg-teal-800 text-white'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    }`}
                  >
                    {isCurrent ? 'Active Theme' : `Switch to ${p.name} (Instant Demo)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================ QR CODE STUDIO ============================ */}
      {tab === 'qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-card flex flex-col items-center text-center">
            <div ref={qrCanvasWrapRef} className="rounded-2xl border-2 border-slate-100 bg-white p-5 shadow-soft">
              <QRCodeCanvas
                value={qrTargetUrl}
                size={230}
                level="H"
                fgColor={
                  pharmacy.planId === 'pro'
                    ? '#3b0764'
                    : pharmacy.planId === 'premium'
                    ? '#0f766e'
                    : '#14532d'
                }
                includeMargin
              />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">{pharmacy.name}</h3>
            <p className="mt-1 font-mono text-xs text-teal-700 bg-teal-50 border border-teal-100 rounded-full px-3 py-1">
              {pharmacy.subdomain}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Total QR Scans Recorded: <strong className="text-slate-900">{qrRecord?.scans ?? 0}</strong>
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Permanent Storefront QR Code</h2>
              <p className="mt-1 text-sm text-slate-600">
                Print this QR code for your billing counter, prescriptions bags, or storefront glass.
                It always points to your permanent subdomain once deployed.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setQrMode('local')}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                    qrMode === 'local' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Local Test URL
                </button>
                <button
                  type="button"
                  onClick={() => setQrMode('production')}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                    qrMode === 'production' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Production Subdomain
                </button>
              </div>
              {qrMode === 'local' && (
                <input
                  type="text"
                  value={qrCustomOrigin}
                  onChange={(e) => setQrCustomOrigin(e.target.value)}
                  placeholder="Phone LAN URL (e.g. http://192.168.1.5:5173)"
                  className="flex-1 min-w-[220px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono outline-none focus:bg-white focus:border-teal-500"
                />
              )}
            </div>

            {qrMode === 'production' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <strong>Why wouldn&apos;t this open yet?</strong> <code>{pharmacy.subdomain}</code>{' '}
                requires deploying the app with wildcard DNS (<code>*.mediconnect.in</code>). Switch
                to <strong>Local Test URL</strong> for local/Wi-Fi testing.
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between gap-2">
              <code className="text-xs sm:text-sm font-mono text-slate-800 truncate">{qrTargetUrl}</code>
              <button
                type="button"
                onClick={handleCopyQrUrl}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handleDownloadQrPng}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 py-3 px-4 text-sm font-bold text-white"
              >
                <Download className="h-4 w-4" /> Download PNG
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: pharmacy.name, url: qrTargetUrl });
                      return;
                    } catch {
                      // fallback
                    }
                  }
                  handleCopyQrUrl();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-3 px-4 text-sm font-semibold text-slate-700"
              >
                <Share2 className="h-4 w-4" /> Share Link
              </button>
              <Link
                to={previewPath}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-3 px-4 text-sm font-semibold text-slate-700"
              >
                <ExternalLink className="h-4 w-4" /> Open Store
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ============================ STAFF ACCOUNTS ============================ */}
      {tab === 'staff' && (
        <div className="space-y-5 animate-fade-in">
          {!caps.staffAccounts ? (
            <div className="rounded-2xl border border-dashed border-purple-300 bg-purple-50/50 p-12 text-center">
              <Sparkles className="h-10 w-10 text-purple-600 mx-auto" />
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                Multi-Staff Access is a Pro Feature
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                Upgrade to the Pro plan to invite up to 10 pharmacists, inventory managers, and
                counter staff with role assignments.
              </p>
              <button
                type="button"
                onClick={() => setTab('subscription')}
                className="mt-5 rounded-xl bg-purple-700 hover:bg-purple-800 px-5 py-2.5 text-sm font-bold text-white"
              >
                View Pro Plan
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-extrabold text-slate-900 mb-3">Invite Staff Member</h3>
                <form onSubmit={handleInviteStaff} className="space-y-3">
                  <input
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none"
                  />
                  <input
                    required
                    type="email"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="staff@pharmacy.in"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none"
                  />
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as StaffRole)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none"
                  >
                    <option value="pharmacist">Registered Pharmacist</option>
                    <option value="inventory_manager">Inventory Manager</option>
                    <option value="cashier">Counter Staff</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-purple-700 hover:bg-purple-800 py-2.5 text-sm font-bold text-white"
                  >
                    Send Staff Invite (Demo)
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-extrabold text-slate-900 mb-3">
                  Team Members ({storeStaff.length} / {plan.limits.maxStaff})
                </h3>
                {storeStaff.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">No staff invited yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {storeStaff.map((st) => (
                      <div key={st.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{st.name}</p>
                          <p className="text-xs text-slate-500">{st.email} &middot; {st.role.replace('_', ' ')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                            {st.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeStaffMember(pharmacy.id, st.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================ ANALYTICS ============================ */}
      {tab === 'analytics' && (
        <div className="space-y-6 animate-fade-in">
          {!caps.basicAnalytics ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <BarChart3 className="h-10 w-10 text-slate-300 mx-auto" />
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                Storefront Analytics Requires Premium or Pro
              </h3>
              <button
                type="button"
                onClick={() => setTab('subscription')}
                className="mt-4 rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-bold text-white"
              >
                Upgrade Plan
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-extrabold text-slate-900 mb-4">Catalogue by Category</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <h3 className="text-base font-extrabold text-slate-900 mb-4">Inventory Health</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stockPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={88}
                        label
                      >
                        {stockPieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Medicine Modal */}
      <Modal
        open={medModalOpen}
        onClose={() => setMedModalOpen(false)}
        title={editingMed ? 'Edit Medicine' : 'Add Medicine to Catalogue'}
        subtitle="Changes reflect immediately on your storefront and central search (if verified)"
        maxWidth="lg"
      >
        <form onSubmit={handleMedSubmit(onSaveMedicine)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Medicine Name *</label>
              <input
                {...regMed('name', { required: 'Required' })}
                placeholder="e.g. Dolo 650"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:bg-white focus:border-teal-500"
              />
              {medErrors.name && <p className="text-[11px] text-rose-600 mt-0.5">{medErrors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
              <input
                {...regMed('brand', { required: 'Required' })}
                placeholder="e.g. Micro Labs"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:bg-white focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Generic Salt *</label>
              <input
                {...regMed('genericName', { required: 'Required' })}
                placeholder="e.g. Paracetamol"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:bg-white focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                {...regMed('category')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              >
                {db.categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Strength *</label>
              <input
                {...regMed('strength', { required: true })}
                placeholder="e.g. 650 mg"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dosage Form</label>
              <input
                {...regMed('dosageForm')}
                placeholder="Tablet / Syrup / Capsule"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pack Size</label>
              <input
                {...regMed('packSize')}
                placeholder="Strip of 15"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (INR) *</label>
              <input
                type="number"
                step="0.01"
                min={0}
                {...regMed('price', { required: true })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stock Quantity *</label>
              <input
                type="number"
                min={0}
                {...regMed('stockQuantity', { required: true })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Low-Stock Threshold</label>
              <input
                type="number"
                min={1}
                {...regMed('lowStockThreshold')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                {...regMed('description')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none resize-none"
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" {...regMed('prescriptionRequired')} className="accent-rose-600" />
                Prescription Required (Rx)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" {...regMed('isFeatured')} className="accent-teal-700" />
                Highlight as Featured Medicine
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMedModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2 text-sm font-bold text-white"
            >
              {editingMed ? 'Save Changes' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Modal */}
      <Modal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title="Bulk CSV Medicine Upload (Pro)"
        subtitle="Download our template, fill your rows, preview, and import in one click."
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> Download Sample CSV
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 px-4 py-2 text-xs font-bold text-white cursor-pointer">
              <Upload className="h-4 w-4" /> Choose CSV File
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvFile} />
            </label>
          </div>

          {bulkPreview.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-700">
                Previewing {bulkPreview.length} rows ready for import:
              </p>
              <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {bulkPreview.map((row, idx) => (
                  <div key={idx} className="px-3 py-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      {row.name} ({row.strength}) — {row.brand}
                    </span>
                    <span className="text-slate-600">
                      {formatCurrencyINR(row.price)} &middot; Qty {row.stockQuantity}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  bulkAddMedicines(pharmacy.id, bulkPreview);
                  setBulkModalOpen(false);
                }}
                className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 py-2.5 text-sm font-bold text-white"
              >
                Import {bulkPreview.length} Medicines
              </button>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingMedId)}
        onClose={() => setDeletingMedId(null)}
        onConfirm={() => deletingMedId && deleteMedicine(pharmacy.id, deletingMedId)}
        title="Remove Medicine?"
        description="This medicine will be removed from your pharmacy catalogue and public storefront."
        confirmLabel="Remove"
      />
    </div>
  );
};

/* Separated inline form so local state resets cleanly */
const ProfileEditorForm: React.FC<{
  pharmacy: {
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
  };
  onSave: (patch: Partial<ProfileEditorFormProps['pharmacy']>) => void;
}> = ({ pharmacy, onSave }) => {
  const { register, handleSubmit } = useForm({ defaultValues: pharmacy });
  return (
    <form
      onSubmit={handleSubmit((values) => onSave(values))}
      className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4"
    >
      <h3 className="text-base font-extrabold text-slate-900">Pharmacy Profile &amp; Contact</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Storefront Name</label>
          <input {...register('name')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:bg-white focus:border-teal-500" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
          <input {...register('tagline')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:bg-white focus:border-teal-500" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">About Pharmacy</label>
          <textarea rows={3} {...register('description')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none resize-none focus:bg-white focus:border-teal-500" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
          <input {...register('address')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
          <input {...register('area')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
          <input {...register('city')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
          <input {...register('phone')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp</label>
          <input {...register('whatsapp')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Opening Hours</label>
          <input {...register('openingHours')} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none" />
        </div>
      </div>
      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          className="rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-bold text-white"
        >
          Save Profile Changes
        </button>
      </div>
    </form>
  );
};

type ProfileEditorFormProps = {
  pharmacy: {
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
  };
};

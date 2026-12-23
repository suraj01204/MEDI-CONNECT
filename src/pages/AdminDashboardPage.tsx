import React, { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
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
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  History,
  Lock,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPlan } from '../data/plans';
import { getPharmacyPreviewPath } from '../lib/tenant';
import { formatCurrencyINR, formatDateTime } from '../lib/utils';
import { PlanBadge, VerificationStatusBadge } from '../components/ui/Badges';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Pharmacy, VerificationStatus } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const { db, currentUser, setVerificationStatus, resetDemoData } = useApp();

  const [tab, setTab] = useState<'pharmacies' | 'audit'>('pharmacies');
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all');
  const [planFilter, setPlanFilter] = useState<'all' | 'basic' | 'premium' | 'pro'>('all');
  const [search, setSearch] = useState('');
  const [reviewPharmacyId, setReviewPharmacyId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  if (!currentUser) return <Navigate to="/login" replace />;

  if (currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <Lock className="h-12 w-12 text-rose-500 mx-auto" />
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">Admin Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600">
          This verification dashboard is protected strictly for MediConnect platform administrators.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-flex rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Switch to Demo Admin
        </Link>
      </div>
    );
  }

  const approvedCount = db.pharmacies.filter((p) => p.verificationStatus === 'approved').length;
  const pendingCount = db.pharmacies.filter((p) => p.verificationStatus === 'pending').length;
  const rejectedCount = db.pharmacies.filter((p) => p.verificationStatus === 'rejected').length;
  const suspendedCount = db.pharmacies.filter((p) => p.verificationStatus === 'suspended').length;

  const estimatedMrr = db.pharmacies
    .filter((p) => p.verificationStatus === 'approved')
    .reduce((acc, p) => acc + getPlan(p.planId).priceMonthly, 0);

  const planChartData = [
    { name: 'Basic', count: db.pharmacies.filter((p) => p.planId === 'basic').length, color: '#16a34a' },
    { name: 'Premium', count: db.pharmacies.filter((p) => p.planId === 'premium').length, color: '#0d9488' },
    { name: 'Pro', count: db.pharmacies.filter((p) => p.planId === 'pro').length, color: '#6d28d9' },
  ];

  const statusChartData = [
    { name: 'Approved', value: approvedCount, color: '#10b981' },
    { name: 'Pending', value: pendingCount, color: '#f59e0b' },
    { name: 'Rejected', value: rejectedCount, color: '#ef4444' },
    { name: 'Suspended', value: suspendedCount, color: '#64748b' },
  ].filter((d) => d.value > 0);

  const filteredPharmacies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.pharmacies.filter((p) => {
      if (statusFilter !== 'all' && p.verificationStatus !== statusFilter) return false;
      if (planFilter !== 'all' && p.planId !== planFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.subdomain.toLowerCase().includes(q) ||
        p.pinCode.includes(q)
      );
    });
  }, [db.pharmacies, statusFilter, planFilter, search]);

  const reviewPharmacy: Pharmacy | undefined = db.pharmacies.find((p) => p.id === reviewPharmacyId);
  const reviewLicence = db.licences.find((l) => l.pharmacyId === reviewPharmacyId);
  const reviewPharmacist = db.pharmacists.find((p) => p.pharmacyId === reviewPharmacyId);
  const reviewLogs = db.auditLogs.filter((l) => l.pharmacyId === reviewPharmacyId);

  const openReview = (p: Pharmacy) => {
    setReviewPharmacyId(p.id);
    setRejectReason(p.rejectionReason ?? '');
    setShowRejectBox(false);
  };

  const handleApprove = () => {
    if (!reviewPharmacy) return;
    setVerificationStatus(
      reviewPharmacy.id,
      'approved',
      'Drug licence & registered pharmacist credentials verified by platform admin.'
    );
    setReviewPharmacyId(null);
  };

  const handleReject = () => {
    if (!reviewPharmacy || !rejectReason.trim()) return;
    setVerificationStatus(reviewPharmacy.id, 'rejected', rejectReason.trim());
    setReviewPharmacyId(null);
    setShowRejectBox(false);
  };

  const handleSuspend = () => {
    if (!reviewPharmacy) return;
    setVerificationStatus(
      reviewPharmacy.id,
      'suspended',
      'Temporarily suspended pending compliance review.'
    );
    setReviewPharmacyId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Protected Admin Console
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            MediConnect Verification &amp; Platform Admin
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Review drug licences, verify pharmacists, manage accounts, and audit platform activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Pharmacies', value: db.pharmacies.length, accent: 'text-slate-900' },
          { label: 'Pending Review', value: pendingCount, accent: 'text-amber-600' },
          { label: 'Approved Live', value: approvedCount, accent: 'text-emerald-600' },
          { label: 'Rejected / Susp.', value: rejectedCount + suspendedCount, accent: 'text-rose-600' },
          { label: 'Est. Monthly MRR', value: formatCurrencyINR(estimatedMrr), accent: 'text-teal-700' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
            <p className={`mt-1.5 text-2xl font-extrabold ${kpi.accent}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-sm font-extrabold text-slate-900 mb-4">
            Registered Pharmacies by Plan Tier
          </h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {planChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="text-sm font-extrabold text-slate-900 mb-4">Verification Breakdown</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={78} label>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('pharmacies')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === 'pharmacies'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          <ShieldCheck className="h-4 w-4" /> Pharmacies &amp; Applications
          {pendingCount > 0 && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              {pendingCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
            tab === 'audit'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          <History className="h-4 w-4" /> Verification Audit Log ({db.auditLogs.length})
        </button>
      </div>

      {tab === 'pharmacies' ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
          {/* Filters */}
          <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    statusFilter === st
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search pharmacy or city..."
                  className="rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs outline-none focus:bg-white focus:border-teal-500"
                />
              </div>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as 'all' | 'basic' | 'premium' | 'pro')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none"
              >
                <option value="all">All Plans</option>
                <option value="basic">Basic</option>
                <option value="premium">Premium</option>
                <option value="pro">Pro</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-bold">Pharmacy</th>
                  <th className="py-3 px-4 font-bold">Location</th>
                  <th className="py-3 px-4 font-bold">Plan</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Submitted</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPharmacies.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-xs font-mono text-slate-500">{p.subdomain}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {p.area}, {p.city} ({p.pinCode})
                    </td>
                    <td className="py-3.5 px-4">
                      <PlanBadge planId={p.planId} />
                    </td>
                    <td className="py-3.5 px-4">
                      <VerificationStatusBadge status={p.verificationStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(p.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={getPharmacyPreviewPath(p.slug)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3 w-3" /> Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => openReview(p)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white ${
                          p.verificationStatus === 'pending'
                            ? 'bg-amber-600 hover:bg-amber-700'
                            : 'bg-slate-800 hover:bg-slate-900'
                        }`}
                      >
                        <FileText className="h-3 w-3" />
                        {p.verificationStatus === 'pending' ? 'Verify Now' : 'Review'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-bold">Timestamp</th>
                  <th className="py-3 px-4 font-bold">Pharmacy</th>
                  <th className="py-3 px-4 font-bold">Action</th>
                  <th className="py-3 px-4 font-bold">Performed By</th>
                  <th className="py-3 px-4 font-bold">Details / Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {db.auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{log.pharmacyName}</td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 font-bold uppercase text-[10px] text-slate-700">
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{log.performedBy}</td>
                    <td className="py-3 px-4 text-slate-600">{log.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Restricted Admin Verification Modal */}
      <Modal
        open={Boolean(reviewPharmacy)}
        onClose={() => setReviewPharmacyId(null)}
        title={reviewPharmacy ? `Verification Review: ${reviewPharmacy.name}` : ''}
        subtitle={reviewPharmacy ? `${reviewPharmacy.subdomain} · ${reviewPharmacy.city}, ${reviewPharmacy.state}` : ''}
        maxWidth="2xl"
      >
        {reviewPharmacy && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <VerificationStatusBadge status={reviewPharmacy.verificationStatus} />
                <PlanBadge planId={reviewPharmacy.planId} />
              </div>
              <span className="text-xs font-mono text-slate-500">ID: {reviewPharmacy.id}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                  Pharmacy &amp; Licence Details
                </p>
                <p><strong>Address:</strong> {reviewPharmacy.address}, {reviewPharmacy.area}, {reviewPharmacy.city} — {reviewPharmacy.pinCode}</p>
                <p><strong>Phone:</strong> {reviewPharmacy.phone}</p>
                <p><strong>Email:</strong> {reviewPharmacy.email}</p>
                <p><strong>Licence No.:</strong> <span className="font-mono font-bold text-teal-800">{reviewLicence?.drugLicenceNumber ?? '—'}</span></p>
                <p><strong>Licence Holder:</strong> {reviewLicence?.licenceHolderName ?? '—'}</p>
                <p><strong>Licence Type:</strong> {reviewLicence?.licenceType ?? '—'}</p>
                <p><strong>Valid Until:</strong> {reviewLicence?.validUntil ?? '—'}</p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Registered Pharmacist
                </p>
                {reviewPharmacist ? (
                  <div className="flex items-start gap-3">
                    {reviewPharmacist.photoUrl && (
                      <img
                        src={reviewPharmacist.photoUrl}
                        alt={reviewPharmacist.fullName}
                        className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900 text-sm">{reviewPharmacist.fullName}</p>
                      <p className="font-mono text-teal-800 font-semibold">{reviewPharmacist.registrationNumber}</p>
                      <p>{reviewPharmacist.qualification} &middot; {reviewPharmacist.experienceYears}y exp.</p>
                      <p className="text-slate-500">{reviewPharmacist.stateCouncil}</p>
                      <p className="text-slate-500">Doc: {reviewPharmacist.documentFileName}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500">No pharmacist record attached.</p>
                )}
              </div>
            </div>

            {/* Restricted Licence Document Preview */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-950 inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" /> Restricted Document Preview: {reviewLicence?.documentFileName}
                </span>
                <span className="text-[10px] font-bold uppercase text-amber-800">Admin Only</span>
              </div>
              {reviewLicence?.documentPreviewUrl ? (
                <img
                  src={reviewLicence.documentPreviewUrl}
                  alt="Submitted drug licence document preview"
                  className="w-full max-h-64 object-contain rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
                  File metadata uploaded ({reviewLicence?.documentFileName}). Binary scan previews
                  render via signed cloud storage URLs in production.
                </div>
              )}
            </div>

            {showRejectBox && (
              <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-4">
                <label className="block text-xs font-bold text-rose-900">
                  Rejection Reason (Required)
                </label>
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Specify why the application is rejected (e.g. expired licence, illegible certificate)..."
                  className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs outline-none resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRejectBox(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!rejectReason.trim()}
                    onClick={handleReject}
                    className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </div>
            )}

            {/* Admin Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <div className="flex flex-wrap gap-2">
                {reviewPharmacy.verificationStatus !== 'approved' && (
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve &amp; Publish Storefront
                  </button>
                )}
                {reviewPharmacy.verificationStatus !== 'rejected' && !showRejectBox && (
                  <button
                    type="button"
                    onClick={() => setShowRejectBox(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                )}
                {reviewPharmacy.verificationStatus === 'approved' && (
                  <button
                    type="button"
                    onClick={handleSuspend}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    <Clock className="h-4 w-4" /> Suspend Storefront
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReviewPharmacyId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
            </div>

            {reviewLogs.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Audit History ({reviewLogs.length})
                </p>
                <div className="space-y-1.5 max-h-32 overflow-y-auto text-[11px]">
                  {reviewLogs.map((l) => (
                    <div key={l.id} className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-1.5">
                      <span className="font-bold uppercase text-slate-700">{l.action}</span> &middot;{' '}
                      <span className="text-slate-600">{l.reason}</span>{' '}
                      <span className="text-slate-400">({formatDateTime(l.timestamp)})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetDemoData}
        title="Reset All Demo Data?"
        description="This restores the default seeded pharmacies, medicines, verification statuses, and signs you out."
        confirmLabel="Reset Data"
      />
    </div>
  );
};

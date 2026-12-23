import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Globe, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useStorefrontData } from '../components/storefront/useStorefrontData';
import { BasicStorefront } from '../components/storefront/BasicStorefront';
import { PremiumStorefront } from '../components/storefront/PremiumStorefront';
import { ProStorefront } from '../components/storefront/ProStorefront';
import { Pharmacy, PlanId } from '../types';

interface StorefrontPageProps {
  slugOverride?: string;
}

const ResolvedStorefrontDispatcher: React.FC<{
  pharmacy: Pharmacy;
  initialQuery: string;
}> = ({ pharmacy, initialQuery }) => {
  const [previewPlan, setPreviewPlan] = useState<PlanId | null>(null);

  useEffect(() => {
    setPreviewPlan(null);
  }, [pharmacy.slug]);

  const vm = useStorefrontData(pharmacy, initialQuery, previewPlan, setPreviewPlan);

  if (pharmacy.verificationStatus !== 'approved' && !vm.isPrivilegedPreview) {
    const isRejected = pharmacy.verificationStatus === 'rejected';
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-elevated space-y-4">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isRejected ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
            }`}
          >
            {isRejected ? <XCircle className="h-8 w-8" /> : <Clock className="h-8 w-8" />}
          </div>
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">
            Status: {pharmacy.verificationStatus}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Storefront Not Publicly Active
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>{pharmacy.name}</strong> ({pharmacy.subdomain}) is not currently verified on
            MediConnect. Public storefronts and QR access are activated only after manual drug
            licence &amp; pharmacist verification.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/pharmacies"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Find Verified Pharmacies
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Owner / Admin Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  switch (vm.effectivePlan) {
    case 'pro':
      return <ProStorefront vm={vm} />;
    case 'premium':
      return <PremiumStorefront vm={vm} />;
    case 'basic':
    default:
      return <BasicStorefront vm={vm} />;
  }
};

export const StorefrontPage: React.FC<StorefrontPageProps> = ({ slugOverride }) => {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const resolvedSlug = (slugOverride ?? params.slug ?? '').toLowerCase();

  const { db, trackStorefrontEvent } = useApp();

  const pharmacy = useMemo(
    () => db.pharmacies.find((p) => p.slug === resolvedSlug),
    [db.pharmacies, resolvedSlug]
  );

  useEffect(() => {
    if (pharmacy && pharmacy.verificationStatus === 'approved') {
      trackStorefrontEvent(pharmacy.id, 'view');
    }
    // Intentionally track once per storefront visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pharmacy?.id]);

  if (!pharmacy) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <Globe className="h-12 w-12 text-slate-300 mx-auto" />
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">Storefront Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            No pharmacy storefront matches <code className="font-mono">{resolvedSlug}</code>.
          </p>
          <Link
            to="/pharmacies"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Browse Verified Pharmacies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ResolvedStorefrontDispatcher
      pharmacy={pharmacy}
      initialQuery={searchParams.get('q') ?? ''}
    />
  );
};

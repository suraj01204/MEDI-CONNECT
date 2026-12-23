import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, MailCheck, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isValidVerificationToken } from '../services/verificationEmail';
import { getPharmacyPreviewPath } from '../lib/tenant';
import { PLATFORM_CONFIG } from '../config/platform';
import { PlanBadge, VerificationStatusBadge } from '../components/ui/Badges';

export const VerifyStorePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const pharmacyId = searchParams.get('pharmacyId') ?? '';
  const token = searchParams.get('token');

  const { db, verifyStoreWithEmailToken } = useApp();
  const [error, setError] = useState('');
  const [verifiedNow, setVerifiedNow] = useState(false);

  const pharmacy = useMemo(
    () => db.pharmacies.find((p) => p.id === pharmacyId),
    [db.pharmacies, pharmacyId]
  );
  const licence = useMemo(
    () => db.licences.find((l) => l.pharmacyId === pharmacyId),
    [db.licences, pharmacyId]
  );
  const pharmacist = useMemo(
    () => db.pharmacists.find((p) => p.pharmacyId === pharmacyId),
    [db.pharmacists, pharmacyId]
  );

  const tokenValid = pharmacy ? isValidVerificationToken(pharmacy.id, pharmacy.slug, token) : false;

  const handleConfirmVerify = () => {
    if (!pharmacy) return;
    setError('');
    try {
      verifyStoreWithEmailToken(pharmacy.id, token ?? '');
      setVerifiedNow(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify pharmacy.');
    }
  };

  if (!pharmacy || !tokenValid) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-card space-y-4">
          <XCircle className="h-12 w-12 text-rose-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-slate-900">
            Invalid or Expired Verification Link
          </h1>
          <p className="text-sm text-slate-600">
            This store verification link is invalid or the pharmacy record is not in this browser
            session.
          </p>
          <Link
            to="/admin"
            className="inline-flex rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-bold text-white"
          >
            Open Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isAlreadyApproved = pharmacy.verificationStatus === 'approved';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-elevated space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              {isAlreadyApproved || verifiedNow ? (
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              ) : (
                <MailCheck className="h-7 w-7" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Email Verification ({PLATFORM_CONFIG.verificationEmail})
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900">{pharmacy.name}</h1>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <VerificationStatusBadge status={pharmacy.verificationStatus} />
            <PlanBadge planId={pharmacy.planId} />
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-xs text-slate-700 space-y-2">
          <p>
            <strong>Subdomain:</strong>{' '}
            <code className="font-mono text-teal-800">{pharmacy.subdomain}</code>
          </p>
          <p>
            <strong>Address:</strong> {pharmacy.address}, {pharmacy.area}, {pharmacy.city},{' '}
            {pharmacy.state} — {pharmacy.pinCode}
          </p>
          <p>
            <strong>Phone / WhatsApp:</strong> {pharmacy.phone} / {pharmacy.whatsapp}
          </p>
          <p>
            <strong>Drug Licence:</strong>{' '}
            <span className="font-mono font-bold">{licence?.drugLicenceNumber ?? '—'}</span> (
            {licence?.licenceHolderName ?? '—'})
          </p>
          <p>
            <strong>Registered Pharmacist:</strong> {pharmacist?.fullName ?? '—'} (
            {pharmacist?.registrationNumber ?? '—'})
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        {isAlreadyApproved || verifiedNow ? (
          <div className="space-y-4 text-center pt-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 font-semibold">
              Store Verified! {pharmacy.name} is now live in public discovery and accessible at its
              storefront &amp; QR code.
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={getPharmacyPreviewPath(pharmacy.slug)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-6 py-3 text-sm font-bold text-white"
              >
                Open Live Storefront <ExternalLink className="h-4 w-4" />
              </Link>
              <Link
                to="/pharmacies"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-bold text-slate-800"
              >
                View Public Directory
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleConfirmVerify}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 py-3.5 text-sm font-extrabold text-white shadow-md transition-colors"
            >
              <ShieldCheck className="h-5 w-5" /> Verify &amp; Activate Store Now
            </button>
            <p className="text-[11px] text-center text-slate-500">
              Clicking Verify approves {pharmacy.name}, activates its subscription, and logs the
              approval in the verification audit trail.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

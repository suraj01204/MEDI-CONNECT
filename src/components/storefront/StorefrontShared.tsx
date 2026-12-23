import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Globe, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { buildTelLink, buildWhatsAppLink, formatCurrencyINR, formatRelativeTime } from '../../lib/utils';
import { RxBadge, StockBadge } from '../ui/Badges';
import { Modal } from '../ui/Modal';
import { QrCodeModal } from '../ui/QrCodeModal';
import { StorefrontViewModel } from './useStorefrontData';
import { PlanId } from '../../types';

export const TenantPreviewTopBar: React.FC<{ vm: StorefrontViewModel }> = ({ vm }) => {
  const { currentUser } = useApp();
  const { pharmacy, effectivePlan, setPreviewPlan, isPrivilegedPreview } = vm;

  return (
    <>
      <div className="bg-slate-950 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/pharmacies"
              className="inline-flex items-center gap-1 font-semibold text-teal-300 hover:text-teal-200 shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> MediConnect
            </Link>
            <span className="text-slate-600">|</span>
            <span className="font-mono text-slate-300 truncate flex items-center gap-1.5">
              <Globe className="h-3 w-3 text-emerald-400 shrink-0" />
              {pharmacy.subdomain}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 hidden sm:inline">Preview Plan:</span>
            {(['basic', 'premium', 'pro'] as PlanId[]).map((tid) => (
              <button
                key={tid}
                type="button"
                onClick={() => setPreviewPlan(tid === pharmacy.planId ? null : tid)}
                className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                  effectivePlan === tid
                    ? tid === 'pro'
                      ? 'bg-gradient-to-r from-purple-600 to-amber-500 text-white shadow-sm'
                      : tid === 'premium'
                      ? 'bg-gradient-to-r from-teal-500 to-sky-500 text-white shadow-sm'
                      : 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tid}
              </button>
            ))}
          </div>
        </div>
      </div>

      {pharmacy.verificationStatus !== 'approved' && isPrivilegedPreview && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-950 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              Private Preview Mode: This pharmacy is currently{' '}
              <strong className="uppercase">{pharmacy.verificationStatus}</strong> and is NOT
              visible to public visitors until approved by an admin.
            </span>
            <Link
              to={currentUser?.role === 'admin' ? '/admin' : '/dashboard'}
              className="font-bold underline"
            >
              Return to {currentUser?.role === 'admin' ? 'Admin Panel' : 'Owner Dashboard'}
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export const StorefrontSharedModals: React.FC<{
  vm: StorefrontViewModel;
  showWhatsapp?: boolean;
  primaryButtonClass?: string;
}> = ({
  vm,
  showWhatsapp = false,
  primaryButtonClass = 'bg-emerald-700 hover:bg-emerald-800 text-white',
}) => {
  const { pharmacy, activeMedicine, setActiveMedicine, qrOpen, setQrOpen, trackCall, trackWhatsapp } =
    vm;

  return (
    <>
      <Modal
        open={Boolean(activeMedicine)}
        onClose={() => setActiveMedicine(null)}
        title={activeMedicine?.name}
        subtitle={
          activeMedicine
            ? `${activeMedicine.brand} · ${activeMedicine.dosageForm} · ${activeMedicine.strength}`
            : undefined
        }
        maxWidth="md"
      >
        {activeMedicine && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StockBadge status={activeMedicine.stockStatus} />
                <RxBadge required={activeMedicine.prescriptionRequired} />
              </div>
              <p className="text-2xl font-extrabold text-slate-900">
                {formatCurrencyINR(activeMedicine.price)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 space-y-2">
              <p>
                <strong className="text-slate-900">Generic Composition:</strong>{' '}
                {activeMedicine.genericName}
              </p>
              <p>
                <strong className="text-slate-900">Category:</strong> {activeMedicine.category}
              </p>
              <p>
                <strong className="text-slate-900">Pack Size:</strong> {activeMedicine.packSize}
              </p>
              <p className="leading-relaxed pt-1">{activeMedicine.description}</p>
              <p className="text-xs text-slate-500 pt-1 inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Last updated by pharmacy:{' '}
                {formatRelativeTime(activeMedicine.lastUpdated)}
              </p>
            </div>

            {activeMedicine.prescriptionRequired && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 leading-relaxed">
                <strong>Prescription Required (Rx):</strong> This medicine is NOT sold online as an
                unrestricted consumer product. Present a valid prescription at{' '}
                <strong>{pharmacy.name}</strong> for dispensing by the registered pharmacist.
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={buildTelLink(pharmacy.phone)}
                onClick={trackCall}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-colors ${primaryButtonClass}`}
              >
                <Phone className="h-4 w-4" /> Call to Confirm Stock
              </a>
              {showWhatsapp && (
                <a
                  href={buildWhatsAppLink(
                    pharmacy.whatsapp,
                    `Hello ${pharmacy.name}, is "${activeMedicine.name} (${activeMedicine.strength})" currently available?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  onClick={trackWhatsapp}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Enquiry
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      <QrCodeModal pharmacy={pharmacy} open={qrOpen} onClose={() => setQrOpen(false)} />
    </>
  );
};

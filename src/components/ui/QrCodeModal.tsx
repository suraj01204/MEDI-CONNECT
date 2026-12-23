import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Check, Copy, Download, ExternalLink, QrCode, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Pharmacy } from '../../types';
import {
  getPharmacyPreviewPath,
  getPharmacyQrTargetUrl,
  isLocalEnvironment,
} from '../../lib/tenant';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';
import { VerifiedBadge } from './Badges';

interface QrCodeModalProps {
  pharmacy: Pharmacy | null;
  open: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ pharmacy, open, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [qrMode, setQrMode] = useState<'local' | 'production'>(() =>
    isLocalEnvironment() ? 'local' : 'production'
  );
  const [customOrigin, setCustomOrigin] = useState('');
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const { notify, trackQrScan } = useApp();

  if (!pharmacy) return null;

  const targetUrl = getPharmacyQrTargetUrl(pharmacy.slug, qrMode, customOrigin);
  const previewPath = getPharmacyPreviewPath(pharmacy.slug);
  const isLocalhostOrigin =
    qrMode === 'local' &&
    !customOrigin.trim() &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const qrColor =
    pharmacy.planId === 'pro'
      ? '#3b0764'
      : pharmacy.planId === 'premium'
      ? '#0f766e'
      : '#14532d';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      notify('success', 'Storefront URL copied', targetUrl);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('info', 'Copy URL', targetUrl);
    }
  };

  const handleDownload = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `${pharmacy.slug}-mediconnect-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify('success', 'QR code downloaded', `${pharmacy.slug}-mediconnect-qr.png`);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${pharmacy.name} — MediConnect`,
          text: `Visit ${pharmacy.name}'s digital storefront on MediConnect:`,
          url: targetUrl,
        });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    handleCopy();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pharmacy Storefront QR Code"
      subtitle="Permanent QR code linked to this pharmacy's subdomain"
      maxWidth="md"
    >
      <div className="flex flex-col items-center text-center">
        <div
          ref={canvasWrapRef}
          className="rounded-2xl border-2 border-slate-100 bg-white p-5 shadow-soft"
        >
          <QRCodeCanvas
            value={targetUrl}
            size={210}
            level="H"
            fgColor={qrColor}
            bgColor="#ffffff"
            includeMargin
          />
        </div>

        <div className="mt-4 flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <h4 className="text-lg font-bold text-slate-900">{pharmacy.name}</h4>
            {pharmacy.verificationStatus === 'approved' && <VerifiedBadge compact />}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setQrMode('local')}
              className={`rounded-lg px-3 py-1 font-semibold transition-colors ${
                qrMode === 'local' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Local Test URL
            </button>
            <button
              type="button"
              onClick={() => setQrMode('production')}
              className={`rounded-lg px-3 py-1 font-semibold transition-colors ${
                qrMode === 'production' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Production Subdomain
            </button>
          </div>

          <p className="font-mono text-[11px] font-medium text-teal-700 bg-teal-50 border border-teal-100 rounded-full px-3 py-1 break-all max-w-full">
            {targetUrl}
          </p>

          {qrMode === 'local' && isLocalhostOrigin && (
            <div className="w-full rounded-xl border border-sky-200 bg-sky-50 p-3 text-[11px] text-sky-900 text-left space-y-2">
              <p>
                <strong>Scanning from a phone?</strong> Phones cannot reach <code>localhost</code>.
                Enter your PC&apos;s Network URL below (shown in Vite terminal) on the same Wi-Fi:
              </p>
              <input
                type="text"
                value={customOrigin}
                onChange={(e) => setCustomOrigin(e.target.value)}
                placeholder="e.g. http://192.168.1.5:5173"
                className="w-full rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 outline-none focus:border-teal-500"
              />
            </div>
          )}

          {qrMode === 'production' && (
            <div className="w-full rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 text-left">
              <strong>Demo Domain Notice:</strong> <code>{pharmacy.subdomain}</code> will only
              resolve after deploying with wildcard DNS (<code>*.mediconnect.in</code>). Use{' '}
              <strong>Local Test URL</strong> to scan right now.
            </div>
          )}

          <p className="text-[11px] text-slate-500 max-w-xs">
            This QR code stays permanent when inventory, theme, or profile details are updated.
          </p>
        </div>

        {pharmacy.verificationStatus !== 'approved' && (
          <div className="mt-4 w-full rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 text-left">
            <strong>Note:</strong> This pharmacy is currently{' '}
            <span className="font-semibold uppercase">{pharmacy.verificationStatus}</span>. Public QR
            access activates only after admin approval.
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-2.5 w-full">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy URL'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>

        <Link
          to={previewPath}
          onClick={() => {
            trackQrScan(pharmacy.id);
            onClose();
          }}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <QrCode className="h-4 w-4" />
          Simulate QR Scan (Open Storefront)
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Modal>
  );
};

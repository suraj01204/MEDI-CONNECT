import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  Grid2x2,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPharmacyPreviewPath } from '../lib/tenant';
import { buildTelLink, buildWhatsAppLink, calculateDistanceKm } from '../lib/utils';
import { getPlan } from '../data/plans';
import { PlanBadge, VerifiedBadge } from '../components/ui/Badges';
import { PharmacyMap } from '../components/ui/PharmacyMap';
import { QrCodeModal } from '../components/ui/QrCodeModal';
import { Pharmacy } from '../types';

export const PharmaciesPage: React.FC = () => {
  const { publicPharmacies, db, notify, trackStorefrontEvent } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') ?? 'All');
  const [open24x7Only, setOpen24x7Only] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [qrPharmacy, setQrPharmacy] = useState<Pharmacy | null>(null);

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(publicPharmacies.map((p) => p.city))).sort()],
    [publicPharmacies]
  );

  const handleLocate = () => {
    if (!navigator.geolocation) {
      notify('error', 'Geolocation unsupported', 'Please search by city, area, or PIN code.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        notify('success', 'Location detected', 'Sorting approved pharmacies by approximate distance.');
      },
      () => {
        setLocating(false);
        notify('info', 'Location access declined', 'You can filter pharmacies by city, area, or PIN code.');
      },
      { timeout: 8000 }
    );
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publicPharmacies
      .filter((p) => {
        if (cityFilter !== 'All' && p.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
        if (open24x7Only && !p.isOpen24x7) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.pinCode.includes(q) ||
          p.address.toLowerCase().includes(q)
        );
      })
      .map((p) => ({
        pharmacy: p,
        distanceKm: userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, p.coordinates.lat, p.coordinates.lng)
          : null,
        medCount: db.medicines.filter((m) => m.pharmacyId === p.id).length,
      }));

    if (userLocation) {
      list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }
    return list;
  }, [publicPharmacies, query, cityFilter, open24x7Only, userLocation, db.medicines]);

  const clearFilters = () => {
    setQuery('');
    setCityFilter('All');
    setOpen24x7Only(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" /> Showing Admin-Verified Pharmacies Only
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Find Nearby Pharmacies</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search approved medical stores by name, city, area, or 6-digit PIN code.
          </p>
        </div>

        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === 'grid' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Grid2x2 className="h-4 w-4" /> Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === 'map' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MapIcon className="h-4 w-4" /> Map View
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card mb-8 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pharmacy name, area, or PIN code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 select-none">
              <input
                type="checkbox"
                checked={open24x7Only}
                onChange={(e) => setOpen24x7Only(e.target.checked)}
                className="accent-teal-700 h-3.5 w-3.5"
              />
              Open 24x7
            </label>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleLocate}
              disabled={locating}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2.5 text-xs font-semibold text-teal-800 transition-colors disabled:opacity-60"
            >
              <Navigation className="h-3.5 w-3.5" />
              {locating ? 'Locating...' : userLocation ? 'Update Location' : 'Use Location'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
          <span>
            Showing <strong className="text-slate-900">{results.length}</strong> approved{' '}
            {results.length === 1 ? 'pharmacy' : 'pharmacies'}
            {userLocation ? ' (sorted by distance from your device location)' : ''}
          </span>
          {(query || cityFilter !== 'All' || open24x7Only) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {viewMode === 'map' && (
        <div className="mb-8">
          <PharmacyMap
            pharmacies={results.map((r) => r.pharmacy)}
            userLocation={userLocation}
            heightClass="h-[460px]"
          />
          <p className="mt-2 text-xs text-slate-500">
            Map pins reflect each pharmacy&apos;s storefront plan theme (Green: Basic, Teal: Premium,
            Purple: Pro). Pending/rejected applications are excluded from public discovery.
          </p>
        </div>
      )}

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <MapPin className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 text-base font-bold text-slate-900">No matching verified pharmacies</h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Try clearing filters or searching another city or PIN code. Remember, pending or
            rejected pharmacies are not publicly listed.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-sm font-semibold text-white"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map(({ pharmacy, distanceKm, medCount }) => {
            const plan = getPlan(pharmacy.planId);
            return (
              <div
                key={pharmacy.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-elevated hover:border-teal-200 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ backgroundColor: pharmacy.logoColor }}
                      >
                        {pharmacy.logoInitials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {pharmacy.name}
                        </h3>
                        <p className="text-xs font-mono text-slate-500 truncate">
                          {pharmacy.subdomain}
                        </p>
                      </div>
                    </div>
                    <PlanBadge planId={pharmacy.planId} />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <VerifiedBadge compact />
                    {pharmacy.isOpen24x7 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                        <Clock className="h-3 w-3" /> 24x7
                      </span>
                    )}
                    {distanceKm !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        <Navigation className="h-3 w-3 text-teal-600" /> {distanceKm} km away
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>
                      {pharmacy.address}, {pharmacy.area}, {pharmacy.city}, {pharmacy.state} —{' '}
                      {pharmacy.pinCode}
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {pharmacy.openingHours}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 font-medium">
                    {medCount} medicines listed in catalogue
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  <Link
                    to={getPharmacyPreviewPath(pharmacy.slug)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
                  >
                    Visit Individual Storefront
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <div className="flex items-center gap-2">
                    <a
                      href={buildTelLink(pharmacy.phone)}
                      onClick={() => trackStorefrontEvent(pharmacy.id, 'call')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-2 text-xs font-semibold text-slate-700"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    {plan.capabilities.whatsappEnquiry && (
                      <a
                        href={buildWhatsAppLink(
                          pharmacy.whatsapp,
                          `Hello ${pharmacy.name}, I found your pharmacy on MediConnect and would like to enquire about medicine availability.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackStorefrontEvent(pharmacy.id, 'whatsapp')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 py-2 text-xs font-semibold text-emerald-800"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setQrPharmacy(pharmacy)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 p-2 text-slate-600"
                      title="View QR Code"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QrCodeModal
        pharmacy={qrPharmacy}
        open={Boolean(qrPharmacy)}
        onClose={() => setQrPharmacy(null)}
      />
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Pill,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { buildTelLink, formatCurrencyINR, formatRelativeTime } from '../../lib/utils';
import { RxBadge, StockBadge } from '../ui/Badges';
import { PharmacyMap } from '../ui/PharmacyMap';
import { StorefrontViewModel } from './useStorefrontData';
import { StorefrontSharedModals, TenantPreviewTopBar } from './StorefrontShared';

export const BasicStorefront: React.FC<{ vm: StorefrontViewModel }> = ({ vm }) => {
  const {
    pharmacy,
    pharmacist,
    storeMedicines,
    filteredMedicines,
    categories,
    categoryCounts,
    directionsUrl,
    query,
    setQuery,
    selectedCategory,
    setSelectedCategory,
    setActiveMedicine,
    setQrOpen,
    trackCall,
  } = vm;

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f9f7] text-slate-900">
      <TenantPreviewTopBar vm={vm} />

      {/* Minimalist Clean Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shrink-0">
              {pharmacy.logoInitials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {pharmacy.name}
                </h1>
                {pharmacy.verificationStatus === 'approved' && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate">
                {pharmacy.area}, {pharmacy.city} &middot; {pharmacy.openingHours}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-sm text-slate-600">
            <a href="#categories" className="hover:text-emerald-700 font-medium">
              Categories
            </a>
            <a href="#catalogue" className="hover:text-emerald-700 font-medium">
              Medicines
            </a>
            <a href="#pharmacist" className="hover:text-emerald-700 font-medium">
              Pharmacist
            </a>
            <a href="#contact" className="hover:text-emerald-700 font-medium">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
            >
              <QrCode className="h-4 w-4 text-emerald-700" />
              <span className="hidden sm:inline">QR</span>
            </button>
            <a
              href={buildTelLink(pharmacy.phone)}
              onClick={trackCall}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call Pharmacy
            </a>
          </div>
        </div>
      </header>

      {/* Clean & Trustworthy Introduction */}
      <section className="bg-white border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Licensed Medical Store
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {pharmacy.name}
            </h2>
            <p className="text-base text-emerald-800 font-medium">{pharmacy.tagline}</p>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {pharmacy.description}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={buildTelLink(pharmacy.phone)}
                onClick={trackCall}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" /> {pharmacy.phone}
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 text-sm text-slate-700">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pharmacy Details
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {pharmacy.address}, {pharmacy.area}, {pharmacy.city} — {pharmacy.pinCode}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>{pharmacy.openingHours}</span>
            </p>
            {pharmacist && (
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>
                  Pharmacist: <strong>{pharmacist.fullName}</strong>
                </span>
              </p>
            )}
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Simple Category Grid */}
        <section id="categories" className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const count = cat === 'All' ? storeMedicines.length : categoryCounts.get(cat) ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-700 text-white'
                      : 'border-slate-200 bg-white hover:border-emerald-300 text-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold truncate">{cat}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {count} {count === 1 ? 'item' : 'items'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Standard Medicine Search & Catalogue */}
        <section id="catalogue" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Medicine Catalogue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {filteredMedicines.length} of {storeMedicines.length} listed items
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines by name or brand..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 flex items-start gap-2 text-xs text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Stock availability is updated by the pharmacy and must be confirmed by phone.{' '}
              <strong>Rx</strong> medicines require a valid doctor&apos;s prescription.
            </span>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Pill className="h-8 w-8 text-slate-300 mx-auto" />
              <p className="mt-2 text-sm font-semibold text-slate-800">No matching medicines</p>
              <p className="text-xs text-slate-500 mt-1">
                Call {pharmacy.phone} to check availability at the counter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMedicines.map((med) => (
                <div
                  key={med.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-emerald-700">
                          {med.category}
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-slate-900">{med.name}</h3>
                        <p className="text-xs text-slate-500">
                          {med.brand} &middot; {med.strength}
                        </p>
                      </div>
                      <RxBadge required={med.prescriptionRequired} />
                    </div>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{med.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <StockBadge status={med.stockStatus} />
                      <span className="text-base font-bold text-slate-900">
                        {formatCurrencyINR(med.price)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Updated {formatRelativeTime(med.lastUpdated)}</span>
                      <button
                        type="button"
                        onClick={() => setActiveMedicine(med)}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        Details &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Registered Pharmacist */}
        {pharmacist && (
          <section
            id="pharmacist"
            className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
          >
            {pharmacist.photoUrl ? (
              <img
                src={pharmacist.photoUrl}
                alt={pharmacist.fullName}
                className="h-20 w-20 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="h-20 w-20 rounded-xl bg-emerald-700 text-white flex items-center justify-center text-xl font-bold shrink-0">
                {pharmacist.fullName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                Registered Pharmacist on Duty
              </p>
              <h3 className="text-lg font-bold text-slate-900">{pharmacist.fullName}</h3>
              <p className="text-sm text-slate-600">
                {pharmacist.qualification} &middot; {pharmacist.stateCouncil} &middot; Reg.{' '}
                <span className="font-mono">{pharmacist.registrationNumber}</span>
              </p>
            </div>
          </section>
        )}

        {/* Contact & Map */}
        <section id="contact" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3 text-sm text-slate-700">
              <h3 className="text-lg font-bold text-slate-900">Contact &amp; Location</h3>
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  {pharmacy.address}, {pharmacy.area}, {pharmacy.city}, {pharmacy.state} —{' '}
                  {pharmacy.pinCode}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-700 shrink-0" />
                <a href={buildTelLink(pharmacy.phone)} className="font-semibold hover:underline">
                  {pharmacy.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{pharmacy.openingHours}</span>
              </p>
            </div>

            <div className="space-y-2">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 py-2.5 text-sm font-semibold text-white"
              >
                <Navigation className="h-4 w-4" /> Open in Maps <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2.5 text-sm font-medium text-slate-700"
              >
                <QrCode className="h-4 w-4" /> View Storefront QR Code
              </button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <PharmacyMap pharmacies={[pharmacy]} heightClass="h-[320px] lg:h-full min-h-[300px]" singleStoreMode />
          </div>
        </section>
      </main>

      <footer className="bg-emerald-950 text-emerald-100 mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="font-semibold text-white">{pharmacy.name}</p>
          <p className="opacity-80">
            Powered by{' '}
            <Link to="/" className="font-bold text-white hover:underline">
              MediConnect
            </Link>{' '}
            &middot; Basic Plan
          </p>
        </div>
      </footer>

      <StorefrontSharedModals
        vm={vm}
        showWhatsapp={false}
        primaryButtonClass="bg-emerald-700 hover:bg-emerald-800 text-white"
      />
    </div>
  );
};

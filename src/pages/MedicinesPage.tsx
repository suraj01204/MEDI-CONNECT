import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  MapPin,
  Pill,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPharmacyPreviewPath } from '../lib/tenant';
import { formatCurrencyINR, formatRelativeTime } from '../lib/utils';
import { RxBadge, StockBadge, VerifiedBadge } from '../components/ui/Badges';

export const MedicinesPage: React.FC = () => {
  const { db, publicPharmacies } = useApp();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [rxFilter, setRxFilter] = useState<'all' | 'rx' | 'otc'>('all');
  const [inStockOnly, setInStockOnly] = useState(false);

  const approvedById = useMemo(
    () => new Map(publicPharmacies.map((p) => [p.id, p])),
    [publicPharmacies]
  );

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(publicPharmacies.map((p) => p.city))).sort()],
    [publicPharmacies]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.medicines
      .map((medicine) => ({
        medicine,
        pharmacy: approvedById.get(medicine.pharmacyId),
      }))
      .filter((item): item is { medicine: typeof item.medicine; pharmacy: NonNullable<typeof item.pharmacy> } => {
        // STRICT tenant/verification filter: never show medicines from pending/rejected pharmacies!
        if (!item.pharmacy) return false;
        const { medicine, pharmacy } = item;
        if (category !== 'All' && medicine.category !== category) return false;
        if (city !== 'All' && pharmacy.city !== city) return false;
        if (rxFilter === 'rx' && !medicine.prescriptionRequired) return false;
        if (rxFilter === 'otc' && medicine.prescriptionRequired) return false;
        if (inStockOnly && medicine.stockStatus === 'out_of_stock') return false;
        if (!q) return true;
        return (
          medicine.name.toLowerCase().includes(q) ||
          medicine.brand.toLowerCase().includes(q) ||
          medicine.genericName.toLowerCase().includes(q) ||
          medicine.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.medicine.lastUpdated).getTime() - new Date(a.medicine.lastUpdated).getTime());
  }, [db.medicines, approvedById, query, category, city, rxFilter, inStockOnly]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setCity('All');
    setRxFilter('all');
    setInStockOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Central Medicine Discovery
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Search Medicines</h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Discover approved pharmacies listing your medicine by name, brand, generic salt, or
          category.
        </p>
      </div>

      {/* Responsible healthcare notice */}
      <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <strong className="font-bold">Availability &amp; Prescription Notice:</strong> Stock
          statuses shown below are supplied by individual pharmacies and may change between updates.
          Always confirm availability directly with the pharmacy before visiting.{' '}
          <strong>Rx-marked medicines require a valid prescription</strong> from a registered
          medical practitioner under applicable Indian Drugs &amp; Cosmetics Act rules.
        </div>
      </div>

      {/* Filter card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card mb-8 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by medicine name, brand, or generic..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
            >
              <option value="All">All Categories</option>
              {db.categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Cities' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={rxFilter}
              onChange={(e) => setRxFilter(e.target.value as 'all' | 'rx' | 'otc')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
            >
              <option value="all">All (Rx &amp; OTC)</option>
              <option value="otc">OTC Only</option>
              <option value="rx">Rx Only</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span>
              <strong className="text-slate-900">{matches.length}</strong> listing
              {matches.length === 1 ? '' : 's'} across verified pharmacies
            </span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-teal-700"
              />
              Hide out of stock
            </label>
          </div>
          {(query || category !== 'All' || city !== 'All' || rxFilter !== 'all' || inStockOnly) && (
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

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <AlertCircle className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 text-base font-bold text-slate-900">No medicines found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try searching a different generic salt, brand name, or clearing your filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {matches.map(({ medicine, pharmacy }) => (
            <div
              key={medicine.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-elevated hover:border-teal-200 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 shrink-0">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {medicine.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {medicine.brand} &middot; {medicine.strength}
                      </p>
                    </div>
                  </div>
                  <RxBadge required={medicine.prescriptionRequired} />
                </div>

                <p className="mt-2.5 text-xs text-slate-600 line-clamp-2">
                  <span className="font-medium text-slate-700">Salt:</span> {medicine.genericName}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {medicine.category}
                  </span>
                  <span className="text-[11px] text-slate-500">{medicine.packSize}</span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <StockBadge status={medicine.stockStatus} />
                  <p className="text-base font-extrabold text-slate-900">
                    {formatCurrencyINR(medicine.price)}
                  </p>
                </div>

                <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  Updated {formatRelativeTime(medicine.lastUpdated)} &middot; Confirm before visiting
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-slate-900 truncate">{pharmacy.name}</p>
                    <VerifiedBadge compact />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {pharmacy.area}, {pharmacy.city}
                  </p>
                </div>
                <Link
                  to={`${getPharmacyPreviewPath(pharmacy.slug)}?q=${encodeURIComponent(medicine.name)}`}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-teal-700 hover:bg-teal-800 px-3 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Store
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

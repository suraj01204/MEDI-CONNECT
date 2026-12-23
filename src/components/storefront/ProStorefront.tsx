import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Crown,
  ExternalLink,
  Gem,
  LayoutGrid,
  List,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Pill,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { buildTelLink, buildWhatsAppLink, formatCurrencyINR, formatRelativeTime } from '../../lib/utils';
import { RxBadge, StockBadge } from '../ui/Badges';
import { PharmacyMap } from '../ui/PharmacyMap';
import { StorefrontViewModel } from './useStorefrontData';
import { StorefrontSharedModals, TenantPreviewTopBar } from './StorefrontShared';
import {
  ProAccentPreset,
  SeasonalTheme,
  StorefrontCustomization,
  StorefrontSectionId,
} from '../../types';

const DEFAULT_SECTION_ORDER: StorefrontSectionId[] = [
  'offers',
  'featured',
  'catalogue',
  'pharmacist',
  'location',
];

const ACCENT_MAP: Record<
  ProAccentPreset,
  {
    badge: string;
    ring: string;
    cta: string;
    text: string;
    strip: string;
    crest: string;
  }
> = {
  champagne: {
    badge: 'bg-amber-400/15 text-amber-200 border border-amber-300/40',
    ring: 'ring-amber-300/40 border-amber-300/35',
    cta: 'bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 hover:from-amber-200 hover:to-yellow-200 text-slate-950',
    text: 'text-amber-300',
    strip: 'from-purple-700 via-fuchsia-600 to-amber-400',
    crest: 'ring-2 ring-amber-300/70 text-amber-300',
  },
  silver: {
    badge: 'bg-slate-200/15 text-slate-100 border border-slate-300/40',
    ring: 'ring-slate-300/40 border-slate-300/35',
    cta: 'bg-gradient-to-r from-slate-100 via-white to-slate-200 hover:from-white hover:to-slate-100 text-slate-950',
    text: 'text-slate-200',
    strip: 'from-indigo-800 via-purple-600 to-slate-300',
    crest: 'ring-2 ring-slate-300/70 text-slate-200',
  },
  lavender: {
    badge: 'bg-purple-300/20 text-purple-100 border border-purple-300/45',
    ring: 'ring-purple-300/45 border-purple-300/40',
    cta: 'bg-gradient-to-r from-purple-300 via-fuchsia-200 to-indigo-200 hover:from-purple-200 hover:to-indigo-100 text-slate-950',
    text: 'text-purple-200',
    strip: 'from-[#1e1b4b] via-purple-600 to-fuchsia-400',
    crest: 'ring-2 ring-purple-300/70 text-purple-200',
  },
};

const SEASONAL_BANNER: Record<SeasonalTheme, { label: string; note: string } | null> = {
  none: null,
  monsoon: {
    label: 'Monsoon Care Readiness',
    note: 'Curated fever, ORS, and respiratory essentials stocked & monitored.',
  },
  winter: {
    label: 'Winter Immunity & Respiratory Care',
    note: 'Vitamin D3, cough care, and chronic care refills ready at our counter.',
  },
  wellness: {
    label: 'Preventive Wellness Season',
    note: 'Ask our registered pharmacist about daily nutrition & preventive screenings.',
  },
};

export const ProStorefront: React.FC<{
  vm: StorefrontViewModel;
  configOverride?: Partial<StorefrontCustomization>;
}> = ({ vm, configOverride }) => {
  const {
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
    setActiveMedicine,
    setQrOpen,
    trackCall,
    trackWhatsapp,
  } = vm;

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const cfg: StorefrontCustomization = {
    template: 'editorial',
    accentPreset: 'champagne',
    typography: 'editorial',
    seasonalTheme: 'none',
    sectionOrder: DEFAULT_SECTION_ORDER,
    ...pharmacy.storefrontConfig,
    ...configOverride,
  };

  const accent = ACCENT_MAP[cfg.accentPreset] ?? ACCENT_MAP.champagne;
  const seasonal = SEASONAL_BANNER[cfg.seasonalTheme];
  const headingFontClass =
    cfg.typography === 'editorial'
      ? 'font-serif tracking-tight'
      : cfg.typography === 'futuristic'
      ? 'tracking-[0.02em]'
      : 'tracking-tight';

  const sectionOrder =
    cfg.sectionOrder && cfg.sectionOrder.length > 0 ? cfg.sectionOrder : DEFAULT_SECTION_ORDER;

  const renderSection = (sectionId: StorefrontSectionId) => {
    switch (sectionId) {
      case 'offers':
        if (activeOffers.length === 0 && !cfg.customBannerHeadline) return null;
        return (
          <section key="offers" className="space-y-4">
            {cfg.customBannerHeadline && (
              <div className="rounded-3xl bg-gradient-to-r from-[#0b1026] via-[#2e1065] to-[#1e1b4b] p-7 sm:p-9 text-white shadow-elevated relative overflow-hidden border border-purple-400/25">
                <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-purple-400/20 blur-3xl" />
                <div className="relative max-w-3xl space-y-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${accent.badge}`}>
                    <Gem className="h-3 w-3" /> Signature Spotlight
                  </span>
                  <h3 className={`text-2xl sm:text-3xl font-extrabold ${headingFontClass}`}>
                    {cfg.customBannerHeadline}
                  </h3>
                  {cfg.customBannerSubtext && (
                    <p className="text-sm text-purple-100/90 leading-relaxed">
                      {cfg.customBannerSubtext}
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeOffers.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {activeOffers.map((offer, idx) => {
                  const isLead = idx === 0;
                  return (
                    <div
                      key={offer.id}
                      className={`${
                        activeOffers.length === 1
                          ? 'lg:col-span-12'
                          : isLead
                          ? 'lg:col-span-6'
                          : 'lg:col-span-3'
                      } rounded-3xl p-6 sm:p-7 relative overflow-hidden transition-all duration-300 ${
                        isLead
                          ? `bg-gradient-to-br from-[#0c1129] via-[#2e1065] to-[#1e1b4b] text-white shadow-elevated border ${accent.ring}`
                          : 'bg-white border border-purple-100 hover:border-purple-300 hover:shadow-xl text-slate-900 shadow-card'
                      }`}
                    >
                      {isLead && (
                        <div className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-fuchsia-500/20 blur-2xl" />
                      )}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isLead ? accent.badge : 'bg-purple-100 text-purple-900'
                        }`}
                      >
                        <Tag className="h-3 w-3" /> {offer.badge}
                      </span>
                      <h3
                        className={`mt-3 font-extrabold leading-snug ${headingFontClass} ${
                          isLead ? 'text-xl sm:text-2xl text-white' : 'text-base text-[#140a2e]'
                        }`}
                      >
                        {offer.title}
                      </h3>
                      <p
                        className={`mt-2 text-xs sm:text-sm leading-relaxed ${
                          isLead ? 'text-purple-100/90' : 'text-slate-600'
                        }`}
                      >
                        {offer.subtitle}
                      </p>
                      {isLead && (
                        <a
                          href={buildWhatsAppLink(
                            pharmacy.whatsapp,
                            `Hello ${pharmacy.name}, I would like to enquire about "${offer.title}".`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          onClick={trackWhatsapp}
                          className={`mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all shadow-md ${accent.cta}`}
                        >
                          Concierge Enquiry <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );

      case 'featured':
        if (featuredMedicines.length === 0) return null;
        return (
          <section key="featured" id="featured" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-700">
                  Curated Collection
                </p>
                <h2 className={`text-2xl sm:text-3xl font-extrabold text-[#140a2e] mt-1 ${headingFontClass}`}>
                  Flagship Pharmacist Picks
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold text-purple-900">
                <Crown className="h-3.5 w-3.5 text-amber-600" /> {featuredMedicines.length} Signature Items
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredMedicines.map((med) => (
                <div
                  key={med.id}
                  className="group rounded-3xl border border-purple-100 bg-white overflow-hidden shadow-card hover:shadow-2xl hover:shadow-purple-950/10 hover:border-purple-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className={`h-1.5 w-full bg-gradient-to-r ${accent.strip}`} />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-purple-50 to-amber-50 border border-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-950">
                          <Sparkles className="h-3 w-3 text-amber-600" /> Flagship
                        </span>
                        <RxBadge required={med.prescriptionRequired} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveMedicine(med)}
                        className="mt-3.5 text-left w-full"
                      >
                        <h3 className="text-base font-extrabold text-[#140a2e] group-hover:text-purple-800 transition-colors">
                          {med.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {med.brand} &middot; {med.strength}
                        </p>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{med.description}</p>
                      </button>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <StockBadge status={med.stockStatus} />
                        <span className="text-lg font-extrabold text-[#140a2e]">
                          {formatCurrencyINR(med.price)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveMedicine(med)}
                          className="flex-1 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-100 py-1.5 text-[11px] font-bold text-purple-900 transition-colors"
                        >
                          Details
                        </button>
                        <a
                          href={buildWhatsAppLink(
                            pharmacy.whatsapp,
                            `Hello ${pharmacy.name}, is "${med.name} (${med.strength})" currently in stock?`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          onClick={trackWhatsapp}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition-colors"
                        >
                          <MessageCircle className="h-3 w-3" /> Ask
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'catalogue':
        return (
          <section key="catalogue" id="catalogue" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-700">
                  Dispensary Inventory
                </p>
                <h2 className={`text-2xl sm:text-3xl font-extrabold text-[#140a2e] mt-1 ${headingFontClass}`}>
                  Medicine Showcase
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search medicine, brand or salt..."
                    className="w-full rounded-xl border border-purple-200 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-600"
                  />
                </div>
                <div className="inline-flex rounded-xl border border-purple-200 bg-white p-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`rounded-lg p-2 transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#2e1065] text-white'
                        : 'text-slate-500 hover:text-purple-900'
                    }`}
                    title="Luxury card view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`rounded-lg p-2 transition-colors ${
                      viewMode === 'list'
                        ? 'bg-[#2e1065] text-white'
                        : 'text-slate-500 hover:text-purple-900'
                    }`}
                    title="Clinical table view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Category Showcase Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  const count =
                    cat === 'All' ? storeMedicines.length : categoryCounts.get(cat) ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-gradient-to-r from-[#1e1b4b] via-[#3b0764] to-purple-800 text-white border-transparent shadow-md shadow-purple-900/20'
                          : 'bg-white text-slate-700 border-purple-200 hover:border-purple-400 hover:text-purple-900'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`rounded-full px-1.5 text-[10px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-purple-50 text-purple-800'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value as 'all' | 'in_stock')}
                  className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 font-semibold text-slate-700 outline-none"
                >
                  <option value="all">All Stock Statuses</option>
                  <option value="in_stock">Available / Low Stock</option>
                </select>
                <select
                  value={rxFilter}
                  onChange={(e) => setRxFilter(e.target.value as 'all' | 'otc' | 'rx')}
                  className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 font-semibold text-slate-700 outline-none"
                >
                  <option value="all">All (Rx &amp; OTC)</option>
                  <option value="otc">OTC Only</option>
                  <option value="rx">Rx Only</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                <strong>Regulatory &amp; Stock Notice:</strong> Confirm live stock directly with our
                pharmacist desk. <strong>Rx</strong> medicines require a valid prescription under
                Indian pharmacy regulations.
              </span>
            </div>

            {filteredMedicines.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-purple-200 bg-white p-12 text-center">
                <Pill className="h-10 w-10 text-purple-300 mx-auto" />
                <p className="mt-3 text-base font-bold text-slate-800">No matching medicines</p>
              </div>
            ) : viewMode === 'list' ? (
              <div className="rounded-3xl border border-purple-200/80 bg-white shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#140a2e] text-xs uppercase text-purple-100">
                      <tr>
                        <th className="py-3.5 px-5 font-bold">Medicine &amp; Salt</th>
                        <th className="py-3.5 px-4 font-bold">Category</th>
                        <th className="py-3.5 px-4 font-bold">Rx</th>
                        <th className="py-3.5 px-4 font-bold">Availability</th>
                        <th className="py-3.5 px-4 font-bold">Price</th>
                        <th className="py-3.5 px-5 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-50">
                      {filteredMedicines.map((med) => (
                        <tr key={med.id} className="hover:bg-purple-50/40 transition-colors">
                          <td className="py-3.5 px-5">
                            <p className="font-bold text-slate-900">{med.name}</p>
                            <p className="text-xs text-slate-500">
                              {med.brand} &middot; {med.genericName} ({med.strength})
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600">{med.category}</td>
                          <td className="py-3.5 px-4">
                            <RxBadge required={med.prescriptionRequired} />
                          </td>
                          <td className="py-3.5 px-4">
                            <StockBadge status={med.stockStatus} />
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-[#140a2e]">
                            {formatCurrencyINR(med.price)}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => setActiveMedicine(med)}
                              className="rounded-lg border border-purple-200 px-3 py-1 text-xs font-bold text-purple-900 hover:bg-purple-50"
                            >
                              Details
                            </button>
                            <a
                              href={buildWhatsAppLink(
                                pharmacy.whatsapp,
                                `Hello ${pharmacy.name}, is "${med.name}" available?`
                              )}
                              target="_blank"
                              rel="noreferrer"
                              onClick={trackWhatsapp}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1 text-xs font-bold text-white"
                            >
                              <MessageCircle className="h-3 w-3" /> Ask
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMedicines.map((med) => (
                  <div
                    key={med.id}
                    className="group flex flex-col justify-between rounded-3xl border border-purple-100 bg-white p-5 shadow-card hover:shadow-2xl hover:shadow-purple-950/10 hover:border-purple-300 hover:-translate-y-1 transition-all duration-300"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-purple-700">
                            {med.category}
                          </span>
                          <h3 className="mt-1 text-base font-extrabold text-[#140a2e] group-hover:text-purple-800 transition-colors">
                            {med.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {med.brand} &middot; {med.dosageForm} ({med.strength})
                          </p>
                        </div>
                        <RxBadge required={med.prescriptionRequired} />
                      </div>
                      <p className="mt-2.5 text-xs text-slate-600 line-clamp-2">{med.description}</p>
                      <p className="mt-2 text-[11px] text-slate-500">
                        Salt: <span className="text-slate-700 font-medium">{med.genericName}</span>{' '}
                        &middot; {med.packSize}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-purple-50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <StockBadge status={med.stockStatus} />
                        <span className="text-lg font-extrabold text-[#140a2e]">
                          {formatCurrencyINR(med.price)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatRelativeTime(med.lastUpdated)}
                        </span>
                        <div className="flex items-center gap-2.5">
                          <a
                            href={buildWhatsAppLink(
                              pharmacy.whatsapp,
                              `Hello ${pharmacy.name}, is "${med.name} (${med.strength})" currently available?`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            onClick={trackWhatsapp}
                            className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                          >
                            <MessageCircle className="h-3 w-3" /> Ask
                          </a>
                          <button
                            type="button"
                            onClick={() => setActiveMedicine(med)}
                            className="font-bold text-purple-800 hover:underline"
                          >
                            View Details &rarr;
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case 'pharmacist':
        if (!pharmacist) return null;
        return (
          <section
            key="pharmacist"
            id="pharmacist"
            className="rounded-3xl border border-purple-200 bg-gradient-to-br from-white via-purple-50/40 to-amber-50/30 p-7 sm:p-9 shadow-card"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {pharmacist.photoUrl ? (
                <img
                  src={pharmacist.photoUrl}
                  alt={pharmacist.fullName}
                  className={`h-24 w-24 rounded-2xl object-cover shrink-0 shadow-md ${accent.crest}`}
                />
              ) : (
                <div
                  className={`h-24 w-24 rounded-2xl bg-gradient-to-br from-[#190636] to-purple-800 flex items-center justify-center text-2xl font-extrabold shrink-0 ${accent.crest}`}
                >
                  {pharmacist.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="flex-1 space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300/80 px-3 py-0.5 text-xs font-bold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-700" /> Chief Registered Pharmacist
                </span>
                <h3 className={`text-2xl font-extrabold text-[#140a2e] ${headingFontClass}`}>
                  {pharmacist.fullName}
                </h3>
                <p className="text-sm text-slate-600">
                  {pharmacist.qualification} &middot; {pharmacist.experienceYears} years clinical
                  experience &middot; {pharmacist.stateCouncil}
                </p>
                <p className="text-xs font-mono text-slate-500">
                  Registration No.:{' '}
                  <strong className="text-slate-900">{pharmacist.registrationNumber}</strong>
                </p>
              </div>

              <div className="rounded-2xl border border-purple-200/80 bg-white/90 p-4 text-xs text-slate-600 max-w-xs">
                <strong className="text-[#140a2e]">Verified Credentials:</strong> Licence scans &amp;
                personal certificates remain privately protected for MediConnect verification
                admins only.
              </div>
            </div>
          </section>
        );

      case 'location':
        return (
          <section
            key="location"
            id="location"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            <div className="lg:col-span-5 rounded-3xl border border-purple-200/80 bg-white p-7 shadow-card flex flex-col justify-between">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-700">
                  Concierge &amp; Directions
                </p>
                <h3 className={`text-2xl font-extrabold text-[#140a2e] ${headingFontClass}`}>
                  Visit {pharmacy.name}
                </h3>
                <div className="space-y-3 text-sm text-slate-700">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-purple-700" />
                    <span>
                      {pharmacy.address}, {pharmacy.area}, {pharmacy.city}, {pharmacy.state} —{' '}
                      {pharmacy.pinCode}
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-purple-700" />
                    <span>{pharmacy.openingHours}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-purple-700" />
                    <a href={buildTelLink(pharmacy.phone)} className="font-bold hover:underline">
                      {pharmacy.phone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#3b0764] to-purple-800 hover:opacity-95 py-2.5 text-sm font-bold text-white shadow-md"
                >
                  <Navigation className="h-4 w-4" /> Get Directions{' '}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={buildWhatsAppLink(
                    pharmacy.whatsapp,
                    `Hello ${pharmacy.name}, I would like to confirm availability for my prescription medicines.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  onClick={trackWhatsapp}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp Concierge
                </a>
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 py-2.5 text-sm font-bold text-purple-900"
                >
                  <QrCode className="h-4 w-4" /> Share Storefront QR
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <PharmacyMap
                pharmacies={[pharmacy]}
                heightClass="h-[340px] lg:h-full min-h-[320px]"
                singleStoreMode
              />
            </div>
          </section>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#f3effd] via-[#faf8fe] to-white text-slate-900">
      <TenantPreviewTopBar vm={vm} />

      {/* Seasonal Theme Ribbon */}
      {seasonal && (
        <div className="bg-gradient-to-r from-[#1e1b4b] via-[#3b0764] to-[#1e1b4b] text-purple-100 text-xs border-b border-purple-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-center gap-2 text-center">
            <Sparkles className={`h-3.5 w-3.5 shrink-0 ${accent.text}`} />
            <span>
              <strong className="text-white">{seasonal.label}:</strong> {seasonal.note}
            </span>
          </div>
        </div>
      )}

      {/* Luxury Glass Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-purple-200/70 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`h-11 w-11 rounded-2xl bg-gradient-to-br from-[#190636] via-purple-800 to-indigo-900 flex items-center justify-center font-extrabold text-sm shrink-0 shadow-md ${accent.crest}`}
            >
              {pharmacy.logoInitials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className={`text-base sm:text-lg font-extrabold text-[#140a2e] truncate ${headingFontClass}`}>
                  {pharmacy.name}
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-[#140a2e] text-amber-300 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  <Crown className="h-2.5 w-2.5" /> Pro Flagship
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {pharmacy.area}, {pharmacy.city} &middot; {pharmacy.openingHours}
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#featured" className="hover:text-purple-900 transition-colors">
              Flagship Picks
            </a>
            <a href="#catalogue" className="text-purple-900">
              Showcase
            </a>
            <a href="#pharmacist" className="hover:text-purple-900 transition-colors">
              Pharmacist
            </a>
            <a href="#location" className="hover:text-purple-900 transition-colors">
              Concierge
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50/70 hover:bg-purple-100 px-3 py-2 text-xs font-bold text-purple-900"
            >
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">QR Code</span>
            </button>
            <a
              href={buildTelLink(pharmacy.phone)}
              onClick={trackCall}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#3b0764] to-purple-800 hover:opacity-95 px-4 py-2 text-xs font-bold text-white shadow-md"
            >
              <Phone className="h-3.5 w-3.5" /> Call Store
            </a>
          </div>
        </div>
      </header>

      {/* Cinematic Layered-Gradient Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#070b1a] via-[#260b4d] to-[#1e1b4b] text-white">
        <div className="pointer-events-none absolute -top-28 -right-20 h-[420px] w-[420px] rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-20 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${accent.badge}`}>
                <Crown className="h-3.5 w-3.5" />
                {cfg.template === 'clinical'
                  ? 'Clinical Precision Dispensary'
                  : cfg.template === 'showcase'
                  ? 'Luxury Showcase Storefront'
                  : 'Editorial Flagship Pharmacy'}
              </span>
              {pharmacy.isOpen24x7 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 border border-emerald-300/35 px-3 py-1 text-xs font-bold text-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  24 × 7 Concierge
                </span>
              )}
            </div>

            <h2 className={`text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.06] text-white ${headingFontClass}`}>
              {pharmacy.name}
            </h2>
            <p className={`text-lg sm:text-xl font-medium ${accent.text}`}>{pharmacy.tagline}</p>
            <p className="text-sm sm:text-base text-purple-100/85 leading-relaxed max-w-2xl">
              {pharmacy.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildTelLink(pharmacy.phone)}
                onClick={trackCall}
                className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold shadow-lg transition-all ${accent.cta}`}
              >
                <Phone className="h-4 w-4" /> Call {pharmacy.phone}
              </a>
              <a
                href={buildWhatsAppLink(
                  pharmacy.whatsapp,
                  `Hello ${pharmacy.name}, I am exploring your MediConnect flagship storefront.`
                )}
                target="_blank"
                rel="noreferrer"
                onClick={trackWhatsapp}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition-colors"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Concierge
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </div>
          </div>

          {/* Glassmorphism Editorial Panel */}
          <div className="lg:col-span-5">
            <div className={`rounded-3xl bg-white/10 backdrop-blur-2xl border p-6 sm:p-7 space-y-5 shadow-2xl ${accent.ring}`}>
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-purple-100">
                  Flagship Dossier
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${accent.badge}`}>
                  Verified Licence
                </span>
              </div>

              <div className="space-y-3 text-sm text-purple-50">
                <p className="flex items-start gap-2.5">
                  <MapPin className={`h-4 w-4 shrink-0 mt-0.5 ${accent.text}`} />
                  <span>
                    {pharmacy.address}, {pharmacy.area}, {pharmacy.city}, {pharmacy.state} —{' '}
                    {pharmacy.pinCode}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className={`h-4 w-4 shrink-0 ${accent.text}`} />
                  <span>{pharmacy.openingHours}</span>
                </p>
                {pharmacist && (
                  <p className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                    <span>
                      Chief Pharmacist: <strong className="text-white">{pharmacist.fullName}</strong>{' '}
                      ({pharmacist.qualification})
                    </span>
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-purple-200/80 font-mono">{pharmacy.subdomain}</span>
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 font-bold text-white transition-colors"
                >
                  <QrCode className="h-3.5 w-3.5" /> Store QR
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Glassmorphism Metrics Dock */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-3xl bg-white/95 backdrop-blur-xl border border-purple-200/80 p-4 sm:p-5 shadow-elevated">
          {[
            { label: 'Catalogued', value: storeMedicines.length, sub: 'Authentic formulations', cls: 'text-[#140a2e]' },
            { label: 'In Stock Now', value: inStockCount, sub: 'Ready for enquiry', cls: 'text-emerald-700' },
            { label: 'Clinical Exp.', value: `${pharmacist?.experienceYears ?? 5}+ Yrs`, sub: pharmacist?.qualification ?? 'Registered', cls: 'text-purple-800' },
            { label: 'Care Hours', value: pharmacy.isOpen24x7 ? '24 × 7' : 'Daily', sub: pharmacy.isOpen24x7 ? 'Always open' : 'Extended counter', cls: 'text-amber-600' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-purple-50/50 border border-purple-100/80 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {stat.label}
              </p>
              <p className={`mt-1 text-2xl font-extrabold ${stat.cls}`}>{stat.value}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Ordered Sections */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {sectionOrder.map((sec) => renderSection(sec))}
      </main>

      {/* Sophisticated Luxury Footer */}
      <footer className="bg-gradient-to-b from-[#140a2e] to-[#080414] text-purple-200/85 border-t border-purple-900/60 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Crown className={`h-4 w-4 ${accent.text}`} />
              <p className="font-extrabold text-white text-base">{pharmacy.name}</p>
            </div>
            <p className="text-purple-200/70 leading-relaxed">{pharmacy.tagline}</p>
            <p className="font-mono text-purple-300">{pharmacy.subdomain}</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-white uppercase tracking-wider text-[11px] mb-2">
              Storefront Address
            </p>
            <p>
              {pharmacy.address}, {pharmacy.area}
            </p>
            <p>
              {pharmacy.city}, {pharmacy.state} — {pharmacy.pinCode}
            </p>
            <p className="pt-1 font-semibold text-white">{pharmacy.phone}</p>
          </div>
          <div className="md:text-right space-y-1.5">
            <p>
              Powered by{' '}
              <Link to="/" className="font-bold text-white hover:underline">
                MediConnect
              </Link>
            </p>
            <p className="text-purple-300/80">
              Pro Flagship Storefront &middot; {cfg.template.toUpperCase()} Layout
            </p>
          </div>
        </div>
      </footer>

      <StorefrontSharedModals
        vm={vm}
        showWhatsapp={true}
        primaryButtonClass="bg-gradient-to-r from-[#1e1b4b] via-[#3b0764] to-purple-800 hover:opacity-95 text-white"
      />
    </div>
  );
};

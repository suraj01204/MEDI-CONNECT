import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  HeartPulse,
  MapPin,
  Menu,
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
  X,
} from 'lucide-react';
import { buildTelLink, buildWhatsAppLink, formatCurrencyINR, formatRelativeTime } from '../../lib/utils';
import { RxBadge, StockBadge } from '../ui/Badges';
import { PharmacyMap } from '../ui/PharmacyMap';
import { StorefrontViewModel } from './useStorefrontData';
import { StorefrontSharedModals, TenantPreviewTopBar } from './StorefrontShared';

export const PremiumStorefront: React.FC<{ vm: StorefrontViewModel }> = ({ vm }) => {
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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = dir === 'left' ? -340 : 340;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const primaryOffer = activeOffers[0];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#ecfeff] via-[#f4fafd] to-white text-slate-900 pb-16 md:pb-0">
      <TenantPreviewTopBar vm={vm} />

      {/* Modern Glassmorphic Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-cyan-200/70 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-teal-500 via-cyan-600 to-sky-600 text-white flex items-center justify-center font-extrabold text-sm shrink-0 shadow-md shadow-cyan-600/20">
              {pharmacy.logoInitials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {pharmacy.name}
                </h1>
                {pharmacy.verificationStatus === 'approved' && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                    <ShieldCheck className="h-3 w-3 text-teal-600" /> Verified
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {pharmacy.area}, {pharmacy.city} &middot; {pharmacy.openingHours}
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#categories" className="hover:text-teal-700 transition-colors">
              Categories
            </a>
            {featuredMedicines.length > 0 && (
              <a href="#featured" className="hover:text-teal-700 transition-colors">
                Featured
              </a>
            )}
            <a href="#catalogue" className="text-teal-700">
              Medicines
            </a>
            <a href="#about-store" className="hover:text-teal-700 transition-colors">
              Pharmacy Info
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50/70 hover:bg-cyan-100/70 px-3 py-2 text-xs font-bold text-teal-800 transition-colors"
            >
              <QrCode className="h-4 w-4" /> QR Code
            </button>
            <a
              href={buildWhatsAppLink(
                pharmacy.whatsapp,
                `Hello ${pharmacy.name}, I would like to check medicine availability.`
              )}
              target="_blank"
              rel="noreferrer"
              onClick={trackWhatsapp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <a
              href={buildTelLink(pharmacy.phone)}
              onClick={trackCall}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all"
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden rounded-xl p-2 text-teal-800 bg-cyan-50 border border-cyan-200"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-cyan-100 bg-white px-4 py-3 space-y-2 animate-fade-in">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <a
                href="#categories"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-cyan-50/70 px-3 py-2 text-teal-900"
              >
                Categories
              </a>
              {featuredMedicines.length > 0 && (
                <a
                  href="#featured"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-cyan-50/70 px-3 py-2 text-teal-900"
                >
                  Featured
                </a>
              )}
              <a
                href="#catalogue"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-cyan-50/70 px-3 py-2 text-teal-900"
              >
                Medicines
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setQrOpen(true);
                }}
                className="rounded-lg bg-cyan-50/70 px-3 py-2 text-teal-900 text-left"
              >
                Store QR Code
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Large Modern Gradient Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#062c38] via-[#0f766e] to-[#0284c7] text-white">
        <div className="pointer-events-none absolute -top-24 -right-20 h-96 w-96 rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-cyan-200/35 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-cyan-50">
                <Award className="h-3.5 w-3.5 text-cyan-200" /> Modern Verified Healthcare Store
              </span>
              {pharmacy.isOpen24x7 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-3 py-1 text-xs font-bold text-emerald-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                  Open 24x7
                </span>
              )}
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              {pharmacy.name}
            </h2>
            <p className="text-base sm:text-xl font-medium text-cyan-100">{pharmacy.tagline}</p>
            <p className="text-sm text-cyan-50/90 leading-relaxed max-w-2xl">
              {pharmacy.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={buildWhatsAppLink(
                  pharmacy.whatsapp,
                  `Hello ${pharmacy.name}, I would like to enquire about medicine availability.`
                )}
                target="_blank"
                rel="noreferrer"
                onClick={trackWhatsapp}
                className="inline-flex items-center gap-2 rounded-2xl bg-white text-teal-900 hover:bg-cyan-50 px-5 py-3 text-sm font-extrabold shadow-lg transition-all"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp Enquiry
              </a>
              <a
                href={buildTelLink(pharmacy.phone)}
                onClick={trackCall}
                className="inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md px-5 py-3 text-sm font-bold text-white transition-all"
              >
                <Phone className="h-4 w-4" /> Call {pharmacy.phone}
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-3 text-sm font-semibold text-white transition-all"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </div>
          </div>

          {/* Interactive Healthcare Highlights Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/12 backdrop-blur-xl border border-white/25 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-100">
                  <HeartPulse className="h-4 w-4 text-cyan-200" /> Store Highlights
                </span>
                <span className="rounded-full bg-sky-400/25 border border-sky-200/30 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {inStockCount} In Stock
                </span>
              </div>

              <div className="space-y-3 text-sm text-cyan-50">
                <p className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-cyan-200 shrink-0 mt-0.5" />
                  <span>
                    {pharmacy.address}, {pharmacy.area}, {pharmacy.city} — {pharmacy.pinCode}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-cyan-200 shrink-0" />
                  <span>{pharmacy.openingHours}</span>
                </p>
                {pharmacist && (
                  <p className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
                    <span>
                      Pharmacist: <strong className="text-white">{pharmacist.fullName}</strong> (
                      {pharmacist.qualification})
                    </span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="rounded-2xl bg-black/20 p-3">
                  <p className="text-xl font-extrabold text-white">{storeMedicines.length}</p>
                  <p className="text-[11px] text-cyan-100/80">Medicines Listed</p>
                </div>
                <div className="rounded-2xl bg-black/20 p-3">
                  <p className="text-xl font-extrabold text-cyan-200">
                    {pharmacist?.experienceYears ?? 5}+ yrs
                  </p>
                  <p className="text-[11px] text-cyan-100/80">Pharmacist Care</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING MEDICINE SEARCH BAR */}
      <div className="relative z-20 max-w-4xl w-full mx-auto px-4 sm:px-6 -mt-9">
        <div className="rounded-2xl bg-white p-2 sm:p-2.5 shadow-elevated border border-cyan-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <Search className="ml-3.5 h-5 w-5 text-teal-600 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${storeMedicines.length} medicines, brands, or generic salts...`}
              className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>
          <a
            href="#catalogue"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-all shrink-0"
          >
            Search Storefront
          </a>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* PROMOTIONAL CAMPAIGN BANNER */}
        {primaryOffer && (
          <section className="rounded-3xl bg-gradient-to-r from-[#0c4a6e] via-[#0f766e] to-[#06b6d4] p-6 sm:p-8 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                <Tag className="h-3 w-3" /> {primaryOffer.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
                {primaryOffer.title}
              </h3>
              <p className="text-sm text-cyan-50/95 leading-relaxed">{primaryOffer.subtitle}</p>
            </div>
            <a
              href={buildWhatsAppLink(
                pharmacy.whatsapp,
                `Hello ${pharmacy.name}, I saw "${primaryOffer.title}" and would like to enquire.`
              )}
              target="_blank"
              rel="noreferrer"
              onClick={trackWhatsapp}
              className="relative shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-teal-900 hover:bg-cyan-50 px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              {primaryOffer.ctaLabel || 'Enquire on WhatsApp'}
            </a>
          </section>
        )}

        {/* ANIMATED CATEGORY CARDS */}
        <section id="categories" className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Interactive Navigation
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                Explore Health Categories
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const count = cat === 'All' ? storeMedicines.length : categoryCounts.get(cat) ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`group rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-1 ${
                    active
                      ? 'bg-gradient-to-br from-teal-600 to-sky-600 text-white border-transparent shadow-lg shadow-teal-700/20'
                      : 'bg-white border-cyan-100 hover:border-teal-300 hover:shadow-md text-slate-900'
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${
                      active ? 'bg-white/20 text-white' : 'bg-cyan-50 text-teal-700'
                    }`}
                  >
                    <Activity className="h-4 w-4" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold leading-snug line-clamp-1">{cat}</p>
                  <p
                    className={`text-[11px] mt-1 font-medium ${
                      active ? 'text-cyan-100' : 'text-slate-500'
                    }`}
                  >
                    {count} {count === 1 ? 'medicine' : 'medicines'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* FEATURED MEDICINE CAROUSEL */}
        {featuredMedicines.length > 0 && (
          <section id="featured" className="space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Featured Collection
                </p>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  Popular &amp; Recommended
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel('left')}
                  className="h-9 w-9 rounded-full border border-cyan-200 bg-white hover:bg-cyan-50 flex items-center justify-center text-teal-800 shadow-sm"
                  aria-label="Scroll featured left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel('right')}
                  className="h-9 w-9 rounded-full border border-cyan-200 bg-white hover:bg-cyan-50 flex items-center justify-center text-teal-800 shadow-sm"
                  aria-label="Scroll featured right"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
            >
              {featuredMedicines.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => setActiveMedicine(med)}
                  className="snap-start shrink-0 w-[270px] sm:w-[290px] text-left rounded-3xl border border-cyan-100 bg-white overflow-hidden shadow-card hover:shadow-xl hover:border-teal-300 hover:-translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500" />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 text-[10px] font-bold text-teal-800 uppercase">
                          <Sparkles className="h-3 w-3 text-cyan-600" /> Featured
                        </span>
                        <RxBadge required={med.prescriptionRequired} />
                      </div>
                      <h3 className="mt-3 text-base font-extrabold text-slate-900">{med.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {med.brand} &middot; {med.strength}
                      </p>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">{med.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <StockBadge status={med.stockStatus} />
                      <span className="text-lg font-extrabold text-teal-900">
                        {formatCurrencyINR(med.price)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ENHANCED MEDICINE CATALOGUE */}
        <section id="catalogue" className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Complete Medicine Catalogue</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {filteredMedicines.length} items shown &middot; Category:{' '}
                <strong className="text-teal-800">{selectedCategory}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | 'in_stock')}
                className="rounded-xl border border-cyan-200 bg-white px-3.5 py-2 font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Stock Statuses</option>
                <option value="in_stock">Available / Low Stock Only</option>
              </select>
              <select
                value={rxFilter}
                onChange={(e) => setRxFilter(e.target.value as 'all' | 'otc' | 'rx')}
                className="rounded-xl border border-cyan-200 bg-white px-3.5 py-2 font-semibold text-slate-700 outline-none"
              >
                <option value="all">All (Rx &amp; OTC)</option>
                <option value="otc">OTC Only</option>
                <option value="rx">Prescription (Rx) Only</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/85 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              <strong>Responsible Stock &amp; Rx Notice:</strong> Confirm live stock via WhatsApp or
              call before visiting. <strong>Rx</strong> medicines require a valid prescription under
              Indian pharmacy regulations.
            </span>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cyan-200 bg-white p-12 text-center">
              <Pill className="h-10 w-10 text-cyan-300 mx-auto" />
              <p className="mt-3 text-base font-bold text-slate-800">No medicines match filters</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                  setStockFilter('all');
                  setRxFilter('all');
                }}
                className="mt-3 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-bold text-white"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMedicines.map((med) => (
                <div
                  key={med.id}
                  className="group flex flex-col justify-between rounded-3xl border border-cyan-100 bg-white p-5 shadow-card hover:shadow-xl hover:shadow-cyan-900/10 hover:border-teal-300 hover:-translate-y-1 transition-all duration-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-block rounded-lg bg-cyan-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-800">
                          {med.category}
                        </span>
                        <h3 className="mt-2 text-base font-extrabold text-slate-900 group-hover:text-teal-800 transition-colors">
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

                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <StockBadge status={med.stockStatus} />
                      <span className="text-lg font-extrabold text-slate-900">
                        {formatCurrencyINR(med.price)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {formatRelativeTime(med.lastUpdated)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveMedicine(med)}
                        className="font-bold text-teal-700 hover:underline"
                      >
                        View Details &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* MODERN PHARMACY INFO & MAP */}
        <section id="about-store" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-3xl border border-cyan-100 bg-white p-6 sm:p-7 shadow-card flex flex-col justify-between space-y-5">
            {pharmacist && (
              <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
                {pharmacist.photoUrl ? (
                  <img
                    src={pharmacist.photoUrl}
                    alt={pharmacist.fullName}
                    className="h-16 w-16 rounded-2xl object-cover border border-cyan-200 shrink-0"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-teal-600 to-sky-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                    {pharmacist.fullName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                    Registered Pharmacist
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">{pharmacist.fullName}</h3>
                  <p className="text-xs text-slate-500">
                    {pharmacist.qualification} &middot; {pharmacist.registrationNumber}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  {pharmacy.address}, {pharmacy.area}, {pharmacy.city}, {pharmacy.state} —{' '}
                  {pharmacy.pinCode}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-teal-600 shrink-0" />
                <span>{pharmacy.openingHours}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 py-2.5 text-xs font-bold text-white"
              >
                <Navigation className="h-3.5 w-3.5" /> Directions <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50/70 hover:bg-cyan-100 py-2.5 text-xs font-bold text-teal-800"
              >
                <QrCode className="h-3.5 w-3.5" /> Store QR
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
      </main>

      {/* Modern Footer */}
      <footer className="bg-gradient-to-b from-slate-900 to-[#06232e] text-cyan-100/80 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-bold text-white text-sm">{pharmacy.name}</p>
            <p className="opacity-75 mt-0.5">{pharmacy.subdomain}</p>
          </div>
          <p>
            Powered by{' '}
            <Link to="/" className="font-bold text-white hover:underline">
              MediConnect
            </Link>{' '}
            &middot; Premium Storefront
          </p>
        </div>
      </footer>

      {/* Mobile Sticky Quick Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-lg border-t border-cyan-200 px-4 py-2.5 flex items-center gap-2.5 shadow-elevated">
        <a
          href={buildTelLink(pharmacy.phone)}
          onClick={trackCall}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 py-2.5 text-xs font-bold text-white"
        >
          <Phone className="h-4 w-4" /> Call Store
        </a>
        <a
          href={buildWhatsAppLink(
            pharmacy.whatsapp,
            `Hello ${pharmacy.name}, I would like to enquire about medicine availability.`
          )}
          target="_blank"
          rel="noreferrer"
          onClick={trackWhatsapp}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
        >
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      </div>

      <StorefrontSharedModals
        vm={vm}
        showWhatsapp={true}
        primaryButtonClass="bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white"
      />
    </div>
  );
};

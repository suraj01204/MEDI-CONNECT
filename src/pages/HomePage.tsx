import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe,
  MapPin,
  Navigation,
  Phone,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../data/plans';
import { STOREFRONT_THEMES } from '../lib/themeEngine';
import { getPharmacyPreviewPath } from '../lib/tenant';
import { formatCurrencyINR } from '../lib/utils';
import { PlanBadge, VerifiedBadge } from '../components/ui/Badges';
import { QrCodeModal } from '../components/ui/QrCodeModal';
import { Pharmacy } from '../types';

const CITY_CHIPS = ['Bengaluru', 'Mumbai', 'New Delhi', 'Pune', 'Hyderabad'];
const DEMO_SLUGS = {
  basic: 'lifeline',
  premium: 'citycare',
  pro: 'apollo-care',
};

export const HomePage: React.FC = () => {
  const { publicPharmacies, db, notify } = useApp();
  const navigate = useNavigate();

  const [searchMode, setSearchMode] = useState<'pharmacy' | 'medicine'>('pharmacy');
  const [query, setQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [qrPharmacy, setQrPharmacy] = useState<Pharmacy | null>(null);

  const totalListedMedicines = db.medicines.filter((m) =>
    publicPharmacies.some((p) => p.id === m.pharmacyId)
  ).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (searchMode === 'pharmacy') {
      if (cityQuery.trim()) params.set('city', cityQuery.trim());
      navigate(`/pharmacies?${params.toString()}`);
    } else {
      navigate(`/medicines?${params.toString()}`);
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      notify('error', 'Location unavailable', 'Your browser does not support geolocation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        navigate('/pharmacies?near=1');
      },
      () => {
        notify('info', 'Location permission declined', 'Showing all verified pharmacies across India.');
        navigate('/pharmacies');
      }
    );
  };

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#0d3b3e] to-teal-900 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                One Platform. Every Pharmacy. Its Own Digital Identity.
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08]">
                Discover <span className="text-teal-300">Verified Pharmacies</span> &amp; Their
                Digital Storefronts
              </h1>

              <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl leading-relaxed">
                Search nearby licensed medical stores, check listed medicine availability, scan
                storefront QR codes, or launch your own pharmacy website under a dedicated{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm text-teal-200 font-mono">
                  .mediconnect.in
                </code>{' '}
                subdomain.
              </p>

              {/* Unified Search Card */}
              <div className="rounded-2xl bg-white p-3 sm:p-4 text-slate-900 shadow-elevated max-w-2xl">
                <div className="flex items-center gap-1.5 mb-3 bg-slate-100 p-1 rounded-xl w-fit">
                  <button
                    type="button"
                    onClick={() => setSearchMode('pharmacy')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                      searchMode === 'pharmacy'
                        ? 'bg-white text-teal-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    Search Pharmacies
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchMode('medicine')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                      searchMode === 'medicine'
                        ? 'bg-white text-teal-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Pill className="h-4 w-4" />
                    Find Medicines
                  </button>
                </div>

                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={
                        searchMode === 'pharmacy'
                          ? 'Pharmacy name, area, or PIN code...'
                          : 'Medicine name, brand, or generic (e.g. Dolo 650)...'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                    />
                  </div>
                  {searchMode === 'pharmacy' && (
                    <div className="relative sm:w-40">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={cityQuery}
                        onChange={(e) => setCityQuery(e.target.value)}
                        placeholder="City"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-3 text-sm font-semibold text-white transition-colors shrink-0 inline-flex items-center justify-center gap-1.5"
                  >
                    Search
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleUseLocation}
                    className="inline-flex items-center gap-1 rounded-full bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-1 font-semibold text-teal-800 transition-colors"
                  >
                    <Navigation className="h-3 w-3" />
                    Use My Location
                  </button>
                  <span className="text-slate-400">Popular:</span>
                  {CITY_CHIPS.map((city) => (
                    <Link
                      key={city}
                      to={`/pharmacies?city=${encodeURIComponent(city)}`}
                      className="rounded-full border border-slate-200 bg-white hover:border-teal-300 hover:text-teal-700 px-2.5 py-1 font-medium text-slate-600 transition-colors"
                    >
                      {city}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right column — live multi-tenant architecture visual */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-5 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between text-xs text-teal-200 font-semibold uppercase tracking-wider pb-2 border-b border-white/10">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" /> Multi-Tenant Subdomain Preview
                  </span>
                  <span className="text-emerald-300">Live Demo</span>
                </div>

                {[
                  {
                    slug: 'apollo-care',
                    name: 'Apollo Care Pharmacy',
                    sub: 'apollo-care.mediconnect.in',
                    city: 'Bengaluru',
                    plan: 'Pro',
                    swatch: 'from-purple-600 to-indigo-700',
                    pill: 'bg-purple-400/25 text-purple-100 border-purple-300/30',
                  },
                  {
                    slug: 'citycare',
                    name: 'CityCare Medicos',
                    sub: 'citycare.mediconnect.in',
                    city: 'Mumbai',
                    plan: 'Premium',
                    swatch: 'from-teal-500 to-sky-600',
                    pill: 'bg-sky-400/25 text-sky-100 border-sky-300/30',
                  },
                  {
                    slug: 'lifeline',
                    name: 'Lifeline Medical Store',
                    sub: 'lifeline.mediconnect.in',
                    city: 'New Delhi',
                    plan: 'Basic',
                    swatch: 'from-emerald-500 to-green-600',
                    pill: 'bg-emerald-400/25 text-emerald-100 border-emerald-300/30',
                  },
                ].map((item) => (
                  <Link
                    key={item.slug}
                    to={`/store/${item.slug}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/10 hover:bg-white/15 p-3.5 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-11 w-11 rounded-xl bg-gradient-to-br ${item.swatch} flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md`}
                      >
                        {item.name
                          .split(' ')
                          .slice(0, 2)
                          .map((s) => s[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{item.name}</p>
                        <p className="text-xs font-mono text-teal-200/90 truncate">{item.sub}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${item.pill}`}>
                        {item.plan}
                      </span>
                      <ExternalLink className="h-4 w-4 text-white/60 group-hover:text-white transition-colors" />
                    </div>
                  </Link>
                ))}

                <div className="pt-2 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xl font-extrabold text-white">{publicPharmacies.length}</p>
                    <p className="text-[11px] text-slate-300">Verified Stores</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xl font-extrabold text-teal-300">{totalListedMedicines}</p>
                    <p className="text-[11px] text-slate-300">Listed Medicines</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xl font-extrabold text-emerald-300">3</p>
                    <p className="text-[11px] text-slate-300">Store Themes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ShieldCheck, title: 'Manually Verified', desc: 'Drug licence & pharmacist checked' },
              { icon: Globe, title: 'Dedicated Subdomains', desc: 'yourstore.mediconnect.in' },
              { icon: QrCode, title: 'Permanent QR Codes', desc: 'Scan straight to store catalogue' },
              { icon: FileCheck2, title: 'Responsible Rx Flow', desc: 'Clear prescription & stock notices' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 shrink-0">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED APPROVED PHARMACIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Verified Discovery Directory
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Featured Approved Pharmacies
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Only admin-verified pharmacies appear publicly. Click any store to open its unique
              themed storefront.
            </p>
          </div>
          <Link
            to="/pharmacies"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 shrink-0"
          >
            View all pharmacies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publicPharmacies.slice(0, 6).map((pharmacy) => {
            const medCount = db.medicines.filter((m) => m.pharmacyId === pharmacy.id).length;
            return (
              <div
                key={pharmacy.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-elevated hover:border-teal-200 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-sm"
                        style={{ backgroundColor: pharmacy.logoColor }}
                      >
                        {pharmacy.logoInitials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-teal-800 transition-colors">
                          {pharmacy.name}
                        </h3>
                        <p className="text-xs font-mono text-slate-500 truncate">
                          {pharmacy.subdomain}
                        </p>
                      </div>
                    </div>
                    <PlanBadge planId={pharmacy.planId} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <VerifiedBadge compact />
                    {pharmacy.isOpen24x7 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                        <Clock className="h-3 w-3" /> Open 24x7
                      </span>
                    )}
                    <span className="text-xs text-slate-500 font-medium">
                      {medCount} medicines listed
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>
                      {pharmacy.address}, {pharmacy.area}, {pharmacy.city} — {pharmacy.pinCode}
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {pharmacy.phone}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <Link
                    to={getPharmacyPreviewPath(pharmacy.slug)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    Open Storefront
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setQrPharmacy(pharmacy)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50 p-2 text-slate-600 hover:text-teal-700 transition-colors"
                    title="Preview QR Code"
                  >
                    <QrCode className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              End-to-End Workflow
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              How MediConnect Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              From pharmacy onboarding and manual drug licence verification to live subdomain
              storefronts and instant QR code access.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Register & Submit Docs',
                desc: 'Owners enter pharmacy details, drug licence, registered pharmacist credentials, and pick a storefront plan.',
                icon: Store,
              },
              {
                step: '02',
                title: 'Manual Admin Review',
                desc: 'MediConnect admins inspect submitted licence documents and pharmacist details before approving any store.',
                icon: ShieldCheck,
              },
              {
                step: '03',
                title: 'Subdomain Goes Live',
                desc: 'Approved pharmacies receive their themed storefront (Basic, Premium, or Pro), verified badge, and QR code.',
                icon: Globe,
              },
              {
                step: '04',
                title: 'Customers Discover',
                desc: 'Patients search by area, PIN code, or medicine name—or scan the in-store QR code to browse and contact directly.',
                icon: Search,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 relative"
              >
                <span className="text-xs font-extrabold text-teal-700 bg-teal-100 rounded-full px-2.5 py-0.5">
                  Step {item.step}
                </span>
                <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-teal-700 shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <UserCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-slate-900">For Customers</h3>
            <p className="mt-1 text-sm text-slate-600">
              Faster, safer discovery of genuine local medical stores near you.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {[
                'Find only manually verified, licensed pharmacies by city, area, or PIN code.',
                'Search medicines across participating pharmacies with stock status & timestamps.',
                'Open individual pharmacy websites or scan permanent QR codes at the counter.',
                'Contact pharmacies directly by phone or WhatsApp (Premium & Pro stores).',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/medicines"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              Start searching medicines <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 text-white p-8 shadow-card">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold">For Pharmacy Owners</h3>
            <p className="mt-1 text-sm text-slate-300">
              Your own independent website powered by enterprise multi-tenant infrastructure.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              {[
                'Dedicated subdomain URL (e.g. yourpharmacy.mediconnect.in) ready after approval.',
                'Reusable theme engine: choose Basic, Premium, or Pro storefront aesthetics.',
                'Full inventory management, low-stock alerts, bulk CSV upload & analytics.',
                'Permanent downloadable QR code that never changes when you update stock.',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors"
            >
              Register Your Pharmacy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* STOREFRONT SUBSCRIPTION PLANS PREVIEW */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Individual Pharmacy Storefront Plans
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Three Distinct Storefront Themes. One Shared Platform.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              These plans style <strong>each pharmacy&apos;s own subdomain website</strong>—never
              the central MediConnect platform. Preview all three live storefronts below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const theme = STOREFRONT_THEMES[plan.id];
              const demoSlug = DEMO_SLUGS[plan.id];
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl border p-6 transition-all ${
                    plan.isPopular
                      ? 'border-teal-400 ring-2 ring-teal-500/15 shadow-elevated bg-white'
                      : 'border-slate-200 bg-slate-50/40 shadow-card'
                  }`}
                >
                  {/* Visual mini theme preview strip */}
                  <div className="rounded-xl overflow-hidden border border-slate-200 mb-5 bg-white">
                    <div className={`h-14 p-3 flex items-end justify-between ${theme.classes.heroBg}`}>
                      <span className={`text-xs font-bold ${plan.id === 'basic' ? 'text-emerald-900' : 'text-white'}`}>
                        yourstore.mediconnect.in
                      </span>
                      <div className="flex gap-1">
                        {theme.paletteSwatches.slice(0, 3).map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-white/50"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="p-2.5 flex items-center justify-between text-[11px] text-slate-600 bg-white">
                      <span className="font-semibold">{theme.label}</span>
                      <Link
                        to={`/store/${demoSlug}`}
                        className="font-semibold text-teal-700 hover:underline inline-flex items-center gap-0.5"
                      >
                        Live Preview <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-slate-900">{plan.name}</h3>
                    <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {plan.badge}
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {formatCurrencyINR(plan.priceMonthly)}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">/ month per store</span>
                  </div>

                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{plan.tagline}</p>

                  <ul className="mt-5 space-y-2.5 text-xs text-slate-700 flex-1">
                    {plan.features.slice(0, 6).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-col gap-2">
                    <Link
                      to={`/register?plan=${plan.id}`}
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                        plan.id === 'pro'
                          ? 'bg-purple-700 hover:bg-purple-800 text-white'
                          : plan.id === 'premium'
                          ? 'bg-teal-700 hover:bg-teal-800 text-white'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      Choose {plan.name}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/store/${demoSlug}`}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-2 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      View Demo Storefront
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-elevated">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Ready to give your pharmacy its own digital identity?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-teal-50/90">
              Register once, submit your drug licence &amp; registered pharmacist details, and get
              listed on MediConnect with a dedicated subdomain and QR code after verification.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-teal-900 hover:bg-teal-50 px-6 py-3 text-sm font-bold transition-colors"
            >
              <Store className="h-4 w-4" />
              Register Pharmacy
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors"
            >
              Try Demo Accounts
            </Link>
          </div>
        </div>
      </section>

      <QrCodeModal
        pharmacy={qrPharmacy}
        open={Boolean(qrPharmacy)}
        onClose={() => setQrPharmacy(null)}
      />
    </div>
  );
};

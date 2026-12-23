import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink, Info, Minus, Palette, Sparkles } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/plans';
import { STOREFRONT_THEMES } from '../lib/themeEngine';
import { formatCurrencyINR } from '../lib/utils';

const DEMO_SLUGS = {
  basic: 'lifeline',
  premium: 'citycare',
  pro: 'apollo-care',
};

const COMPARISON_ROWS: Array<{ label: string; basic: string | boolean; premium: string | boolean; pro: string | boolean }> = [
  { label: 'Dedicated pharmacy subdomain', basic: true, premium: true, pro: true },
  { label: 'Storefront color theme', basic: 'Soft Green', premium: 'Teal & Blue', pro: 'Purple & Gold' },
  { label: 'Verified badge & pharmacist profile', basic: true, premium: true, pro: true },
  { label: 'Medicine catalogue limit', basic: 'Up to 250', premium: 'Up to 1,000', pro: 'Unlimited' },
  { label: 'Permanent QR code & PNG download', basic: true, premium: true, pro: true },
  { label: 'Promotional banners & store offers', basic: false, premium: 'Up to 2', pro: 'Up to 6' },
  { label: 'Featured medicines showcase', basic: false, premium: true, pro: true },
  { label: 'WhatsApp enquiry button', basic: false, premium: true, pro: true },
  { label: 'Storefront analytics dashboard', basic: false, premium: 'Basic', pro: 'Advanced' },
  { label: 'Low-stock alerts & insights', basic: false, premium: false, pro: true },
  { label: 'Bulk CSV medicine upload', basic: false, premium: false, pro: true },
  { label: 'Multiple staff accounts', basic: '1 Owner', premium: 'Up to 2', pro: 'Up to 10' },
  { label: 'Inventory report CSV export', basic: false, premium: false, pro: true },
];

export const PlansPage: React.FC = () => {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          <Palette className="h-3.5 w-3.5" /> Storefront Theme &amp; Feature Plans
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900">
          Subscription Plans for Individual Pharmacies
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600">
          Basic, Premium, and Pro apply strictly to each pharmacy&apos;s own subdomain storefront.
          The central MediConnect platform always maintains one consistent healthcare design.
        </p>

        {/* Billing Toggle */}
        <div className="mt-6 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              cycle === 'monthly' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setCycle('annual')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
              cycle === 'annual' ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Annual Billing
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              Save 16%
            </span>
          </button>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-7">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const theme = STOREFRONT_THEMES[plan.id];
          const price = cycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
          const demoSlug = DEMO_SLUGS[plan.id];
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border bg-white p-7 transition-all ${
                plan.isPopular
                  ? 'border-teal-400 ring-2 ring-teal-500/20 shadow-elevated'
                  : 'border-slate-200 shadow-card'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900">{plan.name}</h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                    plan.id === 'pro'
                      ? 'bg-purple-100 text-purple-900'
                      : plan.id === 'premium'
                      ? 'bg-sky-100 text-sky-900'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {plan.id === 'pro' && <Sparkles className="h-3 w-3 text-amber-500" />}
                  {plan.badge}
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-600">{plan.description}</p>

              {/* Theme swatches */}
              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Theme: {theme.label}</span>
                  <Link
                    to={`/store/${demoSlug}`}
                    className="text-teal-700 hover:underline inline-flex items-center gap-1"
                  >
                    Demo <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <div className="flex gap-2">
                  {theme.paletteSwatches.map((hex) => (
                    <div
                      key={hex}
                      className="h-6 flex-1 rounded-md border border-slate-200/80 shadow-inner"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-slate-900">
                  {formatCurrencyINR(price)}
                </span>
                <span className="text-sm text-slate-500 font-medium">
                  / {cycle === 'monthly' ? 'month' : 'year'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Demo pricing indicator &middot; Excl. GST &middot; Payment gateway planned
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-700 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={`/register?plan=${plan.id}&cycle=${cycle}`}
                className={`mt-7 w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition-colors ${
                  plan.id === 'pro'
                    ? 'bg-purple-700 hover:bg-purple-800'
                    : plan.id === 'premium'
                    ? 'bg-teal-700 hover:bg-teal-800'
                    : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                Start with {plan.name} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison Matrix */}
      <div className="mt-16 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card">
        <div className="px-6 py-5 border-b border-slate-100">
          <h3 className="text-lg font-extrabold text-slate-900">Detailed Feature Comparison</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Every plan delivers a complete, professional, usable pharmacy storefront powered by the
            same codebase.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3.5 px-6 font-bold text-slate-700">Capability</th>
                <th className="py-3.5 px-4 font-bold text-emerald-800 text-center">Basic</th>
                <th className="py-3.5 px-4 font-bold text-teal-800 text-center">Premium</th>
                <th className="py-3.5 px-4 font-bold text-purple-900 text-center">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-6 text-slate-800 font-medium">{row.label}</td>
                  {(['basic', 'premium', 'pro'] as const).map((tier) => {
                    const val = row[tier];
                    return (
                      <td key={tier} className="py-3.5 px-4 text-center">
                        {typeof val === 'boolean' ? (
                          val ? (
                            <Check className="h-4 w-4 text-emerald-600 mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-slate-300 mx-auto" />
                          )
                        ) : (
                          <span className="text-xs font-semibold text-slate-700">{val}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-slate-100/80 p-4 flex items-start gap-3 text-xs text-slate-600">
        <Info className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
        <p>
          <strong>Pro Tip for Demo Testing:</strong> Sign in as any pharmacy owner from the Login
          page, open <em>Dashboard &rarr; Subscription</em>, and switch between Basic, Premium, and
          Pro to watch the reusable storefront theme engine update that pharmacy&apos;s website in
          real time.
        </p>
      </div>
    </div>
  );
};

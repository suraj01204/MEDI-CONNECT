import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Database, Globe, Lock, ShieldCheck, Store, Users } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50">
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">About MediConnect</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
            One Platform. Every Pharmacy. Its Own Digital Identity.
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-3xl mx-auto">
            MediConnect is a multi-tenant SaaS ecosystem designed for Indian pharmacies. Instead of
            forcing independent medical stores to build and maintain expensive websites separately,
            MediConnect gives every verified pharmacy a dedicated subdomain storefront powered by a
            shared, secure discovery platform.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Globe,
              title: 'Subdomain Multi-Tenancy',
              desc: 'Central discovery lives on mediconnect.in while each approved pharmacy resolves cleanly from its slug (e.g. apollo-care.mediconnect.in) inside one shared codebase.',
            },
            {
              icon: ShieldCheck,
              title: 'Verification First',
              desc: 'Registration never equals legal verification. Every store remains hidden from public discovery until an admin reviews drug licence and pharmacist records.',
            },
            {
              icon: Lock,
              title: 'Tenant Isolation & Privacy',
              desc: 'All pharmacy-owned records map to a unique pharmacy_id. Licence scans and pharmacist certificates remain restricted strictly to admin review and the store owner.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <card.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">{card.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <div className="flex items-center gap-2.5 text-teal-700 text-xs font-bold uppercase tracking-wider">
            <Database className="h-4 w-4" /> Planned Production Stack
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            Ready for Node.js, Express &amp; PostgreSQL
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-3xl">
            This prototype separates UI components from data services (`src/services/api.ts`) so
            every entity—Users, Pharmacies, Pharmacy Licences, Pharmacists, Subscriptions,
            Medicines, Inventory, QR Codes, Staff Accounts, and Verification Audit Logs—can connect
            directly to REST APIs backed by PostgreSQL and secure cloud document storage.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { label: 'Frontend', value: 'React 18 + TypeScript + Vite + Tailwind' },
              { label: 'Routing & Forms', value: 'React Router v6 + React Hook Form' },
              { label: 'Maps, Charts & QR', value: 'Leaflet/OSM + Recharts + QRCode Canvas' },
              { label: 'Planned Backend', value: 'Node.js + Express + PostgreSQL + RBAC' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="font-bold text-slate-900">{item.label}</p>
                <p className="mt-1 text-slate-600">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
          <h3 className="text-base font-bold text-amber-950">Regulatory Notice (India)</h3>
          <p className="mt-1.5 text-sm text-amber-900/90 leading-relaxed">
            Before enabling live online medicine ordering, payments, prescription uploads, or
            dispensing workflows, operators must conduct a legal and operational review under the
            Drugs and Cosmetics Act &amp; Rules, Pharmacy Act, Telemedicine guidelines, and Digital
            Personal Data Protection (DPDP) Act. This prototype does not assert regulatory
            compliance and intentionally handles prescription medicines responsibly as informational
            listings only.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-6 py-3 text-sm font-bold text-white"
          >
            <Store className="h-4 w-4" /> Register Your Pharmacy
          </Link>
          <Link
            to="/pharmacies"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-bold text-slate-800"
          >
            <Users className="h-4 w-4" /> Browse Verified Directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

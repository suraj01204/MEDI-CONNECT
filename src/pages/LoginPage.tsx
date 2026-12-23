import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, KeyRound, ShieldCheck, Store } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PlanBadge, VerificationStatusBadge } from '../components/ui/Badges';

export const LoginPage: React.FC = () => {
  const { db, login, loginAsDemoUser } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const user = login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  const quickLogin = (userId: string) => {
    const user = loginAsDemoUser(userId);
    navigate(user.role === 'admin' ? '/admin' : '/dashboard');
  };

  const demoOwnerIds = [
    'usr_owner_apollo',
    'usr_owner_citycare',
    'usr_owner_lifeline',
    'usr_owner_sanjeevani',
    'usr_owner_quickcure',
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Form */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Sign in to MediConnect</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your pharmacy owner dashboard or platform admin verification console.
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@pharmacy.in"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 py-2.5 text-sm font-bold text-white transition-colors"
            >
              Sign In
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            New medical store?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:underline">
              Register your pharmacy
            </Link>
          </p>
        </div>

        {/* Demo Quick Access Panel */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-100/80 p-6 space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
              Demo Mode Accounts
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">
              One-Click Role &amp; Tenant Switcher
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Clearly separated from production authentication to let you explore Admin verification
              and all three pharmacy storefront plans immediately.
            </p>
          </div>

          {/* Admin Card */}
          <button
            type="button"
            onClick={() => quickLogin('usr_admin')}
            className="w-full text-left rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 p-4 text-white transition-colors flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">Platform Admin Console</p>
                <p className="text-xs text-slate-400">
                  admin@mediconnect.in &middot; Verify applications &amp; audit logs
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-teal-500 px-3 py-1 text-xs font-bold text-slate-950">
              Enter Admin
            </span>
          </button>

          {/* Pharmacy Owner Cards */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
              Pharmacy Owner Accounts (Tenant-Isolated)
            </p>
            {demoOwnerIds.map((uid) => {
              const user = db.users.find((u) => u.id === uid);
              const pharmacy = db.pharmacies.find((p) => p.id === user?.pharmacyId);
              if (!user || !pharmacy) return null;
              return (
                <button
                  key={uid}
                  type="button"
                  onClick={() => quickLogin(uid)}
                  className="w-full text-left rounded-xl border border-slate-200 bg-white hover:border-teal-400 hover:shadow-sm p-3.5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: pharmacy.logoColor }}
                    >
                      {pharmacy.logoInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{pharmacy.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {user.email} &middot; {pharmacy.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <PlanBadge planId={pharmacy.planId} />
                    <VerificationStatusBadge status={pharmacy.verificationStatus} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500">
            <Store className="h-3.5 w-3.5" />
            Each owner login strictly enforces pharmacy-level isolation for inventory &amp; profile
            management.
          </div>
        </div>
      </div>
    </div>
  );
};

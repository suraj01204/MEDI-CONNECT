import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Plus,
  ShieldCheck,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MediConnectLogo: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <span className="inline-flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-sm">
      <Plus className="h-5 w-5 stroke-[2.8]" />
    </span>
    <span className="flex flex-col leading-none">
      <span
        className={`text-lg font-extrabold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Medi<span className={dark ? 'text-teal-300' : 'text-teal-700'}>Connect</span>
      </span>
      <span
        className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
          dark ? 'text-slate-400' : 'text-slate-500'
        }`}
      >
        Pharmacy SaaS
      </span>
    </span>
  </span>
);

const NAV_ITEMS = [
  { to: '/pharmacies', label: 'Find Pharmacies' },
  { to: '/medicines', label: 'Medicines' },
  { to: '/plans', label: 'Plans' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const CentralLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout, db } = useApp();
  const navigate = useNavigate();

  const pendingCount = db.pharmacies.filter((p) => p.verificationStatus === 'pending').length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Subtle Demo Mode ribbon */}
      <div className="bg-slate-900 text-slate-200 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex h-2 w-2 rounded-full bg-teal-400 shrink-0" />
            <span className="truncate">
              <strong className="text-white">Interactive Prototype:</strong> Multi-tenant routing via{' '}
              <code className="text-teal-300 font-mono">/store/&lt;slug&gt;</code> &middot; Demo
              data stored locally in browser
            </span>
          </div>
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link to="/store/apollo-care" className="text-purple-300 hover:text-purple-200 font-medium">
              Pro Demo
            </Link>
            <span className="text-slate-600">|</span>
            <Link to="/store/citycare" className="text-cyan-300 hover:text-cyan-200 font-medium">
              Premium Demo
            </Link>
            <span className="text-slate-600">|</span>
            <Link to="/store/lifeline" className="text-emerald-300 hover:text-emerald-200 font-medium">
              Basic Demo
            </Link>
          </div>
        </div>
      </div>

      {/* Main fixed MediConnect header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
              <MediConnectLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-2.5">
              {currentUser ? (
                <>
                  {currentUser.role === 'admin' ? (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-sm font-semibold text-white transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-teal-400" />
                      Admin Panel
                      {pendingCount > 0 && (
                        <span className="ml-1 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                          {pendingCount}
                        </span>
                      )}
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-sm font-semibold text-white transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Owner Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition-colors"
                    title={`Signed in as ${currentUser.email}`}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
                  >
                    <Store className="h-4 w-4" />
                    Register Pharmacy
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-1 animate-fade-in">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
              {currentUser ? (
                <>
                  <Link
                    to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {currentUser.role === 'admin' ? 'Admin Panel' : 'Owner Dashboard'}
                  </Link>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-2.5 text-sm font-semibold text-white"
                  >
                    <Store className="h-4 w-4" />
                    Register Pharmacy
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Consistent Central Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <MediConnectLogo dark />
              <p className="text-sm text-slate-400 leading-relaxed">
                One Platform. Every Pharmacy. Its Own Digital Identity. Connecting Indian patients
                with verified local medical stores and dedicated subdomain storefronts.
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Manual Licence Verification Before Listing
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wide uppercase mb-4">
                Discovery
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/pharmacies" className="hover:text-white inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" /> Find Verified Pharmacies
                  </Link>
                </li>
                <li>
                  <Link to="/medicines" className="hover:text-white inline-flex items-center gap-1.5">
                    <Pill className="h-3.5 w-3.5" /> Search Medicines
                  </Link>
                </li>
                <li>
                  <Link to="/store/apollo-care" className="hover:text-white">
                    Apollo Care (Pro Storefront)
                  </Link>
                </li>
                <li>
                  <Link to="/store/citycare" className="hover:text-white">
                    CityCare (Premium Storefront)
                  </Link>
                </li>
                <li>
                  <Link to="/store/lifeline" className="hover:text-white">
                    Lifeline (Basic Storefront)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wide uppercase mb-4">
                For Pharmacies
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/register" className="hover:text-white inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5" /> Register Your Medical Store
                  </Link>
                </li>
                <li>
                  <Link to="/plans" className="hover:text-white">
                    Storefront Subscription Plans
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white">
                    Owner & Admin Login
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white">
                    Multi-Tenant Architecture
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wide uppercase mb-4">
                Responsible Healthcare
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                MediConnect is a discovery & storefront SaaS platform. Stock availability is
                supplied by individual pharmacies and must be confirmed directly. Prescription (Rx)
                medicines are not offered as unrestricted consumer products and require valid
                prescriptions under applicable Indian Drugs and Cosmetics Act rules.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center text-sm font-semibold text-teal-400 hover:text-teal-300"
              >
                Contact Platform Support &rarr;
              </Link>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} MediConnect Technologies (Demo Prototype).</p>
            <p>One Platform &middot; Multiple Pharmacies &middot; Every Pharmacy Gets Its Own Digital Identity</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

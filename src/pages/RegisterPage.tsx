import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileUp,
  Globe,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../data/plans';
import { STOREFRONT_THEMES } from '../lib/themeEngine';
import { getPharmacySubdomain, slugifyPharmacyName } from '../lib/tenant';
import { isSlugAvailable } from '../services/api';
import { dispatchVerificationEmail, EmailDispatchResult } from '../services/verificationEmail';
import { PLATFORM_CONFIG } from '../config/platform';
import { formatCurrencyINR } from '../lib/utils';
import { BillingCycle, Pharmacy, PharmacyLicence, PlanId } from '../types';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra',
  'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal',
];

interface FormValues {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  address: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  isOpen24x7: boolean;
  drugLicenceNumber: string;
  licenceHolderName: string;
  licenceType: PharmacyLicence['licenceType'];
  licenceValidUntil: string;
  pharmacistName: string;
  pharmacistRegNumber: string;
  stateCouncil: string;
  qualification: string;
  experienceYears: number;
  ownerName: string;
  password: string;
  confirmPassword: string;
  declaration: boolean;
}

const STEPS = [
  { id: 1, title: 'Pharmacy & Licence', icon: Building2 },
  { id: 2, title: 'Pharmacist & Docs', icon: UserCheck },
  { id: 3, title: 'Storefront Plan', icon: Sparkles },
  { id: 4, title: 'Account & Review', icon: Lock },
];

export const RegisterPage: React.FC = () => {
  const { db, registerPharmacy, notify } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPlan = (searchParams.get('plan') as PlanId) || 'premium';
  const initialCycle = (searchParams.get('cycle') as BillingCycle) || 'monthly';

  const [step, setStep] = useState(1);
  const [planId, setPlanId] = useState<PlanId>(
    ['basic', 'premium', 'pro'].includes(initialPlan) ? initialPlan : 'premium'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    initialCycle === 'annual' ? 'annual' : 'monthly'
  );
  const [slugTouched, setSlugTouched] = useState(false);

  const [licenceDocName, setLicenceDocName] = useState('');
  const [licenceDocPreview, setLicenceDocPreview] = useState<string | undefined>();
  const [pharmacistPhotoUrl, setPharmacistPhotoUrl] = useState<string | undefined>();
  const [pharmacistDocName, setPharmacistDocName] = useState('');
  const [createdPharmacy, setCreatedPharmacy] = useState<Pharmacy | null>(null);
  const [emailDispatch, setEmailDispatch] = useState<EmailDispatchResult | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    mode: 'onBlur',
    defaultValues: {
      state: 'Karnataka',
      licenceType: 'Retail (Form 20 & 21)',
      licenceValidUntil: '2029-12-31',
      openingHours: '8:30 AM – 10:30 PM (Mon – Sun)',
      isOpen24x7: false,
      phone: PLATFORM_CONFIG.callNumber,
      whatsapp: PLATFORM_CONFIG.whatsappNumber,
      qualification: 'B.Pharm',
      experienceYears: 5,
      declaration: false,
    },
  });

  const watchedSlug = watch('slug') ?? '';
  const watchedName = watch('name') ?? '';
  const watchedPassword = watch('password') ?? '';
  const watched24x7 = watch('isOpen24x7');
  const slugAvailable = watchedSlug.length >= 3 && isSlugAvailable(db, watchedSlug);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue('name', val, { shouldValidate: true });
    if (!slugTouched) {
      setValue('slug', slugifyPharmacyName(val), { shouldValidate: true });
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'licence' | 'photo' | 'pharmacistDoc'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      notify('error', 'File too large', 'Please keep demo uploads under 4 MB.');
      return;
    }

    if (target === 'licence') {
      setLicenceDocName(file.name);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setLicenceDocPreview(String(reader.result));
        reader.readAsDataURL(file);
      } else {
        setLicenceDocPreview(undefined);
      }
    } else if (target === 'photo') {
      const reader = new FileReader();
      reader.onload = () => setPharmacistPhotoUrl(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      setPharmacistDocName(file.name);
    }
  };

  const nextStep = async () => {
    if (step === 1) {
      const valid = await trigger([
        'name',
        'slug',
        'address',
        'area',
        'city',
        'state',
        'pinCode',
        'phone',
        'email',
        'drugLicenceNumber',
        'licenceHolderName',
        'licenceValidUntil',
      ]);
      if (!valid) return;
      if (!slugAvailable) {
        notify('error', 'Subdomain unavailable', 'Please choose a different unique slug.');
        return;
      }
    }
    if (step === 2) {
      const valid = await trigger([
        'pharmacistName',
        'pharmacistRegNumber',
        'stateCouncil',
        'qualification',
        'experienceYears',
      ]);
      if (!valid) return;
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data: FormValues) => {
    if (data.password !== data.confirmPassword) {
      notify('error', 'Passwords do not match');
      return;
    }
    try {
      const payload = {
        name: data.name,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        address: data.address,
        area: data.area,
        city: data.city,
        state: data.state,
        pinCode: data.pinCode,
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        openingHours: data.openingHours,
        isOpen24x7: data.isOpen24x7,
        drugLicenceNumber: data.drugLicenceNumber,
        licenceHolderName: data.licenceHolderName,
        licenceType: data.licenceType,
        licenceValidUntil: data.licenceValidUntil,
        licenceDocumentName: licenceDocName || 'licence-certificate.pdf',
        licenceDocumentPreview: licenceDocPreview,
        pharmacistName: data.pharmacistName,
        pharmacistRegNumber: data.pharmacistRegNumber,
        stateCouncil: data.stateCouncil,
        qualification: data.qualification,
        experienceYears: Number(data.experienceYears) || 1,
        pharmacistPhotoUrl,
        pharmacistDocumentName: pharmacistDocName || 'pharmacist-registration.pdf',
        planId,
        billingCycle,
        ownerName: data.ownerName,
        password: data.password,
      };
      const result = registerPharmacy(payload);
      setCreatedPharmacy(result.pharmacy);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setSendingEmail(true);
      const dispatch = await dispatchVerificationEmail(result.pharmacy, payload);
      setEmailDispatch(dispatch);
      setSendingEmail(false);
    } catch (err) {
      setSendingEmail(false);
      notify('error', 'Registration failed', err instanceof Error ? err.message : 'Please check your inputs.');
    }
  };

  if (createdPharmacy) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 sm:p-10 shadow-elevated text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 border border-amber-200 text-amber-600">
            <Clock className="h-8 w-8" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
              Status: Pending Verification
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Application Submitted for {createdPharmacy.name}
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
              Thank you for registering! Your reserved subdomain is{' '}
              <code className="font-mono font-semibold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded">
                {createdPharmacy.subdomain}
              </code>
              . Store details have been prepared for verification at{' '}
              <strong className="text-slate-900">{PLATFORM_CONFIG.verificationEmail}</strong>.
            </p>
          </div>

          {/* Email Verification Dispatch Card */}
          <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5 text-left text-xs text-slate-700 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-teal-950 flex items-center gap-1.5 text-sm">
                <MailCheck className="h-4 w-4 text-teal-700" />
                Verification Email &rarr; {PLATFORM_CONFIG.verificationEmail}
              </p>
              <span className="rounded-full bg-white border border-teal-200 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                {sendingEmail ? 'Sending...' : emailDispatch?.sent ? 'Dispatched' : 'Ready'}
              </span>
            </div>
            <p className="text-slate-700">
              {sendingEmail
                ? `Dispatching store details & Verify button to ${PLATFORM_CONFIG.verificationEmail}...`
                : emailDispatch?.detail}
            </p>
            {emailDispatch && (
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={emailDispatch.verifyUrl.replace(window.location.origin, '')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white shadow-sm"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Verify Store Now
                </Link>
                <a
                  href={emailDispatch.mailtoUrl}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white hover:bg-teal-50 px-4 py-2 text-xs font-bold text-teal-900"
                >
                  <Mail className="h-3.5 w-3.5" /> Open Email App ({PLATFORM_CONFIG.verificationEmail})
                </a>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-left text-xs text-slate-700 space-y-2">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> What happens next?
            </p>
            <p>
              1. Clicking <strong>Verify Store Now</strong> (or the Verify link sent to{' '}
              <strong>{PLATFORM_CONFIG.verificationEmail}</strong>) immediately approves{' '}
              <strong>{createdPharmacy.name}</strong> and activates its public storefront.
            </p>
            <p>
              2. You can also manage inventory, profile, and QR codes anytime from your Owner
              Dashboard.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-xl bg-teal-700 hover:bg-teal-800 px-6 py-3 text-sm font-bold text-white"
            >
              Open Owner Dashboard
            </button>
            <Link
              to="/login"
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-bold text-slate-800"
            >
              Switch to Demo Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Pharmacy Onboarding
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Register Your Pharmacy on MediConnect
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Submit licence and registered pharmacist details to reserve your dedicated subdomain.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8 grid grid-cols-4 gap-2 sm:gap-3">
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => s.id < step && setStep(s.id)}
              className={`flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 rounded-xl border p-2.5 sm:p-3 text-left transition-all ${
                active
                  ? 'border-teal-600 bg-teal-50 text-teal-900 shadow-sm'
                  : done
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 cursor-pointer'
                  : 'border-slate-200 bg-white text-slate-400 cursor-default'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white'
                    : done
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : s.id}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-center sm:text-left leading-tight">
                {s.title}
              </span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card space-y-6"
      >
        {/* STEP 1: Pharmacy & Licence */}
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              1. Pharmacy Details &amp; Drug Licence
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Medical Store Name *
                </label>
                <input
                  {...register('name', { required: 'Store name is required' })}
                  onChange={handleNameChange}
                  placeholder="e.g. HealthFirst Pharmacy"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Desired Storefront Subdomain *
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-teal-500 overflow-hidden">
                  <span className="pl-3.5 text-slate-400">
                    <Globe className="h-4 w-4" />
                  </span>
                  <input
                    {...register('slug', {
                      required: 'Subdomain slug is required',
                      minLength: { value: 3, message: 'At least 3 characters' },
                      pattern: {
                        value: /^[a-z0-9-]+$/,
                        message: 'Only lowercase letters, numbers, and hyphens allowed',
                      },
                    })}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setValue('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''), {
                        shouldValidate: true,
                      });
                    }}
                    placeholder="healthfirst"
                    className="flex-1 bg-transparent px-2.5 py-2.5 text-sm font-mono outline-none"
                  />
                  <span className="bg-slate-100 border-l border-slate-200 px-3 py-2.5 text-xs font-mono font-semibold text-slate-600">
                    .mediconnect.in
                  </span>
                </div>
                {watchedSlug.length >= 3 && (
                  <p
                    className={`mt-1 text-xs font-medium ${
                      slugAvailable ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {slugAvailable
                      ? `Available: ${getPharmacySubdomain(watchedSlug)}`
                      : `Subdomain "${watchedSlug}.mediconnect.in" is already taken.`}
                  </p>
                )}
                {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Complete Street Address *
                </label>
                <input
                  {...register('address', { required: 'Address is required' })}
                  placeholder="Shop No., Building Name, Road"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-rose-600">{errors.address.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Area / Locality *
                </label>
                <input
                  {...register('area', { required: 'Area is required' })}
                  placeholder="e.g. Jayanagar"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
                <input
                  {...register('city', { required: 'City is required' })}
                  placeholder="e.g. Bengaluru"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">State *</label>
                <select
                  {...register('state', { required: true })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN Code *
                </label>
                <input
                  {...register('pinCode', {
                    required: 'PIN code required',
                    pattern: { value: /^\d{6}$/, message: 'Enter valid 6-digit Indian PIN code' },
                  })}
                  placeholder="560011"
                  maxLength={6}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.pinCode && (
                  <p className="mt-1 text-xs text-rose-600">{errors.pinCode.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Phone *
                </label>
                <input
                  {...register('phone', { required: 'Contact phone is required' })}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Valid email required' },
                  })}
                  placeholder="owner@yourpharmacy.in"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Number (for Premium/Pro)
                </label>
                <input
                  {...register('whatsapp')}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                  <input type="checkbox" {...register('isOpen24x7')} className="accent-teal-700" />
                  Pharmacy operates 24x7
                </label>
              </div>

              {!watched24x7 && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Opening Hours
                  </label>
                  <input
                    {...register('openingHours')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                  />
                </div>
              )}

              <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-3">
                  Drug Licence Details (Restricted Admin Verification)
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Drug Licence Number *
                </label>
                <input
                  {...register('drugLicenceNumber', { required: 'Drug licence number required' })}
                  placeholder="e.g. KA-B12-20B-123456"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono uppercase focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.drugLicenceNumber && (
                  <p className="mt-1 text-xs text-rose-600">{errors.drugLicenceNumber.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Licence Holder&apos;s Full Name *
                </label>
                <input
                  {...register('licenceHolderName', { required: 'Licence holder name required' })}
                  placeholder="Full legal name on licence"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Licence Type
                </label>
                <select
                  {...register('licenceType')}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                >
                  <option value="Retail (Form 20 & 21)">Retail (Form 20 &amp; 21)</option>
                  <option value="Wholesale & Retail (Form 20B & 21B)">
                    Wholesale &amp; Retail (Form 20B &amp; 21B)
                  </option>
                  <option value="24x7 Retail">24x7 Retail</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Valid Until *
                </label>
                <input
                  type="date"
                  {...register('licenceValidUntil', { required: 'Expiry date required' })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Registered Pharmacist & Documents */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              2. Registered Pharmacist &amp; Supporting Documents
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Pharmacist Full Name *
                </label>
                <input
                  {...register('pharmacistName', { required: 'Pharmacist name is required' })}
                  placeholder="e.g. Dr. Aditi Kulkarni"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.pharmacistName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.pharmacistName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Pharmacist Registration Number *
                </label>
                <input
                  {...register('pharmacistRegNumber', { required: 'Registration number required' })}
                  placeholder="e.g. KSPC-48210"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono uppercase focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State Pharmacy Council *
                </label>
                <input
                  {...register('stateCouncil', { required: 'State council required' })}
                  placeholder="e.g. Karnataka State Pharmacy Council"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Qualification *
                  </label>
                  <select
                    {...register('qualification', { required: true })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none"
                  >
                    <option>D.Pharm</option>
                    <option>B.Pharm</option>
                    <option>M.Pharm</option>
                    <option>Pharm.D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Exp. (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    {...register('experienceYears')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 hover:border-teal-400 bg-slate-50 p-4 text-center cursor-pointer transition-colors">
                {pharmacistPhotoUrl ? (
                  <img
                    src={pharmacistPhotoUrl}
                    alt="Pharmacist preview"
                    className="h-16 w-16 rounded-xl object-cover mb-2 border border-slate-200"
                  />
                ) : (
                  <FileUp className="h-7 w-7 text-teal-600 mb-2" />
                )}
                <span className="text-xs font-bold text-slate-800">Pharmacist Photo</span>
                <span className="mt-0.5 text-[11px] text-slate-500">JPG / PNG (optional demo)</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'photo')}
                />
              </label>

              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 hover:border-teal-400 bg-slate-50 p-4 text-center cursor-pointer transition-colors">
                <FileUp className="h-7 w-7 text-teal-600 mb-2" />
                <span className="text-xs font-bold text-slate-800">Drug Licence Copy</span>
                <span className="mt-0.5 text-[11px] text-slate-500 truncate max-w-full">
                  {licenceDocName || 'PDF / Image'}
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'licence')}
                />
              </label>

              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 hover:border-teal-400 bg-slate-50 p-4 text-center cursor-pointer transition-colors">
                <FileUp className="h-7 w-7 text-teal-600 mb-2" />
                <span className="text-xs font-bold text-slate-800">Pharmacist Certificate</span>
                <span className="mt-0.5 text-[11px] text-slate-500 truncate max-w-full">
                  {pharmacistDocName || 'PDF / Image'}
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'pharmacistDoc')}
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <strong className="text-slate-800">Security Note:</strong> In production, uploaded
              documents are encrypted and stored in private cloud storage accessible strictly to
              authorized verification admins. In this browser prototype, files remain local to your
              browser session.
            </div>
          </div>
        )}

        {/* STEP 3: Subscription Plan */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  3. Select Your Storefront Plan
                </h2>
                <p className="text-xs text-slate-500">
                  Determines the design theme &amp; features of your individual subdomain website.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    billingCycle === 'annual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Annual (Save 16%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const selected = planId === plan.id;
                const theme = STOREFRONT_THEMES[plan.id];
                const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnual;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={`flex flex-col text-left rounded-2xl border-2 p-4 transition-all ${
                      selected
                        ? 'border-teal-600 bg-teal-50/40 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex gap-1.5 mb-3 w-full">
                      {theme.paletteSwatches.slice(0, 3).map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 flex-1 rounded-full"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between w-full">
                      <span className="text-base font-extrabold text-slate-900">{plan.name}</span>
                      {selected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-700 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{theme.label}</p>
                    <p className="mt-3 text-2xl font-extrabold text-slate-900">
                      {formatCurrencyINR(price)}
                      <span className="text-xs font-medium text-slate-500">
                        /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                      </span>
                    </p>
                    <ul className="mt-3 space-y-1.5 text-[11px] text-slate-600">
                      {plan.features.slice(0, 4).map((f) => (
                        <li key={f} className="flex items-start gap-1.5">
                          <Check className="h-3 w-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Account & Review */}
        {step === 4 && (
          <div className="space-y-5 animate-fade-in">
            <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              4. Owner Account &amp; Review
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Owner&apos;s Full Name *
                </label>
                <input
                  {...register('ownerName', { required: 'Owner name is required' })}
                  placeholder="Full name for dashboard login"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Storefront Tagline (Optional)
                </label>
                <input
                  {...register('tagline')}
                  placeholder="e.g. Caring for Your Family Since 2010"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short About Description (Optional)
                </label>
                <input
                  {...register('description')}
                  placeholder="Brief overview shown on storefront"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Password *
                </label>
                <input
                  type="password"
                  {...register('password', {
                    required: 'Password required',
                    minLength: { value: 6, message: 'At least 6 characters' },
                  })}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  {...register('confirmPassword', {
                    required: 'Please confirm password',
                    validate: (v) => v === watchedPassword || 'Passwords do not match',
                  })}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">Application Summary</p>
              <p>
                Store: <strong>{watchedName || '—'}</strong> &middot; Subdomain:{' '}
                <code className="font-mono text-teal-700">
                  {watchedSlug || '—'}.mediconnect.in
                </code>
              </p>
              <p>
                Selected Plan: <strong className="uppercase">{planId}</strong> ({billingCycle})
                &middot; Initial Status: <strong className="text-amber-700">Pending Verification</strong>
              </p>
            </div>

            <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                {...register('declaration', {
                  required: 'You must confirm accuracy of submitted licence details',
                })}
                className="accent-teal-700 mt-0.5"
              />
              <span>
                I confirm that the submitted drug licence and registered pharmacist information is
                accurate, and I understand that public listing and QR storefront access activate
                only after manual verification by MediConnect.
              </span>
            </label>
            {errors.declaration && (
              <p className="text-xs text-rose-600">{errors.declaration.message}</p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-4 py-2.5 text-sm font-semibold text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-6 py-2.5 text-sm font-bold text-white"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-6 py-2.5 text-sm font-bold text-white shadow-sm"
            >
              <ShieldCheck className="h-4 w-4" /> Submit for Verification
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

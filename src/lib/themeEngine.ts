import { PlanId } from '../types';

export interface StorefrontThemeConfig {
  id: PlanId;
  name: string;
  label: string;
  description: string;
  paletteSwatches: string[];
  classes: {
    pageBg: string;
    headerBg: string;
    headerBorder: string;
    headerText: string;
    navActive: string;
    brandIconBg: string;
    brandIconText: string;
    heroBg: string;
    heroText: string;
    heroSubtext: string;
    heroBadge: string;
    heroAccentBlob: string;
    primaryButton: string;
    secondaryButton: string;
    whatsappButton: string;
    accentText: string;
    accentSoftBg: string;
    accentBorder: string;
    cardBg: string;
    cardBorder: string;
    cardHover: string;
    badgeVerified: string;
    badgePlan: string;
    chipActive: string;
    chipInactive: string;
    promoBg: string;
    promoText: string;
    sectionHeading: string;
    footerBg: string;
    footerText: string;
    inputFocus: string;
  };
  features: {
    showPromotionalBanners: boolean;
    showMultiplePromos: boolean;
    showFeaturedSection: boolean;
    showWhatsappButton: boolean;
    showEnhancedFilters: boolean;
    showEditorialStats: boolean;
    showServiceStrip: boolean;
    showFloatingMetricsDock: boolean;
    showViewModeToggle: boolean;
    showPerCardWhatsapp: boolean;
  };
}

export const STOREFRONT_THEMES: Record<PlanId, StorefrontThemeConfig> = {
  basic: {
    id: 'basic',
    name: 'Basic',
    label: 'Soft Green & White',
    description: 'Clean, minimal, and trustworthy layout focused on essential pharmacy discovery.',
    paletteSwatches: ['#15803d', '#16a34a', '#dcfce7', '#ffffff'],
    classes: {
      pageBg: 'bg-[#f7fbf8] text-slate-900',
      headerBg: 'bg-white',
      headerBorder: 'border-emerald-100',
      headerText: 'text-slate-900',
      navActive: 'text-emerald-700 font-semibold',
      brandIconBg: 'bg-emerald-600',
      brandIconText: 'text-white',
      heroBg: 'bg-gradient-to-br from-emerald-50 via-white to-green-50 border-b border-emerald-100',
      heroText: 'text-slate-900',
      heroSubtext: 'text-slate-600',
      heroBadge: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      heroAccentBlob: 'bg-emerald-200/35',
      primaryButton: 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm',
      secondaryButton: 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200',
      whatsappButton: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      accentText: 'text-emerald-700',
      accentSoftBg: 'bg-emerald-50',
      accentBorder: 'border-emerald-200',
      cardBg: 'bg-white',
      cardBorder: 'border-emerald-100',
      cardHover: 'hover:border-emerald-300 hover:shadow-md',
      badgeVerified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      badgePlan: 'bg-green-100 text-green-800',
      chipActive: 'bg-emerald-700 text-white border-emerald-700',
      chipInactive: 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50',
      promoBg: 'bg-emerald-700',
      promoText: 'text-white',
      sectionHeading: 'text-slate-900',
      footerBg: 'bg-emerald-950',
      footerText: 'text-emerald-100',
      inputFocus: 'focus:ring-emerald-500/30 focus:border-emerald-500',
    },
    features: {
      showPromotionalBanners: false,
      showMultiplePromos: false,
      showFeaturedSection: false,
      showWhatsappButton: false,
      showEnhancedFilters: false,
      showEditorialStats: false,
      showServiceStrip: false,
      showFloatingMetricsDock: false,
      showViewModeToggle: false,
      showPerCardWhatsapp: false,
    },
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    label: 'Teal, Ocean Blue & Glass White',
    description: 'Modern, elevated storefront with glassmorphic cards, service highlights, promotional spotlight, and WhatsApp.',
    paletteSwatches: ['#0f766e', '#0284c7', '#e0f2fe', '#ffffff'],
    classes: {
      pageBg: 'bg-gradient-to-b from-[#eff8fb] via-[#f6fbfd] to-white text-slate-900',
      headerBg: 'bg-white/90 backdrop-blur-xl shadow-sm',
      headerBorder: 'border-cyan-200/70',
      headerText: 'text-slate-900',
      navActive: 'text-teal-700 font-bold',
      brandIconBg: 'bg-gradient-to-br from-teal-500 via-teal-600 to-sky-600 shadow-md shadow-teal-600/20',
      brandIconText: 'text-white',
      heroBg: 'bg-gradient-to-br from-[#083344] via-[#0f766e] to-[#0369a1] text-white',
      heroText: 'text-white',
      heroSubtext: 'text-cyan-50/90',
      heroBadge: 'bg-white/15 text-cyan-50 border border-cyan-200/30 backdrop-blur-md shadow-sm',
      heroAccentBlob: 'bg-cyan-300/25',
      primaryButton: 'bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white shadow-md shadow-teal-700/20',
      secondaryButton: 'bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md',
      whatsappButton: 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-md shadow-emerald-600/20',
      accentText: 'text-teal-700',
      accentSoftBg: 'bg-gradient-to-r from-cyan-50 to-sky-50',
      accentBorder: 'border-cyan-200',
      cardBg: 'bg-white/95 backdrop-blur-sm',
      cardBorder: 'border-cyan-100/90',
      cardHover: 'hover:border-teal-400/70 hover:shadow-xl hover:shadow-cyan-900/10 hover:-translate-y-1',
      badgeVerified: 'bg-teal-50 text-teal-800 border border-teal-200',
      badgePlan: 'bg-sky-100 text-sky-900',
      chipActive: 'bg-gradient-to-r from-teal-600 to-sky-600 text-white border-transparent shadow-md shadow-teal-600/20',
      chipInactive: 'bg-white text-slate-700 border-cyan-200 hover:border-teal-400 hover:text-teal-800 hover:bg-cyan-50/40',
      promoBg: 'bg-gradient-to-r from-[#0c4a6e] via-[#0f766e] to-[#0284c7]',
      promoText: 'text-white',
      sectionHeading: 'text-slate-900',
      footerBg: 'bg-gradient-to-b from-slate-900 to-[#06232e]',
      footerText: 'text-cyan-100/80',
      inputFocus: 'focus:ring-teal-500/30 focus:border-teal-500',
    },
    features: {
      showPromotionalBanners: true,
      showMultiplePromos: false,
      showFeaturedSection: true,
      showWhatsappButton: true,
      showEnhancedFilters: true,
      showEditorialStats: false,
      showServiceStrip: true,
      showFloatingMetricsDock: false,
      showViewModeToggle: false,
      showPerCardWhatsapp: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    label: 'Royal Purple, Midnight Indigo & Gold',
    description: 'Flagship luxury storefront with floating metrics dock, bento campaigns, grid/table switcher, and instant WhatsApp actions.',
    paletteSwatches: ['#4c1d95', '#7c3aed', '#f59e0b', '#faf5ff'],
    classes: {
      pageBg: 'bg-gradient-to-b from-[#f6f3fc] via-[#faf8fe] to-white text-slate-900',
      headerBg: 'bg-white/90 backdrop-blur-xl shadow-sm',
      headerBorder: 'border-purple-200/70',
      headerText: 'text-[#1e0b36]',
      navActive: 'text-purple-800 font-bold',
      brandIconBg: 'bg-gradient-to-br from-[#2e1065] via-purple-700 to-indigo-800 ring-2 ring-amber-300/60 shadow-md shadow-purple-900/20',
      brandIconText: 'text-amber-300',
      heroBg: 'bg-gradient-to-br from-[#190636] via-[#3b0764] to-[#1e1b4b] text-white',
      heroText: 'text-white',
      heroSubtext: 'text-purple-100/90',
      heroBadge: 'bg-amber-400/15 text-amber-200 border border-amber-300/40 backdrop-blur-md shadow-sm',
      heroAccentBlob: 'bg-fuchsia-500/25',
      primaryButton: 'bg-gradient-to-r from-[#4c1d95] via-purple-700 to-indigo-700 hover:from-[#3b0764] hover:to-indigo-800 text-white shadow-lg shadow-purple-900/25',
      secondaryButton: 'bg-white/10 hover:bg-white/20 text-white border border-purple-200/30 backdrop-blur-md',
      whatsappButton: 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-md shadow-emerald-900/20',
      accentText: 'text-purple-800',
      accentSoftBg: 'bg-gradient-to-r from-purple-50 to-amber-50/60',
      accentBorder: 'border-purple-200',
      cardBg: 'bg-white',
      cardBorder: 'border-purple-100',
      cardHover: 'hover:border-purple-400/70 hover:shadow-2xl hover:shadow-purple-950/10 hover:-translate-y-1',
      badgeVerified: 'bg-amber-50 text-amber-900 border border-amber-300/80',
      badgePlan: 'bg-gradient-to-r from-purple-100 to-amber-100 text-purple-950 border border-amber-200/80',
      chipActive: 'bg-gradient-to-r from-[#4c1d95] to-indigo-700 text-white border-transparent shadow-md shadow-purple-900/20',
      chipInactive: 'bg-white text-slate-700 border-purple-200 hover:border-purple-400 hover:text-purple-900 hover:bg-purple-50/50',
      promoBg: 'bg-gradient-to-br from-[#2e1065] via-[#4c1d95] to-[#312e81]',
      promoText: 'text-white',
      sectionHeading: 'text-[#1e0b36]',
      footerBg: 'bg-gradient-to-b from-[#1a0b38] to-[#0f0524]',
      footerText: 'text-purple-200/90',
      inputFocus: 'focus:ring-purple-500/30 focus:border-purple-600',
    },
    features: {
      showPromotionalBanners: true,
      showMultiplePromos: true,
      showFeaturedSection: true,
      showWhatsappButton: true,
      showEnhancedFilters: true,
      showEditorialStats: true,
      showServiceStrip: true,
      showFloatingMetricsDock: true,
      showViewModeToggle: true,
      showPerCardWhatsapp: true,
    },
  },
};

export function getStorefrontTheme(planId: PlanId): StorefrontThemeConfig {
  return STOREFRONT_THEMES[planId] ?? STOREFRONT_THEMES.basic;
}

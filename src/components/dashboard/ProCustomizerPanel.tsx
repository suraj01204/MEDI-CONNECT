import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Lock,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Pharmacy,
  ProAccentPreset,
  ProLayoutTemplate,
  ProTypography,
  SeasonalTheme,
  StorefrontCustomization,
  StorefrontSectionId,
} from '../../types';
import { getPharmacyPreviewPath } from '../../lib/tenant';

const DEFAULT_CFG: StorefrontCustomization = {
  template: 'editorial',
  accentPreset: 'champagne',
  typography: 'editorial',
  seasonalTheme: 'none',
  sectionOrder: ['offers', 'featured', 'catalogue', 'pharmacist', 'location'],
  customBannerHeadline: '',
  customBannerSubtext: '',
};

const SECTION_LABELS: Record<StorefrontSectionId, string> = {
  offers: 'Promotional Campaigns & Spotlight',
  featured: 'Flagship Featured Medicines',
  catalogue: 'Full Medicine Showcase & Categories',
  pharmacist: 'Registered Pharmacist Spotlight',
  location: 'Store Location, Map & Concierge',
};

interface ProCustomizerPanelProps {
  pharmacy: Pharmacy;
  hasProAccess: boolean;
  onSaveConfig: (cfg: StorefrontCustomization) => void;
  onGoToSubscription: () => void;
}

export const ProCustomizerPanel: React.FC<ProCustomizerPanelProps> = ({
  pharmacy,
  hasProAccess,
  onSaveConfig,
  onGoToSubscription,
}) => {
  const [cfg, setCfg] = useState<StorefrontCustomization>(() => ({
    ...DEFAULT_CFG,
    ...pharmacy.storefrontConfig,
  }));
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  if (!hasProAccess) {
    return (
      <div className="rounded-2xl border border-dashed border-purple-300 bg-purple-50/50 p-10 text-center space-y-3">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
          <Lock className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-900">
          Luxury Storefront Customizer is a Pro Feature
        </h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Upgrade to the <strong>Pro</strong> plan to unlock layout templates, champagne/silver/lavender
          accents, custom typography, seasonal themes, drag-and-drop section ordering, and live
          desktop/mobile preview.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onGoToSubscription}
            className="rounded-xl bg-purple-700 hover:bg-purple-800 px-5 py-2.5 text-sm font-bold text-white"
          >
            View Pro Plan
          </button>
          <Link
            to={`${getPharmacyPreviewPath(pharmacy.slug)}`}
            className="rounded-xl border border-purple-200 bg-white hover:bg-purple-50 px-5 py-2.5 text-sm font-bold text-purple-900"
          >
            Open Storefront
          </Link>
        </div>
      </div>
    );
  }

  const moveSection = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= cfg.sectionOrder.length) return;
    const copy = [...cfg.sectionOrder];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setCfg({ ...cfg, sectionOrder: copy });
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const copy = [...cfg.sectionOrder];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    setCfg({ ...cfg, sectionOrder: copy });
    setDragIndex(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      {/* Controls */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-purple-700">
              <Sparkles className="h-3.5 w-3.5" /> Pro Storefront Studio
            </span>
            <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Customize Layout, Theme &amp; Section Order
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSaveConfig(cfg)}
            className="rounded-xl bg-purple-700 hover:bg-purple-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            Save Customization
          </button>
        </div>

        {/* Layout Template */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            1. Pro Layout Template
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                { id: 'editorial', label: 'Editorial Flagship', desc: 'Serif headlines & refined contrast' },
                { id: 'showcase', label: 'Luxury Showcase', desc: 'Bold product & offer focus' },
                { id: 'clinical', label: 'Clinical Precision', desc: 'Structured dispensary feel' },
              ] as Array<{ id: ProLayoutTemplate; label: string; desc: string }>
            ).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setCfg({ ...cfg, template: tpl.id })}
                className={`rounded-xl border p-3 text-left transition-all ${
                  cfg.template === tpl.id
                    ? 'border-purple-600 bg-purple-50 text-purple-950 shadow-sm'
                    : 'border-slate-200 hover:border-purple-300'
                }`}
              >
                <p className="text-xs font-bold">{tpl.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{tpl.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Accent & Typography */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              2. Accent Colour
            </label>
            <div className="flex gap-2">
              {(
                [
                  { id: 'champagne', label: 'Champagne', swatch: '#f59e0b' },
                  { id: 'silver', label: 'Silver', swatch: '#cbd5e1' },
                  { id: 'lavender', label: 'Lavender', swatch: '#c084fc' },
                ] as Array<{ id: ProAccentPreset; label: string; swatch: string }>
              ).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setCfg({ ...cfg, accentPreset: a.id })}
                  className={`flex-1 rounded-xl border p-2.5 flex items-center gap-2 text-xs font-semibold ${
                    cfg.accentPreset === a.id
                      ? 'border-purple-600 bg-purple-50 text-purple-950'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-full shrink-0" style={{ backgroundColor: a.swatch }} />
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              3. Typography
            </label>
            <select
              value={cfg.typography}
              onChange={(e) => setCfg({ ...cfg, typography: e.target.value as ProTypography })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-purple-600"
            >
              <option value="editorial">Editorial (Sophisticated Serif)</option>
              <option value="modern">Modern Clean Sans</option>
              <option value="futuristic">Futuristic Wide Tracking</option>
            </select>
          </div>
        </div>

        {/* Seasonal & Custom Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              4. Seasonal Theme
            </label>
            <select
              value={cfg.seasonalTheme}
              onChange={(e) => setCfg({ ...cfg, seasonalTheme: e.target.value as SeasonalTheme })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-purple-600"
            >
              <option value="none">None (Default)</option>
              <option value="monsoon">Monsoon Care Readiness</option>
              <option value="winter">Winter Immunity &amp; Respiratory</option>
              <option value="wellness">Preventive Wellness Season</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Custom Spotlight Headline
            </label>
            <input
              type="text"
              value={cfg.customBannerHeadline ?? ''}
              onChange={(e) => setCfg({ ...cfg, customBannerHeadline: e.target.value })}
              placeholder="e.g. Dedicated Chronic Care Desk"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-purple-600"
            />
          </div>
        </div>

        {/* Drag-and-Drop Section Ordering */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            5. Drag &amp; Drop Section Ordering
          </label>
          <div className="space-y-2">
            {cfg.sectionOrder.map((sec, idx) => (
              <div
                key={sec}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 hover:bg-purple-50/40 px-3.5 py-2.5 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center gap-2.5">
                  <GripVertical className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-800">{SECTION_LABELS[sec]}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                    aria-label="Move section up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === cfg.sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                    aria-label="Move section down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Desktop & Mobile Preview */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-200">
            <Palette className="h-4 w-4 text-amber-300" /> Live Preview Frame
          </div>
          <div className="inline-flex rounded-lg bg-slate-800 p-1 text-xs">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                previewDevice === 'desktop' ? 'bg-purple-600 text-white' : 'text-slate-400'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                previewDevice === 'mobile' ? 'bg-purple-600 text-white' : 'text-slate-400'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-2">
          <div
            className={`rounded-2xl overflow-hidden border border-purple-400/30 bg-[#f6f3fc] text-slate-900 shadow-2xl transition-all duration-300 ${
              previewDevice === 'mobile' ? 'w-[270px]' : 'w-full'
            }`}
          >
            <div className="bg-gradient-to-br from-[#070b1a] via-[#260b4d] to-[#1e1b4b] p-4 text-white">
              <p className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                {cfg.template} · {cfg.accentPreset}
              </p>
              <p className={`mt-1 text-base font-extrabold ${cfg.typography === 'editorial' ? 'font-serif' : ''}`}>
                {pharmacy.name}
              </p>
              <p className="text-[11px] text-purple-200 truncate">{pharmacy.tagline}</p>
            </div>
            <div className="p-3 space-y-2">
              {cfg.sectionOrder.map((sec, idx) => (
                <div
                  key={sec}
                  className="rounded-lg border border-purple-100 bg-white px-3 py-2 flex items-center justify-between text-[11px]"
                >
                  <span className="font-semibold text-slate-800">{SECTION_LABELS[sec]}</span>
                  <span className="text-[10px] font-bold text-purple-700">#{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Link
          to={getPharmacyPreviewPath(pharmacy.slug)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 py-2.5 text-xs font-extrabold text-slate-950 transition-colors"
        >
          Open Full Storefront Preview
        </Link>
      </div>
    </div>
  );
};

import { ShopSettings } from '../types/index.js';

export type ThemePresetId = NonNullable<ShopSettings['themePreset']>;

export interface ShopThemeConfig {
  id: ThemePresetId;
  labelEn: string;
  labelUr: string;
  swatchPrimary: string;
  swatchAccent: string;
  themeColorMeta: string;
  pageBg: string;
  ribbonBg: string;
  brandBadge: string;
  activeNav: string;
  cartBtn: string;
  heroSection: string;
}

export const SHOP_THEMES: Record<ThemePresetId, ShopThemeConfig> = {
  emerald_gold: {
    id: 'emerald_gold',
    labelEn: 'Khanewal Emerald & Gold',
    labelUr: 'خانیوال سبز و سنہری (کلاسک)',
    swatchPrimary: '#064e3b',
    swatchAccent: '#fbbf24',
    themeColorMeta: '#166534',
    pageBg: 'bg-[#fafaf8]',
    ribbonBg: 'bg-emerald-900 text-emerald-50',
    brandBadge: 'bg-gradient-to-br from-emerald-800 to-emerald-600 text-amber-300 border-emerald-500/30',
    activeNav: 'bg-emerald-800 text-white',
    cartBtn: 'bg-emerald-800 hover:bg-emerald-900 border-emerald-600',
    heroSection: 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white',
  },
  royal_green: {
    id: 'royal_green',
    labelEn: 'Fresh Garden Green',
    labelUr: 'تازہ باغیچہ سبز',
    swatchPrimary: '#14532d',
    swatchAccent: '#facc15',
    themeColorMeta: '#14532d',
    pageBg: 'bg-[#f6faf6]',
    ribbonBg: 'bg-green-950 text-green-50',
    brandBadge: 'bg-gradient-to-br from-green-800 to-lime-700 text-yellow-200 border-green-500/30',
    activeNav: 'bg-green-800 text-white',
    cartBtn: 'bg-green-800 hover:bg-green-900 border-green-600',
    heroSection: 'bg-gradient-to-br from-green-950 via-green-900 to-teal-900 text-white',
  },
  saffron_harvest: {
    id: 'saffron_harvest',
    labelEn: 'Mandi Forest & Saffron',
    labelUr: 'منڈی فارسٹ و زعفرانی',
    swatchPrimary: '#1b4332',
    swatchAccent: '#f59e0b',
    themeColorMeta: '#1b4332',
    pageBg: 'bg-[#fdfaf3]',
    ribbonBg: 'bg-stone-900 text-amber-100',
    brandBadge: 'bg-gradient-to-br from-emerald-900 to-amber-700 text-amber-200 border-amber-400/40',
    activeNav: 'bg-amber-700 text-white',
    cartBtn: 'bg-emerald-900 hover:bg-stone-900 border-amber-500/60',
    heroSection: 'bg-gradient-to-br from-stone-900 via-emerald-950 to-amber-950 text-white',
  },
  sky_fresh: {
    id: 'sky_fresh',
    labelEn: 'Deep Teal & Mint',
    labelUr: 'گہرا نیلگوں و پودینہ',
    swatchPrimary: '#134e4a',
    swatchAccent: '#fbbf24',
    themeColorMeta: '#134e4a',
    pageBg: 'bg-[#f4fbfa]',
    ribbonBg: 'bg-teal-950 text-teal-50',
    brandBadge: 'bg-gradient-to-br from-teal-800 to-cyan-700 text-amber-300 border-teal-500/30',
    activeNav: 'bg-teal-800 text-white',
    cartBtn: 'bg-teal-800 hover:bg-teal-900 border-teal-600',
    heroSection: 'bg-gradient-to-br from-teal-950 via-teal-900 to-cyan-900 text-white',
  },
  midnight_slate: {
    id: 'midnight_slate',
    labelEn: 'Modern Charcoal & Emerald',
    labelUr: 'ماڈرن چارکول و سبز',
    swatchPrimary: '#0f172a',
    swatchAccent: '#10b981',
    themeColorMeta: '#0f172a',
    pageBg: 'bg-slate-50',
    ribbonBg: 'bg-slate-950 text-slate-100',
    brandBadge: 'bg-gradient-to-br from-slate-900 to-emerald-800 text-emerald-300 border-emerald-500/40',
    activeNav: 'bg-slate-900 text-white',
    cartBtn: 'bg-slate-900 hover:bg-slate-800 border-emerald-500',
    heroSection: 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white',
  },
};

export function getShopTheme(preset?: string): ShopThemeConfig {
  if (preset && preset in SHOP_THEMES) {
    return SHOP_THEMES[preset as ThemePresetId];
  }
  return SHOP_THEMES.emerald_gold;
}

import { cloneSeedMenus, SEED_IMAGE_MAP } from '../data/seedMenus';
import type { AksesTag, BudgetTag, MenuItem, ThemeMode, TipeTag } from '../types';

export const MENUS_STORAGE_KEY = 'duelmakan_menus_v1';
export const THEME_STORAGE_KEY = 'duelmakan_theme_v1';

const VALID_BUDGETS = new Set<BudgetTag>(['hemat', 'menengah', 'bebas']);
const VALID_TIPES = new Set<TipeTag>(['kuah', 'kering']);
const VALID_AKSES = new Set<AksesTag>(['jalan', 'motor', 'online']);

function isValidMenuItem(value: unknown): value is MenuItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || !item.id.trim()) return false;
  if (typeof item.nama !== 'string' || !item.nama.trim()) return false;
  if (!VALID_BUDGETS.has(item.budget as BudgetTag)) return false;
  if (!VALID_TIPES.has(item.tipe as TipeTag)) return false;
  if (!VALID_AKSES.has(item.akses as AksesTag)) return false;
  if (item.catatan !== undefined && typeof item.catatan !== 'string') return false;
  if (item.mapsUrl !== undefined && typeof item.mapsUrl !== 'string') return false;
  if (item.imageUrl !== undefined && typeof item.imageUrl !== 'string') return false;
  if (item.terakhirDipilih !== undefined && typeof item.terakhirDipilih !== 'string') return false;
  return true;
}

export function loadMenus(): MenuItem[] {
  if (typeof window === 'undefined') {
    return cloneSeedMenus();
  }
  try {
    const raw = window.localStorage.getItem(MENUS_STORAGE_KEY);
    if (!raw) {
      const seed = cloneSeedMenus();
      saveMenus(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seed = cloneSeedMenus();
      saveMenus(seed);
      return seed;
    }
    let backfilled = false;
    const valid = parsed.filter(isValidMenuItem).map((item) => {
      const existingImage = item.imageUrl?.trim();
      const seedImage = SEED_IMAGE_MAP[item.id];
      const resolvedImage = existingImage || seedImage;
      if (!existingImage && seedImage) {
        backfilled = true;
      }
      return {
        id: item.id,
        nama: item.nama.trim(),
        budget: item.budget,
        tipe: item.tipe,
        akses: item.akses,
        ...(item.catatan?.trim() ? { catatan: item.catatan.trim() } : {}),
        ...(item.mapsUrl?.trim() ? { mapsUrl: item.mapsUrl.trim() } : {}),
        ...(resolvedImage ? { imageUrl: resolvedImage } : {}),
        ...(item.terakhirDipilih?.trim() ? { terakhirDipilih: item.terakhirDipilih.trim() } : {}),
      };
    });
    if (valid.length === 0 && parsed.length > 0) {
      const seed = cloneSeedMenus();
      saveMenus(seed);
      return seed;
    }
    if (backfilled) {
      saveMenus(valid);
    }
    return valid;
  } catch {
    return cloneSeedMenus();
  }
}

export function saveMenus(menus: MenuItem[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(MENUS_STORAGE_KEY, JSON.stringify(menus));
    return true;
  } catch {
    return false;
  }
}

export function loadTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

export function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

import type { AksesTag, BudgetTag, MenuItem, TipeTag } from '../types';

export const BUDGET_LABELS: Record<BudgetTag, string> = {
  hemat: 'Hemat',
  menengah: '20–35rb',
  bebas: 'Bebas',
};

export const BUDGET_SHORT_RANGE: Record<BudgetTag, string> = {
  hemat: '< 20rb',
  menengah: '20–35rb',
  bebas: '> 35rb',
};

export const TIPE_LABELS: Record<TipeTag, string> = {
  kuah: 'Kuah',
  kering: 'Kering',
};

export const AKSES_LABELS: Record<AksesTag, string> = {
  jalan: 'Jalan kaki',
  motor: 'Naik motor',
  online: 'Pesan online',
};

export function formatMenuMetaLine(item: Pick<MenuItem, 'budget' | 'tipe' | 'akses'>): string {
  return `${BUDGET_LABELS[item.budget]} · ${TIPE_LABELS[item.tipe]} · ${AKSES_LABELS[item.akses]}`;
}

export function formatRelativeEatenTime(isoTimestamp?: string, nowMs: number = Date.now()): string | null {
  if (!isoTimestamp) return null;
  const parsed = Date.parse(isoTimestamp);
  if (Number.isNaN(parsed)) return null;

  const diffMs = Math.max(0, nowMs - parsed);
  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(diffMs / 86_400_000);

  if (minutes < 1) return 'Baru saja dimakan';
  if (minutes < 60) return `Dimakan ${minutes} menit lalu`;
  if (hours < 24) {
    const today = new Date(nowMs);
    const then = new Date(parsed);
    if (today.toDateString() === then.toDateString()) {
      return 'Dimakan hari ini';
    }
    return 'Dimakan kemarin';
  }
  if (days === 1) return 'Dimakan kemarin';
  if (days < 7) return `Dimakan ${days} hari lalu`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `Dimakan ${weeks} minggu lalu`;
  return `Dimakan ${new Date(parsed).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;
}

export function isValidMapsUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  return isValidMapsUrl(trimmed);
}

export function formatWinnerShareText(winner: MenuItem, defeated: readonly MenuItem[]): string {
  const lines = [
    'Hasil DuelMakan hari ini:',
    `Juara: ${winner.nama} (${formatMenuMetaLine(winner)})`,
  ];
  if (defeated.length > 0) {
    lines.push(`Jalur menang: ${defeated.map((item) => item.nama).join(' → ')}`);
  }
  return lines.join('\n');
}

export function generateMenuId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `menu-${crypto.randomUUID()}`;
  }
  return `menu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

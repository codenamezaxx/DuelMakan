'use client';

import { Check, RotateCcw, SlidersHorizontal, Sparkles, Swords } from 'lucide-react';
import type { AksesTag, FilterState, MenuItem, TipeTag } from '../types';
import { DEFAULT_FILTERS } from '../utils/tournament';
import { FoodImage } from './FoodImage';
import { HeroBannerSlideshow } from './HeroBannerSlideshow';

type FilterOption<T extends string> = {
  value: T;
  label: string;
};

const BUDGET_OPTIONS: FilterOption<FilterState['budget']>[] = [
  { value: 'semua', label: 'Bebas' },
  { value: 'hemat', label: '< 20rb' },
  { value: 'menengah', label: '20–35rb' },
];

const TIPE_OPTIONS: FilterOption<'semua' | TipeTag>[] = [
  { value: 'semua', label: 'Bebas' },
  { value: 'kuah', label: 'Kuah' },
  { value: 'kering', label: 'Kering' },
];

const AKSES_OPTIONS: FilterOption<'semua' | AksesTag>[] = [
  { value: 'semua', label: 'Bebas' },
  { value: 'jalan', label: 'Jalan kaki' },
  { value: 'motor', label: 'Naik motor' },
  { value: 'online', label: 'Pesan online' },
];

type SetupViewProps = {
  filters: FilterState;
  candidateCount: number;
  totalMenus: number;
  featuredMenus: MenuItem[];
  hiddenByAntiBosan: number;
  excludedCount: number;
  onFilterChange: (next: FilterState) => void;
  onResetFilters: () => void;
  onRestoreExcluded: () => void;
  onStartDuel: () => void;
  onOpenManager: () => void;
  onOpenAiRecommend: () => void;
};

function M3FilterChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
  groupName,
  mobileGridCols,
}: {
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (next: T) => void;
  groupName: string;
  mobileGridCols?: 2;
}) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-6">
      <span
        id={`filter-label-${groupName}`}
        className="w-16 shrink-0 text-sm font-medium text-md-on-surface-variant"
      >
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={`filter-label-${groupName}`}
        className={
          mobileGridCols === 2
            ? 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap'
            : 'flex flex-wrap gap-2'
        }
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface-low ${
                active
                  ? 'bg-md-secondary-container text-md-on-secondary-container hover:brightness-95 dark:hover:brightness-110'
                  : 'border border-md-outline bg-transparent text-md-on-surface-variant hover:bg-md-on-surface/6 hover:text-md-on-surface'
              }`}
            >
              {active && <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SetupView({
  filters,
  candidateCount,
  totalMenus,
  featuredMenus,
  hiddenByAntiBosan,
  excludedCount,
  onFilterChange,
  onResetFilters,
  onRestoreExcluded,
  onStartDuel,
  onOpenManager,
  onOpenAiRecommend,
}: SetupViewProps) {
  const isZero = candidateCount === 0;
  const hasActiveFilter =
    filters.budget !== DEFAULT_FILTERS.budget ||
    filters.tipe !== DEFAULT_FILTERS.tipe ||
    filters.akses !== DEFAULT_FILTERS.akses;

  return (
    <section aria-labelledby="setup-heading" className="mx-auto w-full max-w-2xl">
      <HeroBannerSlideshow menus={featuredMenus}>
        <h1
          id="setup-heading"
          className="font-display text-3xl font-semibold tracking-tight text-balance text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:text-[42px] sm:leading-[1.12]"
        >
          Laper tapi bingung? Adu aja.
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-balance text-[15px] leading-relaxed text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
          Atur selera dulu, lalu pilih satu lawan satu sampai ketemu menu juara hari ini.
        </p>
      </HeroBannerSlideshow>

      {excludedCount > 0 && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-md-tertiary-container px-5 py-3.5 text-sm text-md-on-tertiary-container"
        >
          <span>
            <strong className="font-semibold tabular-nums">{excludedCount}</strong> menu sedang
            di-skip di sesi ini karena warung tutup.
          </span>
          <button
            type="button"
            onClick={onRestoreExcluded}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold text-md-on-tertiary-container transition-colors hover:bg-md-on-tertiary-container/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Kembalikan
          </button>
        </div>
      )}

      <div className="rounded-[28px] bg-md-surface-low px-5 py-2 sm:px-7 sm:py-3">
        <div className="space-y-4 py-4">
          <M3FilterChipRow
            label="Budget"
            groupName="budget"
            options={BUDGET_OPTIONS}
            value={filters.budget}
            onChange={(budget) => onFilterChange({ ...filters, budget })}
          />
          <M3FilterChipRow
            label="Tipe"
            groupName="tipe"
            options={TIPE_OPTIONS}
            value={filters.tipe}
            onChange={(tipe) => onFilterChange({ ...filters, tipe })}
          />
          <M3FilterChipRow
            label="Akses"
            groupName="akses"
            options={AKSES_OPTIONS}
            value={filters.akses}
            onChange={(akses) => onFilterChange({ ...filters, akses })}
            mobileGridCols={2}
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-md-outline-variant/60 py-4">
          <label
            htmlFor="anti-bosan-switch"
            className="cursor-pointer select-none text-sm text-md-on-surface-variant"
          >
            <span className="font-medium text-md-on-surface">
              Sembunyikan yang baru dimakan 2 hari terakhir
            </span>
            {hiddenByAntiBosan > 0 && (
              <span className="text-md-on-surface-variant tabular-nums">
                {' '}
                ({hiddenByAntiBosan} disembunyikan)
              </span>
            )}
          </label>

          <button
            id="anti-bosan-switch"
            type="button"
            role="switch"
            aria-checked={filters.antiBosan}
            onClick={() => onFilterChange({ ...filters, antiBosan: !filters.antiBosan })}
            className={`relative inline-flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface-low ${
              filters.antiBosan
                ? 'bg-md-primary'
                : 'border-2 border-md-outline bg-md-surface-highest'
            }`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none flex items-center justify-center rounded-full transition-all duration-150 ${
                filters.antiBosan
                  ? 'h-6 w-6 translate-x-6 bg-md-on-primary text-md-primary'
                  : 'h-4 w-4 translate-x-1.5 bg-md-outline text-transparent'
              }`}
            >
              {filters.antiBosan && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="text-center" aria-live="polite">
          {isZero ? (
            <p className="text-sm font-medium text-md-on-surface">
              {totalMenus === 0
                ? 'Daftar menumu masih kosong. Yuk tambah menu dulu.'
                : 'Belum ada menu yang cocok dengan filter ini.'}
            </p>
          ) : (
            <p className="text-sm text-md-on-surface-variant">
              <strong className="font-semibold text-md-on-surface tabular-nums">
                {candidateCount} menu
              </strong>{' '}
              {candidateCount === 1 ? 'siap langsung dipilih' : 'siap diadu'}
            </p>
          )}
        </div>

        {isZero && (hasActiveFilter || excludedCount > 0 || hiddenByAntiBosan > 0) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(hasActiveFilter || (filters.antiBosan && hiddenByAntiBosan > 0)) && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-md-outline px-5 py-2 text-sm font-medium text-md-primary transition-colors hover:bg-md-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Filter
              </button>
            )}
            {excludedCount > 0 && (
              <button
                type="button"
                onClick={onRestoreExcluded}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-md-tertiary-container px-5 py-2 text-sm font-medium text-md-on-tertiary-container transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
              >
                Tampilkan lagi menu yang di-skip
              </button>
            )}
          </div>
        )}

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
          <button
            type="button"
            disabled={isZero}
            onClick={onStartDuel}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-md-primary px-8 py-3 text-sm font-semibold tracking-[0.01em] text-md-on-primary shadow-sm transition-all duration-150 hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-md-on-surface/12 disabled:text-md-on-surface/40 disabled:shadow-none sm:w-auto"
          >
            <Swords className="h-[18px] w-[18px]" aria-hidden="true" />
            Mulai Duel
          </button>

          <button
            type="button"
            onClick={onOpenAiRecommend}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-md-secondary-container px-6 py-3 text-sm font-semibold tracking-[0.01em] text-md-on-secondary-container transition-all duration-150 hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface active:scale-[0.99] sm:w-auto dark:hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Saran AI
          </button>

          <button
            type="button"
            onClick={onOpenManager}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-md-outline bg-transparent px-6 py-3 text-sm font-semibold tracking-[0.01em] text-md-on-surface transition-all duration-150 hover:bg-md-on-surface/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface sm:w-auto"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Kelola Menu ({totalMenus})
          </button>
        </div>
      </div>

      {featuredMenus.length > 0 && (
        <div className="mt-8 border-t border-md-outline-variant/50 pt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-md-on-surface-variant">
              Intip menu favorit
            </h2>
            <button
              type="button"
              onClick={onOpenManager}
              className="cursor-pointer text-xs font-semibold text-md-primary hover:underline hover:underline-offset-2"
            >
              Lihat semua
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {featuredMenus.slice(0, 6).map((item) => (
              <div key={item.id} className="group space-y-1.5">
                <div className="overflow-hidden rounded-2xl bg-md-surface-container shadow-xs">
                  <FoodImage item={item} variant="card" />
                </div>
                <p className="line-clamp-2 text-center text-[11px] font-medium leading-tight text-md-on-surface-variant">
                  {item.nama}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

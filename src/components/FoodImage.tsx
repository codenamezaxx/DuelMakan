'use client';

import { useState } from 'react';
import { Soup, Utensils } from 'lucide-react';
import type { MenuItem } from '../types';
import { isValidImageUrl } from '../utils/format';

type FoodImageProps = {
  item: Pick<MenuItem, 'id' | 'nama' | 'tipe' | 'budget' | 'imageUrl'>;
  variant?: 'card' | 'duel' | 'hero' | 'thumb';
  className?: string;
};

const KUAH_GRADIENTS = [
  'from-emerald-100 via-lime-50 to-teal-100 dark:from-emerald-900/75 dark:via-teal-900/65 dark:to-emerald-950/90',
  'from-teal-100 via-emerald-50 to-lime-100 dark:from-teal-900/75 dark:via-emerald-900/65 dark:to-teal-950/90',
  'from-lime-100 via-green-50 to-emerald-100 dark:from-green-900/70 dark:via-emerald-900/65 dark:to-teal-950/90',
];

const KERING_GRADIENTS = [
  'from-amber-100 via-lime-50 to-emerald-100 dark:from-emerald-900/70 dark:via-amber-900/45 dark:to-teal-950/85',
  'from-lime-100 via-amber-50 to-green-100 dark:from-lime-950/80 dark:via-emerald-900/60 dark:to-stone-900/80',
  'from-orange-50 via-amber-100 to-lime-100 dark:from-amber-900/55 dark:via-emerald-900/60 dark:to-teal-950/85',
];

function hashIndex(id: string, length: number): number {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) {
    sum = (sum * 31 + id.charCodeAt(i)) >>> 0;
  }
  return sum % length;
}

export function FoodImage({ item, variant = 'card', className = '' }: FoodImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = item.imageUrl && isValidImageUrl(item.imageUrl) ? item.imageUrl.trim() : null;
  const showImage = Boolean(src && failedSrc !== src);

  const palette =
    item.tipe === 'kuah'
      ? KUAH_GRADIENTS[hashIndex(item.id, KUAH_GRADIENTS.length)]
      : KERING_GRADIENTS[hashIndex(item.id, KERING_GRADIENTS.length)];

  const Icon = item.tipe === 'kuah' ? Soup : Utensils;

  if (variant === 'thumb') {
    return (
      <div
        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${palette} ${className}`}
      >
        {showImage && src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={item.nama}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(src)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-md-primary dark:text-md-on-primary-container">
            <Icon className="h-5 w-5 opacity-85" aria-hidden="true" />
          </div>
        )}
      </div>
    );
  }

  const aspectClass =
    variant === 'hero'
      ? 'aspect-[16/9]'
      : variant === 'duel'
        ? 'aspect-[16/9] sm:aspect-[4/3]'
        : 'aspect-[4/3]';

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${palette} ${aspectClass} ${className}`}
    >
      {showImage && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={item.nama}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-md-primary shadow-sm backdrop-blur-sm dark:bg-md-surface-lowest/60 dark:text-md-primary">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </span>
          <span className="font-display text-xs font-semibold tracking-wide text-md-on-surface/75">
            {item.tipe === 'kuah' ? 'Menu Berkuah' : 'Menu Kering'}
          </span>
        </div>
      )}
    </div>
  );
}

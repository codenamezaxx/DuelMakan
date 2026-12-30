'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
  Trophy,
  Utensils,
} from 'lucide-react';
import type { WinnerState } from '../types';
import { formatMenuMetaLine, formatWinnerShareText, isValidMapsUrl } from '../utils/format';
import { FoodImage } from './FoodImage';

type WinnerViewProps = {
  result: WinnerState;
  onRecordChoice: () => void;
  onWarungTutup: () => void;
  onBackToSetup: () => void;
  onCopySuccess: () => void;
  onCopyError: () => void;
};

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function WinnerView({
  result,
  onRecordChoice,
  onWarungTutup,
  onBackToSetup,
  onCopySuccess,
  onCopyError,
}: WinnerViewProps) {
  const [copied, setCopied] = useState(false);
  const { winner, defeated, reason, skippedName, recorded } = result;
  const hasSafeMapsUrl = Boolean(winner.mapsUrl && isValidMapsUrl(winner.mapsUrl));

  const handleCopy = async () => {
    const text = formatWinnerShareText(winner, defeated);
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      onCopyError();
    }
  };

  return (
    <motion.section
      aria-labelledby="winner-heading"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="overflow-hidden rounded-[28px] bg-md-primary-container text-md-on-primary-container shadow-sm">
        <FoodImage item={winner} variant="hero" />

        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Pemenang Duel</span>
          </div>

          <h1
            id="winner-heading"
            className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-balance sm:text-[38px] sm:leading-[1.15]"
          >
            {winner.nama}
          </h1>

          <p className="mt-2 text-sm font-medium text-md-on-primary-container/80">
            {formatMenuMetaLine(winner)}
          </p>

          {winner.catatan && (
            <p className="mt-3.5 text-[15px] leading-relaxed text-md-on-primary-container/90">
              {winner.catatan}
            </p>
          )}

          <div className="mt-5 border-t border-md-on-primary-container/15 pt-4">
            {reason === 'single' ? (
              <p className="text-sm text-md-on-primary-container/85">
                Cuma 1 menu yang cocok filter kamu, jadi langsung menang tanpa duel.
              </p>
            ) : reason === 'after-skip' ? (
              <p className="text-sm text-md-on-primary-container/85">
                Pemenang sebelumnya
                {skippedName ? (
                  <>
                    {' '}
                    (<span className="font-semibold text-md-on-primary-container">{skippedName}</span>)
                  </>
                ) : null}{' '}
                dilewati karena warung tutup. Tinggal menu ini yang tersisa.
              </p>
            ) : defeated.length === 0 ? (
              <p className="text-sm text-md-on-primary-container/85">
                Pilihan rekomendasi AI sesuai selera kamu hari ini.
              </p>
            ) : (
              <div>
                <h2 className="text-xs font-semibold text-md-on-primary-container/75">
                  Jalur Kemenangan
                </h2>
                <ol className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm font-medium text-md-on-primary-container">
                  {defeated.map((opponent, index) => (
                    <li key={`${opponent.id}-${index}`} className="inline-flex items-center gap-2">
                      <span>{opponent.nama}</span>
                      {index < defeated.length - 1 && (
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 opacity-65"
                          aria-hidden="true"
                        />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={onRecordChoice}
          disabled={recorded}
          className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold tracking-[0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface ${
            recorded
              ? 'cursor-default bg-md-secondary-container text-md-on-secondary-container'
              : 'cursor-pointer bg-md-primary text-md-on-primary shadow-sm hover:brightness-95 active:scale-[0.99]'
          }`}
        >
          {recorded ? (
            <>
              <Check className="h-[18px] w-[18px]" strokeWidth={2.5} aria-hidden="true" />
              Sudah Dicatat
            </>
          ) : (
            <>
              <Utensils className="h-[18px] w-[18px]" aria-hidden="true" />
              Gas Makan Ini
            </>
          )}
        </button>

        <div className={`grid grid-cols-1 gap-3 ${hasSafeMapsUrl ? 'sm:grid-cols-2' : ''}`}>
          {hasSafeMapsUrl && winner.mapsUrl && (
            <a
              href={winner.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-md-secondary-container px-5 py-2.5 text-sm font-semibold text-md-on-secondary-container transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary dark:hover:brightness-110"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Buka Maps
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-md-secondary-container px-5 py-2.5 text-sm font-semibold text-md-on-secondary-container transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary dark:hover:brightness-110"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                Tersalin!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Salin Hasil
              </>
            )}
          </button>
        </div>

        <div className="mt-1 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
          <button
            type="button"
            onClick={onWarungTutup}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-md-error/60 bg-transparent px-5 py-2 text-sm font-medium text-md-error transition-colors hover:bg-md-error-container/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-error sm:w-auto"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Warung Tutup? Ulangi
          </button>

          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium text-md-primary transition-colors hover:bg-md-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary sm:w-auto"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Atur Filter Lagi
          </button>
        </div>
      </div>
    </motion.section>
  );
}

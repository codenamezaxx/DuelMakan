'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import type { MenuItem, TournamentState } from '../types';
import { formatMenuMetaLine } from '../utils/format';
import { getRoundName } from '../utils/tournament';
import { FoodImage } from './FoodImage';

type ArenaViewProps = {
  tournament: TournamentState;
  isModalOpen: boolean;
  onPick: (side: 'kiri' | 'kanan') => void;
  onCancel: () => void;
};

const SELECTION_FEEDBACK_MS = 200;

export function ArenaView({ tournament, isModalOpen, onPick, onCancel }: ArenaViewProps) {
  const [selectedSide, setSelectedSide] = useState<'kiri' | 'kanan' | null>(null);
  const timerRef = useRef<number | null>(null);

  const match = tournament.matches[tournament.matchIndex];
  const roundName = getRoundName(tournament.roundNumber, tournament.participantCount);
  const matchKey = `${tournament.roundNumber}-${tournament.matchIndex}-${match?.kiri.id ?? ''}-${match?.kanan.id ?? ''}`;

  const progressCurrent = tournament.totalMatchesCompleted + 1;
  const progressPct = Math.min(
    100,
    Math.round((tournament.totalMatchesCompleted / Math.max(1, tournament.totalMatchesPlanned)) * 100)
  );

  const triggerPick = (side: 'kiri' | 'kanan') => {
    if (selectedSide !== null || !match) return;
    setSelectedSide(side);
    timerRef.current = window.setTimeout(() => {
      setSelectedSide(null);
      onPick(side);
    }, SELECTION_FEEDBACK_MS);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        triggerPick('kiri');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        triggerPick('kanan');
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!match) return null;

  const renderCard = (item: MenuItem, side: 'kiri' | 'kanan') => {
    const isSelected = selectedSide === side;
    const isOtherSelected = selectedSide !== null && selectedSide !== side;

    return (
      <button
        type="button"
        onClick={() => triggerPick(side)}
        disabled={selectedSide !== null}
        aria-label={`Pilih ${item.nama}`}
        className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[28px] text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface ${
          isSelected
            ? 'scale-[1.01] bg-md-primary-container text-md-on-primary-container shadow-md'
            : isOtherSelected
              ? 'scale-[0.98] bg-md-surface-container text-md-on-surface opacity-45'
              : 'cursor-pointer bg-md-surface-lowest text-md-on-surface shadow-sm hover:bg-md-surface-container hover:shadow-md active:scale-[0.99] dark:bg-md-surface-container dark:hover:bg-md-surface-high'
        }`}
      >
        <div className="relative w-full">
          <FoodImage item={item} variant="duel" />
          <span
            aria-hidden="true"
            className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors ${
              isSelected
                ? 'bg-md-primary text-md-on-primary'
                : 'bg-md-surface-lowest/90 text-md-on-surface backdrop-blur-sm group-hover:bg-md-primary group-hover:text-md-on-primary dark:bg-md-surface-container/90'
            }`}
          >
            {isSelected ? (
              <Check className="h-4 w-4" strokeWidth={2.5} />
            ) : side === 'kiri' ? (
              <ArrowLeft className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <p
              className={`text-xs font-medium tracking-[0.01em] ${
                isSelected ? 'text-md-on-primary-container/80' : 'text-md-on-surface-variant'
              }`}
            >
              {formatMenuMetaLine(item)}
            </p>

            <h2 className="mt-1.5 font-display text-2xl font-semibold leading-snug tracking-tight">
              {item.nama}
            </h2>

            {item.catatan && (
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  isSelected ? 'text-md-on-primary-container/85' : 'text-md-on-surface-variant'
                }`}
              >
                {item.catatan}
              </p>
            )}
          </div>

          <span
            className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              isSelected
                ? 'text-md-on-primary-container'
                : 'text-md-primary group-hover:underline group-hover:underline-offset-4'
            }`}
          >
            {isSelected ? 'Dipilih!' : 'Pilih menu ini'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <section aria-label="Arena duel menu" className="mx-auto w-full max-w-[780px]">
      <div className="mb-6 space-y-3.5 sm:mb-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-md-on-surface sm:text-[28px]">
              {roundName}
            </h1>
            <p className="mt-0.5 text-sm text-md-on-surface-variant tabular-nums">
              Duel {progressCurrent} dari {tournament.totalMatchesPlanned}
              <span className="mx-1.5 opacity-60" aria-hidden="true">
                ·
              </span>
              {tournament.participantCount} menu di babak ini
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-md-outline px-4 py-2 text-sm font-medium text-md-on-surface transition-colors hover:bg-md-on-surface/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Batal
          </button>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progres turnamen"
          className="h-1.5 w-full overflow-hidden rounded-full bg-md-surface-highest"
        >
          <div
            className="h-full origin-left rounded-full bg-md-primary transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${Math.max(0.04, progressPct / 100)})` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={matchKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 md:gap-10"
        >
          {renderCard(match.kiri, 'kiri')}

          <div
            aria-hidden="true"
            className="pointer-events-none flex items-center justify-center md:absolute md:inset-y-0 md:left-1/2 md:z-10 md:-translate-x-1/2"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-md-tertiary font-display text-xs font-bold tracking-wider text-md-on-tertiary shadow-md ring-4 ring-md-surface">
              VS
            </span>
          </div>

          {renderCard(match.kanan, 'kanan')}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-col items-center gap-2 text-center">
        {tournament.byeItem && (
          <p className="text-sm text-md-on-surface-variant">
            Bye ronde ini:{' '}
            <span className="font-semibold text-md-on-surface">{tournament.byeItem.nama}</span>{' '}
            (otomatis lanjut)
          </p>
        )}
        <p className="hidden text-xs text-md-on-surface-variant/85 md:block">
          ← / → untuk memilih
          <span className="mx-2 opacity-50" aria-hidden="true">
            •
          </span>
          Esc untuk batal
        </p>
      </div>
    </section>
  );
}

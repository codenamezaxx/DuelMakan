'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { UtensilsCrossed } from 'lucide-react';
import { cloneSeedMenus } from '../data/seedMenus';
import type {
  AiNewIdea,
  FilterState,
  MenuItem,
  ThemeMode,
  ToastMessage,
  TournamentState,
  ViewScreen,
  WinnerState,
} from '../types';
import { generateMenuId } from '../utils/format';
import { applyThemeClass, loadMenus, loadTheme, saveMenus, saveTheme } from '../utils/storage';
import {
  DEFAULT_FILTERS,
  getCandidateBreakdown,
  initTournament,
  pickMatchWinner,
} from '../utils/tournament';
import { AiRecommendModal } from './AiRecommendModal';
import { ArenaView } from './ArenaView';
import { MenuManagerModal } from './MenuManagerModal';
import { SetupView } from './SetupView';
import { ThemeToggle } from './ThemeToggle';
import { WinnerView } from './WinnerView';

export function DuelMakanApp() {
  const [hydrated, setHydrated] = useState(false);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [excludedSessionIds, setExcludedSessionIds] = useState<string[]>([]);
  const [screen, setScreen] = useState<ViewScreen>('setup');
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [winnerState, setWinnerState] = useState<WinnerState | null>(null);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const autostartHandledRef = useRef(false);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const loadedMenus = loadMenus();
      const loadedTheme = loadTheme();
      setMenus(loadedMenus);
      setTheme(loadedTheme);
      applyThemeClass(loadedTheme);

      if (!autostartHandledRef.current) {
        autostartHandledRef.current = true;
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          const initialBreakdown = getCandidateBreakdown(loadedMenus, DEFAULT_FILTERS, []);
          if (initialBreakdown.candidates.length >= 2) {
            setTournament(initTournament(initialBreakdown.candidates));
            setWinnerState(null);
            setScreen('arena');
          } else if (initialBreakdown.candidates.length === 1) {
            setTournament(null);
            setWinnerState({
              winner: initialBreakdown.candidates[0],
              defeated: [],
              reason: 'single',
              recorded: false,
            });
            setScreen('winner');
          }
        }
      }
      setHydrated(true);
    });

    return () => {
      cancelled = true;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!showLeaveConfirm) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setShowLeaveConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showLeaveConfirm]);

  const breakdown = useMemo(
    () => getCandidateBreakdown(menus, filters, excludedSessionIds),
    [menus, filters, excludedSessionIds]
  );

  const featuredMenus = useMemo(() => {
    const withPhotos = menus.filter((m) => Boolean(m.imageUrl));
    return withPhotos.length > 0 ? withPhotos : menus.slice(0, 6);
  }, [menus]);

  const updateMenus = useCallback((next: MenuItem[]) => {
    setMenus(next);
    saveMenus(next);
  }, []);

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyThemeClass(next);
    saveTheme(next);
  };

  const handleStartDuel = () => {
    const { candidates } = breakdown;
    if (candidates.length === 0) return;

    if (candidates.length === 1) {
      setTournament(null);
      setWinnerState({
        winner: candidates[0],
        defeated: [],
        reason: 'single',
        recorded: false,
      });
      setScreen('winner');
      return;
    }

    setTournament(initTournament(candidates));
    setWinnerState(null);
    setScreen('arena');
  };

  const handlePickSide = (side: 'kiri' | 'kanan') => {
    if (!tournament) return;
    const result = pickMatchWinner(tournament, side);
    if (result.status === 'finished') {
      setTournament(null);
      setWinnerState({
        winner: result.winner,
        defeated: result.defeated,
        reason: 'duel',
        recorded: false,
      });
      setScreen('winner');
    } else {
      setTournament(result.tournament);
    }
  };

  const handleCancelDuel = () => {
    setTournament(null);
    setShowLeaveConfirm(false);
    setScreen('setup');
  };

  const handleBrandClick = () => {
    if (screen === 'setup') return;
    if (screen === 'arena') {
      setShowLeaveConfirm(true);
      return;
    }
    setTournament(null);
    setWinnerState(null);
    setScreen('setup');
  };

  const handleRecordWinner = () => {
    if (!winnerState || winnerState.recorded) return;
    const timestamp = new Date().toISOString();
    const updated = menus.map((item) =>
      item.id === winnerState.winner.id
        ? { ...item, terakhirDipilih: timestamp }
        : item
    );
    updateMenus(updated);
    setWinnerState({
      ...winnerState,
      winner: { ...winnerState.winner, terakhirDipilih: timestamp },
      recorded: true,
    });
    showToast('Mantap! Dicatat biar nggak bosan besok.', 'success');
  };

  const handleWarungTutup = () => {
    if (!winnerState) return;
    const skipped = winnerState.winner;
    const nextExcluded = excludedSessionIds.includes(skipped.id)
      ? excludedSessionIds
      : [...excludedSessionIds, skipped.id];

    setExcludedSessionIds(nextExcluded);
    const nextBreakdown = getCandidateBreakdown(menus, filters, nextExcluded);

    if (nextBreakdown.candidates.length >= 2) {
      setTournament(initTournament(nextBreakdown.candidates));
      setWinnerState(null);
      setScreen('arena');
      showToast(`${skipped.nama} di-skip sesi ini. Mulai duel ulang!`, 'info');
    } else if (nextBreakdown.candidates.length === 1) {
      setTournament(null);
      setWinnerState({
        winner: nextBreakdown.candidates[0],
        defeated: [],
        reason: 'after-skip',
        skippedName: skipped.nama,
        recorded: false,
      });
      setScreen('winner');
      showToast(`${skipped.nama} di-skip. Tinggal 1 kandidat tersisa.`, 'info');
    } else {
      setTournament(null);
      setWinnerState(null);
      setScreen('setup');
      showToast('Semua kandidat sudah di-skip. Reset dulu biar bisa duel lagi.', 'info');
    }
  };

  const handleSelectMenuFromAi = (menu: MenuItem) => {
    setTournament(null);
    setWinnerState({
      winner: menu,
      defeated: [],
      reason: 'duel',
      recorded: false,
    });
    setScreen('winner');
    showToast(`Pilihan AI siap: ${menu.nama}!`, 'success');
  };

  const handleAddIdeaFromAi = (idea: AiNewIdea) => {
    const exists = menus.some(
      (item) => item.nama.trim().toLowerCase() === idea.nama.trim().toLowerCase()
    );
    if (exists) {
      showToast(`"${idea.nama}" sudah ada di daftarmu.`, 'info');
      return;
    }
    const created: MenuItem = {
      id: generateMenuId(),
      nama: idea.nama,
      budget: idea.budget,
      tipe: idea.tipe,
      akses: idea.akses,
      catatan: idea.catatan || undefined,
    };
    updateMenus([created, ...menus]);
    showToast(`"${created.nama}" ditambahkan ke daftar menu!`, 'success');
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleRestoreExcluded = () => {
    setExcludedSessionIds([]);
    showToast('Menu yang di-skip sudah dikembalikan.', 'info');
  };

  const handleAddMenu = (menu: MenuItem) => {
    updateMenus([menu, ...menus]);
    showToast(`"${menu.nama}" ditambahkan.`, 'success');
  };

  const handleUpdateMenu = (updatedMenu: MenuItem) => {
    const next = menus.map((item) => (item.id === updatedMenu.id ? updatedMenu : item));
    updateMenus(next);
    if (winnerState && winnerState.winner.id === updatedMenu.id) {
      setWinnerState({ ...winnerState, winner: updatedMenu });
    }
    showToast(`"${updatedMenu.nama}" diperbarui.`, 'success');
  };

  const handleDeleteMenu = (id: string) => {
    const target = menus.find((item) => item.id === id);
    const next = menus.filter((item) => item.id !== id);
    updateMenus(next);
    setExcludedSessionIds((prev) => prev.filter((itemId) => itemId !== id));
    if (target) {
      showToast(`"${target.nama}" dihapus.`, 'info');
    }
  };

  const handleClearEatenDate = (id: string) => {
    const next = menus.map((item) =>
      item.id === id ? { ...item, terakhirDipilih: undefined } : item
    );
    updateMenus(next);
    showToast('Riwayat makan di-reset.', 'info');
  };

  const handleResetToSeed = () => {
    updateMenus(cloneSeedMenus());
    setExcludedSessionIds([]);
    setFilters(DEFAULT_FILTERS);
    showToast('Daftar dikembalikan ke 14 menu awal.', 'success');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-md-surface text-md-on-surface">
        <header className="sticky top-0 z-30 bg-md-surface-container/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
            <button
              type="button"
              onClick={handleBrandClick}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full py-1 pr-3 font-display text-xl font-semibold tracking-tight text-md-on-surface transition-colors hover:bg-md-on-surface/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-md-primary-container text-md-on-primary-container">
                <UtensilsCrossed className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span>DuelMakan</span>
            </button>

            <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-7">
          {!hydrated ? (
            <div className="mx-auto w-full max-w-2xl space-y-6 py-6" aria-busy="true">
              <div className="mx-auto h-10 w-64 rounded-full bg-md-surface-high" />
              <div className="mx-auto h-5 w-80 max-w-full rounded-full bg-md-surface-container" />
              <div className="h-52 w-full rounded-[28px] bg-md-surface-low" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {screen === 'setup' && (
                <motion.div
                  key="setup"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SetupView
                    filters={filters}
                    candidateCount={breakdown.candidates.length}
                    totalMenus={menus.length}
                    featuredMenus={featuredMenus}
                    hiddenByAntiBosan={breakdown.hiddenByAntiBosan}
                    excludedCount={excludedSessionIds.length}
                    onFilterChange={setFilters}
                    onResetFilters={handleResetFilters}
                    onRestoreExcluded={handleRestoreExcluded}
                    onStartDuel={handleStartDuel}
                    onOpenManager={() => setIsManagerOpen(true)}
                    onOpenAiRecommend={() => setIsAiModalOpen(true)}
                  />
                </motion.div>
              )}

              {screen === 'arena' && tournament && (
                <motion.div
                  key="arena"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ArenaView
                    tournament={tournament}
                    isModalOpen={isManagerOpen || showLeaveConfirm || isAiModalOpen}
                    onPick={handlePickSide}
                    onCancel={handleCancelDuel}
                  />
                </motion.div>
              )}

              {screen === 'winner' && winnerState && (
                <motion.div
                  key={`winner-${winnerState.winner.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <WinnerView
                    result={winnerState}
                    onRecordChoice={handleRecordWinner}
                    onWarungTutup={handleWarungTutup}
                    onBackToSetup={() => {
                      setWinnerState(null);
                      setScreen('setup');
                    }}
                    onCopySuccess={() => showToast('Ringkasan hasil disalin ke clipboard.', 'success')}
                    onCopyError={() => showToast('Gagal menyalin hasil. Coba salin manual.', 'error')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>

        <MenuManagerModal
          isOpen={isManagerOpen}
          menus={menus}
          onClose={() => setIsManagerOpen(false)}
          onAddMenu={handleAddMenu}
          onUpdateMenu={handleUpdateMenu}
          onDeleteMenu={handleDeleteMenu}
          onClearEatenDate={handleClearEatenDate}
          onResetToSeed={handleResetToSeed}
        />

        <AiRecommendModal
          isOpen={isAiModalOpen}
          menus={menus}
          filters={filters}
          onClose={() => setIsAiModalOpen(false)}
          onSelectMenuWinner={handleSelectMenuFromAi}
          onAddNewIdea={handleAddIdeaFromAi}
        />

        <AnimatePresence>
          {showLeaveConfirm && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="leave-confirm-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLeaveConfirm(false)}
                className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.16 }}
                className="relative z-10 w-full max-w-sm rounded-[28px] bg-md-surface-high p-6 text-md-on-surface shadow-xl"
              >
                <h2
                  id="leave-confirm-title"
                  className="font-display text-xl font-semibold"
                >
                  Keluar dari duel?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-md-on-surface-variant">
                  Progres turnamen saat ini akan diulang dari awal kalau kamu kembali ke pengaturan filter.
                </p>
                <div className="mt-6 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLeaveConfirm(false)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 py-2 text-sm font-semibold text-md-primary transition-colors hover:bg-md-primary/8"
                  >
                    Lanjut Duel
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelDuel}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-md-primary px-5 py-2 text-sm font-semibold text-md-on-primary transition-all hover:brightness-95"
                  >
                    Ya, Keluar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
            >
              <div
                className={`rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
                  toast.tone === 'error'
                    ? 'bg-md-error text-md-on-error'
                    : 'bg-md-inverse-surface text-md-inverse-on-surface'
                }`}
              >
                {toast.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

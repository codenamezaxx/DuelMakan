'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Loader2,
  Plus,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import type {
  AiNewIdea,
  AiRecommendationResponse,
  FilterState,
  MenuItem,
} from '../types';
import { formatMenuMetaLine } from '../utils/format';
import { FoodImage } from './FoodImage';

type AiRecommendModalProps = {
  isOpen: boolean;
  menus: MenuItem[];
  filters: FilterState;
  onClose: () => void;
  onSelectMenuWinner: (menu: MenuItem) => void;
  onAddNewIdea: (idea: AiNewIdea) => void;
};

const QUICK_MOODS = [
  'Hujan & dingin, pengen yang pedas berkuah',
  'Akhir bulan, butuh yang super hemat',
  'Segar, ringan, nggak bikin ngantuk',
  'Self-reward mantap habis kerja',
];

export function AiRecommendModal({
  isOpen,
  menus,
  filters,
  onClose,
  onSelectMenuWinner,
  onAddNewIdea,
}: AiRecommendModalProps) {
  const [mood, setMood] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiRecommendationResponse | null>(null);
  const [addedIdeaName, setAddedIdeaName] = useState<string | null>(null);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setError(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  const requestRecommendation = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setError('Ceritakan dulu suasana atau selera makanmu hari ini.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setAddedIdeaName(null);

    try {
      const response = await fetch('/api/ai-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: trimmed,
          menus,
          filters,
        }),
      });

      const data = (await response.json()) as AiRecommendationResponse & { error?: string };

      if (!response.ok) {
        setError(data.error || 'Gagal mendapatkan rekomendasi AI.');
        return;
      }

      setResult(data);
    } catch {
      setError('Koneksi bermasalah. Pastikan server berjalan dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void requestRecommendation(mood);
  };

  const handleQuickMood = (preset: string) => {
    setMood(preset);
    void requestRecommendation(preset);
  };

  const handleAddIdeaClick = (idea: AiNewIdea) => {
    if (addedIdeaName === idea.nama) return;
    onAddNewIdea(idea);
    setAddedIdeaName(idea.nama);
  };

  const menuMap = new Map(menus.map((item) => [item.id, item]));

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-recommend-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-md-surface-high text-md-on-surface shadow-xl sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-md-outline-variant/60 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-md-primary-container text-md-on-primary-container">
                  <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="ai-recommend-title"
                    className="font-display text-lg font-semibold leading-tight text-md-on-surface"
                  >
                    Rekomendasi AI
                  </h2>
                  <p className="text-xs text-md-on-surface-variant">
                    Cari menu paling pas buat suasana hatimu sekarang
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup rekomendasi AI"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-md-on-surface-variant transition-colors hover:bg-md-on-surface/8 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <form onSubmit={handleSubmit} className="space-y-3">
                <label
                  htmlFor="ai-mood-input"
                  className="block text-sm font-medium text-md-on-surface"
                >
                  Lagi pengen makan seperti apa?
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="ai-mood-input"
                    type="text"
                    maxLength={300}
                    value={mood}
                    onChange={(e) => {
                      setMood(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Contoh: cuaca panas pengen yang segar tapi hemat"
                    autoFocus
                    className="block min-h-[48px] flex-1 rounded-full border border-md-outline bg-md-surface-lowest px-5 py-2.5 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/65 focus:border-md-primary focus:outline-none focus:ring-2 focus:ring-md-primary/25 dark:bg-md-surface-container"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-md-primary px-6 py-2.5 text-sm font-semibold text-md-on-primary transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Mencari...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        Cari Saran
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap gap-2">
                {QUICK_MOODS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickMood(preset)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center rounded-lg border border-md-outline/70 bg-transparent px-3 py-1 text-xs font-medium text-md-on-surface-variant transition-colors hover:border-md-primary hover:bg-md-primary-container/40 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary disabled:opacity-50"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl bg-md-error-container px-4 py-3.5 text-sm text-md-on-error-container"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {loading && (
                <div className="space-y-3 py-4" aria-busy="true">
                  <div className="h-5 w-3/4 rounded-full bg-md-surface-highest" />
                  <div className="h-20 w-full rounded-2xl bg-md-surface-container" />
                  <div className="h-20 w-full rounded-2xl bg-md-surface-container" />
                </div>
              )}

              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5 border-t border-md-outline-variant/60 pt-5"
                >
                  <p className="text-sm leading-relaxed text-md-on-surface">
                    {result.ringkasan}
                  </p>

                  {result.pilihanDariDaftar.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-md-on-surface-variant">
                        Paling cocok dari daftarmu
                      </h3>
                      <div className="space-y-2.5">
                        {result.pilihanDariDaftar.map((pick) => {
                          const menu = menuMap.get(pick.id);
                          if (!menu) return null;

                          return (
                            <div
                              key={pick.id}
                              className="flex flex-col gap-3 rounded-2xl bg-md-surface-lowest p-3.5 sm:flex-row sm:items-center sm:justify-between dark:bg-md-surface-container"
                            >
                              <div className="flex min-w-0 items-start gap-3">
                                <FoodImage item={menu} variant="thumb" />
                                <div className="min-w-0">
                                  <p className="text-[15px] font-semibold text-md-on-surface">
                                    {menu.nama}
                                  </p>
                                  <p className="text-xs text-md-on-surface-variant">
                                    {formatMenuMetaLine(menu)}
                                  </p>
                                  <p className="mt-1 text-xs leading-relaxed text-md-on-surface-variant">
                                    {pick.alasan}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectMenuWinner(menu);
                                  handleClose();
                                }}
                                className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-md-secondary-container px-4 py-1.5 text-xs font-semibold text-md-on-secondary-container transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                              >
                                <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                                Langsung Pilih
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {result.ideBaru && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-semibold text-md-on-surface-variant">
                        Ide baru buat dicoba
                      </h3>
                      <div className="rounded-2xl bg-md-primary-container/65 p-4 text-md-on-primary-container">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold">{result.ideBaru.nama}</p>
                            <p className="mt-0.5 text-xs font-medium opacity-80">
                              {formatMenuMetaLine(result.ideBaru)}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                              {result.ideBaru.catatan} — {result.ideBaru.alasan}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={addedIdeaName === result.ideBaru.nama}
                            onClick={() => result.ideBaru && handleAddIdeaClick(result.ideBaru)}
                            className={`inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary ${
                              addedIdeaName === result.ideBaru.nama
                                ? 'cursor-default bg-md-surface-lowest text-md-primary dark:bg-md-surface-container'
                                : 'cursor-pointer bg-md-primary text-md-on-primary hover:brightness-95'
                            }`}
                          >
                            {addedIdeaName === result.ideBaru.nama ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Ditambahkan
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                Tambah ke Daftar
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

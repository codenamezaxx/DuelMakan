'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { AksesTag, BudgetTag, MenuItem, TipeTag } from '../types';
import {
  AKSES_LABELS,
  BUDGET_SHORT_RANGE,
  TIPE_LABELS,
  formatMenuMetaLine,
  formatRelativeEatenTime,
  generateMenuId,
  isValidImageUrl,
  isValidMapsUrl,
} from '../utils/format';
import { FoodImage } from './FoodImage';

type MenuManagerModalProps = {
  isOpen: boolean;
  menus: MenuItem[];
  onClose: () => void;
  onAddMenu: (menu: MenuItem) => void;
  onUpdateMenu: (menu: MenuItem) => void;
  onDeleteMenu: (id: string) => void;
  onClearEatenDate: (id: string) => void;
  onResetToSeed: () => void;
};

type FormMode = { kind: 'closed' } | { kind: 'add' } | { kind: 'edit'; item: MenuItem };

const CATATAN_MAX = 80;

const BUDGET_CHOICES: BudgetTag[] = ['hemat', 'menengah', 'bebas'];
const TIPE_CHOICES: TipeTag[] = ['kuah', 'kering'];
const AKSES_CHOICES: AksesTag[] = ['jalan', 'motor', 'online'];

export function MenuManagerModal({
  isOpen,
  menus,
  onClose,
  onAddMenu,
  onUpdateMenu,
  onDeleteMenu,
  onClearEatenDate,
  onResetToSeed,
}: MenuManagerModalProps) {
  const [formMode, setFormMode] = useState<FormMode>({ kind: 'closed' });
  const [nama, setNama] = useState('');
  const [budget, setBudget] = useState<BudgetTag>('hemat');
  const [tipe, setTipe] = useState<TipeTag>('kering');
  const [akses, setAkses] = useState<AksesTag>('jalan');
  const [catatan, setCatatan] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<{ nama?: string; mapsUrl?: string; imageUrl?: string }>({});

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetSeed, setConfirmResetSeed] = useState(false);

  const handleClose = () => {
    setFormMode({ kind: 'closed' });
    setConfirmDeleteId(null);
    setConfirmResetSeed(false);
    setErrors({});
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (formMode.kind !== 'closed') {
          setFormMode({ kind: 'closed' });
          setErrors({});
        } else {
          setFormMode({ kind: 'closed' });
          setConfirmDeleteId(null);
          setConfirmResetSeed(false);
          setErrors({});
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, formMode.kind, onClose]);

  const openAddForm = () => {
    setFormMode({ kind: 'add' });
    setNama('');
    setBudget('hemat');
    setTipe('kering');
    setAkses('jalan');
    setCatatan('');
    setMapsUrl('');
    setImageUrl('');
    setErrors({});
    setConfirmDeleteId(null);
    setConfirmResetSeed(false);
  };

  const openEditForm = (item: MenuItem) => {
    setFormMode({ kind: 'edit', item });
    setNama(item.nama);
    setBudget(item.budget);
    setTipe(item.tipe);
    setAkses(item.akses);
    setCatatan(item.catatan ?? '');
    setMapsUrl(item.mapsUrl ?? '');
    setImageUrl(item.imageUrl ?? '');
    setErrors({});
    setConfirmDeleteId(null);
    setConfirmResetSeed(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedNama = nama.trim();
    const trimmedCatatan = catatan.trim().slice(0, CATATAN_MAX);
    const trimmedMapsUrl = mapsUrl.trim();
    const trimmedImageUrl = imageUrl.trim();

    const nextErrors: { nama?: string; mapsUrl?: string; imageUrl?: string } = {};
    if (!trimmedNama) {
      nextErrors.nama = 'Nama menu wajib diisi.';
    }
    if (trimmedMapsUrl && !isValidMapsUrl(trimmedMapsUrl)) {
      nextErrors.mapsUrl = 'Link harus diawali http:// atau https://';
    }
    if (trimmedImageUrl && !isValidImageUrl(trimmedImageUrl)) {
      nextErrors.imageUrl = 'Link gambar harus diawali http://, https://, atau /images/';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (formMode.kind === 'edit') {
      const updated: MenuItem = {
        ...formMode.item,
        nama: trimmedNama,
        budget,
        tipe,
        akses,
        catatan: trimmedCatatan || undefined,
        mapsUrl: trimmedMapsUrl || undefined,
        imageUrl: trimmedImageUrl || undefined,
      };
      onUpdateMenu(updated);
    } else {
      const created: MenuItem = {
        id: generateMenuId(),
        nama: trimmedNama,
        budget,
        tipe,
        akses,
        catatan: trimmedCatatan || undefined,
        mapsUrl: trimmedMapsUrl || undefined,
        imageUrl: trimmedImageUrl || undefined,
      };
      onAddMenu(created);
    }

    setFormMode({ kind: 'closed' });
    setErrors({});
  };

  const handleDeleteClick = (id: string) => {
    if (confirmDeleteId === id) {
      onDeleteMenu(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      setConfirmResetSeed(false);
    }
  };

  const handleResetSeedClick = () => {
    if (confirmResetSeed) {
      onResetToSeed();
      setConfirmResetSeed(false);
      setConfirmDeleteId(null);
    } else {
      setConfirmResetSeed(true);
      setConfirmDeleteId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-manager-title"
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

          {/* M3 Extra-Large Dialog Surface */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-md-surface-high text-md-on-surface shadow-xl sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-md-outline-variant/60 px-6 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                {formMode.kind !== 'closed' && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode({ kind: 'closed' });
                      setErrors({});
                    }}
                    aria-label="Kembali ke daftar menu"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-md-on-surface-variant transition-colors hover:bg-md-on-surface/8 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                  >
                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <h2
                  id="menu-manager-title"
                  className="truncate font-display text-xl font-semibold tracking-tight text-md-on-surface"
                >
                  {formMode.kind === 'add'
                    ? 'Tambah Menu'
                    : formMode.kind === 'edit'
                      ? 'Edit Menu'
                      : `Kelola Menu (${menus.length})`}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup kelola menu"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-md-on-surface-variant transition-colors hover:bg-md-on-surface/8 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {formMode.kind === 'closed' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-md-outline-variant/40 bg-md-surface-container px-6 py-3">
                  <button
                    type="button"
                    onClick={openAddForm}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-md-primary px-5 py-2 text-sm font-semibold text-md-on-primary transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Menu
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSeedClick}
                    onBlur={() => setConfirmResetSeed(false)}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary ${
                      confirmResetSeed
                        ? 'bg-md-error text-md-on-error hover:brightness-95'
                        : 'text-md-on-surface-variant hover:bg-md-on-surface/8 hover:text-md-on-surface'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {confirmResetSeed ? 'Klik lagi untuk Reset' : 'Reset ke 14 Menu Awal'}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-2 sm:px-6">
                  {menus.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-md-on-surface-variant">
                        Belum ada menu tersimpan. Tambahkan menu atau reset ke 14 menu awal.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-md-outline-variant/50">
                      {menus.map((item) => {
                        const relativeEaten = formatRelativeEatenTime(item.terakhirDipilih);
                        const isConfirmingDelete = confirmDeleteId === item.id;

                        return (
                          <li
                            key={item.id}
                            className="flex items-start gap-3.5 py-3.5"
                          >
                            <FoodImage item={item} variant="thumb" className="mt-0.5" />

                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] font-medium text-md-on-surface">
                                {item.nama}
                              </p>
                              <p className="mt-0.5 text-xs text-md-on-surface-variant">
                                {formatMenuMetaLine(item)}
                              </p>
                              {item.catatan && (
                                <p className="mt-1 text-xs leading-relaxed text-md-on-surface-variant/90">
                                  {item.catatan}
                                </p>
                              )}
                              {relativeEaten && (
                                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-md-primary">
                                  <span className="font-medium">{relativeEaten}</span>
                                  <button
                                    type="button"
                                    onClick={() => onClearEatenDate(item.id)}
                                    aria-label={`Reset tanggal dimakan untuk ${item.nama}`}
                                    className="cursor-pointer font-semibold underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                                  >
                                    Reset
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => openEditForm(item)}
                                aria-label={`Edit ${item.nama}`}
                                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-md-on-surface-variant transition-colors hover:bg-md-on-surface/8 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteClick(item.id)}
                                onBlur={() => {
                                  if (isConfirmingDelete) setConfirmDeleteId(null);
                                }}
                                aria-label={
                                  isConfirmingDelete
                                    ? `Konfirmasi hapus ${item.nama}`
                                    : `Hapus ${item.nama}`
                                }
                                className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-error ${
                                  isConfirmingDelete
                                    ? 'bg-md-error px-3 text-md-on-error hover:brightness-95'
                                    : 'w-10 text-md-on-surface-variant hover:bg-md-error-container/70 hover:text-md-error'
                                }`}
                              >
                                {isConfirmingDelete ? (
                                  'Hapus?'
                                ) : (
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                  <div>
                    <label
                      htmlFor="menu-nama"
                      className="block text-sm font-medium text-md-on-surface"
                    >
                      Nama menu <span className="text-md-error">*</span>
                    </label>
                    <input
                      id="menu-nama"
                      type="text"
                      value={nama}
                      onChange={(e) => {
                        setNama(e.target.value);
                        if (errors.nama) setErrors((prev) => ({ ...prev, nama: undefined }));
                      }}
                      placeholder="Contoh: Nasi Uduk Kebon Kacang"
                      autoFocus
                      className={`mt-1.5 block min-h-[48px] w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/60 focus:outline-none focus:ring-2 ${
                        errors.nama
                          ? 'border-md-error focus:border-md-error focus:ring-md-error/25'
                          : 'border-md-outline focus:border-md-primary focus:ring-md-primary/25'
                      }`}
                    />
                    {errors.nama && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-md-error">
                        {errors.nama}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-md-on-surface">
                      Budget
                    </span>
                    <div role="radiogroup" aria-label="Budget" className="mt-2 grid grid-cols-3 gap-2">
                      {BUDGET_CHOICES.map((choice) => {
                        const active = budget === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setBudget(choice)}
                            className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary ${
                              active
                                ? 'bg-md-secondary-container text-md-on-secondary-container'
                                : 'border border-md-outline bg-transparent text-md-on-surface-variant hover:bg-md-on-surface/6'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
                            <span>{BUDGET_SHORT_RANGE[choice]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <span className="block text-sm font-medium text-md-on-surface">
                        Tipe
                      </span>
                      <div role="radiogroup" aria-label="Tipe" className="mt-2 grid grid-cols-2 gap-2">
                        {TIPE_CHOICES.map((choice) => {
                          const active = tipe === choice;
                          return (
                            <button
                              key={choice}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setTipe(choice)}
                              className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary ${
                                active
                                  ? 'bg-md-secondary-container text-md-on-secondary-container'
                                  : 'border border-md-outline bg-transparent text-md-on-surface-variant hover:bg-md-on-surface/6'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
                              <span>{TIPE_LABELS[choice]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-md-on-surface">
                        Akses
                      </span>
                      <div role="radiogroup" aria-label="Akses" className="mt-2 grid grid-cols-3 gap-2">
                        {AKSES_CHOICES.map((choice) => {
                          const active = akses === choice;
                          const shortLabel =
                            choice === 'jalan'
                              ? 'Jalan'
                              : choice === 'motor'
                                ? 'Motor'
                                : 'Online';
                          return (
                            <button
                              key={choice}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              aria-label={AKSES_LABELS[choice]}
                              onClick={() => setAkses(choice)}
                              className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary ${
                                active
                                  ? 'bg-md-secondary-container text-md-on-secondary-container'
                                  : 'border border-md-outline bg-transparent text-md-on-surface-variant hover:bg-md-on-surface/6'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
                              <span>{shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="menu-catatan"
                        className="text-sm font-medium text-md-on-surface"
                      >
                        Catatan singkat{' '}
                        <span className="font-normal text-md-on-surface-variant">(opsional)</span>
                      </label>
                      <span className="text-xs text-md-on-surface-variant tabular-nums">
                        {catatan.length}/{CATATAN_MAX}
                      </span>
                    </div>
                    <input
                      id="menu-catatan"
                      type="text"
                      maxLength={CATATAN_MAX}
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      placeholder="Contoh: Sambal korek mantap, antre agak lama"
                      className="mt-1.5 block min-h-[48px] w-full rounded-lg border border-md-outline bg-transparent px-4 py-2.5 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/60 focus:border-md-primary focus:outline-none focus:ring-2 focus:ring-md-primary/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="menu-maps"
                      className="block text-sm font-medium text-md-on-surface"
                    >
                      Link Google Maps{' '}
                      <span className="font-normal text-md-on-surface-variant">(opsional)</span>
                    </label>
                    <input
                      id="menu-maps"
                      type="url"
                      value={mapsUrl}
                      onChange={(e) => {
                        setMapsUrl(e.target.value);
                        if (errors.mapsUrl) setErrors((prev) => ({ ...prev, mapsUrl: undefined }));
                      }}
                      placeholder="https://maps.google.com/..."
                      className={`mt-1.5 block min-h-[48px] w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/60 focus:outline-none focus:ring-2 ${
                        errors.mapsUrl
                          ? 'border-md-error focus:border-md-error focus:ring-md-error/25'
                          : 'border-md-outline focus:border-md-primary focus:ring-md-primary/25'
                      }`}
                    />
                    {errors.mapsUrl && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-md-error">
                        {errors.mapsUrl}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="menu-image-url"
                      className="block text-sm font-medium text-md-on-surface"
                    >
                      Link gambar makanan{' '}
                      <span className="font-normal text-md-on-surface-variant">(opsional)</span>
                    </label>
                    <input
                      id="menu-image-url"
                      type="text"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        if (errors.imageUrl) setErrors((prev) => ({ ...prev, imageUrl: undefined }));
                      }}
                      placeholder="https://.../foto-makanan.jpg"
                      className={`mt-1.5 block min-h-[48px] w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/60 focus:outline-none focus:ring-2 ${
                        errors.imageUrl
                          ? 'border-md-error focus:border-md-error focus:ring-md-error/25'
                          : 'border-md-outline focus:border-md-primary focus:ring-md-primary/25'
                      }`}
                    />
                    {errors.imageUrl && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-md-error">
                        {errors.imageUrl}
                      </p>
                    )}
                  </div>
                </div>

                {/* M3 Dialog Actions */}
                <div className="flex items-center justify-end gap-2 border-t border-md-outline-variant/60 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode({ kind: 'closed' });
                      setErrors({});
                    }}
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm font-semibold text-md-primary transition-colors hover:bg-md-primary/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-md-primary px-6 py-2 text-sm font-semibold text-md-on-primary transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                  >
                    {formMode.kind === 'edit' ? 'Simpan Perubahan' : 'Simpan Menu'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

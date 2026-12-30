'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SEED_MENUS } from '../data/seedMenus';
import type { MenuItem } from '../types';
import { isValidImageUrl } from '../utils/format';

type SlideItem = {
  id: string;
  nama: string;
  imageUrl: string;
};

type HeroBannerSlideshowProps = {
  menus: MenuItem[];
  children: React.ReactNode;
};

const SLIDE_INTERVAL_MS = 4500;

const FALLBACK_SLIDES: SlideItem[] = SEED_MENUS.filter(
  (item): item is MenuItem & { imageUrl: string } => Boolean(item.imageUrl)
).map((item) => ({
  id: item.id,
  nama: item.nama,
  imageUrl: item.imageUrl,
}));

export function HeroBannerSlideshow({ menus, children }: HeroBannerSlideshowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const slides = useMemo<SlideItem[]>(() => {
    const valid = menus
      .filter((item): item is MenuItem & { imageUrl: string } => {
        if (!item.imageUrl) return false;
        const trimmed = item.imageUrl.trim();
        return isValidImageUrl(trimmed) && !failedUrls.includes(trimmed);
      })
      .map((item) => ({
        id: item.id,
        nama: item.nama,
        imageUrl: item.imageUrl.trim(),
      }));

    if (valid.length > 0) return valid.slice(0, 6);

    const fallbackValid = FALLBACK_SLIDES.filter(
      (slide) => !failedUrls.includes(slide.imageUrl)
    );
    return fallbackValid;
  }, [menus, failedUrls]);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const currentSlide = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const handleImageError = (url: string) => {
    setFailedUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  return (
    <div className="relative mb-5 overflow-hidden rounded-[28px] bg-[#101c12] shadow-sm sm:mb-6">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence mode="sync" initial={false}>
          {currentSlide && (
            <motion.img
              key={currentSlide.imageUrl}
              src={currentSlide.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => handleImageError(currentSlide.imageUrl)}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.9, ease: 'easeInOut' },
                scale: { duration: SLIDE_INTERVAL_MS / 1000 + 0.8, ease: 'easeOut' },
              }}
              className="absolute inset-0 h-full w-full object-cover brightness-[0.44] saturate-[1.08]"
            />
          )}
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-[#08120a]/80 via-[#0a160c]/45 to-[#0a160c]/40" />
      </div>

      <div className="relative z-10 flex min-h-[212px] flex-col items-center justify-center px-6 py-10 text-center sm:min-h-[238px] sm:px-10 sm:py-12">
        {children}

        {slides.length > 1 && (
          <div className="mt-6 flex items-center gap-2" role="tablist" aria-label="Slide gambar makanan">
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Tampilkan foto ${slide.nama}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 ${
                    isActive ? 'w-6 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {currentSlide && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-4 z-10 hidden text-[11px] font-medium tracking-wide text-white/75 sm:inline"
        >
          {currentSlide.nama}
        </span>
      )}
    </div>
  );
}

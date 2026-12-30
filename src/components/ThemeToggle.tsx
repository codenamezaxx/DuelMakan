'use client';

import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types';

type ThemeToggleProps = {
  theme: ThemeMode;
  onToggle: () => void;
};

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={isDark ? 'Tema terang' : 'Tema gelap'}
      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-md-on-surface-variant transition-colors duration-150 hover:bg-md-on-surface/8 hover:text-md-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface active:bg-md-on-surface/12"
    >
      {isDark ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

import Link from 'next/link';
import { ArrowLeft, UtensilsCrossed } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-md-surface px-4 py-12 text-center text-md-on-surface">
      <div className="w-full max-w-md rounded-[28px] bg-md-surface-low p-8">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-md-primary-container text-md-on-primary-container">
          <UtensilsCrossed className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight text-md-on-surface">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-md-on-surface-variant">
          Sepertinya halaman yang kamu cari nggak ada. Yuk kembali ke arena DuelMakan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-md-primary px-6 py-2.5 text-sm font-semibold text-md-on-primary transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 focus-visible:ring-offset-md-surface-low"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}

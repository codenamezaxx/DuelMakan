import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DuelMakan — Adu Menu, Langsung Makan',
  description:
    'Aplikasi turnamen 1 lawan 1 yang membantu memutuskan mau makan apa secara cepat, ringan, dan bebas bingung.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'DuelMakan — Adu Menu, Langsung Makan',
    description:
      'Aplikasi turnamen 1 lawan 1 yang membantu memutuskan mau makan apa secara cepat, ringan, dan bebas bingung.',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DuelMakan — Adu Menu, Langsung Makan',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DuelMakan — Adu Menu, Langsung Makan',
    description:
      'Aplikasi turnamen 1 lawan 1 yang membantu memutuskan mau makan apa secara cepat, ringan, dan bebas bingung.',
    images: ['/og-image.png'],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('duelmakan_theme_v1');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${outfit.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="min-h-screen bg-md-surface font-sans text-md-on-surface antialiased transition-colors duration-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

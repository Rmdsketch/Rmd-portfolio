import { Inter, IBM_Plex_Mono } from 'next/font/google';
import { PrefsProvider } from '@/components/shell/Prefs';
import { ShellProvider } from '@/components/shell/ShellState';
import { MusicProvider } from '@/components/shell/MusicState';
import Shell from '@/components/shell/Shell';
import { getDict, getThemeCookie } from '@/lib/i18n';
import { site } from '@/content/site';
import './globals.css';

// The UI font is the system font first (-apple-system: SF Pro on Apple
// devices, which is what a macOS shell should read as). SF Pro cannot be
// shipped to other systems, so Inter, the closest open match in metrics and
// tone, is self-hosted as the fallback. IBM Plex Mono is for the Terminal.
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-mono', display: 'swap' });

export async function generateMetadata() {
  const { lang, t } = await getDict();
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s · ${site.name}` },
    description: t.meta.description,
    applicationName: site.brand,
    authors: [{ name: site.name }],
    openGraph: {
      type: 'website',
      siteName: site.brand,
      title: t.meta.title,
      description: t.meta.description,
      locale: lang === 'id' ? 'id_ID' : 'en_US',
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/icons/favicon-48.png', sizes: '48x48', type: 'image/png' },
        { url: '/icons/favicon-64.png', sizes: '64x64', type: 'image/png' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#9fcdea' },
    { media: '(prefers-color-scheme: dark)', color: '#08132b' },
  ],
};

export default async function RootLayout({ children }) {
  const { lang, t } = await getDict();
  const theme = await getThemeCookie();
  return (
    <html lang={lang} data-theme={theme ?? undefined} className={`${sans.variable} ${mono.variable}`}>
      <body>
        <PrefsProvider lang={lang} t={t} initialTheme={theme}>
          <ShellProvider>
            <MusicProvider>
              <Shell>{children}</Shell>
            </MusicProvider>
          </ShellProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}

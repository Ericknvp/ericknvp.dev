import type { Metadata } from 'next'
import { GoogleAnalytics } from '@next/third-parties/google'
import './globals.css'
import { LanguageProvider } from '@/providers/LanguageProvider'

const accentColors = ['#d2fa76', '#ffe169', '#82caff', '#ffb36a', '#ff858b', '#cda5ff']

const selectAccent = `
  (() => {
    const colors = ${JSON.stringify(accentColors)};
    const key = 'portfolio-accent';
    let previous;
    try { previous = sessionStorage.getItem(key); } catch {}
    const choices = colors.filter(color => color !== previous);
    const accent = choices[Math.floor(Math.random() * choices.length)];
    document.documentElement.style.setProperty('--signal', accent);
    try { sessionStorage.setItem(key, accent); } catch {}
  })();
`

export const metadata: Metadata = {
  title: 'Ericknvp - Full Stack Developer',
  description: 'Portfolio of Erick, Full Stack and Mobile Developer from Pereira, Colombia. Specializing in Flutter, Python, and web development.',
  openGraph: {
    title: 'Ericknvp - Full Stack Developer',
    description: 'Portfolio of Erick, Full Stack and Mobile Developer from Pereira, Colombia.',
    url: 'https://ericknvp-dev.vercel.app',
    siteName: 'Ericknvp',
    images: [
      {
        url: 'https://ericknvp-dev.vercel.app/avatar-erick.png',
        width: 800,
        height: 800,
        alt: 'Erick - Full Stack Developer',
      },
    ],
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const analyticsId = process.env.NODE_ENV === 'production' ? process.env.NEXT_PUBLIC_GA_ID?.trim() : undefined
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: selectAccent }} />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
        {analyticsId && <GoogleAnalytics gaId={analyticsId} />}
      </body>
    </html>
  )
}

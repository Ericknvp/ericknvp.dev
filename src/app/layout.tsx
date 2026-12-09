import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from '@/providers/LanguageProvider'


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
  return (
    <html lang="es">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  )
}

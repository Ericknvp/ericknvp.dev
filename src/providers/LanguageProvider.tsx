'use client'

import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'
import { type Locale, translations, type Translations } from '@/lib/i18n'

interface LangCtx {
  locale: Locale
  t: Translations
  toggle: () => void
}

const LanguageContext = createContext<LangCtx>({
  locale: 'es',
  t: translations.es,
  toggle: () => {},
})

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener('portfolio-locale', onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener('portfolio-locale', onChange)
  }
}

function readLocale(): Locale {
  return localStorage.getItem('locale') === 'en' ? 'en' : 'es'
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore<Locale>(subscribe, readLocale, () => 'es')

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  function toggle() {
    localStorage.setItem('locale', locale === 'en' ? 'es' : 'en')
    window.dispatchEvent(new Event('portfolio-locale'))
  }

  return (
    <LanguageContext.Provider value={{ locale, t: translations[locale], toggle }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLang = () => useContext(LanguageContext)

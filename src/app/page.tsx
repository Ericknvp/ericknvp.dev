'use client'

import Avatar from '@/components/ui/Avatar'
import NeuralField from '@/components/ui/NeuralField'
import MusicPlayer from '@/components/ui/MusicPlayer'
import Projects from '@/components/sections/Projects'
import Contact from '@/components/sections/Contact'
import { useLang } from '@/providers/LanguageProvider'
import { FaGithub } from 'react-icons/fa'
import { useRef } from 'react'

const skills = {
  Mobile: 'Flutter · Dart · Firebase · Android Studio',
  Frontend: 'HTML · CSS · JavaScript · TypeScript · Bootstrap · Tailwind · React · Next.js · Angular',
  Backend: 'Java · Spring Boot · Python · Flask · PHP · MySQL · MongoDB · Supabase',
  Tools: 'Git · VS Code · AWS · n8n',
}

export default function Home() {
  const { t, locale, toggle } = useLang()
  const spanish = locale === 'es'
  const pulseStartedAt = useRef(0)

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="wordmark" href="#inicio">ericknvp<span>.dev</span></a>
          <nav aria-label={spanish ? 'Navegación principal' : 'Main navigation'}>
            <a href="#projects">{t.nav.projects}</a>
            <a href="#about">{t.nav.about}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
          <button className="language" onClick={toggle} aria-label={spanish ? 'Switch to English' : 'Cambiar a español'}>
            {spanish ? 'EN' : 'ES'}
          </button>
        </div>
      </header>
      <main id="inicio">
        <NeuralField pulseStartedAt={pulseStartedAt} />
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="shell hero-layout">
            <h1 id="hero-title">
              <span className="hero-name">Ericknvp<span className="hero-name-ink" aria-hidden="true">Ericknvp</span></span>
              <span aria-hidden="true">.</span>
            </h1>
            <div className="hero-copy">
              <p className="hero-role">{t.hero.role}</p>
              <p className="hero-description">{t.hero.desc}</p>
              <div className="hero-actions">
                <a className="primary-link" href="#projects">{t.hero.cta_projects} <span aria-hidden="true">↓</span></a>
                <a className="github-link" href="https://github.com/Ericknvp"><FaGithub aria-hidden="true" /> GitHub</a>
              </div>
              <button className="neural-trigger mono" type="button" onClick={() => {
                pulseStartedAt.current = performance.now()
                window.dispatchEvent(new Event('portfolio-neural-pulse'))
              }}>
                <span className="neural-trigger-dot" aria-hidden="true" />
                {spanish ? 'Activar red neuronal' : 'Activate neural network'}
              </button>
            </div>
            <figure className="portrait">
              <Avatar label={spanish ? 'Retrato de Erick en ASCII' : 'Erick’s ASCII portrait'} />
              <figcaption className="mono"><span>Pereira, Colombia</span><span>ASCII ↗</span></figcaption>
            </figure>
          </div>
        </section>
        <Projects />
        <section className="shell section profile" id="about">
          <div>
            <h2>{t.about.title}</h2>
            <p>{t.about.card1_p1}</p>
            <p>{t.about.card1_p2}</p>
            <dl className="facts">
              {Object.entries(t.about.facts).map(([key, value]) => (
                <div key={key}>
                  <dt>{t.about.factLabels[key as keyof typeof t.about.factLabels]}</dt>
                  <dd>{Array.isArray(value) ? value.join(' · ') : value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div id="skills">
            <h3>{t.skills.title}</h3>
            <dl className="skills">
              {Object.entries(skills).map(([key, value]) => (
                <div key={key}><dt>{spanish && key === 'Tools' ? 'Herramientas' : spanish && key === 'Mobile' ? 'Móvil' : key}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </div>
        </section>
        <Contact />
      </main>
      <footer className="shell site-footer">
        <small>© {new Date().getFullYear()} {t.footer.copyright}</small>
        <div><a href="https://github.com/Ericknvp/ericknvp.dev">{t.footer.repo} ↗</a><a href="https://instagram.com/ericknvp">Instagram ↗</a></div>
      </footer>
      <MusicPlayer spanish={spanish} />
    </>
  )
}

'use client'

import Avatar from '@/components/ui/Avatar'
import NeuralField from '@/components/ui/NeuralField'
import NeuralDemo, { useNeuralDemo } from '@/components/ui/NeuralDemo'
import MusicPlayer from '@/components/ui/MusicPlayer'
import Projects from '@/components/sections/Projects'
import Profile, { getSkillLabels } from '@/components/sections/Profile'
import Contact from '@/components/sections/Contact'
import { useLang } from '@/providers/LanguageProvider'
import { FaGithub } from 'react-icons/fa'
import { LuArrowDown, LuArrowUpRight, LuChevronUp, LuX } from 'react-icons/lu'
import { useEffect, useRef } from 'react'

export default function Home() {
  const { t, locale, toggle } = useLang()
  const spanish = locale === 'es'
  const skillLabels = useRef<string[]>([])
  const pulseStartedAt = useRef(0)
  const pulseClosedAt = useRef(0)
  const main = useRef<HTMLElement>(null)
  const neuralDemo = useNeuralDemo({
    onRun: () => {
      const shuffled = getSkillLabels(locale)
      for (let last = shuffled.length - 1; last > 0; last--) {
        const next = Math.floor(Math.random() * (last + 1))
        const skill = shuffled[last]
        shuffled[last] = shuffled[next]
        shuffled[next] = skill
      }
      skillLabels.current = shuffled
      pulseClosedAt.current = 0
      pulseStartedAt.current = performance.now()
      window.dispatchEvent(new Event('portfolio-neural-pulse'))
    },
    onClose: () => {
      pulseClosedAt.current = performance.now()
      window.dispatchEvent(new Event('portfolio-neural-pulse'))
    },
  })
  const neuralFocused = neuralDemo.focused

  useEffect(() => {
    if (!main.current) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target.classList.contains('section-title-motion')) {
          entry.target.classList.toggle('in-view', entry.isIntersecting)
          continue
        }
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in-view')
        observer.unobserve(entry.target)
      }
    }, { threshold: .22 })

    main.current.querySelectorAll('.project-media, .section-title-motion, .skill-list, .contact-layout form').forEach(element => {
      observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <header className="site-header" inert={neuralFocused}>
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
      <main id="inicio" ref={main} data-neural-focused={neuralFocused} onKeyDown={event => {
        if (neuralFocused && event.key === 'Escape') neuralDemo.close()
      }}>
        <NeuralField pulseStartedAt={pulseStartedAt} pulseClosedAt={pulseClosedAt} skillLabels={skillLabels} orbitReady={neuralDemo.orbitReady} spanish={spanish} />
        {neuralDemo.orbitReady && (
          <div className="neural-orbit-controls">
            <p className="neural-orbit-hint mono" aria-hidden="true">
              {spanish ? 'Arrastra para girar' : 'Drag to rotate'}
            </p>
            <details className="neural-explanation" onKeyDown={event => {
              if (event.key !== 'Escape' || !event.currentTarget.open) return
              event.stopPropagation()
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus({ preventScroll: true })
            }}>
              <summary className="mono">
                {spanish ? '¿Cómo funciona?' : 'How does it work?'}
                <LuChevronUp aria-hidden="true" />
              </summary>
              <section className="neural-explanation-panel" aria-labelledby="neural-explanation-title" tabIndex={0}>
                <h2 id="neural-explanation-title">{spanish ? '¿Qué es una red neuronal?' : 'What is a neural network?'}</h2>
                <p>{spanish
                  ? 'Es un modelo de IA formado por capas de unidades conectadas. Cada unidad combina señales usando pesos y pasa el resultado a la siguiente capa. Durante el entrenamiento, la red ajusta esos pesos a partir de ejemplos para mejorar sus predicciones.'
                  : 'It’s an AI model made of layers of connected units. Each unit combines signals using weights and passes the result to the next layer. During training, the network adjusts those weights using examples to improve its predictions.'}</p>
                <p>{spanish
                  ? 'Un modelo de lenguaje usa ese proceso para predecir qué fragmento de texto podría venir después. Repite ese paso para construir una respuesta.'
                  : 'A language model uses this process to predict which piece of text might come next. It repeats that step to build a response.'}</p>
                <p className="neural-explanation-note">{spanish
                  ? 'El pulso ilustra cómo avanza una señal por la red. Las etiquetas muestran habilidades de mi portafolio.'
                  : 'The pulse illustrates how a signal travels through the network. The labels show skills from my portfolio.'}</p>
                <a
                  className="neural-explanation-source"
                  href={`https://cloud.google.com/discover/what-is-a-neural-network?hl=${spanish ? 'es-419' : 'en'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {spanish ? 'Leer más en Google Cloud' : 'Read more on Google Cloud'} <LuArrowUpRight className="inline-arrow" aria-hidden="true" />
                  <span className="sr-only">{spanish ? ' (abre en otra pestaña)' : ' (opens in a new tab)'}</span>
                </a>
              </section>
            </details>
          </div>
        )}
        {neuralFocused && (
          <button
            ref={button => { button?.focus({ preventScroll: true }) }}
            className="neural-close mono"
            type="button"
            onClick={neuralDemo.close}
            aria-label={spanish ? 'Cerrar simulación neuronal' : 'Close neural simulation'}
          >
            <LuX aria-hidden="true" />
            {spanish ? 'Cerrar' : 'Close'}
          </button>
        )}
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
              <div className="hero-actions" inert={neuralFocused}>
                <a className="primary-link" href="#projects">{t.hero.cta_projects} <LuArrowDown className="inline-arrow" aria-hidden="true" /></a>
                <a className="github-link" href="https://github.com/Ericknvp"><FaGithub aria-hidden="true" /> GitHub</a>
              </div>
              <NeuralDemo spanish={spanish} {...neuralDemo} />
            </div>
            <figure className="portrait" inert={neuralFocused}>
              <Avatar label={spanish ? 'Retrato de Erick en ASCII' : 'Erick’s ASCII portrait'} />
              <figcaption className="mono"><span>Pereira, Colombia</span><span>ASCII <LuArrowUpRight className="inline-arrow" aria-hidden="true" /></span></figcaption>
            </figure>
          </div>
        </section>
        <div className="portfolio-sections" inert={neuralFocused}>
          <Projects />
          <Profile simulation={<NeuralDemo spanish={spanish} {...neuralDemo} />} />
          <Contact />
        </div>
        <span className="sr-only" role="status">
          {neuralDemo.completed && (spanish ? 'Simulación neuronal cerrada' : 'Neural simulation closed')}
        </span>
      </main>
      <footer className="shell site-footer" inert={neuralFocused}>
        <small>© {new Date().getFullYear()} {t.footer.copyright}</small>
        <div><a href="https://github.com/Ericknvp/ericknvp.dev">{t.footer.repo} <LuArrowUpRight className="inline-arrow" aria-hidden="true" /></a><a href="https://instagram.com/ericknvp">Instagram <LuArrowUpRight className="inline-arrow" aria-hidden="true" /></a></div>
      </footer>
      <div className="portfolio-player" inert={neuralFocused}>
        <MusicPlayer spanish={spanish} />
      </div>
    </>
  )
}

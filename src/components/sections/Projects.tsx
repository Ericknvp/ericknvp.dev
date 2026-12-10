'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { FaPause, FaPlay } from 'react-icons/fa'
import { LuArrowUpRight } from 'react-icons/lu'
import { useLang } from '@/providers/LanguageProvider'

type Shot = { src: string; originalQuality?: boolean; label?: { es: string; en: string } }

const mikartaShots: Shot[] = [
  { src: '/images/mikarta/carta-panel.webp', label: { es: 'Editor de la carta y vista previa', en: 'Menu editor and preview' } },
  { src: '/images/mikarta/inicio-panel.webp', label: { es: 'Inicio del panel del restaurante', en: 'Restaurant dashboard home' } },
  { src: '/images/mikarta/tablero-pedidos.webp', label: { es: 'Tablero de pedidos', en: 'Order board' } },
  { src: '/images/mikarta/reporte-ventas.webp', label: { es: 'Reporte de ventas en tablet', en: 'Sales report on tablet' } },
].map(shot => ({ ...shot, originalQuality: true }))

const projects = [
  { slug: 'mikarta', shots: mikartaShots, tech: 'Next.js · Supabase · TypeScript · Tailwind', live: 'https://mikarta.co' },
  { slug: 'monedo', shots: [1, 2, 3].map(index => ({ src: '/images/monedo/store-' + index + '.png' })), tech: 'Flutter · Dart · Firebase', repo: 'https://github.com/Ericknvp/monedo', live: 'https://monedo-e7849.web.app' },
]

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(listener: () => void) {
  const preference = window.matchMedia(reducedMotionQuery)
  preference.addEventListener('change', listener)
  return () => preference.removeEventListener('change', listener)
}

function Gallery({ shots, title, autoplay }: { shots: Shot[]; title: string; autoplay: boolean }) {
  const [active, setActive] = useState(0)
  const [playback, setPlayback] = useState<boolean | null>(null)
  const preview = useRef<HTMLDivElement>(null)
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
  const playing = autoplay && (playback ?? !reducedMotion)
  const { locale } = useLang()
  const shot = shots[active]
  const rotationLabel = locale === 'es'
    ? (playing ? 'Pausar rotación' : 'Reanudar rotación')
    : (playing ? 'Pause rotation' : 'Resume rotation')

  useEffect(() => {
    const element = preview.current
    if (!playing || !element) return

    let visible = false
    let timer: number | undefined
    function syncTimer() {
      window.clearTimeout(timer)
      if (visible && !document.hidden) {
        timer = window.setTimeout(() => setActive((active + 1) % shots.length), 5500)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncTimer()
    }, { threshold: .35 })
    observer.observe(element)
    document.addEventListener('visibilitychange', syncTimer)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncTimer)
    }
  }, [active, playing, shots.length])

  return (
    <>
      <div ref={preview} className="project-image">
        <Image key={shot.src} src={shot.src} alt={shot.label?.[locale] ?? title} fill
          unoptimized={shot.originalQuality} sizes="(max-width: 800px) 90vw, 55vw" />
      </div>
      <div className="gallery-controls" role="group" aria-label={locale === 'es' ? 'Capturas' : 'Screenshots'}>
        {shots.map((item, index) => (
          <button type="button" key={item.src} onClick={() => setActive(index)} aria-pressed={active === index}
            aria-label={item.label?.[locale] ?? (locale === 'es' ? 'Captura ' : 'Screenshot ') + (index + 1)}>
            {String(index + 1).padStart(2, '0')}
          </button>
        ))}
        {autoplay && (
          <button type="button" className="gallery-playback" aria-label={rotationLabel} title={rotationLabel}
            onClick={() => setPlayback(!playing)}>
            {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
          </button>
        )}
      </div>
    </>
  )
}

export default function Projects() {
  const { t, locale } = useLang()
  return (
    <section className="shell section work" id="projects">
      <h2 className="section-title-motion"><span>{t.projects.title}</span></h2>
      {projects.map((project, index) => {
        const copy = t.projects.items[index]
        return (
          <article className={'project project-' + project.slug} key={project.slug}>
            <div className="project-media">
              <Gallery shots={project.shots} title={copy.title} autoplay={project.slug === 'mikarta'} />
            </div>
            <div className="project-copy">
              <h3>{copy.title}</h3>
              <p>{copy.description}</p>
              <p className="mono project-tech">{project.tech}</p>
              <details className="case">
                <summary>{t.projects.viewCase}</summary>
                <dl>
                  <div><dt>{t.projects.problem}</dt><dd>{copy.problem}</dd></div>
                  <div><dt>{t.projects.approach}</dt><dd>{copy.approach}</dd></div>
                  <div><dt>{t.projects.result}</dt><dd>{copy.result}</dd></div>
                </dl>
              </details>
              <div className="project-links">
                {project.live && <a className="project-visit" href={project.live}>{locale === 'es' ? 'Visitar sitio' : 'Visit site'}</a>}
                {project.repo && <a href={project.repo}>GitHub <LuArrowUpRight className="inline-arrow" aria-hidden="true" /></a>}
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}

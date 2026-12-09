'use client'

import Image from 'next/image'
import { useState } from 'react'
import { useLang } from '@/providers/LanguageProvider'

type Shot = { src: string; phone?: string; label?: { es: string; en: string } }

const mikartaShots: Shot[] = [
  { src: '/images/mikarta/menu-web.webp', phone: '/images/mikarta/menu-movil.webp', label: { es: 'Carta digital en escritorio y móvil', en: 'Digital menu on desktop and mobile' } },
  { src: '/images/mikarta/editor-menu.webp', label: { es: 'Editor de la carta', en: 'Menu editor' } },
  { src: '/images/mikarta/crear-pedido.webp', label: { es: 'Creación de un pedido', en: 'Creating an order' } },
  { src: '/images/mikarta/reporte-ventas.webp', label: { es: 'Reporte de ventas', en: 'Sales report' } },
]

const projects = [
  { slug: 'mikarta', shots: mikartaShots, tech: 'Next.js · Supabase · TypeScript · Tailwind', repo: 'https://github.com/Ericknvp/mikarta', live: 'https://mikarta.co' },
  { slug: 'monedo', shots: [1, 2, 3].map(index => ({ src: '/images/monedo/store-' + index + '.png' })), tech: 'Flutter · Dart · Firebase', repo: 'https://github.com/Ericknvp/monedo', live: 'https://monedo-e7849.web.app' },
]

function Gallery({ shots, title }: { shots: Shot[]; title: string }) {
  const [active, setActive] = useState(0)
  const { locale } = useLang()
  const shot = shots[active]
  return (
    <>
      <div key={shot.src} className={shot.phone ? 'project-image project-image-paired' : 'project-image'}>
        <Image src={shot.src} alt={shot.label?.[locale] ?? title} fill sizes="(max-width: 800px) 90vw, 55vw" />
        {shot.phone && (
          <div className="project-image-phone">
            <Image src={shot.phone} alt="" fill sizes="(max-width: 800px) 20vw, 12vw" />
          </div>
        )}
      </div>
      <div className="gallery-controls" role="group" aria-label={locale === 'es' ? 'Capturas' : 'Screenshots'}>
        {shots.map((item, index) => (
          <button type="button" key={item.src} onClick={() => setActive(index)} aria-pressed={active === index}
            aria-label={item.label?.[locale] ?? (locale === 'es' ? 'Captura ' : 'Screenshot ') + (index + 1)}>
            {String(index + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
    </>
  )
}

export default function Projects() {
  const { t, locale } = useLang()
  return (
    <section className="shell section work" id="projects">
      <h2>{t.projects.title}</h2>
      {projects.map((project, index) => {
        const copy = t.projects.items[index]
        return (
          <article className={'project project-' + project.slug} key={project.slug}>
            <div className="project-media">
              <Gallery shots={project.shots} title={copy.title} />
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
                {project.live && <a href={project.live}>{locale === 'es' ? 'Visitar sitio' : 'Visit site'} ↗</a>}
                <a href={project.repo}>GitHub ↗</a>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}

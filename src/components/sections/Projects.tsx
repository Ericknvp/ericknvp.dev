'use client'

import Image from 'next/image'
import { useState } from 'react'
import { useLang } from '@/providers/LanguageProvider'

const projects = [
  { slug: 'mikarta', shots: ['/images/mikarta/landing.jpg', '/images/mikarta/editor.jpg', '/images/mikarta/menu.jpg'], tech: 'Next.js · Supabase · TypeScript · Tailwind', repo: 'https://github.com/Ericknvp/mikarta', live: 'https://mikarta.co' },
  { slug: 'monedo', shots: ['/images/monedo/store-1.png', '/images/monedo/store-2.png', '/images/monedo/store-3.png'], tech: 'Flutter · Dart · Firebase', repo: 'https://github.com/Ericknvp/monedo', live: 'https://monedo-e7849.web.app' },
  { slug: 'travelia', video: '/videos/travelia.mp4', tech: 'Python · Flask · MySQL · MongoDB', repo: 'https://github.com/Ericknvp/Travelia' },
]

function Gallery({ shots, title }: { shots: string[]; title: string }) {
  const [active, setActive] = useState(0)
  const { locale } = useLang()
  return (
    <>
      <div className="project-image">
        <Image src={shots[active]} alt={title} fill sizes="(max-width: 800px) 90vw, 55vw" />
      </div>
      <div className="gallery-controls" role="group" aria-label={locale === 'es' ? 'Capturas' : 'Screenshots'}>
        {shots.map((shot, index) => (
          <button type="button" key={shot} onClick={() => setActive(index)} aria-pressed={active === index}
            aria-label={locale === 'es' ? 'Captura ' + (index + 1) : 'Screenshot ' + (index + 1)}>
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
              {project.shots && <Gallery shots={project.shots} title={copy.title} />}
              {project.video && (
                <video controls playsInline preload="metadata" src={project.video} aria-label={copy.title} />
              )}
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

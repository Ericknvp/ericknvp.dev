'use client'

import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { FaAws, FaJava } from 'react-icons/fa'
import { FiBriefcase, FiCrosshair, FiGlobe, FiLink2, FiMapPin } from 'react-icons/fi'
import {
  SiAndroidstudio, SiAngular, SiBootstrap, SiClaude, SiCss, SiDart, SiFirebase, SiFlask, SiFlutter,
  SiGit, SiGithubactions, SiHtml5, SiJavascript, SiModelcontextprotocol, SiMongodb, SiMysql,
  SiN8N, SiNestjs, SiNextdotjs, SiNodedotjs, SiNumpy, SiOllama, SiOpenai, SiPhp, SiPython,
  SiReact, SiSpringboot, SiSupabase, SiTailwindcss, SiTypescript,
} from 'react-icons/si'
import { VscVscode } from 'react-icons/vsc'
import { useLang } from '@/providers/LanguageProvider'

const groups: { es: string; en: string; items: [name: string, icon: IconType, color: string][] }[] = [
  { es: 'Móvil', en: 'Mobile', items: [
    ['Flutter', SiFlutter, '#54c5f8'],
    ['Dart', SiDart, '#44b7ee'],
    ['Firebase', SiFirebase, '#ffca28'],
    ['Android Studio', SiAndroidstudio, '#3ddc84'],
  ] },
  { es: 'Frontend', en: 'Frontend', items: [
    ['HTML', SiHtml5, '#ef6847'],
    ['CSS', SiCss, '#aa84f1'],
    ['JavaScript', SiJavascript, '#f7df1e'],
    ['TypeScript', SiTypescript, '#6ca8ef'],
    ['Bootstrap', SiBootstrap, '#b085f7'],
    ['Tailwind', SiTailwindcss, '#39c8dc'],
    ['React', SiReact, '#61dafb'],
    ['Next.js', SiNextdotjs, '#f1f2e8'],
    ['Angular', SiAngular, '#ff547c'],
  ] },
  { es: 'Backend', en: 'Backend', items: [
    ['Java', FaJava, '#ffaa4a'],
    ['Spring Boot', SiSpringboot, '#83ca57'],
    ['Python', SiPython, '#63aee1'],
    ['Flask', SiFlask, '#dae4d8'],
    ['PHP', SiPhp, '#a6a8e7'],
    ['Node.js', SiNodedotjs, '#83ca57'],
    ['NestJS', SiNestjs, '#ff6683'],
    ['APIs REST', FiLink2, '#70d5e1'],
    ['MySQL', SiMysql, '#71b7d6'],
    ['MongoDB', SiMongodb, '#68c56e'],
    ['Supabase', SiSupabase, '#3fcf8e'],
  ] },
  { es: 'Herramientas de IA', en: 'AI Tools', items: [
    ['MCP', SiModelcontextprotocol, '#f1f2e8'],
    ['NumPy', SiNumpy, '#64c4f0'],
    ['Ollama', SiOllama, '#f1f2e8'],
    ['OpenAI', SiOpenai, '#71d3ba'],
    ['Claude Code', SiClaude, '#e8a48d'],
  ] },
  { es: 'Herramientas', en: 'Tools', items: [
    ['Git', SiGit, '#ff7054'],
    ['GitHub Actions', SiGithubactions, '#67a8ff'],
    ['VS Code', VscVscode, '#49aff2'],
    ['AWS', FaAws, '#ffad33'],
    ['n8n', SiN8N, '#ff7594'],
  ] },
]

const facts = [
  ['Experience', FiBriefcase],
  ['Location', FiMapPin],
  ['Focus', FiCrosshair],
  ['Languages', FiGlobe],
] as const

function skillLabel(name: string, locale: string) {
  return name === 'APIs REST' && locale === 'en' ? 'REST APIs' : name
}

export function getSkillLabels(locale: string) {
  return groups.flatMap(group => group.items.map(([name]) => skillLabel(name, locale)))
}

export default function Profile({ simulation }: { simulation: ReactNode }) {
  const { locale, t } = useLang()

  return (
    <section className="shell section profile" id="about" aria-labelledby="profile-title">
      <div>
        <h2 id="profile-title" className="section-title-motion"><span>{t.about.title}</span></h2>
        <p>{t.about.summary}</p>
        <dl className="facts">
          {facts.map(([key, Icon]) => {
            const value = t.about.facts[key]
            return (
              <div key={key}>
                <dt><Icon aria-hidden="true" />{t.about.factLabels[key]}</dt>
                <dd>{Array.isArray(value) ? value.join(' · ') : value}</dd>
              </div>
            )
          })}
        </dl>
      </div>
      <div id="skills">
        <h3>{t.skills.title}</h3>
        {simulation}
        <dl className="skills">
          {groups.map(group => (
            <div key={group.en}>
              <dt>{group[locale]}</dt>
              <dd>
                <ul className="skill-list" data-columns={group.items.length === 9 ? 3 : group.items.length === 5 ? 5 : 4}>
                  {group.items.map(([name, Icon, color]) => (
                    <li key={name}><Icon aria-hidden="true" color={color} /><span>{skillLabel(name, locale)}</span></li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

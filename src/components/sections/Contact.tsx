'use client'

import { useState } from 'react'
import { LuArrowUpRight } from 'react-icons/lu'
import { useLang } from '@/providers/LanguageProvider'

const email = 'narvaezvegaerick@gmail.com'
type Status = 'idle' | 'loading' | 'success' | 'error'

export default function Contact() {
  const { t } = useLang()
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'loading') return
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form))
    setStatus('loading')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) throw new Error('Contact request failed')
      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="contact" id="contact">
      <div className="section shell contact-layout">
        <div>
          <h2 className="section-title-motion"><span>{t.contact.title}</span></h2>
          {t.contact.desc && <p>{t.contact.desc}</p>}
          <a className="contact-email" href={'mailto:' + email}>{email} <LuArrowUpRight className="inline-arrow" aria-hidden="true" /></a>
        </div>
        {status === 'success' ? (
          <div role="status">
            <h3>{t.contact.sentTitle}</h3>
            <p>{t.contact.sentDesc}</p>
            <button className="primary-link" onClick={() => setStatus('idle')}>{t.contact.sendAnother}</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} aria-busy={status === 'loading'}>
            <div className="form-pair">
              <label>{t.contact.name}<input name="name" autoComplete="name" required /></label>
              <label>{t.contact.email}<input name="email" type="email" autoComplete="email" required /></label>
            </div>
            <label>{t.contact.subject}<input name="subject" required /></label>
            <label>{t.contact.message}<textarea name="message" rows={5} required /></label>
            {status === 'error' && <p role="alert">{t.contact.error}</p>}
            <button className="primary-link" disabled={status === 'loading'}>
              {status === 'loading' ? t.contact.sending : t.contact.send} <LuArrowUpRight className="inline-arrow" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import AsciiReveal from './AsciiReveal'

const portrait = '/avatar-erick.png'

export default function Avatar({ label }: { label: string }) {
  const button = useRef<HTMLButtonElement>(null)
  const [hovered, setHovered] = useState(false)
  const [selected, setSelected] = useState(false)
  const [pulsing, setPulsing] = useState(false)

  useEffect(() => {
    const portraitButton = button.current
    if (!portraitButton) return

    const touchMotion = window.matchMedia('(hover: none) and (pointer: coarse) and (prefers-reduced-motion: no-preference)')
    let visible = false
    let interval: number | undefined
    let timeout: number | undefined

    function stop() {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }

    function sync() {
      stop()
      setPulsing(false)
      if (!visible || document.hidden || !touchMotion.matches) return

      interval = window.setInterval(() => {
        setPulsing(true)
        timeout = window.setTimeout(() => setPulsing(false), 950)
      }, 3000)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .4
      sync()
    }, { threshold: .4 })

    observer.observe(portraitButton)
    touchMotion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)

    return () => {
      stop()
      observer.disconnect()
      touchMotion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <button
      ref={button}
      type="button"
      className="avatar"
      aria-label={label}
      aria-pressed={selected}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onBlur={() => setSelected(false)}
      onClick={() => setSelected(value => !value)}
    >
      <Image src={portrait} alt="" fill sizes="(max-width: 420px) 82vw, (max-width: 700px) 330px, 420px" className="object-cover" preload />
      <AsciiReveal src={portrait} width={320} height={320} active={hovered || selected || pulsing} />
    </button>
  )
}

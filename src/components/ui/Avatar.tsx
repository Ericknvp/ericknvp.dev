'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import AsciiReveal from './AsciiReveal'

const portrait = '/avatar-erick.png'

function playGlitch(context: AudioContext) {
  const time = context.currentTime
  const duration = .08
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  const burstSize = Math.max(1, Math.round(context.sampleRate / 7200))
  let noise = 0

  for (let index = 0; index < samples.length; index++) {
    if (index % burstSize === 0) noise = Math.round((Math.random() * 2 - 1) * 4) / 4
    samples[index] = noise
  }

  const source = context.createBufferSource()
  const gain = context.createGain()
  const filter = context.createBiquadFilter()

  source.buffer = buffer
  filter.type = 'bandpass'
  filter.frequency.value = 1800
  filter.Q.value = .6
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(.07, time + .003)
  gain.gain.linearRampToValueAtTime(0, time + .019)
  gain.gain.setValueAtTime(0, time + .028)
  gain.gain.linearRampToValueAtTime(.046, time + .031)
  gain.gain.linearRampToValueAtTime(0, time + .054)

  source.connect(filter).connect(gain).connect(context.destination)
  source.start(time)
  source.onended = () => {
    source.disconnect()
    filter.disconnect()
    gain.disconnect()
  }
}

export default function Avatar({ label }: { label: string }) {
  const button = useRef<HTMLButtonElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const audioResume = useRef<Promise<void> | null>(null)
  const [hovered, setHovered] = useState(false)
  const [selected, setSelected] = useState(false)
  const [pulsing, setPulsing] = useState(false)
  const active = hovered || selected || pulsing

  useEffect(() => {
    function unlockAudio() {
      if (!window.AudioContext) return
      audio.current ??= new AudioContext()
      if (audio.current.state !== 'running') audioResume.current = audio.current.resume().catch(() => {})
    }

    window.addEventListener('pointerup', unlockAudio)
    window.addEventListener('keydown', unlockAudio)
    return () => {
      window.removeEventListener('pointerup', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
      if (audio.current) void audio.current.close().catch(() => {})
      audio.current = null
      audioResume.current = null
    }
  }, [])

  useEffect(() => {
    if (!active || !audio.current) return
    let cancelled = false
    function sound() {
      if (!cancelled && !document.hidden && audio.current?.state === 'running') playGlitch(audio.current)
    }
    if (audio.current.state === 'running') sound()
    else void audioResume.current?.then(sound)
    return () => { cancelled = true }
  }, [active])

  useEffect(() => {
    const portraitButton = button.current
    if (!portraitButton) return

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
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
      if (!visible || document.hidden || !motion.matches) return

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
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)

    return () => {
      stop()
      observer.disconnect()
      motion.removeEventListener('change', sync)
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
      <AsciiReveal src={portrait} width={320} height={320} active={active} />
    </button>
  )
}

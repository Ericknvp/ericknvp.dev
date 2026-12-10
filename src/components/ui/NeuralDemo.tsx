'use client'

import { useEffect, useRef, useState } from 'react'

type Stage = 'idle' | 'running' | 'output'
export const neuralFocusIn = 420
export const neuralPulseDuration = 1800
export const neuralFocusOut = 480

function playNeuralPulse(context: AudioContext, time: number) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(320, time)
  oscillator.frequency.exponentialRampToValueAtTime(760, time + .13)
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(.045, time + .018)
  gain.gain.exponentialRampToValueAtTime(.001, time + .22)
  oscillator.connect(gain).connect(context.destination)
  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }
  oscillator.start(time)
  oscillator.stop(time + .23)
}

export default function NeuralDemo({ spanish, onRun, onFocusChange }: {
  spanish: boolean
  onRun: () => void
  onFocusChange: (focused: boolean) => void
}) {
  const [stage, setStage] = useState<Stage>('idle')
  const timer = useRef(0)
  const trigger = useRef<HTMLButtonElement>(null)
  const audio = useRef<AudioContext | null>(null)
  const running = stage === 'running'
  const result = spanish ? 'Propagación neuronal completada' : 'Neural signal propagation complete'

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    if (audio.current) void audio.current.close().catch(() => {})
    audio.current = null
  }, [])

  async function playSound(delay: number) {
    if (!window.AudioContext) return
    try {
      const context = audio.current ??= new AudioContext()
      const start = context.currentTime + delay / 1000
      if (context.state !== 'running') await context.resume()
      if (audio.current === context && context.state === 'running') {
        playNeuralPulse(context, Math.max(start, context.currentTime))
      }
    } catch {
      // Audio availability should never interrupt the simulation.
    }
  }

  function run() {
    if (running) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    void playSound(reducedMotion ? 0 : neuralFocusIn)
    onRun()
    if (reducedMotion) {
      setStage('output')
      return
    }
    setStage('running')
    onFocusChange(true)
    timer.current = window.setTimeout(() => {
      onFocusChange(false)
      timer.current = window.setTimeout(() => {
        setStage('output')
        if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true })
      }, neuralFocusOut)
    }, neuralFocusIn + neuralPulseDuration)
  }

  return (
    <div className="neural-demo">
      <button ref={trigger} className="neural-trigger mono" type="button" onClick={run} aria-disabled={running}>
        <span className="neural-trigger-dot" aria-hidden="true" />
        {stage === 'output'
          ? (spanish ? 'Repetir simulación' : 'Run simulation again')
          : (spanish ? 'Activar red neuronal' : 'Activate neural network')}
      </button>
      <span className="sr-only" role="status">{stage === 'output' ? result : ''}</span>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'

type Stage = 'idle' | 'running' | 'orbit' | 'closing' | 'output'
export const neuralFocusIn = 420
export const neuralPulseDuration = 3600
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

export function useNeuralDemo({ onRun, onClose }: {
  onRun: () => void
  onClose: () => void
}) {
  const [stage, setStage] = useState<Stage>('idle')
  const timer = useRef(0)
  const audio = useRef<AudioContext | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const orbitReady = stage === 'orbit'
  const focused = stage === 'running' || orbitReady
  const running = focused || stage === 'closing'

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

  function run(event: MouseEvent<HTMLButtonElement>) {
    if (running) return
    trigger.current = event.currentTarget
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    void playSound(reducedMotion ? 0 : neuralFocusIn)
    onRun()
    setStage(reducedMotion ? 'orbit' : 'running')
    if (!reducedMotion) {
      timer.current = window.setTimeout(() => setStage('orbit'), neuralFocusIn + neuralPulseDuration)
    }
  }

  function close() {
    if (!focused) return
    window.clearTimeout(timer.current)
    const focusedControl = document.activeElement
    onClose()
    setStage('closing')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      setStage('output')
      if (document.activeElement === document.body || document.activeElement === focusedControl) {
        trigger.current?.focus({ preventScroll: true })
      }
    }, reducedMotion ? 0 : neuralFocusOut)
  }

  return { focused, orbitReady, running, completed: stage === 'output', run, close }
}

export default function NeuralDemo({ spanish, running, completed, run }: {
  spanish: boolean
} & Pick<ReturnType<typeof useNeuralDemo>, 'running' | 'completed' | 'run'>) {
  return (
    <div className="neural-demo">
      <button className="neural-trigger mono" type="button" onClick={run} aria-disabled={running} tabIndex={running ? -1 : undefined}>
        <span className="neural-trigger-dot" aria-hidden="true" />
        {completed
          ? (spanish ? 'Repetir simulación' : 'Run simulation again')
          : (spanish ? 'Activar red neuronal' : 'Activate neural network')}
      </button>
    </div>
  )
}

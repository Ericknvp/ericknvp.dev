'use client'

import { useEffect, useRef, useState } from 'react'

type Stage = 'idle' | 'running' | 'output'
export const neuralFocusIn = 420
export const neuralPulseDuration = 1800
export const neuralFocusOut = 480

export default function NeuralDemo({ spanish, onRun, onFocusChange }: {
  spanish: boolean
  onRun: () => void
  onFocusChange: (focused: boolean) => void
}) {
  const [stage, setStage] = useState<Stage>('idle')
  const timer = useRef(0)
  const running = stage === 'running'
  const result = spanish ? 'Plato detectado' : 'Dish detected'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function run() {
    if (running) return
    onRun()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('output')
      return
    }
    setStage('running')
    onFocusChange(true)
    timer.current = window.setTimeout(() => {
      onFocusChange(false)
      timer.current = window.setTimeout(() => setStage('output'), neuralFocusOut)
    }, neuralFocusIn + neuralPulseDuration)
  }

  return (
    <div className="neural-demo">
      <button className="neural-trigger mono" type="button" onClick={run} aria-disabled={running}>
        <span className="neural-trigger-dot" aria-hidden="true" />
        {stage === 'output'
          ? (spanish ? 'Repetir simulación' : 'Run simulation again')
          : (spanish ? 'Activar red neuronal' : 'Activate neural network')}
      </button>
      <span className="sr-only" role="status">{stage === 'output' ? result : ''}</span>
    </div>
  )
}

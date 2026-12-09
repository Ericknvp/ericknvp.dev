'use client'

import { useEffect, useRef, useState } from 'react'

type Stage = 'idle' | 'input' | 'layers' | 'output'

export default function NeuralDemo({ spanish, onRun }: { spanish: boolean; onRun: () => void }) {
  const [stage, setStage] = useState<Stage>('idle')
  const timers = useRef<number[]>([])
  const running = stage === 'input' || stage === 'layers'
  const result = spanish ? 'Plato detectado' : 'Dish detected'

  useEffect(() => () => timers.current.forEach(timer => window.clearTimeout(timer)), [])

  function run() {
    if (running) return
    onRun()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('output')
      return
    }
    setStage('input')
    timers.current = [
      window.setTimeout(() => setStage('layers'), 400),
      window.setTimeout(() => setStage('output'), 1850),
    ]
  }

  return (
    <div className="neural-demo">
      <button className="neural-trigger mono" type="button" onClick={run} aria-disabled={running} aria-controls="neural-inference">
        <span className="neural-trigger-dot" aria-hidden="true" />
        {stage === 'output'
          ? (spanish ? 'Repetir simulación' : 'Run simulation again')
          : (spanish ? 'Activar red neuronal' : 'Activate neural network')}
      </button>
      <div id="neural-inference" className="neural-inference" aria-busy={running} hidden={stage === 'idle'}>
        <p className="mono">{spanish ? 'Simulación de inferencia' : 'Inference simulation'}</p>
        <ol>
          <li data-active={stage === 'input'}>
            <span>{spanish ? 'Entrada' : 'Input'}</span>
            <span className="neural-demo-photo" role="img" aria-label={spanish ? 'Foto de un plato de MiKarta' : 'Photo of a dish from MiKarta'} />
          </li>
          <li data-active={stage === 'layers'}>
            <span>{spanish ? 'Capas ocultas' : 'Hidden layers'}</span>
            <span className="neural-demo-nodes" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          </li>
          <li data-active={stage === 'output'}>
            <span>{spanish ? 'Salida' : 'Output'}</span>
            <strong>{stage === 'output' ? result : '…'}</strong>
          </li>
        </ol>
      </div>
      <span className="sr-only" role="status">{stage === 'output' ? result : ''}</span>
    </div>
  )
}

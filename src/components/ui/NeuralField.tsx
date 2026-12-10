'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { Color, Euler, PerspectiveCamera, Vector3 } from 'three'
import { neuralFocusIn, neuralFocusOut, neuralPulseDuration } from './NeuralDemo'

const layerSizes = [9, 18, 30, 38, 30, 18, 9]
const nodes = layerSizes.flatMap((count, layer) =>
  Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963 + layer * .62
    const radius = Math.sqrt((index + .5) / count) * Math.sin(Math.PI * (layer + 1) / 8) * 2.1
    return { layer, position: new Vector3((layer - 3) * .67, Math.cos(angle) * radius, Math.sin(angle) * radius) }
  }),
)
const edges = nodes.flatMap(({ layer, position }, from) =>
  nodes.map((node, to) => ({ to, layer: node.layer, distance: position.distanceToSquared(node.position) }))
    .filter(node => node.layer === layer + 1)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ to }) => ({ from, to })),
)

const mobileEdges = edges.filter((edge, index) => index === 0 || edge.from !== edges[index - 1].from)
const secondaryEdges = new Set(edges.filter((edge, index) => edge.from === edges[index - 2]?.from))

// Two folded hemispheres frame the layers through which the signal travels.
const cortex = [-1, 1].flatMap(side =>
  Array.from({ length: 11 }, (_, fold) =>
    Array.from({ length: 49 }, (_, sample) => {
      const angle = sample / 48 * Math.PI * 2
      const latitude = (fold + 1) / 12 * Math.PI
      const radius = Math.sin(latitude)
      const crease = 1 + .095 * Math.sin(angle * 9 + latitude * 8)
        + .055 * Math.sin(angle * 16 - latitude * 11)
      return new Vector3(
        side * (.92 + Math.cos(latitude) * .83),
        .28 + Math.sin(angle) * radius * crease * (Math.sin(angle) > 0 ? 1.52 : 1.05),
        Math.cos(angle) * radius * crease * 1.45,
      )
    }),
  ),
)

export default function NeuralField({ pulseStartedAt, pulseClosedAt, skillLabels, orbitReady, spanish }: {
  pulseStartedAt: RefObject<number>
  pulseClosedAt: RefObject<number>
  skillLabels: RefObject<string[]>
  orbitReady: boolean
  spanish: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.closest('main')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !hero) return

    const styles = getComputedStyle(canvas)
    const accent = new Color(styles.getPropertyValue('--signal').trim() || '#d2fa76')
    const ink = new Color(styles.getPropertyValue('--ink').trim())
    const paper = new Color(styles.getPropertyValue('--paper').trim())
    const filamentStart = accent.clone().lerp(ink, .92).getStyle()
    const filamentMiddle = accent.clone().lerp(ink, .22).getStyle()
    const filamentEnd = accent.clone().lerp(ink, .83).getStyle()
    const highlight = accent.clone().lerp(paper, .48).getStyle()
    const nodeColor = accent.getStyle()
    const labelBatches = [[0, 1], [2, 3, 4], [5, 6]].map(layers =>
      layers.flatMap(layer => {
        const candidates = nodes.map((node, index) => ({ ...node, index }))
          .filter(node => node.layer === layer)
          .sort((a, b) => b.position.y - a.position.y)
        const top = candidates[0].index
        const bottom = candidates[candidates.length - 1].index
        return layer % 2 === 0 ? [top, bottom] : [bottom, top]
      }),
    )

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const monedo = hero.querySelector('.project-monedo')
    const camera = new PerspectiveCamera(37, 1, .1, 30)
    camera.position.z = 8.3
    camera.updateMatrixWorld()
    const rotation = new Euler(.25, -.34, -.34)
    const projected = nodes.map(() => new Vector3())
    const pen = new Vector3()
    let width = 1
    let height = 1
    let targetX = 0
    let targetY = 0
    let phase = 0
    let scroll = 0
    let targetScroll = 0
    let leftShift = 0
    let targetLeftShift = 0
    let fadeStop = -1
    let fadeWidth = 0
    let fade: CanvasGradient | undefined
    let previousTime = 0
    let frame = 0
    let visible = true
    const orbit = new Euler(.12, .36, -.34)
    let drag: { pointer: number; x: number; y: number } | null = null

    function smoothStep(progress: number) {
      const t = Math.max(0, Math.min(1, progress))
      return t * t * (3 - 2 * t)
    }

    function focusAt(now: number) {
      if (!pulseStartedAt.current) return 0
      const closedAt = pulseClosedAt.current
      if (motion.matches) return closedAt ? 0 : 1
      const enter = smoothStep((Math.min(now, closedAt || now) - pulseStartedAt.current) / neuralFocusIn)
      const exit = closedAt ? smoothStep((now - closedAt) / neuralFocusOut) : 0
      return enter * (1 - exit)
    }

    function drawSkillLabels(progress: number, focus: number, compact: boolean) {
      if (!ctx) return
      const batchProgress = progress * labelBatches.length
      const batch = Math.min(labelBatches.length - 1, Math.floor(batchProgress))
      const localProgress = batchProgress - batch
      const fadeOut = batch === labelBatches.length - 1 ? 1 : (1 - localProgress) * 9
      const labelAlpha = Math.min(1, localProgress * 9, fadeOut) * focus
      const labels = labelBatches[batch]
      const placed: { x: number; y: number; width: number }[] = []
      const seen = new Set<string>()

      ctx.font = `${compact ? 12 : 14}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textBaseline = 'middle'
      labels.forEach((index, order) => {
        if (compact && order % 2 !== 0) return
        const skills = skillLabels.current
        const label = skills[(index * 7) % skills.length]
        if (!label || seen.has(label)) return
        const point = projected[index]
        const labelWidth = ctx.measureText(label).width
        const offset = nodes[index].position.y > 0 ? -19 : 19
        const x = Math.max(10, Math.min(width - labelWidth - 10, point.x - labelWidth / 2))
        const y = Math.max(15, Math.min(height - 15, point.y + offset))
        if (placed.some(other => Math.abs(y - other.y) < 20
          && x < other.x + other.width + 8 && x + labelWidth + 8 > other.x)) return

        placed.push({ x, y, width: labelWidth })
        seen.add(label)
        ctx.globalAlpha = labelAlpha * .65
        ctx.strokeStyle = nodeColor
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(point.x, point.y)
        ctx.lineTo(x + labelWidth / 2, y - Math.sign(offset) * 7)
        ctx.stroke()

        ctx.globalAlpha = labelAlpha
        ctx.strokeStyle = ink.getStyle()
        ctx.lineWidth = 4
        ctx.strokeText(label, x, y)
        ctx.fillStyle = highlight
        ctx.fillText(label, x, y)
      })
      ctx.globalAlpha = 1
    }

    function draw() {
      if (!ctx) return
      const compact = width <= 700
      const connections = compact ? mobileEdges : edges
      const now = performance.now()
      const elapsed = pulseStartedAt.current ? (pulseClosedAt.current || now) - pulseStartedAt.current : -Infinity
      const focus = focusAt(now)
      const restingScale = Math.min(width * 1.2, height) * ((compact ? .49 : .72) - .06 * Math.sin(scroll * .7))
      const compactFocus = compact || height <= 500
      const focusedScale = Math.min(width * .54, height * .49)
      const scale = restingScale + (focusedScale - restingScale) * focus
      const defaultX = .64 + Math.sin(scroll * 1.4) * (compact ? .09 : .17)
      const restingX = defaultX + (.29 - defaultX) * leftShift
      const restingY = (compact ? .62 : .52) + Math.cos(scroll) * .08
      const centerX = width * (restingX + (.5 - restingX) * focus)
      const centerY = height * (restingY + (.49 - restingY) * focus)
      const prominence = 1 + Math.min(scroll, 1) * .27 + focus * .46
      const nextFadeStop = Math.round(((compact ? 47 : 57) * (1 - leftShift) + 12 * leftShift) * (1 - focus))
      if (nextFadeStop !== fadeStop || width !== fadeWidth) {
        fadeStop = nextFadeStop
        fadeWidth = width
        fade = undefined
        if (fadeStop > 0) {
          const start = compact ? 0 : Math.min(14, fadeStop / 4)
          fade = ctx.createLinearGradient(width * start / 100, 0, width * fadeStop / 100, 0)
          fade.addColorStop(0, 'transparent')
          fade.addColorStop(1, '#000')
        }
      }
      ctx.clearRect(0, 0, width, height)
      nodes.forEach(({ position }, index) => {
        const point = projected[index].copy(position).applyEuler(rotation).project(camera)
        point.x = centerX + point.x * scale
        point.y = centerY - point.y * scale
      })

      ctx.lineWidth = .8
      const filament = ctx.createLinearGradient(centerX - scale, centerY + scale * .5, centerX + scale, centerY - scale * .5)
      filament.addColorStop(0, filamentStart)
      filament.addColorStop(.5, filamentMiddle)
      filament.addColorStop(.72, highlight)
      filament.addColorStop(1, filamentEnd)
      ctx.strokeStyle = filament
      ctx.lineWidth = .85

      cortex.forEach((fold, index) => {
        if (compact && index % 11 % 2 === 1) return
        ctx.globalAlpha = (index % 3 === 0 ? .35 : .16) * prominence * (1 - focus * .45)
        ctx.beginPath()
        fold.forEach((position, sample) => {
          pen.copy(position).applyEuler(rotation).project(camera)
          const x = centerX + pen.x * scale
          const y = centerY - pen.y * scale
          if (sample === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        })
        ctx.stroke()
      })

      const pulseTime = elapsed - (motion.matches ? 0 : neuralFocusIn)
      const pulsing = pulseTime >= 0 && pulseTime < neuralPulseDuration
      const activeLayer = pulseTime / neuralPulseDuration * (layerSizes.length - 1)

      function activationFor(layer: number) {
        if (!pulsing) return 0
        if (motion.matches) return .65
        return Math.max(0, 1 - Math.abs(layer - activeLayer))
      }

      for (const edge of connections) {
        const { from, to } = edge
        const a = projected[from]
        const b = projected[to]
        const activation = activationFor(nodes[from].layer)
        const opacity = (from % 7 === 0 ? .42 : .15) * prominence
        const weight = secondaryEdges.has(edge) ? .72 - focus * .4 : 1
        ctx.globalAlpha = Math.min(1, weight * (opacity + activation * .59))
        ctx.lineWidth = .8 + activation
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.bezierCurveTo((a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y)
        ctx.stroke()
      }

      projected.forEach((point, index) => {
        const lead = index % 6 === 0
        const depth = .5 + Math.min(.5, Math.max(0, (.985 - point.z) * 24))
        const layer = nodes[index].layer
        const activation = activationFor(layer)
        const endpoint = layer === 0 || layer === layerSizes.length - 1
        ctx.fillStyle = endpoint ? (layer === 0 ? filamentMiddle : highlight) : nodeColor
        ctx.globalAlpha = Math.min(1, (lead ? depth : depth * .55) + activation)
        ctx.beginPath()
        ctx.arc(point.x, point.y, (endpoint ? 2.5 : lead ? 2.25 : 1.05) + activation * 2, 0, Math.PI * 2)
        ctx.fill()
        if (lead) {
          ctx.globalAlpha = depth * .23
          ctx.beginPath()
          ctx.arc(point.x, point.y, 5, 0, Math.PI * 2)
          ctx.stroke()
        }
      })
      ctx.globalAlpha = 1

      ctx.fillStyle = highlight
      for (let index = 0; index < connections.length; index += 17) {
        const edge = connections[index]
        const a = projected[edge.from]
        const b = projected[edge.to]
        const progress = (phase * .55 + index * .113) % 1
        ctx.globalAlpha = Math.sin(progress * Math.PI) * (.8 - focus * .25)
        ctx.beginPath()
        const blend = progress * progress * (3 - 2 * progress)
        const travel = (progress * 3 - blend) / 2
        ctx.arc(a.x + (b.x - a.x) * travel, a.y + (b.y - a.y) * blend, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (focus > 0 && pulseTime >= 0) {
        const progress = motion.matches ? 1 : Math.min(1, pulseTime / neuralPulseDuration)
        drawSkillLabels(progress, focus, compactFocus)
      }
      if (fade) {
        // Draw the fade into the canvas so Safari only composites one layer.
        ctx.globalCompositeOperation = 'destination-in'
        ctx.fillStyle = fade
        ctx.fillRect(0, 0, width, height)
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    function animate(time: number) {
      const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0
      previousTime = time
      phase += delta
      const ease = 1 - Math.exp(-4 * delta)
      scroll += (targetScroll - scroll) * ease
      leftShift += (targetLeftShift - leftShift) * ease
      const focus = focusAt(time)
      const restingX = .25 + targetY * .28
      const restingY = -.34 + scroll * .72 + Math.sin(phase * .24) * .36 + targetX * .4
      rotation.x += (restingX + (orbit.x - restingX) * focus - rotation.x) * ease
      rotation.y += (restingY + (orbit.y - restingY) * focus - rotation.y) * ease
      draw()
      frame = requestAnimationFrame(animate)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      previousTime = 0
      if (visible && !motion.matches && !document.hidden) {
        frame = requestAnimationFrame(animate)
      } else {
        const focused = focusAt(performance.now()) > 0
        rotation.set(focused ? orbit.x : .25, focused ? orbit.y : -.34, -.34)
        phase = 0
        scroll = 0
        leftShift = targetLeftShift
        draw()
      }
    }

    const sizeObserver = new ResizeObserver(([entry]) => {
      width = Math.max(1, entry.contentRect.width)
      height = Math.max(1, entry.contentRect.height)
      const dpr = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = Math.ceil(width * dpr)
      canvas.height = Math.ceil(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    })
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })

    function move(event: Event) {
      if (!(event instanceof PointerEvent) || event.pointerType !== 'mouse' || !hero) return
      targetX = event.clientX / width * 2 - 1
      targetY = event.clientY / height * 2 - 1
    }

    function reset() {
      targetX = 0
      targetY = 0
    }

    function trackScroll() {
      targetScroll = window.scrollY / Math.max(window.innerHeight, 1)
      const bounds = monedo?.getBoundingClientRect()
      const focus = window.innerHeight * .53
      targetLeftShift = bounds && bounds.top <= focus && bounds.bottom >= focus ? 1 : 0
      if (motion.matches && leftShift !== targetLeftShift) {
        leftShift = targetLeftShift
        draw()
      }
    }

    function rotate(deltaX: number, deltaY: number) {
      orbit.x = Math.max(-.23, Math.min(.47, orbit.x + deltaY))
      orbit.y = Math.max(-.29, Math.min(1.01, orbit.y + deltaX))
      rotation.copy(orbit)
      draw()
    }

    function startDrag(event: PointerEvent) {
      if (!canvas || canvas.dataset.orbitReady !== 'true' || drag || event.button !== 0) return
      canvas.setPointerCapture(event.pointerId)
      drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
      canvas.dataset.dragging = 'true'
    }

    function moveDrag(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointer || pulseClosedAt.current) return
      rotate((event.clientX - drag.x) * .008, (event.clientY - drag.y) * .008)
      drag.x = event.clientX
      drag.y = event.clientY
    }

    function stopDrag(event?: PointerEvent) {
      if (!canvas || !drag || (event && event.pointerId !== drag.pointer)) return
      const pointer = drag.pointer
      drag = null
      delete canvas.dataset.dragging
      if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
    }

    function rotateWithKeys(event: KeyboardEvent) {
      if (canvas?.dataset.orbitReady !== 'true') return
      const steps: Record<string, [number, number]> = {
        ArrowLeft: [-.08, 0],
        ArrowRight: [.08, 0],
        ArrowUp: [0, -.08],
        ArrowDown: [0, .08],
      }
      const step = steps[event.key]
      if (!Array.isArray(step)) return
      event.preventDefault()
      rotate(...step)
    }

    function syncPulse() {
      if (pulseClosedAt.current) stopDrag()
      else orbit.set(.12, .36, -.34)
      if (motion.matches) syncMotion()
    }

    trackScroll()
    window.addEventListener('scroll', trackScroll, { passive: true })
    window.addEventListener('resize', trackScroll)
    sizeObserver.observe(canvas)
    visibilityObserver.observe(canvas)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    motion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)
    canvas.addEventListener('pointerdown', startDrag)
    canvas.addEventListener('pointermove', moveDrag)
    canvas.addEventListener('pointerup', stopDrag)
    canvas.addEventListener('pointercancel', stopDrag)
    canvas.addEventListener('lostpointercapture', stopDrag)
    canvas.addEventListener('keydown', rotateWithKeys)
    window.addEventListener('portfolio-neural-pulse', syncPulse)

    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
      window.removeEventListener('scroll', trackScroll)
      window.removeEventListener('resize', trackScroll)
      canvas.removeEventListener('pointerdown', startDrag)
      canvas.removeEventListener('pointermove', moveDrag)
      canvas.removeEventListener('pointerup', stopDrag)
      canvas.removeEventListener('pointercancel', stopDrag)
      canvas.removeEventListener('lostpointercapture', stopDrag)
      canvas.removeEventListener('keydown', rotateWithKeys)
      stopDrag()
      window.removeEventListener('portfolio-neural-pulse', syncPulse)
    }
  }, [pulseStartedAt, pulseClosedAt, skillLabels])

  return (
    <canvas
      ref={ref}
      className="neural-field"
      data-orbit-ready={orbitReady}
      tabIndex={orbitReady ? 0 : undefined}
      aria-hidden={!orbitReady}
      aria-label={orbitReady
        ? (spanish ? 'Red neuronal. Usa las flechas para girar.' : 'Neural network. Use the arrow keys to rotate.')
        : undefined}
    />
  )
}

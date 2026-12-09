'use client'

import { useEffect, useRef } from 'react'
import { Euler, PerspectiveCamera, Vector3 } from 'three'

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

export default function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.closest('.hero')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !hero) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const camera = new PerspectiveCamera(37, 1, .1, 30)
    camera.position.z = 8.3
    camera.updateMatrixWorld()
    const rotation = new Euler(.25, -.34, -.34)
    const projected = nodes.map(() => new Vector3())
    let width = 1
    let height = 1
    let targetX = 0
    let targetY = 0
    let phase = 0
    let previousTime = 0
    let frame = 0
    let visible = true

    function draw() {
      if (!ctx) return
      const scale = Math.min(width, height) * .5
      ctx.clearRect(0, 0, width, height)
      nodes.forEach(({ position }, index) => {
        const point = projected[index].copy(position).applyEuler(rotation).project(camera)
        point.x = width / 2 + point.x * scale
        point.y = height / 2 - point.y * scale
      })

      ctx.lineWidth = .8
      ctx.strokeStyle = 'rgba(190, 238, 132, .25)'
      ctx.beginPath()
      for (const { from, to } of edges) {
        ctx.moveTo(projected[from].x, projected[from].y)
        ctx.lineTo(projected[to].x, projected[to].y)
      }
      ctx.stroke()

      ctx.fillStyle = '#c7f68c'
      projected.forEach((point, index) => {
        ctx.globalAlpha = index % 6 === 0 ? .95 : .5
        ctx.beginPath()
        ctx.arc(point.x, point.y, index % 6 === 0 ? 2 : 1.15, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      ctx.fillStyle = '#ebffbc'
      for (let index = 0; index < edges.length; index += 17) {
        const edge = edges[index]
        const a = projected[edge.from]
        const b = projected[edge.to]
        const progress = (phase * .55 + index * .113) % 1
        ctx.globalAlpha = Math.sin(progress * Math.PI) * .9
        ctx.beginPath()
        ctx.arc(a.x + (b.x - a.x) * progress, a.y + (b.y - a.y) * progress, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function animate(time: number) {
      const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0
      previousTime = time
      phase += delta
      const ease = 1 - Math.exp(-4 * delta)
      rotation.x += (.25 + targetY * .28 - rotation.x) * ease
      rotation.y += (-.34 + Math.sin(phase * .24) * .36 + targetX * .4 - rotation.y) * ease
      draw()
      frame = requestAnimationFrame(animate)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      previousTime = 0
      if (visible && !motion.matches && !document.hidden) {
        frame = requestAnimationFrame(animate)
      } else {
        rotation.set(.25, -.34, -.34)
        phase = 0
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
      const bounds = hero.getBoundingClientRect()
      targetX = (event.clientX - bounds.left) / bounds.width * 2 - 1
      targetY = (event.clientY - bounds.top) / bounds.height * 2 - 1
    }

    function reset() {
      targetX = 0
      targetY = 0
    }

    sizeObserver.observe(canvas)
    visibilityObserver.observe(canvas)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    motion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)

    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      visibilityObserver.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [])

  return <canvas ref={ref} className="neural-field" aria-hidden="true" />
}

'use client'
import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useVelocity, useTransform, AnimatePresence } from 'framer-motion'

type Splat = { id: number; x: number; y: number; color: string }

const SPLAT_COLORS = ['var(--terracotta)', 'var(--mustard)', 'var(--blue)']

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [splats, setSplats] = useState<Splat[]>([])

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  // Brush: fast spring, its tip is the true pointer.
  const brushX = useSpring(x, { damping: 34, stiffness: 520, mass: 0.4 })
  const brushY = useSpring(y, { damping: 34, stiffness: 520, mass: 0.4 })
  // Smear: lags a touch so the paint reads as dragged, not teleported.
  const smearX = useSpring(x, { damping: 30, stiffness: 340, mass: 0.5 })
  const smearY = useSpring(y, { damping: 30, stiffness: 340, mass: 0.5 })

  // Wet paint: the smear stretches along the heading of travel and fades
  // back to a small puddle when the pointer stops.
  const vx = useVelocity(x)
  const vy = useVelocity(y)
  const speed = useSpring(
    useTransform([vx, vy], ([a, b]) => Math.hypot(a as number, b as number)),
    { stiffness: 260, damping: 40 }
  )
  const smearRotate = useSpring(
    useTransform([vx, vy], ([a, b]) => (Math.atan2(b as number, a as number) * 180) / Math.PI),
    { stiffness: 180, damping: 26 }
  )
  const smearStretch = useTransform(speed, [0, 2200], [1, 1.9])
  const smearOpacity = useTransform(speed, [0, 900], [0.12, 0.5])
  // A dragged brush leans back against the direction of travel.
  const brushRotate = useSpring(
    useTransform(vx, [-1600, 0, 1600], [7, 0, -7]),
    { stiffness: 240, damping: 30 }
  )

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    setEnabled(true)
    document.body.classList.add('custom-cursor-active')

    const move = (e: MouseEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const target = e.target as HTMLElement
      setHovering(!!target.closest('a, button, [role="button"], input, textarea, [data-cursor-hover]'))
    }
    const leave = () => setVisible(false)
    const down = (e: MouseEvent) => {
      setPressed(true)
      const id = Date.now() + Math.random()
      const color = SPLAT_COLORS[Math.floor(Math.random() * SPLAT_COLORS.length)]
      setSplats(prev => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY, color }])
      window.setTimeout(() => {
        setSplats(prev => prev.filter(s => s.id !== id))
      }, 650)
    }
    const up = () => setPressed(false)

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', leave)
    window.addEventListener('mousedown', down)
    window.addEventListener('mouseup', up)

    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
      document.body.classList.remove('custom-cursor-active')
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <>
      {/* Wet smear — the paint the brush drags while it moves */}
      <motion.div
        className="fixed top-0 left-0 z-[997] pointer-events-none"
        style={{
          x: smearX, y: smearY,
          width: 34, height: 16, marginLeft: -17, marginTop: -8,
          borderRadius: 999,
          background: hovering ? 'var(--mustard)' : 'var(--terracotta)',
          filter: 'blur(5px)',
          mixBlendMode: 'multiply',
          rotate: smearRotate,
          scaleX: smearStretch,
          opacity: visible ? smearOpacity : 0,
        }}
      />

      {/* Brush — the pointer is the loaded tip of a sign painter's brush */}
      <motion.div
        className="fixed top-0 left-0 z-[999] pointer-events-none"
        style={{
          x: brushX, y: brushY,
          width: 34, height: 34,
          marginLeft: -2.4, marginTop: -2.4,
          rotate: brushRotate,
          transformOrigin: '2.4px 2.4px',
          opacity: visible ? 1 : 0,
        }}
        animate={{ scale: pressed ? 0.9 : hovering ? 1.08 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      >
        <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
          {/* handle: ink outline with a cream core, so it reads on paper and on ink */}
          <line x1="16.6" y1="16.6" x2="31" y2="31" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
          <line x1="16.6" y1="16.6" x2="31" y2="31" stroke="var(--cream)" strokeWidth="2.2" strokeLinecap="round" />
          {/* ferrule */}
          <rect x="11" y="11.4" width="7.4" height="6.4" rx="1" transform="rotate(45 14.7 14.6)" fill="var(--mustard)" stroke="var(--ink)" strokeWidth="1.3" />
          {/* bristles, loaded with terracotta — mustard over anything clickable */}
          <path
            d="M2.4 2.4 C 8.2 2.8 11.6 6.2 12 12 C 6.2 11.6 2.8 8.2 2.4 2.4 Z"
            fill={hovering ? 'var(--mustard)' : 'var(--terracotta)'}
            stroke="var(--ink)"
            strokeWidth="1.4"
            strokeLinejoin="round"
            style={{ transition: 'fill 160ms cubic-bezier(0.23, 1, 0.32, 1)' }}
          />
          {/* paint bead at the tip */}
          <circle cx="2.6" cy="2.6" r="1.7" fill={hovering ? 'var(--mustard-deep)' : 'var(--terracotta-deep)'} />
        </svg>
      </motion.div>

      {/* Click splats — quick ink-drop bursts, painted-sign signature */}
      <AnimatePresence>
        {splats.map(s => (
          <motion.div
            key={s.id}
            className="fixed top-0 left-0 z-[996] pointer-events-none"
            style={{
              left: s.x, top: s.y,
              background: s.color,
              width: 10, height: 10, marginLeft: -5, marginTop: -5,
              borderRadius: '46% 54% 58% 42% / 52% 44% 56% 48%',
            }}
            initial={{ opacity: 0.6, scale: 0.3, rotate: 0 }}
            animate={{ opacity: 0, scale: 5.5, rotate: 24 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </AnimatePresence>
    </>
  )
}

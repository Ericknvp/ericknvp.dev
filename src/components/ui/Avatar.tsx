'use client'

import Image from 'next/image'
import { useState } from 'react'
import AsciiReveal from './AsciiReveal'

const portrait = '/avatar-erick.png'

export default function Avatar({ label }: { label: string }) {
  const [hovered, setHovered] = useState(false)
  const [selected, setSelected] = useState(false)

  return (
    <button
      type="button"
      className="avatar"
      aria-label={label}
      aria-pressed={selected}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => setHovered(false)}
      onBlur={() => setSelected(false)}
      onClick={() => setSelected(value => !value)}
    >
      <Image src={portrait} alt="" fill sizes="(max-width: 420px) 82vw, (max-width: 700px) 340px, 390px" className="object-cover" preload />
      <AsciiReveal src={portrait} width={320} height={320} active={hovered || selected} />
    </button>
  )
}

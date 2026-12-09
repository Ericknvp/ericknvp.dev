'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { FaPause, FaPlay } from 'react-icons/fa'

export default function MusicPlayer({ spanish }: { spanish: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  async function togglePlayback() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    try {
      await track.play()
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  const playLabel = spanish ? 'Reproducir' : 'Play'
  const pauseLabel = spanish ? 'Pausar' : 'Pause'

  return (
    <aside className="music-dock" aria-label={spanish ? 'Reproductor de música' : 'Music player'}>
      <audio ref={audio} src="/music/song.mp3" preload="none" loop
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="track-panel" id="track-panel" hidden={!open}>
        <div><strong>Passionfruit</strong><span>Drake</span></div>
        <button type="button" onClick={togglePlayback} aria-label={playing ? pauseLabel : playLabel}>
          {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
        </button>
        {failed && <p role="status">{spanish ? 'No se pudo reproducir.' : 'Playback unavailable.'}</p>}
      </div>
      <button type="button" className="vinyl-button" aria-controls="track-panel" aria-expanded={open}
        aria-label={spanish ? 'Música: Passionfruit' : 'Music: Passionfruit'} onClick={() => setOpen(value => !value)}>
        <span className="vinyl-disc">
          <Image src="/music/cover.jpg" alt="" fill sizes="52px" />
        </span>
      </button>
    </aside>
  )
}

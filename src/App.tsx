import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import InteractiveWord from './InteractiveWord'
import { objects, type Widget } from './widgets'
import Butterfly from './Butterfly'
import ContactPopover from './ContactPopover'
import { HeroAudio } from './HeroAudio'
import './App.css'

function copy(text: string) {
  return text.split(' ').map((part, index) => (
    <Fragment key={index}>{index > 0 && ' '}<span>{part}</span></Fragment>
  ))
}

export default function App() {
  const [active, select] = useState<Widget | 'butterfly' | null>(null)
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<HeroAudio | null>(null)

  async function toggleSound() {
    if (enabled) {
      audio.current?.stop()
      setEnabled(false)
      return
    }
    try {
      audio.current ??= new HeroAudio()
      setEnabled(await audio.current.enable())
    } catch {
      setEnabled(false)
    }
  }

  useEffect(() => () => audio.current?.dispose(), [])
  useEffect(() => {
    if (enabled && active && active !== 'butterfly') audio.current?.play(active)
    else audio.current?.stop()
    return () => audio.current?.stop()
  }, [active, enabled])

  // Clamp only the overlay, leaving its anchor and all text in place.
  useLayoutEffect(() => {
    if (!active) return
    const overlay = document?.querySelector<HTMLElement | SVGSVGElement>(
      '.butterfly[aria-pressed=true] svg, .widget[aria-hidden=false]'
    )
    if (!overlay) return
    const anchor = overlay.parentElement!
    const position = () => {
      const rect = anchor.getBoundingClientRect()
      const center = rect.left + rect.width / 2
      const margin = overlay.clientWidth / 2 + 8
      const x = Math.max(margin, Math.min(center, document.documentElement.clientWidth - margin))
      overlay.style.setProperty('--shift', (x - center) + 'px')
      overlay.classList.toggle('below', rect.top < overlay.clientHeight + 10)
    }
    position()
    window.addEventListener('scroll', position, true)
    return () => window.removeEventListener('scroll', position, true)
  }, [active])

  for (const name of Object.keys(objects)) {
    if (name === 'music') continue
    preload(`/assets/widgets/${name}.png?v=alpha1`, { as: 'image' })
  }

  useEffect(() => {
    const dismiss = () => select(null)
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest('.keyword, .butterfly'))) dismiss()
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', dismiss)
    return () => {
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', dismiss)
    }
  }, [])

  const word = (name: Widget, label: string) => (
    <InteractiveWord name={name} active={active === name} select={select}>{label}</InteractiveWord>
  )

  return (
    <main>
      <header>
        <h1>Hi, I’m Ahona.<Butterfly active={active === 'butterfly'} select={select} /></h1>
      </header>
      <p>{copy('I’m a product designer with 4 years of experience, building products from')} <span className="phrase">{word('computer', 'design to code')}.</span></p>
      <p>{copy('Currently exploring')} <span className="phrase">{word('robotics', 'robotics')},</span> {copy('human–AI interaction, electronics and')} <span className="phrase">{word('code', 'creative coding')}.</span></p>
      <p>{copy('Outside work, I read about psychoanalysis and metacognition, love')} <span className="phrase">{word('chinese-food', 'Chinese food')},</span> <span className="phrase">listen to {word('music', 'music')}</span> {copy('and spend time with my')} <span className="phrase">dog, {word('dog', 'Simba')}.</span></p>
      <footer>
        <a href={import.meta.env.VITE_WORK_URL || undefined}>Selected work</a> · <a href={import.meta.env.VITE_RESUME_URL || undefined}>Résumé</a> · <ContactPopover
          email={import.meta.env.VITE_CONTACT_EMAIL}
          linkedin={import.meta.env.VITE_CONTACT_LINKEDIN}
          x={import.meta.env.VITE_CONTACT_X}
        />
      </footer>
      <button type="button" className="sound" aria-label="Sound effects"
        aria-pressed={enabled} onClick={toggleSound}>
        <span aria-hidden="true"><i /><i /><i /><i /><i /></span>
        Sound {enabled ? 'on' : 'off'}
      </button>
    </main>
  )
}


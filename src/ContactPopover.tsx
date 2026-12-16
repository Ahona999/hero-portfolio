import { useEffect, useId, useRef } from 'react'
import './ContactPopover.css'

type Contacts = { email?: string; linkedin?: string; x?: string }

export default function ContactPopover({ email, linkedin, x }: Contacts) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const options = [
    { label: 'Drop me an email', href: email && `mailto:${email}`, path: 'M3 5h18v14H3z M3 6l9 7 9-7' },
    { label: 'Connect on LinkedIn', href: linkedin, path: 'M3 3h18v18H3z M7.5 10v7 M7.5 7v.3 M11.5 10v7 M11.5 13a3 3 0 0 1 6 0v4' },
    { label: 'Find me on X', href: x, path: 'M3 3h5l13 18h-5z M20 3l-6.5 7.5 M10.5 13.5L4 21' },
  ]

  const panelRef = useRef<HTMLDivElement>(null)

  function position() {
    const panel = panelRef.current!

    const anchor = trigger.current!.getBoundingClientRect()
    const width = document.documentElement.clientWidth
    const center = anchor.left + anchor.width / 2
    panel.style.left = `${Math.max(12, Math.min(center - 160, width - 332))}px`
    panel.style.bottom = `${window.innerHeight - anchor.top + 10}px`
    panel.style.maxHeight = `${Math.max(0, anchor.top - 22)}px`
  }

  useEffect(() => {
    function update() {
      if (panelRef.current?.matches(':popover-open')) position()
    }
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <>
      <button type="button" className="contact-trigger" ref={trigger} popoverTarget={id}
        onClick={position}>
        Say hello
      </button>
      <div id={id} className="contact-panel" popover="auto" role="dialog" aria-labelledby={id + '-title'}
        ref={panelRef}>
        <button type="button" className="contact-close" aria-label="Close contact options"
          popoverTarget={id} popoverTargetAction="hide" onClick={() => trigger.current?.focus()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <h2 id={id + '-title'}>Hey, you! <span>👋</span></h2>
        <p>An interesting problem, an opportunity or just something cool to share? I'm all ears.</p>
        {options.map(({ label, href, path }) => (
          <a key={label} href={href || undefined} aria-disabled={!href || undefined}
            target={href?.startsWith('https://') ? '_blank' : undefined} rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
            {label}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M6 5h13v13" /></svg>
          </a>
        ))}
        <div className="contact-signoff">Stay curious. 🦋</div>
      </div>
    </>
  )
}

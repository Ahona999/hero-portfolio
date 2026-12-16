import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const { Fragment, useState, useRef, useEffect, useId } = React
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : React.useLayoutEffect
const origin = "https://hero-portfolio-xi.vercel.app"

function assetRoot(value?: string) {
  try {
    const url = new URL(value?.trim() || origin)
    if (url.protocol === "https:") return url.origin + url.pathname.replace(/\/+$/, "")
  } catch { /* Fall back while editing the URL. */ }
  return origin
}

type HeroProps = {
  style?: React.CSSProperties
  assetBase?: string
  audio?: boolean
  work?: string
  resume?: string
  email?: string
  linkedin?: string
  x?: string
  font?: string
  fullHeight?: boolean
  background?: string
  ink?: string
  bodyColor?: string
  navColor?: string
  heading?: number
  size?: number
  weight?: number
  bold?: number
  leading?: number
  gap?: number
  footerGap?: number
  maxWidth?: number
  top?: number
  bottom?: number
  computer?: string
  computerEnd?: string
  robotics?: string
  roboticsEnd?: string
  code?: string
  codeEnd?: string
  chinese?: string
  chineseEnd?: string
  music?: string
  musicEnd?: string
  dog?: string
  dogEnd?: string
}

function variables(p: HeroProps, family: string): React.CSSProperties {
  return {
    minHeight: p.fullHeight === false ? undefined : "100svh",
    "--ah-font": [p.font?.trim(), family, "sans-serif"].filter(Boolean).join(", "),
    "--ah-wing": 'url("' + assetRoot(p.assetBase) + '/assets/widgets/butterfly-2.png?v=alpha1")',
    "--ah-background": p.background && !/^#(?:fff|ffffff)$/i.test(p.background) ? p.background : "transparent",
    "--ah-ink": p.ink ?? "#171717",
    "--ah-bodyColor": p.bodyColor ?? "#858585",
    "--ah-navColor": p.navColor ?? "#222222",
    "--ah-heading": (p.heading ?? 48) + "px",
    "--ah-size": (p.size ?? 24) + "px",
    "--ah-weight": (p.weight ?? 600),
    "--ah-bold": (p.bold ?? 700),
    "--ah-leading": (p.leading ?? 1.45),
    "--ah-gap": (p.gap ?? 24) + "px",
    "--ah-footerGap": (p.footerGap ?? 36) + "px",
    "--ah-maxWidth": (p.maxWidth ?? 720) + "px",
    "--ah-top": (p.top ?? 68) + "px",
    "--ah-bottom": (p.bottom ?? 48) + "px",
    "--ah-computer": p.computer ?? "#2563cf",
    "--ah-computerEnd": p.computerEnd ?? "#6941bf",
    "--ah-robotics": p.robotics ?? "#7943c9",
    "--ah-roboticsEnd": p.roboticsEnd ?? "#b32e77",
    "--ah-code": p.code ?? "#007959",
    "--ah-codeEnd": p.codeEnd ?? "#1265ac",
    "--ah-chinese": p.chinese ?? "#b74c0b",
    "--ah-chineseEnd": p.chineseEnd ?? "#ae2756",
    "--ah-music": p.music ?? "#bd306f",
    "--ah-musicEnd": p.musicEnd ?? "#7844bc",
    "--ah-dog": p.dog ?? "#925431",
    "--ah-dogEnd": p.dogEnd ?? "#b44123",
  } as React.CSSProperties
}

const objects = {
  computer: -6, robotics: 5, code: -4, 'chinese-food': 7, music: -10, dog: 4,
}
type Widget = keyof typeof objects

type Effect = Exclude<Widget, 'music'>

type Recording = { file: string, offset: number, duration: number, level: number }

const files: Record<Effect, Recording> = {
  computer: { file: 'computer-start.mp3', offset: .39, duration: 2.65, level: .44 },
  robotics: { file: 'robot.mp3', offset: .81, duration: 2.05, level: .38 },
  code: { file: 'typing-audio.mp3', offset: .38, duration: 2.75, level: .43 },
  'chinese-food': { file: 'chinese.mp3', offset: 0, duration: 2.8, level: .45 },
  dog: { file: 'dog-bark.mp3', offset: 0, duration: 1.03, level: .35 },
}

async function loadRecording(base: string, ctx: AudioContext, recording: Recording) {
  const url = base + '/assets/audio/' + recording.file
  // These MP3s contain every selected excerpt within the first 128 KiB.
  // Retry with the full file for decoders that need a complete stream.
  for (const partial of [true, false]) {
    try {
      const response = await fetch(url, partial ? { headers: { Range: 'bytes=0-131071' } } : {})
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Missing recording')
      }
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
      if (partial && buffer.duration < recording.offset + recording.duration) continue
      return { ...recording, buffer, duration: Math.min(recording.duration, buffer.duration - recording.offset) }
    } catch (error) {
      if (!partial) console.warn('Audio unavailable', url, error)
    }
  }
}

class HeroAudio {
  constructor(private base: string) {}
  private context?: AudioContext
  private clips = new Map<Effect, ReturnType<typeof loadRecording>>()
  private request = 0
  private playing?: { source: AudioBufferSourceNode, gain: GainNode }
  private pending?: number
  private last = new Map<Effect, number>()
  private quietAt = 0

  async enable() {
    const ctx = this.context ??= new AudioContext()
    await ctx.resume()
    if (ctx.state !== 'running') return false
    for (const name of Object.keys(files) as Effect[]) {
      if (!this.clips.has(name)) {
        this.clips.set(name, loadRecording(this.base, ctx, files[name]).then(clip => {
          if (!clip) this.clips.delete(name)
          return clip
        }))
      }
    }
    return true
  }

  stop() {
    this.request++
    window.clearTimeout(this.pending)
    const current = this.playing
    if (!current) return
    this.playing = undefined
    const now = current.gain.context.currentTime
    this.quietAt = now + .04
    const volume = current.gain.gain
    if (typeof volume.cancelAndHoldAtTime === 'function') volume.cancelAndHoldAtTime(now)
    else {
      const level = volume.value
      volume.cancelScheduledValues(now)
      volume.setValueAtTime(level, now)
    }
    current.gain.gain.linearRampToValueAtTime(0, this.quietAt)
    current.source.stop(this.quietAt)
  }

  dispose() {
    this.stop()
    void this.context?.close()
  }

  play(name: Widget) {
    this.stop()
    const ctx = this.context
    if (!ctx || ctx.state !== 'running' || name === 'music') return
    const loading = this.clips.get(name)
    if (!loading || ctx.currentTime - (this.last.get(name) ?? -1) < .45) return

    // Ignore brief pointer crossings. Leaving cancels the pending start.
    const request = this.request
    this.pending = window.setTimeout(async () => {
      const clip = await loading
      if (!clip || request !== this.request) return
      if (ctx.state !== 'running') return
      const start = Math.max(ctx.currentTime, this.quietAt)
      this.last.set(name, start)
      const source = ctx.createBufferSource()
      source.buffer = clip.buffer
      const gain = ctx.createGain()
      source.connect(gain).connect(ctx.destination)
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(clip.level, start + .012)
      gain.gain.setValueAtTime(clip.level, start + clip.duration - .095)
      gain.gain.linearRampToValueAtTime(0, start + clip.duration)
      this.playing = { source, gain }
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (this.playing?.source === source) this.playing = undefined
      }
      source.start(start, clip.offset, clip.duration)
    }, 55)
  }
}

type WordProps = {
  base: string
  name: Widget
  children: string
  active: boolean
  select: (name: Widget | null) => void
}

function InteractiveWord({ base, name, children, active, select }: WordProps) {
  const pressedRef = useRef(false)
  return (
    <span className={`keyword ${name}`}
      onPointerEnter={e => { if (e.pointerType === 'mouse') select(name) }}
      onPointerLeave={e => { if (e.pointerType === 'mouse' && active) select(null) }}
      onBlur={e => {
        if (active && !e.currentTarget.contains(e.relatedTarget)) select(null)
      }}
    >
      <button type="button" className="word" aria-pressed={active}
        onPointerDown={() => { pressedRef.current = active }}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) select(name) }}
        onClick={e => select((e.detail ? pressedRef.current : active) ? null : name)}
      >
        <span>{children}</span>
      </button>
      <span className="widget" aria-hidden={!active}>
        {name === 'music' ? (
          <a className="player" href="https://open.spotify.com/track/45Z3m6yazmAi4jZuW0tzW0"
            target="_blank" rel="noopener noreferrer" tabIndex={active ? 0 : -1}
            title="Aperture by Harry Styles on Spotify" aria-label="Open Aperture by Harry Styles on Spotify">
            <span className="vinyl" />
            <span className="arm" />
            <span className="track">Aperture</span>
          </a>
        ) : (
          <img style={{ rotate: `${objects[name]}deg` }} src={`${base}/assets/widgets/${name}.png?v=alpha1`} alt="" />
        )}
      </span>
    </span>
  )
}

type ButterflyProps = {
  active: boolean
  select: (name: Widget | 'butterfly' | null) => void
}

function Butterfly({ active, select }: ButterflyProps) {
  const arc = useId()
  return (
    <button type="button" className="butterfly" aria-pressed={active}
      aria-label="There's always a silver lining."
      onPointerEnter={e => { if (e.pointerType === 'mouse') select('butterfly') }}
      onPointerLeave={e => { if (e.pointerType === 'mouse' && active) select(null) }}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) select('butterfly') }}
      onBlur={() => { if (active) select(null) }}
      onClick={() => select(active ? null : 'butterfly')}
    >
      <span className="wing left" />
      <span className="wing right" />
      <span className="body" />
      <svg viewBox="-5 -6 142 84" aria-hidden="true">
        <path id={arc} d="M 11,66 A 55,55 0 0,1 121,66" fill="none" />
        <text><textPath href={"#" + arc} startOffset="50%" textAnchor="middle">There's always a silver lining.</textPath></text>
      </svg>
    </button>
  )
}

type Contacts = { email?: string; linkedin?: string; x?: string }

function ContactPopover({ email, linkedin, x }: Contacts) {
  const id = useId()
  // React 18 forwards native attributes, React 19 expects DOM property names.
  const legacy = parseInt(React.version, 10) < 19
  const targetProps = legacy ? { popovertarget: id } : { popoverTarget: id }
  const closeProps = legacy
    ? { ...targetProps, popovertargetaction: 'hide' }
    : { ...targetProps, popoverTargetAction: 'hide' as const }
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
      <button type="button" className="contact-trigger" ref={trigger} {...targetProps}
        onClick={position}>
        Say hello
      </button>
      <div id={id} className="contact-panel" {...{ popover: 'auto' }} role="dialog" aria-labelledby={id + '-title'}
        ref={panelRef}>
        <button type="button" className="contact-close" aria-label="Close contact options"
          {...closeProps} onClick={() => trigger.current?.focus()}>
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

function copy(text: string) {
  return text.split(' ').map((part, index) => (
    <Fragment key={index}>{index > 0 && ' '}<span>{part}</span></Fragment>
  ))
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1000
 */
export default function PortfolioHero(props: HeroProps) {
  const root = useRef<HTMLDivElement>(null)
  const base = assetRoot(props.assetBase)
  const allowAudio = props.audio !== false
  const family = "AhonaInter" + Array.from(base).reduce((h,c) => Math.imul(31,h) + c.charCodeAt(0) | 0, 0).toString(36)
  const link = (href: string | undefined, label: string) =>
    href ? <a href={href}>{label}</a> : <span>{label}</span>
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
      audio.current ??= new HeroAudio(base)
      const instance = audio.current
      const ready = await instance.enable()
      if (audio.current === instance) setEnabled(ready)
    } catch {
      setEnabled(false)
    }
  }

  useEffect(() => {
    setEnabled(false)
    return () => {
      audio.current?.dispose()
      audio.current = null
    }
  }, [base, allowAudio])
  useEffect(() => {
    if (enabled && active && active !== 'butterfly') audio.current?.play(active)
    else audio.current?.stop()
    return () => audio.current?.stop()
  }, [active, enabled])

  // Clamp only the overlay, leaving its anchor and all text in place.
  useBrowserLayoutEffect(() => {
    if (!active) return
    const overlay = root.current?.querySelector<HTMLElement | SVGSVGElement>(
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

  useEffect(() => {
    const dismiss = () => select(null)
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Element && root.current?.contains(event.target) && event.target.closest('.keyword, .butterfly'))) dismiss()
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
    <InteractiveWord base={base} name={name} active={active === name} select={select}>{label}</InteractiveWord>
  )

  return (
    <div className="ahona-ph" ref={root} style={{ ...variables(props, family), ...props.style }}>
      <style>{`@font-face{font-family:${family};src:url("${base}/fonts/inter/files/inter-latin-wght-normal.woff2") format("woff2");font-weight:100 900;font-display:swap}` + styles}</style>
      <div className="ah-copy">
      <header>
        <h1>Hi, I’m Ahona.<Butterfly active={active === 'butterfly'} select={select} /></h1>
      </header>
      <p>{copy('I’m a product designer with 4 years of experience, building products from')} <span className="phrase">{word('computer', 'design to code')}.</span></p>
      <p>{copy('Currently exploring')} <span className="phrase">{word('robotics', 'robotics')},</span> {copy('human–AI interaction, electronics and')} <span className="phrase">{word('code', 'creative coding')}.</span></p>
      <p>{copy('Outside work, I read about psychoanalysis and metacognition, love')} <span className="phrase">{word('chinese-food', 'Chinese food')},</span> <span className="phrase">listen to {word('music', 'music')}</span> {copy('and spend time with my')} <span className="phrase">dog, {word('dog', 'Simba')}.</span></p>
      <footer>
        {link(props.work, "Selected work")} · {link(props.resume, "Résumé")} · <ContactPopover email={props.email} linkedin={props.linkedin} x={props.x} />
      </footer>
      {allowAudio && <button type="button" className="sound" aria-label="Sound effects"
        aria-pressed={enabled} onClick={toggleSound}>
        <span aria-hidden="true"><i /><i /><i /><i /><i /></span>
        Sound {enabled ? 'on' : 'off'}
      </button>}
      </div>
    </div>
  )
}

addPropertyControls(PortfolioHero, {
  work: { type: ControlType.Link, title: "Selected work" },
  resume: { type: ControlType.Link, title: "Résumé" },
  email: { type: ControlType.String, title: "Email" },
  linkedin: { type: ControlType.Link, title: "LinkedIn" },
  x: { type: ControlType.Link, title: "X" },
  assetBase: { type: ControlType.String, title: "Asset base", defaultValue: origin },
  audio: { type: ControlType.Boolean, title: "Allow audio", defaultValue: true },
  fullHeight: { type: ControlType.Boolean, title: "Full screen", defaultValue: true },
  font: { type: ControlType.String, title: "Font family", defaultValue: "" },
  background: { type: ControlType.Color, title: "Background", defaultValue: "#ffffff" },
  ink: { type: ControlType.Color, title: "Heading", defaultValue: "#171717" },
  bodyColor: { type: ControlType.Color, title: "Body", defaultValue: "#858585" },
  navColor: { type: ControlType.Color, title: "Navigation", defaultValue: "#222222" },
  heading: { type: ControlType.Number, title: "Title size", defaultValue: 48, min: 34, max: 96, step: 1 },
  size: { type: ControlType.Number, title: "Body size", defaultValue: 24, min: 19, max: 48, step: 1 },
  weight: { type: ControlType.Number, title: "Body weight", defaultValue: 600, min: 100, max: 900, step: 100 },
  bold: { type: ControlType.Number, title: "Title weight", defaultValue: 700, min: 100, max: 900, step: 100 },
  leading: { type: ControlType.Number, title: "Line height", defaultValue: 1.45, min: 1, max: 2, step: 0.05 },
  gap: { type: ControlType.Number, title: "Paragraph gap", defaultValue: 24, min: 0, max: 90, step: 1 },
  footerGap: { type: ControlType.Number, title: "Footer gap", defaultValue: 36, min: 0, max: 99, step: 1 },
  maxWidth: { type: ControlType.Number, title: "Max width", defaultValue: 720, min: 280, max: 1600, step: 1 },
  top: { type: ControlType.Number, title: "Top padding", defaultValue: 68, min: 0, max: 200, step: 1 },
  bottom: { type: ControlType.Number, title: "Bottom padding", defaultValue: 48, min: 0, max: 200, step: 1 },
  computer: { type: ControlType.Color, title: "computer", defaultValue: "#2563cf" },
  computerEnd: { type: ControlType.Color, title: "computer end", defaultValue: "#6941bf" },
  robotics: { type: ControlType.Color, title: "robotics", defaultValue: "#7943c9" },
  roboticsEnd: { type: ControlType.Color, title: "robotics end", defaultValue: "#b32e77" },
  code: { type: ControlType.Color, title: "code", defaultValue: "#007959" },
  codeEnd: { type: ControlType.Color, title: "code end", defaultValue: "#1265ac" },
  chinese: { type: ControlType.Color, title: "Chinese food", defaultValue: "#b74c0b" },
  chineseEnd: { type: ControlType.Color, title: "chinese end", defaultValue: "#ae2756" },
  music: { type: ControlType.Color, title: "music", defaultValue: "#bd306f" },
  musicEnd: { type: ControlType.Color, title: "music end", defaultValue: "#7844bc" },
  dog: { type: ControlType.Color, title: "dog", defaultValue: "#925431" },
  dogEnd: { type: ControlType.Color, title: "dog end", defaultValue: "#b44123" },
})

const styles = `
.ahona-ph {
  position: relative;
  display: grid;
  align-items: center;
  width: 100%;
  overflow-x: clip;
  grid-template-columns: minmax(0, 1fr);
  background: var(--ah-background);
  color: var(--ah-bodyColor);
  font-family: var(--ah-font);
  text-align: left;
  font-style: normal;
  text-transform: none;
}
.ahona-ph * { box-sizing: content-box; }
.ahona-ph :is(header, h1, p, footer, button) { margin: 0; padding: 0; font-family: inherit; }
.ahona-ph .ah-copy {
  position: relative;
  width: min(var(--ah-maxWidth), 88%);
  margin: auto;
  padding: max(88px, var(--ah-top)) 0 var(--ah-bottom);
  font-size: clamp(19px, 4.9vw, var(--ah-size));
  font-weight: var(--ah-weight);
  letter-spacing: -.025em;
  line-height: var(--ah-leading);
}
.ahona-ph h1 {
  margin: 0;
  font-size: clamp(34px, 10vw, var(--ah-heading));
  line-height: 1.12;
  font-weight: var(--ah-bold);
  letter-spacing: -.045em;
  color: var(--ah-ink);
}
.ahona-ph img { pointer-events: none; }
.ahona-ph p {
  margin: var(--ah-gap) 0 0;
  text-wrap: balance;
}
.ahona-ph p > span { display: inline-block; }

.ahona-ph .phrase { white-space: nowrap; }
.ahona-ph .computer { --accent: var(--ah-computer); --end: var(--ah-computerEnd); }
.ahona-ph .robotics { --accent: var(--ah-robotics); --end: var(--ah-roboticsEnd); }
.ahona-ph .code { --accent: var(--ah-code); --end: var(--ah-codeEnd); }
.ahona-ph .chinese-food { --accent: var(--ah-chinese); --end: var(--ah-chineseEnd); }
.ahona-ph .music { --accent: var(--ah-music); --end: var(--ah-musicEnd); }
.ahona-ph .dog { --accent: var(--ah-dog); --end: var(--ah-dogEnd); }
.ahona-ph .word {
  position: relative;
  background: none;
  padding: 0;
  border: 0;
  font: inherit;
  letter-spacing: inherit;
  color: var(--accent);
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  scroll-margin-top: 72px;
}
.ahona-ph .word[aria-pressed=true] span {
  background: linear-gradient(105deg, var(--accent), var(--end), var(--accent)) 0 0 / 200% 100%;
  background-clip: text;
  color: transparent;
  animation: ahonaPH_shimmer 2s ease-in-out infinite alternate;
}
@keyframes ahonaPH_shimmer { to { background-position: 100% 0; } }
.ahona-ph footer {
  display: flex;
  gap: clamp(9px, 2vw, 20px);
  margin-top: var(--ah-footerGap);
  font-weight: 500;
  font-size: clamp(15px, 2vw, 17px);
  letter-spacing: -.015em;
}
.ahona-ph footer > span, .ahona-ph footer > a, .ahona-ph footer > .contact-trigger { color: var(--ah-navColor); text-decoration: none; }
@media (prefers-reduced-motion: reduce) {
  .ahona-ph .word[aria-pressed=true] span { animation: none; }
}
@media (forced-colors: active) {
  .ahona-ph .word[aria-pressed=true] span { color: ButtonText; }
}



.ahona-ph .butterfly {
  position: relative;
  width: clamp(40px, 10vw, 48px);
  aspect-ratio: 1600 / 986;
  margin-left: 10px;
  padding: 0;
  border: 0;
  background: none;
  vertical-align: .06em;
  perspective: 140px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
/* Animate each wing separately. */
.ahona-ph .butterfly > span {
  position: absolute;
  inset: 0;
  background: var(--ah-wing) center / contain no-repeat;
}
.ahona-ph .left {
  clip-path: polygon(50% 43%,43% 32%,29% 17%,18% 7%,12% 6%,7% 8%,4% 12%,3% 18%,7% 29%,13% 42%,17% 53%,19% 55%,23% 55%,20% 63%,20% 72%,22% 80%,28% 91%,34% 95%,42% 94%,46% 91%,48% 58%);
  --fold: -58deg;
}
.ahona-ph .right {
  clip-path: polygon(50% 43%,57% 31%,71% 16%,82% 6%,89% 5%,94% 7%,97% 13%,96% 21%,91% 32%,85% 45%,83% 53%,80% 55%,76% 55%,79% 64%,79% 73%,77% 81%,71% 91%,65% 95%,58% 94%,54% 91%,52% 58%);
  --fold: 58deg;
}
.ahona-ph .body {
  clip-path: polygon(47% 36%,49% 32%,46% 21%,39% 6%,40% 6%,47% 21%,50% 32%,53% 21%,60% 6%,61% 6%,54% 21%,51% 32%,53% 36%,52% 57%,50% 85%,49% 85%,47% 57%);
}
.ahona-ph .wing { animation: ahonaPH_flap 1.85s ease-in-out infinite; }
@keyframes ahonaPH_flap {
  0%, 48%, 100% { transform: rotateY(0); }
  24% { transform: rotateY(var(--fold)); }
  72% { transform: rotateY(calc(var(--fold) * .65)); }
}
.ahona-ph .butterfly svg {
  position: absolute;
  width: 142px;
  height: auto;
  overflow: visible;
  left: 50%;
  bottom: 72%;
  translate: calc(-50% + var(--shift, 0px)) 0;
  pointer-events: none;
  font: 500 11px var(--ah-font);
  letter-spacing: .02em;
  fill: #585858;
  opacity: 0;
  transition: opacity .3s;
}
.ahona-ph .butterfly[aria-pressed=true] svg { opacity: 1; }

.ahona-ph :is(a, button) { -webkit-tap-highlight-color: transparent; }
.ahona-ph :is(a, button):focus:not(:focus-visible) { outline: none; }
.ahona-ph :is(a, button):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.ahona-ph .butterfly[aria-pressed=true], .ahona-ph .keyword:has(.word[aria-pressed=true]) { z-index: 2; }
.ahona-ph .widget.below, .ahona-ph .butterfly svg.below { top: 100%; bottom: auto; }
.ahona-ph .widget.below { padding: 5px 0 0; }
.ahona-ph .keyword { position: relative; display: inline-block; }
.ahona-ph .widget {
  position: absolute;
  left: 50%;
  bottom: 100%;
  width: 62px;
  height: 62px;
  padding-bottom: 5px;
  display: grid;
  place-items: center;
  translate: calc(-50% + var(--shift, 0px)) 0;
  transform: translateY(5px) scale(.85);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity .12s, transform .15s, visibility 0s .15s;
}
.ahona-ph .widget[aria-hidden=false] {
  visibility: visible;
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: opacity .18s .05s, transform .28s cubic-bezier(.22,.85,.28,1.12), visibility 0s;
}
.ahona-ph .widget::before {
  content: '';
  position: absolute;
  width: 55%;
  height: 5px;
  bottom: 6px;
  background: #36220f26;
  border-radius: 50%;
  filter: blur(4px);
}
.ahona-ph .widget img { width: 100%; position: relative; }
.ahona-ph .widget[aria-hidden=false] > * { animation: ahonaPH_drift 3s ease-in-out infinite; }
@keyframes ahonaPH_drift { 50% { transform: translateY(-3px); } }
.ahona-ph .music .widget[aria-hidden=false] { pointer-events: auto; }
.ahona-ph .player {
  position: relative;
  width: 62px;
  height: 58px;
  border-radius: 6px;
  background: #f0b49e;
  box-shadow: inset 0 -3px #ad6258, inset 0 1px #ffe0cd, 0 4px 7px #48211a26;
  color: #381b1a;
  text-decoration: none;
}
.ahona-ph .vinyl {
  position: absolute;
  top: 4px;
  left: 5px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: radial-gradient(circle, #eee 2%, #992247 4% 23%, transparent 25%),
    repeating-radial-gradient(circle, #0005 0 1px, transparent 1px 2px),
    conic-gradient(#161616, #626262, #141414 28% 52%, #666, #161616 80%);
}
.ahona-ph .widget[aria-hidden=false] .vinyl { animation: ahonaPH_spin 2.5s linear infinite; }
@keyframes ahonaPH_spin { to { transform: rotate(1turn); } }
.ahona-ph .arm {
  position: absolute;
  right: 8px;
  top: 8px;
  width: 3px;
  height: 28px;
  background: #ece8dd;
  box-shadow: 1px 1px 2px #0006;
  transform-origin: top;
  rotate: 24deg;
}
.ahona-ph .arm::before, .ahona-ph .arm::after {
  content: '';
  position: absolute;
  background: #39302c;
  width: 7px;
  height: 7px;
  left: -2px;
  border-radius: 50%;
}
.ahona-ph .arm::after { bottom: 0; border-radius: 1px; }
.ahona-ph .track {
  position: absolute;
  bottom: 4px;
  inset-inline: 0;
  text-align: center;
  font: 700 9px var(--ah-font);
  letter-spacing: 0;
}
.ahona-ph .sound {
  position: fixed;
  right: max(14px, env(safe-area-inset-right));
  bottom: max(6px, env(safe-area-inset-bottom));
  min-height: 44px;
  padding: 0 8px;
  display: flex;
  gap: 7px;
  align-items: center;
  border: 0;
  background: var(--ah-background);
  color: #656565;
  font: 500 12px var(--ah-font);
  cursor: pointer;
}
.ahona-ph .sound span { display: flex; align-items: center; gap: 2px; }
.ahona-ph .sound i { width: 2px; height: 4px; border-radius: 2px; background: currentColor; }
.ahona-ph .sound[aria-pressed=true] { color: #171717; }
.ahona-ph .sound[aria-pressed=true] i:nth-child(even) { height: 10px; }
.ahona-ph .sound[aria-pressed=true] i:nth-child(3) { height: 15px; }
@media (max-width: 420px) {
  .ahona-ph .butterfly svg { width: 108px; }
}
@media (max-width: 345px) {
  .ahona-ph .butterfly svg { width: 92px; }
}
@media (prefers-reduced-motion: reduce) {
  .ahona-ph .wing, .ahona-ph .widget[aria-hidden=false] > *, .ahona-ph .widget[aria-hidden=false] .vinyl { animation: none; }
  .ahona-ph .widget, .ahona-ph .widget[aria-hidden=false], .ahona-ph .butterfly svg { transition: none; }
}

@media (max-height: 680px) {
  .ahona-ph .sound { position: absolute; bottom: 1px; }
}

.ahona-ph .contact-trigger, .ahona-ph .contact-close {
  padding: 0;
  border: 0;
  background: transparent;
  color: #222;
  font: inherit;
  letter-spacing: inherit;
  cursor: pointer;
}
.ahona-ph .contact-panel {
  position: fixed;
  inset: auto;
  margin: 0;
  box-sizing: border-box;
  width: min(320px, 100% - 24px);
  padding: 20px;
  overflow: auto;
  border: 1px solid #e8e8e8;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 32px #0000000d, 0 2px 6px #00000008;
  font: 400 14px/1.5 var(--ah-font);
  letter-spacing: -.015em;
  color: #191919;
  transform-origin: bottom center;
}
.ahona-ph .contact-panel h2 { margin: 0; font-size: 19px; letter-spacing: -.035em; font-weight: 600; }
.ahona-ph .contact-panel h2 span { display: inline-block; transform-origin: 75% 85%; }
.ahona-ph .contact-panel p { margin: 6px 0 12px; color: #777; text-wrap: pretty; }
.ahona-ph .contact-panel svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ahona-ph .contact-close {
  position: absolute;
  top: 12px;
  right: 10px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  color: #777;
  border-radius: 50%;
}
.ahona-ph .contact-panel a {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 44px;
  margin-inline: -8px;
  padding-inline: 8px;
  border-radius: 9px;
  color: inherit;
  font-weight: 500;
  text-decoration: none;
}
.ahona-ph .contact-panel a[aria-disabled] { cursor: not-allowed; }
.ahona-ph .contact-panel a svg:last-child { margin-left: auto; color: #777; width: 15px; }
.ahona-ph .contact-panel :is(a, button):is(:hover, :focus-visible) { background: #f6f6f6; }
.ahona-ph .contact-signoff { margin-top: 12px; padding-top: 14px; border-top: 1px solid #eee; color: #777; font-size: 13px; }
@media (prefers-reduced-motion: no-preference) {
  .ahona-ph .contact-panel:popover-open { animation: ah-contact-enter 220ms ease-out; }
  .ahona-ph .contact-panel:popover-open h2 span { animation: ah-contact-wave 850ms 150ms ease-in-out; }
  .ahona-ph .contact-panel :is(a, button) { transition: background-color 150ms; }
}
@keyframes ah-contact-enter {
  from { opacity: 0; transform: translateY(6px) scale(.98); }
}
@keyframes ah-contact-wave {
  25%, 65% { transform: rotate(14deg); }
  45%, 85% { transform: rotate(-6deg); }
}
`

import { useRef } from 'react'
import { objects, type Widget } from './widgets'

type Props = {
  name: Widget
  children: string
  active: boolean
  select: (name: Widget | null) => void
}

export default function InteractiveWord({ name, children, active, select }: Props) {
  const pressed = useRef(false)
  return (
    <span className={`keyword ${name}`}
      onPointerEnter={e => { if (e.pointerType === 'mouse') select(name) }}
      onPointerLeave={e => { if (e.pointerType === 'mouse' && active) select(null) }}
      onBlur={e => {
        if (active && !e.currentTarget.contains(e.relatedTarget)) select(null)
      }}
    >
      <button type="button" className="word" aria-pressed={active}
        onPointerDown={() => { pressed.current = active }}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) select(name) }}
        onClick={e => select((e.detail ? pressed.current : active) ? null : name)}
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
          <img style={{ rotate: `${objects[name]}deg` }} src={`/assets/widgets/${name}.png?v=alpha1`} alt="" />
        )}
      </span>
    </span>
  )
}


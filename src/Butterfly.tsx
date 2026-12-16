import { type Widget } from './widgets'

type Props = {
  active: boolean
  select: (name: Widget | 'butterfly' | null) => void
}

export default function Butterfly({ active, select }: Props) {
  return (
    <button type="button" className="butterfly" aria-pressed={active}
      aria-label="There's always a silver lining"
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
        <path id="silver-arc" d="M 11,66 A 55,55 0 0,1 121,66" fill="none" />
        <text><textPath href="#silver-arc" startOffset="50%" textAnchor="middle">There's always a silver lining</textPath></text>
      </svg>
    </button>
  )
}

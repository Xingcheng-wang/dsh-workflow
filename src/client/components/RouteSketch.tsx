function shortLabel(value: string | undefined, fallback: string): string {
  const text = value?.trim() ?? ''
  if (text === '') return fallback
  return text.length > 8 ? `${text.slice(0, 8)}…` : text
}

export function RouteSketch({
  origin,
  destination,
}: {
  origin?: string
  destination?: string
}) {
  const originLabel = shortLabel(origin, '起运港')
  const destinationLabel = shortLabel(destination, '目的港')

  return (
    <figure className="tf-route">
      <figcaption>
        <span>中韩航线</span>
        <span className="tf-route__tag">示意</span>
      </figcaption>
      <svg
        className="tf-route__svg"
        viewBox="0 0 320 160"
        role="img"
        aria-label={`${originLabel}到${destinationLabel}的航线示意图`}
      >
        <rect className="tf-route__sea" width="320" height="160" />
        <g className="tf-route__grid" aria-hidden="true">
          <path d="M0 40H320M0 80H320M0 120H320M80 0V160M160 0V160M240 0V160" />
        </g>
        <path className="tf-route__land" d="M0 0H96C104 28 88 48 92 72C96 98 78 118 84 160H0Z" />
        <path className="tf-route__land" d="M206 44C222 34 236 42 238 58C240 76 230 88 218 96C208 102 198 94 198 80C198 66 198 52 206 44Z" />
        <path className="tf-route__land" d="M268 62C278 54 288 62 286 76C284 92 274 106 264 116C258 122 250 116 252 106C256 92 260 74 268 62Z" />
        <path className="tf-route__line" d="M88 96C126 66 162 62 204 76" />
        <g className="tf-route__port">
          <circle className="tf-route__halo" cx="88" cy="96" r="6" />
          <circle cx="88" cy="96" r="2.6" />
          <text x="88" y="116" textAnchor="middle">{originLabel}</text>
        </g>
        <g className="tf-route__port tf-route__port--dest">
          <circle className="tf-route__halo" cx="204" cy="76" r="6" />
          <circle cx="204" cy="76" r="2.6" />
          <text x="204" y="68" textAnchor="middle">{destinationLabel}</text>
        </g>
        <text className="tf-route__stat" x="14" y="148">航线示意 · 以实际船期为准</text>
      </svg>
    </figure>
  )
}

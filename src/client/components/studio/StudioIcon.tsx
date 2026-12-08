import type { ReactNode } from 'react'

const ICONS: Record<string, ReactNode> = {
  play: <path d="M8 5.2v13.6L19 12 8 5.2Z" />,
  clock: <><circle cx="12" cy="12" r="8.2" /><path d="M12 7.5v5l3.2 1.9" /></>,
  bolt: <path d="M13.2 2.5 4.8 13.8h6L9.8 21.5l8.4-11.3h-6l1-7.7Z" />,
  pause: <><path d="M8.5 5v14" /><path d="M15.5 5v14" /></>,
  branch: <><path d="M6 4v5.2a4 4 0 0 0 4 4h8" /><path d="M6 20v-5.2a4 4 0 0 1 4-4" /><path d="m15.5 10.5 3 2.7-3 2.7" /></>,
  parallel: <><path d="M4 12h6" /><path d="M10 12V6h10" /><path d="M10 12v6h10" /><circle cx="4" cy="12" r="1.1" /><circle cx="20" cy="6" r="1.1" /><circle cx="20" cy="18" r="1.1" /></>,
  subflow: <><rect x="3.5" y="4" width="8" height="6" rx="1.5" /><rect x="12.5" y="14" width="8" height="6" rx="1.5" /><path d="M7.5 10v4.5h5" /></>,
  repeat: <><path d="M4.5 9a7.5 7.5 0 0 1 12.8-4.2L20 7.5" /><path d="M20 4v3.5h-3.5" /><path d="M19.5 15a7.5 7.5 0 0 1-12.8 4.2L4 16.5" /><path d="M4 20v-3.5h3.5" /></>,
  stop: <rect x="5.5" y="5.5" width="13" height="13" rx="2" />,
  user: <><circle cx="12" cy="8" r="3.4" /><path d="M5.5 20c.6-3.6 3.1-5.6 6.5-5.6s5.9 2 6.5 5.6" /></>,
  check: <path d="m4.8 12.5 4.6 4.6L19.4 6.8" />,
  spark: <><path d="M12 3.5c.6 4.9 2.6 6.9 7.5 7.5-4.9.6-6.9 2.6-7.5 7.5-.6-4.9-2.6-6.9-7.5-7.5 4.9-.6 6.9-2.6 7.5-7.5Z" /><path d="M18.5 17.5c.2 1.5.8 2.1 2.3 2.3-1.5.2-2.1.8-2.3 2.3-.2-1.5-.8-2.1-2.3-2.3 1.5-.2 2.1-.8 2.3-2.3Z" /></>,
  zap: <path d="M13.5 2.5 5 14h5.6L9.5 21.5 18 10h-5.6l1.1-7.5Z" />,
  globe: <><circle cx="12" cy="12" r="8.2" /><path d="M3.8 12h16.4" /><path d="M12 3.8c2.2 2.3 3.3 5 3.3 8.2s-1.1 5.9-3.3 8.2c-2.2-2.3-3.3-5-3.3-8.2S9.8 6.1 12 3.8Z" /></>,
  package: <><path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" /><path d="m4.3 7.3 7.7 4 7.7-4" /><path d="M12 11.3V21" /></>,
  ship: <><path d="M5 18.2c1.4.8 2.8 1.2 4.2 1.2 1.3 0 2.3-.4 3.3-1.2.9.8 2 1.2 3.3 1.2 1.4 0 2.8-.4 4.2-1.2" /><path d="M6.5 16.5 8 11h8l1.5 5.5" /><path d="M12 11V5.5" /><path d="M12 5.5 16 7l-4 1.8" /></>,
  file: <><path d="M6 3.5h7l5 5V20.5H6Z" /><path d="M13 3.5v5h5" /><path d="M9 13h6M9 16.5h4.5" /></>,
  alert: <><path d="M12 3.8 21 20H3L12 3.8Z" /><path d="M12 9v5" /><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none" /></>,
  inbox: <><path d="M4 5.5h16v13H4Z" /><path d="M4 13h4l1.7 2.2h4.6L16 13h4" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.5 15.5 4.2 4.2" /></>,
  trash: <><path d="M4.5 7h15" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l.8 13h9.4l.8-13" /><path d="M10 11v5M14 11v5" /></>,
  chevron: <path d="m8.5 10 3.5 3.5 3.5-3.5" />,
  save: <><path d="M5 4.5h11l3 3V20H5Z" /><path d="M8 4.5v5h7v-5" /><path d="M8 20v-6h8v6" /></>,
  publish: <><path d="M12 16V4.5" /><path d="m7.5 9 4.5-4.5L16.5 9" /><path d="M5 15v4.5h14V15" /></>,
  cancel: <><circle cx="12" cy="12" r="8" /><path d="m9 9 6 6M15 9l-6 6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  fit: <><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></>,
  zoomIn: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.5 15.5 4.2 4.2M10.8 8v5.6M8 10.8h5.6" /></>,
  zoomOut: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.5 15.5 4.2 4.2M8 10.8h5.6" /></>,
  more: <><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none" /></>,
}

export function StudioIcon({
  name,
  size = 16,
  className,
}: {
  name: string
  size?: number
  className?: string
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] ?? ICONS.more}
    </svg>
  )
}

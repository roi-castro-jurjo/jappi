import type { ReactNode } from 'react'
import type { Language } from './languages'

interface FlagArt {
  viewBox: string
  art: ReactNode
}

const FLAGS: Record<Language, FlagArt> = {
  es: {
    viewBox: '0 0 3 2',
    art: (
      <>
        <rect width="3" height="2" fill="#aa151b" />
        <rect y="0.5" width="3" height="1" fill="#f1bf00" />
      </>
    ),
  },
  en: {
    viewBox: '0 0 60 30',
    art: (
      <>
        <rect width="60" height="30" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ffffff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" strokeWidth="2" />
        <path d="M30,0 V30 M0,15 H60" stroke="#ffffff" strokeWidth="10" />
        <path d="M30,0 V30 M0,15 H60" stroke="#c8102e" strokeWidth="6" />
      </>
    ),
  },
  gl: {
    viewBox: '0 0 3 2',
    art: (
      <>
        <rect width="3" height="2" fill="#ffffff" />
        <path d="M0,0 L3,2" stroke="#0099cc" strokeWidth="0.5" />
      </>
    ),
  },
  eu: {
    viewBox: '0 0 50 28',
    art: (
      <>
        <rect width="50" height="28" fill="#d52b1e" />
        <path d="M0,0 L50,28 M50,0 L0,28" stroke="#009b48" strokeWidth="4.3" />
        <path d="M25,0 V28 M0,14 H50" stroke="#ffffff" strokeWidth="4.3" />
      </>
    ),
  },
  ca: {
    viewBox: '0 0 27 18',
    art: (
      <>
        <rect width="27" height="18" fill="#fcdd09" />
        {[2, 6, 10, 14].map((y) => (
          <rect key={y} y={y} width="27" height="2" fill="#da121a" />
        ))}
      </>
    ),
  },
}

export function LanguageFlag({ language }: { language: Language }) {
  const { viewBox, art } = FLAGS[language]
  return (
    <svg className="language-flag" viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {art}
    </svg>
  )
}

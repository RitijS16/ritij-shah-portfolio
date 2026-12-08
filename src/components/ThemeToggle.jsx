import { useEffect, useState } from 'react'
import { onTheme } from '../lib/env'

// Light/dark switch. With nothing saved the site follows the system setting. Picking the theme
// the system already uses clears the saved choice, so the site goes back to following the system.
// index.html applies a saved choice before the first paint; the canvases repaint through onTheme.
const KEY = 'theme'
const BAR = { light: '#e7e9ec', dark: '#121418' } // --steel, for the browser's own toolbar on phones
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches
const isDark = () => {
  const t = document.documentElement.dataset.theme
  return t ? t === 'dark' : systemDark()
}

function apply(choice) {
  const root = document.documentElement
  if (choice) root.dataset.theme = choice
  else delete root.dataset.theme
  try {
    if (choice) localStorage.setItem(KEY, choice)
    else localStorage.removeItem(KEY)
  } catch {
    // storage is blocked: the choice lasts until the page reloads
  }
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.content = BAR[choice || (m.media.includes('dark') ? 'dark' : 'light')]
  })
}

const icon = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const Sun = () => (
  <svg {...icon}>
    <circle cx="8" cy="8" r="2.5" />
    <path d="M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.23 3.23l1.06 1.06M11.71 11.71l1.06 1.06M3.23 12.77l1.06-1.06M11.71 4.29l1.06-1.06" />
  </svg>
)
const Moon = () => (
  <svg {...icon}>
    <path d="M8 2a4.25 4.25 0 0 0 6 6 6 6 0 1 1-6-6Z" />
  </svg>
)

export default function ThemeToggle() {
  const [dark, setDark] = useState(isDark)
  useEffect(() => onTheme(() => setDark(isDark())), [])

  const toggle = () => {
    const next = isDark() ? 'light' : 'dark'
    apply(next === (systemDark() ? 'dark' : 'light') ? null : next)
  }

  // the icon, label and cursor all name the theme a click switches to
  const to = dark ? 'light' : 'dark'
  return (
    <button type="button" className="theme" onClick={toggle} aria-label={`Switch to ${to} theme`} data-cursor={to}>
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}

import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { fontsReady, reduceMotion } from '../lib/env'
import { person } from '../data/resume'

// three.js is the largest download on the page, so the pin wall loads alongside the first
// render instead of holding it up. The download starts as soon as this module runs.
const pinscreenModule = import('../lib/pinscreen')

const DEFAULT = 'RITIJ'
const cleanWord = (s) => s.toUpperCase().replace(/[^A-Z0-9 &!?.-]/g, '').slice(0, 10)

export default function Hero() {
  const root = useRef(null), pinsRef = useRef(null), api = useRef(null), fresh = useRef(true), wordRef = useRef(DEFAULT)
  const [word, setWord] = useState(DEFAULT)
  const [count, setCount] = useState(0)

  useEffect(() => {
    let alive = true, p = null
    pinscreenModule
      .then(({ createPinscreen }) => {
        if (!alive) return
        p = createPinscreen(pinsRef.current, { word: '', onCount: setCount })
        api.current = p
        return fontsReady()
      })
      // spell whatever is in the field by now; the visitor may have typed while three.js loaded
      .then(() => { if (alive && p) p.setWord(wordRef.current.trim() || DEFAULT) })
      .catch(() => pinsRef.current?.classList.add('off'))
    return () => { alive = false; p?.destroy(); api.current = null }
  }, [])

  const apply = (w) => { const v = cleanWord(w); wordRef.current = v; setWord(v); api.current?.setWord(v.trim() || DEFAULT) }

  // typing anywhere while the hero is on screen rewrites the pins
  useEffect(() => {
    let heroVisible = true
    const io = new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting }, { threshold: 0.1 })
    io.observe(root.current)
    const key = (e) => {
      if (!heroVisible || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return
      let val = wordRef.current
      if (e.key === 'Escape') { fresh.current = true; apply(DEFAULT); return }
      if (e.key === 'Backspace') {
        if (fresh.current) val = ''
        fresh.current = false
        e.preventDefault()
        apply(val.slice(0, -1))
        return
      }
      const ok = e.key.length === 1 && (/[a-z0-9&!?.-]/i.test(e.key) || (e.key === ' ' && !fresh.current))
      if (!ok) return
      if (fresh.current) { val = ''; fresh.current = false }
      e.preventDefault()
      apply(val + e.key)
    }
    window.addEventListener('keydown', key)
    return () => { io.disconnect(); window.removeEventListener('keydown', key) }
  }, [])

  // one short fade and rise, top to bottom
  useGSAP(() => {
    if (reduceMotion()) return
    gsap.from('.hero .eyebrow, .hero h1, .hero .lede, .hero-side', { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'power4.out', delay: 0.1 })
    gsap.from('.hero-top .label', { autoAlpha: 0, duration: 0.4, ease: 'power4.out', delay: 0.3 })
  }, { scope: root })

  return (
    <section className="hero" id="top" ref={root} aria-label="Introduction">
      <div className="pins" ref={pinsRef} data-cursor="press" role="img" aria-label="A 3D pin-art wall. The pins spell the word in the text field and react to your pointer." />
      <div className="hero-top wrap">
        <span className="label">Pinscreen{count ? ` · ${count.toLocaleString('en-US')} pins` : ''}</span>
        <span className="label">Word: {word.trim() || DEFAULT}</span>
      </div>
      <div className="hero-copy wrap">
        <div>
          <span className="label eyebrow">{person.name} · {person.role} · {person.city}</span>
          <h1>I build websites for cafés and studios, and AI&nbsp;tools you can play with</h1>
          <p className="lede">Currently building at Gritfox. Type a word to rewrite the pins.</p>
        </div>
        <div className="hero-side">
          <div className="hints" aria-hidden="true">
            <span className="opt"><kbd>Move</kbd> press</span>
            <span><kbd>Click</kbd> ripple</span>
            <span className="opt"><kbd>Hold</kbd> draw</span>
            <span><kbd>Type</kbd> rewrite</span>
          </div>
          <div className="pin-field">
            <label htmlFor="pin-text">Word</label>
            <input id="pin-text" type="text" value={word} maxLength={10} autoComplete="off" autoCapitalize="characters" spellCheck="false"
              onChange={(e) => { fresh.current = false; apply(e.target.value) }} />
            <button type="button" data-cursor="reset" onClick={() => { fresh.current = true; apply(DEFAULT) }}>Reset</button>
          </div>
        </div>
      </div>
    </section>
  )
}

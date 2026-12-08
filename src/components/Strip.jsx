import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { reduceMotion } from '../lib/env'

// Mono readout strip that opens each module. Its rule draws in from the left on scroll.
export default function Strip({ children }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (reduceMotion()) return
    gsap.fromTo(ref.current, { '--line': 0 }, { '--line': 1, duration: 0.5, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true } })
    gsap.from(ref.current.children, { y: 8, autoAlpha: 0, duration: 0.4, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true } })
  }, { scope: ref })
  return <div className="strip" ref={ref}>{children}</div>
}

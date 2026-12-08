import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { reduceMotion } from '../lib/env'

// Large condensed section title (Archivo's width axis). It fades and rises a little
// the first time it scrolls into view.
export default function VarTitle({ as: Tag = 'h2', text, className = 'vt', ...rest }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (reduceMotion()) return
    gsap.from(ref.current, { y: 12, autoAlpha: 0, duration: 0.5, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true } })
  }, { scope: ref })
  return <Tag ref={ref} className={className} {...rest}>{text}</Tag>
}

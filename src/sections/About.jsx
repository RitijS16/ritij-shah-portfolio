import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { reduceMotion } from '../lib/env'
import { about, person } from '../data/resume'
import Strip from '../components/Strip'
import VarTitle from '../components/VarTitle'

function Clock() {
  const [t, setT] = useState('--:--')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })
    const tick = () => setT(f.format(new Date()))
    tick()
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [])
  return <b>{t}</b>
}

export default function About() {
  const root = useRef(null)
  useGSAP(() => {
    if (reduceMotion()) return
    gsap.from('.about-in > *', { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: '.about-in', start: 'top 88%', once: true } })
    gsap.from('.skills > *', { y: 8, autoAlpha: 0, duration: 0.4, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: '.skills', start: 'top 90%', once: true } })
  }, { scope: root })
  return (
    <section className="module" id="about" ref={root} aria-labelledby="about-title">
      <div className="wrap">
        <Strip><span className="name">About</span><span>{person.city}</span><span className="end">Local time <Clock /> IST</span></Strip>
        <div className="module-head"><VarTitle id="about-title" text="About" /></div>
        <div className="grid gap-[clamp(28px,5vw,72px)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
          <div className="about-in grid gap-6 content-start">
            <p className="m-0 font-medium text-[clamp(22px,2.4vw,30px)] leading-[1.3] tracking-[-0.01em] max-w-[26ch] text-pretty">{about.intro}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {about.badges.map(([k, v]) => (
                <div key={k} className="card !p-4 grid gap-1"><b className="text-[15px] font-medium">{k}</b><span className="text-[13px] text-ink-2">{v}</span></div>
              ))}
            </div>
          </div>
          <div className="skills grid gap-3 content-start">
            {about.skills.map(([group, list]) => (
              <div key={group} className="grid grid-cols-[9ch_minmax(0,1fr)] gap-3 items-baseline">
                <span className="label">{group}</span>
                <div className="flex flex-wrap gap-2">{list.map((s) => <span key={s} className="skill-chip">{s}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { finePointer, reduceMotion } from '../lib/env'
import { moreSites, sites } from '../data/resume'
import Strip from '../components/Strip'
import VarTitle from '../components/VarTitle'

const src = (f) => `${import.meta.env.BASE_URL}sites/${f}.webp`

// A browser window you scrub by moving across it; it cycles on its own when left alone.
function Site({ site, index }) {
  const root = useRef(null), stage = useRef(null)
  const [frame, setFrame] = useState(0)
  // Only the first screenshot loads with the page; the others (~280 KB for both sites) are
  // fetched when the window starts to scroll into view, before the first one cycles away.
  const [armed, setArmed] = useState(false)
  const n = site.frames.length

  useGSAP(() => {
    const imgs = gsap.utils.toArray('.frame-img', root.current)
    const reduce = reduceMotion()
    let cur = 0, timer = 0, hovering = false
    gsap.set(imgs.slice(1), { autoAlpha: 0 })
    const show = (k) => {
      k = (k + n) % n
      if (k === cur) return
      gsap.to(imgs[cur], { autoAlpha: 0, duration: reduce ? 0 : 0.4, ease: 'power4.out', overwrite: true })
      gsap.to(imgs[k], { autoAlpha: 1, duration: reduce ? 0 : 0.4, ease: 'power4.out', overwrite: true })
      cur = k
      setFrame(k)
    }
    const stop = () => clearInterval(timer)
    const start = () => { stop(); setArmed(true); if (!reduce) timer = setInterval(() => { if (!hovering) show(cur + 1) }, 2400 + index * 300) }
    const st = ScrollTrigger.create({ trigger: stage.current, start: 'top 90%', end: 'bottom 10%', onToggle: (s) => (s.isActive ? start() : stop()) })
    const arm = ScrollTrigger.create({ trigger: stage.current, start: 'top bottom', once: true, onEnter: () => setArmed(true) })

    // moving across the window shows the frame under the pointer
    const el = stage.current
    const fine = finePointer()
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width
      hovering = true
      show(Math.min(n - 1, Math.max(0, Math.floor(fx * n))))
    }
    const leave = () => { hovering = false }
    const tap = (e) => { if (e.pointerType !== 'mouse') { show(cur + 1); start() } }
    if (fine) { el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave) }
    el.addEventListener('pointerup', tap)

    if (!reduce) gsap.from(root.current, { y: 12, autoAlpha: 0, duration: 0.5, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 90%', once: true } })
    return () => { stop(); st.kill(); arm.kill(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('pointerup', tap) }
  }, { scope: root })

  return (
    <article ref={root} className="grid gap-[clamp(28px,4vw,72px)] items-center lg:grid-cols-12" aria-labelledby={'site-' + site.id}>
      <div className={'lg:col-span-8' + (index % 2 ? ' lg:order-2' : '')}>
        <div ref={stage} className="site-stage" data-cursor="scrub">
          <div className="browser">
            <div className="browser-bar">
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="url">{site.domain}</span>
            </div>
            <div className="browser-view">
              {site.frames.map(([f, cap], i) => (
                <img key={f} className="frame-img" src={i === 0 || armed ? src(f) : undefined} alt={`${site.name}: ${cap}`} width="1600" height="1000" loading="lazy" decoding="async" draggable="false" />
              ))}
            </div>
          </div>
          <div className="phone" aria-hidden="true"><img src={src(site.mobile)} alt="" width="780" height="1560" loading="lazy" draggable="false" /></div>
        </div>
        <div className="frame-ticks" aria-hidden="true">
          {site.frames.map(([f, cap], i) => <span key={f} className={i === frame ? 'on' : ''}><b />{cap}</span>)}
        </div>
      </div>
      <div className={'grid gap-6 content-center lg:col-span-4' + (index % 2 ? ' lg:order-1' : '')}>
        <div>
          <span className="label">{String(index + 1).padStart(2, '0')} · {site.kind}</span>
          <h3 id={'site-' + site.id} className="site-title">{site.name}</h3>
        </div>
        <p className="m-0 text-ink-2 text-lg max-w-[30ch]">{site.desc}</p>
        <div className="tags flex flex-wrap gap-2">{site.tags.map((t) => <span key={t}>{t}</span>)}</div>
        <div><a className="btn go" href={site.url} target="_blank" rel="noopener" data-cursor="visit">Visit site <span className="arr" aria-hidden="true">↗</span></a></div>
      </div>
    </article>
  )
}

// The rest of the work as a plain list of links, numbered on from the featured sites.
function MoreSites() {
  const root = useRef(null)
  useGSAP(() => {
    if (reduceMotion()) return
    gsap.from('li', { y: 8, autoAlpha: 0, duration: 0.4, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 88%', once: true } })
  }, { scope: root })
  return (
    <div className="more-sites" ref={root}>
      <h3 className="label m-0" id="more-sites-title">More sites</h3>
      <ul aria-labelledby="more-sites-title">
        {moreSites.map((s, i) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener" data-cursor="visit">
              <span className="n" aria-hidden="true">{String(sites.length + i + 1).padStart(2, '0')}</span>
              <span className="nm">{s.name}</span>
              <span className="kd">{s.kind}</span>
              <span className="dm">{s.domain}</span>
              <span className="arr" aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function LiveSites() {
  return (
    <section className="module" id="work" aria-labelledby="sites-title">
      <div className="wrap">
        <Strip><span className="name">Work</span><span><b>{sites.length + moreSites.length}</b> live sites</span><span className="end">{finePointer() ? 'Hover to scrub' : 'Tap to flip through'}</span></Strip>
        <div className="module-head"><VarTitle id="sites-title" text="Live sites" /></div>
        <div className="grid gap-[clamp(64px,8vw,112px)]">
          {sites.map((s, i) => <Site key={s.id} site={s} index={i} />)}
          <MoreSites />
        </div>
      </div>
    </section>
  )
}

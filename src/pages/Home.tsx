import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'

export default function Home() {
  const { site, home, services, layout } = useContent()
  const wa = useWaLink()
  const L = layout.home

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className={`grid items-center gap-8 ${L.heroImage === 'none' ? '' : 'md:grid-cols-2'}`}>
        <div className={L.heroImage === 'left' ? 'md:order-2' : ''}>
          <h1 className="font-display text-xl font-bold leading-tight text-brand md:text-2xl">{home.headline}</h1>
          <p className="mt-4 max-w-md text-lg text-glow">{home.subline}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={wa()} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-semibold text-white">
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
            <a href="#services" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 font-semibold">
              Our services
            </a>
          </div>
        </div>
        {L.heroImage !== 'none' && (
          <ServiceImage
            src={home.heroImage}
            alt={home.heroAlt}
            accent="#0e7490"
            label={SITE.name}
            eager
            className={`aspect-[4/3] w-full rounded-2xl ${L.heroImage === 'left' ? 'md:order-1' : ''}`}
          />
        )}
      </section>
    ),
    about: (
      <section key="about" className={`grid items-center gap-8 ${home.aboutImage ? 'md:grid-cols-2' : ''}`}>
        <div>
          <h2 className="font-display text-2xl font-bold">{home.aboutHeading}</h2>
          {home.aboutBody.split(/\n\s*\n/).map((p, i) => <p key={i} className="mt-3 max-w-xl text-lg">{p}</p>)}
        </div>
        {home.aboutImage && (
          <ServiceImage src={home.aboutImage} alt={home.aboutAlt} accent="#0e7490" label={home.aboutHeading} className="aspect-[4/3] w-full rounded-2xl" />
        )}
      </section>
    ),
    services: (
      <section key="services" id="services" className="scroll-mt-24">
        <h2 className="font-display text-2xl font-bold">Services</h2>
        <ul className={`mt-6 grid gap-6 ${L.serviceColumns === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {services.map((s) => (
            <li key={s.slug}>
              <Link
                to={`/${s.slug}`}
                className="group block h-full overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:shadow-lg"
                style={{ borderTop: `4px solid ${s.accent}` }}
              >
                <ServiceImage src={s.image} alt={s.imageAlt} accent={s.accent} label={s.nav} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <h3 className="font-display text-xl font-semibold">{s.nav}</h3>
                  <p className="mt-1 text-sm">{s.intro}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-glow">
                    Learn more <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
  }

  return (
    <>
      <Seo title={`${SITE.name} | Child therapy in ${site.city}`} description={site.description} path="/" />
      <div className="space-y-16">
        {L.order.filter((id) => !L.hidden.includes(id)).map((id) => sections[id])}
      </div>
    </>
  )
}

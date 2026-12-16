import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import { waLink } from '../components/Layout'
import { SITE } from '../config'
import services from '../content.json'

export default function Home() {
  return (
    <>
      <Seo title={`${SITE.name} | Child therapy in ${SITE.city}`} description={SITE.description} path="/" />

      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight md:text-4xl text-blue-700">
            Gentle, play-based therapy for children who learn differently.
          </h1>
          <p className="mt-4 max-w-md text-lg">We provide tailored therapy sessions that support your child's unique learning style and needs.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={waLink()} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-semibold text-white">
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
            <a href="#services" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 font-semibold">
              Our services
            </a>
          </div>
        </div>
        <ServiceImage
          src="/images/hero.jpg"
          alt="A child playing at Spectrum Pathways"
          accent="#0e7490"
          label={SITE.name}
          eager
          className="aspect-[4/3] w-full rounded-2xl"
        />
      </section>

      <section id="services" className="mt-16 scroll-mt-24">
        <h2 className="font-display text-2xl font-bold">Services</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {services.map((s) => (
            <li key={s.slug}>
              <Link
                to={`/${s.slug}`}
                className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:shadow-lg"
                style={{ borderTop: `4px solid ${s.accent}` }}
              >
                <ServiceImage src={s.image} alt={s.imageAlt} accent={s.accent} label={s.nav} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <h3 className="font-display text-xl font-semibold">{s.nav}</h3>
                  <p className="mt-1 text-sm">{s.intro}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: s.accent }}>
                    Learn more <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

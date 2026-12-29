import { Link, useParams } from 'react-router-dom'
import { Check, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import EnquiryForm from '../components/EnquiryForm'
import NotFound from './NotFound'
import { useContent, useWaLink } from '../lib/content'

export default function ServicePage() {
  const { slug } = useParams()
  const { services, layout } = useContent()
  const wa = useWaLink()
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound />
  const L = layout.servicePage
  const others = services.filter((x) => x.slug !== s.slug)

  const sections: Record<string, JSX.Element | null> = {
    points: s.points.length ? (
      <ul key="points" className={`grid gap-3 ${L.pointColumns === 2 ? 'sm:grid-cols-2' : ''}`}>
        {s.points.map((p) => (
          <li key={p} className="flex items-start gap-3 rounded-xl border border-sage bg-cream p-4">
            <span className="mt-0.5 rounded-full bg-green p-1 text-cream"><Check size={14} /></span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    ) : null,
    enquiry: (
      <section key="enquiry" className="rounded-2xl border border-sage bg-cream p-6">
        <h2 className="font-display text-xl font-bold">Book an enquiry</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <EnquiryForm source={s.slug} />
          <div>
            <p>Prefer to chat? Message us and we will reply as soon as we can.</p>
            <a href={wa()} className="mt-3 inline-flex items-center gap-2 rounded-full bg-green px-5 py-2.5 font-semibold text-cream">
              <MessageCircle size={18} className="text-orange" /> WhatsApp us
            </a>
          </div>
        </div>
      </section>
    ),
    others: others.length ? (
      <section key="others">
        <h2 className="font-display text-xl font-bold">Other services</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link to={`/${o.slug}`} className="rounded-full border px-4 py-2 text-sm hover:bg-cream" style={{ borderColor: o.accent }}>
                {o.nav}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null,
  }

  return (
    <article>
      <Seo title={s.title} description={s.description} path={`/${s.slug}`} />
      {L.banner && <ServiceImage src={s.image} alt={s.imageAlt} label={s.nav} eager className="aspect-[16/7] w-full rounded-2xl" />}
      <h1 className={`${L.banner ? 'mt-8' : ''} max-w-2xl font-display text-3xl font-bold md:text-4xl`}>{s.h1}</h1>
      {s.intro && <p className="mt-3 max-w-xl text-lg">{s.intro}</p>}
      <div className="mt-8 space-y-12">
        {L.order.filter((id) => !L.hidden.includes(id)).map((id) => sections[id])}
      </div>
    </article>
  )
}

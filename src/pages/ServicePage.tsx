import { useParams } from 'react-router-dom'
import Seo from '../components/Seo'
import EnquiryForm from '../components/EnquiryForm'
import { waLink } from '../components/Layout'
import NotFound from './NotFound'
import services from '../content.json'

export default function ServicePage() {
  const { slug } = useParams()
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound />
  return (
    <article>
      <Seo title={s.title} description={s.description} path={`/${s.slug}`} />
      <h1 className="font-display text-3xl font-bold max-w-2xl">{s.h1}</h1>
      <p className="mt-3 max-w-xl text-lg">{s.intro}</p>
      <ul className="mt-6 list-disc pl-5">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <EnquiryForm source={s.slug} />
        <a href={waLink()} className="self-start rounded-md bg-glow px-4 py-2 font-semibold">Or message us on WhatsApp</a>
      </div>
    </article>
  )
}

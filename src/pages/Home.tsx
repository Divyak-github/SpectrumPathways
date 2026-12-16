import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { SITE } from '../config'
import services from '../content.json'

export default function Home() {
  return (
    <>
      <Seo title={`${SITE.name} | Child therapy in ${SITE.city}`} description="Occupational therapy, reflex integration, face massage and a sensory gym for children." path="/" />
      <h1 className="font-display text-4xl font-bold max-w-2xl">Support that helps your child grow at their own pace.</h1>
      <p className="mt-4 max-w-xl text-lg">Replace this with your own message.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {services.map((s) => (
          <li key={s.slug}>
            <Link to={`/${s.slug}`} className="block rounded-lg border border-ink/15 bg-white p-5 hover:border-brand">
              <h2 className="font-display text-xl font-semibold">{s.nav}</h2>
              <p className="mt-1 text-sm">{s.intro}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

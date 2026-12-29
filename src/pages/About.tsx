import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { SITE } from '../config'

export default function About() {
  return (
    <article className="mx-auto max-w-3xl">
      <Seo
        title={`About | ${SITE.name}`}
        description="Learn how Spectrum Pathways began and the values that guide our support for families."
        path="/about"
      />
      <h1 className="font-display text-3xl font-bold md:text-4xl">Started by a parent who needed it too</h1>
      <div className="mt-5 space-y-4 text-lg">
        <p>When my child was diagnosed with autism, I expected a clear plan. What I found was a stack of information, a lot of waiting, and decisions I didn’t feel ready to make.</p>
        <p>I spent the next two years reading, asking questions and meeting practitioners. I learned a great deal, and I kept thinking about the parents starting from the beginning.</p>
        <p>Spectrum Pathways is for them. We help families understand their options, and we bring therapy and parent support together in one place.</p>
        <p>I’m a parent and the founder, not a clinician. My part is making sure families are heard and never left to work it out alone.</p>
        <p className="font-semibold">Yash, Founder</p>
      </div>

      <section className="mt-10 rounded-2xl border border-sage bg-cream p-6">
        <h2 className="font-display text-2xl font-bold">Our values</h2>
        <p className="mt-3">Compassion, integrity, empowerment, collaboration, innovation, inclusion and hope.</p>
      </section>

      <Link to="/callback" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-semibold text-cream">
        Book Consultation
      </Link>
    </article>
  )
}

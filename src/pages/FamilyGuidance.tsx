import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { SITE } from '../config'

const guidanceTopics = [
  'Understand what your child’s reports are saying',
  'List questions for your paediatrician or therapist',
  'Compare services and what they cost',
  'Prepare for an NDIS meeting or plan review',
  'Keep goals, appointments and documents in one place',
]

export default function FamilyGuidance() {
  return (
    <article className="mx-auto max-w-3xl">
      <Seo
        title={`Family guidance | ${SITE.name}`}
        description="After a diagnosis, get help understanding reports, comparing services and choosing the next step."
        path="/family-guidance"
      />
      <h1 className="font-display text-3xl font-bold md:text-4xl">Know what to do next</h1>
      <p className="mt-5 text-lg">
        After a diagnosis, parents are often handed reports, referrals and forms all at once. We sit down with you,
        go through what you have, and help you choose the next step.
      </p>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold">We can help you</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-lg">
          {guidanceTopics.map((topic) => <li key={topic}>{topic}</li>)}
        </ul>
      </section>

      <p className="mt-6">Family guidance does not replace medical or therapy advice, and we do not diagnose.</p>
      <Link to="/callback" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-semibold text-cream">
        Book Consultation
      </Link>
    </article>
  )
}

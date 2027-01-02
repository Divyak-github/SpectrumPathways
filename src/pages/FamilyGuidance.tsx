import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Seo from '../components/Seo'
import { SITE } from '../config'

const guidanceTopics = [
  {
    image: '/images/guide-reports.svg',
    title: "Reports I don't understand",
    heading: 'We read them with you',
    text: "We go through what your child's reports are saying, in plain words.",
  },
  {
    image: '/images/guide-questions.svg',
    title: 'Questions I keep forgetting',
    heading: 'We write a list together',
    text: 'Clear questions, ready for your paediatrician or therapist.',
  },
  {
    image: '/images/guide-compare.svg',
    title: 'Too many options',
    heading: 'We compare them side by side',
    text: 'Services, what they cost, and what matters most to your family.',
  },
  {
    image: '/images/guide-meeting.svg',
    title: 'An NDIS meeting',
    heading: 'We help you prepare',
    text: 'For an NDIS meeting or a plan review, so you know what to bring and ask.',
  },
  {
    image: '/images/guide-folder.svg',
    title: 'Paperwork everywhere',
    heading: 'We put it in one place',
    text: 'Goals, appointments and documents, together and easy to find.',
  },
]

const steps = [
  { title: 'Bring what you have', text: 'Reports, letters, forms, or just your questions.' },
  { title: 'We go through it together', text: 'At your pace, in plain words.' },
  { title: 'You choose the next step', text: 'We help you plan for it. The decisions stay yours.' },
]

export default function FamilyGuidance() {
  const [activeTopic, setActiveTopic] = useState(0)
  const topic = guidanceTopics[activeTopic]

  return (
    <article className="public-page">
      <Seo
        title={`Family guidance | ${SITE.name}`}
        description="After a diagnosis, get help understanding reports, comparing services and choosing the next step."
        path="/family-guidance"
      />
      <PageBanner
        eyebrow="Family guidance"
        title="Know what to do next"
        text="After a diagnosis, parents are often handed reports, referrals and forms all at once. We sit down with you, go through what you have, and help you choose the next step."
        image="/images/guidance-banner.svg"
        imageAlt="A signpost showing different paths forward"
        action={{ label: 'Book Free Consultation', to: '/callback' }}
      />
      <div className="page-content space-y-12">
        <section>
          <h2>What's on your kitchen table?</h2>
          <p className="mt-2">Tap the one that's on your mind.</p>
          <div className="guidance-topic-grid" role="group" aria-label="Choose what's on your mind">
            {guidanceTopics.map((item, index) => (
              <button
                key={item.title}
                type="button"
                aria-pressed={activeTopic === index}
                onClick={() => setActiveTopic(index)}
                className={`guidance-topic${index === 4 ? ' guidance-topic-last' : ''}${activeTopic === index ? ' is-selected' : ''}`}
              >
                <img src={item.image} alt="" loading="lazy" decoding="async" />
                <span>{item.title}</span>
              </button>
            ))}
          </div>
          <div className="guidance-answer" aria-live="polite">
            <div>
              <h3>{topic.heading}</h3>
              <p>{topic.text}</p>
            </div>
            <Link to="/callback" className="page-action-button">Get help with this</Link>
          </div>
        </section>
        <section>
          <h2>How it works</h2>
          <ol className="steps-grid">
            {steps.map((step, index) => (
              <li key={step.title} className="step-card">
                <span className="step-number">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <p>Family guidance does not replace medical or therapy advice, and we do not diagnose.</p>
      </div>
    </article>
  )
}

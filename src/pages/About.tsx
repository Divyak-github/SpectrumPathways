import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Seo from '../components/Seo'
import { SITE } from '../config'

const stories = [
  {
    image: '/images/story-papers.svg',
    title: 'The diagnosis',
    text: 'I expected a clear plan. I found a stack of information, a lot of waiting, and decisions I didn’t feel ready to make.',
  },
  {
    image: '/images/story-search.svg',
    title: 'Two years of questions',
    text: 'I read, asked and met practitioners. I kept thinking about the parents starting from the beginning.',
  },
  {
    image: '/images/story-together.svg',
    title: 'Spectrum Pathways',
    text: 'A place that brings therapy and parent support together, so families understand their options.',
  },
]

const values = [
  { name: 'Compassion', text: 'We listen first, and we care how you are going.', image: '/assets/values/1-compassion.png' },
  { name: 'Integrity', text: "We are honest about what we know and what we don't.", image: '/assets/values/2-integrity.png' },
  { name: 'Empowerment', text: 'We help you feel ready to make your own choices.', image: '/assets/values/3-empowerment.png' },
  { name: 'Collaboration', text: 'Families, therapists and schools, working together.', image: '/assets/values/4-collaboration.png' },
  { name: 'Innovation', text: 'We stay curious and look for better ways to help.', image: '/assets/values/5-innovation.png' },
  { name: 'Inclusion', text: 'Every child and every family belongs here.', image: '/assets/values/6-inclusion.png' },
  { name: 'Hope', text: 'Small steps count, and we celebrate every one.', image: '/assets/values/7-hope.png' },
]

export default function About() {
  const [activeValue, setActiveValue] = useState(0)
  const selected = values[activeValue]

  return (
    <article className="public-page">
      <Seo
        title={`About | ${SITE.name}`}
        description="Learn how Spectrum Pathways began and the values that guide our support for families."
        path="/about"
      />
      <PageBanner
        eyebrow="Our story"
        title="Started by a parent who needed it too"
        text="Spectrum Pathways is for parents starting from the beginning. We help you understand your options, so you're not working it out alone."
        image="/images/about-banner.svg"
        imageAlt="A parent and child sitting together on a bench, seen from behind"
        action={{ label: 'Talk with us', to: '/contact' }}
      />
      <div className="page-content space-y-12">
        <section>
          <h2>How we got here</h2>
          <ol className="story-steps">
            {stories.map((story) => (
              <li key={story.title} className="story-step">
                <img src={story.image} alt="" loading="lazy" decoding="async" className="story-step-image" />
                <div>
                  <h3>{story.title}</h3>
                  <p>{story.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="founder-quote">
          <p>I'm a parent and the founder, not a clinician. My part is making sure families are heard and never left to work it out alone.</p>
          <p className="founder-name">Yash, Founder</p>
        </section>
        <section>
          <h2>What we stand for</h2>
          <p className="mt-2">Tap a value to see what it means.</p>
          <div className="values-picker">
            <img src={selected.image} alt={`Illustration for ${selected.name}`} loading="lazy" decoding="async" className="values-feature-image" />
            <div className="values-picker-content" aria-live="polite">
              <div>
                <h3>{selected.name}</h3>
                <p>{selected.text}</p>
              </div>
              <div className="values-picker-options" role="group" aria-label="Choose a value">
                {values.map((value, index) => (
                  <button
                    key={value.name}
                    type="button"
                    aria-label={value.name}
                    aria-pressed={activeValue === index}
                    onClick={() => setActiveValue(index)}
                    className={`value-option${activeValue === index ? ' is-selected' : ''}`}
                  >
                    <img src={value.image} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="page-cta">
          <div>
            <h2>Your family's story matters too</h2>
            <p className="mt-2">Tell us a little, and we'll call you.</p>
          </div>
          <Link to="/callback" className="page-action-button">Request a call back</Link>
        </section>
      </div>
    </article>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import { SITE } from '../config'
import { useContent } from '../lib/content'

export default function Home() {
  const { site, home, services, layout } = useContent()
  const L = layout.home

  const howItWorks = [
    { title: 'Talk with us', text: 'Tell us what your child needs and choose a time for a first conversation.' },
    { title: 'Plan the support', text: 'We identify clear goals and agree on the right therapy or family guidance.' },
    { title: 'Build progress together', text: 'Practise skills, review progress and adjust support as your child grows.' },
  ]

  const commonQuestions = [
    { question: 'Do I need a referral?', answer: 'No referral is required to contact us. We can help you understand your options and next steps.' },
    { question: 'Can support be adapted for my child?', answer: 'Yes. Sessions are shaped around your child’s needs, strengths, comfort and goals.' },
    { question: 'Do you support NDIS families?', answer: 'Yes. We can discuss your plan and help you understand how the available support may fit.' },
  ]

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className="grid w-full items-center gap-8 rounded-2xl bg-[#FAF8F2] p-6 md:grid-cols-2 md:p-10">
        <div>
          <h1 className="font-display font-bold text-[#006553]">{home.headline}</h1>
          <p className="mt-5 max-w-lg text-[17px] leading-[1.6] text-[#006553]">{home.subline}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/callback" className="inline-flex h-[52px] items-center gap-2 rounded-full bg-[#006553] px-7 font-semibold text-[#FAF8F2] transition hover:bg-green">
              Book Consultation
            </Link>
          </div>
        </div>
        <img
          src="/images/spectrum-pathways-hero-hand-in-hand.svg"
          alt="An adult and child seen from behind, walking hand in hand"
          className="mx-auto w-full max-w-[560px]"
          width="840"
          height="762"
        />
      </section>
    ),
    about: (
      <section key="about" className={`grid items-center gap-8 ${home.aboutImage ? 'md:grid-cols-2' : ''}`}>
        <div>
          <h2 className="font-display font-bold">{home.aboutHeading}</h2>
          {home.aboutBody.split(/\n\s*\n/).map((p, i) => <p key={i} className="mt-4 max-w-xl text-[17px] leading-[1.6]">{p}</p>)}
        </div>
        {home.aboutImage && (
          <ServiceImage src={home.aboutImage} alt={home.aboutAlt} label={home.aboutHeading} className="aspect-[4/3] w-full rounded-2xl" />
        )}
      </section>
    ),
    services: (
      <section key="services" id="services" className="scroll-mt-24">
        <h2 className="font-display font-bold">Services</h2>
        <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug}>
              <Link
                to={`/${s.slug}`}
                className="group block h-full overflow-hidden rounded-2xl border border-sage bg-cream transition hover:shadow-lg"
              >
                <ServiceImage src={s.image} alt={s.imageAlt} label={s.nav} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <h3 className="font-display font-semibold">{s.nav}</h3>
                  <p className="mt-2 text-[17px] leading-[1.6]">{s.intro}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[17px] font-semibold text-green">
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
      <div className="space-y-12 md:space-y-20">
        {L.order.filter((id) => !L.hidden.includes(id)).map((id) => sections[id])}

        <section>
          <h2 className="font-display font-bold">How it works</h2>
          <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {howItWorks.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-sage bg-cream p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#006553] font-display text-[22px] font-bold text-[#FAF8F2]">
                  {index + 1}
                </span>
                <h3 className="mt-5 font-display font-semibold">{step.title}</h3>
                <p className="mt-2 text-[17px] leading-[1.6]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid items-center gap-8 rounded-2xl border border-sage bg-cream p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
          <div className="flex aspect-square max-h-72 items-center justify-center rounded-2xl bg-[#E6F1E7]">
            <img src="/images/guidance.svg" alt="" className="h-full w-full object-contain p-4" width="900" height="800" loading="lazy" />
          </div>
          <div>
            <h2 className="font-display font-bold">About the founder</h2>
            <p className="mt-4 text-[17px] leading-[1.6]">
              Spectrum Pathways was founded by Yash, a parent who experienced first-hand how overwhelming diagnosis, reports and referrals can feel.
            </p>
            <p className="mt-3 text-[17px] leading-[1.6]">
              His goal is to help families understand their options, feel heard and move forward with clear, practical support.
            </p>
            <Link to="/about" className="mt-5 inline-flex h-[52px] items-center rounded-full bg-[#006553] px-7 font-semibold text-[#FAF8F2] transition hover:bg-green">
              Meet the founder
            </Link>
          </div>
        </section>

        <section>
          <h2 className="font-display font-bold">Common questions</h2>
          <div className="mt-6 divide-y divide-sage border-y border-sage">
            {commonQuestions.map((faq) => (
              <details key={faq.question} className="py-5">
                <summary className="cursor-pointer text-[17px] font-semibold">{faq.question}</summary>
                <p className="mt-3 text-[17px] leading-[1.6]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-[#006553] px-6 py-10 text-center md:px-10">
          <h2 className="font-display font-bold text-[#FAF8F2]">Ready to take the next step?</h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-[1.6] text-[#FAF8F2]">
            Start with a conversation and find the support that feels right for your child and family.
          </p>
          <Link to="/callback" className="mt-6 inline-flex h-[52px] items-center rounded-full bg-[#FAF8F2] px-7 font-semibold text-[#006553] transition hover:bg-cream">
            Book Consultation
          </Link>
        </section>
      </div>
    </>
  )
}

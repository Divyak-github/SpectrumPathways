import { Link } from 'react-router-dom'
import { Activity, Check, Ear, Heart, MessageCircle, Pencil, Utensils } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import { SITE } from '../config'
import { useContent } from '../lib/content'

export default function Home() {
  const { site, home, services, layout } = useContent()
  const L = layout.home
  const heroImage = (
    <img
      src="/images/spectrum-pathways-hero-hand-in-hand.svg"
      alt="An adult and child seen from behind, walking hand in hand"
      className="mx-auto w-full max-w-[560px]"
      width="840"
      height="762"
    />
  )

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

  const childNeeds = [
    { label: 'Talking and being understood', href: '/speech-pathology', icon: MessageCircle },
    { label: 'Understanding instructions', href: '/speech-pathology', icon: Ear },
    { label: 'Fussy eating and mealtimes', href: '/occupational-therapy', icon: Utensils },
    { label: 'Dressing and handwriting', href: '/occupational-therapy', icon: Pencil },
    { label: 'Movement, balance and sensory play', href: '/sensory-gym', icon: Activity },
    { label: 'Big feelings and regulation', href: '/occupational-therapy', icon: Heart },
  ]

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className={`home-hero grid w-full items-center gap-4 rounded-2xl p-4 md:gap-8 md:p-10 ${L.heroImage === 'none' ? '' : 'md:grid-cols-2'}`}>
        {L.heroImage === 'left' && heroImage}
        <div>
          <h1 className="font-display font-bold text-[#006553]">{home.headline}</h1>
          <p className="mt-3 max-w-lg text-[17px] leading-[1.6] text-[#006553] md:mt-5">{home.subline}</p>
          <div className="mt-4 flex flex-wrap gap-3 md:mt-6">
            <Link to="/callback" className="inline-flex h-[52px] items-center gap-2 rounded-full bg-[#006553] px-7 font-semibold text-[#FAF8F2] transition hover:bg-green">
              Book Consultation
            </Link>
          </div>
        </div>
        {L.heroImage === 'right' && heroImage}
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
        <ul className={`mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 ${L.serviceColumns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
          {services.map((s) => (
            <li key={s.slug}>
              <Link
                to={`/${s.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-sage bg-cream p-4 transition hover:shadow-lg sm:p-5"
              >
                <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-4">
                  <ServiceImage src={s.image} alt={s.imageAlt} label={s.nav} fit="contain" className="aspect-[4/3] w-16 shrink-0 rounded-lg sm:w-20" />
                  <h3 className="font-display font-semibold">{s.nav}</h3>
                </div>
                {s.points.length > 0 && (
                  <ul className="mt-4 space-y-1 text-[15px] leading-[1.5]">
                    {s.points.slice(0, 2).map((point, index) => (
                      <li key={`${s.slug}-${index}`} className="flex items-start gap-2">
                        <Check size={16} className="mt-1 flex-none" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    howItWorks: (
      <section key="howItWorks">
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
    ),
    childNeeds: (
      <section key="childNeeds">
        <h2 className="font-display font-bold">What does your child need help with?</h2>
        <p className="mt-3 text-[17px] leading-[1.6]">Pick the one that sounds like your child.</p>
        <ul className="mt-6 grid grid-cols-2 gap-4">
          {childNeeds.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <Link
                to={href}
                className="flex h-full flex-col items-start gap-3 rounded-2xl border border-sage bg-cream p-4 font-semibold text-green transition hover:border-teal hover:shadow-md sm:flex-row sm:items-center sm:gap-4 sm:p-5"
              >
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-[#E6F1E7]">
                  <Icon size={24} className="text-orange" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    commonQuestions: (
      <section key="commonQuestions">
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
    ),
    closingCta: (
      <section key="closingCta" className="rounded-2xl bg-[#006553] px-6 py-10 text-center md:px-10">
        <h2 className="font-display font-bold text-[#FAF8F2]">Ready to take the next step?</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] leading-[1.6] text-[#FAF8F2]">
          Start with a conversation and find the support that feels right for your child and family.
        </p>
        <Link to="/callback" className="mt-6 inline-flex h-[52px] items-center rounded-full bg-[#FAF8F2] px-7 font-semibold text-[#006553] transition hover:bg-cream">
          Book Consultation
        </Link>
      </section>
    ),
  }

  return (
    <>
      <Seo title={`${SITE.name} | Child therapy in ${site.city}`} description={site.description} path="/" />
      <div className="space-y-12 md:space-y-20">
        {L.order.filter((id) => !L.hidden.includes(id)).map((id) => sections[id])}
      </div>
    </>
  )
}
